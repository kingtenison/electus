import React, { useState } from 'react';
import { Candidate } from '../types/election';
import { electionStore, ElectusState } from '../services/electionStore';
import { 
  Vote, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Lock, 
  AlertCircle, 
  Eye, 
  Printer, 
  LogOut,
  Copy,
  Sparkles 
} from 'lucide-react';
import { CandidateManifestoModal } from '../components/CandidateManifestoModal';

interface VoterPortalViewProps {
  state: ElectusState;
  onNavigateToResults: (electionId: string) => void;
}

export const VoterPortalView: React.FC<VoterPortalViewProps> = ({
  state,
  onNavigateToResults,
}) => {
  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];
  const positions = electionStore.getElectionPositions(activeElection.id);
  const allCandidates = state.candidates.filter(c => c.electionId === activeElection.id);

  // Initialize phase derived from active session
  const [phase, setPhase] = useState<'auth' | 'voting' | 'review' | 'success'>(() => {
    if (state.currentVoterSession?.verified && state.currentVoterSession.electionId === activeElection.id) {
      return 'voting';
    }
    return 'auth';
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Auth Inputs
  const [voterIdInput, setVoterIdInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Voting Phase State
  const [currentPositionIndex, setCurrentPositionIndex] = useState(0);
  // Selections: { positionId: candidateId[] }
  const [selections, setSelections] = useState<Record<string, string[]>>({});

  // Success State
  const [ballotReceiptCode, setBallotReceiptCode] = useState('');
  const [recordedTimestamp, setRecordedTimestamp] = useState('');

  // Manifesto modal
  const [inspectedCandidate, setInspectedCandidate] = useState<Candidate | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Derive effective phase based on active voter session
  const isSessionActive = Boolean(state.currentVoterSession?.verified && state.currentVoterSession.electionId === activeElection.id);
  const currentPhase: 'auth' | 'voting' | 'review' | 'success' = 
    (!isSessionActive && phase !== 'success') ? 'auth' : phase;

  const currentPosition = positions[currentPositionIndex];
  const positionCandidates = currentPosition ? electionStore.getPositionCandidates(currentPosition.id) : [];

  // Handle Demo Quick-Select Voter
  const handleQuickDemoVoter = (id: string, otp: string, autoLogin: boolean = true) => {
    setVoterIdInput(id);
    setOtpInput(otp);
    setAuthError('');
    if (autoLogin) {
      setAuthLoading(true);
      setTimeout(() => {
        const res = electionStore.authenticateVoter(activeElection.id, id, otp);
        setAuthLoading(false);
        if (res.success && res.voter) {
          setPhase('voting');
        } else {
          setAuthError(res.error || 'Authentication failed. Please verify credentials.');
        }
      }, 200);
    }
  };

  // Authenticate voter
  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    setTimeout(() => {
      const res = electionStore.authenticateVoter(activeElection.id, voterIdInput, otpInput);
      setAuthLoading(false);

      if (res.success && res.voter) {
        setPhase('voting');
      } else {
        setAuthError(res.error || 'Authentication failed. Please verify credentials.');
      }
    }, 400);
  };

  // Toggle candidate selection
  const handleSelectCandidate = (candidateId: string) => {
    if (!currentPosition) return;
    const currentList = selections[currentPosition.id] || [];

    if (currentPosition.maxSelections === 1) {
      // Single-choice
      setSelections({
        ...selections,
        [currentPosition.id]: [candidateId],
      });
    } else {
      // Multiple-choice
      if (currentList.includes(candidateId)) {
        setSelections({
          ...selections,
          [currentPosition.id]: currentList.filter(id => id !== candidateId),
        });
      } else {
        if (currentList.length < currentPosition.maxSelections) {
          setSelections({
            ...selections,
            [currentPosition.id]: [...currentList, candidateId],
          });
        }
      }
    }
  };

  // Cast Ballot
  const handleCastBallot = () => {
    setShowConfirmModal(false);
    const voterId = state.currentVoterSession?.voterIdNumber || voterIdInput;

    const res = electionStore.castBallot(activeElection.id, voterId, selections);
    if (res.success && res.receiptReference) {
      setBallotReceiptCode(res.receiptReference);
      setRecordedTimestamp(new Date().toLocaleString());
      setPhase('success');
    } else {
      alert(res.error || 'Unable to record ballot. Please try again.');
    }
  };

  const handleCopyReceipt = () => {
    if (ballotReceiptCode) {
      navigator.clipboard.writeText(ballotReceiptCode);
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 3000);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleExit = () => {
    electionStore.clearVoterSession();
    setPhase('auth');
    setVoterIdInput('');
    setOtpInput('');
    setSelections({});
  };

  return (
    <div style={{ minHeight: '80vh', padding: '24px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Mobile-first Container (PRD Section 13 & 68) */}
      <div style={{ width: '100%', maxWidth: '640px' }}>
        
        {/* Top Persistent Election Header */}
        <div style={{ 
          background: 'var(--navy)', 
          color: '#FFFFFF', 
          borderRadius: 'var(--radius-lg)', 
          padding: '16px 20px', 
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: 'var(--shadow-card)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--emerald-bright)', textTransform: 'uppercase', fontWeight: 800 }}>
              <ShieldCheck size={14} /> SECURE VOTING GATEWAY
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF', marginTop: '2px' }}>
              {activeElection.title}
            </div>
          </div>

          {currentPhase !== 'auth' && (
            <button 
              onClick={handleExit}
              title="End session"
              style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#FFFFFF', padding: '6px 10px', borderRadius: 'var(--radius-sm)', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <LogOut size={13} /> Exit
            </button>
          )}
        </div>

        {/* PHASE 1: VOTER AUTHENTICATION (PRD Section 34 & 35) */}
        {currentPhase === 'auth' && (
          <div className="card" style={{ padding: '32px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ 
                width: '54px', 
                height: '54px', 
                borderRadius: '50%', 
                background: 'var(--sky-soft)', 
                color: 'var(--emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px auto'
              }}>
                <Lock size={26} />
              </div>
              <h2 style={{ fontSize: '22px', color: 'var(--navy)', marginBottom: '6px' }}>
                Sign in to vote
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.5' }}>
                Enter your ID and the 6-digit code sent to you.
              </p>
            </div>

            {/* Quick Demo Instant Access Callout */}
            <div style={{ 
              background: '#F0FDF4', 
              border: '1px solid #BBF7D0', 
              borderRadius: 'var(--radius-md)', 
              padding: '14px 16px', 
              marginBottom: '20px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={16} color="var(--emerald)" /> Just exploring?
                </div>
                <div style={{ fontSize: '12px', color: '#15803D', marginTop: '2px' }}>
                  Try the ballot instantly with a demo voter.
                </div>
              </div>
              <button 
                type="button" 
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (activeElection.status !== 'live') {
                    const liveEl = state.elections.find(e => e.status === 'live');
                    if (liveEl) {
                      electionStore.setActiveElection(liveEl.id);
                      setTimeout(() => {
                        electionStore.authenticateVoter(liveEl.id, '10928374', '482910');
                        setPhase('voting');
                      }, 100);
                      return;
                    }
                  }
                  handleQuickDemoVoter('10928374', '482910', true);
                }}
              >
                {activeElection.status === 'live' ? 'Try the ballot →' : 'Open live election →'}
              </button>
            </div>

            {/* Non-Live Advisory Banner */}
            {activeElection.status !== 'live' && (
              <div style={{ 
                background: 'var(--flame-soft)', 
                border: '1px solid #FDE68A', 
                borderRadius: 'var(--radius-md)', 
                padding: '14px', 
                color: '#B45309',
                fontSize: '13px',
                lineHeight: '1.5',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                marginBottom: '20px'
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>Voting is not open yet</strong>
                  <div style={{ marginTop: '3px', fontSize: '12.5px' }}>
                    {activeElection.status === 'scheduled' && `Voting opens on ${new Date(activeElection.startDate).toLocaleString()}.`}
                    {(activeElection.status === 'closed' || activeElection.status === 'results_finalized' || activeElection.status === 'published') && (
                      <div>
                        Voting has ended. The results are ready to view.
                        <button 
                          type="button"
                          className="btn btn-outline-emerald btn-sm" 
                          style={{ marginTop: '8px', display: 'inline-flex' }} 
                          onClick={() => onNavigateToResults(activeElection.id)}
                        >
                          View results
                        </button>
                      </div>
                    )}
                    {activeElection.status === 'draft' && 'This election is still being set up.'}
                  </div>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {authError && (
              <div style={{ 
                background: '#FEF2F2', 
                border: '1px solid #FECACA', 
                borderRadius: 'var(--radius-md)', 
                padding: '14px', 
                color: 'var(--danger)',
                fontSize: '13px',
                lineHeight: '1.5',
                display: 'flex',
                gap: '10px',
                marginBottom: '20px'
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>{authError}</div>
              </div>
            )}

            <form onSubmit={handleAuthenticate}>
              <div className="form-group">
                <label className="form-label">Your ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. 10928374" 
                  value={voterIdInput}
                  onChange={e => setVoterIdInput(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">6-digit code</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter your code" 
                  value={otpInput}
                  onChange={e => setOtpInput(e.target.value)}
                  required
                  maxLength={6}
                />
                <div className="form-hint">
                  Demo code: 123456
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-lg" 
                style={{ width: '100%', marginTop: '10px' }}
                disabled={authLoading}
              >
                {authLoading ? 'Verifying Identity...' : 'Begin Voting'} <ArrowRight size={16} />
              </button>
            </form>

          </div>
        )}

        {/* PHASE 2: BALLOT EXPERIENCE (PRD Section 36 & 37) */}
        {currentPhase === 'voting' && currentPosition && (
          <div>
            {/* Step Progress Tracker (PRD Section 37) */}
            <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 700, color: 'var(--navy)' }}>
                  Position {currentPositionIndex + 1} of {positions.length}: {currentPosition.title}
                </span>
                <span style={{ color: 'var(--emerald)', fontWeight: 600 }}>
                  {currentPosition.maxSelections === 1 ? 'Choose 1 candidate' : `Choose up to ${currentPosition.maxSelections}`}
                </span>
              </div>

              {/* Progress bar */}
              <div className="progress-bar-bg">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${((currentPositionIndex + 1) / positions.length) * 100}%` }} 
                />
              </div>
            </div>

            {/* Candidate Cards Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              {positionCandidates.map(cand => {
                const isSelected = (selections[currentPosition.id] || []).includes(cand.id);

                return (
                  <div 
                    key={cand.id}
                    onClick={() => handleSelectCandidate(cand.id)}
                    style={{ 
                      background: '#FFFFFF', 
                      borderRadius: 'var(--radius-lg)', 
                      padding: '18px', 
                      border: isSelected ? '2px solid var(--emerald)' : '1px solid var(--border)',
                      boxShadow: isSelected ? '0 0 0 3px rgba(15, 157, 114, 0.15)' : 'var(--shadow-card)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                      <img 
                        src={cand.photoUrl} 
                        alt={cand.fullName} 
                        style={{ 
                          width: '64px', 
                          height: '64px', 
                          borderRadius: '50%', 
                          objectFit: 'cover',
                          border: isSelected ? '2px solid var(--emerald)' : '1px solid var(--border)',
                          flexShrink: 0
                        }} 
                      />

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h3 style={{ fontSize: '16px', color: 'var(--navy)', marginBottom: '2px' }}>
                              {cand.fullName}
                            </h3>
                            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                              {cand.department}
                            </div>
                          </div>

                          {/* Selection indicator pill */}
                          <div style={{ 
                            width: '24px', 
                            height: '24px', 
                            borderRadius: '50%', 
                            border: isSelected ? 'none' : '2px solid var(--border)',
                            backgroundColor: isSelected ? 'var(--emerald)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF'
                          }}>
                            {isSelected && <Check size={14} strokeWidth={3} />}
                          </div>
                        </div>

                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.45', marginBottom: '10px' }}>
                          {cand.biography}
                        </p>

                        <button 
                          type="button"
                          className="btn btn-outline-emerald btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectedCandidate(cand);
                          }}
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                        >
                          <Eye size={12} /> Read Manifesto
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Abstain Option if allowed */}
              {activeElection.allowAbstain && (
                <div 
                  onClick={() => {
                    setSelections({
                      ...selections,
                      [currentPosition.id]: ['abstain'],
                    });
                  }}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 18px',
                    border: (selections[currentPosition.id] || [])[0] === 'abstain' ? '2px solid var(--text-secondary)' : '1px dashed var(--border)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)'
                  }}
                >
                  <span>Abstain / No selection for this position</span>
                  {(selections[currentPosition.id] || [])[0] === 'abstain' && <Check size={16} />}
                </div>
              )}
            </div>

            {/* Stepper Footer Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              {currentPositionIndex > 0 ? (
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setCurrentPositionIndex(currentPositionIndex - 1)}
                >
                  <ArrowLeft size={16} /> Previous Position
                </button>
              ) : <div />}

              {currentPositionIndex < positions.length - 1 ? (
                <button 
                  className="btn btn-primary" 
                  onClick={() => setCurrentPositionIndex(currentPositionIndex + 1)}
                >
                  Next Position <ArrowRight size={16} />
                </button>
              ) : (
                <button 
                  className="btn btn-primary" 
                  onClick={() => setPhase('review')}
                >
                  Review Ballot Summary <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHASE 3: REVIEW BALLOT (PRD Section 38) */}
        {currentPhase === 'review' && (
          <div className="card" style={{ padding: '28px 24px' }}>
            <h2 style={{ fontSize: '20px', color: 'var(--navy)', marginBottom: '6px' }}>
              Review Your Ballot
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
              Please verify your selections carefully before final submission. Once cast, your ballot cannot be altered.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
              {positions.map((pos, idx) => {
                const selectedIds = selections[pos.id] || [];
                const chosenCandidates = allCandidates.filter(c => selectedIds.includes(c.id));
                const isAbstain = selectedIds[0] === 'abstain';

                return (
                  <div key={pos.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', background: 'var(--surface-alt)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--navy)' }}>
                        {pos.title}
                      </span>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setCurrentPositionIndex(idx);
                          setPhase('voting');
                        }}
                        style={{ fontSize: '11px', padding: '3px 8px' }}
                      >
                        Edit
                      </button>
                    </div>

                    {isAbstain ? (
                      <div style={{ color: 'var(--text-secondary)', fontSize: '13px', fontStyle: 'italic' }}>
                        Abstained / No selection
                      </div>
                    ) : chosenCandidates.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {chosenCandidates.map(c => (
                          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--emerald)', fontWeight: 600, fontSize: '13.5px' }}>
                            <CheckCircle2 size={16} />
                            <span>{c.fullName}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: 'var(--warning)', fontSize: '13px' }}>
                        No candidate selected
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              <button className="btn btn-secondary" onClick={() => setPhase('voting')}>
                <ArrowLeft size={16} /> Return to Ballot
              </button>
              <button className="btn btn-primary btn-lg" onClick={() => setShowConfirmModal(true)}>
                Proceed to Cast Vote
              </button>
            </div>
          </div>
        )}

        {/* PHASE 4: FINAL CONFIRMATION MODAL (PRD Section 39) */}
        {showConfirmModal && (
          <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
            <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', textAlign: 'center' }}>
              <div style={{ 
                width: '56px', 
                height: '56px', 
                borderRadius: '50%', 
                background: 'var(--flame-soft)', 
                color: '#B45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto'
              }}>
                <Vote size={28} />
              </div>

              <h2 style={{ fontSize: '20px', color: 'var(--navy)', marginBottom: '8px' }}>
                You&apos;re about to cast your ballot.
              </h2>

              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                Once you cast your vote it can&apos;t be changed. You&apos;ll get a reference code as proof.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button className="btn btn-primary btn-lg" onClick={handleCastBallot}>
                  Cast My Vote
                </button>
                <button className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>
                  Go Back &amp; Review
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 5: VOTE SUCCESS & RECEIPT (PRD Section 40) */}
        {currentPhase === 'success' && (
          <div className="card" style={{ padding: '36px 24px', textAlign: 'center' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: 'var(--sky-soft)', 
              color: 'var(--emerald)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto'
            }}>
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ fontSize: '24px', color: 'var(--navy)', marginBottom: '8px' }}>
              Your vote has been recorded.
            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.5', maxWidth: '440px', margin: '0 auto 24px auto' }}>
              Thanks — your vote is in. Keep the reference below to confirm it was counted.
            </p>

            {/* Receipt */}
            <div style={{ 
              background: 'var(--bg-warm)', 
              border: '1px solid var(--border)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              marginBottom: '28px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  YOUR RECEIPT
                </span>
                <span className="crypto-badge" style={{ background: 'var(--sky-soft)', color: 'var(--emerald)' }}>
                  COUNTED
                </span>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ELECTION</div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--navy)' }}>{activeElection.title}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>TIMESTAMP</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--navy)' }}>{recordedTimestamp}</div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>REFERENCE CODE</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--emerald)' }}>
                    {ballotReceiptCode}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.5', borderTop: '1px dashed var(--border)', paddingTop: '10px' }}>
                Keep this code to check that your vote was counted. It doesn&apos;t show who you voted for.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={handleCopyReceipt}>
                {copiedReceipt ? <Check size={15} color="var(--emerald)" /> : <Copy size={15} />}
                {copiedReceipt ? 'Copied!' : 'Copy code'}
              </button>
              <button className="btn btn-secondary" onClick={handlePrintReceipt}>
                <Printer size={15} /> Print receipt
              </button>
              <button className="btn btn-primary" onClick={() => onNavigateToResults(activeElection.id)}>
                View Live Results
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Manifesto Inspection Modal */}
      {inspectedCandidate && (
        <CandidateManifestoModal 
          candidate={inspectedCandidate}
          onClose={() => setInspectedCandidate(null)}
          onSelect={() => handleSelectCandidate(inspectedCandidate.id)}
          isSelected={(selections[currentPosition?.id || ''] || []).includes(inspectedCandidate.id)}
        />
      )}
    </div>
  );
};
