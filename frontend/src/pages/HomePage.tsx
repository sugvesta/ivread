import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import ProgressBar from '../components/ui/ProgressBar';
import { speakHebrew } from '../utils/audio';

const MODULES = [
  { path: '/alphabet',  emoji: '🔤', label: 'Alphabet',        sub: '22 lettres hébraïques',         color: '#3B82F6' },
  { path: '/nikud',     emoji: '✍️', label: 'Voyelles',        sub: '8 signes vocaliques (Nikoud)',   color: '#10B981' },
  { path: '/syllables', emoji: '🧩', label: 'Syllabes',        sub: 'Lettre + voyelle',               color: '#F59E0B' },
  { path: '/reading',   emoji: '📖', label: 'Lecture',         sub: 'Mots et phrases',                color: '#8B5CF6' },
  { path: '/games',     emoji: '🎮', label: 'Jeux',            sub: '7 mini-jeux interactifs',        color: '#EF4444' },
];

function pointsToNextLevel(level: number, points: number) {
  const thresholds = [0, 50, 120, 220, 350, 520, 730, 990];
  const next = thresholds[Math.min(level, thresholds.length - 1)];
  const curr = thresholds[Math.min(level - 1, thresholds.length - 1)];
  const progress = next > curr ? ((points - curr) / (next - curr)) * 100 : 100;
  return { next, progress: Math.min(100, Math.max(0, progress)) };
}

export default function HomePage() {
  const navigate = useNavigate();
  const { user, totalStars } = useStore();
  const { progress } = pointsToNextLevel(user.level, user.points);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);

  const testAudio = () => {
    setAudioStatus('⏳ Chargement…');
    speakHebrew('שָׁלוֹם', 0.8, 1.1, (type, detail) => {
      if (type === 'start') setAudioStatus('🔊 Lecture en cours…');
      if (type === 'end')   setAudioStatus('✅ Son OK !');
      if (type === 'error') setAudioStatus(`❌ Erreur : ${detail}`);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-10 max-w-lg mx-auto pb-24"
    >
      {/* Header */}
      <header className="mb-8">
        <p className="text-white/50 text-sm font-bold uppercase tracking-widest mb-1">Apprends l'hébreu</p>
        <h1 className="text-3xl font-black text-white leading-tight">
          Shalom, <span className="text-yellow-300">{user.name} 👋</span>
        </h1>

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-4">
          <div className="flex items-center gap-1.5 bg-white/10 rounded-2xl px-3 py-1.5">
            <span>🔥</span>
            <span className="text-white font-bold text-sm">{user.streak}j</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 rounded-2xl px-3 py-1.5">
            <span>⭐</span>
            <span className="text-yellow-300 font-bold text-sm">{totalStars}</span>
          </div>
          <div className="flex-1 ml-1">
            <div className="flex justify-between text-xs text-white/50 mb-1">
              <span>Niveau {user.level}</span>
              <span>{user.points} pts</span>
            </div>
            <ProgressBar value={progress} color="bg-yellow-400" height="h-2" showPercentage={false} />
          </div>
        </div>
      </header>

      {/* Diagnostic audio */}
      <div className="mb-6">
        <button
          onClick={testAudio}
          className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white/70 text-sm font-bold hover:bg-white/15 transition-colors"
        >
          🔊 Tester le son hébreu
        </button>
        {audioStatus && (
          <p className="text-xs text-white/50 mt-2 text-center">{audioStatus}</p>
        )}
      </div>

      {/* Modules */}
      <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Modules</h2>
      <div className="flex flex-col gap-2.5">
        {MODULES.map((mod, i) => (
          <motion.button
            key={mod.path}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(mod.path)}
            className="w-full rounded-2xl p-4 flex items-center gap-4 bg-white/8 border border-white/10 hover:bg-white/12 transition-colors text-left"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: `${mod.color}22`, border: `1.5px solid ${mod.color}55` }}
            >
              {mod.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-black text-base leading-tight">{mod.label}</p>
              <p className="text-white/50 text-sm truncate">{mod.sub}</p>
            </div>
            <span className="text-white/30 text-lg">›</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
