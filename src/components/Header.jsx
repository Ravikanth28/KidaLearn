import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Award, BookOpen, Gamepad2, MapPin, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Illustration } from '../illustrations.jsx';

export function Header({ stars, sound, onToggleSound, menuOpen, setMenuOpen }) {
  const prevStars = useRef(stars);
  const [pop, setPop] = useState(false);
  const [floatingStars, setFloatingStars] = useState([]);

  useEffect(() => {
    if (stars > prevStars.current) {
      setPop(true);
      const id = Date.now();
      setFloatingStars(fs => [...fs, { id, x: Math.random() * 60 - 30 }]);
      setTimeout(() => setPop(false), 600);
      setTimeout(() => setFloatingStars(fs => fs.filter(f => f.id !== id)), 1200);
    }
    prevStars.current = stars;
  }, [stars]);

  const links = [
    ['Home', '/', null],
    ['Numbers', '/numbers', BookOpen],
    ['Alphabets', '/alphabets', BookOpen],
    ['Phonics', '/phonics', Volume2],
    ['India Map', '/game/india-map', MapPin],
    ['Games', '/games/numbers', Gamepad2],
    ['My Rewards', '/rewards', Award],
  ];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" aria-label="KidaLearn home">
          <span className="brand-mark"><Illustration type="tiger" size={48} /></span>
          <span><strong>KidaLearn</strong><small>Learn, Play &amp; Grow!</small></span>
        </Link>

        <nav className={`desktop-nav ${menuOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={label}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {Icon && <Icon size={17} />}{label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <div className="star-pill-wrap" style={{ position: 'relative' }}>
            <motion.span
              className="star-pill"
              animate={pop ? { scale: [1, 1.55, 1], backgroundColor: ['#fff2cb', '#ffe066', '#fff2cb'] } : {}}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              aria-label={`${stars} stars`}
            >
              <span>★</span>{stars}
            </motion.span>
            <AnimatePresence>
              {floatingStars.map(({ id, x }) => (
                <motion.span
                  key={id}
                  style={{ position: 'absolute', top: 0, left: '50%', pointerEvents: 'none', fontSize: 18, zIndex: 50 }}
                  initial={{ opacity: 1, y: 0, x, scale: 1 }}
                  animate={{ opacity: 0, y: -52, x: x * 1.4, scale: 1.4 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                >
                  ⭐
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <button className="icon-button sound-button" onClick={onToggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}>
            {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button className="icon-button menu-button" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
