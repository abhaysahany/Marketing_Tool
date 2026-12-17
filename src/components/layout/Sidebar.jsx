import { useState } from 'react';
import { NavLink } from 'react-router-dom';
// Sidebar navigation with collapsible groups
import {
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Filter,
  Globe,
  Home,
  KeyRound,
  Link2,
  MessageCircle,
  Search,
  Settings,
  Target,
  Users,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

const NAV_GROUPS = [
  {
    section: 'Workspace',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
    ],
  },
  {
    section: 'Management & Tracking',
    items: [
      {
        key: 'contacts',
        label: 'Contacts',
        icon: Users,
        children: [
          { label: 'All Contacts', path: '/contacts' },
          { label: 'Contact Lists', path: '/contacts/lists' },
        ],
      },
      {
        key: 'leads',
        label: 'Lead Generation',
        icon: Filter,
        children: [
          { label: 'Leads Dashboard', path: '/lead-generation/dashboard' },
          { label: 'New Leads', path: '/lead-generation/new-leads' },
          { label: 'Leads Register', path: '/lead-generation/leads' },
          { label: 'Activities', path: '/lead-generation/activities' },
          { label: 'Daily Tracker', path: '/lead-generation/tracker' },
        ],
      },
      {
        key: 'strategy',
        label: 'Marketing Strategy',
        icon: Target,
        children: [
          { label: 'Strategies', path: '/strategy/strategies' },
          { label: 'Campaigns', path: '/strategy/campaigns' },
          { label: 'Tactics', path: '/strategy/tactics' },
          { label: 'Strategy Genealogy', path: '/strategy/genealogy' },
        ],
      },
    ],
  },
  {
    section: 'Campaigns & Growth',
    items: [
      {
        key: 'whatsapp-marketing',
        label: 'WhatsApp Marketing',
        icon: MessageCircle,
        path: '/campaigns/whatsapp',
      },
      {
        key: 'digital-marketing',
        label: 'Digital Marketing',
        icon: Globe,
        children: [
          { label: 'Template Library', path: '/library/templates' },
          { label: 'Text Library', path: '/library/texts' },
          { label: 'Video Library', path: '/library/videos' },
        ],
      },
      {
        key: 'planner',
        label: 'Marketing Planner',
        icon: CalendarRange,
        path: '/planner',
      },
      // { key: 'journeys', label: 'Journeys', icon: GitBranch, path: '/journeys' },
      // { key: 'planner', label: 'Marketing Planner', icon: CalendarRange, path: '/planner' },
      // {
      //   key: 'campaigns',
      //   label: 'Marketing Campaigns',
      //   icon: Megaphone,
      //   children: [
      //     { label: 'Email', path: '/campaigns/email' },
      //     { label: 'Social', path: '/campaigns/social' },
      //     { label: 'SMS', path: '/campaigns/sms' },
      //     { label: 'WhatsApp', path: '/campaigns/whatsapp' },
      //     { label: 'Engagement Pop-Ups', path: '/campaigns/popups' },
      //   ],
      // },
    ],
  },
  {
    section: 'Marketing Tools',
    items: [
      {
        key: 'marketing-tools',
        label: 'Marketing Tools',
        icon: Wand2,
        children: [
          { label: 'Image Content', path: '/marketing-tools/generate-image' },
          { label: 'Text Content', path: '/marketing-tools/generate-text' },
          { label: 'Category', path: '/marketing-tools/categories', adminOnly: true },
          { label: 'Subcategory', path: '/marketing-tools/subcategories', adminOnly: true },
          { label: 'Upload Content', path: '/marketing-tools/upload-content' },
        ],
      },
      {
        key: 'link-tools',
        label: 'Link & QR Tools',
        icon: Link2,
        children: [
          { label: 'UTM & QR Builder', path: '/digital-marketing/utm-qr' },
          { label: 'URL Shortener', path: '/digital-marketing/short-links' },
        ],
      },
    ],
  },
  {
    section: 'Administration',
    adminOnly: true,
    items: [
      // { key: 'admin-users', label: 'Users & Access', icon: Shield, path: '/admin/users' },
      { key: 'admin-approvals', label: 'Template Approvals', icon: Filter, path: '/admin/approvals' },
      { key: 'admin-api-keys', label: 'External API Keys', icon: KeyRound, path: '/admin/api-keys' },
      { key: 'admin-settings', label: 'Project Settings', icon: Settings, path: '/admin/settings' },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth();
  const { settings } = useSettings();

  const [search, setSearch] = useState('');
  const [openGroup, setOpenGroup] = useState(null);

  const toggleGroup = (key) => {
    setOpenGroup((prev) => (prev === key ? null : key));
  };

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-search-wrap">
        <div className="sidebar-search">
          <Search size={13} />
          <input
            type="text"
            placeholder="Quick filter menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => {
          const visibleItems = group.items.filter((item) => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return (
              item.label.toLowerCase().includes(q) ||
              item.children?.some((c) => c.label.toLowerCase().includes(q))
            );
          });

          if (!visibleItems.length) return null;

          return (
            <div key={group.section}>
              <div className="sidebar-section-label">{group.section}</div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const hasChildren = Boolean(item.children?.length);
                const isExpanded = openGroup === item.key || Boolean(search.trim());

                return (
                  <div key={item.key}>
                    {hasChildren ? (
                      <button
                        type="button"
                        className="sidebar-item-btn"
                        onClick={() => toggleGroup(item.key)}
                      >
                        <span className="sidebar-item-left">
                          <span className="sidebar-icon-box">
                            <Icon size={14} strokeWidth={2} />
                          </span>
                          <span>{item.label}</span>
                        </span>
                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                    ) : (
                      <NavLink
                        to={item.path}
                        end
                        onClick={() => onClose?.()}
                        className={({ isActive: navActive }) =>
                          `sidebar-item-btn ${navActive ? 'active' : ''}`
                        }
                        style={{ textDecoration: 'none' }}
                      >
                        <span className="sidebar-item-left">
                          <span className="sidebar-icon-box">
                            <Icon size={14} strokeWidth={2} />
                          </span>
                          <span>{item.label}</span>
                        </span>
                      </NavLink>
                    )}

                    {hasChildren && isExpanded && (
                      <div className="sidebar-sublist">
                        {item.children
                          .filter((sub) => !sub.adminOnly || isAdmin)
                          .map((sub) => (
                            <NavLink
                              key={sub.path}
                              to={sub.path}
                              end
                              onClick={() => onClose?.()}
                              className={({ isActive: subActive }) =>
                                `sidebar-subitem-btn ${subActive ? 'active' : ''}`
                              }
                              style={{ textDecoration: 'none' }}
                            >
                              <span className="sidebar-subitem-dot" />
                              <span>{sub.label}</span>
                            </NavLink>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-workspace-footer">
        <div className="sidebar-footer-meta">
          <span className="sidebar-footer-brand" title={settings.project_name || 'Marketing Suite'}>
            <span className="sidebar-footer-dot" />
            <span className="sidebar-footer-name">{settings.project_name || 'Marketing Suite'}</span>
          </span>
          <span className="sidebar-version-pill">v2.4.0</span>
        </div>
        {settings.support_email && (
          <a href={`mailto:${settings.support_email}`} className="sidebar-footer-support">
            {settings.support_email}
          </a>
        )}
      </div>
    </aside>
  );
}
