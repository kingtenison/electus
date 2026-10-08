import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  BarChart3, 
  FileText, 
  Printer, 
  ExternalLink, 
  Search, 
  Lock, 
  Calendar,
  Building2,
  Award
} from 'lucide-react';
import { ElectusState, electionStore } from '../services/electionStore';
import { AuditReportModal } from '../components/AuditReportModal';

interface PublicResultsViewProps {
  state: ElectusState;
}

export const PublicResultsView: React.FC<PublicResultsViewProps> = ({ state }) => {
  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];
  const resultsSummary = electionStore.getResultsSummary(activeElection.id);
  const auditEvents = electionStore.getElectionAuditEvents(activeElection.id);

  const [searchReceipt, setSearchReceipt] = useState('');
  const [verificationResult, setVerificationResult] = useState<string | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const handleVerifyReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchReceipt.trim()) return;

    const receipt = state.ballotReceipts.find(
      r => r.electionId === activeElection.id && r.receiptReference.toLowerCase() === searchReceipt.trim().toLowerCase()
    );

    if (receipt) {
      setVerificationResult(`Receipt Reference ${receipt.receiptReference} confirmed! Recorded at ${new Date(receipt.timestamp).toLocaleString()}. Ballot verified within certified tally vault.`);
    } else {
      setVerificationResult(`Receipt reference "${searchReceipt}" was not found in the official registry for this election. Ensure the code was entered accurately.`);
    }
  };

  const isFinalized = activeElection.status === 'published' || activeElection.status === 'results_finalized';

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* Official Results Header (PRD Section 46 & 79) */}
      <div style={{ 
        background: 'var(--navy)', 
        borderRadius: 'var(--radius-xl)', 
        padding: '36px 32px', 
        color: '#FFFFFF',
        marginBottom: '32px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className={`status-badge status-${isFinalized ? 'finalized' : 'live'}`}>
                <span className="status-dot" /> {isFinalized ? 'OFFICIAL CERTIFIED RESULTS' : 'LIVE INTERIM RESULTS'}
              </span>
              <span className="crypto-badge" style={{ background: 'rgba(255,255,255,0.08)', color: '#CBD5E1', border: 'none' }}>
                ID: {activeElection.code}
              </span>
            </div>

            <h1 style={{ fontSize: '28px', color: '#FFFFFF', fontWeight: 800, marginBottom: '6px' }}>
              {activeElection.title}
            </h1>

            <div style={{ fontSize: '14px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Building2 size={15} color="var(--emerald-bright)" />
              {state.organization.name}
            </div>
          </div>

          <button 
            className="btn btn-outline-emerald btn-sm"
            onClick={() => setIsAuditModalOpen(true)}
            style={{ color: '#FFFFFF', borderColor: 'var(--emerald)' }}
          >
            <FileText size={14} /> View Official Audit Certificate
          </button>
        </div>

        {/* Turnout & Scrutiny KPI Bar (PRD Section 79) */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: '16px', 
          paddingTop: '20px', 
          borderTop: '1px solid rgba(255,255,255,0.1)' 
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#94A3B8', textTransform: 'uppercase' }}>Eligible Voters</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
              {resultsSummary.totalEligibleVoters.toLocaleString()}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#94A3B8', textTransform: 'uppercase' }}>Ballots Submitted</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--emerald-bright)' }} className="num-tabular">
              {resultsSummary.totalBallotsSubmitted.toLocaleString()}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#94A3B8', textTransform: 'uppercase' }}>Final Turnout</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFFFFF' }} className="num-tabular">
              {resultsSummary.turnoutPercentage}%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#94A3B8', textTransform: 'uppercase' }}>Integrity Seal</div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--emerald-bright)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
              {resultsSummary.verificationHash.substring(0, 18)}...
            </div>
          </div>
        </div>
      </div>

      {/* Position Results with Horizontal Bars (PRD Section 44) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginBottom: '48px' }}>
        {resultsSummary.positions.map(pos => (
          <div key={pos.positionId} className="card" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ 
              background: '#F8FAFC', 
              padding: '16px 24px', 
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '17px', color: 'var(--navy)' }}>
                  {pos.positionTitle}
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {pos.maxSelections === 1 ? 'Single-Choice Executive Office' : `Multi-Choice (Up to ${pos.maxSelections} seats)`}
                </span>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--navy)' }} className="num-tabular">
                  {pos.totalVotesCast.toLocaleString()} votes cast
                </span>
              </div>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {pos.candidates.map(cand => (
                  <div key={cand.candidateId}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          src={cand.photoUrl} 
                          alt="" 
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>{cand.fullName}</span>
                            {cand.isWinner && (
                              <span style={{ background: '#E8F7F2', color: 'var(--emerald)', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
                                ● WINNER / ELECTED
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                            {cand.department}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, fontSize: '15px', color: 'var(--navy)' }} className="num-tabular">
                          {cand.votes.toLocaleString()}
                        </span>
                        <span style={{ color: 'var(--emerald)', fontWeight: 700, fontSize: '14px', marginLeft: '8px' }} className="num-tabular">
                          ({cand.percentage}%)
                        </span>
                      </div>
                    </div>

                    {/* Horizontal Bar */}
                    <div className="progress-bar-bg" style={{ height: '12px' }}>
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${cand.percentage}%`,
                          backgroundColor: cand.isWinner ? 'var(--emerald)' : '#94A3B8'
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

      {/* Public Receipt Verification Tool (PRD Section 47) */}
      <div className="card" style={{ background: '#F8FAFC', border: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            borderRadius: '50%', 
            background: '#E8F7F2', 
            color: 'var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto'
          }}>
            <ShieldCheck size={24} />
          </div>

          <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '6px' }}>
            Verify Ballot Participation Authenticity
          </h3>

          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.5', marginBottom: '20px' }}>
            Did you vote in this election? Enter your cryptographic receipt reference (e.g. EBX-7F92-4891) to independently confirm your ballot is counted in the official audit ledger.
          </p>

          <form onSubmit={handleVerifyReceipt} style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. EBX-7F92-4891" 
              value={searchReceipt}
              onChange={e => setSearchReceipt(e.target.value)}
              style={{ fontFamily: 'var(--font-mono)' }}
            />
            <button type="submit" className="btn btn-primary">
              <Search size={15} /> Verify
            </button>
          </form>

          {verificationResult && (
            <div style={{ 
              background: '#FFFFFF', 
              padding: '14px 18px', 
              borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--border)',
              fontSize: '13px',
              color: 'var(--navy)',
              lineHeight: '1.5'
            }}>
              {verificationResult}
            </div>
          )}
        </div>
      </div>

      {/* Audit Modal */}
      {isAuditModalOpen && (
        <AuditReportModal 
          organization={state.organization}
          election={activeElection}
          resultsSummary={resultsSummary}
          auditEvents={auditEvents}
          onClose={() => setIsAuditModalOpen(false)}
        />
      )}
    </div>
  );
};
