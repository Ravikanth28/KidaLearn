import { useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { PageIntro } from '../components/PageIntro.jsx';
import { pictureWords } from '../illustrations.jsx';
import { letters, numberName } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function LearnMode({ type, sound }) {
  const isNumber = type === 'numbers';
  const entries = isNumber ? Array.from({ length: 20 }, (_, i) => i + 1) : letters;
  const [selected, setSelected] = useState(0);
  const [direction, setDirection] = useState(1);
  const { say } = useSpeech(sound);
  const prefersReducedMotion = useReducedMotion();

  const current = entries[selected];
  const wordItem = !isNumber ? pictureWords[selected] : null;

  const choose = (index, dir = 1) => {
    setDirection(dir);
    setSelected(index);
    say(isNumber
      ? `${numberName(entries[index])}, ${entries[index]}`
      : `${pictureWords[index][0]} is for ${pictureWords[index][1]}`
    );
  };
  const move = delta => {
    const next = (selected + delta + entries.length) % entries.length;
    choose(next, delta);
  };

  const variants = {
    enter: d => ({ x: d > 0 ? 60 : -60, opacity: 0, scale: 0.85 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: d => ({ x: d > 0 ? -60 : 60, opacity: 0, scale: 0.85 }),
  };

  return (
    <div className="page subpage">
      <PageIntro
        kicker="EXPLORE AT YOUR OWN PACE"
        title={isNumber ? 'Number Garden' : 'Alphabet Garden'}
        text={isNumber ? 'Tap a number to meet it. No rush, just explore!' : 'A to Z is full of wonderful things to discover!'}
        type={isNumber ? 'apple' : 'butterfly'}
      />
      <div className="learn-layout">
        <div className="tile-grid" aria-label={isNumber ? 'Numbers 1 to 20' : 'Letters A to Z'}>
          {entries.map((entry, index) => (
            <button
              key={entry}
              onClick={() => choose(index, index > selected ? 1 : -1)}
              className={`learn-tile tile-${index % 6} ${index === selected ? 'selected' : ''}`}
              aria-pressed={index === selected}
            >
              {entry}
            </button>
          ))}
        </div>

        <section className="learn-detail" aria-live="polite">
          <div className="detail-squiggle">✦ ✧ ✦</div>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              variants={prefersReducedMotion ? undefined : variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
            >
              {isNumber ? (
                <>
                  <div className="big-learning-number">{current}</div>
                  <h2>{numberName(current)}!</h2>
                  <p>Let's count together</p>
                  <div className="count-dots">
                    {Array.from({ length: current }, (_, i) =>
                      current <= 10
                        ? <Illustration key={i} type="apple" size={30} label={`Apple ${i + 1}`} />
                        : <span key={i} className={`dot dot-${i % 5}`} />
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="big-learning-letter">{current}<small>{current.toLowerCase()}</small></div>
                  <Illustration type={wordItem[2]} size={110} />
                  <h2>{wordItem[1]}</h2>
                  <p>{current} is for {wordItem[1].toLowerCase()}!</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="detail-controls">
            <button className="round-control" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft /></button>
            <button
              className="button button-secondary listen-button"
              onClick={() => say(isNumber
                ? `${numberName(current)}, ${current}`
                : `${wordItem[0]} is for ${wordItem[1]}`
              )}
            >
              <Volume2 size={18}/> Listen
            </button>
            <button className="round-control" onClick={() => move(1)} aria-label="Next"><ChevronRight /></button>
          </div>
        </section>
      </div>
    </div>
  );
}
