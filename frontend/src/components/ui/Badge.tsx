import { motion } from 'framer-motion';

interface Props {
  badge_id: string;
  badge_name: string;
  badge_emoji: string;
  earned?: boolean;
  size?: 'sm' | 'md';
}

export default function Badge({ badge_name, badge_emoji, earned = true, size = 'md' }: Props) {
  return (
    <motion.div
      whileHover={{ scale: 1.08 }}
      className={`
        flex flex-col items-center gap-1 p-3 rounded-2xl
        ${earned ? 'bg-yellow-400/20 border-2 border-yellow-400' : 'bg-white/10 border-2 border-white/20 opacity-50'}
        ${size === 'sm' ? 'min-w-[70px]' : 'min-w-[90px]'}
      `}
    >
      <span className={size === 'sm' ? 'text-2xl' : 'text-4xl'}>{badge_emoji}</span>
      <span className={`font-bold text-center leading-tight text-white ${size === 'sm' ? 'text-[9px]' : 'text-xs'}`}>
        {badge_name}
      </span>
      {earned && <span className="text-[8px] text-yellow-300 font-bold">EARNED</span>}
    </motion.div>
  );
}
