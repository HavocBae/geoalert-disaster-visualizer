import React, { useEffect, useState } from 'react';

const links = [
  { label: 'Overview',  href: '#hero' },
  { label: 'Problem',   href: '#problem' },
  { label: 'Modules',   href: '#modules' },
  { label: 'Workflow',  href: '#workflow' },
  { label: 'Globe',     href: '#globe' },
  { label: 'Weather',   href: '#weather' },
  { label: 'Timeline',  href: '#timeline' },
  { label: 'Simulator', href: '#simulator' },
  { label: 'Code',      href: '#code' },
];

export default function Navbar() {
  const [active, setActive] = useState('#hero');
  const [scrolled, setScrolled] = useState(false);

  const handleScroll = (e, id) => {
    e.preventDefault();
    const el = document.querySelector(id);
    if (!el) return;
    window.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);
      const sections = document.querySelectorAll('section[id]');
      sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 120) setActive(`#${sec.id}`);
      });
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <style>{`
        .nav-links a.nav-active {
          color: var(--accent-cyan) !important;
        }
        .nav-links a.nav-active::after {
          content: '';
          display: block;
          height: 2px;
          background: var(--accent-cyan);
          border-radius: 2px;
          margin-top: 2px;
          animation: fadeUp 0.2s ease;
        }
      `}</style>
      <nav className="navbar" style={scrolled ? { background: 'rgba(1,4,9,0.97)', borderBottomColor: 'rgba(0,200,255,0.12)' } : {}}>
        <a href="#hero" className="navbar-logo">GEO<span>ALERT</span></a>
        <ul className="nav-links">
          {links.map(l => (
            <li key={l.label}>
              <a
                href={l.href}
                onClick={e => handleScroll(e, l.href)}
                className={active === l.href ? 'nav-active' : ''}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#portfolio" className="nav-portfolio-btn" onClick={e => handleScroll(e, '#portfolio')}>
          Portfolio →
        </a>
      </nav>
    </>
  );
}