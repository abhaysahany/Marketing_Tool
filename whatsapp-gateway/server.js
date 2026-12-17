import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import QRCode from 'qrcode';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSIONS_DIR = path.join(__dirname, 'sessions');
fs.mkdirSync(SESSIONS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3001);
const GATEWAY_API_KEY = process.env.GATEWAY_API_KEY || '';

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// In-memory store keyed by "<tenant>_user_<id>"
const sessions = new Map();

function sanitizePart(val, fallback = 'default') {
  const cleaned = String(val || fallback).replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned || fallback;
}

function getSessionId(tenantId, userId) {
  return `${sanitizePart(tenantId, 'default')}_user_${sanitizePart(userId, '0')}`;
}

function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  // Default Indian 10-digit numbers to 91XXXXXXXXXX
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

function detectImageMime(buffer) {
  if (!buffer || buffer.length < 4) return 'image/png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'image/png';
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) return 'image/gif';
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) return 'image/webp';
  return 'image/png';
}

function requireApiKey(req, res, next) {
  if (!GATEWAY_API_KEY) return next();
  const provided = req.headers['x-api-key'];
  if (provided !== GATEWAY_API_KEY) {
    return res.status(401).json({ message: 'Invalid gateway API key.' });
  }
  return next();
}

function getSessionSnapshot(sessionId) {
  const entry = sessions.get(sessionId);
  if (!entry) {
    return {
      session_id: sessionId,
      status: 'disconnected',
      qr_data_url: null,
      phone: null,
      name: null,
    };
  }
  return {
    session_id: sessionId,
    status: entry.status,
    qr_data_url: entry.qrDataUrl,
    phone: entry.phone,
    name: entry.name,
  };
}

async function startSession(sessionId) {
  const existing = sessions.get(sessionId);
  if (existing && (existing.status === 'connected' || existing.status === 'connecting' || existing.status === 'qr_ready')) {
    return existing;
  }

  const authDir = path.join(SESSIONS_DIR, sessionId);
  fs.mkdirSync(authDir, { recursive: true });

  const entry = {
    sock: null,
    status: 'connecting',
    qrDataUrl: null,
    phone: null,
    name: null,
    retries: 0,
  };
  sessions.set(sessionId, entry);

  const logger = pino({ level: 'silent' });
  const { state, saveCreds } = await useMultiFileAuthState(authDir);

  let version;
  try {
    const latest = await fetchLatestBaileysVersion();
    version = latest.version;
  } catch {
    version = undefined;
  }

  const sock = makeWASocket({
    ...(version ? { version } : {}),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: false,
    browser: Browsers.macOS('Desktop'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    getMessage: async () => undefined,
  });

  entry.sock = sock;

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      try {
        entry.qrDataUrl = await QRCode.toDataURL(qr, { width: 280, margin: 2 });
        entry.status = 'qr_ready';
      } catch {
        entry.qrDataUrl = null;
      }
    }

    if (connection === 'open') {
      const rawJid = sock.user?.id || '';
      entry.phone = rawJid.split(':')[0].split('@')[0] || null;
      entry.name = sock.user?.name || null;
      entry.status = 'connected';
      entry.qrDataUrl = null;
      entry.retries = 0;
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const isLoggedOut = statusCode === DisconnectReason.loggedOut;

      if (isLoggedOut) {
        sessions.delete(sessionId);
        fs.rmSync(authDir, { recursive: true, force: true });
        return;
      }

      if (entry.retries < 3) {
        entry.retries += 1;
        entry.status = 'connecting';
        setTimeout(() => {
          if (sessions.get(sessionId) === entry) {
            sessions.delete(sessionId);
            startSession(sessionId).catch(() => {});
          }
        }, 2000);
      } else {
        entry.status = 'disconnected';
        entry.qrDataUrl = null;
      }
    }
  });

  return entry;
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, active_sessions: sessions.size });
});

app.get('/session/status', requireApiKey, (req, res) => {
  const sessionId = getSessionId(req.query.tenant_id, req.query.user_id);
  res.json(getSessionSnapshot(sessionId));
});

