import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Gamepad2 } from 'lucide-react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { Illustration, Sparkles } from '../illustrations.jsx';
import { LearningCard } from '../components/LearningCard.jsx';
import { GAME_PATHS } from '../constants.js';

const HOME_CARDS = [
  { title: 'Learn Numbers',      desc: 'Meet numbers 1–20',            path: '/numbers',      icon: 'apple',       color: 'yellow',   tag: 'NUMBER FUN' },
  { title: 'Learn Alphabets',    desc: 'Explore A to Z',               path: '/alphabets',    icon: 'butterfly',   color: 'lavender', tag: 'ABC ADVENTURE' },
  { title: 'Phonics Sounds',     desc: 'Hear every letter sound',      path: '/phonics',      icon: 'tiger',       color: 'mint',     tag: 'LISTEN & LEARN' },
  { title: 'India Map Puzzle',   desc: '28 States & 8 UTs',            path: '/game/india-map', icon: 'star',      color: 'peach',    tag: 'DISCOVER INDIA' },
  { title: 'Number Games',       desc: 'Play and practise',            path: '/games/numbers', icon: 'ball',       color: 'peach',    tag: "LET'S PLAY" },
  { title: 'Alphabet Games',     desc: 'Letters come alive',           path: '/games/alphabets', icon: 'cat',      color: 'pink',     tag: "LET'S PLAY" },
  { title: 'Count the Objects',  desc: 'Count cute things',            path: GAME_PATHS[4],   icon: 'strawberry',  color: 'mint',     tag: 'COUNT ALONG' },
  { title: 'My Rewards',         desc: 'See your shiny stars',         path: '/rewards',      icon: 'tiger',       color: 'blue',     tag: 'YOUR TROPHY ROOM' },
];

const IDLE_MESSAGES = ["Let's play! 🎉", "Tap me! 👆", "I'm waiting… ⭐", "Pick a game! 🎮"];

export default function Home() {
  const challenge = useMemo(() => Math.ceil(Math.random() * 10), []);
  const prefersReducedMotion = useReducedMotion();
  const idleTimer = useRef(null);
  const [idleMsg, setIdleMsg] = useState('');
  const [showBubble, setShowBubble] = useState(false);
  const [wink, setWink] = useState(false);
  const msgIdx = useRef(0);

  const resetIdle = () => {
    clearTimeout(idleTimer.current);
    if (showBubble) { setShowBubble(false); setIdleMsg(''); }
    idleTimer.current = setTimeout(() => {
      const msg = IDLE_MESSAGES[msgIdx.current % IDLE_MESSAGES.length];
      msgIdx.current += 1;
      setIdleMsg(msg);
      setShowBubble(true);
      setWink(true);
      setTimeout(() => setWink(false), 1200);
      setTimeout(() => {
        setShowBubble(false);
        setIdleMsg('');
        idleTimer.current = setTimeout(() => {
          const msg2 = IDLE_MESSAGES[msgIdx.current % IDLE_MESSAGES.length];
          msgIdx.current += 1;
          setIdleMsg(msg2);
          setShowBubble(true);
        }, 10000);
      }, 4000);
    }, 8000);
  };

  useEffect(() => {
    resetIdle();
    const events = ['mousemove', 'touchstart', 'keydown', 'click'];
    events.forEach(e => window.addEventListener(e, resetIdle, { passive: true }));
    return () => {
      clearTimeout(idleTimer.current);
      events.forEach(e => window.removeEventListener(e, resetIdle));
    };
  }, []);

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles /> A little learning goes a long way</div>
          <h1>Big fun for<br /><span>little minds!</span></h1>
          <p>Hey, Little Explorer! Ready to learn something fun?</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/games/numbers">
              <Gamepad2 size={21} /> Let's Play! <span>→</span>
            </Link>
            <Link className="button button-secondary" to="/numbers">
              <BookOpen size={20} /> Start Learning
            </Link>
          </div>
          <div className="hero-note">
            <span className="tiny-stars">★★★★★</span> Happy learning starts here!
          </div>
        </div>

        <div className="hero-art">
          <div className="rainbow" aria-hidden="true"><i/><i/><i/></div>
          <div className="hero-sun" aria-hidden="true"/>
          <div className="cloud cloud-a" aria-hidden="true"/>
          <div className="cloud cloud-b" aria-hidden="true"/>

          <div style={{ position: 'relative', display: 'inline-block' }}>
            <motion.div
              className="mascot"
              animate={prefersReducedMotion ? undefined : {
                y: wink ? [0, -18, -18, 0] : [0, -8, 0],
                rotate: wink ? [-2, 4, -4, -2] : [-2, 2, -2],
              }}
              transition={wink
                ? { duration: 1.0, ease: 'easeInOut' }
                : { repeat: Infinity, duration: 3.6, ease: 'easeInOut' }
              }
              style={{ cursor: 'pointer' }}
              onClick={resetIdle}
            >
              <Illustration type="tiger" size={242} />
            </motion.div>

            <AnimatePresence>
              {showBubble && (
                <motion.div
                  className="mascot-bubble idle-bubble"
                  initial={{ opacity: 0, scale: 0.6, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6, y: 10 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  {idleMsg}
                </motion.div>
              )}
            </AnimatePresence>

            {!showBubble && (
              <div className="mascot-bubble">Hi, friend! <span>♥</span></div>
            )}
          </div>

          <span className="float-star star-a">✦</span>
          <span className="float-star star-b">✧</span>
          <span className="float-star star-c">✦</span>
          <span className="hero-caption">your learning buddy</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">PICK YOUR ADVENTURE</span>
          <h2>What shall we play today?</h2>
        </div>
        <span className="heading-doodle">✿</span>
      </div>

      <section className="learning-grid">
        {HOME_CARDS.map((card, i) => <LearningCard key={card.title} {...card} index={i} />)}
      </section>

      <section className="challenge-card">
        <div className="challenge-illustration">
          <Illustration type="apple" size={84} /><span>?</span>
        </div>
        <div>
          <span className="eyebrow">TODAY'S LITTLE CHALLENGE</span>
          <h3>Can you find the number {challenge}?</h3>
          <p>A tiny challenge, a giant high-five!</p>
        </div>
        <Link to="/game/missing-numbers" className="button button-coral">I'm ready! <span>→</span></Link>
      </section>

      <section className="parent-note">
        <span>🧡</span>
        <p>Made for curious kids and their grown-ups. No sign-in, just joyful learning.</p>
      </section>
    </div>
  );
}
