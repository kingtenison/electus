import React, { useState, useEffect } from 'react';
import { Election, Position, Candidate } from '../types/election';
import { electionStore, ElectusState } from '../services/electionStore';
import { 
  Vote, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Clock, 
  Lock, 
  FileText, 
  AlertCircle, 
  Eye, 
  Printer, 
  LogOut 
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

  // Phases: 'auth' -> 'voting' -> 'review' -> 'confirmation_modal' -> 'success'
  const [phase, setPhase] = useState<'auth' | 'voting' | 'review' | 'success'>('auth');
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

  // Preload voter session if active
  useEffect(() => {
    if (state.currentVoterSession && state.currentVoterSession.verified && state.currentVoterSession.electionId === activeElection.id) {
      setPhase('voting');
    }
  }, [state.currentVoterSession, activeElection.id]);

  const currentPosition = positions[currentPositionIndex];
  const positionCandidates = currentPosition ? electionStore.getPositionCandidates(currentPosition.id) : [];

  // Handle Demo Quick-Select Voter
  const handleQuickDemoVoter = (id: string, otp: string) => {
    setVoterIdInput(id);
    setOtpInput(otp);
    setAuthError('');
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

          {phase !== 'auth' && (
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
        {phase === 'auth' && (
          <div className="card" style={{ padding: '32px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ 
                width: '54px', 
                height: '54px', 
                borderRadius: '50%', 
                background: '#E8F7F2', 
                color: 'var(--emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px auto'
              }}>
                <Lock size={26} />
              </div>
              <h2 style={{ fontSize: '22px', color: 'var(--navy)', marginBottom: '6px' }}>
                Voter Verification
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.5' }}>
                Enter your institutional Student ID / Membership Number and verification One-Time Passcode (OTP).
              </p>
            </div>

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
                <label className="form-label">Student ID / Staff ID / Member ID</label>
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
                <label className="form-label">Verification OTP Code</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="6-digit verification passcode" 
                  value={otpInput}
                  onChange={e => setOtpInput(e.target.value)}
                  required
                  maxLength={6}
                />
                <div className="form-hint">
                  Demo code: Use the provided OTP or &quot;123456&quot; for testing.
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

            {/* Quick Demo Testing Helpers */}
            <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '10px', textAlign: 'center' }}>
                TEST ROSTER SCENARIOS (CLICK TO AUTOFILL)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button 
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between', fontSize: '12px' }}
                  onClick={() => handleQuickDemoVoter('10928374', '482910')}
                >
                  <span>Kofi Mensah Boateng (Eligible • Uncast)</span>
                  <span className="crypto-badge">ID: 10928374 • OTP: 482910</span>
                </button>

                <button 
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between', fontSize: '12px' }}
                  onClick={() => handleQuickDemoVoter('10928375', '591024')}
                >
                  <span>Abena Serwaa Osei (Eligible • Uncast)</span>
                  <span className="crypto-badge">ID: 10928375 • OTP: 591024</span>
                </button>

                <button 
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between', fontSize: '12px', background: '#FEF2F2', borderColor: '#FECACA' }}
                  onClick={() => handleQuickDemoVoter('10928376', '772183')}
                >
                  <span style={{ color: 'var(--danger)' }}>Kwaku Frimpong (Already Voted Guard)</span>
                  <span className="crypto-badge">Tests Double-Vote Block</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: BALLOT EXPERIENCE (PRD Section 36 & 37) */}
        {phase === 'voting' && currentPosition && (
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

                        <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.45', marginBottom: '10px' }}>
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
        {phase === 'review' && (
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
                  <div key={pos.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', background: '#F8FAFC' }}>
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
                background: '#FEF3C7', 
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
                Once submitted, your vote is recorded in the anonymous vault and cannot be changed or resubmitted.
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
        {phase === 'success' && (
          <div className="card" style={{ padding: '36px 24px', textAlign: 'center' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: '#E8F7F2', 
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
              Your ballot choices have been cryptographically detached and recorded in the anonymous vault. 
              Keep your participation reference below for verification.
            </p>

            {/* Cryptographic Receipt Box */}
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
                  BALLOT PARTICIPATION RECEIPT
                </span>
                <span className="crypto-badge" style={{ background: '#E8F7F2', color: 'var(--emerald)' }}>
                  SEALED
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
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>BALLOT REFERENCE CODE</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--emerald)' }}>
                    {ballotReceiptCode}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.5', borderTop: '1px dashed var(--border)', paddingTop: '10px' }}>
                Note: This reference proves participation in the election audit without revealing your confidential candidate choices.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={handlePrintReceipt}>
                <Printer size={15} /> Print / Save Receipt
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
