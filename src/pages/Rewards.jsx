import { Award, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { PageIntro } from '../components/PageIntro.jsx';
import { BADGES } from '../constants.js';

export default function Rewards({ progress, resetProgress }) {
  const unlocked = BADGES.filter(b => b.test(progress));
  return (
    <div className="page subpage rewards-page">
      <PageIntro kicker="YOUR TROPHY ROOM" title="Look at you, superstar!" text="Every little step is something to celebrate. Keep shining!" type="tiger" />

      <div className="reward-summary">
        <div className="trophy-art">
          <Illustration type="tiger" size={130}/><span>★</span>
        </div>
        <div>
          <span className="eyebrow">YOUR BRIGHT & SHINY TOTAL</span>
          <div className="star-total">{progress.stars}<span>★</span></div>
          <p>{progress.rounds} happy {progress.rounds === 1 ? 'round' : 'rounds'} completed</p>
        </div>
      </div>

      <div className="section-heading badge-heading">
        <div><span className="eyebrow">COLLECT THEM ALL</span><h2>Your lovely badges</h2></div>
        <span className="badge-count">{unlocked.length} / {BADGES.length} unlocked</span>
      </div>

      <div className="badge-grid">
        {BADGES.map((badge, index) => {
          const active = badge.test(progress);
          return (
            <motion.div
              key={badge.id}
              className={`badge-card ${active ? 'unlocked' : 'locked'}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: index * 0.07 }}
            >
              <div className="badge-icon">
                <Illustration type={badge.icon} size={72}/>
                {active && <span><Check size={14}/></span>}
              </div>
              <h3>{badge.title}</h3>
              <p>{active ? badge.desc + ' — you did it!' : badge.desc}</p>
              <div className="badge-status">{active ? '✦ UNLOCKED ✦' : '✧ KEEP PLAYING ✧'}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="progress-note">
        <Award size={22}/>
        <p>You've played <strong>{progress.rounds}</strong> rounds and earned <strong>{progress.stars}</strong> stars. Every game is a new chance to grow!</p>
      </div>
      <button className="reset-progress" onClick={resetProgress}>Grown-ups: reset learning progress</button>
    </div>
  );
}
