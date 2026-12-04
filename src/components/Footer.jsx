import { Link } from 'react-router-dom';
import { Illustration } from '../illustrations.jsx';

export function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="footer-brand">
        <Illustration type="tiger" size={36} /> KidaLearn
      </Link>
      <span>Little steps, big discoveries <span>✦</span></span>
      <span>Made with <span>♥</span> for curious kids</span>
    </footer>
  );
}
