import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function MakeNumberGame({ kind, title, desc, progress, onReward, sound }) {
  const navigate = useNavigate();
  const { say } = useSpeech(sound);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [question, setQuestion] = useState(null);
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
    const maxTarget = range === 'hard' ? 20 : range === 'medium' ? 12 : 8;
    const target = 3 + Math.floor(Math.random() * (maxTarget - 2));
    const correctPair = { a: 1 + Math.floor(Math.random() * (target - 1)), b: 0, id: '' };
    correctPair.b = target - correctPair.a;
    correctPair.id = `${correctPair.a}+${correctPair.b}`;
    const decoys = [];
    const maxPart = range === 'easy' ? 5 : range === 'medium' ? 8 : 12;
    while (decoys.length < 3) {
      const a = 1 + Math.floor(Math.random() * maxPart);
      const b = 1 + Math.floor(Math.random() * maxPart);
      const pair = { a, b, id: `${a}+${b}` };
      if (a + b !== target && !decoys.some(d => d.id === pair.id)) decoys.push(pair);
    }
    const options = shuffle([correctPair, ...decoys]);
    setQuestion({ target, options });
    setAnswer(correctPair.id);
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
        <Illustration type="ball" size={90}/>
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
            <h2>Can you build {question.target}?</h2>
            <p>Choose two number friends that join to make the target!</p>
            <button className="listen-again" onClick={() => say(`Which two numbers make ${question.target}?`)}><Volume2 size={17}/> Listen</button>
            <div className="target-number"><span>MAKE</span><strong>{question.target}</strong></div>
            <div className="equation-options">
              {question.options.map((pair, i) => (
                <motion.button
                  key={pair.id}
                  className={`equation-choice tile-${i % 6}`}
                  onClick={() => checkAnswer(pair.id)}
                  whileHover={{ scale: 1.06, y: -4 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span className="equation-dots">
                    {Array.from({ length: pair.a }, (_, d) => <i key={`a${d}`}/>)}
                    <b>+</b>
                    {Array.from({ length: pair.b }, (_, d) => <i key={`b${d}`}/>)}
                  </span>
                  <strong>{pair.a} + {pair.b}</strong>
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
