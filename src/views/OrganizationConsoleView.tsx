import React, { useState } from 'react';
import { 
  Building2, 
  Vote, 
  Users, 
  Calendar, 
  ShieldCheck, 
  Plus, 
  Smartphone, 
  BarChart3, 
  SlidersHorizontal, 
  Lock, 
  CheckCircle2,
  Download,
  Upload,
  RefreshCw 
} from 'lucide-react';
import { ElectusState, electionStore } from '../services/electionStore';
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
  onStartElectionWizard: _onStartElectionWizard,
}) => {
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Faculty Representative Election');
  const [newDesc, setNewDesc] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'roles' | 'security'>('overview');
  const [backupMsg, setBackupMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExportBackup = () => {
    const jsonStr = electionStore.exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `electus-backup-${new Date().toISOString().substring(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({ type: 'success', text: 'Backup downloaded!' });
    setTimeout(() => setBackupMsg(null), 4000);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = electionStore.importBackup(content);
      if (res.success) {
        setBackupMsg({ type: 'success', text: 'Backup restored!' });
      } else {
        setBackupMsg({ type: 'error', text: res.error || 'Failed to import backup' });
      }
      setTimeout(() => setBackupMsg(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefault = () => {
    if (window.confirm('Reset all elections, candidate rosters, and voter registrations back to fresh factory demo state?')) {
      electionStore.resetToDefault();
      setBackupMsg({ type: 'success', text: 'Platform demo state re-initialized to initial defaults.' });
      setTimeout(() => setBackupMsg(null), 4000);
    }
  };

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
              <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)', borderColor: 'var(--emerald-border)' }}>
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
          <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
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
              OVERVIEW
            </div>
            <h2 style={{ fontSize: '22px', color: '#FFFFFF', marginBottom: '16px' }}>
              Good afternoon, Dr. Hansen. Here&apos;s where your elections stand.
            </h2>

            {/* Quick Metrics Bar — bento tiles */}
            <div className="bento-box bento-box--dark">
              <div className="bento-tile">
                <div className="bento-tile-label"><Vote size={14} /> Active elections</div>
                <div className="bento-tile-value num-tabular">{activeCount}</div>
                <div className="bento-tile-note">{scheduledCount} scheduled • {completedCount} completed</div>
              </div>

              <div className="bento-tile">
                <div className="bento-tile-label"><Users size={14} /> Registered voters</div>
                <div className="bento-tile-value num-tabular">{totalVoters.toLocaleString()}</div>
                <div className="bento-tile-note">Verified registry roll</div>
              </div>

              <div className="bento-tile">
                <div className="bento-tile-label"><ShieldCheck size={14} /> Total ballots cast</div>
                <div className="bento-tile-value num-tabular">{totalVotesCast.toLocaleString()}</div>
                <div className="bento-tile-note">Private count</div>
              </div>

              <div className="bento-tile">
                <div className="bento-tile-label"><BarChart3 size={14} /> Overall turnout</div>
                <div className="bento-tile-value num-tabular">{overallTurnout}%</div>
                <div className="bento-tile-note">Across all elections</div>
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
                  { name: 'View activity log', owner: true, admin: true, ret: true, aud: true, sup: false },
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
                    <td style={{ textAlign: 'center' }}>{row.owner ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.admin ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.ret ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.aud ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td style={{ textAlign: 'center' }}>{row.sup ? <CheckCircle2 size={16} color="var(--emerald)" /> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Multi-Factor Authentication (MFA)</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Enforced for all Organization Owners and Returning Officers</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ACTIVE
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Zero-Knowledge Voter Pseudonymization</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Voter details and votes are kept separate</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ENFORCED
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>Activity log</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>See who changed what, and when</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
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

          {/* Backup controls */}
          <div className="card" style={{ gridColumn: '1 / -1', marginTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '4px' }}>
                  Backup your data
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  Save a copy of your election data for safekeeping.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={handleExportBackup}>
                  <Download size={14} /> Download backup (.json)
                </button>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Upload size={14} /> Restore Snapshot
                  <input 
                    type="file" 
                    accept=".json" 
                    style={{ display: 'none' }} 
                    onChange={handleImportBackup} 
                  />
                </label>
                <button className="btn btn-outline-danger btn-sm" onClick={handleResetDefault}>
                  <RefreshCw size={14} /> Reset Demo State
                </button>
              </div>
            </div>

            {backupMsg && (
              <div style={{ 
                padding: '10px 14px', 
                borderRadius: 'var(--radius-sm)', 
                background: backupMsg.type === 'success' ? '#ECFDF5' : '#FEF2F2', 
                border: `1px solid ${backupMsg.type === 'success' ? '#A7F3D0' : '#FECACA'}`, 
                color: backupMsg.type === 'success' ? 'var(--emerald)' : 'var(--danger)', 
                fontSize: '12.5px',
                fontWeight: 600
              }}>
                {backupMsg.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Onboarding Wizard Modal */}
      <OrganizationOnboardingModal 
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
        onComplete={(data) => {
          electionStore.updateOrganization({
            name: data.name,
            type: data.type,
            country: data.country,
            city: data.city,
            contactEmail: data.contactEmail,
            contactPhone: data.contactPhone,
          });
          setIsOnboardingModalOpen(false);
        }}
      />

      {/* Create New Election Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <h3 style={{ fontSize: '19px', color: 'var(--navy)', marginBottom: '8px' }}>
              Create New Election
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Initialize a new election in Draft state. You can configure positions, candidates, and voter rolls in the wizard.
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newTitle.trim()) return;
              const newEl = electionStore.createElection({
                title: newTitle.trim(),
                electionType: newType,
                description: newDesc.trim() || `Official ${newType} conducted by ${organization.name}.`,
              });
              setIsCreateModalOpen(false);
              setNewTitle('');
              setNewDesc('');
              onSelectElection(newEl.id);
            }}>
              <div className="form-group">
                <label className="form-label">Election Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="e.g. 2026 Engineering Faculty Representative Election"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Election Type</label>
                <select 
                  className="form-select"
                  value={newType}
                  onChange={e => setNewType(e.target.value)}
                >
                  <option value="General Student Union Election">General Student Union Election</option>
                  <option value="Faculty Representative Election">Faculty Representative Election</option>
                  <option value="Hall of Residence Election">Hall of Residence Election</option>
                  <option value="Executive Council Election">Executive Council Election</option>
                  <option value="Department Society Election">Department Society Election</option>
                  <option value="AGM Corporate Election">AGM Corporate Election</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description / Mandate</label>
                <textarea 
                  className="form-textarea"
                  rows={3}
                  placeholder="Official scope and bylaw authority for this election..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Initialize Election Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
