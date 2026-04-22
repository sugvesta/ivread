import { motion } from 'framer-motion';

interface Props {
  count: number;       // stars earned (0–3)
  total?: number;      // max stars
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

const sizeMap = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' };

export default function StarRating({ count, total = 3, size = 'md', animate = true }: Props) {
  const sz = sizeMap[size];

  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: total }).map((_, i) => {
        const earned = i < count;
        return (
          <motion.span
            key={i}
            className={`${sz} select-none`}
            initial={animate ? { scale: 0, rotate: -30 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: i * 0.15, type: 'spring', stiffness: 300 }}
            style={{ filter: earned ? 'none' : 'grayscale(1) opacity(0.3)' }}
          >
            ⭐
          </motion.span>
        );
      })}
    </div>
  );
}
