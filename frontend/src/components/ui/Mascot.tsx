import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  mood?: 'happy' | 'excited' | 'thinking' | 'celebrating';
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const moodEmoji = {
  happy:       '🦉',
  excited:     '🦉',
  thinking:    '🦉',
  celebrating: '🦉',
};

const moodColors = {
  happy:       'from-purple-400 to-violet-500',
  excited:     'from-yellow-400 to-orange-500',
  thinking:    'from-blue-400 to-cyan-500',
  celebrating: 'from-pink-400 to-rose-500',
};

const sizeMap = {
  sm: { emoji: 'text-4xl', bubble: 'text-xs max-w-[140px]', container: 'gap-2' },
  md: { emoji: 'text-6xl', bubble: 'text-sm max-w-[180px]', container: 'gap-3' },
  lg: { emoji: 'text-8xl', bubble: 'text-base max-w-[220px]', container: 'gap-4' },
};

export default function Mascot({ mood = 'happy', message, size = 'md' }: Props) {
  const sz = sizeMap[size];

  return (
    <div className={`flex flex-col items-center ${sz.container}`}>
      {/* Speech bubble */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className={`
              ${sz.bubble}
              bg-white text-gray-800 font-bold rounded-2xl px-4 py-2
              shadow-lg text-center relative
            `}
          >
            {message}
            {/* Bubble tail */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 shadow" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot owl */}
      <motion.div
        animate={
          mood === 'celebrating'
            ? { rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.15, 1] }
            : mood === 'excited'
            ? { y: [0, -8, 0] }
            : { y: [0, -4, 0] }
        }
        transition={
          mood === 'celebrating'
            ? { duration: 0.6, repeat: Infinity, repeatDelay: 1 }
            : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }
        }
        className={`
          ${sz.emoji}
          w-20 h-20 rounded-full flex items-center justify-center
          bg-gradient-to-br ${moodColors[mood]}
          shadow-xl
        `}
      >
        {moodEmoji[mood]}
      </motion.div>

      {/* Name tag */}
      <span className="text-xs font-bold text-white/70 -mt-1">Buki 🦉</span>
    </div>
  );
}
