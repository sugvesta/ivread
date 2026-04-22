import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError, stopSpeaking } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

const TOTAL = 10;

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion() {
  const shuffled = shuffle(LETTERS);
  const correct = shuffled[0];
  // 3 distractors with different first letter
  const distractors = shuffle(LETTERS.filter((l) => l.id !== correct.id)).slice(0, 3);
  const options = shuffle([correct, ...distractors]);
  return { correct, options };
}

type Phase = 'intro' | 'playing' | 'result';

export default function FirstLetterGame() {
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

  const startGame = () => {
    const q = generateQuestion();
    setQuestion(q);
    setQuestionNum(1);
    setScore(0);
    setAnswered(null);
    setPhase('playing');
    setTimeout(() => speakHebrew(q.correct.example_word), 400);
  };

  const handleAnswer = (id: number) => {
    if (answered !== null) return;
    setAnswered(id);
    const correct = id === question.correct.id;
    const add = correct ? 10 : 0;
    if (correct) { playSuccess(); setScore((s) => s + 10); addPoints(10); }
    else playError();

    timerRef.current = setTimeout(() => {
      if (questionNum >= TOTAL) {
        const finalScore = score + add;
        const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
        completeLesson({ module: 'games', lesson_id: 7, score: finalScore, stars, completed: true });
        if (stars >= 3) setCelebrate(true);
        setPhase('result');
      } else {
        const next = generateQuestion();
        setQuestion(next);
        setQuestionNum((n) => n + 1);
        setAnswered(null);
        setTimeout(() => speakHebrew(next.correct.example_word), 300);
      }
    }, 1100);
  };

  const finalStars = score >= 80 ? 3 : score >= 50 ? 2 : 1;
  const q = question;

  return (
    <div className="flex flex-col gap-4">
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <AnimatePresence mode="wait">

        {/* ── INTRO ── */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 text-center py-4">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}
              className="text-8xl">🔤</motion.div>
            <h2 className="text-2xl font-black text-white">La première lettre</h2>
            <p className="text-white/70 text-base leading-relaxed">
              Un emoji et sa translittération s'affichent. Choisis la <strong className="text-white">lettre hébraïque</strong> qui commence ce mot !
            </p>
            <div className="glass rounded-3xl p-4 w-full text-left space-y-2">
              <p className="text-white/80 text-sm">📝 <strong>10 questions</strong></p>
              <p className="text-white/80 text-sm">🔊 Appuie sur l'emoji pour écouter le mot</p>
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

            {/* Emoji + word display */}
            <motion.div key={q.correct.id}
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 280 }}
              className="glass rounded-4xl p-7 flex flex-col items-center gap-3">
              <p className="text-white/60 text-sm font-bold">Quelle lettre commence ce mot ?</p>
              <button onClick={() => speakHebrew(q.correct.example_word)} className="cursor-pointer select-none flex flex-col items-center gap-2">
                <span className="text-7xl">{q.correct.emoji}</span>
                <span className="text-white/70 font-mono text-lg tracking-widest">{q.correct.example_word_transliteration}</span>
                <span className="text-white/40 text-sm italic">{q.correct.example_word_meaning}</span>
              </button>
              <p className="text-white/30 text-xs">🔊 Appuie sur l'emoji pour écouter</p>
            </motion.div>

            {/* 4 letter options */}
            <div className="grid grid-cols-2 gap-3">
              {q.options.map((opt) => {
                let cls = 'bg-white/10 border-white/30';
                if (answered !== null) {
                  if (opt.id === q.correct.id) cls = 'bg-emerald-400/20 border-emerald-400';
                  else if (opt.id === answered) cls = 'bg-red-400/20 border-red-400';
                }
                return (
                  <motion.button key={opt.id}
                    whileTap={answered === null ? { scale: 0.92 } : {}}
                    onClick={() => handleAnswer(opt.id)}
                    disabled={answered !== null}
                    className={`rounded-3xl border-2 p-5 flex flex-col items-center gap-1 transition-all ${cls}`}>
                    <span className="hebrew-text font-black"
                      style={{ fontSize: '3.5rem', color: opt.color, lineHeight: 1 }} dir="rtl">
                      {opt.letter}
                    </span>
                    <span className="text-white/60 text-xs font-bold">{opt.name}</span>
                    <span className="text-white/40 text-xs">{opt.phonetic}</span>
                  </motion.button>
                );
              })}
            </div>

            {answered !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg text-center ${answered === q.correct.id ? 'text-emerald-300' : 'text-red-300'}`}>
                {answered === q.correct.id
                  ? `✅ Exact ! ${q.correct.example_word_transliteration} commence par ${q.correct.name}`
                  : `❌ C'était ${q.correct.name} (${q.correct.letter})`}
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
              {finalStars === 3 ? '🚀 Tu reconnais les lettres parfaitement !' : finalStars === 2 ? '💪 Bien joué ! Continue !' : '📚 Revois l\'alphabet et réessaie !'}
            </p>
            <Button variant="yellow" size="md" fullWidth icon="🔄" onClick={startGame}>Rejouer</Button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
