import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function PatternsGame({ kind, title, desc, progress, onReward, sound }) {
  const navigate = useNavigate();
  const { say } = useSpeech(sound);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [question, setQuestion] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [answer, setAnswer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [range, setRange] = useState('easy');
  const successRef = useRef(false);
  const feedbackTimer = useRef(null);

  const nextGamePool = GAME_CARDS.filter(c => ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback(() => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setFeedback(''); setCelebrate(false);
    const stepOptions = range === 'easy' ? [1, 2] : range === 'medium' ? [2, 5] : [5, 10];
    const step = stepOptions[Math.floor(Math.random() * stepOptions.length)];
    const max = range === 'hard' ? 100 : range === 'medium' ? 50 : 20;
    const base = 1 + Math.floor(Math.random() * Math.max(1, max - step * 4));
    const values = Array.from({ length: 5 }, (_, i) => base + step * i);
    const target = values[4];
    values[4] = null;
    setQuestion({ values, step });
    setAnswer(target);
    setTiles(shuffle([target, ...shuffle(Array.from({ length: max }, (_, i) => i + 1).filter(v => v !== target)).slice(0, 3)]));
  }, [range]);

  useEffect(() => { createRound(); }, [kind, range]);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const award = () => {
    if (successRef.current) return;
    successRef.current = true;
    setFeedback(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setCelebrate(true);
    setCorrect(v => v + 1);
    onReward('numbers');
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
        <Illustration type="butterfly" size={90}/>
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
            <h2>What number comes next in the pattern?</h2>
            <p>Look at how the numbers are hopping along!</p>
            <button className="listen-again" onClick={() => say(`Find the missing number: ${question.values.map(v => v ?? 'blank').join(', ')}`)}><Volume2 size={17}/> Listen</button>
            <div className="number-pattern">
              {question.values.map((value, i) =>
                value === null
                  ? <motion.span
                      className="pattern-missing"
                      key={i}
                      animate={{ scale: [1, 1.1, 1], color: ['#e4a93d', '#ff8800', '#e4a93d'] }}
                      transition={{ repeat: Infinity, duration: 1.3 }}
                    >?</motion.span>
                  : <span className={`pattern-number tile-${i % 6}`} key={i}>{value}</span>
              )}
            </div>
            <span className="hop-hint">Each hop adds {question.step} ✨</span>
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
