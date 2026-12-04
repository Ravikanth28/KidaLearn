import { useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

// Hooks
import { useProgress } from './hooks/useProgress.js';
import { useSpeech } from './hooks/useSpeech.js';

// Layout components
import { Header }        from './components/Header.jsx';
import { Footer }        from './components/Footer.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';

// Pages
import Home          from './pages/Home.jsx';
import GameDirectory from './pages/GameDirectory.jsx';
import LearnMode     from './pages/LearnMode.jsx';
import Rewards       from './pages/Rewards.jsx';

// Game files
import OrderGame     from './games/OrderGame.jsx';
import MissingGame   from './games/MissingGame.jsx';
import CountGame     from './games/CountGame.jsx';
import CompareGame   from './games/CompareGame.jsx';
import MakeNumberGame from './games/MakeNumberGame.jsx';
import ArithmeticGame from './games/ArithmeticGame.jsx';
import PatternsGame  from './games/PatternsGame.jsx';
import BingoGame     from './games/BingoGame.jsx';
import MatchGame     from './games/MatchGame.jsx';

// Other pages
import Phonics       from './Phonics.jsx';
import IndiaMapGame  from './IndiaMapGame.jsx';

// CSS
import './number-games.css';
import './phonics.css';
import './india-map.css';

function PageWrapper({ children }) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}

function GameRouter({ progress, updateReward, sound }) {
  const GAME_META = {
    'numbers-order':   { kind: 'numbers',        Component: OrderGame,      title: 'Number Line-Up',         desc: 'Put the numbers in the right order!' },
    'alphabet-order':  { kind: 'letters',         Component: OrderGame,      title: 'Letter Line-Up',         desc: 'Help letters find their places!' },
    'missing-numbers': { kind: 'missing-number',  Component: MissingGame,    title: 'Number Detective',       desc: 'Find the missing number!' },
    'missing-letters': { kind: 'missing-letter',  Component: MissingGame,    title: 'Letter Detective',       desc: 'Which letter comes next?' },
    'counting':        { kind: 'count',           Component: CountGame,      title: 'Count the Cuties',       desc: 'Count all the friendly faces!' },
    'quantity-match':  { kind: 'quantity-match',  Component: CountGame,      title: 'Number & Quantity Match',desc: 'Match a number to the matching group!' },
    'more-or-less':    { kind: 'compare',         Component: CompareGame,    title: 'More or Less?',          desc: 'Compare two groups of friendly things!' },
    'make-number':     { kind: 'make-number',     Component: MakeNumberGame, title: 'Make the Number',        desc: 'Find two groups that make the target!' },
    'add-take-away':   { kind: 'arithmetic',      Component: ArithmeticGame, title: 'Add & Take Away',        desc: 'Add or subtract with picture clues!' },
    'number-patterns': { kind: 'patterns',        Component: PatternsGame,   title: 'Number Patterns',        desc: 'Spot the pattern and fill the gap!' },
    'number-bingo':    { kind: 'bingo',           Component: BingoGame,      title: 'Number Bingo',           desc: 'Find the called number on your board!' },
    'picture-match':   { kind: 'match',           Component: MatchGame,      title: 'Letter Picture Match',   desc: 'Match each letter to a picture!' },
  };

  const location = useLocation();
  const gameId = location.pathname.split('/').pop();

  if (gameId === 'india-map') {
    return <IndiaMapGame progress={progress} onReward={updateReward} sound={sound} />;
  }

  const meta = GAME_META[gameId];
  if (!meta) return <Home />;

  const { kind, Component, title, desc } = meta;
  return (
    <Component
      key={gameId}
      kind={kind}
      title={title}
      desc={desc}
      progress={progress}
      onReward={updateReward}
      sound={sound}
    />
  );
}

export default function App() {
  const { progress, updateReward, toggleSound, resetProgress, saveError } = useProgress();
  const { stop } = useSpeech(progress.sound);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggleSound = () => {
    if (progress.sound) stop();
    toggleSound();
  };

  return (
    <div className="app-shell">
      <Header
        stars={progress.stars}
        sound={progress.sound}
        onToggleSound={handleToggleSound}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <ErrorBoundary>
        <PageWrapper>
          <Routes>
            <Route path="/"                   element={<Home />} />
            <Route path="/numbers"            element={<LearnMode type="numbers"  sound={progress.sound} />} />
            <Route path="/alphabets"          element={<LearnMode type="letters"  sound={progress.sound} />} />
            <Route path="/phonics"            element={<Phonics sound={progress.sound} />} />
            <Route path="/games/numbers"      element={<GameDirectory group="numbers" />} />
            <Route path="/games/alphabets"    element={<GameDirectory group="letters" />} />
            <Route path="/games/explore"      element={<GameDirectory group="explore" />} />
            <Route path="/game/*"             element={<GameRouter progress={progress} updateReward={updateReward} sound={progress.sound} />} />
            <Route path="/rewards"            element={<Rewards progress={progress} resetProgress={resetProgress} />} />
            <Route path="*"                   element={<Home />} />
          </Routes>
        </PageWrapper>
      </ErrorBoundary>

      <Footer />

      {saveError && (
        <div className="toast" role="status">{saveError}</div>
      )}
    </div>
  );
}
