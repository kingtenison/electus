import React, { useState } from 'react';
import { 
  Building2, 
  Vote, 
  Users, 
  Calendar, 
  ShieldCheck, 
  ArrowUpRight, 
  Plus, 
  Eye, 
  Smartphone, 
  BarChart3, 
  SlidersHorizontal, 
  Lock, 
  Key, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';
import { ElectusState } from '../services/electionStore';
import { OrganizationOnboardingModal } from '../components/OrganizationOnboardingModal';

interface OrganizationConsoleViewProps {
  state: ElectusState;
  onSelectElection: (electionId: string) => void;
  onNavigateToManager: () => void;
  onNavigateToVote: (electionId: string) => void;
  onNavigateToResults: (electionId: string) => void;
  onStartElectionWizard: () => void;
}

export const OrganizationConsoleView: React.FC<OrganizationConsoleViewProps> = ({
  state,
  onSelectElection,
  onNavigateToManager,
  onNavigateToVote,
  onNavigateToResults,
  onStartElectionWizard,
}) => {
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'roles' | 'security'>('overview');

  const { organization, elections } = state;

  // Calculate high-level stats
  const activeCount = elections.filter(e => e.status === 'live').length;
  const scheduledCount = elections.filter(e => e.status === 'scheduled').length;
  const completedCount = elections.filter(e => e.status === 'published' || e.status === 'results_finalized' || e.status === 'closed').length;
  const totalVoters = elections.reduce((sum, e) => sum + e.totalEligibleVoters, 0);
  const totalVotesCast = elections.reduce((sum, e) => sum + e.totalBallotsCast, 0);
  const overallTurnout = totalVoters > 0 ? ((totalVotesCast / totalVoters) * 100).toFixed(1) : '0';

  return (
    <div className="container-wide" style={{ padding: '36px 24px' }}>
      {/* Top Organization Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '28px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ 
            width: '56px', 
            height: '56px', 
            borderRadius: 'var(--radius-md)', 
            background: 'var(--navy)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--emerald-bright)',
            fontWeight: 800,
            fontSize: '22px'
          }}>
            <Building2 size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '24px', color: 'var(--navy)' }}>
                {organization.name}
              </h1>
              <span className="crypto-badge" style={{ background: '#E8F7F2', color: 'var(--emerald)', borderColor: 'var(--emerald-border)' }}>
                <ShieldCheck size={13} /> VERIFIED INSTITUTION
              </span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {organization.type} • {organization.city}, {organization.country} • Administrator: Dr. Hansen Oduro
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => setIsOnboardingModalOpen(true)}>
            <Building2 size={15} /> Setup New Organization
          </button>
          <button className="btn btn-primary" onClick={onStartElectionWizard}>
            <Plus size={16} /> Create Election
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-nav">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Vote size={15} /> Elections Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'roles' ? 'active' : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          <Users size={15} /> Roles &amp; Permissions Matrix
        </button>
        <button 
          className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <Lock size={15} /> Security Center &amp; Access
        </button>
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Welcome Banner (PRD Section 17) */}
          <div style={{ 
            background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', 
            borderRadius: 'var(--radius-xl)', 
            padding: '28px 32px', 
            color: '#FFFFFF',
            marginBottom: '32px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ fontSize: '13px', color: 'var(--emerald-bright)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
              EXECUTIVE CONSOLE TELEMETRY
            </div>
            <h2 style={{ fontSize: '22px', color: '#FFFFFF', marginBottom: '16px' }}>
              Good afternoon, Dr. Hansen. Your organization has {activeCount} active election{activeCount !== 1 ? 's' : ''}, {totalVoters.toLocaleString()} eligible voters, and {totalVotesCast.toLocaleString()} total ballots recorded.
            </h2>

            {/* Quick Metrics Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>ACTIVE ELECTIONS</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
                  {activeCount} <span style={{ fontSize: '13px', color: '#94A3B8', fontWeight: 500 }}>({scheduledCount} scheduled)</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>REGISTERED VOTERS</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
                  {totalVoters.toLocaleString()}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>TOTAL BALLOTS CAST</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--emerald-bright)' }} className="num-tabular">
                  {totalVotesCast.toLocaleString()}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>OVERALL TURNOUT</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
                  {overallTurnout}%
                </div>
              </div>
            </div>
          </div>

          {/* Active & Scheduled Elections Grid (PRD Section 17) */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '18px', color: 'var(--navy)' }}>
                Institutional Elections ({elections.length})
              </h2>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Sorted by most recent activity
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' }}>
              {elections.map(election => {
                const turnout = election.totalEligibleVoters > 0 
                  ? ((election.totalBallotsCast / election.totalEligibleVoters) * 100).toFixed(1) 
                  : '0';

                return (
                  <div key={election.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      {/* Top state bar */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <span className={`status-badge status-${election.status}`}>
                          <span className="status-dot" /> {election.status}
                        </span>

                        <span className="crypto-badge" style={{ fontSize: '11px' }}>
                          {election.code}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '6px' }}>
                        {election.title}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.5', marginBottom: '16px' }}>
                        {election.description}
                      </p>

                      {/* Schedule Dates */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                        <Calendar size={13} color="var(--emerald)" />
                        <span>
                          {new Date(election.startDate).toLocaleDateString()} → {new Date(election.endDate).toLocaleDateString()} ({election.timezone})
                        </span>
                      </div>

                      {/* Turnout Progress */}
                      <div style={{ background: 'var(--bg-warm)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '18px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Turnout Progress</span>
                          <span style={{ fontWeight: 700, color: 'var(--navy)' }} className="num-tabular">
                            {election.totalBallotsCast.toLocaleString()} / {election.totalEligibleVoters.toLocaleString()} ({turnout}%)
                          </span>
                        </div>
                        <div className="progress-bar-bg">
                          <div 
                            className="progress-bar-fill" 
                            style={{ width: `${Math.min(100, Number(turnout))}%` }} 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '14px', flexWrap: 'wrap' }}>
                      <button 
                        className="btn btn-sm btn-navy"
                        onClick={() => {
                          onSelectElection(election.id);
                          onNavigateToManager();
                        }}
                      >
                        <SlidersHorizontal size={13} /> Manage
                      </button>

                      {election.status === 'live' && (
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => onNavigateToVote(election.id)}
                        >
                          <Smartphone size={13} /> Vote
                        </button>
                      )}

                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => onNavigateToResults(election.id)}
                      >
                        <BarChart3 size={13} /> Results
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Roles & Permissions Matrix Tab (PRD Section 50) */}
      {activeTab === 'roles' && (
        <div className="card">
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '4px' }}>
              Institutional Access &amp; Permission Matrix
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
              Enforces strict segregation of duties. Returning Officers oversee certification, while ordinary administrators cannot manipulate votes or compromise ballot secrecy.
            </p>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Platform Capability</th>
                  <th style={{ textAlign: 'center' }}>Owner</th>
                  <th style={{ textAlign: 'center' }}>Admin</th>
                  <th style={{ textAlign: 'center' }}>Returning Officer</th>
                  <th style={{ textAlign: 'center' }}>Auditor</th>
                  <th style={{ textAlign: 'center' }}>Support Agent</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Organization Settings & Bylaws', owner: true, admin: false, ret: false, aud: false, sup: false },
                  { name: 'Create & Configure Elections', owner: true, admin: true, ret: false, aud: false, sup: false },
                  { name: 'Upload & Validate Voter Rolls', owner: true, admin: true, ret: false, aud: false, sup: false },
                  { name: 'Manage & Vet Candidate Nominations', owner: true, admin: true, ret: true, aud: false, sup: false },
                  { name: 'Open / Close Live Voting', owner: true, admin: true, ret: true, aud: false, sup: false },
                  { name: 'Extend Voting (Requires Logged Reason)', owner: true, admin: true, ret: true, aud: false, sup: false },
                  { name: 'Scrutinize & Finalize Official Results', owner: false, admin: false, ret: true, aud: false, sup: false },
                  { name: 'Publish Certified Public Results', owner: true, admin: true, ret: true, aud: false, sup: false },
                  { name: 'Inspect Immutable Audit Ledger', owner: true, admin: true, ret: true, aud: true, sup: false },
                  { name: 'Export Official Audit Report', owner: true, admin: true, ret: true, aud: true, sup: false },
                  { name: 'Resolve Voter OTP / Access Tickets', owner: false, admin: true, ret: false, aud: false, sup: true },
                  { name: 'View Confidential Voter Ballot Choices', owner: false, admin: false, ret: false, aud: false, sup: false, note: 'STRICTLY FORBIDDEN BY ARCHITECTURE' },
                ].map((row, idx) => (
                  <tr key={idx} style={row.note ? { background: '#FEF2F2' } : {}}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.name}</div>
                      {row.note && (
                        <div style={{ fontSize: '11px', color: 'var(--danger)', fontWeight: 700 }}>
                          {row.note}
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>{row.owner ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.admin ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.ret ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.aud ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.sup ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security Center Tab (PRD Section 49) */}
      {activeTab === 'security' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
          <div className="card">
            <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '14px' }}>
              Administrative Security Controls
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#F8FAFC', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Multi-Factor Authentication (MFA)</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Enforced for all Organization Owners and Returning Officers</div>
                </div>
                <span className="crypto-badge" style={{ background: '#E8F7F2', color: 'var(--emerald)' }}>
                  ACTIVE
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#F8FAFC', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Zero-Knowledge Voter Pseudonymization</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Voter Identity Registry completely separated from Anonymous Ballot Vault</div>
                </div>
                <span className="crypto-badge" style={{ background: '#E8F7F2', color: 'var(--emerald)' }}>
                  ENFORCED
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#F8FAFC', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Immutable Administrative Audit Stream</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Non-repudiation logging with actor roles, timestamps, and target hashes</div>
                </div>
                <span className="crypto-badge" style={{ background: '#E8F7F2', color: 'var(--emerald)' }}>
                  IMMUTABLE
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '14px' }}>
              Active Administrator Sessions
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: '#FFFFFF' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>Dr. Hansen Oduro (You)</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Election Director • Chrome on Windows NT • Accra, Ghana</div>
                <div style={{ fontSize: '11px', color: 'var(--emerald)', marginTop: '4px' }}>● Current Active Session</div>
              </div>

              <div style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: '#FFFFFF' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>Justice Michael Addo</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Returning Officer • Safari on macOS • Legon, Ghana</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Active 22 minutes ago</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding Wizard Modal */}
      <OrganizationOnboardingModal 
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
        onComplete={() => setIsOnboardingModalOpen(false)}
      />
    </div>
  );
};
