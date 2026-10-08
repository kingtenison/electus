import React, { useState } from 'react';
import { OrganizationType } from '../types/election';
import { X, Check, Building2, Shield, ArrowRight, ArrowLeft } from 'lucide-react';

interface OrganizationOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: any) => void;
}

export const OrganizationOnboardingModal: React.FC<OrganizationOnboardingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<OrganizationType>('University');
  const [country, setCountry] = useState('Ghana');
  const [city, setCity] = useState('Accra');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminRoleTitle, setAdminRoleTitle] = useState('Electoral Commissioner');

  if (!isOpen) return null;

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      onComplete({
        name: orgName || 'Kwame Nkrumah University Electoral Commission',
        type: orgType,
        country,
        city,
        contactEmail,
        contactPhone,
        adminName,
        adminRoleTitle,
      });
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-card" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '640px', padding: '32px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald)', fontWeight: 700 }}>
              Organization Onboarding • Step {step} of 5
            </div>
            <h2 style={{ fontSize: '20px', color: 'var(--navy)', marginTop: '2px' }}>
              {step === 1 && 'What is your organization called?'}
              {step === 2 && 'What category best fits your institution?'}
              {step === 3 && 'Location & official contact details'}
              {step === 4 && 'Lead Election Administrator'}
              {step === 5 && 'Verify and launch election console'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            style={{ 
              background: '#F1F5F9', 
              border: 'none', 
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

        {/* Progress Tracker */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '28px' }}>
          {[1, 2, 3, 4, 5].map(s => (
            <div 
              key={s} 
              style={{ 
                height: '4px', 
                flex: 1, 
                borderRadius: '2px', 
                backgroundColor: s <= step ? 'var(--emerald)' : '#E2E8F0',
                transition: 'background-color 0.2s ease'
              }} 
            />
          ))}
        </div>

        {/* Step 1: Name */}
        {step === 1 && (
          <div>
            <div className="form-group">
              <label className="form-label">Full Organization or Institution Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Kwame Nkrumah University of Science and Technology (KNUST) SRC" 
                value={orgName}
                onChange={e => setOrgName(e.target.value)}
                autoFocus
              />
              <div className="form-hint">
                This official name will appear on voter verification screens and public election certificates.
              </div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', gap: '12px' }}>
              <Building2 size={24} color="var(--emerald)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Each organization gets an isolated, tamper-evident election vault, customizable voter verification gates, and auditable returning officer workflows.
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Category */}
        {step === 2 && (
          <div>
            <div className="form-group">
              <label className="form-label">Select Organization Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                {(['University', 'Company', 'Association', 'Union', 'Church', 'NGO', 'Club', 'Professional Body', 'Other'] as OrganizationType[]).map(t => (
                  <div
                    key={t}
                    onClick={() => setOrgType(t)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: orgType === t ? '2px solid var(--emerald)' : '1px solid var(--border)',
                      background: orgType === t ? '#E8F7F2' : '#FFFFFF',
                      cursor: 'pointer',
                      fontWeight: orgType === t ? 700 : 500,
                      color: orgType === t ? 'var(--navy)' : 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '13.5px'
                    }}
                  >
                    <span>{t}</span>
                    {orgType === t && <Check size={16} color="var(--emerald)" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Location & Contact */}
        {step === 3 && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Country</label>
                <select className="form-select" value={country} onChange={e => setCountry(e.target.value)}>
                  <option value="Ghana">Ghana</option>
                  <option value="Nigeria">Nigeria</option>
                  <option value="Kenya">Kenya</option>
                  <option value="South Africa">South Africa</option>
                  <option value="Rwanda">Rwanda</option>
                  <option value="Other">Other (Pan-African)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">City / Headquarters</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={city} 
                  onChange={e => setCity(e.target.value)} 
                  placeholder="e.g. Kumasi / Accra" 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Official Electoral Contact Email</label>
              <input 
                type="email" 
                className="form-input" 
                value={contactEmail} 
                onChange={e => setContactEmail(e.target.value)} 
                placeholder="ec@knust.edu.gh" 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Emergency Election Support Phone</label>
              <input 
                type="tel" 
                className="form-input" 
                value={contactPhone} 
                onChange={e => setContactPhone(e.target.value)} 
                placeholder="+233 24 123 4567" 
              />
            </div>
          </div>
        )}

        {/* Step 4: Administrator Details */}
        {step === 4 && (
          <div>
            <div className="form-group">
              <label className="form-label">Primary Administrator Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={adminName} 
                onChange={e => setAdminName(e.target.value)} 
                placeholder="e.g. Dr. Kwadwo Mensah" 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Administrative Title</label>
              <input 
                type="text" 
                className="form-input" 
                value={adminRoleTitle} 
                onChange={e => setAdminRoleTitle(e.target.value)} 
                placeholder="e.g. Chief Returning Officer / Dean of Student Affairs" 
              />
            </div>

            <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '14px', borderRadius: 'var(--radius-md)', display: 'flex', gap: '10px' }}>
              <Shield size={20} color="var(--info)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '12.5px', color: '#1E3A8A' }}>
                All administrative operations are permanently logged to the immutable audit trail.
                Returning officers will be required to certify final results prior to public disclosure.
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Verification & Summary */}
        {step === 5 && (
          <div>
            <div style={{ 
              background: 'var(--bg-warm)', 
              borderRadius: 'var(--radius-md)', 
              padding: '20px', 
              border: '1px solid var(--border)',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Organization</span>
                <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{orgName || 'KNUST SRC'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Classification</span>
                <span style={{ fontWeight: 600 }}>{orgType} • {country}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Lead Official</span>
                <span style={{ fontWeight: 600 }}>{adminName || 'Dr. Kwadwo Mensah'} ({adminRoleTitle})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Security Seal</span>
                <span style={{ color: 'var(--emerald)', fontWeight: 700, fontSize: '12px' }}>● AUDIT-READY</span>
              </div>
            </div>

            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              By launching this organization workspace, you confirm compliance with institutional election bylaws and data secrecy standards.
            </p>
          </div>
        )}

        {/* Actions Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '28px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          {step > 1 ? (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={16} /> Back
            </button>
          ) : <div />}

          <button className="btn btn-primary" onClick={handleNext}>
            {step === 5 ? (
              <>Launch Organization Console <Check size={16} /></>
            ) : (
              <>Continue <ArrowRight size={16} /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
