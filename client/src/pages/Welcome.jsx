
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  RadioTower,
  AlertCircle,
  BarChart3,
  ArrowRight,
  Activity,
  Zap,
  Network,
  ChevronRight,
} from 'lucide-react';

const FEATURES = [
  {
    icon: <RadioTower size={23} />,
    title: 'Service Monitoring',
    description:
      'Monitor microservices, service ownership, environments and real-time operational health.',
    color: '#10b981',
  },
  {
    icon: <AlertCircle size={23} />,
    title: 'Incident Management',
    description:
      'Identify incidents, manage severity levels and streamline investigation and resolution.',
    color: '#f59e0b',
  },
  {
    icon: <BarChart3 size={23} />,
    title: 'Reliability Analytics',
    description:
      'Analyze MTTR, understand incident trends and generate operational reports.',
    color: '#60a5fa',
  },
];

export default function Welcome() {
  return (
    <div className="welcome-page">

      <style>{`
        .welcome-page {
          min-height: 100vh;
          overflow: hidden;
          color: var(--text);
          background:
            radial-gradient(ellipse at 50% 35%, rgba(37,99,235,0.16), transparent 45%),
            radial-gradient(ellipse at 85% 75%, rgba(16,185,129,0.09), transparent 40%),
            var(--bg);
          display: flex;
          flex-direction: column;
        }

        .welcome-page * {
          box-sizing: border-box;
        }

        .welcome-header {
          height: 76px;
          padding: 0 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--line);
          background: rgba(11,17,32,0.8);
          backdrop-filter: blur(18px);
          position: relative;
          z-index: 10;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #60a5fa;
          background: rgba(59,130,246,0.14);
          border: 1px solid rgba(59,130,246,0.4);
          box-shadow: 0 0 22px rgba(59,130,246,0.2);
        }

        .brand-name {
          font-size: 1.2rem;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .brand-subtitle {
          color: #60a5fa;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .welcome-btn {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          border-radius: 9px;
          font-weight: 700;
          transition: all 0.3s ease;
        }

        .welcome-btn.primary {
          padding: 12px 23px;
          color: white;
          background: linear-gradient(110deg, #2563eb, #0d9488);
          box-shadow: 0 8px 25px rgba(37,99,235,0.25);
        }

        .welcome-btn.primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(37,99,235,0.4);
        }

        .welcome-btn.secondary {
          padding: 11px 19px;
          color: var(--text);
          border: 1px solid var(--line);
          background: rgba(255,255,255,0.025);
        }

        .welcome-btn.secondary:hover {
          border-color: #60a5fa;
          color: #60a5fa;
        }

        .hero-section {
          width: 100%;
          max-width: 1150px;
          margin: auto;
          padding: 55px 24px 65px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 9px 17px;
          border-radius: 50px;
          color: #60a5fa;
          background: rgba(59,130,246,0.1);
          border: 1px solid rgba(59,130,246,0.3);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 1.5px;
          margin-bottom: 25px;
        }

        .hero-title {
          max-width: 950px;
          font-size: clamp(2.5rem, 6vw, 4.8rem);
          line-height: 1.08;
          letter-spacing: -3px;
          font-weight: 900;
          margin: 0;
        }

        .gradient-title {
          display: block;
          margin-top: 10px;
          background: linear-gradient(90deg, #60a5fa, #34d399, #60a5fa);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientMove 5s linear infinite;
        }

        @keyframes gradientMove {
          to {
            background-position: 200% center;
          }
        }

        .hero-description {
          max-width: 680px;
          margin: 22px auto 0;
          color: var(--muted);
          font-size: 1.02rem;
          line-height: 1.8;
        }

        /* 3D VISUAL */

        .visual-stage {
          width: 100%;
          height: 310px;
          display: flex;
          justify-content: center;
          align-items: center;
          perspective: 1000px;
          margin: 20px auto 15px;
          position: relative;
        }

        .visual-glow {
          position: absolute;
          width: 280px;
          height: 200px;
          background: rgba(37,99,235,0.18);
          filter: blur(75px);
          border-radius: 50%;
        }

        .core-3d {
          width: 155px;
          height: 155px;
          position: relative;
          transform-style: preserve-3d;
          animation: coreFloat 5s ease-in-out infinite;
          transition: transform 0.4s ease;
          cursor: pointer;
          z-index: 2;
        }

        .core-3d:hover {
          transform: translateY(-10px) rotateY(20deg) rotateX(15deg) scale(1.12);
        }

        .core-sphere {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background:
            radial-gradient(circle at 30% 25%, #a5f3fc 0%, #3b82f6 17%, #1d4ed8 40%, #0f172a 75%);
          box-shadow:
            inset -15px -18px 35px rgba(0,0,0,0.65),
            inset 8px 8px 25px rgba(147,197,253,0.6),
            0 0 35px rgba(59,130,246,0.65),
            0 0 85px rgba(37,99,235,0.35);
          transform: translateZ(15px);
        }

        .core-sphere::before {
          content: '';
          position: absolute;
          inset: 17px;
          border: 1px solid rgba(255,255,255,0.25);
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, rgba(255,255,255,0.2), transparent 65%);
        }

        .core-symbol {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          filter: drop-shadow(0 0 12px #60a5fa);
          transform: translateZ(35px);
        }

        .orbit {
          position: absolute;
          width: 260px;
          height: 105px;
          border: 1px solid rgba(96,165,250,0.65);
          border-radius: 50%;
          transform-style: preserve-3d;
          box-shadow: 0 0 15px rgba(59,130,246,0.12);
        }

        .orbit-one {
          transform: rotateX(65deg) rotateZ(-25deg);
          animation: orbitOne 10s linear infinite;
        }

        .orbit-two {
          width: 290px;
          height: 125px;
          border-color: rgba(52,211,153,0.65);
          transform: rotateX(65deg) rotateZ(55deg);
          animation: orbitTwo 12s linear infinite;
        }

        .orbit-three {
          width: 215px;
          height: 215px;
          border-color: rgba(96,165,250,0.3);
          transform: rotateY(65deg);
          animation: orbitThree 15s linear infinite;
        }

        @keyframes orbitOne {
          from { transform: rotateX(65deg) rotateZ(0deg); }
          to { transform: rotateX(65deg) rotateZ(360deg); }
        }

        @keyframes orbitTwo {
          from { transform: rotateX(65deg) rotateZ(55deg); }
          to { transform: rotateX(65deg) rotateZ(415deg); }
        }

        @keyframes orbitThree {
          from { transform: rotateY(65deg) rotateZ(0deg); }
          to { transform: rotateY(65deg) rotateZ(360deg); }
        }

        @keyframes coreFloat {
          0%, 100% {
            transform: translateY(0) rotateY(-8deg);
          }
          50% {
            transform: translateY(-13px) rotateY(8deg);
          }
        }

        .orbit-node {
          position: absolute;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 18px #34d399;
          top: 50%;
          left: -5px;
        }

        .orbit-node.blue {
          background: #60a5fa;
          box-shadow: 0 0 18px #60a5fa;
          left: auto;
          right: -5px;
        }

        .visual-caption {
          position: absolute;
          bottom: 0;
          color: var(--muted);
          font-size: 0.7rem;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 15px;
          margin-top: 15px;
        }

        .feature-section {
          max-width: 1100px;
          width: 100%;
          margin: 0 auto;
          padding: 20px 24px 75px;
        }

        .section-heading {
          text-align: center;
          margin-bottom: 35px;
        }

        .section-heading h2 {
          font-size: 1.9rem;
          font-weight: 800;
          margin: 0 0 12px;
        }

        .section-heading p {
          color: var(--muted);
          font-size: 0.9rem;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .feature-card {
          padding: 27px;
          border: 1px solid var(--line);
          border-radius: 15px;
          background: rgba(30,41,59,0.45);
          transition: all 0.35s ease;
        }

        .feature-card:hover {
          transform: translateY(-9px);
          border-color: rgba(59,130,246,0.6);
          box-shadow: 0 20px 40px rgba(0,0,0,0.25);
          background: rgba(30,41,59,0.8);
        }

        .feature-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          margin-bottom: 19px;
        }

        .feature-card h3 {
          font-size: 1.08rem;
          margin: 0 0 11px;
        }

        .feature-card p {
          font-size: 0.86rem;
          line-height: 1.7;
          color: var(--muted);
          margin: 0;
        }

        .bottom-cta {
          max-width: 1050px;
          margin: 0 auto 65px;
          width: calc(100% - 48px);
          padding: 35px 20px;
          text-align: center;
          border: 1px solid rgba(59,130,246,0.3);
          border-radius: 17px;
          background: linear-gradient(120deg, rgba(37,99,235,0.13), rgba(16,185,129,0.08));
        }

        .bottom-cta h2 {
          font-size: 1.7rem;
          margin: 0 0 12px;
        }

        .bottom-cta p {
          color: var(--muted);
          margin: 0 0 22px;
        }

        .welcome-footer {
          border-top: 1px solid var(--line);
          padding: 22px;
          text-align: center;
          color: var(--muted);
          font-size: 0.8rem;
        }

        @media(max-width: 700px) {
          .welcome-header {
            padding: 0 18px;
          }

          .brand-subtitle {
            font-size: 0.56rem;
          }

          .header-actions {
            gap: 7px;
          }

          .header-actions .welcome-btn {
            padding: 9px 11px;
            font-size: 0.78rem;
          }

          .hero-section {
            padding-top: 55px;
          }

          .hero-title {
            letter-spacing: -1.5px;
          }

          .hero-description {
            font-size: 0.9rem;
          }

          .visual-stage {
            height: 275px;
            transform: scale(0.85);
            margin: 0 auto;
          }

          .feature-grid {
            grid-template-columns: 1fr;
          }

          .section-heading h2 {
            font-size: 1.55rem;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .core-3d,
          .orbit,
          .gradient-title {
            animation: none !important;
          }
        }
      `}</style>

      {/* NAVIGATION */}

      <header className="welcome-header">
        <div className="brand">
          <div className="brand-icon">
            <RadioTower size={22} />
          </div>

          <div>
            <div className="brand-name">OpsPilot</div>
            <div className="brand-subtitle">RELIABILITY CLOUD</div>
          </div>
        </div>

        <div className="header-actions">
          <Link to="/login" className="welcome-btn secondary">
            Sign In
          </Link>

          <Link to="/login" className="welcome-btn primary">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* CENTERED HERO */}

      <section className="hero-section">

        <div className="hero-badge">
          <ShieldCheck size={16} />
          INTELLIGENT DEVOPS COMMAND CENTER
        </div>

        <h1 className="hero-title">
          Intelligent DevOps.
          <span className="gradient-title">
            Proactive Incident Management.
          </span>
        </h1>

        <p className="hero-description">
          A unified intelligent platform to monitor microservices,
          detect operational disruptions, accelerate incident resolution,
          and build reliable engineering infrastructure.
        </p>

        {/* 3D ANIMATED VISUAL */}

        <div className="visual-stage">

          <div className="visual-glow" />

          <div className="orbit orbit-one">
            <span className="orbit-node" />
          </div>

          <div className="orbit orbit-two">
            <span className="orbit-node blue" />
          </div>

          <div className="orbit orbit-three" />

          <div className="core-3d">
            <div className="core-sphere" />
            <div className="core-symbol">
              <Network size={55} strokeWidth={1.4} />
            </div>
          </div>

          <div className="visual-caption">
            INTELLIGENCE · MONITORING · RELIABILITY
          </div>

        </div>

        {/* HERO BUTTONS */}

        <div className="hero-actions">

          <Link to="/login" className="welcome-btn primary">
            Explore OpsPilot <ArrowRight size={18} />
          </Link>

          <Link to="/login" className="welcome-btn secondary">
            Sign In to Console
          </Link>

        </div>

      </section>

      {/* FEATURES */}

      <section className="feature-section">

        <div className="section-heading">
          <div className="brand-subtitle" style={{ marginBottom: 12 }}>
            PLATFORM CAPABILITIES
          </div>

          <h2>One Platform. Complete Operational Control.</h2>

          <p>
            Everything your engineering team needs to maintain
            service reliability and manage incidents.
          </p>
        </div>

        <div className="feature-grid">

          {FEATURES.map((feature, index) => (
            <div className="feature-card" key={index}>

              <div
                className="feature-icon"
                style={{
                  color: feature.color,
                  background: `${feature.color}18`,
                }}
              >
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <div
                style={{
                  marginTop: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  color: feature.color,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                Discover capability <ChevronRight size={15} />
              </div>

            </div>
          ))}

        </div>
      </section>

      {/* BOTTOM CTA */}

      <section className="bottom-cta">

        <div style={{ color: '#60a5fa', marginBottom: 12 }}>
          <Activity size={27} style={{ margin: 'auto' }} />
        </div>

        <h2>Build Reliability. Stay Ahead of Incidents.</h2>

        <p>
          Bring your services, incidents and reliability insights
          together with OpsPilot.
        </p>

        <Link to="/login" className="welcome-btn primary">
          Get Started <Zap size={17} />
        </Link>

      </section>

      {/* FOOTER */}

      <footer className="welcome-footer">
        © 2026 OpsPilot · Intelligent DevOps & Incident Management Platform
      </footer>

    </div>
  );
}
