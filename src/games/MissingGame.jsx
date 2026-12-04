import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, letters, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function MissingGame({ kind, title, desc, progress, onReward, sound }) {
  const navigate = useNavigate();
  const isLetter = kind === 'missing-letter';
  const { say } = useSpeech(sound);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [question, setQuestion] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [answer, setAnswer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [range, setRange] = useState('easy');
  const [mode, setMode] = useState('missing');
  const [letterCase, setLetterCase] = useState('upper');
  const successRef = useRef(false);
  const feedbackTimer = useRef(null);

  const nextGamePool = GAME_CARDS.filter(c => !isLetter
    ? ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'].includes(c.kind)
    : ['letters','missing-letter','match'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback(() => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setFeedback(''); setCelebrate(false);
    const alpha = isLetter;
    const max = alpha
      ? (range === 'easy' ? 10 : range === 'medium' ? 18 : 26)
      : (range === 'easy' ? 5 : range === 'medium' ? 10 : 20);
    let values, target;
    if (mode === 'before') {
      const firstShown = alpha ? 1 + Math.floor(Math.random() * (max - 3)) : 2 + Math.floor(Math.random() * (max - 3));
      target = alpha ? (letterCase === 'lower' ? letters[firstShown - 1].toLowerCase() : letters[firstShown - 1]) : firstShown - 1;
      values = [null, ...Array.from({ length: 3 }, (_, i) => alpha ? (letterCase === 'lower' ? letters[firstShown + i].toLowerCase() : letters[firstShown + i]) : firstShown + i)];
    } else {
      const start = alpha ? Math.floor(Math.random() * (max - 3)) : 1 + Math.floor(Math.random() * (max - 3));
      values = Array.from({ length: 4 }, (_, i) => alpha ? (letterCase === 'lower' ? letters[start + i].toLowerCase() : letters[start + i]) : start + i);
      const hole = mode === 'next' ? 3 : Math.floor(Math.random() * 4);
      target = values[hole];
      values[hole] = null;
    }
    setQuestion({ values, target, mode });
    const targetIndex = alpha ? letters.indexOf(String(target).toUpperCase()) : Number(target);
    const distractors = alpha
      ? letters.filter((_, idx) => idx !== targetIndex).sort((a, b) => Math.abs(letters.indexOf(a) - targetIndex) - Math.abs(letters.indexOf(b) - targetIndex)).slice(0, 3).map(v => letterCase === 'lower' ? v.toLowerCase() : v)
      : shuffle(Array.from({ length: max }, (_, idx) => idx + 1).filter(v => v !== Number(target))).slice(0, 3);
    setTiles(shuffle([target, ...distractors]));
    setAnswer(target);
  }, [isLetter, range, mode, letterCase]);

  useEffect(() => { createRound(); }, [kind, range, mode, letterCase]);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const award = () => {
    if (successRef.current) return;
    successRef.current = true;
    setFeedback(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setCelebrate(true);
    setCorrect(v => v + 1);
    onReward(isLetter ? 'letters' : 'numbers');
  };

  const checkAnswer = value => {
    if (feedback) return;
    if (String(value) === String(answer)) { award(); }
    else {
      clearTimeout(feedbackTimer.current);
      setFeedback('Almost! Try one more time!');
      say('Almost, try again!');
      feedbackTimer.current = setTimeout(() => setFeedback(''), 1100);
    }
  };

  const nextRound = () => { setRound(v => v + 1); createRound(); };

  return (
    <div className="page subpage game-page">
      <div className="game-back-row">
        <button className="text-back" onClick={() => navigate(isLetter ? '/games/alphabets' : '/games/numbers')}><ChevronLeft size={18}/> All {isLetter ? 'alphabet' : 'number'} games</button>
        <div className="game-progress-chip"><span>★</span> {progress.stars} stars</div>
      </div>
      <div className="game-heading">
        <div><span className="eyebrow">GAME {round} · LET'S DO THIS!</span><h1>{title}</h1><p>{desc}</p></div>
        <Illustration type={isLetter ? 'butterfly' : 'apple'} size={90}/>
      </div>
      <section className="game-board">
        <div className="game-settings">
          <label>Level <select value={range} onChange={e => setRange(e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <div className="mode-pills" role="tablist" aria-label="Game mode">
            {[['missing','🔍','Find the missing'],['next','➡️','Next'],['before','⬅️','Previous']].map(([key, icon, label]) => (
              <button key={key} type="button" role="tab" aria-selected={mode === key} className={`mode-pill ${mode === key ? 'active' : ''}`} onClick={() => setMode(key)}><span>{icon}</span>{label}</button>
            ))}
          </div>
          {isLetter && <label>Letters <select value={letterCase} onChange={e => setLetterCase(e.target.value)}><option value="upper">Uppercase</option><option value="lower">Lowercase</option></select></label>}
          <button className="reset-link" onClick={createRound}><RotateCcw size={16}/> Start over</button>
        </div>

        <div className="round-progress">
          <span>Round {round}</span>
          <div><i style={{ width: `${Math.min(100, correct * 10)}%` }}/></div>
          <span>{correct} stars earned</span>
        </div>

        {question && (
          <div className="prompt-wrap">
            <h2>{mode === 'next' ? 'What comes next?' : mode === 'before' ? 'What comes before?' : isLetter ? 'Which letter is missing?' : 'Which number is missing?'}</h2>
            <p>Choose the tile that completes the pattern!</p>
            <button className="listen-again" onClick={() => say(`${mode === 'before' ? 'What comes before' : mode === 'next' ? 'What comes next' : 'What is missing'}? ${question.values.map(v => v ?? 'blank').join(', ')}`)}><Volume2 size={17}/> Listen</button>

            <div className="sequence-slots missing-sequence">
              {question.values.map((value, i) =>
                value === null ? (
                  <motion.button
                    key={i}
                    className="sequence-slot missing-slot"
                    aria-label="Drop the missing answer here"
                    animate={{ scale: [1, 1.06, 1], borderColor: ['#f6c65e', '#ffaa00', '#f6c65e'] }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); checkAnswer(e.dataTransfer.getData('text/plain')); }}
                  >
                    {celebrate ? <span className="slot-landed">{answer}</span> : <span style={{ fontSize: 28, color: '#e4a93d', fontWeight: 900 }}>?</span>}
                  </motion.button>
                ) : (
                  <div key={i} className="sequence-slot filled">{value}</div>
                )
              )}
            </div>

            <div className="answer-tiles choice-tiles">
              {tiles.map((value, i) => (
                <motion.button
                  key={value}
                  data-value={value}
                  draggable
                  onDragStart={e => e.dataTransfer.setData('text/plain', String(value))}
                  onClick={() => checkAnswer(value)}
                  className={`answer-tile tile-${i % 6}`}
                  whileHover={{ scale: 1.14, rotate: i % 2 === 0 ? 4 : -4 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {value}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <CorrectPopup show={celebrate} answer={answer} isMissing />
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
