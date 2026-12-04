import { motion, AnimatePresence } from 'motion/react';
import { Illustration } from '../illustrations.jsx';

export function CorrectPopup({ show, answer, isMissing }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="correct-popup"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          aria-hidden="true"
        >
          <div className="popup-confetti">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{
                '--x': `${(i * 37) % 100}%`,
                '--d': `${(i % 6) * 0.12}s`,
                '--c': ['#ff7a8a','#ffd45c','#7ed6a5','#7fc4ff','#c39bff'][i % 5],
                '--r': `${i * 47}deg`,
              }} />
            ))}
          </div>
          <motion.div
            className="popup-card"
            initial={{ scale: 0.3, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.1 }}
          >
            <div className="popup-rays" />
            <div className="popup-character">
              <Illustration type="tiger" size={120} />
            </div>
            <div className="popup-title">
              {'Correct!'.split('').map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 40, scale: 0, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.3 + i * 0.07 }}
                >
                  {ch}
                </motion.span>
              ))}
            </div>
            <div className="popup-sub">
              {isMissing && answer !== undefined ? `${answer} fits perfectly!` : 'Great job!'}
            </div>
            <div className="popup-stars">
              {[1.5, 1.65, 1.8].map((d, i) => (
                <motion.b
                  key={i}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 14, delay: d }}
                  style={{ fontSize: i === 1 ? 40 : 30 }}
                >⭐</motion.b>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
