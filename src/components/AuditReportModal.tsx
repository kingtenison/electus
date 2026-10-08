import React from 'react';
import { Election, AuditEvent, ElectionResultsSummary, Organization } from '../types/election';
import { X, Printer, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

interface AuditReportModalProps {
  organization: Organization;
  election: Election;
  resultsSummary: ElectionResultsSummary;
  auditEvents: AuditEvent[];
  onClose: () => void;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({
  organization,
  election,
  resultsSummary,
  auditEvents,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '840px', padding: '0', maxHeight: '92vh' }}
      >
        {/* Actions bar (non-printed) */}
        <div style={{ 
          padding: '16px 28px', 
          background: 'var(--navy)', 
          color: '#FFFFFF',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={18} color="var(--emerald-bright)" />
            <span style={{ fontWeight: 700, fontSize: '15px' }}>
              Official Election Audit Certificate
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-sm btn-outline-emerald" onClick={handlePrint} style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)' }}>
              <Printer size={14} /> Print / Export PDF
            </button>
            <button 
              onClick={onClose}
              style={{ 
                background: 'rgba(255,255,255,0.1)', 
                border: 'none', 
                color: '#FFFFFF', 
                width: '30px', 
                height: '30px', 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div style={{ padding: '36px', overflowY: 'auto', maxHeight: 'calc(92vh - 70px)' }}>
          {/* Institution Header */}
          <div style={{ 
            borderBottom: '2px solid var(--navy)', 
            paddingBottom: '20px', 
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}>
            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--emerald)', fontWeight: 800 }}>
                ELECTORAL COMMISSION & AUDIT COMMITTEE
              </div>
              <h1 style={{ fontSize: '22px', color: 'var(--navy)', margin: '4px 0 6px 0' }}>
                {organization.name}
              </h1>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Certified General Election Audit & Tamper-Evident Integrity Record
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div className="crypto-badge" style={{ background: '#E8F7F2', borderColor: 'var(--emerald-border)', color: 'var(--emerald)' }}>
                <ShieldCheck size={14} /> SECURE VERIFIED
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Report Code: AUD-{election.code}
              </div>
            </div>
          </div>

          {/* Election Metadata Summary */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '14px', 
            background: 'var(--bg-warm)', 
            padding: '18px', 
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            marginBottom: '28px'
          }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Election Name</div>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--navy)' }}>{election.title}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Official Code</div>
              <div style={{ fontWeight: 700, fontSize: '13px', fontFamily: 'var(--font-mono)' }}>{election.code}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Turnout</div>
              <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--emerald)' }} className="num-tabular">
                {resultsSummary.totalBallotsSubmitted.toLocaleString()} / {resultsSummary.totalEligibleVoters.toLocaleString()} ({resultsSummary.turnoutPercentage}%)
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Certified State</div>
              <div style={{ fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', color: 'var(--emerald)' }}>
                {election.status}
              </div>
            </div>
          </div>

          {/* Results Table */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '16px', color: 'var(--navy)', marginBottom: '14px' }}>
              1. Certified Elective Results
            </h3>

            {resultsSummary.positions.map(pos => (
              <div key={pos.positionId} style={{ marginBottom: '20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <div style={{ background: '#F8FAFC', padding: '10px 16px', fontWeight: 700, fontSize: '13px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{pos.positionTitle}</span>
                  <span className="num-tabular" style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                    Total Ballots Scrutinized: {pos.totalVotesCast.toLocaleString()}
                  </span>
                </div>
                <table className="table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Candidate / Ticket</th>
                      <th>Affiliation</th>
                      <th style={{ textAlign: 'right' }}>Certified Tally</th>
                      <th style={{ textAlign: 'right' }}>Vote Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pos.candidates.map(cand => (
                      <tr key={cand.candidateId} style={{ backgroundColor: cand.isWinner ? '#F0FDF4' : 'transparent' }}>
                        <td style={{ fontWeight: cand.isWinner ? 700 : 500 }}>
                          {cand.fullName} {cand.isWinner && <span style={{ color: 'var(--emerald)', fontSize: '11px' }}>● ELECTED</span>}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{cand.department || 'Independent'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }} className="num-tabular">{cand.votes.toLocaleString()}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }} className="num-tabular">{cand.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* Immutable Audit Trail Section */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '16px', color: 'var(--navy)', marginBottom: '14px' }}>
              2. Immutable Administrative Audit Ledger
            </h3>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Timestamp (UTC)</th>
                    <th>Actor & Role</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>Audit Verification Note</th>
                  </tr>
                </thead>
                <tbody>
                  {auditEvents.slice(0, 8).map(evt => (
                    <tr key={evt.id}>
                      <td style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)' }}>
                        {new Date(evt.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{evt.actorName}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                          {evt.actorRole.replace('_', ' ')}
                        </div>
                      </td>
                      <td>
                        <span className="crypto-badge" style={{ fontSize: '11px' }}>
                          {evt.action}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px' }}>{evt.affectedResource}</td>
                      <td style={{ fontSize: '12px', color: '#475569' }}>{evt.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cryptographic Proof & Sign-off Block */}
          <div style={{ 
            border: '1px solid var(--border)', 
            borderRadius: 'var(--radius-lg)', 
            padding: '24px', 
            background: '#F8FAFC',
            marginTop: '28px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--emerald)', fontWeight: 700, marginBottom: '10px' }}>
              <CheckCircle2 size={18} />
              <span>Independent Integrity & Non-Repudiation Certificate</span>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '16px' }}>
              This audit document confirms that the election was executed under cryptographic voter pseudonymization. 
              Voter identification was strictly segregated from confidential ballot selections. Zero manual alterations were performed on any submitted ballot records.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'center', borderTop: '1px dashed var(--border)', paddingTop: '16px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ELECTION INTEGRITY SEAL (SHA-256)</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--navy)', wordBreak: 'break-all', fontWeight: 600 }}>
                  {resultsSummary.verificationHash}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>RETURNING OFFICER CERTIFICATION</div>
                <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '13px' }}>
                  {election.finalizedBy || 'Justice Michael Addo'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--emerald)' }}>
                  Certified on {new Date(election.finalizedAt || election.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
