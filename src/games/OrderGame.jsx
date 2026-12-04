import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, letters, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function OrderGame({ kind, title, desc, progress, onReward, sound }) {
  const navigate = useNavigate();
  const isLetter = kind === 'letters';
  const { say } = useSpeech(sound);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [slots, setSlots] = useState([]);
  const [tiles, setTiles] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [wrongOrder, setWrongOrder] = useState(false);
  const [range, setRange] = useState('easy');
  const [letterCase, setLetterCase] = useState('upper');
  const [customStart, setCustomStart] = useState('1');
  const [customEnd, setCustomEnd] = useState('5');
  const [customRange, setCustomRange] = useState({ start: 1, end: 5 });
  const successRef = useRef(false);
  const feedbackTimer = useRef(null);

  const nextGamePool = GAME_CARDS.filter(c => !isLetter
    ? ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'].includes(c.kind)
    : ['letters','missing-letter','match'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback((cr = customRange) => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setSelected(null); setFeedback(''); setCelebrate(false); setWrongOrder(false);
    const size = isLetter
      ? (range === 'easy' ? 5 : range === 'medium' ? 8 : 10)
      : range === 'custom' ? cr.end - cr.start + 1 : (range === 'easy' ? 5 : range === 'medium' ? 10 : 20);
    const offset = isLetter ? Math.floor(Math.random() * (27 - size)) : 0;
    const values = Array.from({ length: size }, (_, i) =>
      isLetter ? (letterCase === 'lower' ? letters[offset + i].toLowerCase() : letters[offset + i])
               : range === 'custom' ? cr.start + i : i + 1
    );
    setAnswer(values);
    setSlots(Array(size).fill(null));
    setTiles(shuffle(values));
  }, [isLetter, range, letterCase, customRange]);

  useEffect(() => { createRound(); }, [kind, range, letterCase]);

  const award = () => {
    if (successRef.current) return;
    successRef.current = true;
    setFeedback(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setCelebrate(true);
    setCorrect(v => v + 1);
    onReward(isLetter ? 'letters' : 'numbers');
  };

  const placeTile = (value, slot) => {
    if (feedback) return;
    const copy = [...slots];
    const old = copy.indexOf(value);
    if (old >= 0) copy[old] = null;
    copy[slot] = value;
    setSlots(copy);
    if (copy.every((item, i) => item === answer[i])) { award(); return; }
    if (copy.every(item => item !== null)) {
      clearTimeout(feedbackTimer.current);
      setWrongOrder(true);
      setFeedback(isLetter ? 'Almost! Try switching a couple of tiles!' : 'Oops! Let\'s try a new order!');
      feedbackTimer.current = setTimeout(() => { setFeedback(''); setWrongOrder(false); }, 1000);
    }
  };

  const customStartNum = Number(customStart);
  const customEndNum = Number(customEnd);
  const customRangeValid = customStart.trim() !== '' && customEnd.trim() !== ''
    && Number.isInteger(customStartNum) && Number.isInteger(customEndNum)
    && customStartNum >= 0 && customEndNum <= 100
    && customEndNum > customStartNum && customEndNum - customStartNum < 10;

  const applyCustomRange = () => {
    if (!customRangeValid) return;
    const nr = { start: customStartNum, end: customEndNum };
    setCustomRange(nr);
    createRound(nr);
  };

  const dragDrop = (e, slot) => { e.preventDefault(); const v = e.dataTransfer.getData('text/plain'); const m = tiles.find(t => String(t) === v); if (m !== undefined) placeTile(m, slot); };

  const nextRound = () => { setRound(v => v + 1); createRound(); };

  return (
    <div className={`page subpage game-page ${wrongOrder ? 'order-wrong' : ''}`}>
      <div className="game-back-row">
        <button className="text-back" onClick={() => navigate(isLetter ? '/games/alphabets' : '/games/numbers')}><ChevronLeft size={18}/> All {isLetter ? 'alphabet' : 'number'} games</button>
        <div className="game-progress-chip"><span>★</span> {progress.stars} stars</div>
      </div>
      <div className="game-heading">
        <div><span className="eyebrow">GAME {round} · LET'S DO THIS!</span><h1>{title}</h1><p>{desc}</p></div>
        <Illustration type={isLetter ? 'butterfly' : 'tiger'} size={90}/>
      </div>
      <section className="game-board">
        <div className="game-settings">
          <label>Level <select value={range} onChange={e => setRange(e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>{!isLetter && <option value="custom">Custom range</option>}</select></label>
          {!isLetter && range === 'custom' && (
            <div className="custom-number-range">
              <label>From <input type="number" min="0" max="100" value={customStart} onChange={e => setCustomStart(e.target.value)} aria-label="Starting number"/></label>
              <label>To <input type="number" min="0" max="100" value={customEnd} onChange={e => setCustomEnd(e.target.value)} aria-label="Ending number"/></label>
              <button className="button button-primary custom-range-apply" type="button" onClick={applyCustomRange} disabled={!customRangeValid}>Make my number line</button>
              <span className={`custom-range-hint ${customRangeValid ? '' : 'invalid'}`} role="status">{customRangeValid ? 'Choose 2–10 numbers, from 0 to 100.' : 'Pick whole numbers: end after start, with up to 10 numbers.'}</span>
            </div>
          )}
          {isLetter && <label>Letters <select value={letterCase} onChange={e => setLetterCase(e.target.value)}><option value="upper">Uppercase</option><option value="lower">Lowercase</option></select></label>}
          <button className="reset-link" onClick={() => createRound()}><RotateCcw size={16}/> Start over</button>
        </div>

        <div className="round-progress">
          <span>Round {round}</span>
          <div><i style={{ width: `${Math.min(100, correct * 10)}%` }}/></div>
          <span>{correct} stars earned</span>
        </div>

        <div className="prompt-wrap">
          <h2>{isLetter ? 'Put the letters in order!' : 'Put the numbers in order!'}</h2>
          <p>Tap a tile, then tap its spot — or drag it there!</p>
          <button className="listen-again" onClick={() => say(isLetter ? 'Put the letters in order!' : 'Put the numbers in order!')}><Volume2 size={17}/> Listen</button>

          <div className="sequence-slots">
            {slots.map((value, i) => (
              <button
                key={i}
                disabled={Boolean(feedback)}
                onClick={() => {
                  if (feedback) return;
                  if (selected !== null) { placeTile(selected, i); setSelected(null); }
                  else if (value !== null) setSlots(old => old.map((item, idx) => idx === i ? null : item));
                }}
                onDragOver={e => e.preventDefault()}
                onDrop={e => dragDrop(e, i)}
                className={`sequence-slot ${value !== null ? 'filled' : ''}`}
                aria-label={`Position ${i + 1}${value === null ? ', empty' : `, ${value}`}`}
              >
                {value ?? <span>{i + 1}</span>}
              </button>
            ))}
          </div>

          <div className="answer-tiles">
            {tiles.filter(t => !slots.includes(t)).map((value, i) => (
              <motion.button
                key={value}
                disabled={Boolean(feedback)}
                draggable={!feedback}
                onDragStart={e => e.dataTransfer.setData('text/plain', String(value))}
                onClick={() => {
                  if (feedback) return;
                  if (selected === null) { setSelected(value); }
                  else { const empty = slots.indexOf(null); if (empty >= 0) placeTile(selected, empty); setSelected(null); }
                }}
                className={`answer-tile tile-${i % 6} ${selected === value ? 'picked' : ''}`}
                aria-label={`Choose ${value}`}
                whileHover={{ scale: 1.12, rotate: selected === value ? 0 : (i % 2 === 0 ? 4 : -4) }}
                whileTap={{ scale: 0.92 }}
                animate={selected === value ? { scale: 1.15, y: -6 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              >
                {value}
              </motion.button>
            ))}
          </div>

          {selected !== null && <p className="tiny-hint">Now tap an empty spot for {selected}!</p>}
        </div>

        <CorrectPopup show={celebrate} isMissing={false} />
        <div className={`feedback ${feedback ? (celebrate ? 'positive' : 'gentle') : ''}`} aria-live="polite">
          {feedback && <><span>{celebrate ? '✨' : '💛'}</span>{feedback}{celebrate && <span> ✨</span>}</>}
        </div>
        {celebrate && (
          <div className="game-actions">
            <button className="button button-primary" onClick={nextRound}>Next round →</button>
            <Link className="button button-secondary" to={nextGame.path}>Next game</Link>
            <Link className="button button-secondary" to="/rewards">See my stars</Link>
          </div>
        )}
      </section>
      <div className="game-footnote">No hurry! Take your time and have fun. 🎉</div>
    </div>
  );
}