app.post('/session/start', requireApiKey, async (req, res) => {
  try {
    const { tenant_id: tenantId, user_id: userId } = req.body || {};
    if (!userId) {
      return res.status(422).json({ message: 'user_id is required.' });
    }
    const sessionId = getSessionId(tenantId, userId);
    await startSession(sessionId);

    // Wait briefly so first QR or immediate reconnect is ready in response
    for (let i = 0; i < 12; i += 1) {
      const snap = getSessionSnapshot(sessionId);
      if (snap.status === 'qr_ready' || snap.status === 'connected') {
        return res.json(snap);
      }
      await new Promise((r) => setTimeout(r, 250));
    }

    return res.json(getSessionSnapshot(sessionId));
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to start WhatsApp session.' });
  }
});

app.post('/session/send', requireApiKey, async (req, res) => {
  try {
    const {
      tenant_id: tenantId,
      user_id: userId,
      phone,
      message,
      image_base64: imageBase64,
    } = req.body || {};

    if (!userId || !phone) {
      return res.status(422).json({ message: 'user_id and phone are required.' });
    }

    const sessionId = getSessionId(tenantId, userId);
    const entry = sessions.get(sessionId);
    if (!entry || entry.status !== 'connected' || !entry.sock) {
      return res.status(409).json({
        code: 'WHATSAPP_NOT_CONNECTED',
        message: 'WhatsApp is not connected. Please scan the QR code first.',
      });
    }

    const normalized = normalizePhone(phone);
    if (normalized.length < 10) {
      return res.status(422).json({ message: 'Invalid recipient phone number.' });
    }

    let jid = `${normalized}@s.whatsapp.net`;
    try {
      const [check] = await entry.sock.onWhatsApp(normalized);
      if (check && check.exists === false) {
        return res.status(422).json({
          message: `Number +${normalized} is not registered on WhatsApp.`,
        });
      }
      if (check?.jid) {
        jid = check.jid;
      }
    } catch {
      // Fallback to standard JID if onWhatsApp lookup fails
    }

    let sent;

    if (imageBase64) {
      const buffer = Buffer.from(imageBase64, 'base64');
      const mimetype = detectImageMime(buffer);
      sent = await entry.sock.sendMessage(jid, {
        image: buffer,
        mimetype,
        caption: message || '',
      });
    } else {
      if (!message || !String(message).trim()) {
        return res.status(422).json({ message: 'Message text is required.' });
      }
      sent = await entry.sock.sendMessage(jid, { text: String(message) });
    }

    return res.json({
      ok: true,
      recipient: normalized,
      message_id: sent?.key?.id || null,
    });
  } catch (err) {
    console.error('[WhatsApp Send Error]', err);
    return res.status(500).json({ message: err.message || 'Failed to send WhatsApp message.' });
  }
});

app.post('/session/logout', requireApiKey, async (req, res) => {
  try {
    const { tenant_id: tenantId, user_id: userId } = req.body || {};
    const sessionId = getSessionId(tenantId, userId);
    const entry = sessions.get(sessionId);
    const authDir = path.join(SESSIONS_DIR, sessionId);

    if (entry?.sock) {
      try {
        await entry.sock.logout();
      } catch {
        // Ignore logout socket errors if already closed
      }
    }
    sessions.delete(sessionId);
    fs.rmSync(authDir, { recursive: true, force: true });

    return res.json({ ok: true, status: 'disconnected' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to logout WhatsApp session.' });
  }
});

// Restore previously linked sessions on gateway boot
async function restoreExistingSessions() {
  const dirs = fs.readdirSync(SESSIONS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  for (const sessionId of dirs) {
    const credsPath = path.join(SESSIONS_DIR, sessionId, 'creds.json');
    if (fs.existsSync(credsPath)) {
      startSession(sessionId).catch(() => {});
    }
  }
}

app.listen(PORT, () => {
  console.log(`[WhatsApp Gateway] Running on http://127.0.0.1:${PORT}`);
  restoreExistingSessions();
});
