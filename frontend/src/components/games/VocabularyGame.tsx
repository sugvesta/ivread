import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WORDS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError, stopSpeaking } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

const TOTAL = 10;

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion() {
  const shuffled = shuffle(WORDS);
  const correct = shuffled[0];
  const distractors = shuffle(WORDS.filter((w) => w.id !== correct.id)).slice(0, 3);
  const options = shuffle([correct, ...distractors]);
  return { correct, options };
}

type Phase = 'intro' | 'playing' | 'result';

export default function VocabularyGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [question, setQuestion] = useState(() => generateQuestion());
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addPoints, completeLesson } = useStore();

  useEffect(() => () => {
    stopSpeaking();
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const startGame = useCallback(() => {
    const q = generateQuestion();
    setQuestion(q);
    setQuestionNum(1);
    setScore(0);
    setAnswered(null);
    setPhase('playing');
    setTimeout(() => speakHebrew(q.correct.word), 400);
  }, []);

  const handleAnswer = (id: number) => {
    if (answered !== null) return;
    setAnswered(id);
    const correct = id === question.correct.id;
    const addScore = correct ? 10 : 0;
    if (correct) { playSuccess(); setScore((s) => s + 10); addPoints(10); }
    else playError();

    timerRef.current = setTimeout(() => {
      if (questionNum >= TOTAL) {
        const finalScore = score + addScore;
        const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
        completeLesson({ module: 'games', lesson_id: 5, score: finalScore, stars, completed: true });
        if (stars >= 3) setCelebrate(true);
        setPhase('result');
      } else {
        const next = generateQuestion();
        setQuestion(next);
        setQuestionNum((n) => n + 1);
        setAnswered(null);
        setTimeout(() => speakHebrew(next.correct.word), 300);
      }
    }, 1100);
  };

  const finalStars = score >= 80 ? 3 : score >= 50 ? 2 : 1;

  return (
    <div className="flex flex-col gap-4">
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <AnimatePresence mode="wait">

        {/* ── INTRO ── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 text-center py-4">
            <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}
              className="text-8xl">📖</motion.div>
            <h2 className="text-2xl font-black text-white">Devine le mot</h2>
            <p className="text-white/70 text-base leading-relaxed">
              Un mot hébreu s'affiche — écoute sa prononciation et choisis sa signification en français parmi 4 propositions.
            </p>
            <div className="glass rounded-3xl p-4 w-full text-left space-y-2">
              <p className="text-white/80 text-sm">📝 <strong>10 questions</strong></p>
              <p className="text-white/80 text-sm">🔊 Appuie sur le mot pour réécouter</p>
              <p className="text-white/80 text-sm">⭐ 3 étoiles à partir de 80 pts</p>
            </div>
            <Button variant="yellow" size="lg" icon="▶" onClick={startGame} fullWidth>
              Commencer !
            </Button>
          </motion.div>
        )}

        {/* ── PLAYING ── */}
        {phase === 'playing' && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col gap-4">

            {/* Progress */}
            <div className="flex justify-between items-center">
              <span className="text-white/70 font-bold text-sm">{questionNum}/{TOTAL}</span>
              <span className="text-yellow-300 font-black text-lg">⭐ {score}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <motion.div className="h-3 bg-yellow-400 rounded-full"
                animate={{ width: `${(questionNum / TOTAL) * 100}%` }} />
            </div>

            {/* Word display */}
            <motion.div key={question.correct.id}
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 280 }}
              className="glass rounded-4xl p-7 flex flex-col items-center gap-3">
              <p className="text-white/60 text-sm font-bold">Que signifie ce mot ?</p>
              <button onClick={() => speakHebrew(question.correct.word)} className="cursor-pointer select-none flex flex-col items-center gap-1">
                <span className="hebrew-text font-black text-white" style={{ fontSize: '4.5rem', lineHeight: 1 }} dir="rtl">
                  {question.correct.word}
                </span>
                <span className="text-white/50 text-sm font-mono">{question.correct.transliteration}</span>
              </button>
              <p className="text-white/30 text-xs">🔊 Appuie pour réécouter</p>
            </motion.div>

            {/* Options — 2×2 grid of emoji + meaning */}
            <div className="grid grid-cols-2 gap-3">
              {question.options.map((opt) => {
                let cls = 'bg-white/10 border-white/30 text-white';
                if (answered !== null) {
                  if (opt.id === question.correct.id) cls = 'bg-emerald-400/20 border-emerald-400 text-emerald-200';
                  else if (opt.id === answered) cls = 'bg-red-400/20 border-red-400 text-red-300';
                }
                return (
                  <motion.button key={opt.id}
                    whileTap={answered === null ? { scale: 0.92 } : {}}
                    onClick={() => handleAnswer(opt.id)}
                    disabled={answered !== null}
                    className={`rounded-3xl border-2 p-4 flex flex-col items-center gap-1 font-bold transition-all ${cls}`}>
                    <span className="text-4xl">{opt.emoji}</span>
                    <span className="text-sm leading-tight text-center">{opt.meaning}</span>
                  </motion.button>
                );
              })}
            </div>

            {answered !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg text-center ${answered === question.correct.id ? 'text-emerald-300' : 'text-red-300'}`}>
                {answered === question.correct.id
                  ? `✅ Exact ! ${question.correct.emoji} = ${question.correct.meaning}`
                  : `❌ C'était : ${question.correct.emoji} ${question.correct.meaning}`}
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
              <p className="text-white/50">sur {TOTAL * 10}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < finalStars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80">
              {finalStars === 3 ? '🚀 Vocabulaire maîtrisé !' : finalStars === 2 ? '💪 Bien joué ! Continue !' : '📚 Revois les mots et réessaie !'}
            </p>
            <div className="flex gap-3 w-full">
              <Button variant="yellow" size="md" fullWidth icon="🔄" onClick={startGame}>Rejouer</Button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
