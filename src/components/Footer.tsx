import React from 'react';
import { ShieldCheck, CheckCircle2, Lock, Vote } from 'lucide-react';
import { SystemHealthStatus } from '../types/election';

interface FooterProps {
  systemHealth: SystemHealthStatus;
}

export const Footer: React.FC<FooterProps> = ({ systemHealth }) => {
  return (
    <footer style={{ background: 'var(--navy)', color: '#FFFFFF', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '60px' }}>
      <div className="container-wide" style={{ padding: '56px 24px 36px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.5fr', gap: '40px', marginBottom: '40px' }}>
          {/* Brand & Manifesto */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ background: 'var(--emerald)', padding: '6px', borderRadius: '6px', display: 'flex' }}>
                <Vote size={20} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                ELECTUS
              </span>
            </div>

            <p style={{ color: '#94A3B8', fontSize: '14px', lineHeight: '1.6', maxWidth: '380px', marginBottom: '20px' }}>
              Run elections people can trust. Modern election management, cryptographic ballot secrecy, and verified public reporting for organizations across Ghana and Africa.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '8px', 
                background: 'rgba(15, 157, 114, 0.15)', 
                border: '1px solid var(--emerald-border)',
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '12px',
                color: 'var(--emerald-bright)'
              }}>
                <span className="status-dot" style={{ backgroundColor: 'var(--emerald-bright)' }} />
                <span>All Infrastructure Operational</span>
              </div>
            </div>
          </div>

          {/* Solutions Column */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
              Solutions
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', color: '#94A3B8' }}>
              <li>Universities & Student Unions</li>
              <li>Professional Bodies (GMA, GBA)</li>
              <li>Corporate & Shareholder AGMs</li>
              <li>Trade & Labor Unions</li>
              <li>Churches & Faith Organizations</li>
              <li>Civil Society NGOs</li>
            </ul>
          </div>

          {/* Infrastructure Column */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
              Trust & Integrity
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', color: '#94A3B8' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={13} color="var(--emerald-bright)" /> Ballot Secrecy Guarantee
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={13} color="var(--emerald-bright)" /> Immutable Audit Trail
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={13} color="var(--emerald-bright)" /> Double-Vote Prevention
              </li>
              <li>Returning Officer Workflows</li>
              <li>WCAG 2.2 AA Accessibility</li>
            </ul>
          </div>

          {/* System Trust & Security Note */}
          <div style={{ 
            background: 'rgba(255, 255, 255, 0.04)', 
            border: '1px solid rgba(255, 255, 255, 0.08)', 
            borderRadius: 'var(--radius-lg)', 
            padding: '20px' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--emerald-bright)', fontWeight: 700, fontSize: '13px', marginBottom: '8px' }}>
              <ShieldCheck size={16} />
              <span>Core Architectural Principle</span>
            </div>
            <p style={{ color: '#CBD5E1', fontSize: '12.5px', lineHeight: '1.6' }}>
              Electus enforces strict cryptographic segregation between voter identity (&quot;Who is this voter?&quot;) and confidential ballot selections (&quot;What was voted for?&quot;). 
              No administrator or support personnel can associate cast ballots with voter records.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{ 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)', 
          paddingTop: '24px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          fontSize: '12.5px', 
          color: '#64748B',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            © 2026 Electus Election Systems Ltd. Engineered for institutional integrity across Africa.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Security Architecture</span>
            <span>Election Code of Ethics</span>
            <span>Privacy & Data Protection</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
