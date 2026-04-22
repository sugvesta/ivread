import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  active: boolean;
  onComplete?: () => void;
}

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

interface Particle {
  id: number;
  x: number;
  color: string;
  size: number;
  delay: number;
  rotation: number;
}

const COLORS = ['#FF6B6B', '#FDCB6E', '#6C5CE7', '#00B894', '#FD79A8', '#74B9FF', '#F9CA24', '#A29BFE'];
const EMOJIS = ['⭐', '🎉', '🌟', '✨', '🎊', '💫', '🏆'];

export default function CelebrationEffect({ active, onComplete }: Props) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [emojis, setEmojis] = useState<Array<{ id: number; emoji: string; x: number; y: number }>>([]);

  useEffect(() => {
    if (!active) return;

    // Generate confetti particles
    const ps: Particle[] = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: randomBetween(5, 95),
      color: COLORS[i % COLORS.length],
      size: randomBetween(8, 18),
      delay: randomBetween(0, 0.5),
      rotation: randomBetween(-180, 180),
    }));
    setParticles(ps);

    // Generate floating emojis
    const es = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      emoji: EMOJIS[i % EMOJIS.length],
      x: randomBetween(10, 90),
      y: randomBetween(20, 70),
    }));
    setEmojis(es);

    const timer = setTimeout(() => {
      setParticles([]);
      setEmojis([]);
      onComplete?.();
    }, 2500);

    return () => clearTimeout(timer);
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {/* Confetti */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-sm"
              style={{
                left: `${p.x}%`,
                top: '-10px',
                width: p.size,
                height: p.size * 0.6,
                background: p.color,
              }}
              initial={{ y: -20, rotate: 0, opacity: 1 }}
              animate={{
                y: window.innerHeight + 50,
                rotate: p.rotation,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: randomBetween(1.5, 2.5),
                delay: p.delay,
                ease: 'easeIn',
              }}
            />
          ))}

          {/* Floating emojis */}
          {emojis.map((e) => (
            <motion.div
              key={e.id}
              className="absolute text-4xl"
              style={{ left: `${e.x}%`, top: `${e.y}%` }}
              initial={{ scale: 0, rotate: -30, opacity: 0 }}
              animate={{ scale: [0, 1.4, 1], rotate: 0, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.5, delay: randomBetween(0, 0.8) }}
            >
              {e.emoji}
            </motion.div>
          ))}

          {/* Big center flash */}
          <motion.div
            className="absolute inset-0 bg-yellow-300"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
