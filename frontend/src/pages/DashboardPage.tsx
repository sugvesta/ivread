import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import ProgressBar from '../components/ui/ProgressBar';
import StarRating from '../components/ui/StarRating';
import Badge from '../components/ui/Badge';
import Mascot from '../components/ui/Mascot';
import { BADGES } from '../data/hebrewData';
import Button from '../components/ui/Button';

const LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 520, 730, 990];

function levelProgress(level: number, points: number) {
  const curr = LEVEL_THRESHOLDS[Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)];
  const next = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)];
  const pct = next > curr ? ((points - curr) / (next - curr)) * 100 : 100;
  return { pct: Math.min(100, Math.max(0, pct)), next };
}

const MODULE_CONFIG = [
  { key: 'alphabet',  label: 'Alphabet',       emoji: '🔤', total: 22, color: 'bg-rose-400'   },
  { key: 'nikud',     label: 'Voyelles',        emoji: '✍️', total: 8,  color: 'bg-orange-400'  },
  { key: 'syllables', label: 'Syllabes',        emoji: '🧩', total: 10, color: 'bg-lime-400'    },
  { key: 'reading',   label: 'Lecture',         emoji: '📖', total: 5,  color: 'bg-cyan-400'    },
  { key: 'games',     label: 'Jeux',            emoji: '🎮', total: 4,  color: 'bg-violet-400'  },
];

export default function DashboardPage() {
  const { user, progress, achievements, totalStars } = useStore();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const { setUser } = useStore();

  const { pct, next } = levelProgress(user.level, user.points);

  const completedByModule: Record<string, number> = {};
  progress.forEach((p) => {
    if (p.completed) {
      completedByModule[p.module] = (completedByModule[p.module] ?? 0) + 1;
    }
  });

  const totalCompleted = Object.values(completedByModule).reduce((a, b) => a + b, 0);

  const saveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setUser({ ...user, name: trimmed });
    setEditingName(false);
  };

  const AVATARS = ['🦉', '🐢', '🦊', '🐬', '🦁', '🐙'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-8 max-w-lg mx-auto"
    >
      <h1 className="text-2xl font-black text-white mb-6">⭐ Ma progression</h1>

      {/* Profile card */}
      <div className="glass rounded-3xl p-5 mb-5 flex items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <Mascot mood="happy" size="sm" />
          <div className="flex gap-1 mt-1">
            {AVATARS.map((av) => (
              <button
                key={av}
                onClick={() => setUser({ ...user, avatar: av })}
                className={`text-lg rounded-full p-0.5 ${user.avatar === av ? 'ring-2 ring-yellow-400' : 'opacity-50'}`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1">
          {editingName ? (
            <div className="flex gap-2 items-center">
              <input
                className="bg-white/20 text-white font-bold rounded-xl px-3 py-1.5 w-full text-sm border border-white/30 outline-none"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
                autoFocus
                maxLength={20}
              />
              <Button variant="success" size="sm" onClick={saveName}>✓</Button>
            </div>
          ) : (
            <button onClick={() => setEditingName(true)} className="text-left group">
              <p className="text-white font-black text-xl group-hover:text-yellow-300 transition-colors">
                {user.name} ✏️
              </p>
            </button>
          )}
          <p className="text-white/60 text-xs mt-0.5">Appuie sur le nom pour le modifier</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Niveau',    value: user.level,       emoji: '🚀', color: 'text-purple-300' },
          { label: 'Points',   value: user.points,      emoji: '💎', color: 'text-blue-300'   },
          { label: 'Étoiles',   value: totalStars,       emoji: '⭐', color: 'text-yellow-300' },
          { label: 'Série',    value: `${user.streak}j`, emoji: '🔥', color: 'text-orange-300' },
          { label: 'Faits',    value: totalCompleted,   emoji: '✅', color: 'text-emerald-300' },
          { label: 'Badges',   value: achievements.length, emoji: '🏆', color: 'text-pink-300' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ scale: 1.04 }}
            className="glass rounded-2xl p-3 text-center"
          >
            <p className="text-xl">{stat.emoji}</p>
            <p className={`font-black text-xl ${stat.color}`}>{stat.value}</p>
            <p className="text-white/50 text-xs">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Level progress */}
      <div className="glass rounded-3xl p-4 mb-5">
        <div className="flex justify-between mb-2">
          <span className="text-white font-black">Niveau {user.level}</span>
          <span className="text-white/60 text-sm">{user.points} / {next} pts</span>
        </div>
        <ProgressBar value={pct} color="bg-yellow-400" height="h-4" showPercentage={false} />
        {user.level < 8 && (
          <p className="text-white/50 text-xs mt-1 text-right">
            {next - user.points} points pour le Niveau {user.level + 1}
          </p>
        )}
      </div>

      {/* Module progress */}
      <h2 className="text-lg font-black text-white mb-3">📊 Progression par module</h2>
      <div className="flex flex-col gap-3 mb-5">
        {MODULE_CONFIG.map((mod) => {
          const done = completedByModule[mod.key] ?? 0;
          const pct = Math.min(100, (done / mod.total) * 100);
          const modStars = progress
            .filter((p) => p.module === mod.key)
            .reduce((sum, p) => sum + p.stars, 0);

          return (
            <div key={mod.key} className="glass rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{mod.emoji}</span>
                  <span className="text-white font-bold text-sm">{mod.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating count={Math.min(3, modStars)} total={3} size="sm" animate={false} />
                  <span className="text-white/50 text-xs">{done}/{mod.total}</span>
                </div>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className={`h-2 ${mod.color} rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Badges */}
      <h2 className="text-lg font-black text-white mb-3">🏆 Badges</h2>
      <div className="grid grid-cols-4 gap-2 mb-5">
        {BADGES.map((badge) => {
          const earned = achievements.some((a) => a.badge_id === badge.id);
          return (
            <Badge
              key={badge.id}
              badge_id={badge.id}
              badge_name={badge.name}
              badge_emoji={badge.emoji}
              earned={earned}
              size="sm"
            />
          );
        })}
      </div>

      {/* Streak motivator */}
      <div className="glass rounded-3xl p-4 text-center mb-4">
        <p className="text-3xl">🔥</p>
        <p className="text-white font-black text-lg">{user.streak} jour{user.streak > 1 ? 's' : ''} de série !</p>
        <p className="text-white/60 text-sm">
          {user.streak === 0
            ? 'Lance une leçon pour commencer ta série !'
            : user.streak < 3
            ? `Encore ${3 - user.streak} jour${3 - user.streak > 1 ? 's' : ''} pour le badge Série !`
            : 'Incroyable ! Continue chaque jour ! 🚀'}
        </p>
      </div>

      <div className="h-4" />
    </motion.div>
  );
}
