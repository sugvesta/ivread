import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playCoin } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

interface Card {
  id: string;         // unique per instance
  pairId: number;     // matches pairs
  type: 'letter' | 'name';
  content: string;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

function buildCards(): Card[] {
  const selected = shuffle(LETTERS).slice(0, 6); // 6 pairs = 12 cards
  const pairs: Card[] = [];
  selected.forEach((letter) => {
    pairs.push({
      id: `letter-${letter.id}`,
      pairId: letter.id,
      type: 'letter',
      content: letter.letter,
      color: letter.color,
      isFlipped: false,
      isMatched: false,
    });
    pairs.push({
      id: `name-${letter.id}`,
      pairId: letter.id,
      type: 'name',
      content: letter.name,
      color: letter.color,
      isFlipped: false,
      isMatched: false,
    });
  });
  return shuffle(pairs);
}

type Phase = 'intro' | 'playing' | 'result';

export default function MemoryCardGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matches, setMatches] = useState(0);
  const [moves, setMoves] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [locked, setLocked] = useState(false);

  const { addPoints, completeLesson } = useStore();

  const startGame = useCallback(() => {
    setCards(buildCards());
    setFlipped([]);
    setMatches(0);
    setMoves(0);
    setLocked(false);
    setPhase('playing');
  }, []);

  const handleFlip = (cardId: string) => {
    if (locked) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    if (flipped.length === 1 && flipped[0] === cardId) return;

    const newFlipped = [...flipped, cardId];
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)));

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);

      const [firstId, secondId] = newFlipped;
      const first = cards.find((c) => c.id === firstId)!;
      const second = cards.find((c) => c.id === secondId)!;

      if (first.pairId === second.pairId) {
        // Match!
        speakHebrew(first.type === 'letter' ? first.content : second.content);
        playCoin();
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pairId === first.pairId ? { ...c, isMatched: true } : c
            )
          );
          setFlipped([]);
          setLocked(false);
          const newMatches = matches + 1;
          setMatches(newMatches);
          addPoints(15);

          if (newMatches === 6) {
            // All matched
            const score = Math.max(10, 90 - moves * 3);
            const stars = moves <= 8 ? 3 : moves <= 12 ? 2 : 1;
            completeLesson({ module: 'games', lesson_id: 2, score, stars, completed: true });
            setCelebrate(true);
            setPhase('result');
          }
        }, 600);
      } else {
        // No match – flip back
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, isFlipped: false } : c
            )
          );
          setFlipped([]);
          setLocked(false);
        }, 1000);
      }
      setFlipped(newFlipped);
    } else {
      setFlipped(newFlipped);
    }
  };

  const score = Math.max(10, 90 - moves * 3);
  const stars = moves <= 8 ? 3 : moves <= 12 ? 2 : 1;

  return (
    <div className="flex flex-col items-center gap-5 p-4 max-w-lg mx-auto">
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center flex flex-col items-center gap-6"
          >
            <div className="text-7xl">🧠</div>
            <h2 className="text-2xl font-black text-white">Jeu de mémoire</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-xs">
              Retourne les cartes pour associer les lettres hébraïques à leur nom !
            </p>
            <div className="glass rounded-3xl p-4 text-white/80 text-sm space-y-1">
              <p>🃏 <strong>12 cartes</strong> (6 paires)</p>
              <p>⭐ Moins de coups 👉 plus d’étoiles !</p>
            </div>
            <Button variant="yellow" size="lg" icon="▶️" onClick={startGame}>
              Commencer !
            </Button>
          </motion.div>
        )}

        {phase === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-4"
          >
            <div className="flex justify-between w-full">
              <span className="text-white/70 font-bold">🃏 Coups : {moves}</span>
              <span className="text-yellow-300 font-bold">✅ {matches}/6</span>
            </div>

            {/* Card grid */}
            <div className="grid grid-cols-3 gap-3 w-full">
              {cards.map((card) => (
                <motion.button
                  key={card.id}
                  onClick={() => handleFlip(card.id)}
                  whileTap={!card.isFlipped && !card.isMatched ? { scale: 0.92 } : {}}
                  className={`
                    aspect-square rounded-2xl flex items-center justify-center
                    cursor-pointer select-none tap-highlight-none
                    text-center p-2 transition-all duration-300
                    ${card.isMatched
                      ? 'bg-emerald-400/30 border-2 border-emerald-400'
                      : card.isFlipped
                      ? 'bg-white border-2 border-purple-400'
                      : 'bg-purple-700/60 border-2 border-purple-400/40 hover:bg-purple-600/60'
                    }
                  `}
                  style={{
                    perspective: '600px',
                  }}
                >
                  <AnimatePresence mode="wait">
                    {card.isFlipped || card.isMatched ? (
                      <motion.div
                        key="front"
                        initial={{ rotateY: 90 }}
                        animate={{ rotateY: 0 }}
                        exit={{ rotateY: 90 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col items-center"
                      >
                        {card.type === 'letter' ? (
                          <span
                            className="hebrew-text font-black"
                            style={{ fontSize: '2rem', color: card.color, lineHeight: 1 }}
                            dir="rtl"
                          >
                            {card.content}
                          </span>
                        ) : (
                          <span className="text-xs font-black text-gray-800 leading-tight text-center">
                            {card.content}
                          </span>
                        )}
                        {card.isMatched && <span className="text-xs mt-1">✅</span>}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="back"
                        initial={{ rotateY: -90 }}
                        animate={{ rotateY: 0 }}
                        className="text-3xl"
                      >
                        🔷
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center"
          >
            <div className="text-7xl">🧠</div>
            <h2 className="text-3xl font-black text-white">Excellente mémoire !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <p className="text-white/70">Nombre de coups</p>
              <p className="text-5xl font-black text-yellow-300">{moves}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < stars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80 text-lg">
              {stars === 3 ? '🏆 Parfait ! Mémoire incroyable !' : stars === 2 ? '👍 Super ! Tu peux battre ton record ?' : '💪 Bon essai ! On recommence ?'}
            </p>
            <Button variant="yellow" size="lg" icon="🔄" onClick={startGame}>
              Rejouer !
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
