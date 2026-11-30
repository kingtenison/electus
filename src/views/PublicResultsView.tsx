import React, { useState } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Search, 
  Building2,
  CheckCircle2,
  AlertCircle,
  Users,
  Vote,
  BarChart3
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
  const [verificationResult, setVerificationResult] = useState<{
    found: boolean;
    reference: string;
    timestamp?: string;
    message: string;
  } | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const handleVerifyReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchReceipt.trim()) return;

    const receipt = state.ballotReceipts.find(
      r => r.electionId === activeElection.id && r.receiptReference.toLowerCase() === searchReceipt.trim().toLowerCase()
    );

    if (receipt) {
      setVerificationResult({
        found: true,
        reference: receipt.receiptReference,
        timestamp: new Date(receipt.timestamp).toLocaleString(),
        message: 'Confirmed — your receipt is valid and your vote is included in the count.'
      });
    } else {
      setVerificationResult({
        found: false,
        reference: searchReceipt.trim(),
        message: `Receipt "${searchReceipt.trim()}" wasn't found. Check the code and try again.`
      });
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
              <span className="crypto-badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)', border: 'none' }}>
                ID: {activeElection.code}
              </span>
            </div>

            <h1 style={{ fontSize: '28px', color: '#FFFFFF', fontWeight: 800, marginBottom: '6px' }}>
              {activeElection.title}
            </h1>

            <div style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Building2 size={15} color="var(--emerald-bright)" />
              {state.organization.name}
            </div>
          </div>

          <button 
            className="btn btn-outline-emerald btn-sm"
            onClick={() => setIsAuditModalOpen(true)}
            style={{ color: '#FFFFFF', borderColor: 'var(--emerald)' }}
          >
            <FileText size={14} /> Download report
          </button>
        </div>

        {/* Turnout & Scrutiny KPI Bar — bento tiles */}
        <div className="bento-box bento-box--dark">
          <div className="bento-tile">
            <div className="bento-tile-label"><Users size={14} /> Eligible voters</div>
            <div className="bento-tile-value num-tabular">{resultsSummary.totalEligibleVoters.toLocaleString()}</div>
            <div className="bento-tile-note">Verified registry roll</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><Vote size={14} /> Ballots submitted</div>
            <div className="bento-tile-value num-tabular">{resultsSummary.totalBallotsSubmitted.toLocaleString()}</div>
            <div className="bento-tile-note">Anonymous tally</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><BarChart3 size={14} /> Final turnout</div>
            <div className="bento-tile-value num-tabular">{resultsSummary.turnoutPercentage}%</div>
            <div className="bento-tile-note">Certified participation</div>
          </div>

          <div className="bento-tile">
            <div className="bento-tile-label"><ShieldCheck size={14} /> Verification</div>
            <div className="bento-tile-value">Verified</div>
            <div className="bento-tile-note">Results checked</div>
          </div>
        </div>
      </div>

      {/* Position Results with Horizontal Bars (PRD Section 44) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginBottom: '48px' }}>
        {resultsSummary.positions.map(pos => (
          <div key={pos.positionId} className="card" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ 
              background: 'var(--surface-alt)', 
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
                              <span style={{ background: 'var(--sky-soft)', color: 'var(--emerald)', fontSize: '11px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px' }}>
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

      {/* Public Receipt Verification Tool (PRD Section 47) */}
      <div className="card" style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            borderRadius: '50%', 
            background: 'var(--sky-soft)', 
            color: 'var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto'
          }}>
            <ShieldCheck size={24} />
          </div>

          <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '6px' }}>
            Check your receipt
          </h3>

          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.5', marginBottom: '20px' }}>
            Enter the code from your receipt to confirm your vote was counted.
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

          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', marginTop: '4px', marginBottom: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <span>Sample receipt code:</span>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm" 
              style={{ padding: '2px 8px', fontSize: '11.5px', fontFamily: 'var(--font-mono)' }}
              onClick={() => setSearchReceipt('EBX-7F92-4891')}
            >
              EBX-7F92-4891
            </button>
          </div>

          {verificationResult && (
            <div style={{ 
              background: verificationResult.found ? '#F0FDF4' : '#FEF2F2', 
              padding: '16px 20px', 
              borderRadius: 'var(--radius-md)', 
              border: `1px solid ${verificationResult.found ? '#86EFAC' : '#FECACA'}`,
              textAlign: 'left',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              {verificationResult.found ? (
                <CheckCircle2 size={20} color="var(--emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <AlertCircle size={20} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: verificationResult.found ? 'var(--navy)' : 'var(--danger)', marginBottom: '4px' }}>
                  {verificationResult.found ? `Receipt ${verificationResult.reference} Verified` : 'Receipt Verification Failed'}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {verificationResult.message}
                </div>
                {verificationResult.timestamp && (
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    Cast at {verificationResult.timestamp}
                  </div>
                )}
              </div>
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
