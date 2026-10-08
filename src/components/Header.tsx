import React from 'react';
import { 
  Vote, 
  ShieldCheck, 
  ChevronDown, 
  RefreshCw, 
  Smartphone, 
  BarChart3, 
  LayoutDashboard, 
  Globe, 
  SlidersHorizontal 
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

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  state,
  onRoleChange,
  onElectionChange,
  onResetData,
}) => {
  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];

  return (
    <header className="navbar">
      <div className="container-wide navbar-inner">
        {/* Brand */}
        <div className="navbar-brand" onClick={() => onNavigate('public_web')}>
          <div className="brand-logo-badge">
            <Vote size={22} color="var(--emerald-bright)" />
          </div>
          <div className="brand-text">
            <span className="brand-title">
              ELECTUS
              <span style={{ 
                fontSize: '10px', 
                fontWeight: 700, 
                background: 'var(--navy)', 
                color: 'var(--emerald-bright)', 
                padding: '2px 6px', 
                borderRadius: '4px',
                letterSpacing: '0.04em'
              }}>
                INFRASTRUCTURE
              </span>
            </span>
            <span className="brand-subtitle">Ghana & Africa Election Management</span>
          </div>
        </div>

        {/* View Switcher Navigation */}
        <nav className="nav-links">
          <button 
            className={`nav-item ${currentView === 'public_web' ? 'active' : ''}`}
            onClick={() => onNavigate('public_web')}
          >
            <Globe size={15} /> Overview
          </button>

          <button 
            className={`nav-item ${currentView === 'org_console' ? 'active' : ''}`}
            onClick={() => onNavigate('org_console')}
          >
            <LayoutDashboard size={15} /> Org Console
          </button>

          <button 
            className={`nav-item ${currentView === 'election_manager' ? 'active' : ''}`}
            onClick={() => onNavigate('election_manager')}
          >
            <SlidersHorizontal size={15} /> Election Manager
          </button>

          <button 
            className={`nav-item ${currentView === 'voter_portal' ? 'active' : ''}`}
            onClick={() => onNavigate('voter_portal')}
            style={currentView === 'voter_portal' ? { color: 'var(--emerald)', borderColor: 'var(--emerald-border)' } : {}}
          >
            <Smartphone size={15} /> Voter Portal
          </button>

          <button 
            className={`nav-item ${currentView === 'public_results' ? 'active' : ''}`}
            onClick={() => onNavigate('public_results')}
          >
            <BarChart3 size={15} /> Public Results
          </button>
        </nav>

        {/* Right Utility: Election selector + Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'nowrap' }}>
          {/* Active Election Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={state.activeElectionId}
              onChange={e => onElectionChange(e.target.value)}
              style={{
                background: '#FFFFFF',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 26px 6px 10px',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--navy)',
                maxWidth: '200px',
                cursor: 'pointer',
                appearance: 'none',
                textOverflow: 'ellipsis'
              }}
              title={activeElection.title}
            >
              {state.elections.map(el => (
                <option key={el.id} value={el.id}>
                  {el.status === 'live' ? '● LIVE: ' : ''}{el.title}
                </option>
              ))}
            </select>
            <ChevronDown size={12} style={{ position: 'absolute', right: '8px', top: '10px', pointerEvents: 'none', color: 'var(--text-secondary)' }} />
          </div>

          {/* Persona Switcher Dropdown */}
          <div className="role-switcher-badge">
            <ShieldCheck size={14} color="var(--emerald)" />
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Role:</span>
            <select 
              className="role-select"
              value={state.currentRole}
              onChange={e => onRoleChange(e.target.value as UserRole)}
            >
              <option value="admin">Administrator</option>
              <option value="returning_officer">Returning Officer</option>
              <option value="owner">Organization Owner</option>
              <option value="auditor">Auditor (Read-Only)</option>
              <option value="voter">Voter</option>
              <option value="support_agent">Support Agent</option>
            </select>
          </div>

          {/* Reset Demo Button */}
          <button 
            onClick={onResetData}
            title="Reset platform demo state"
            style={{ 
              background: 'transparent', 
              border: '1px solid var(--border)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '6px 8px', 
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px'
            }}
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </div>
    </header>
  );
};
