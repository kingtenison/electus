import React from 'react';
import { ShieldCheck, CheckCircle2, Lock, Vote, ArrowUpRight } from 'lucide-react';
import { SystemHealthStatus } from '../types/election';

interface FooterProps {
  systemHealth: SystemHealthStatus;
}

export const Footer: React.FC<FooterProps> = ({ systemHealth }) => {
  const operational = systemHealth.votingService === 'operational';

  return (
    <footer className="section-dark" style={{ marginTop: 0 }}>
      <div aria-hidden="true" className="dot-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.5, pointerEvents: 'none' }} />
      <div aria-hidden="true" className="orb orb-royal" style={{ top: '-180px', right: '-80px', width: '520px', height: '520px' }} />
      <div aria-hidden="true" className="orb orb-flame" style={{ bottom: '-200px', left: '-100px', width: '460px', height: '460px', opacity: 0.55 }} />

      <div className="container-wide" style={{ position: 'relative', zIndex: 1, paddingBlock: '64px 28px' }}>
        <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.4fr', gap: '40px', marginBottom: '52px' }}>
          {/* Brand & manifesto */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--flame)', color: '#fff', boxShadow: '0 4px 14px rgba(255,102,0,0.28)' }}>
                <Vote size={22} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 20, letterSpacing: '-0.045em', color: '#fff' }}>[=ELECTUS=]</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: 'rgba(183,219,255,0.65)', textTransform: 'uppercase', marginTop: 3 }}>Election Infrastructure</div>
              </div>
            </div>

            <p style={{ color: 'rgba(210, 222, 245, 0.72)', fontSize: 14.5, lineHeight: 1.7, maxWidth: '400px', marginBottom: '22px' }}>
              Run elections people can trust. Simple setup, private ballots, and clear results for organizations across Ghana and Africa.
            </p>

            <div className="pill pill-ghost" style={{ color: operational ? '#6ee7b7' : '#fdba74' }}>
              <span className="pulse-dot" style={{ color: operational ? '#34d399' : '#fb923c' }} />
              <span>{operational ? 'All systems ready' : 'Systems need attention'}</span>
            </div>
          </div>

          {/* Solutions */}
          <div>
            <h4 className="eyebrow-light" style={{ marginBottom: '18px' }}>Solutions</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px', fontSize: 13.5, color: 'rgba(210, 222, 245, 0.68)' }}>
              <li>Universities &amp; Student Unions</li>
              <li>Professional Bodies (GMA, GBA)</li>
              <li>Corporate &amp; Shareholder AGMs</li>
              <li>Trade &amp; Labor Unions</li>
              <li>Churches &amp; Faith Organizations</li>
              <li>Civil Society NGOs</li>
            </ul>
          </div>

          {/* Trust */}
          <div>
            <h4 className="eyebrow-light" style={{ marginBottom: '18px' }}>Trust &amp; Integrity</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px', fontSize: 13.5, color: 'rgba(210, 222, 245, 0.68)' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Lock size={13} color="#b7dbff" /> Private ballots</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckCircle2 size={13} color="#b7dbff" /> Full history</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={13} color="#b7dbff" /> One vote each</li>
              <li>Clear approvals</li>
              <li>Works on any device</li>
            </ul>
          </div>

          {/* Principle card */}
          <div style={{ background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(183,219,255,0.16)', borderRadius: 'var(--radius-lg)', padding: '22px', backdropFilter: 'blur(6px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: '#ffb27a', fontWeight: 800, fontFamily: 'var(--font-display)', fontSize: 13, marginBottom: 10 }}>
              <ShieldCheck size={16} />
              <span>Your vote stays private</span>
            </div>
            <p style={{ color: 'rgba(210, 222, 245, 0.72)', fontSize: 12.5, lineHeight: 1.7 }}>
              We never connect your ballot to your name or ID — not even during counting.
            </p>
            <a href="#main-content" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#ffb27a', fontSize: 12.5, fontWeight: 700, marginTop: 14 }}>
              Explore the platform <ArrowUpRight size={13} />
            </a>
          </div>
        </div>

        {/* Giant wordmark */}
        <div className="footer-wordmark" aria-hidden="true" style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(56px, 12vw, 180px)', lineHeight: 0.82, letterSpacing: '-0.07em', color: 'rgba(183,219,255,0.07)', whiteSpace: 'nowrap', marginBottom: '28px', userSelect: 'none' }}>
          [=ELECTUS=]
        </div>

        <div style={{ borderTop: '1px solid rgba(183,219,255,0.14)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'rgba(183,219,255,0.5)', flexWrap: 'wrap', gap: 12 }}>
          <div>© 2026 Electus Election Systems Ltd. Engineered for institutional integrity across Africa.</div>
          <div style={{ display: 'flex', gap: 22, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.04em' }}>
            <span>Security Architecture</span>
            <span>Election Code of Ethics</span>
            <span>Privacy &amp; Data Protection</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
