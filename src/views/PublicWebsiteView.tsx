import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Vote, 
  Users, 
  Lock, 
  CheckCircle, 
  CheckCircle2, 
  ChevronRight, 
  Calendar, 
  Eye, 
  FileCheck, 
  HelpCircle,
  Building,
  GraduationCap,
  Briefcase,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Election } from '../types/election';
import { BookDemoModal } from '../components/BookDemoModal';

interface PublicWebsiteViewProps {
  activeElection: Election;
  onNavigateToConsole: () => void;
  onNavigateToVote: () => void;
  onNavigateToResults: () => void;
  onStartElectionWizard: () => void;
}

export const PublicWebsiteView: React.FC<PublicWebsiteViewProps> = ({
  activeElection,
  onNavigateToConsole,
  onNavigateToVote,
  onNavigateToResults,
  onStartElectionWizard,
}) => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [activeLifecycleStage, setActiveLifecycleStage] = useState(3);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const lifecycleStages = [
    { title: '1. Plan', desc: 'Define electoral bylaws, positions, schedules, and eligibility requirements.' },
    { title: '2. Register', desc: 'Import student or membership rosters via CSV with automated validation and duplicate checks.' },
    { title: '3. Configure', desc: 'Vetting and approving candidates, manifestos, randomized ballot design, and auth methods.' },
    { title: '4. Vote', desc: 'Secure mobile-first voting with OTP authentication, zero-knowledge ballot secrecy, and double-vote blocks.' },
    { title: '5. Count', desc: 'Automated cryptographic tallying with zero manual ballot tampering access.' },
    { title: '6. Publish', desc: 'Official Returning Officer scrutiny and certification before releasing results.' },
    { title: '7. Audit', desc: 'Tamper-evident administrative audit logs and downloadable non-repudiation reports.' },
  ];

  const faqs = [
    {
      q: 'How does Electus protect ballot secrecy?',
      a: 'The system enforces a strict architectural separation between Voter Identity ("Who is this voter?") and the Ballot Content ("What did they vote for?"). Once identity is verified and the ballot is sealed, the voter record is flagged as "voted" while the actual ballot choices are anonymized in a segregated vault with no foreign-key link to the voter identity.'
    },
    {
      q: 'Can administrators edit or see how a specific person voted?',
      a: 'No. By architectural design, there is no database schema or UI capability for any administrator, system operator, or support agent to view or alter an individual\'s cast ballot. The system guarantees that ballots cannot be tampered with.'
    },
    {
      q: 'How are double votes prevented?',
      a: 'Each eligible voter has an atomic participation state. Upon submitting a valid ballot, their status transitions permanently to "voted", a cryptographic receipt reference is generated for the voter, and any subsequent submission attempts are rejected immediately.'
    },
    {
      q: 'Does it support low-bandwidth mobile devices?',
      a: 'Yes. The voter portal is designed mobile-first with ultra-fast page weights, high-contrast accessible controls, and resilient session preservation in the event of brief network drops.'
    },
    {
      q: 'Who can finalize and declare election results?',
      a: 'Only authorized Returning Officers or Electoral Commissioners can execute the formal finalization workflow. After automated integrity checks pass, the Returning Officer signs off with a cryptographic SHA-256 seal before public release.'
    }
  ];

  return (
    <div style={{ background: 'var(--bg-warm)' }}>
      {/* Top Trust Notice Bar */}
      <div style={{ background: 'var(--navy-dark)', color: '#94A3B8', padding: '8px 24px', fontSize: '12.5px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <span style={{ color: 'var(--emerald-bright)', fontWeight: 700, marginRight: '6px' }}>● ACTIVE PILOT</span>
        Electoral Infrastructure deployed for Universities, Professional Bodies & Trade Unions across Ghana & West Africa.
      </div>

      {/* HERO SECTION (PRD Section 8 & 86) */}
      <section style={{ padding: '72px 0 60px 0', position: 'relative', overflow: 'hidden' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '860px', margin: '0 auto 48px auto' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              background: '#E8F7F2', 
              border: '1px solid var(--emerald-border)',
              borderRadius: '999px',
              padding: '6px 16px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'var(--emerald)',
              marginBottom: '20px'
            }}>
              <ShieldCheck size={15} />
              <span>Institutional Digital Election Infrastructure</span>
            </div>

            <h1 style={{ 
              fontSize: 'clamp(36px, 5.2vw, 58px)', 
              fontWeight: 800, 
              color: 'var(--navy)', 
              letterSpacing: '-0.03em', 
              lineHeight: 1.12,
              marginBottom: '20px' 
            }}>
              Run elections people can trust.
            </h1>

            <p style={{ 
              fontSize: '18px', 
              color: 'var(--text-secondary)', 
              lineHeight: 1.6, 
              maxWidth: '680px', 
              margin: '0 auto 32px auto' 
            }}>
              Manage voters, candidates, ballots, results, and auditable election reporting from one secure platform. Engineered for complete institutional integrity.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg" onClick={onNavigateToVote}>
                <Vote size={18} />
                Experience Live Voting Portal
              </button>
              
              <button className="btn btn-navy btn-lg" onClick={onNavigateToConsole}>
                <Layers size={18} />
                Open Organization Console
              </button>

              <button className="btn btn-secondary btn-lg" onClick={() => setIsDemoModalOpen(true)}>
                Book a Demo
              </button>
            </div>
          </div>

          {/* SOPHISTICATED PRODUCT UI HERO MOCKUP (PRD Section 8: Not stock photos, use actual UI) */}
          <div style={{ 
            background: 'var(--navy)', 
            borderRadius: 'var(--radius-xl)', 
            border: '1px solid rgba(255, 255, 255, 0.12)', 
            boxShadow: '0 25px 50px -12px rgba(11, 18, 32, 0.35)', 
            overflow: 'hidden',
            maxWidth: '1100px',
            margin: '0 auto'
          }}>
            {/* Window Top Bar */}
            <div style={{ 
              background: 'rgba(255,255,255,0.05)', 
              padding: '14px 20px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              borderBottom: '1px solid rgba(255,255,255,0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#F59E0B' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981' }} />
                </div>
                <span style={{ color: '#94A3B8', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                  electus.internal/console/elections/EL-2026-00482
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="status-badge status-live" style={{ padding: '3px 8px', fontSize: '11px' }}>
                  <span className="status-dot" /> LIVE ELECTION
                </div>
                <span style={{ color: '#94A3B8', fontSize: '12px' }}>
                  University of Ghana SRC
                </span>
              </div>
            </div>

            {/* Mockup Dashboard Content */}
            <div style={{ padding: '32px', color: '#FFFFFF' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px', marginBottom: '24px' }}>
                {/* Live Stats Card */}
                <div style={{ 
                  background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid rgba(255,255,255,0.08)', 
                  borderRadius: 'var(--radius-lg)', 
                  padding: '24px' 
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald-bright)', fontWeight: 700 }}>
                        REAL-TIME PARTICIPATION MONITOR
                      </div>
                      <h3 style={{ fontSize: '18px', color: '#FFFFFF', marginTop: '4px' }}>
                        {activeElection.title}
                      </h3>
                    </div>
                    <div className="crypto-badge" style={{ background: 'rgba(255,255,255,0.08)', color: '#CBD5E1', border: 'none' }}>
                      CODE: {activeElection.code}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>ELIGIBLE VOTERS</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
                        {activeElection.totalEligibleVoters.toLocaleString()}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>BALLOTS RECORDED</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--emerald-bright)' }} className="num-tabular">
                        {activeElection.totalBallotsCast.toLocaleString()}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>TURNOUT RATE</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
                        {((activeElection.totalBallotsCast / activeElection.totalEligibleVoters) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94A3B8', marginBottom: '6px' }}>
                      <span>Electoral Quorum Progress</span>
                      <span className="num-tabular" style={{ color: 'var(--emerald-bright)', fontWeight: 600 }}>
                        {activeElection.totalBallotsCast.toLocaleString()} of {activeElection.totalEligibleVoters.toLocaleString()} cast
                      </span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          width: `${(activeElection.totalBallotsCast / activeElection.totalEligibleVoters) * 100}%`, 
                          height: '100%', 
                          background: 'linear-gradient(90deg, var(--emerald), var(--emerald-bright))' 
                        }} 
                      />
                    </div>
                  </div>
                </div>

                {/* Health & Verification Card */}
                <div style={{ 
                  background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid rgba(255,255,255,0.08)', 
                  borderRadius: 'var(--radius-lg)', 
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', fontWeight: 700, marginBottom: '14px' }}>
                      INTEGRITY GUARDS & HEALTH
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                        <span style={{ color: '#CBD5E1' }}>Ballot Vault Secrecy</span>
                        <span style={{ color: 'var(--emerald-bright)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle size={13} /> Enforced
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                        <span style={{ color: '#CBD5E1' }}>Double-Vote Interceptor</span>
                        <span style={{ color: 'var(--emerald-bright)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle size={13} /> Active
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                        <span style={{ color: '#CBD5E1' }}>Audit Event Ledger</span>
                        <span style={{ color: 'var(--emerald-bright)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle size={13} /> Immutable
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                        <span style={{ color: '#CBD5E1' }}>Cryptographic Hash</span>
                        <span style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                          SHA-256:7f89d3a...
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <button 
                      className="btn btn-outline-emerald btn-sm" 
                      onClick={onNavigateToConsole}
                      style={{ width: '100%', color: '#FFFFFF', borderColor: 'var(--emerald)' }}
                    >
                      <Eye size={14} /> Inspect Live Administrative Telemetry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST STATEMENT (PRD Section 14) */}
      <section style={{ padding: '36px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: '#FFFFFF' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '20px' }}>
            ENGINEERED TO CONDUCT ELECTIONS FOR LEADING AFRICAN INSTITUTIONS
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '40px', 
            alignItems: 'center', 
            flexWrap: 'wrap',
            color: 'var(--navy)',
            fontWeight: 700,
            fontSize: '15px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={20} color="var(--emerald)" /> Public & Private Universities
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Building size={20} color="var(--emerald)" /> Professional Councils & Bar Associations
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={20} color="var(--emerald)" /> Corporate AGMs & Shareholder Boards
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={20} color="var(--emerald)" /> Trade Unions & Worker Federations
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EVERYTHING YOUR ELECTION NEEDS (PRD Section 14) */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 52px auto' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald)', fontWeight: 800 }}>
              FULL-CYCLE INFRASTRUCTURE
            </span>
            <h2 style={{ fontSize: '32px', color: 'var(--navy)', marginTop: '6px', marginBottom: '12px' }}>
              Everything your election needs.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
              Not a superficial survey tool. Electus provides institutional-grade controls from roster ingestion to certified publication.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            {/* Voters */}
            <div className="card">
              <div style={{ background: '#E8F7F2', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--emerald)', marginBottom: '16px' }}>
                <Users size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Voter Ingestion & Roster Validation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Upload CSV rolls with automated duplicate detection, column mapping, and field validation. Never silently accept corrupted voter records.
              </p>
            </div>

            {/* Candidates */}
            <div className="card">
              <div style={{ background: '#EFF6FF', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--info)', marginBottom: '16px' }}>
                <FileCheck size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Candidate Profiles & Vetting</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Full candidate profiles with photograph, verified manifesto, policy priorities, and Returning Officer approval workflows.
              </p>
            </div>

            {/* Ballots */}
            <div className="card">
              <div style={{ background: '#FEF3C7', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#B45309', marginBottom: '16px' }}>
                <Vote size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Flexible Ballot Architecture</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Configure single-choice executive offices, multi-member committee voting, and deterministic candidate randomization.
              </p>
            </div>

            {/* Results */}
            <div className="card">
              <div style={{ background: '#F1F5F9', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--navy)', marginBottom: '16px' }}>
                <CheckCircle2 size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Certified Finalization Workflow</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Closing voting does not blindly publish data. Returning Officers review automated integrity tallies and certify results with digital signatures.
              </p>
            </div>

            {/* Security */}
            <div className="card">
              <div style={{ background: '#E8F7F2', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--emerald)', marginBottom: '16px' }}>
                <Lock size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Cryptographic Ballot Secrecy</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Architectural separation of identity and vote selection. Even system administrators cannot match a voter name to their candidate choice.
              </p>
            </div>

            {/* Analytics */}
            <div className="card">
              <div style={{ background: '#F8FAFC', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--navy)', marginBottom: '16px' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Non-Repudiation Audit Logs</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Immutable recording of all sensitive actions: election configuration, candidate approvals, voting extensions, and certification records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ELECTION LIFECYCLE (PRD Section 14 & 87) */}
      <section style={{ padding: '80px 0', background: 'var(--navy)', color: '#FFFFFF' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 48px auto' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--emerald-bright)', fontWeight: 800 }}>
              THE COMPLETE LIFECYCLE
            </span>
            <h2 style={{ fontSize: '32px', color: '#FFFFFF', marginTop: '6px', marginBottom: '12px' }}>
              Elections are an end-to-end journey.
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '16px' }}>
              Unlike superficial survey tools that only cover the casting moment, Electus owns the full institutional lifecycle from pre-election setup through certified audit.
            </p>
          </div>

          {/* Interactive Lifecycle Stages */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(7, 1fr)', 
            gap: '8px', 
            background: 'rgba(255,255,255,0.04)', 
            padding: '12px', 
            borderRadius: 'var(--radius-lg)', 
            border: '1px solid rgba(255,255,255,0.08)',
            marginBottom: '32px'
          }}>
            {lifecycleStages.map((stage, idx) => (
              <button
                key={idx}
                onClick={() => setActiveLifecycleStage(idx)}
                style={{
                  background: activeLifecycleStage === idx ? 'var(--emerald)' : 'transparent',
                  color: activeLifecycleStage === idx ? '#FFFFFF' : '#94A3B8',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 6px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'center'
                }}
              >
                {stage.title}
              </button>
            ))}
          </div>

          {/* Detailed Stage Highlight */}
          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            borderRadius: 'var(--radius-xl)', 
            border: '1px solid rgba(255,255,255,0.1)', 
            padding: '36px', 
            display: 'grid', 
            gridTemplateColumns: '1.2fr 1fr', 
            gap: '32px',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--emerald-bright)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '8px' }}>
                STAGE HIGHLIGHT
              </div>
              <h3 style={{ fontSize: '24px', color: '#FFFFFF', marginBottom: '14px' }}>
                {lifecycleStages[activeLifecycleStage].title}
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '15px', lineHeight: '1.7', marginBottom: '24px' }}>
                {lifecycleStages[activeLifecycleStage].desc}
              </p>

              <button className="btn btn-primary" onClick={onNavigateToConsole}>
                Explore in Administrative Console <ChevronRight size={16} />
              </button>
            </div>

            <div style={{ 
              background: 'rgba(0,0,0,0.25)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              border: '1px solid rgba(255,255,255,0.08)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--emerald-bright)', fontWeight: 700, fontSize: '13px', marginBottom: '12px' }}>
                <CheckCircle size={16} /> Architectural Guarantee
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#94A3B8' }}>
                <li>✓ Server-side validation on every transition</li>
                <li>✓ Multi-role authorization checks</li>
                <li>✓ Immutable cryptographic audit events logged</li>
                <li>✓ State transitions enforce strict state-machine rules</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: SECURITY ARCHITECTURE (PRD Section 5 & 60) */}
      <section style={{ padding: '80px 0', background: '#FFFFFF' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px auto' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald)', fontWeight: 800 }}>
              CRYPTOGRAPHIC ARCHITECTURE
            </span>
            <h2 style={{ fontSize: '32px', color: 'var(--navy)', marginTop: '6px', marginBottom: '12px' }}>
              Hard Separation: Identity vs. Ballot
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: '1.6' }}>
              Our design enforces voter privacy through architectural decoupling. 
              The system prevents ordinary administrators, engineers, or support agents from querying who voted for which candidate.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            {/* Identity Layer */}
            <div style={{ 
              border: '1px solid var(--border)', 
              borderRadius: 'var(--radius-xl)', 
              padding: '32px', 
              background: 'var(--bg-warm)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div style={{ background: '#E2E8F0', padding: '8px', borderRadius: '8px', color: 'var(--navy)' }}>
                  <Users size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', color: 'var(--navy)' }}>Layer 1: Voter Identity Registry</h3>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>&quot;Who is this voter?&quot;</span>
                </div>
              </div>

              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '18px' }}>
                Stores student ID, membership numbers, department eligibility, and participation status.
                Once a voter submits their ballot, their status transitions to <strong style={{ color: 'var(--navy)' }}>voted</strong> to prevent double casting.
              </p>

              <div style={{ background: '#FFFFFF', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#475569' }}>
                Voter Record: ID #10928374<br />
                Status: VOTED (Participation Confirmed)<br />
                Receipt: EBX-7F92-4891<br />
                Selection Reference: [CRYPTOGRAPHICALLY SEVERED]
              </div>
            </div>

            {/* Ballot Layer */}
            <div style={{ 
              border: '2px solid var(--emerald-border)', 
              borderRadius: 'var(--radius-xl)', 
              padding: '32px', 
              background: '#FFFFFF' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div style={{ background: 'var(--emerald)', padding: '8px', borderRadius: '8px', color: '#FFFFFF' }}>
                  <Lock size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', color: 'var(--navy)' }}>Layer 2: Anonymous Ballot Vault</h3>
                  <span style={{ fontSize: '12px', color: 'var(--emerald)', fontWeight: 600 }}>&quot;What was voted for?&quot;</span>
                </div>
              </div>

              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '18px' }}>
                Candidate selections are sealed in an isolated vault with zero foreign keys to the voter registry. 
                Tallies are calculated over anonymous votes, making retrospective surveillance mathematically impossible.
              </p>

              <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--emerald)' }}>
                Ballot Record #vrec-91827<br />
                Position: President &amp; Vice President<br />
                Selection: Ama Mensah &amp; Kofi Osei<br />
                Linked Voter: NULL (Anonymously Tallied)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: FAQ (PRD Section 14) */}
      <section style={{ padding: '80px 0' }}>
        <div className="container-narrow">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald)', fontWeight: 800 }}>
              TRANSPARENCY & ASSURANCE
            </span>
            <h2 style={{ fontSize: '30px', color: 'var(--navy)', marginTop: '4px' }}>
              Frequently Asked Questions
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqs.map((faq, index) => (
              <div 
                key={index}
                style={{ 
                  background: '#FFFFFF', 
                  border: '1px solid var(--border)', 
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden'
                }}
              >
                <div 
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  style={{ 
                    padding: '18px 20px', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '15px',
                    color: 'var(--navy)'
                  }}
                >
                  <span>{faq.q}</span>
                  <HelpCircle size={18} color={activeFaq === index ? 'var(--emerald)' : 'var(--text-secondary)'} />
                </div>
                {activeFaq === index && (
                  <div style={{ padding: '0 20px 20px 20px', color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.65' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11: FINAL CALL TO ACTION (PRD Section 14 & 80) */}
      <section style={{ padding: '80px 0', background: 'var(--navy)', color: '#FFFFFF', textAlign: 'center' }}>
        <div className="container-narrow">
          <h2 style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', marginBottom: '16px', letterSpacing: '-0.02em' }}>
            Ready to upgrade your institution&apos;s elections?
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '17px', lineHeight: '1.6', marginBottom: '32px' }}>
            Whether you represent a university union of 35,000 students or a professional council of 2,000 members, Electus delivers elections people can trust.
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={onStartElectionWizard}>
              <Sparkles size={18} />
              Create an Election Now
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => setIsDemoModalOpen(true)}>
              Schedule an Institutional Demo
            </button>
          </div>
        </div>
      </section>

      {/* Demo Modal */}
      <BookDemoModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} />
    </div>
  );
};
