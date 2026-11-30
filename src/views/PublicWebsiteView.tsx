import React, { useState } from 'react';
import {
  ShieldCheck,
  Vote,
  Users,
  Lock,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileCheck,
  Building,
  GraduationCap,
  Briefcase,
  Sparkles,
  BarChart3,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import { Election } from '../types/election';
import { BookDemoModal } from '../components/BookDemoModal';

interface PublicWebsiteViewProps {
  activeElection: Election;
  onNavigateToConsole: () => void;
  onNavigateToVote: () => void;
  onNavigateToResults: () => void;
  onStartElectionWizard: () => void;
}

export const PublicWebsiteView: React.FC<PublicWebsiteViewProps> = ({
  activeElection,
  onNavigateToConsole,
  onNavigateToVote,
  onNavigateToResults,
  onStartElectionWizard,
}) => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [activeLifecycleStage, setActiveLifecycleStage] = useState(3);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const lifecycleStages = [
    { title: '1. Plan', desc: 'Set the positions, dates, and who can vote.' },
    { title: '2. Register', desc: 'Upload your voter list. We catch duplicates and mistakes for you.' },
    { title: '3. Configure', desc: 'Add and approve candidates, then arrange the ballot.' },
    { title: '4. Vote', desc: 'Voters cast a private ballot on any phone — once each.' },
    { title: '5. Count', desc: 'Votes are counted automatically as they come in.' },
    { title: '6. Publish', desc: 'The returning officer checks the count and releases results.' },
    { title: '7. Audit', desc: 'See a clear record of every change, with a report to download.' },
  ];

  const faqs = [
    {
      q: 'Is my vote private?',
      a: 'Yes. Your ballot is separated from your identity as soon as you vote. No one — including administrators — can link a vote back to you.',
    },
    {
      q: 'Can anyone change or see my vote?',
      a: 'No. Once a ballot is cast it cannot be edited, and there is no way for staff to view an individual\'s choices.',
    },
    {
      q: 'Can someone vote twice?',
      a: 'No. Each voter can submit one ballot. After that, further attempts are blocked automatically.',
    },
    {
      q: 'Will it work on my phone?',
      a: 'Yes. The voting page is built for phones, stays fast on weak connections, and picks up where you left off.',
    },
    {
      q: 'Who declares the results?',
      a: 'An authorized returning officer reviews the count and publishes the final results.',
    },
  ];

  const marqueeItems = [
    'Quick setup', 'Easy voter import', 'Private ballots', 'Live turnout',
    'Clear results', 'One tap to vote', 'Mobile friendly', 'Simple to share',
  ];
  const turnout = activeElection.totalEligibleVoters > 0
    ? (activeElection.totalBallotsCast / activeElection.totalEligibleVoters) * 100
    : 0;

  return (
    <div style={{ background: 'var(--bg-warm)' }}>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="hero-section">
        <div aria-hidden="true" className="dot-grid hero-dots" />
        <div aria-hidden="true" className="orb orb-ice" style={{ top: '-260px', right: '-8%', width: 720, height: 720 }} />
        <div aria-hidden="true" className="orb orb-flame" style={{ bottom: '-32%', left: '-12%', width: 560, height: 560, opacity: 0.6 }} />
        <div aria-hidden="true" className="orb orb-royal" style={{ top: '38%', right: '18%', width: 420, height: 420 }} />

        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill reveal" style={{ '--reveal-delay': '0ms' } as React.CSSProperties}>
              <span className="pulse-dot" style={{ color: 'var(--flame)' }} />
              Voting &amp; contest setup, simplified
            </span>

            <h1 className="hero-title reveal" style={{ '--reveal-delay': '80ms' } as React.CSSProperties}>
              Run elections<br className="desktop-break" /> people can <span className="hero-marked">trust.</span>
              <svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none" className="hero-underline"><path d="M3 12 C 70 3, 160 3, 297 9" fill="none" stroke="var(--flame)" strokeWidth="6" strokeLinecap="round" /></svg>
            </h1>

            <p className="hero-lede reveal" style={{ '--reveal-delay': '160ms' } as React.CSSProperties}>
              Cast a ballot in seconds or launch a full election in guided steps. <strong>Electus handles the voters, the ballot, and the certified results.</strong>
            </p>

            <div className="hero-actions reveal" style={{ '--reveal-delay': '240ms' } as React.CSSProperties}>
              <button className="hero-action-card" onClick={onNavigateToVote}>
                <span className="hero-action-icon"><Vote size={22} /></span>
                <span className="hero-action-body">
                  <strong>Cast a vote</strong>
                  <span>Verify with your ID and OTP — or try a live ballot instantly.</span>
                </span>
                <ArrowRight size={18} className="hero-action-arrow" />
              </button>

              <button className="hero-action-card hero-action-card--flame" onClick={onStartElectionWizard}>
                <span className="hero-action-icon"><Sparkles size={22} /></span>
                <span className="hero-action-body">
                  <strong>Create a contest</strong>
                  <span>Set up your election in 9 guided steps, from voters to results.</span>
                </span>
                <ArrowRight size={18} className="hero-action-arrow" />
              </button>
            </div>

            <div className="hero-secondary reveal" style={{ '--reveal-delay': '300ms' } as React.CSSProperties}>
              <button className="text-link" onClick={onNavigateToResults}>View public results <ArrowUpRight size={14} /></button>
            </div>

            <ol className="hero-steps reveal" style={{ '--reveal-delay': '360ms' } as React.CSSProperties}>
              <li><span>01</span><strong>Set up your contest</strong><em>Positions, candidates &amp; ballot</em></li>
              <li><span>02</span><strong>Invite your voters</strong><em>Import your register &amp; share</em></li>
              <li><span>03</span><strong>Results published</strong><em>Certified &amp; audit-ready</em></li>
            </ol>
          </div>

          {/* Live product UI — not stock imagery */}
          <div className="hero-visual reveal" style={{ '--reveal-delay': '200ms' } as React.CSSProperties}>
            <svg aria-hidden="true" viewBox="0 0 200 200" className="hero-spin hero-polygon"><polygon points="100,4 183,52 183,148 100,196 17,148 17,52" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 5" /></svg>
            <div className="hero-console card-dark">
              <div className="console-bar">
                <div className="console-url">
                  <span className="window-dots"><i /><i /><i /></span>
                  <span>electus.internal/console/elections/{activeElection.code}</span>
                </div>
                <span className="pill pill-flame" style={{ fontSize: 9, padding: '5px 9px' }}>
                  <span className="status-dot" style={{ background: '#fff' }} /> LIVE
                </span>
              </div>
              <div className="console-body">
                <div className="console-heading">
                  <div>
                    <div className="eyebrow-light" style={{ fontSize: 9.5 }}>Live turnout</div>
                    <h3 style={{ fontSize: 17, marginTop: 5 }}>{activeElection.title}</h3>
                  </div>
                  <span className="crypto-badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--ice)', border: 'none' }}>{activeElection.code}</span>
                </div>
                <div className="console-stats">
                  <div><span>Eligible voters</span><strong className="num-tabular">{activeElection.totalEligibleVoters.toLocaleString()}</strong></div>
                  <div><span>Ballots recorded</span><strong className="num-tabular" style={{ color: '#6ee7b7' }}>{activeElection.totalBallotsCast.toLocaleString()}</strong></div>
                  <div><span>Turnout</span><strong className="num-tabular">{turnout.toFixed(1)}%</strong></div>
                </div>
                <div className="console-progress">
                  <div className="console-progress-label">
                    <span>Turnout progress</span>
                    <span style={{ color: '#6ee7b7' }}>{activeElection.totalBallotsCast.toLocaleString()} / {activeElection.totalEligibleVoters.toLocaleString()} cast</span>
                  </div>
                  <div className="progress-bar-bg" style={{ background: 'rgba(255,255,255,0.12)' }}>
                    <div className="progress-bar-fill bright" style={{ width: `${turnout}%`, background: 'linear-gradient(90deg, #10b981, #6ee7b7)' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee ──────────────────────────────────────────────────── */}
      <div className="marquee-bar" aria-hidden="true">
        <div className="hero-marquee">
          {[0, 1].map(copy => (
            <ul className="marquee-track" key={copy}>
              {marqueeItems.map(item => (
                <li key={`${copy}-${item}`}>{item}<span className="marquee-star">✦</span></li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ── Institution strip ────────────────────────────────────────── */}
      <section className="institution-strip">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="eyebrow" style={{ marginBottom: 20 }}>Engineered to conduct elections for leading African institutions</div>
          <div className="bento-box bento-box--quad bento-box--light">
            <div className="bento-tile bento-tile--inline"><span className="card-icon"><GraduationCap size={20} /></span><strong>Universities &amp; SRCs</strong></div>
            <div className="bento-tile bento-tile--inline"><span className="card-icon"><Building size={20} /></span><strong>Professional Councils</strong></div>
            <div className="bento-tile bento-tile--inline"><span className="card-icon"><Briefcase size={20} /></span><strong>Corporate AGMs</strong></div>
            <div className="bento-tile bento-tile--inline"><span className="card-icon"><Users size={20} /></span><strong>Trade Unions</strong></div>
          </div>
        </div>
      </section>

      {/* ── Bento services ───────────────────────────────────────────── */}
      <section className="section-pad" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="pill pill-flame">What we secure</span>
              <h2 style={{ fontSize: 'clamp(30px, 4.2vw, 52px)', marginTop: 18, maxWidth: 760 }}>
                Everything your election <span className="marker">needs.</span>
              </h2>
            </div>
            <button className="btn btn-ghost" onClick={onNavigateToConsole}>Explore the console <ArrowUpRight size={15} color="var(--flame)" /></button>
          </div>

          <div className="bento-grid">
            <div className="bento-card bento-card--wide card card-dark service-card">
              <div className="service-top">
                <span className="card-icon card-icon-flame"><Users size={22} /></span>
                <ArrowUpRight size={20} color="rgba(255,255,255,0.4)" />
              </div>
              <div>
                <h3 style={{ fontSize: 28 }}>Add your voters</h3>
                <p style={{ marginTop: 10, maxWidth: 540 }}>Upload your list in a spreadsheet. We catch duplicates and mistakes before anyone votes.</p>
                <div className="service-tags">
                  <span>Simple import</span><span>Duplicates caught</span><span>Eligibility rules</span>
                </div>
              </div>
            </div>

            <div className="bento-card bento-card--third card service-card">
              <span className="card-icon"><FileCheck size={21} /></span>
              <h3 style={{ fontSize: 19, marginTop: 18 }}>Add candidates</h3>
              <p>Put each candidate on the ballot with a photo and a short manifesto.</p>
            </div>
            <div className="bento-card bento-card--third card service-card">
              <span className="card-icon"><Vote size={21} /></span>
              <h3 style={{ fontSize: 19, marginTop: 18 }}>Flexible ballots</h3>
              <p>Set up one or several positions and arrange candidates your way.</p>
            </div>
            <div className="bento-card bento-card--third card service-card">
              <span className="card-icon"><Lock size={21} /></span>
              <h3 style={{ fontSize: 19, marginTop: 18 }}>Private voting</h3>
              <p>Your choices stay separate from your identity. No one can link them.</p>
            </div>

            <div className="bento-card bento-card--half card service-card">
              <span className="card-icon" style={{ background: 'var(--flame-soft)', color: 'var(--flame-deep)', borderColor: 'rgba(255,102,0,0.18)' }}><CheckCircle2 size={21} /></span>
              <h3 style={{ fontSize: 22, marginTop: 18 }}>Clear results</h3>
              <p>When voting ends, the officer reviews the count and publishes the final results.</p>
            </div>
            <div className="bento-card bento-card--half card service-card">
              <span className="card-icon" style={{ background: 'rgba(0,0,153,0.07)' }}><BarChart3 size={21} /></span>
              <h3 style={{ fontSize: 22, marginTop: 18 }}>Full history</h3>
              <p>See a clear record of every change, approval, and result.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Lifecycle (dark) ─────────────────────────────────────────── */}
      <section className="section-dark section-pad">
        <div aria-hidden="true" className="dot-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.45, pointerEvents: 'none' }} />
        <div aria-hidden="true" className="orb orb-royal" style={{ top: -180, right: -120, width: 600, height: 600 }} />
        <div aria-hidden="true" className="orb orb-flame" style={{ bottom: -200, left: -120, width: 520, height: 520, opacity: 0.5 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="section-head section-head--light">
            <div>
              <span className="eyebrow-light">The complete lifecycle</span>
              <h2 style={{ fontSize: 'clamp(30px, 4.2vw, 52px)', color: '#fff', marginTop: 14, maxWidth: 720 }}>
                Elections are an <span className="marker">end-to-end</span> journey.
              </h2>
            </div>
            <p style={{ color: 'rgba(210,222,245,0.72)', maxWidth: 420 }}>From the first setup step to the final result, everything happens in one place.</p>
          </div>

          <div className="stage-tabs" role="tablist" aria-label="Election lifecycle stages">
            {lifecycleStages.map((stage, idx) => (
              <button
                key={idx}
                role="tab"
                aria-selected={activeLifecycleStage === idx}
                className={`stage-tab ${activeLifecycleStage === idx ? 'active' : ''}`}
                onClick={() => setActiveLifecycleStage(idx)}
              >
                {stage.title}
              </button>
            ))}
          </div>

          <div className="stage-panel">
            <div>
              <span className="eyebrow-flame" style={{ fontSize: 11 }}>Stage highlight · 0{activeLifecycleStage + 1}</span>
              <h3 style={{ fontSize: 'clamp(24px, 3vw, 36px)', color: '#fff', marginTop: 10 }}>{lifecycleStages[activeLifecycleStage].title}</h3>
              <p style={{ color: 'rgba(210,222,245,0.78)', marginTop: 14, maxWidth: 560, fontSize: 16, lineHeight: 1.7 }}>{lifecycleStages[activeLifecycleStage].desc}</p>
              <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={onNavigateToConsole}>
                Explore in the console <ArrowRight size={16} />
              </button>
            </div>
            <div className="stage-guarantee">
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: '#ffb27a', fontWeight: 800, fontFamily: 'var(--font-display)', fontSize: 14, marginBottom: 16 }}>
                <ShieldCheck size={17} /> Built to be trustworthy
              </div>
              <ul>
                <li><CheckCircle2 size={14} color="#6ee7b7" /> Every change is checked</li>
                <li><CheckCircle2 size={14} color="#6ee7b7" /> Only the right people can act</li>
                <li><CheckCircle2 size={14} color="#6ee7b7" /> A clear record is kept</li>
                <li><CheckCircle2 size={14} color="#6ee7b7" /> Each step follows a set order</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Privacy, simply explained ────────────────────────────────── */}
      <section className="section-pad" style={{ background: 'var(--sky-soft)' }}>
        <div className="container">
          <div className="section-head section-head--center">
            <div>
              <span className="pill">Your privacy</span>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 46px)', marginTop: 18 }}>Your vote is <span className="marker">yours alone.</span></h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 720, margin: '14px auto 0' }}>We keep who you are separate from what you chose. Even people running the election cannot connect the two.</p>
            </div>
          </div>

          <div className="security-grid">
            <div className="card security-card">
              <div className="security-card-head">
                <span className="card-icon" style={{ background: '#e8eefb' }}><Users size={21} /></span>
                <div><h3 style={{ fontSize: 20 }}>Who you are</h3><span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Your details, kept privately</span></div>
              </div>
              <p style={{ color: 'var(--text-secondary)', margin: '16px 0', lineHeight: 1.7 }}>We confirm you are eligible to vote, then mark you as having voted. Your choices are never stored here.</p>
            </div>

            <div className="card security-card" style={{ border: '2px solid rgba(0,0,153,0.22)' }}>
              <div className="security-card-head">
                <span className="card-icon card-icon-flame"><Lock size={21} /></span>
                <div><h3 style={{ fontSize: 20 }}>What you chose</h3><span style={{ color: 'var(--royal)', fontWeight: 700, fontSize: 13 }}>Counted, but never linked back to you</span></div>
              </div>
              <p style={{ color: 'var(--text-secondary)', margin: '16px 0', lineHeight: 1.7 }}>Your ballot goes into the count on its own. There is no record connecting it to your name or ID.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="section-pad" style={{ background: '#fff' }}>
        <div className="container" style={{ maxWidth: 960 }}>
          <div className="section-head section-head--center">
            <div>
              <span className="pill pill-flame">Good to know</span>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', marginTop: 18 }}>Frequently asked questions</h2>
            </div>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className={`faq-item ${activeFaq === index ? 'open' : ''}`}>
                <button className="faq-q" onClick={() => setActiveFaq(activeFaq === index ? null : index)} aria-expanded={activeFaq === index}>
                  <span>{faq.q}</span>
                  <span className="faq-icon"><ChevronDown size={18} /></span>
                </button>
                {activeFaq === index && <div className="faq-a">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────── */}
      <section className="section-dark final-cta">
        <div aria-hidden="true" className="dot-grid-dark" style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }} />
        <div aria-hidden="true" className="orb orb-flame" style={{ top: -160, left: '30%', width: 560, height: 560, opacity: 0.45 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="pill pill-ghost">Start something real</span>
          <h2 style={{ fontSize: 'clamp(32px, 5.5vw, 68px)', color: '#fff', marginTop: 22, letterSpacing: '-0.05em' }}>
            Got an election worth <span className="marker">trusting?</span>
          </h2>
          <p style={{ color: 'rgba(210,222,245,0.75)', fontSize: 17, maxWidth: 680, margin: '18px auto 30px' }}>
            Whether you represent a union of 35,000 students or a professional council of 2,000 members, Electus delivers elections people can trust.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={onStartElectionWizard}><Sparkles size={18} /> Create a contest</button>
            <button className="btn btn-ghost btn-lg" onClick={() => setIsDemoModalOpen(true)}><Eye size={18} /> Schedule an institutional demo <ArrowUpRight size={16} color="var(--flame)" /></button>
          </div>
          <div style={{ marginTop: 26, display: 'flex', gap: 22, justifyContent: 'center', flexWrap: 'wrap', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(183,219,255,0.55)', letterSpacing: '0.05em' }}>
            <span>✓ Reply within 24h</span><span>✓ Private by design</span><span>✓ Works on any phone</span>
          </div>
        </div>
      </section>

      <BookDemoModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} />
    </div>
  );
};
