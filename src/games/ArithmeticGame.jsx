import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';
import { ARITHMETIC_OBJECTS } from './shared.js';

export default function ArithmeticGame({ kind, title, desc, progress, onReward, sound }) {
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
  const [operation, setOperation] = useState('add');
  const successRef = useRef(false);
  const feedbackTimer = useRef(null);

  const nextGamePool = GAME_CARDS.filter(c => ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback(() => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setFeedback(''); setCelebrate(false);
    const max = range === 'hard' ? 20 : range === 'medium' ? 10 : 5;
    const a = 1 + Math.floor(Math.random() * max);
    const b = 1 + Math.floor(Math.random() * max);
    const subtract = operation === 'subtract';
    const left = subtract ? Math.max(a, b) : a;
    const right = subtract ? Math.min(a, b) : b;
    const result = subtract ? left - right : left + right;
    const object = ARITHMETIC_OBJECTS[Math.floor(Math.random() * ARITHMETIC_OBJECTS.length)];
    setQuestion({ a: left, b: right, result, op: subtract ? '-' : '+', object });
    setAnswer(result);
    const largest = subtract ? max : max * 2;
    setTiles(shuffle([result, ...shuffle(Array.from({ length: largest + 1 }, (_, i) => i).filter(v => v !== result)).slice(0, 3)]));
  }, [range, operation]);

  useEffect(() => { createRound(); }, [kind, range, operation]);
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
        <Illustration type="strawberry" size={90}/>
      </div>
      <section className="game-board">
        <div className="game-settings">
          <label>Level <select value={range} onChange={e => setRange(e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <label>Operation <select value={operation} onChange={e => setOperation(e.target.value)}><option value="add">Add</option><option value="subtract">Take away</option></select></label>
          <button className="reset-link" onClick={createRound}><RotateCcw size={16}/> Start over</button>
        </div>
        <div className="round-progress">
          <span>Round {round}</span>
          <div><i style={{ width: `${Math.min(100, correct * 10)}%` }}/></div>
          <span>{correct} stars earned</span>
        </div>

        {question && (
          <div className="prompt-wrap">
            <h2>Let's do some math magic!</h2>
            <p>Count the pictures and solve the number sentence.</p>
            <button className="listen-again" onClick={() => say(`${question.a} ${question.op === '+' ? 'plus' : 'take away'} ${question.b} equals what?`)}><Volume2 size={17}/> Listen</button>
            <div className="math-picture-groups">
              <div className="math-object-row">
                {Array.from({ length: question.a }, (_, i) => (
                  <span key={i} className={`math-piece ${question.op === '-' && i >= question.result ? 'removed-piece' : ''}`}>
                    <Illustration type={question.object} size={47}/>
                    {question.op === '-' && i >= question.result && <i aria-hidden="true"/>}
                  </span>
                ))}
              </div>
              {question.op === '+' && <>
                <span className="math-symbol">+</span>
                <div className="math-object-row">
                  {Array.from({ length: question.b }, (_, i) => <span key={i} className="math-piece"><Illustration type={question.object} size={47}/></span>)}
                </div>
              </>}
              <span className="math-symbol">= ?</span>
            </div>
            <div className="math-equation">{question.a} {question.op === '+' ? '+' : '−'} {question.b} = <strong>?</strong></div>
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
