import { motion } from 'framer-motion';
import type { HebrewLetter } from '../../types';
import { speakHebrew } from '../../utils/audio';

interface Props {
  letter: HebrewLetter;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  isSelected?: boolean;
  showDetails?: boolean;
}

const sizeMap = {
  sm: { card: 'w-20 h-24', letter: 'text-4xl', name: 'text-xs' },
  md: { card: 'w-28 h-32', letter: 'text-5xl', name: 'text-sm' },
  lg: { card: 'w-36 h-44', letter: 'text-7xl', name: 'text-base' },
};

export default function LetterCard({ letter, size = 'md', onClick, isSelected, showDetails }: Props) {
  const sz = sizeMap[size];

  const handleClick = () => {
    speakHebrew(letter.name_hebrew);
    onClick?.();
  };

  return (
    <motion.button
      whileHover={{ scale: 1.08, y: -4 }}
      whileTap={{ scale: 0.94 }}
      onClick={handleClick}
      className={`
        ${sz.card}
        flex flex-col items-center justify-center gap-1
        rounded-3xl shadow-lg cursor-pointer select-none tap-highlight-none
        transition-shadow duration-200
        ${isSelected
          ? 'ring-4 ring-yellow-400 ring-offset-2 shadow-2xl'
          : 'hover:shadow-xl'
        }
      `}
      style={{ background: `${letter.color}20`, border: `3px solid ${letter.color}` }}
    >
      {/* Emoji */}
      <span className="text-xl leading-none">{letter.emoji}</span>

      {/* Hebrew letter */}
      <span
        className="letter-display font-bold leading-none"
        style={{ color: letter.color, fontSize: size === 'lg' ? '4rem' : size === 'md' ? '3rem' : '2rem' }}
        dir="rtl"
      >
        {letter.letter}
      </span>

      {/* Letter name */}
      <span className={`${sz.name} font-bold text-gray-700`}>{letter.name}</span>

      {showDetails && (
        <span className="text-xs text-gray-400 mt-1 px-2 text-center leading-tight">
          {letter.phonetic}
        </span>
      )}

      {/* Sound icon */}
      <span className="text-xs opacity-60">🔊</span>
    </motion.button>
  );
}
