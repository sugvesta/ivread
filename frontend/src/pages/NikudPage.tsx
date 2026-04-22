import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VOWELS } from '../data/hebrewData';
import { speakHebrew, playSuccess, playError, stopSpeaking } from '../utils/audio';
import Button from '../components/ui/Button';
import CelebrationEffect from '../components/ui/CelebrationEffect';
import { useStore } from '../store/useStore';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion() {
  const correct = VOWELS[Math.floor(Math.random() * VOWELS.length)];
  const distractors = shuffle(VOWELS.filter(v => v.id !== correct.id)).slice(0, 3);
  const options = shuffle([correct, ...distractors]);
  return { correct, options };
}

type View = 'menu' | 'learn' | 'quiz' | 'result';
const TOTAL = 8;

export default function NikudPage() {
  const [view, setView] = useState<View>('menu');

  // Learn state
  const [learnIdx, setLearnIdx] = useState(0);

  // Quiz state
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

  const startQuiz = () => {
    const q = generateQuestion();
    setQuestion(q);
    setQuestionNum(1);
    setScore(0);
    setAnswered(null);
    setView('quiz');
    setTimeout(() => speakHebrew(q.correct.example_with_bet), 400);
  };

  const handleAnswer = (id: number) => {
    if (answered !== null) return;
    setAnswered(id);
    const correct = id === question.correct.id;
    const addScore = correct ? 10 : 0;
    if (correct) { playSuccess(); setScore(s => s + 10); addPoints(10); }
    else playError();

    timerRef.current = setTimeout(() => {
      if (questionNum >= TOTAL) {
        const finalScore = score + addScore;
        const stars = finalScore >= 70 ? 3 : finalScore >= 40 ? 2 : 1;
        completeLesson({ module: 'nikud', lesson_id: 1, score: finalScore, stars, completed: true });
        if (stars >= 3) setCelebrate(true);
        setView('result');
      } else {
        const next = generateQuestion();
        setQuestion(next);
        setQuestionNum(n => n + 1);
        setAnswered(null);
        setTimeout(() => speakHebrew(next.correct.example_with_bet), 200);
      }
    }, 1100);
  };

  const currentVowel = VOWELS[learnIdx];
  const finalStars = score >= 70 ? 3 : score >= 40 ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-8 max-w-lg mx-auto pb-24"
    >
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">✍️ Voyelles (Nikoud)</h1>
          <p className="text-white/60 text-sm">Les 8 signes vocaliques</p>
        </div>
        {view !== 'menu' && (
          <Button variant="ghost" size="sm" onClick={() => setView('menu')}>← Menu</Button>
        )}
      </div>

      <AnimatePresence mode="wait">

        {/* ── MENU ─────────────────────────────────────────── */}
        {view === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col gap-4">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setLearnIdx(0); setView('learn'); }}
              className="glass rounded-3xl p-6 text-left flex items-center gap-5 border-2 border-white/20">
              <span className="text-5xl">📖</span>
              <div>
                <p className="text-white font-black text-xl">Apprendre les voyelles</p>
                <p className="text-white/60 text-sm mt-1">Découvre les 8 signes vocaliques avec sons et exemples</p>
              </div>
            </motion.button>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={startQuiz}
              className="rounded-3xl p-6 text-left flex items-center gap-5 border-2 border-yellow-400 bg-yellow-400/10">
              <span className="text-5xl">🎮</span>
              <div>
                <p className="text-yellow-300 font-black text-xl">Quiz des voyelles</p>
                <p className="text-white/60 text-sm mt-1">Vois le signe vocalique et retrouve son son – 8 questions</p>
              </div>
            </motion.button>
          </motion.div>
        )}

        {/* ── APPRENDRE – carousel flashcards ──────────────── */}
        {view === 'learn' && (
          <motion.div key="learn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5">

            {/* Dots de progression */}
            <div className="flex gap-2 items-center">
              {VOWELS.map((_, i) => (
                <button key={i} onClick={() => setLearnIdx(i)}
                  className="transition-all"
                  style={{
                    width: i === learnIdx ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: i === learnIdx ? VOWELS[i].color : 'rgba(255,255,255,0.3)',
                  }} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={currentVowel.id}
                initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full glass rounded-4xl p-6 flex flex-col items-center gap-4"
                style={{ border: `3px solid ${currentVowel.color}` }}>

                {/* Grand signe vocalique cliquable */}
                <button onClick={() => speakHebrew(currentVowel.example_with_bet)} className="cursor-pointer select-none">
                  <span className="hebrew-text font-black"
                    style={{ fontSize: '8rem', color: currentVowel.color, lineHeight: 1 }} dir="rtl">
                    {currentVowel.display_with_bet}
                  </span>
                </button>

                <div className="text-center">
                  <p className="text-white font-black text-2xl">{currentVowel.name}</p>
                  <p className="text-white/60 text-sm" dir="rtl">{currentVowel.name_hebrew}</p>
                </div>

                {/* Son */}
                <div className="rounded-2xl px-6 py-3 text-center w-full"
                  style={{ background: currentVowel.color + '25' }}>
                  <p className="text-3xl font-black" style={{ color: currentVowel.color }}>
                    « {currentVowel.sound} »
                  </p>
                  <p className="text-white/70 text-sm mt-1">{currentVowel.sound_description}</p>
                </div>

                {/* Exemple avec Bet */}
                <div className="glass rounded-2xl p-4 text-center w-full">
                  <p className="text-white/50 text-xs mb-2">Exemple avec Bet (ב)</p>
                  <p className="hebrew-text font-black text-white" style={{ fontSize: '3.5rem' }} dir="rtl">
                    {currentVowel.example_with_bet}
                  </p>
                  <p className="text-white/60">se lit <strong>« {currentVowel.example_pronunciation} »</strong></p>
                  <p className="text-white/40 text-xs mt-1">{currentVowel.position_description}</p>
                </div>

                <Button variant="yellow" size="md" icon="🔊" onClick={() => speakHebrew(currentVowel.example_with_bet)}>
                  Écouter
                </Button>
              </motion.div>
            </AnimatePresence>

            <div className="flex gap-3 w-full">
              <Button variant="ghost" size="md" fullWidth
                onClick={() => setLearnIdx(i => Math.max(0, i - 1))}
                disabled={learnIdx === 0}>
                ◀ Préc.
              </Button>
              {learnIdx < VOWELS.length - 1 ? (
                <Button variant="success" size="md" fullWidth
                  onClick={() => setLearnIdx(i => i + 1)}>
                  Suiv. ►
                </Button>
              ) : (
                <Button variant="yellow" size="md" fullWidth icon="🎮" onClick={startQuiz}>
                  Faire le quiz !
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {/* ── QUIZ ─────────────────────────────────────────── */}
        {view === 'quiz' && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5">

            <div className="w-full flex justify-between items-center">
              <span className="text-white/70 font-bold text-sm">{questionNum}/{TOTAL}</span>
              <span className="text-yellow-300 font-black text-lg">⭐ {score}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <motion.div className="h-3 bg-yellow-400 rounded-full"
                animate={{ width: `${(questionNum / TOTAL) * 100}%` }} />
            </div>

            {/* Signe à reconnaître */}
            <motion.div key={question.correct.id}
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="glass rounded-4xl p-8 flex flex-col items-center gap-3 w-full"
              style={{ border: `3px solid ${question.correct.color}55` }}>
              <p className="text-white/60 text-sm font-bold">Quel son fait cette voyelle ?</p>
              <button onClick={() => speakHebrew(question.correct.example_with_bet)} className="cursor-pointer select-none">
                <span className="hebrew-text font-black"
                  style={{ fontSize: '7rem', color: question.correct.color, lineHeight: 1 }} dir="rtl">
                  {question.correct.display_with_bet}
                </span>
              </button>
              <p className="text-white/40 text-xs">🔊 Appuie pour entendre</p>
            </motion.div>

            {/* 4 choix */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {question.options.map(opt => {
                let cls = 'bg-white/10 border-white/30';
                if (answered !== null) {
                  if (opt.id === question.correct.id) cls = 'bg-emerald-400/20 border-emerald-400';
                  else if (opt.id === answered) cls = 'bg-red-400/20 border-red-400';
                }
                return (
                  <motion.button key={opt.id}
                    whileTap={!answered ? { scale: 0.92 } : {}}
                    onClick={() => handleAnswer(opt.id)}
                    disabled={answered !== null}
                    className={`rounded-3xl border-2 p-4 flex flex-col items-center gap-1 transition-all ${cls}`}>
                    <span className="hebrew-text font-black"
                      style={{ fontSize: '2.5rem', color: opt.color, lineHeight: 1 }} dir="rtl">
                      {opt.display_with_bet}
                    </span>
                    <span className="text-white font-black text-sm">{opt.name}</span>
                    <span className="text-white/50 text-xs">« {opt.sound} »</span>
                  </motion.button>
                );
              })}
            </div>

            {answered !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg ${answered === question.correct.id ? 'text-emerald-300' : 'text-red-300'}`}>
                {answered === question.correct.id
                  ? '✅ Exact !'
                  : `❌ C'était le ${question.correct.name} (${question.correct.sound})`}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* ── RÉSULTAT ─────────────────────────────────────── */}
        {view === 'result' && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center">
            <div className="text-7xl">{finalStars === 3 ? '🏆' : finalStars === 2 ? '🥈' : '🥉'}</div>
            <h2 className="text-3xl font-black text-white">Quiz terminé !</h2>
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
              {finalStars === 3 ? '🚀 Tu maîtrises les voyelles !'
                : finalStars === 2 ? '💪 Bien joué ! Continue à pratiquer !'
                : '📚 Revois les voyelles et réessaie !'}
            </p>
            <div className="flex gap-3 w-full">
              <Button variant="ghost" size="md" fullWidth onClick={() => setView('menu')}>Menu</Button>
              <Button variant="yellow" size="md" fullWidth icon="🔄" onClick={startQuiz}>Rejouer</Button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
      <div className="h-4" />
    </motion.div>
  );
}

