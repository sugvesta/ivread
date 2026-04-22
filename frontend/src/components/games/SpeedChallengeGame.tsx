import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SYLLABLES } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError, playCoin } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion(syllables: typeof SYLLABLES) {
  const correct = syllables[Math.floor(Math.random() * syllables.length)];
  const distractors = shuffle(syllables.filter((s) => s.pronunciation !== correct.pronunciation)).slice(0, 3);
  const options = shuffle([
    { text: correct.pronunciation, isCorrect: true },
    ...distractors.map((d) => ({ text: d.pronunciation, isCorrect: false })),
  ]);
  return { correct, options };
}

type Phase = 'intro' | 'countdown' | 'playing' | 'result';

export default function SpeedChallengeGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [timeLeft, setTimeLeft] = useState(60);
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [syllablesRead, setSyllablesRead] = useState(0);
  const [question, setQuestion] = useState(() => generateQuestion(SYLLABLES));
  const [celebrate, setCelebrate] = useState(false);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { addPoints, completeLesson } = useStore();

  const nextQuestion = useCallback(() => {
    const q = generateQuestion(SYLLABLES);
    setQuestion(q);
    setTimeout(() => speakHebrew(q.correct.combined), 100);
  }, []);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const stars = score >= 15 ? 3 : score >= 8 ? 2 : 1;
    addPoints(score * 2);
    completeLesson({ module: 'games', lesson_id: 4, score: score * 2, stars, completed: true });
    if (score >= 10) setCelebrate(true);
    setPhase('result');
  }, [score, addPoints, completeLesson]);

  // Countdown before start
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      setTimeLeft(60);
      nextQuestion();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, nextQuestion]);

  // Game timer
  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          // End game on next tick to avoid state issues
          setTimeout(endGame, 100);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, endGame]);

  const startGame = () => {
    setScore(0);
    setSyllablesRead(0);
    setCountdown(3);
    setFlash(null);
    setPhase('countdown');
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (phase !== 'playing') return;
    if (isCorrect) {
      playSuccess();
      playCoin();
      setScore((s) => s + 1);
      setSyllablesRead((n) => n + 1);
      setFlash('correct');
    } else {
      playError();
      setFlash('wrong');
    }
    setTimeout(() => setFlash(null), 300);
    nextQuestion();
  };

  const stars = score >= 15 ? 3 : score >= 8 ? 2 : 1;
  const timerColor = timeLeft > 20 ? 'text-emerald-300' : timeLeft > 10 ? 'text-yellow-300' : 'text-red-400';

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
            <div className="text-7xl">⚡</div>
            <h2 className="text-2xl font-black text-white">Défi vitesse !</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-xs">
              Lis un maximum de syllabes en <strong className="text-yellow-300">60 secondes</strong> !
            </p>
            <div className="glass rounded-3xl p-4 text-white/80 text-sm space-y-1">
              <p>⏱️ <strong>60 secondes</strong></p>
              <p>⭐ Lis <strong>15+</strong> syllabes pour 3 étoiles !</p>
              <p>🔊 Chaque syllabe joue son son</p>
            </div>
            <Button variant="yellow" size="lg" icon="⚡" onClick={startGame}>
              Prêt·e ? Go !
            </Button>
          </motion.div>
        )}

        {phase === 'countdown' && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0, scale: 2 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={countdown}
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="text-9xl font-black text-white"
              >
                {countdown || '🚀'}
              </motion.div>
            </AnimatePresence>
            <p className="text-white/70 text-xl font-bold">Prépare-toi !</p>
          </motion.div>
        )}

        {phase === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-4"
          >
            {/* Timer + score */}
            <div className="flex justify-between w-full items-center">
              <motion.span
                className={`text-4xl font-black ${timerColor}`}
                animate={timeLeft <= 10 ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                ⏱️ {timeLeft}s
              </motion.span>
              <span className="text-yellow-300 font-black text-2xl">⚡ {score}</span>
            </div>

            {/* Flash overlay */}
            <AnimatePresence>
              {flash && (
                <motion.div
                  key={flash}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0 }}
                  className={`fixed inset-0 pointer-events-none z-10 ${
                    flash === 'correct' ? 'bg-emerald-400' : 'bg-red-400'
                  }`}
                />
              )}
            </AnimatePresence>

            {/* Syllable display */}
            <motion.div
              key={question.correct.combined}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400 }}
              className="glass rounded-3xl p-8 text-center w-full"
            >
              <p className="text-white/60 text-sm mb-4">Que dit cette syllabe ?</p>
              <button
                onClick={() => speakHebrew(question.correct.combined)}
                className="cursor-pointer"
              >
                <span
                  className="hebrew-text font-black text-white"
                  style={{ fontSize: '5rem', lineHeight: 1 }}
                  dir="rtl"
                >
                  {question.correct.combined}
                </span>
              </button>
              <p className="text-white/40 text-xs mt-3">Appuie sur la syllabe pour l’entendre</p>
            </motion.div>

            {/* Answer options */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {question.options.map((opt, i) => (
                <motion.button
                  key={`${opt.text}-${i}`}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleAnswer(opt.isCorrect)}
                  className="
                    bg-purple-600/80 hover:bg-purple-500 border-2 border-purple-400/50
                    rounded-2xl py-4 text-white font-black text-xl
                    cursor-pointer select-none tap-highlight-none
                    transition-colors duration-100
                  "
                >
                  {opt.text}
                </motion.button>
              ))}
            </div>

            <p className="text-white/50 text-sm">{syllablesRead} syllabe{syllablesRead > 1 ? 's' : ''} lue{syllablesRead > 1 ? 's' : ''} ✅</p>
          </motion.div>
        )}

        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center"
          >
            <div className="text-7xl">⚡</div>
            <h2 className="text-3xl font-black text-white">Temps écoulé !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <p className="text-white/70">Syllabes lues</p>
              <p className="text-6xl font-black text-yellow-300">{score}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < stars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80 text-lg">
              {stars === 3 ? '🚀 Lecteur·ice fulgurant·e ! Incroyable !' : stars === 2 ? '💪 Bonne vitesse ! Continue !' : '🌱 Bon début ! Entraîne-toi encore !'}
            </p>
            <Button variant="yellow" size="lg" icon="🔄" onClick={startGame}>
              Réessayer !
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
