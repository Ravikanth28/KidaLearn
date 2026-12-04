import { Illustration } from '../illustrations.jsx';

export function PageIntro({ kicker, title, text, type = 'tiger' }) {
  return (
    <div className="page-intro">
      <div>
        <span className="eyebrow">{kicker}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className="intro-buddy">
        <Illustration type={type} size={132} />
      </div>
    </div>
  );
}
