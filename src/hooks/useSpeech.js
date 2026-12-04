import { useRef } from 'react';

export function useSpeech(sound) {
  const lastRef = useRef({ text: '', time: 0 });
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  const say = (text) => {
    if (!sound || !('speechSynthesis' in window)) return;
    const now = Date.now();
    if (lastRef.current.text === text && now - lastRef.current.time < 700) return;
    lastRef.current = { text, time: now };
    window.speechSynthesis.cancel();
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }, 80);
  };

  const stop = () => {
    clearTimeout(timerRef.current);
    lastRef.current = { text: '', time: 0 };
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  };

  return { say, stop, audioRef };
}
