import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Illustration } from '../illustrations.jsx';

export function LearningCard({ title, desc, path, icon, color, tag, index = 0 }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      className={`learning-card ${color}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={prefersReducedMotion ? { duration: 0 } : {
        type: 'spring',
        stiffness: 280,
        damping: 22,
        delay: index * 0.08,
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: index % 2 === 0 ? 2 : -2, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
    >
      <Link to={path} aria-label={`${title}: ${desc}`}>
        <span className="card-tag">{tag || "LET'S PLAY"}</span>
        <div className="card-illustration">
          <Illustration type={icon} size={96} />
        </div>
        <div className="card-copy">
          <h3>{title}</h3>
          <p>{desc}</p>
          <span className="card-arrow" aria-hidden="true">↗</span>
        </div>
      </Link>
    </motion.div>
  );
}
