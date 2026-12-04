import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, pluralize } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';
import { COMPARE_OBJECTS } from './shared.js';

export default function CompareGame({ kind, title, desc, progress, onReward, sound }) {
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
    const object = COMPARE_OBJECTS[Math.floor(Math.random() * COMPARE_OBJECTS.length)];
    const task = ['more','fewer','same'][Math.floor(Math.random() * 3)];
    const maxQ = range === 'hard' ? 15 : range === 'medium' ? 10 : 6;
    const left = task === 'more' ? 2 + Math.floor(Math.random() * (maxQ - 1))
      : task === 'fewer' ? 1 + Math.floor(Math.random() * (maxQ - 1))
      : 1 + Math.floor(Math.random() * maxQ);
    const right = task === 'same' ? left
      : task === 'more' ? 1 + Math.floor(Math.random() * (left - 1))
      : left + 1 + Math.floor(Math.random() * (maxQ - left));
    setQuestion({ object, left, right, task });
    setAnswer(task === 'same' ? 'same' : task === 'more' ? (left > right ? 'left' : 'right') : (left < right ? 'left' : 'right'));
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
        <Illustration type="turtle" size={90}/>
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
            <h2>{question.task === 'more' ? 'Which group has more?' : question.task === 'fewer' ? 'Which group has fewer?' : 'Which groups have the same?'}</h2>
            <p>Tap the right group!</p>
            <button className="listen-again" onClick={() => say(`Which group has ${question.task === 'fewer' ? 'fewer' : question.task === 'same' ? 'the same number of' : 'more'} ${pluralize(question.object)}?`)}><Volume2 size={17}/> Listen</button>

            <div className="compare-groups">
              {[['left', question.left], ['right', question.right]].map(([side, total], idx) => (
                <motion.button
                  key={side}
                  type="button"
                  onClick={() => checkAnswer(question.task === 'same' ? 'same' : side)}
                  className={`compare-plate plate-${idx}`}
                  aria-label={`Group ${side === 'left' ? 'A' : 'B'}, ${total} ${pluralize(question.object)}`}
                  whileHover={{ y: -4, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <span className="plate-label">{side === 'left' ? 'A' : 'B'}</span>
                  <span className="plate-items">
                    {Array.from({ length: total }, (_, item) => <Illustration key={item} type={question.object} size={48}/>)}
                  </span>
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
