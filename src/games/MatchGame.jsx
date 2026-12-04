import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, Volume2, RotateCcw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Illustration, pictureWords } from '../illustrations.jsx';
import { CorrectPopup } from '../components/CorrectPopup.jsx';
import { GAME_CARDS, GREETINGS, shuffle } from '../constants.js';
import { useSpeech } from '../hooks/useSpeech.js';

export default function MatchGame({ kind, title, desc, progress, onReward, sound }) {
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

  const nextGamePool = GAME_CARDS.filter(c => ['letters','missing-letter','match'].includes(c.kind));
  const nextGame = nextGamePool[(nextGamePool.findIndex(c => c.kind === kind) + 1) % nextGamePool.length];

  const createRound = useCallback(() => {
    clearTimeout(feedbackTimer.current);
    successRef.current = false;
    setFeedback(''); setCelebrate(false);
    const letterLimit = range === 'easy' ? 7 : range === 'medium' ? 14 : pictureWords.length;
    const available = pictureWords.slice(0, letterLimit);
    const candidates = shuffle(available).slice(0, 4);
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    setQuestion({ target, options: shuffle([target, ...available.filter(w => w[0] !== target[0]).slice(0, 3)]) });
    setAnswer(target[0]);
  }, [range]);

  useEffect(() => { createRound(); }, [kind, range]);
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const award = () => {
    if (successRef.current) return;
    successRef.current = true;
    setFeedback(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setCelebrate(true);
    setCorrect(v => v + 1);
    onReward('match');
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
        <button className="text-back" onClick={() => navigate('/games/alphabets')}><ChevronLeft size={18}/> All alphabet games</button>
        <div className="game-progress-chip"><span>★</span> {progress.stars} stars</div>
      </div>
      <div className="game-heading">
        <div><span className="eyebrow">GAME {round} · LET'S DO THIS!</span><h1>{title}</h1><p>{desc}</p></div>
        <Illustration type="elephant" size={90}/>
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
            <h2>Which picture starts with "{question.target[0]}"?</h2>
            <p>Listen and find the {question.target[1].toLowerCase()}!</p>
            <button className="listen-again" onClick={() => say(`${question.target[0]} is for ${question.target[1]}. Which picture starts with ${question.target[0]}?`)}><Volume2 size={17}/> Listen</button>
            <div className="match-options">
              {question.options.map(([letter, word, image], i) => (
                <motion.button
                  key={letter}
                  onClick={() => checkAnswer(letter)}
                  className={`match-option option-${i}`}
                  whileHover={{ scale: 1.06, y: -4, borderColor: '#facd67' }}
                  whileTap={{ scale: 0.94 }}
                >
                  <Illustration type={image} size={82}/>
                  <strong>{word}</strong>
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
