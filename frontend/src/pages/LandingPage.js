import React from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import {
  ArrowRight, ArrowUpRight, Users, Target, ChartNoAxesCombined,
  ShieldCheck, Clock3, CheckCircle2, Search, Bell, Plus,
  MoreHorizontal, ChevronDown, TrendingUp
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      number: '01',
      icon: Users,
      title: 'A single view of every lead',
      copy: 'Keep prospect details, ownership, conversations and next steps in one dependable place.'
    },
    {
      number: '02',
      icon: Target,
      title: 'Campaigns with context',
      copy: 'Coordinate outreach, assign work and understand what is moving without chasing updates.'
    },
    {
      number: '03',
      icon: ChartNoAxesCombined,
      title: 'Performance you can act on',
      copy: 'Give managers a clear picture of team activity, pipeline movement and outcomes.'
    },
    {
      number: '04',
      icon: ShieldCheck,
      title: 'The right access for every role',
      copy: 'Support admins, managers, callers and field teams with role-aware workspaces.'
    }
  ];

  return (
    <main className="telecrm-marketing">
      <section className="marketing-hero">
        <div className="marketing-hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A CLEARER WAY TO MANAGE YOUR PIPELINE</div>
            <h1>Turn every lead<br />into a <span>next step.</span></h1>
            <p>TeleCRM brings your leads, campaigns and team activity together, so every conversation has an owner and every follow-up has a place.</p>
            <div className="hero-actions">
              <button className="marketing-primary" onClick={() => navigate('/login')}>
                Explore your workspace <ArrowUpRight size={17} />
              </button>
              <button className="marketing-secondary" onClick={() => navigate('/contact')}>
                Talk to our team <ArrowRight size={16} />
              </button>
            </div>
            <div className="hero-assurance">
              <span><CheckCircle2 size={14} /> Role-based workspaces</span>
              <span><CheckCircle2 size={14} /> Connected team activity</span>
            </div>
          </div>

          <div className="hero-product" aria-label="Preview of the TeleCRM lead management workspace">
            <div className="product-window">
              <div className="product-window-top">
                <div className="window-brand">T</div>
                <span>TeleCRM <b>/</b> Overview</span>
                <span className="window-status"><i /> All systems operational</span>
                <button className="window-icon" aria-label="More options"><MoreHorizontal size={16} /></button>
              </div>
              <div className="product-preview">
                <aside className="preview-sidebar">
                  <div className="preview-mark">T</div>
                  <div className="preview-nav active"><span className="preview-nav-dot" /> Overview</div>
                  <div className="preview-nav"><Users size={12} /> Leads</div>
                  <div className="preview-nav"><Target size={12} /> Campaigns</div>
                  <div className="preview-nav"><ChartNoAxesCombined size={12} /> Reports</div>
                  <div className="preview-sidebar-label">WORKSPACE</div>
                  <div className="preview-nav"><ShieldCheck size={12} /> Team access</div>
                </aside>

                <div className="preview-content">
                  <div className="preview-toolbar">
                    <div><span className="preview-breadcrumb">WORKSPACE / OVERVIEW</span><h3>Good morning, Alex</h3><p>Here’s what’s happening with your pipeline today.</p></div>
                    <button className="preview-date">Last 30 days <ChevronDown size={11} /></button>
                  </div>
                  <div className="preview-stats">
                    <div><span>Total leads</span><strong>2,480</strong><em><TrendingUp size={10} /> 12.8%</em><small>vs. previous period</small></div>
                    <div><span>In progress</span><strong>684</strong><em><TrendingUp size={10} /> 8.4%</em><small>vs. previous period</small></div>
                    <div><span>Converted</span><strong>192</strong><em><TrendingUp size={10} /> 16.2%</em><small>vs. previous period</small></div>
                  </div>
                  <div className="preview-lower">
                    <div className="preview-panel preview-activity">
                      <div className="panel-title"><div><b>Lead activity</b><small>Pipeline movement over time</small></div><button>Weekly <ChevronDown size={10} /></button></div>
                      <div className="chart-y-labels"><span>300</span><span>200</span><span>100</span><span>0</span></div>
                      <div className="chart-lines">
                        <i /><i /><i /><svg viewBox="0 0 360 116" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3b78df" stopOpacity=".16" /><stop offset="100%" stopColor="#3b78df" stopOpacity="0" /></linearGradient></defs><path d="M0 88 C24 81 31 91 54 72 S91 62 108 68 S142 43 162 54 S192 39 216 49 S251 26 270 38 S306 23 324 28 S345 13 360 17 L360 116 L0 116Z" fill="url(#chartFill)" /><path d="M0 88 C24 81 31 91 54 72 S91 62 108 68 S142 43 162 54 S192 39 216 49 S251 26 270 38 S306 23 324 28 S345 13 360 17" fill="none" stroke="#3475db" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
                      </div>
                      <div className="chart-x-labels"><span>01 May</span><span>08 May</span><span>15 May</span><span>22 May</span><span>30 May</span></div>
                    </div>
                    <div className="preview-panel preview-tasks">
                      <div className="panel-title"><div><b>Recent leads</b><small>Latest team activity</small></div><button>View all <ArrowUpRight size={10} /></button></div>
                      <div className="preview-row"><div className="mini-avatar blue">JM</div><div><b>Jordan Miller</b><small>Enterprise plan · 12 min ago</small></div><label>New</label></div>
                      <div className="preview-row"><div className="mini-avatar slate">SK</div><div><b>Sarah Khan</b><small>Product demo · 38 min ago</small></div><label className="neutral">Follow-up</label></div>
                      <div className="preview-row"><div className="mini-avatar green">AR</div><div><b>Arjun Rao</b><small>Inbound enquiry · 1 hr ago</small></div><label>Qualified</label></div>
                    </div>
                  </div>
                  <div className="preview-footnote"><span><i /> Live workspace preview</span><span>Updated just now</span></div>
                </div>
              </div>
            </div>
            <div className="floating-note"><div className="floating-note-icon"><Clock3 size={15} /></div><div><b>Follow-up, captured.</b><span>Every next step stays visible.</span></div><CheckCircle2 size={16} className="floating-check" /></div>
          </div>
        </div>
        <div className="hero-bottomline"><span>TELECRM</span><span>LEADS <i /> CAMPAIGNS <i /> TEAM <i /> REPORTING</span><span>BUILT FOR THE WORK AHEAD</span></div>
      </section>

      <section className="marketing-intro">
        <div><span className="section-kicker">THE WORK SHOULD FLOW</span><h2>Less time coordinating.<br /><span>More time connecting.</span></h2></div>
        <p>When customer information is scattered, good follow-through gets harder. TeleCRM gives your team shared context, clear ownership and a practical view of what needs attention next.</p>
      </section>

      <section className="marketing-capabilities">
        <div className="capability-heading">
          <div><span className="section-kicker">ONE WORKSPACE. FOUR CORE CAPABILITIES.</span><h2>Everything your team needs<br />to keep momentum.</h2></div>
          <p>From the first enquiry to the next conversation, keep the moving parts connected.</p>
        </div>
        <div className="capability-grid">
          {features.map(({ icon: Icon, number, title, copy }) => (
            <article className="capability" key={number}>
              <div className="capability-top"><span>{number}</span><Icon size={19} strokeWidth={1.7} /></div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <div className="capability-line" />
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-cta">
        <div><span className="section-kicker">MAKE THE NEXT STEP CLEAR</span><h2>Bring your pipeline<br />into focus.</h2></div>
        <div className="cta-actions"><p>A more organized way to move work forward starts here.</p><button onClick={() => navigate('/login')}>Sign in to TeleCRM <ArrowUpRight size={17} /></button></div>
      </section>
      <Footer />
    </main>
  );
};

export default LandingPage;
