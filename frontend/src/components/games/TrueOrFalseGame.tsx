import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError, stopSpeaking } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

const TOTAL = 15;

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

interface TFQuestion {
  letter: typeof LETTERS[0];
  claimedName: string;
  isTrue: boolean;
}

function generateQuestion(used: Set<number>): TFQuestion {
  const pool = LETTERS.filter((l) => !used.has(l.id));
  const subject = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : LETTERS[Math.floor(Math.random() * LETTERS.length)];
  const isTrue = Math.random() > 0.45; // slightly more true than false to feel fair
  if (isTrue) {
    return { letter: subject, claimedName: subject.name, isTrue: true };
  } else {
    const wrong = shuffle(LETTERS.filter((l) => l.id !== subject.id))[0];
    return { letter: subject, claimedName: wrong.name, isTrue: false };
  }
}

function buildQuestions(): TFQuestion[] {
  const used = new Set<number>();
  return Array.from({ length: TOTAL }, () => {
    const q = generateQuestion(used);
    used.add(q.letter.id);
    return q;
  });
}

type Phase = 'intro' | 'playing' | 'result';

export default function TrueOrFalseGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [questions, setQuestions] = useState<TFQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addPoints, completeLesson } = useStore();

  useEffect(() => () => {
    stopSpeaking();
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const startGame = () => {
    const qs = buildQuestions();
    setQuestions(qs);
    setIdx(0);
    setScore(0);
    setAnswered(null);
    setPhase('playing');
    setTimeout(() => speakHebrew(qs[0].letter.name_hebrew), 400);
  };

  const handleAnswer = (userSaysTrue: boolean) => {
    if (answered !== null || questions.length === 0) return;
    setAnswered(userSaysTrue);
    const correct = userSaysTrue === questions[idx].isTrue;
    const add = correct ? 7 : 0;
    if (correct) { playSuccess(); setScore((s) => s + 7); addPoints(7); }
    else playError();

    timerRef.current = setTimeout(() => {
      const nextIdx = idx + 1;
      if (nextIdx >= TOTAL) {
        const finalScore = score + add;
        const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
        completeLesson({ module: 'games', lesson_id: 6, score: finalScore, stars, completed: true });
        if (stars >= 3) setCelebrate(true);
        setPhase('result');
      } else {
        setIdx(nextIdx);
        setAnswered(null);
        setTimeout(() => speakHebrew(questions[nextIdx].letter.name_hebrew), 200);
      }
    }, 900);
  };

  const current = questions[idx];
  const finalStars = score >= 80 ? 3 : score >= 50 ? 2 : 1;

  return (
    <div className="flex flex-col gap-4">
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <AnimatePresence mode="wait">

        {/* ── INTRO ── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 text-center py-4">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
              className="text-8xl">🤔</motion.div>
            <h2 className="text-2xl font-black text-white">Vrai ou Faux ?</h2>
            <p className="text-white/70 text-base leading-relaxed">
              Une lettre hébraïque s'affiche avec un nom. Est-ce le <strong className="text-white">bon nom</strong> ou non ?
            </p>
            <div className="glass rounded-3xl p-4 w-full text-left space-y-2">
              <p className="text-white/80 text-sm">📝 <strong>15 questions rapides</strong></p>
              <p className="text-white/80 text-sm">🔊 Appuie sur la lettre pour l'entendre</p>
              <p className="text-white/80 text-sm">⚡ 7 pts par bonne réponse</p>
              <p className="text-white/80 text-sm">⭐ 3 étoiles à partir de 80 pts</p>
            </div>
            <Button variant="yellow" size="lg" icon="▶" onClick={startGame} fullWidth>
              Commencer !
            </Button>
          </motion.div>
        )}

        {/* ── PLAYING ── */}
        {phase === 'playing' && current && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col gap-4">

            {/* Progress */}
            <div className="flex justify-between items-center">
              <span className="text-white/70 font-bold text-sm">{idx + 1}/{TOTAL}</span>
              <span className="text-yellow-300 font-black text-lg">⭐ {score}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <motion.div className="h-3 bg-yellow-400 rounded-full"
                animate={{ width: `${((idx + 1) / TOTAL) * 100}%` }} />
            </div>

            {/* Letter + claimed name */}
            <motion.div key={`${idx}-${current.claimedName}`}
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 280 }}
              className="glass rounded-4xl p-7 flex flex-col items-center gap-4">
              <p className="text-white/60 text-sm font-bold">Cette lettre s'appelle-t-elle...</p>

              <button onClick={() => speakHebrew(current.letter.name_hebrew)} className="cursor-pointer select-none flex flex-col items-center gap-2">
                <span className="hebrew-text font-black"
                  style={{ fontSize: '7rem', color: current.letter.color, lineHeight: 1 }} dir="rtl">
                  {current.letter.letter}
                </span>
              </button>

              <div className="rounded-2xl px-8 py-3 text-center"
                style={{ background: current.letter.color + '25', border: `2px solid ${current.letter.color}55` }}>
                <p className="font-black text-2xl" style={{ color: current.letter.color }}>
                  {current.claimedName} ?
                </p>
              </div>
              <p className="text-white/30 text-xs">🔊 Appuie sur la lettre pour l'entendre</p>
            </motion.div>

            {/* Vrai / Faux buttons */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { val: true, label: '✅ Vrai', base: 'bg-emerald-500/20 border-emerald-400 text-emerald-200' },
                { val: false, label: '❌ Faux', base: 'bg-red-500/20 border-red-400 text-red-300' },
              ].map(({ val, label, base }) => {
                let cls = 'bg-white/10 border-white/30 text-white';
                if (answered !== null) {
                  const isCorrectChoice = val === questions[idx].isTrue;
                  const wasChosen = val === answered;
                  if (isCorrectChoice) cls = 'bg-emerald-400/25 border-emerald-400 text-emerald-200';
                  else if (wasChosen) cls = 'bg-red-400/25 border-red-400 text-red-300';
                } else {
                  cls = base;
                }
                return (
                  <motion.button key={String(val)}
                    whileTap={answered === null ? { scale: 0.92 } : {}}
                    onClick={() => handleAnswer(val)}
                    disabled={answered !== null}
                    className={`rounded-3xl border-2 p-5 font-black text-xl transition-all ${cls}`}>
                    {label}
                  </motion.button>
                );
              })}
            </div>

            {answered !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg text-center ${answered === current.isTrue ? 'text-emerald-300' : 'text-red-300'}`}>
                {answered === current.isTrue
                  ? '✅ Exact !'
                  : `❌ Cette lettre s'appelle ${current.letter.name} (${current.letter.phonetic})`}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* ── RÉSULTAT ── */}
        {phase === 'result' && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center">
            <div className="text-7xl">{finalStars === 3 ? '🏆' : finalStars === 2 ? '🥈' : '🥉'}</div>
            <h2 className="text-3xl font-black text-white">Terminé !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <p className="text-white/70">Ton score</p>
              <p className="text-5xl font-black text-yellow-300">{score}</p>
              <p className="text-white/50">sur {TOTAL * 7}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < finalStars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80">
              {finalStars === 3 ? '🚀 Tu connais bien l\'alphabet !' : finalStars === 2 ? '💪 Bien joué ! Continue !' : '📚 Revois les lettres et réessaie !'}
            </p>
            <Button variant="yellow" size="md" fullWidth icon="🔄" onClick={startGame}>Rejouer</Button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
