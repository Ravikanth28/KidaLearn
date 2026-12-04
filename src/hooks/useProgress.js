import { useEffect, useState } from 'react';

const KEY = 'kidalearn-progress';

const defaultProgress = () => ({
  stars: 0,
  rounds: 0,
  sound: true,
  games: { numbers: 0, letters: 0, count: 0, match: 0 },
});

export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      stars: Number(saved.stars) || 0,
      rounds: Number(saved.rounds) || 0,
      sound: saved.sound !== false,
      games: { numbers: 0, letters: 0, count: 0, match: 0, ...(saved.games || {}) },
    };
  } catch {
    return defaultProgress();
  }
}

let saveTimer;
function debouncedSave(data) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota */ }
  }, 300);
}

export function useProgress() {
  const [progress, setProgress] = useState(readProgress);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    try { debouncedSave(progress); } catch {
      setSaveError('Progress could not be saved on this device.');
    }
  }, [progress]);

  useEffect(() => {
    if (!saveError) return;
    const t = setTimeout(() => setSaveError(''), 3000);
    return () => clearTimeout(t);
  }, [saveError]);

  const updateReward = kind =>
    setProgress(old => ({
      ...old,
      stars: old.stars + 1,
      rounds: old.rounds + 1,
      games: { ...old.games, [kind]: (old.games[kind] || 0) + 1 },
    }));

  const toggleSound = () =>
    setProgress(old => ({ ...old, sound: !old.sound }));

  const resetProgress = () => {
    if (window.confirm('Grown-up check: clear all stars and learning progress from this device?')) {
      setProgress(old => ({ ...defaultProgress(), sound: old.sound }));
    }
  };

  return { progress, updateReward, toggleSound, resetProgress, saveError };
}
