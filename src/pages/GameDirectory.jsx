import { Link } from 'react-router-dom';
import { Gamepad2, BookOpen } from 'lucide-react';
import { LearningCard } from '../components/LearningCard.jsx';
import { PageIntro } from '../components/PageIntro.jsx';
import { GAME_CARDS } from '../constants.js';
import { Illustration } from '../illustrations.jsx';

const SwitchPills = () => (
  <div className="switch-pills">
    <Link to="/games/numbers">🔢 Number games</Link>
    <Link to="/games/alphabets">🔤 Alphabet games</Link>
    <Link to="/games/explore">🗺️ India Map &amp; Discovery</Link>
  </div>
);

function ExploreDirectory() {
  const mapCard = GAME_CARDS.find(c => c.kind === 'india-map');
  return (
    <div className="page subpage">
      <PageIntro kicker="DISCOVER BHARAT" title="India Map & Geography" text="Drag, drop, and place all 28 states & 8 Union Territories to unlock their capitals!" type="tiger" />
      <div className="learning-grid game-card-grid">
        {mapCard && <LearningCard {...mapCard} index={0} />}
      </div>
      <SwitchPills />
    </div>
  );
}

function NumberDirectory() {
  const numberKinds = ['numbers','missing-number','count','quantity-match','compare','make-number','arithmetic','patterns','bingo'];
  const cards = GAME_CARDS.filter(c => numberKinds.includes(c.kind));
  const warmups = cards.filter(c => ['numbers','missing-number','count'].includes(c.kind));
  const adventures = cards.filter(c => !['numbers','missing-number','count'].includes(c.kind));

  return (
    <div className="page subpage number-adventures">
      <section className="number-park-hero">
        <div className="park-copy">
          <span className="eyebrow">WELCOME TO YOUR NUMBER PLAYGROUND</span>
          <h1>Number<br/><span>Adventure Park!</span></h1>
          <p>Count, compare, build and discover. Every game is a new way to play with numbers!</p>
          <Link className="button button-primary" to="/game/quantity-match"><Gamepad2 size={20}/> Start an adventure <span>→</span></Link>
          <div className="park-perks"><span>✦ No timers</span><span>✦ Just for fun</span><span>✦ Stars to earn</span></div>
        </div>
        <div className="park-art">
          <div className="park-sun"/>
          <span className="park-number n-one">1</span>
          <span className="park-number n-two">2</span>
          <span className="park-number n-three">3</span>
          <div className="park-buddy"><Illustration type="tiger" size={190}/></div>
          <Illustration className="park-apple" type="apple" size={66}/>
          <span className="park-cloud">Let's play! ✨</span>
        </div>
      </section>

      <div className="number-track" aria-label="Number skills to explore">
        <span>🔢 Count</span><i>→</i><span>👀 Compare</span><i>→</i><span>🧩 Make</span><i>→</i><span>🎉 Celebrate!</span>
      </div>

      <div className="section-heading park-heading">
        <div><span className="eyebrow">READY, SET, PLAY!</span><h2>Start with a little warm-up</h2><p>Meet the games that make numbers feel easy.</p></div>
        <span className="heading-doodle">✿</span>
      </div>
      <section className="learning-grid game-card-grid">
        {warmups.map((card, i) => <LearningCard key={card.kind} {...card} index={i} />)}
      </section>

      <div className="section-heading park-heading">
        <div><span className="eyebrow">YOUR NEXT BIG DISCOVERY</span><h2>More number adventures!</h2><p>Try a new way to think, notice and play with numbers.</p></div>
        <span className="heading-doodle">✦</span>
      </div>
      <section className="learning-grid game-card-grid">
        {adventures.map((card, i) => <LearningCard key={card.kind} {...card} index={i} />)}
      </section>

      <div className="number-encouragement">
        <Illustration type="tiger" size={68}/>
        <div>
          <strong>Every try makes your brain grow!</strong>
          <p>Take your time, explore the pictures and ask your grown-up to play along.</p>
        </div>
        <Link className="button button-secondary" to="/numbers">Visit Number Garden <BookOpen size={17}/></Link>
      </div>

      <SwitchPills />
    </div>
  );
}

function AlphabetDirectory() {
  const cards = GAME_CARDS.filter(c => ['letters','missing-letter','match'].includes(c.kind));
  return (
    <div className="page subpage">
      <PageIntro kicker="YOUR NEXT ADVENTURE" title="Alphabet Games" text="Pick a game, give it a go, and earn a shiny star!" type="butterfly" />
      <div className="learning-grid game-card-grid">
        {cards.map((card, i) => <LearningCard key={card.kind} {...card} index={i} />)}
      </div>
      <SwitchPills />
    </div>
  );
}

export default function GameDirectory({ group }) {
  if (group === 'explore') return <ExploreDirectory />;
  if (group === 'numbers') return <NumberDirectory />;
  return <AlphabetDirectory />;
}
