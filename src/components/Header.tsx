import React, { useEffect, useState } from 'react';
import {
  Vote,
  ShieldCheck,
  ChevronDown,
  RefreshCw,
  Smartphone,
  BarChart3,
  LayoutDashboard,
  Globe,
  SlidersHorizontal,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react';
import { ElectusState } from '../services/electionStore';
import { UserRole } from '../types/election';

export type ActiveView =
  | 'public_web'
  | 'org_console'
  | 'election_manager'
  | 'voter_portal'
  | 'public_results';

interface HeaderProps {
  currentView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  state: ElectusState;
  onRoleChange: (role: UserRole) => void;
  onElectionChange: (electionId: string) => void;
  onResetData: () => void;
}

const NAV_ITEMS: Array<{ view: ActiveView; label: string; icon: React.ReactNode }> = [
  { view: 'public_web', label: 'Overview', icon: <Globe size={16} /> },
  { view: 'org_console', label: 'Org Console', icon: <LayoutDashboard size={16} /> },
  { view: 'election_manager', label: 'Election Manager', icon: <SlidersHorizontal size={16} /> },
  { view: 'voter_portal', label: 'Voter Portal', icon: <Smartphone size={16} /> },
  { view: 'public_results', label: 'Public Results', icon: <BarChart3 size={16} /> },
];

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'admin', label: 'Admin (Org Console)' },
  { value: 'voter', label: 'Voter (Voter Portal)' },
  { value: 'returning_officer', label: 'Returning Officer' },
  { value: 'auditor', label: 'Auditor (Results)' },
  { value: 'owner', label: 'Org Owner' },
  { value: 'support_agent', label: 'Support Agent' },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  state,
  onRoleChange,
  onElectionChange,
  onResetData,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (view: ActiveView) => {
    setMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header className="navbar">
      <div className="container-wide navbar-inner">
        {/* Brand */}
        <button className="navbar-brand" onClick={() => navigate('public_web')} aria-label="Electus home">
          <div className="brand-logo-badge">
            <Vote size={21} strokeWidth={2.4} />
          </div>
          <div className="brand-text">
            <span className="brand-title">
              [=ELECTUS=]
              <span className="brand-tag">INFRASTRUCTURE</span>
            </span>
            <span className="brand-subtitle">Ghana &amp; Africa Election Systems</span>
          </div>
        </button>

        {/* Live availability pill (wide screens only) */}
        <div className="nav-status-pill">
          <span className="pulse-dot" />
          <span>
            {activeElection.status === 'live'
              ? `Live election · ${activeElection.title}`
              : 'Platform operational · Accepting new institutions'}
          </span>
        </div>

        {/* Desktop view switcher */}
        <nav className="nav-links" aria-label="Platform views">
          {NAV_ITEMS.map(item => (
            <button
              key={item.view}
              className={`nav-item ${currentView === item.view ? 'active' : ''}`}
              onClick={() => navigate(item.view)}
              aria-current={currentView === item.view ? 'page' : undefined}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop utilities */}
        <div className="nav-actions">
          <div className="select-wrap">
            <select
              className="nav-select"
              value={state.activeElectionId}
              onChange={e => onElectionChange(e.target.value)}
              title={activeElection.title}
              aria-label="Active election"
            >
              {state.elections.map(el => (
                <option key={el.id} value={el.id}>
                  {el.status === 'live' ? '● LIVE: ' : ''}{el.title}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>

          <div className="role-switcher-badge">
            <ShieldCheck size={14} color="var(--royal)" />
            <span className="role-label">Role</span>
            <select
              className="role-select"
              value={state.currentRole}
              onChange={e => onRoleChange(e.target.value as UserRole)}
              title="Switch persona & view"
              aria-label="Persona"
            >
              {ROLE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
          </div>

          <button className="icon-btn" onClick={onResetData} title="Reset platform demo state" aria-label="Reset demo data">
            <RefreshCw size={14} />
          </button>

          <button className="btn btn-primary btn-sm" onClick={() => navigate('voter_portal')}>
            Vote now <ArrowUpRight size={14} />
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(open => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span>Menu</span>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {/* Mobile drawer — carries the overflow utilities out of the top bar */}
      {menuOpen && (
        <div className="mobile-menu" id="mobile-navigation">
          <div className="container">
            <div className="mobile-menu-label">Navigate the platform</div>
            <nav className="mobile-nav" aria-label="Mobile platform views">
              {NAV_ITEMS.map(item => (
                <button
                  key={item.view}
                  className={`mobile-nav-item ${currentView === item.view ? 'active' : ''}`}
                  onClick={() => navigate(item.view)}
                  aria-current={currentView === item.view ? 'page' : undefined}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {currentView === item.view && <span className="mobile-current">Current</span>}
                </button>
              ))}
            </nav>

            <div className="mobile-menu-section">
              <label className="mobile-menu-label" htmlFor="mobile-election">Active election</label>
              <div className="select-wrap">
                <select
                  id="mobile-election"
                  className="nav-select"
                  value={state.activeElectionId}
                  onChange={e => onElectionChange(e.target.value)}
                >
                  {state.elections.map(el => (
                    <option key={el.id} value={el.id}>
                      {el.status === 'live' ? '● LIVE: ' : ''}{el.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </div>

            <div className="mobile-menu-section">
              <label className="mobile-menu-label" htmlFor="mobile-role">Persona</label>
              <div className="select-wrap">
                <select
                  id="mobile-role"
                  className="nav-select"
                  value={state.currentRole}
                  onChange={e => onRoleChange(e.target.value as UserRole)}
                >
                  {ROLE_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </div>

            <div className="mobile-menu-actions">
              <button className="btn btn-primary" onClick={() => navigate('voter_portal')}>
                Enter voter portal <ArrowUpRight size={16} />
              </button>
              <button className="btn btn-secondary" onClick={() => { setMenuOpen(false); onResetData(); }}>
                <RefreshCw size={15} /> Reset demo data
              </button>
            </div>

            <div className="mobile-status">
              <span className="pulse-dot" style={{ color: '#10b981' }} />
              {activeElection.status === 'live' ? 'Election live · monitoring in real time' : 'All infrastructure operational'}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
