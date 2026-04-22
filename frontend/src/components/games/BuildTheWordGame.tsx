import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WORDS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Split a Hebrew word into individual characters
function splitHebrew(word: string): string[] {
  // Use Array.from to handle Unicode correctly
  return Array.from(word);
}

// Filter out combining diacritics (nikud) for the tile display
function isBaseLetter(ch: string): boolean {
  const code = ch.codePointAt(0) ?? 0;
  // Hebrew letters: 0x05D0–0x05EA; final letters, etc.
  return code >= 0x05d0 && code <= 0x05ea;
}

interface LetterTile {
  char: string;
  index: number; // original index in word
  used: boolean;
}

const WORDS_EASY = WORDS; // utilise tout le dictionnaire (50 mots) pour éviter les répétitions

type Phase = 'intro' | 'playing' | 'result';

export default function BuildTheWordGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [wordIndex, setWordIndex] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [built, setBuilt] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [totalWords] = useState(5);
  const [shake, setShake] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [wordResult, setWordResult] = useState<'correct' | 'wrong' | null>(null);

  const { addPoints, completeLesson } = useStore();

  const loadWord = useCallback((words: typeof WORDS_EASY, idx: number) => {
    const word = words[idx % words.length];
    const chars = splitHebrew(word.word);
    const baseChars = chars.filter(isBaseLetter);
    const shuffled = shuffle(
      baseChars.map((char, i) => ({ char, index: i, used: false }))
    );
    setTiles(shuffled);
    setBuilt([]);
    setWordResult(null);
    return word;
  }, []);

  const [currentWords] = useState(() => shuffle(WORDS_EASY).slice(0, totalWords));
  const [currentWordData, setCurrentWordData] = useState(currentWords[0]);

  const startGame = useCallback(() => {
    const words = shuffle(WORDS_EASY).slice(0, totalWords);
    setWordIndex(0);
    setScore(0);
    setPhase('playing');
    const word = words[0];
    setCurrentWordData(word);
    const chars = splitHebrew(word.word).filter(isBaseLetter);
    setTiles(shuffle(chars.map((char, i) => ({ char, index: i, used: false }))));
    setBuilt([]);
    setWordResult(null);
  }, [totalWords]);

  const handleTileTap = (tile: LetterTile) => {
    if (tile.used || wordResult) return;
    setTiles((prev) => prev.map((t) => (t.index === tile.index && t.char === tile.char ? { ...t, used: true } : t)));
    setBuilt((prev) => [...prev, tile.char]);
  };

  const handleRemoveLast = () => {
    if (built.length === 0 || wordResult) return;
    const lastChar = built[built.length - 1];
    // Re-enable the last used tile with that char
    let restored = false;
    setTiles((prev) =>
      prev.map((t) => {
        if (!restored && t.char === lastChar && t.used) {
          restored = true;
          return { ...t, used: false };
        }
        return t;
      })
    );
    setBuilt((prev) => prev.slice(0, -1));
  };

  const handleCheck = () => {
    const builtWord = built.join('');
    const targetChars = splitHebrew(currentWordData.word).filter(isBaseLetter).join('');

    if (builtWord === targetChars) {
      playSuccess();
      speakHebrew(currentWordData.word);
      setWordResult('correct');
      setScore((s) => s + 20);
      addPoints(20);

      setTimeout(() => {
        if (wordIndex + 1 >= totalWords) {
          const finalScore = score + 20;
          const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
          completeLesson({ module: 'games', lesson_id: 3, score: finalScore, stars, completed: true });
          if (finalScore >= 60) setCelebrate(true);
          setPhase('result');
        } else {
          const nextIdx = wordIndex + 1;
          setWordIndex(nextIdx);
          const nextWord = currentWords[nextIdx];
          setCurrentWordData(nextWord);
          const chars = splitHebrew(nextWord.word).filter(isBaseLetter);
          setTiles(shuffle(chars.map((char, i) => ({ char, index: i, used: false }))));
          setBuilt([]);
          setWordResult(null);
        }
      }, 1500);
    } else {
      playError();
      setWordResult('wrong');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setTimeout(() => setWordResult(null), 800);
    }
  };

  const finalScore = score;
  const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;

  return (
    <div className="flex flex-col items-center gap-5 p-4 max-w-md mx-auto">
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
            <div className="text-7xl">🧩</div>
            <h2 className="text-2xl font-black text-white">Construis le mot</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-xs">
              Vois ce que signifie le mot, puis appuie sur les lettres dans le bon ordre !
            </p>
            <div className="glass rounded-3xl p-4 text-white/80 text-sm space-y-1">
              <p>📝 <strong>5 mots</strong> à construire</p>
              <p>⭐ Fais <strong>4/5+</strong> pour 3 étoiles !</p>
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
            {/* Progress */}
            <div className="flex justify-between w-full">
              <span className="text-white/70 font-bold">{wordIndex + 1}/{totalWords}</span>
              <span className="text-yellow-300 font-bold">⭐ {score}</span>
            </div>

            {/* Target word hint */}
            <div className="glass rounded-3xl p-5 text-center w-full">
              <p className="text-white/60 text-sm mb-1">Construis le mot pour…</p>
              <p className="text-5xl">{currentWordData.emoji}</p>
              <p className="text-white font-black text-xl mt-2">{currentWordData.meaning}</p>
              <p className="text-white/50 text-sm">({currentWordData.transliteration})</p>
            </div>

            {/* Built word display */}
            <motion.div
              animate={shake ? { x: [-8, 8, -8, 8, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className={`
                w-full min-h-[4rem] rounded-2xl border-2 border-dashed
                flex items-center justify-center gap-1 px-4 flex-wrap
                ${wordResult === 'correct' ? 'border-emerald-400 bg-emerald-400/10' : 
                  wordResult === 'wrong' ? 'border-red-400 bg-red-400/10' : 
                  'border-white/40 bg-white/5'}
              `}
              dir="rtl"
            >
              {built.length === 0 ? (
                <span className="text-white/30 text-sm">Appuie sur les lettres ↓</span>
              ) : (
                built.map((ch, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="hebrew-text font-black text-white"
                    style={{ fontSize: '2.2rem', lineHeight: 1 }}
                  >
                    {ch}
                  </motion.span>
                ))
              )}
            </motion.div>

            {/* Feedback */}
            {wordResult && (
              <p className={`font-black text-lg ${wordResult === 'correct' ? 'text-emerald-300' : 'text-red-300'}`}>
                {wordResult === 'correct' ? '✅ Correct ! +20 points !' : '❌ Réessaie !'}
              </p>
            )}

            {/* Letter tiles */}
            <div className="flex flex-wrap gap-3 justify-center" dir="rtl">
              {tiles.map((tile, i) => (
                <motion.button
                  key={`${tile.char}-${tile.index}-${i}`}
                  whileTap={!tile.used ? { scale: 0.85 } : {}}
                  onClick={() => handleTileTap(tile)}
                  disabled={tile.used || !!wordResult}
                  className={`
                    w-14 h-14 rounded-2xl flex items-center justify-center
                    hebrew-text font-black cursor-pointer select-none transition-all
                    ${tile.used
                      ? 'bg-white/10 border-2 border-white/10 opacity-30'
                      : 'bg-purple-500 border-2 border-purple-300 hover:bg-purple-400 shadow-lg'
                    }
                  `}
                  style={{ fontSize: '2rem', color: 'white', lineHeight: 1 }}
                >
                  {tile.used ? '' : tile.char}
                </motion.button>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <Button variant="ghost" size="sm" icon="⬅️" onClick={handleRemoveLast} disabled={built.length === 0 || !!wordResult}>
                Effacer
              </Button>
              <Button variant="success" size="md" icon="✅" onClick={handleCheck} disabled={built.length === 0 || !!wordResult}>
                Vérifier !
              </Button>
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
            <div className="text-7xl">{stars === 3 ? '🏆' : stars === 2 ? '🥈' : '🥉'}</div>
            <h2 className="text-3xl font-black text-white">Bravo !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <p className="text-white/70">Ton score</p>
              <p className="text-5xl font-black text-yellow-300">{finalScore}</p>
              <p className="text-white/70">sur {totalWords * 20}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < stars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <Button variant="yellow" size="lg" icon="🔄" onClick={startGame}>
              Rejouer !
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
