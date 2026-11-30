import React from 'react';
import { Candidate, Position } from '../types/election';
import { X, CheckCircle, Shield, Award } from 'lucide-react';

interface CandidateManifestoModalProps {
  candidate: Candidate;
  position?: Position;
  onClose: () => void;
  onSelect?: () => void;
  isSelected?: boolean;
}

export const CandidateManifestoModal: React.FC<CandidateManifestoModalProps> = ({
  candidate,
  position,
  onClose,
  onSelect,
  isSelected,
}) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '680px', padding: '0', overflow: 'hidden' }}
      >
        {/* Header Banner */}
        <div style={{ 
          background: 'var(--navy)', 
          padding: '24px 28px', 
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          position: 'relative'
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <img 
              src={candidate.photoUrl} 
              alt={candidate.fullName} 
              style={{ 
                width: '76px', 
                height: '76px', 
                borderRadius: '50%', 
                objectFit: 'cover',
                border: '3px solid var(--emerald-bright)'
              }} 
            />
            <div>
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '6px', 
                background: 'rgba(25, 201, 139, 0.15)', 
                color: 'var(--emerald-bright)',
                padding: '3px 10px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 600,
                marginBottom: '6px'
              }}>
                <Shield size={12} /> Verified Nominee
              </div>
              <h2 style={{ fontSize: '20px', color: '#FFFFFF', marginBottom: '2px' }}>
                {candidate.fullName}
              </h2>
              <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                {position ? position.title : 'Elective Candidate'} • {candidate.department || 'General Membership'}
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            style={{ 
              background: 'rgba(255,255,255,0.1)', 
              border: 'none', 
              color: '#FFFFFF', 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '28px', maxHeight: '60vh', overflowY: 'auto' }}>
          {/* Biography */}
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Candidate Profile & Background
            </h4>
            <p style={{ color: 'var(--text-primary)', fontSize: '14.5px', lineHeight: '1.6' }}>
              {candidate.biography}
            </p>
          </div>

          {/* Campaign Priorities */}
          {candidate.priorities && candidate.priorities.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Key Policy Priorities
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {candidate.priorities.map((priority, index) => (
                  <div 
                    key={index}
                    style={{ 
                      display: 'flex', 
                      gap: '12px', 
                      background: 'var(--bg-warm)', 
                      padding: '12px 16px', 
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <Award size={18} color="var(--emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full Official Manifesto */}
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Official Manifesto Statement
            </h4>
            <div style={{ 
              background: '#FFFFFF', 
              padding: '16px', 
              borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--border)',
              fontSize: '14px',
              lineHeight: '1.65',
              color: '#334155'
            }}>
              {candidate.manifesto}
            </div>
          </div>

          {/* Social or Campaign Links */}
          {candidate.socialLinks && (
            <div style={{ display: 'flex', gap: '12px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
              {candidate.socialLinks.twitter && <span>Twitter: <strong>{candidate.socialLinks.twitter}</strong></span>}
              {candidate.socialLinks.website && <span>Campaign: <strong>{candidate.socialLinks.website}</strong></span>}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div style={{ 
          padding: '18px 28px', 
          borderTop: '1px solid var(--border)', 
          background: 'var(--surface-alt)', 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>

          {onSelect && (
            <button 
              className={`btn ${isSelected ? 'btn-primary' : 'btn-outline-emerald'}`} 
              onClick={() => {
                onSelect();
                onClose();
              }}
            >
              <CheckCircle size={16} />
              {isSelected ? 'Selected for this Position' : 'Select this Candidate'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
