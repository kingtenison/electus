import React, { useState } from 'react';
import { X, CheckCircle, Calendar, Building, Mail, Phone, User } from 'lucide-react';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookDemoModal: React.FC<BookDemoModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    institution: '',
    name: '',
    email: '',
    phone: '',
    voterCount: '5,000 - 25,000',
    preferredDate: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px', padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--emerald)', fontWeight: 800 }}>
              INSTITUTIONAL CONSULTATION
            </span>
            <h2 style={{ fontSize: '20px', color: 'var(--navy)', marginTop: '2px' }}>
              Schedule an Electus Infrastructure Demo
            </h2>
          </div>
          <button 
            onClick={onClose}
            style={{ 
              background: 'var(--surface-alt)', 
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

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              borderRadius: '50%', 
              background: 'var(--sky-soft)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              margin: '0 auto 18px auto',
              color: 'var(--emerald)'
            }}>
              <CheckCircle size={32} />
            </div>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>
              Demo Request Scheduled
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6', maxWidth: '420px', margin: '0 auto 24px auto' }}>
              Thank you! An Electus Electoral Systems Specialist will review your institution&apos;s requirements and reach out via email/phone within 4 business hours.
            </p>
            <button className="btn btn-primary" onClick={onClose}>
              Return to Platform
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <Building size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Institution / Association Name
              </label>
              <input 
                type="text" 
                className="form-input" 
                required 
                placeholder="e.g. Ghana Medical Association / University SRC"
                value={formData.institution}
                onChange={e => setFormData({ ...formData, institution: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">
                  <User size={14} style={{ display: 'inline', marginRight: '6px' }} />
                  Contact Person
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  placeholder="Official Representative"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Phone size={14} style={{ display: 'inline', marginRight: '6px' }} />
                  Phone Number
                </label>
                <input 
                  type="tel" 
                  className="form-input" 
                  required 
                  placeholder="+233 24 XXX XXXX"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <Mail size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Official Email Address
              </label>
              <input 
                type="email" 
                className="form-input" 
                required 
                placeholder="electoral.commission@org.edu.gh"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Estimated Voter Roll Size</label>
                <select 
                  className="form-select"
                  value={formData.voterCount}
                  onChange={e => setFormData({ ...formData, voterCount: e.target.value })}
                >
                  <option value="Under 1,000">Under 1,000 voters</option>
                  <option value="1,000 - 5,000">1,000 - 5,000 voters</option>
                  <option value="5,000 - 25,000">5,000 - 25,000 voters</option>
                  <option value="25,000+">25,000+ voters (Enterprise)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Calendar size={14} style={{ display: 'inline', marginRight: '6px' }} />
                  Expected Election Month
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. November 2026"
                  value={formData.preferredDate}
                  onChange={e => setFormData({ ...formData, preferredDate: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Demo Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
