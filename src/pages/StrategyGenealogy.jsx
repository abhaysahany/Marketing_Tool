import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  GitBranch,
  Home,
  Layers,
  Megaphone,
  Search,
  Target,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';

function statusClass(value) {
  return `status-${String(value || '').toLowerCase().replace(/\s+/g, '-')}`;
}

export default function StrategyGenealogy() {
  const navigate = useNavigate();
  const [tree, setTree] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/marketing/genealogy')
      .then((res) => {
        const data = res.genealogy || [];
        setTree(data);
        const initialExpanded = {};
        data.forEach((s) => {
          initialExpanded[s.id] = true;
        });
        setExpanded(initialExpanded);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleStrategy = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (val) => {
    const next = {};
    tree.forEach((s) => {
      next[s.id] = val;
    });
    setExpanded(next);
  };

  const filteredTree = tree.filter((s) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    if (s.name.toLowerCase().includes(q) || s.strategy_code.toLowerCase().includes(q)) return true;
    return s.campaigns?.some(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.campaign_code.toLowerCase().includes(q) ||
        c.tactics?.some(
          (t) => t.title.toLowerCase().includes(q) || t.tactic_code.toLowerCase().includes(q)
        )
    );
  });

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/strategy/strategies')}>
          <span>Marketing Strategy</span>
        </button>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Strategy Genealogy</span>
      </div>

      <div className="page-header">
        <div className="page-header-left">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid #c7d2fe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <GitBranch size={18} />
          </div>
          <div>
            <h1 className="page-title">Marketing Strategy Genealogy</h1>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Filter strategy, campaign, tactic..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ height: 36, paddingLeft: 30, width: 230 }}
            />
          </div>
          <button type="button" className="btn btn-ghost" style={{ height: 36 }} onClick={() => setAllExpanded(true)}>
            Expand All
          </button>
          <button type="button" className="btn btn-ghost" style={{ height: 36 }} onClick={() => setAllExpanded(false)}>
            Collapse All
          </button>
          <button type="button" className="btn btn-primary" style={{ height: 36 }} onClick={() => navigate('/strategy/strategies')}>
            Open Registers
          </button>
        </div>
      </div>

      {loading ? (
        <div className="surface-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading Strategy Genealogy...
        </div>
      ) : filteredTree.length === 0 ? (
        <div className="surface-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          No strategies found matching your filter.
        </div>
      ) : (
        <div className="genealogy-tree">
          {filteredTree.map((strategy) => {
            const isOpen = Boolean(expanded[strategy.id]);
            const campaigns = strategy.campaigns || [];
            const totalTactics = campaigns.reduce((acc, c) => acc + (c.tactics?.length || 0), 0);
            const totalBudget = campaigns.reduce((acc, c) => acc + Number(c.budget || 0), 0);

            return (
              <div key={strategy.id} className="genealogy-strategy-card">
                <div
                  className="genealogy-strategy-head"
                  onClick={() => toggleStrategy(strategy.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && toggleStrategy(strategy.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {isOpen ? <ChevronDown size={18} color="var(--primary)" /> : <ChevronRight size={18} color="var(--text-muted)" />}
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 8,
                        backgroundColor: 'var(--primary)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Target size={16} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="code-pill">{strategy.strategy_code}</span>
                        <span style={{ fontSize: 15, fontWeight: 600 }}>{strategy.name}</span>
                        <span className={`status-pill ${statusClass(strategy.status)}`}>{strategy.status}</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                        Goal: <strong>{strategy.primary_goal}</strong> · Target: {strategy.kpi_metric || 'KPI'} ({strategy.target_value}) · Owner: {strategy.owner}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-secondary)', flexShrink: 0 }}>
                    <div style={{ fontWeight: 600 }}>
                      {campaigns.length} Campaigns · {totalTactics} Tactics
                    </div>
                    <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                      Budget: ₹{totalBudget.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="genealogy-campaigns-branch">
                    {campaigns.length === 0 ? (
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: '6px 0' }}>
                        No campaigns created under this strategy yet.
                      </div>
                    ) : (
                      campaigns.map((campaign) => {
                        const tactics = campaign.tactics || [];
                        return (
                          <div key={campaign.id} className="genealogy-campaign-node">
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div
                                  style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 6,
                                    backgroundColor: '#eef0ff',
                                    color: 'var(--primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Megaphone size={14} />
                                </div>
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <span className="code-pill">{campaign.campaign_code}</span>
                                    <span style={{ fontWeight: 600, fontSize: 13.5 }}>{campaign.name}</span>
                                    <span className={`status-pill ${statusClass(campaign.status)}`}>{campaign.status}</span>
                                  </div>
                                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                                    {campaign.channel} · {campaign.funnel_stage} · Owner: {campaign.owner} · Budget: ₹{Number(campaign.budget || 0).toLocaleString('en-IN')}
                                  </div>
                                </div>
                              </div>
                              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                                {tactics.length} Tactics
                              </span>
                            </div>

                            {tactics.length > 0 && (
                              <div className="genealogy-tactics-branch">
                                {tactics.map((tactic) => (
                                  <div key={tactic.id} className="genealogy-tactic-leaf">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                      <Layers size={13} color="var(--text-muted)" />
                                      <span className="code-pill">{tactic.tactic_code}</span>
                                      <span style={{ fontWeight: 500 }}>{tactic.title}</span>
                                      <span style={{ color: 'var(--text-muted)' }}>({tactic.owner})</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                                      <span className={`status-pill ${statusClass(tactic.priority)}`}>{tactic.priority}</span>
                                      <span className={`status-pill ${statusClass(tactic.status)}`}>{tactic.status}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
