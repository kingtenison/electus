import React, { useState, useEffect } from 'react';
import { 
  Candidate, 
  ElectionStatus 
} from '../types/election';
import { electionStore, ElectusState } from '../services/electionStore';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Upload, 
  FileSpreadsheet, 
  Sliders, 
  Plus, 
  Eye, 
  Check, 
  X, 
  FileText, 
  Activity, 
  Headphones, 
  Award,
  AlertCircle,
  Trash2,
  Download,
  Users,
  Vote,
  BarChart3
} from 'lucide-react';
import { AuditReportModal } from '../components/AuditReportModal';
import { CandidateManifestoModal } from '../components/CandidateManifestoModal';

interface ElectionManagerViewProps {
  state: ElectusState;
  onNavigateToVote: (electionId: string) => void;
  onNavigateToResults: (electionId: string) => void;
  /** Increment to open the configuration wizard at step 1 (e.g. from a homepage CTA). */
  wizardLaunchToken?: number;
}

export const ElectionManagerView: React.FC<ElectionManagerViewProps> = ({
  state,
  onNavigateToVote,
  onNavigateToResults,
  wizardLaunchToken = 0,
}) => {
  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];
  const positions = electionStore.getElectionPositions(activeElection.id);
  const candidates = state.candidates.filter(c => c.electionId === activeElection.id);
  const voters = electionStore.getElectionVoters(activeElection.id);
  const auditEvents = electionStore.getElectionAuditEvents(activeElection.id);
  const health = state.systemHealth;
  const tickets = state.supportTickets.filter(t => t.electionId === activeElection.id);

  // Sub-tabs — a launch token from a homepage CTA opens the wizard at step 1
  const [activeTab, setActiveTab] = useState<'monitor' | 'wizard' | 'results' | 'audit' | 'support'>(
    wizardLaunchToken > 0 ? 'wizard' : 'monitor'
  );

  // Wizard Sub-steps (1 to 9)
  const [wizardStep, setWizardStep] = useState(1);

  // CSV Import State
  const [csvInput, setCsvInput] = useState('');
  const [importResult, setImportResult] = useState<any>(null);

  // Extend voting modal / state
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [extendHours, setExtendHours] = useState('2');
  const [extendReason, setExtendReason] = useState('');

  // Modals
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [inspectedCandidate, setInspectedCandidate] = useState<Candidate | null>(null);

  // Controlled Step 1 & 2 edit states
  const [prevElectionId, setPrevElectionId] = useState(activeElection.id);
  const [editTitle, setEditTitle] = useState(activeElection.title);
  const [editDesc, setEditDesc] = useState(activeElection.description);
  const [editType, setEditType] = useState(activeElection.electionType);
  const [editTimezone, setEditTimezone] = useState(activeElection.timezone);
  const [editStartDate, setEditStartDate] = useState(activeElection.startDate.substring(0, 16));
  const [editEndDate, setEditEndDate] = useState(activeElection.endDate.substring(0, 16));
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Add Position Modal State
  const [isAddPosModalOpen, setIsAddPosModalOpen] = useState(false);
  const [newPosTitle, setNewPosTitle] = useState('');
  const [newPosDesc, setNewPosDesc] = useState('');
  const [newPosMax, setNewPosMax] = useState('1');
  const [newPosRequired, setNewPosRequired] = useState(true);

  // Add Candidate Modal State
  const [isAddCandModalOpen, setIsAddCandModalOpen] = useState(false);
  const [newCandName, setNewCandName] = useState('');
  const [newCandPosId, setNewCandPosId] = useState('');
  const [newCandDept, setNewCandDept] = useState('');
  const [newCandPhoto, setNewCandPhoto] = useState('');
  const [newCandBio, setNewCandBio] = useState('');
  const [newCandManifesto, setNewCandManifesto] = useState('');
  const [newCandPriority, setNewCandPriority] = useState('');

  // Add Support Ticket State
  const [isAddTicketModalOpen, setIsAddTicketModalOpen] = useState(false);
  const [newTktVoterRef, setNewTktVoterRef] = useState('');
  const [newTktCat, setNewTktCat] = useState<'login_issues' | 'otp_problem' | 'eligibility' | 'technical_glitch' | 'other'>('otp_problem');
  const [newTktSubj, setNewTktSubj] = useState('');
  const [newTktDesc, setNewTktDesc] = useState('');

  // Synchronize state during render when switching to a different election
  if (prevElectionId !== activeElection.id) {
    setPrevElectionId(activeElection.id);
    setEditTitle(activeElection.title);
    setEditDesc(activeElection.description);
    setEditType(activeElection.electionType);
    setEditTimezone(activeElection.timezone);
    setEditStartDate(activeElection.startDate.substring(0, 16));
    setEditEndDate(activeElection.endDate.substring(0, 16));
    setSaveSuccessMsg('');
    if (positions.length > 0) {
      setNewCandPosId(positions[0].id);
    }
  }

  // Ticking countdown calculation
  const [countdownString, setCountdownString] = useState('06:32:19 remaining');

  useEffect(() => {
    const timer = setInterval(() => {
      const end = new Date(activeElection.endDate).getTime();
      const now = Date.now();
      const diff = end - now;

      if (diff <= 0) {
        setCountdownString('Voting Period Concluded');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdownString(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} remaining`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeElection.endDate]);

  // Turnout calculation
  const turnoutPercent = activeElection.totalEligibleVoters > 0 
    ? ((activeElection.totalBallotsCast / activeElection.totalEligibleVoters) * 100).toFixed(1) 
    : '0';
  const remainingVoters = Math.max(0, activeElection.totalEligibleVoters - activeElection.totalBallotsCast);

  // Readiness Check
  const readiness = electionStore.checkReadiness(activeElection.id);

  // Results summary
  const resultsSummary = electionStore.getResultsSummary(activeElection.id);

  // CSV Template loader
  const handleLoadSampleCsv = () => {
    const sample = `ID,Full Name,Email,Phone,Department,Level
10930001,Nana Kofi Poku,npoku@st.ug.edu.gh,+233244112233,Computer Science,Level 400
10930002,Adwoa Mansa Asamoah,amasamoah@st.ug.edu.gh,+233501122334,UG Business School,Level 300
10930003,Ebenezer Owusu-Ansah,eowusu@st.ug.edu.gh,+233278899001,School of Law,Level 200
10930004,Priscilla Boateng,pboateng@st.ug.edu.gh,+233209988776,College of Health Sciences,Level 400
10930005,Kwabena Darko Yeboah,kdyeboah@st.ug.edu.gh,+233261122334,Political Science,Level 100`;
    setCsvInput(sample);
  };

  const handleDownloadSampleCsv = () => {
    const sample = `ID,Full Name,Email,Phone,Department,Level
10930001,Nana Kofi Poku,npoku@st.ug.edu.gh,+233244112233,Computer Science,Level 400
10930002,Adwoa Mansa Asamoah,amasamoah@st.ug.edu.gh,+233501122334,UG Business School,Level 300
10930003,Ebenezer Owusu-Ansah,eowusu@st.ug.edu.gh,+233278899001,School of Law,Level 200
10930004,Priscilla Boateng,pboateng@st.ug.edu.gh,+233209988776,College of Health Sciences,Level 400
10930005,Kwabena Darko Yeboah,kdyeboah@st.ug.edu.gh,+233261122334,Political Science,Level 100`;
    const blob = new Blob([sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'electus_voter_roll_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleProcessCsv = () => {
    if (!csvInput.trim()) return;
    const res = electionStore.importVotersCsv(activeElection.id, csvInput);
    setImportResult(res);
  };

  const handleExtendVoting = () => {
    if (!extendReason) {
      alert('A formal justification reason is required to extend voting hours.');
      return;
    }
    const currentEnd = new Date(activeElection.endDate);
    currentEnd.setHours(currentEnd.getHours() + parseInt(extendHours, 10));
    
    electionStore.logAuditEvent(
      'election_extended',
      activeElection.code,
      `Voting hours extended by ${extendHours} hour(s). Justification: ${extendReason}`,
      { extendedHours: extendHours, reason: extendReason },
      activeElection.id
    );

    // Update in store
    const activeEl = electionStore.getState().elections.find(e => e.id === activeElection.id);
    if (activeEl) {
      activeEl.endDate = currentEnd.toISOString();
      activeEl.updatedAt = new Date().toISOString();
    }

    setIsExtendModalOpen(false);
    setExtendReason('');
  };

  const handleStatusTransition = (targetStatus: ElectionStatus, reason?: string) => {
    const res = electionStore.transitionElectionStatus(activeElection.id, targetStatus, reason);
    if (!res.success) {
      alert(res.error);
    }
  };

  const handleFinalize = () => {
    if (window.confirm('Are you ready to officially scrutinize and finalize election tallies as Returning Officer? This will lock all ballots.')) {
      const res = electionStore.finalizeResults(activeElection.id, 'Scrutiny verified without objections.');
      if (!res.success) alert(res.error);
      else setActiveTab('results');
    }
  };

  const handlePublish = () => {
    if (window.confirm('Publish certified results to the public transparency portal?')) {
      const res = electionStore.publishResults(activeElection.id);
      if (!res.success) alert(res.error);
    }
  };

  return (
    <div className="container-wide" style={{ padding: '32px 24px' }}>
      {/* Live election summary — hidden while configuring a new contest */}
      {activeTab !== 'wizard' && (
      <div style={{ 
        background: 'var(--navy)', 
        borderRadius: 'var(--radius-xl)', 
        padding: '24px 32px', 
        color: '#FFFFFF',
        marginBottom: '28px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className={`status-badge status-${activeElection.status}`}>
                <span className="status-dot" /> {activeElection.status}
              </span>
              <span className="crypto-badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)', border: 'none' }}>
                CODE: {activeElection.code}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                {activeElection.electionType}
              </span>
            </div>

            <h1 style={{ fontSize: '26px', color: '#FFFFFF', fontWeight: 800 }}>
              {activeElection.title}
            </h1>
          </div>

          {/* Real-time countdown & Quick state controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ 
              background: 'rgba(255,255,255,0.06)', 
              border: '1px solid rgba(255,255,255,0.12)', 
              borderRadius: 'var(--radius-md)', 
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '13.5px',
              color: 'var(--emerald-bright)'
            }}>
              <Clock size={16} />
              <span>{countdownString}</span>
            </div>

            {activeElection.status === 'live' && (
              <>
                <button 
                  className="btn btn-sm btn-outline-emerald" 
                  onClick={() => setIsExtendModalOpen(true)}
                  style={{ color: '#FFFFFF', borderColor: 'var(--emerald)' }}
                >
                  Extend Voting
                </button>
                <button 
                  className="btn btn-sm btn-danger" 
                  onClick={() => handleStatusTransition('closed', 'Voting period concluded according to schedule.')}
                >
                  Close Election
                </button>
              </>
            )}

            {activeElection.status === 'closed' && (
              <button className="btn btn-sm btn-primary" onClick={handleFinalize}>
                <ShieldCheck size={14} /> Finalize Results
              </button>
            )}

            {activeElection.status === 'results_finalized' && (
              <button className="btn btn-sm btn-primary" onClick={handlePublish}>
                <CheckCircle2 size={14} /> Publish Certified Results
              </button>
            )}
          </div>
        </div>

        {/* 4 Statistics KPI Cards — bento tiles */}
        <div className="bento-box bento-box--dark">
          <div className="bento-tile">
            <div className="bento-tile-label"><Users size={14} /> Eligible voters</div>
            <div className="bento-tile-value num-tabular">{activeElection.totalEligibleVoters.toLocaleString()}</div>
            <div className="bento-tile-note">Verified registry roll</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><Vote size={14} /> Ballots recorded</div>
            <div className="bento-tile-value num-tabular">{activeElection.totalBallotsCast.toLocaleString()}</div>
            <div className="bento-tile-note">Counted privately</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><BarChart3 size={14} /> Turnout percentage</div>
            <div className="bento-tile-value num-tabular">{turnoutPercent}%</div>
            <div className="bento-tile-note">Above the required turnout</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><Clock size={14} /> Remaining voters</div>
            <div className="bento-tile-value num-tabular">{remainingVoters.toLocaleString()}</div>
            <div className="bento-tile-note">Uncast eligible participants</div>
          </div>
        </div>
      </div>
      )}

      {/* Admin Sub-Tabs Navigation (PRD Section 73) */}
      <div className="tabs-nav">
        <button 
          className={`tab-btn ${activeTab === 'monitor' ? 'active' : ''}`}
          onClick={() => setActiveTab('monitor')}
        >
          <Activity size={15} /> Live monitor
        </button>

        <button 
          className={`tab-btn ${activeTab === 'wizard' ? 'active' : ''}`}
          onClick={() => setActiveTab('wizard')}
        >
          <Sliders size={15} /> Setup wizard
        </button>

        <button 
          className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
        >
          <Award size={15} /> Results
        </button>

        <button 
          className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <FileText size={15} /> Activity log ({auditEvents.length})
        </button>

        <button 
          className={`tab-btn ${activeTab === 'support' ? 'active' : ''}`}
          onClick={() => setActiveTab('support')}
        >
          <Headphones size={15} /> Support ({tickets.length})
        </button>
      </div>

      {/* TAB 1: LIVE MONITOR & SYSTEM HEALTH (PRD Section 31, 32, 33) */}
      {activeTab === 'monitor' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px' }}>
          {/* Left: Live Turnout Velocity */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '17px', color: 'var(--navy)' }}>
                  Voting Activity &amp; Velocity Over Time
                </h3>
                <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  Aggregated ballot ingestion frequency (Identity decoupled)
                </span>
              </div>
              <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                ● REAL-TIME STREAM
              </span>
            </div>

            {/* Turnout Velocity Simulation Bars */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-end', 
              gap: '12px', 
              height: '160px', 
              padding: '16px 0', 
              borderBottom: '1px solid var(--border)',
              marginBottom: '16px'
            }}>
              {[
                { time: '08:00', val: 320, pct: '35%' },
                { time: '10:00', val: 940, pct: '75%' },
                { time: '12:00', val: 1420, pct: '95%' },
                { time: '14:00', val: 1850, pct: '100%' },
                { time: '16:00', val: 1210, pct: '80%' },
                { time: '18:00', val: 890, pct: '60%' },
                { time: '20:00', val: 640, pct: '45%' },
                { time: 'Now', val: 410, pct: '30%' },
              ].map((bar, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div 
                    style={{ 
                      width: '100%', 
                      height: bar.pct, 
                      background: i === 7 ? 'var(--emerald-bright)' : 'var(--emerald)', 
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s ease'
                    }} 
                    title={`${bar.val} votes cast`}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>{bar.time}</span>
                </div>
              ))}
            </div>

            {/* Turnout Progress Bar */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 600, color: 'var(--navy)' }}>Total Turnout Progression</span>
                <span style={{ fontWeight: 700, color: 'var(--emerald)' }} className="num-tabular">
                  {turnoutPercent}% ({activeElection.totalBallotsCast.toLocaleString()} / {activeElection.totalEligibleVoters.toLocaleString()})
                </span>
              </div>
              <div className="progress-bar-bg" style={{ height: '12px' }}>
                <div className="progress-bar-fill" style={{ width: `${turnoutPercent}%` }} />
              </div>
            </div>

            {/* Recent Anonymized Ballot Receipts */}
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--navy)', marginBottom: '10px' }}>
                Latest ballot receipts
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {state.ballotReceipts.slice(0, 4).map(rcpt => (
                  <div key={rcpt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-warm)', borderRadius: 'var(--radius-md)', fontSize: '12.5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={14} color="var(--emerald)" />
                      <span className="crypto-badge">{rcpt.receiptReference}</span>
                    </div>
                    <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {new Date(rcpt.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Election Health Status (PRD Section 33) */}
          <div className="card">
            <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '16px' }}>
              Election Health &amp; Subsystem Telemetry
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Voting Service</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Ballot submission gateway</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ● {health.votingService.toUpperCase()}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Authentication Service</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>ID Verification &amp; OTP routing</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ● {health.authenticationService.toUpperCase()}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Database Service</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Encrypted persistence storage</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ● {health.databaseService.toUpperCase()}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Ballot storage</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Votes kept private</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ● {health.voteRecordingService.toUpperCase()}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>Security Monitoring</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Fraud &amp; anomaly detection</div>
                </div>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  ● NO ALERTS ({health.activeAlertsCount})
                </span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={() => onNavigateToVote(activeElection.id)}
                  style={{ flex: 1 }}
                >
                  <Eye size={15} /> Open Voter View
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => onNavigateToResults(activeElection.id)}
                  style={{ flex: 1 }}
                >
                  Public Results
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ELECTION WIZARD & CONFIGURATION (PRD Section 18-30) */}
      {activeTab === 'wizard' && (
        <div className="card">
          {/* Wizard Steps Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--emerald)', textTransform: 'uppercase', fontWeight: 800 }}>
                ELECTION CONFIGURATION WORKSPACE • STEP {wizardStep} OF 9
              </span>
              <h2 style={{ fontSize: '20px', color: 'var(--navy)', marginTop: '2px' }}>
                {wizardStep === 1 && 'Step 1: Basic Information'}
                {wizardStep === 2 && 'Step 2: Election Schedule'}
                {wizardStep === 3 && 'Step 3: Voter Roster & CSV Ingestion'}
                {wizardStep === 4 && 'Step 4: Voter Groups & Eligibility Engine'}
                {wizardStep === 5 && 'Step 5: Positions & Voting Rules'}
                {wizardStep === 6 && 'Step 6: Candidates & Manifesto Vetting'}
                {wizardStep === 7 && 'Step 7: Ballot Design & Ordering'}
                {wizardStep === 8 && 'Step 8: Authentication & Security Rules'}
                {wizardStep === 9 && 'Step 9: Automated Election Readiness Check'}
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {wizardStep > 1 && (
                <button className="btn btn-secondary btn-sm" onClick={() => setWizardStep(wizardStep - 1)}>
                  Previous Step
                </button>
              )}
              {wizardStep < 9 && (
                <button className="btn btn-primary btn-sm" onClick={() => setWizardStep(wizardStep + 1)}>
                  Next Step
                </button>
              )}
            </div>
          </div>

          {/* Stepper Dots */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '28px' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(s => (
              <div 
                key={s}
                onClick={() => setWizardStep(s)}
                style={{ 
                  flex: 1, 
                  height: '4px', 
                  borderRadius: '2px', 
                  cursor: 'pointer',
                  backgroundColor: s === wizardStep ? 'var(--navy)' : s < wizardStep ? 'var(--emerald)' : '#E2E8F0',
                  transition: 'background-color 0.15s ease'
                }}
                title={`Jump to step ${s}`}
              />
            ))}
          </div>

          {/* STEP 1: Basic Information */}
          {wizardStep === 1 && (
            <div>
              <div className="form-group">
                <label className="form-label">Election Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Election Description &amp; Bylaw Authority</label>
                <textarea 
                  className="form-textarea" 
                  rows={3}
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Election Classification</label>
                  <input type="text" className="form-input" value={editType} onChange={e => setEditType(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Timezone</label>
                  <input type="text" className="form-input" value={editTimezone} onChange={e => setEditTimezone(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    electionStore.updateElection(activeElection.id, {
                      title: editTitle,
                      description: editDesc,
                      electionType: editType,
                      timezone: editTimezone,
                    });
                    setSaveSuccessMsg('Election details updated successfully!');
                    setTimeout(() => setSaveSuccessMsg(''), 3000);
                  }}
                >
                  Save Basic Details
                </button>
              </div>
              {saveSuccessMsg && (
                <div style={{ color: 'var(--emerald)', fontSize: '13px', marginTop: '8px', textAlign: 'right', fontWeight: 600 }}>
                  ✓ {saveSuccessMsg}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Schedule */}
          {wizardStep === 2 && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <div className="form-group">
                  <label className="form-label">Poll Opening Date &amp; Time (UTC/GMT)</label>
                  <input 
                    type="datetime-local" 
                    className="form-input" 
                    value={editStartDate}
                    onChange={e => setEditStartDate(e.target.value)} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Poll Closing Date &amp; Time (UTC/GMT)</label>
                  <input 
                    type="datetime-local" 
                    className="form-input" 
                    value={editEndDate}
                    onChange={e => setEditEndDate(e.target.value)} 
                  />
                </div>
              </div>

              <div style={{ background: 'var(--surface-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '16px' }}>
                <div style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
                  Calculated Election Duration: {Math.max(1, Math.round((new Date(editEndDate).getTime() - new Date(editStartDate).getTime()) / (1000 * 60 * 60)))} Hours
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Extensions after this time need a reason and are recorded.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    electionStore.updateElection(activeElection.id, {
                      startDate: new Date(editStartDate).toISOString(),
                      endDate: new Date(editEndDate).toISOString(),
                    });
                    setSaveSuccessMsg('Schedule updated successfully!');
                    setTimeout(() => setSaveSuccessMsg(''), 3000);
                  }}
                >
                  Save Schedule Configuration
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Voters CSV Ingestion (PRD Section 20) */}
          {wizardStep === 3 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
                  Import student or membership rosters directly. The engine validates records, detects duplicate IDs, and prevents silent corruptions.
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={handleDownloadSampleCsv}>
                    <Download size={14} /> Download CSV Template
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleLoadSampleCsv}>
                    <FileSpreadsheet size={14} /> Paste Sample Roster
                  </button>
                </div>
              </div>

              <div className="form-group">
                <textarea 
                  className="form-textarea" 
                  rows={6}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
                  placeholder="Paste CSV text here: ID,Full Name,Email,Phone,Department,Level..."
                  value={csvInput}
                  onChange={e => setCsvInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  Current roster contains <strong>{voters.length.toLocaleString()}</strong> registered voters.
                </span>
                <button className="btn btn-primary btn-sm" onClick={handleProcessCsv}>
                  <Upload size={14} /> Validate &amp; Import Roster
                </button>
              </div>

              {importResult && (
                <div style={{ 
                  background: importResult.success ? '#F0FDF4' : '#FEF2F2', 
                  border: `1px solid ${importResult.success ? '#86EFAC' : '#FECACA'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  marginBottom: '20px'
                }}>
                  <div style={{ fontWeight: 700, color: importResult.success ? 'var(--emerald)' : 'var(--danger)', marginBottom: '6px' }}>
                    {importResult.success ? `Successfully imported ${importResult.importedCount} new voter records!` : 'Import Encountered Errors'}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Duplicates skipped: {importResult.duplicateCount} • Errors: {importResult.errors.length}
                  </div>
                </div>
              )}

              {/* Preview table */}
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Voter ID</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {voters.slice(0, 5).map(v => (
                      <tr key={v.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v.voterIdNumber}</td>
                        <td>{v.fullName}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{v.email}</td>
                        <td>{v.department}</td>
                        <td>
                          <span className={`status-badge status-${v.status === 'voted' ? 'live' : 'draft'}`} style={{ fontSize: '11px' }}>
                            {v.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 4: Voter Groups & Eligibility Engine (PRD Section 21 & 22) */}
          {wizardStep === 4 && (
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '18px' }}>
                Define who is eligible to cast a ballot in this election. Support general rolls, department-only, or composite eligibility.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div style={{ padding: '16px', border: '2px solid var(--emerald)', background: 'var(--sky-soft)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '6px' }}>
                    Everyone (General Union Roll)
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    All verified registered voters in the uploaded roster are eligible.
                  </p>
                </div>

                <div style={{ padding: '16px', border: '1px solid var(--border)', background: '#FFFFFF', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '6px' }}>
                    Faculty / Department Filter
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Restrict eligibility to Computer Science, Law, or Business school only.
                  </p>
                </div>

                <div style={{ padding: '16px', border: '1px solid var(--border)', background: '#FFFFFF', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '6px' }}>
                    Senior year turnout
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Filter by Level 400 AND Full Member status for graduation elections.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Positions & Voting Rules (PRD Section 23) */}
          {wizardStep === 5 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
                  Configure elective offices and voting limits (e.g. Single-choice President vs. Multiple-choice Executive Committee).
                </p>
                <button className="btn btn-primary btn-sm" onClick={() => setIsAddPosModalOpen(true)}>
                  <Plus size={14} /> Add Elective Position
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {positions.map(pos => (
                  <div key={pos.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg-warm)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '15px' }}>
                        {pos.order}. {pos.title}
                      </div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        {pos.description}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className="crypto-badge" style={{ background: '#FFFFFF' }}>
                        {pos.maxSelections === 1 ? 'Single-Choice (Choose 1)' : `Multiple-Choice (Choose up to ${pos.maxSelections})`}
                      </span>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                        title="Delete Position"
                        onClick={() => {
                          if (confirm(`Delete position "${pos.title}" and its candidate associations?`)) {
                            electionStore.deletePosition(pos.id);
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
                {positions.length === 0 && (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                    No elective positions added yet. Click &quot;Add Elective Position&quot; to configure the ballot.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: Candidates & Manifesto Vetting (PRD Section 24 & 25) */}
          {wizardStep === 6 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
                  Candidate profiles, photo vetting, manifesto verification, and Returning Officer approvals.
                </p>
                <button className="btn btn-primary btn-sm" onClick={() => setIsAddCandModalOpen(true)}>
                  <Plus size={14} /> Nominate Candidate
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                {candidates.map(cand => {
                  const pos = positions.find(p => p.id === cand.positionId);
                  return (
                    <div key={cand.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', background: '#FFFFFF' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                        <img 
                          src={cand.photoUrl} 
                          alt={cand.fullName} 
                          style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '14px' }}>{cand.fullName}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{pos?.title || 'Elective Candidate'}</div>
                        </div>
                      </div>

                      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {cand.manifesto}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
                        <span className={`status-badge status-${cand.approvalStatus === 'approved' ? 'published' : cand.approvalStatus === 'rejected' ? 'closed' : 'draft'}`} style={{ fontSize: '11px' }}>
                          {cand.approvalStatus}
                        </span>

                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          {cand.approvalStatus === 'pending' && (
                            <>
                              <button 
                                className="btn btn-sm btn-primary"
                                style={{ fontSize: '11px', padding: '4px 8px' }}
                                onClick={() => electionStore.updateCandidateStatus(cand.id, 'approved')}
                              >
                                <Check size={12} /> Approve
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                style={{ fontSize: '11px', padding: '4px 8px' }}
                                onClick={() => {
                                  const reason = prompt('Specify rejection reason:') || 'Nomination requirements unfulfilled';
                                  electionStore.updateCandidateStatus(cand.id, 'rejected', reason);
                                }}
                              >
                                <X size={12} /> Reject
                              </button>
                            </>
                          )}
                          <button 
                            className="btn btn-sm btn-outline-emerald"
                            style={{ fontSize: '11px', padding: '4px 8px' }}
                            onClick={() => setInspectedCandidate(cand)}
                          >
                            <Eye size={12} /> Manifesto
                          </button>
                          <button 
                            style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                            title="Remove Candidate"
                            onClick={() => {
                              if (confirm(`Remove candidate nominee ${cand.fullName}?`)) electionStore.deleteCandidate(cand.id);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {candidates.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                    No candidates nominated yet. Click &quot;Nominate Candidate&quot; to add nominees.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 7: Ballot Design & Ordering (PRD Section 26) */}
          {wizardStep === 7 && (
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '18px' }}>
                Configure ballot layout, position order, and candidate ordering strategy.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label className="form-label">Candidate Ordering Strategy</label>
                  <select 
                    className="form-select" 
                    value={activeElection.candidateOrdering}
                    onChange={e => electionStore.updateElection(activeElection.id, { candidateOrdering: e.target.value as any })}
                  >
                    <option value="randomized">Deterministic Randomization (Equal Exposure)</option>
                    <option value="alphabetical">Alphabetical Order</option>
                    <option value="manual">Manual Ballot Commission Order</option>
                  </select>
                  <div className="form-hint">
                    Randomization ensures no candidate gains positional ballot bias.
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Abstention Rule</label>
                  <select 
                    className="form-select" 
                    value={activeElection.allowAbstain ? 'yes' : 'no'}
                    onChange={e => electionStore.updateElection(activeElection.id, { allowAbstain: e.target.value === 'yes' })}
                  >
                    <option value="yes">Allow Explicit &quot;Abstain / None of the Above&quot; Option</option>
                    <option value="no">Require Direct Candidate Selection</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: Authentication & Security Rules (PRD Section 15) */}
          {wizardStep === 8 && (
            <div>
              <div className="form-group">
                <label className="form-label">Voter Authentication Strategy</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                  {[
                    { id: 'org_id_otp', title: 'Student / Org ID + OTP', desc: 'Voter enters ID followed by 6-digit verification OTP.' },
                    { id: 'email_otp', title: 'Institutional Email OTP', desc: 'Passcode sent directly to official campus email.' },
                    { id: 'phone_otp', title: 'SMS One-Time Passcode', desc: 'Verified phone numbers receive instant SMS challenge.' },
                    { id: 'sso', title: 'University / Corporate SSO', desc: 'Google Workspace or Microsoft Entra ID Single Sign-On.' },
                  ].map(method => (
                    <div 
                      key={method.id} 
                      onClick={() => electionStore.updateElection(activeElection.id, { authMethod: method.id as any })}
                      style={{ 
                        padding: '16px', 
                        borderRadius: 'var(--radius-md)', 
                        border: activeElection.authMethod === method.id ? '2px solid var(--emerald)' : '1px solid var(--border)',
                        background: activeElection.authMethod === method.id ? 'var(--sky-soft)' : '#FFFFFF',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>{method.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{method.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: READINESS CHECK (PRD Section 29) */}
          {wizardStep === 9 && (
            <div>
              <div style={{ 
                background: readiness.isReady ? '#F0FDF4' : '#FEF2F2', 
                border: `1px solid ${readiness.isReady ? '#86EFAC' : '#FECACA'}`,
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px'
              }}>
                {readiness.isReady ? (
                  <CheckCircle2 size={32} color="var(--emerald)" style={{ flexShrink: 0 }} />
                ) : (
                  <AlertCircle size={32} color="var(--danger)" style={{ flexShrink: 0 }} />
                )}

                <div>
                  <h3 style={{ fontSize: '18px', color: readiness.isReady ? 'var(--emerald)' : 'var(--danger)', marginBottom: '6px' }}>
                    {readiness.isReady ? 'Election Ready to Publish & Conduct' : `Readiness Verification: ${readiness.criticalIssues.length} Critical Issue(s)`}
                  </h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    {readiness.isReady 
                      ? 'Your election is ready. Voters, candidates, and ballot are all set.'
                      : 'Critical issues must be resolved before the election can transition to Scheduled or Live state.'}
                  </p>
                </div>
              </div>

              {/* Critical Issues List */}
              {readiness.criticalIssues.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--danger)', fontWeight: 800, marginBottom: '8px' }}>
                    Critical Blocking Issues ({readiness.criticalIssues.length})
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {readiness.criticalIssues.map((issue, idx) => (
                      <div key={idx} style={{ padding: '10px 14px', background: '#FEF2F2', borderRadius: 'var(--radius-sm)', border: '1px solid #FECACA', color: 'var(--danger)', fontSize: '13px' }}>
                        ✕ {issue}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings List */}
              {readiness.warnings.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--warning)', fontWeight: 800, marginBottom: '8px' }}>
                    Non-Blocking Warnings ({readiness.warnings.length})
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {readiness.warnings.map((warn, idx) => (
                      <div key={idx} style={{ padding: '10px 14px', background: 'var(--flame-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid #FDE68A', color: '#B45309', fontSize: '13px' }}>
                        ⚠ {warn}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                {activeElection.status === 'draft' && readiness.isReady && (
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleStatusTransition('live', 'Election readiness verified and opened for active voting.')}
                  >
                    Publish &amp; Open Live Voting Now
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCRUTINY & RESULTS (PRD Section 43, 44, 76, 77) */}
      {activeTab === 'results' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h2 style={{ fontSize: '20px', color: 'var(--navy)' }}>
                Official Electoral Scrutiny &amp; Results Dashboard
              </h2>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Final results, checked and ready
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setIsAuditModalOpen(true)}>
                <FileText size={14} /> Export Certified Audit Report
              </button>

              {activeElection.status === 'results_finalized' && (
                <button className="btn btn-primary btn-sm" onClick={handlePublish}>
                  <CheckCircle2 size={14} /> Publish to Public Results Portal
                </button>
              )}
            </div>
          </div>

          {/* Results per Position */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {resultsSummary.positions.map(pos => (
              <div key={pos.positionId} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                <div style={{ background: 'var(--surface-alt)', padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--navy)' }}>{pos.positionTitle}</span>
                  <span className="num-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Total Ballots Scrutinized: <strong>{pos.totalVotesCast.toLocaleString()}</strong>
                  </span>
                </div>

                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {pos.candidates.map(cand => (
                      <div key={cand.candidateId}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img src={cand.photoUrl} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                            <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--navy)' }}>
                              {cand.fullName}
                            </span>
                            {cand.isWinner && (
                              <span style={{ background: 'var(--sky-soft)', color: 'var(--emerald)', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                                ELECTED
                              </span>
                            )}
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--navy)' }} className="num-tabular">
                              {cand.votes.toLocaleString()} votes
                            </span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '12.5px', marginLeft: '8px' }} className="num-tabular">
                              ({cand.percentage}%)
                            </span>
                          </div>
                        </div>

                        {/* Horizontal Bar */}
                        <div className="progress-bar-bg" style={{ height: '10px' }}>
                          <div 
                            className="progress-bar-fill" 
                            style={{ 
                              width: `${cand.percentage}%`,
                              backgroundColor: cand.isWinner ? 'var(--emerald)' : 'var(--text-muted)'
                            }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: IMMUTABLE AUDIT LEDGER (PRD Section 48 & 78) */}
      {activeTab === 'audit' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '18px', color: 'var(--navy)' }}>
                Activity log
              </h2>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                All sensitive actions logged with actor identity, timestamp, and target resource.
              </span>
            </div>

            <button className="btn btn-primary btn-sm" onClick={() => setIsAuditModalOpen(true)}>
              <FileText size={14} /> Export Election Audit Report
            </button>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp (UTC)</th>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Target Resource</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditEvents.map(evt => (
                  <tr key={evt.id}>
                    <td style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                      {new Date(evt.timestamp).toLocaleString()}
                    </td>
                    <td style={{ fontWeight: 600 }}>{evt.actorName}</td>
                    <td style={{ textTransform: 'capitalize', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {evt.actorRole.replace('_', ' ')}
                    </td>
                    <td>
                      <span className="crypto-badge" style={{ fontSize: '11px' }}>
                        {evt.action}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{evt.affectedResource}</td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{evt.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: VOTER SUPPORT DESK (PRD Section 51) */}
      {activeTab === 'support' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ fontSize: '18px', color: 'var(--navy)' }}>
                Voter Assistance &amp; Helpdesk Queue
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Support agents help resolve OTP delivery delays and eligibility inquiries. Support personnel strictly CANNOT view voter ballot selections.
              </p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setIsAddTicketModalOpen(true)}>
              <Plus size={14} /> Open Support Ticket
            </button>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Voter Reference</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(tkt => (
                  <tr key={tkt.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{tkt.ticketNumber}</td>
                    <td>{tkt.voterReference}</td>
                    <td style={{ textTransform: 'capitalize' }}>{tkt.category.replace('_', ' ')}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{tkt.subject}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{tkt.description}</div>
                    </td>
                    <td>
                      <span className={`status-badge status-${tkt.status === 'resolved' ? 'published' : 'draft'}`} style={{ fontSize: '11px' }}>
                        {tkt.status}
                      </span>
                    </td>
                    <td>
                      {tkt.status !== 'resolved' && (
                        <button 
                          className="btn btn-sm btn-outline-emerald"
                          onClick={() => electionStore.resolveTicket(tkt.id)}
                        >
                          Mark Resolved
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Extend Voting Modal */}
      {isExtendModalOpen && (
        <div className="modal-overlay" onClick={() => setIsExtendModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '12px' }}>
              Extend Live Voting Hours
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Extensions need a reason and are recorded.
            </p>

            <div className="form-group">
              <label className="form-label">Extension Duration (Hours)</label>
              <select className="form-select" value={extendHours} onChange={e => setExtendHours(e.target.value)}>
                <option value="1">1 Hour</option>
                <option value="2">2 Hours</option>
                <option value="4">4 Hours</option>
                <option value="12">12 Hours</option>
                <option value="24">24 Hours</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Mandatory Electoral Justification Reason</label>
              <textarea 
                className="form-textarea" 
                rows={3} 
                placeholder="e.g. Heavy network congestion on campus WiFi reported between 12:00-14:00; Electoral Commission approved 2-hour extension."
                value={extendReason}
                onChange={e => setExtendReason(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setIsExtendModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleExtendVoting}>
                Log &amp; Extend Voting Hours
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Manifesto Modal */}
      {inspectedCandidate && (
        <CandidateManifestoModal 
          candidate={inspectedCandidate}
          onClose={() => setInspectedCandidate(null)}
        />
      )}

      {/* Audit Report Modal */}
      {isAuditModalOpen && (
        <AuditReportModal 
          organization={state.organization}
          election={activeElection}
          resultsSummary={resultsSummary}
          auditEvents={auditEvents}
          onClose={() => setIsAuditModalOpen(false)}
        />
      )}

      {/* Add Elective Position Modal */}
      {isAddPosModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddPosModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>
              Add Elective Position
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Configure a new office on the ballot (e.g. Faculty Representative, Secretary, Council Member).
            </p>

            <form onSubmit={e => {
              e.preventDefault();
              if (!newPosTitle.trim()) return;
              const maxSel = Math.max(1, parseInt(newPosMax, 10) || 1);
              electionStore.addPosition({
                electionId: activeElection.id,
                title: newPosTitle.trim(),
                description: newPosDesc.trim() || `Official ballot position for ${newPosTitle.trim()}`,
                maxSelections: maxSel,
                minSelections: newPosRequired ? 1 : 0,
                isRequired: newPosRequired,
                order: positions.length + 1,
              });
              setNewPosTitle('');
              setNewPosDesc('');
              setNewPosMax('1');
              setIsAddPosModalOpen(false);
            }}>
              <div className="form-group">
                <label className="form-label">Position Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="e.g. General Secretary / SRC Representative"
                  value={newPosTitle}
                  onChange={e => setNewPosTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Position Description</label>
                <textarea 
                  className="form-textarea" 
                  rows={2} 
                  placeholder="Brief mandate or role description..."
                  value={newPosDesc}
                  onChange={e => setNewPosDesc(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Max Selections Allowed</label>
                  <select 
                    className="form-select"
                    value={newPosMax}
                    onChange={e => setNewPosMax(e.target.value)}
                  >
                    <option value="1">1 (Single-Choice Office)</option>
                    <option value="2">2 (Multi-Seat)</option>
                    <option value="3">3 (Multi-Seat)</option>
                    <option value="4">4 (Multi-Seat)</option>
                    <option value="5">5 (Multi-Seat)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Selection Requirement</label>
                  <select 
                    className="form-select"
                    value={newPosRequired ? 'required' : 'optional'}
                    onChange={e => setNewPosRequired(e.target.value === 'required')}
                  >
                    <option value="required">Mandatory Selection</option>
                    <option value="optional">Optional Selection</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddPosModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Position
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Candidate Nominee Modal */}
      {isAddCandModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddCandModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>
              Nominate Candidate
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Register a new nominee. The candidate will initially enter &quot;Pending&quot; status awaiting Returning Officer vetting.
            </p>

            <form onSubmit={e => {
              e.preventDefault();
              if (!newCandName.trim()) return;
              const targetPosId = newCandPosId || (positions[0] ? positions[0].id : '');
              if (!targetPosId) {
                alert('Please create at least one elective position first.');
                return;
              }
              const prioritiesArr = newCandPriority
                ? newCandPriority.split(',').map(p => p.trim()).filter(p => p.length > 0)
                : ['Integrity & Advocacy'];

              electionStore.addCandidate({
                electionId: activeElection.id,
                positionId: targetPosId,
                fullName: newCandName.trim(),
                department: newCandDept.trim() || 'General Membership',
                photoUrl: newCandPhoto.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                biography: newCandBio.trim() || `${newCandName.trim()} is a qualified student candidate.`,
                manifesto: newCandManifesto.trim() || 'Dedicated to transparent leadership and student service.',
                priorities: prioritiesArr,
                approvalStatus: 'pending',
                order: candidates.length + 1,
              });

              setNewCandName('');
              setNewCandDept('');
              setNewCandPhoto('');
              setNewCandBio('');
              setNewCandManifesto('');
              setNewCandPriority('');
              setIsAddCandModalOpen(false);
            }}>
              <div className="form-group">
                <label className="form-label">Full Name / Ticket</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="e.g. Kofi Boakye-Yiadom"
                  value={newCandName}
                  onChange={e => setNewCandName(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Contesting Position</label>
                  <select 
                    className="form-select"
                    value={newCandPosId || (positions[0] ? positions[0].id : '')}
                    onChange={e => setNewCandPosId(e.target.value)}
                  >
                    {positions.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Department / School</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Computer Science"
                    value={newCandDept}
                    onChange={e => setNewCandDept(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Profile Photo URL</label>
                <input 
                  type="url" 
                  className="form-input" 
                  placeholder="https://... (or leave empty for default avatar)"
                  value={newCandPhoto}
                  onChange={e => setNewCandPhoto(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Biography</label>
                <textarea 
                  className="form-textarea" 
                  rows={2} 
                  placeholder="Academic standing, leadership background..."
                  value={newCandBio}
                  onChange={e => setNewCandBio(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Key Priorities (comma-separated)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. 24/7 WiFi, Student Welfare Fund, Transparent Dues"
                  value={newCandPriority}
                  onChange={e => setNewCandPriority(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Manifesto</label>
                <textarea 
                  className="form-textarea" 
                  rows={3} 
                  placeholder="Comprehensive campaign manifesto statement..."
                  value={newCandManifesto}
                  onChange={e => setNewCandManifesto(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddCandModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Register Nominee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Support Ticket Modal */}
      {isAddTicketModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddTicketModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>
              Open Voter Support Ticket
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Log voter inquiries regarding OTP delivery, roster checks, or technical assistance.
            </p>

            <form onSubmit={e => {
              e.preventDefault();
              if (!newTktSubj.trim() || !newTktVoterRef.trim()) return;
              electionStore.createSupportTicket(
                activeElection.id,
                newTktVoterRef.trim(),
                newTktCat,
                newTktSubj.trim(),
                newTktDesc.trim() || 'Assistance requested by voter.'
              );
              setNewTktVoterRef('');
              setNewTktSubj('');
              setNewTktDesc('');
              setIsAddTicketModalOpen(false);
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Voter Student / Member ID</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    placeholder="e.g. 10928374"
                    value={newTktVoterRef}
                    onChange={e => setNewTktVoterRef(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select 
                    className="form-select"
                    value={newTktCat}
                    onChange={e => setNewTktCat(e.target.value as any)}
                  >
                    <option value="otp_problem">OTP Delivery Delay</option>
                    <option value="eligibility">Eligibility / Roster Query</option>
                    <option value="login_issues">Login Credentials Issue</option>
                    <option value="technical_glitch">Technical Glitch</option>
                    <option value="other">Other Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="e.g. SMS OTP not received on Telecel network"
                  value={newTktSubj}
                  onChange={e => setNewTktSubj(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Action Notes</label>
                <textarea 
                  className="form-textarea" 
                  rows={3} 
                  placeholder="Details of the support call or email..."
                  value={newTktDesc}
                  onChange={e => setNewTktDesc(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddTicketModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Log Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
