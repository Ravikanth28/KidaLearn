import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, pluralize, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';
import { OBJECTS } from './shared.js';

export default function CountGame({ kind, title, desc, progress, onReward, sound }) {
  const navigate = useNavigate();
  const isQuantity = kind === 'quantity-match';
  const { say } = useSpeech(sound);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [question, setQuestion] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [answer, setAnswer] = useState(null);
  const [counted, setCounted] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [range, setRange] = useState('easy');
  const [floats, setFloats] = useState([]);
  const successRef = useRef(false);
  const feedbackTimer = useRef(null);
  const nextFId = useRef(0);

  const nextGamePool = GAME_CARDS.filter(c => ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback(() => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setFeedback(''); setCelebrate(false); setCounted([]); setFloats([]);
    const object = OBJECTS[Math.floor(Math.random() * OBJECTS.length)];
    const maxQ = range === 'hard' ? 15 : range === 'medium' ? 12 : 10;
    const quantity = 1 + Math.floor(Math.random() * maxQ);
    setQuestion({ object, quantity });
    setAnswer(quantity);
    setTiles(shuffle([quantity, ...shuffle(Array.from({ length: maxQ }, (_, i) => i + 1).filter(v => v !== quantity)).slice(0, 3)]));
  }, [range]);

  useEffect(() => { createRound(); }, [kind, range]);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const handleCountTap = i => {
    if (counted.includes(i)) return;
    setCounted(old => [...old, i]);
    const id = nextFId.current++;
    setFloats(old => [...old, { id, x: (Math.random() - 0.5) * 60 }]);
    setTimeout(() => setFloats(old => old.filter(f => f.id !== id)), 1000);
  };

  const award = () => {
    if (successRef.current) return;
    successRef.current = true;
    setFeedback(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setCelebrate(true);
    setCorrect(v => v + 1);
    onReward('count');
  };

  const checkAnswer = value => {
    if (feedback) return;
    if (String(value) === String(answer)) { award(); }
    else {
      clearTimeout(feedbackTimer.current);
      setFeedback('Almost! Try one more time!');
      feedbackTimer.current = setTimeout(() => setFeedback(''), 1100);
    }
  };

  const nextRound = () => { setRound(v => v + 1); createRound(); };

  return (
    <div className="page subpage game-page">
      <div className="game-back-row">
        <button className="text-back" onClick={() => navigate('/games/numbers')}><ChevronLeft size={18}/> All number games</button>
        <div className="game-progress-chip"><span>★</span> {progress.stars} stars</div>
      </div>
      <div className="game-heading">
        <div><span className="eyebrow">GAME {round} · LET'S DO THIS!</span><h1>{title}</h1><p>{desc}</p></div>
        <Illustration type="strawberry" size={90}/>
      </div>
      <section className="game-board">
        <div className="game-settings">
          <label>Level <select value={range} onChange={e => setRange(e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <button className="reset-link" onClick={createRound}><RotateCcw size={16}/> Start over</button>
        </div>
        <div className="round-progress">
          <span>Round {round}</span>
          <div><i style={{ width: `${Math.min(100, correct * 10)}%` }}/></div>
          <span>{correct} stars earned</span>
        </div>

        {question && (
          <div className="prompt-wrap">
            <h2>{isQuantity ? 'Find the number for this group!' : `How many ${pluralize(question.object)} can you see?`}</h2>
            <p>Tap each one as you count, then choose your answer!</p>
            <button className="listen-again" onClick={() => say(`How many ${pluralize(question.object)} can you see?`)}><Volume2 size={17}/> Listen</button>

            <div className="counting-pictures" style={{ position: 'relative' }}>
              {Array.from({ length: question.quantity }, (_, i) => (
                <motion.button
                  key={i}
                  className={`counting-picture ${counted.includes(i) ? 'counted' : ''}`}
                  onClick={() => handleCountTap(i)}
                  aria-label={`Count ${question.object} ${i + 1}`}
                  whileTap={!counted.includes(i) ? { scale: 1.3 } : {}}
                  animate={counted.includes(i) ? { scale: [1.25, 1], transition: { type: 'spring', stiffness: 400, damping: 14 } } : {}}
                >
                  <Illustration type={question.object} size={62}/>
                </motion.button>
              ))}

              <AnimatePresence>
                {floats.map(({ id, x }) => (
                  <motion.span
                    key={id}
                    style={{ position: 'absolute', top: '50%', left: '50%', pointerEvents: 'none', fontSize: 20, fontWeight: 900, color: '#52a477', zIndex: 10 }}
                    initial={{ opacity: 1, y: 0, x }}
                    animate={{ opacity: 0, y: -50, x: x * 1.5 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  >
                    +1 ⭐
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            <div className="answer-tiles choice-tiles">
              {tiles.map((value, i) => (
                <motion.button key={value} onClick={() => checkAnswer(value)} className={`answer-tile tile-${i % 6}`} whileHover={{ scale: 1.12, rotate: i % 2 === 0 ? 4 : -4 }} whileTap={{ scale: 0.9 }}>
                  {value}
                </motion.button>
              ))}
            </div>
          </div>
        )}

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
