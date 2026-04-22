import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS } from '../data/hebrewData';
import { speakHebrew, stopSpeaking, playSuccess, playError } from '../utils/audio';
import LetterCard from '../components/ui/LetterCard';
import Button from '../components/ui/Button';
import CelebrationEffect from '../components/ui/CelebrationEffect';
import { useStore } from '../store/useStore';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion() {
  const shuffled = shuffle(LETTERS);
  const correct = shuffled[0];
  const options = shuffle(shuffled.slice(0, 4));
  return { correct, options };
}

type View = 'menu' | 'grid' | 'detail' | 'quiz' | 'result';
const TOTAL_QUESTIONS = 10;

export default function AlphabetPage() {
  const [view, setView] = useState<View>('menu');
  const [selected, setSelected] = useState(LETTERS[0]);
  const [filter, setFilter] = useState<'all' | 'first' | 'second'>('all');

  // Quiz state
  const [question, setQuestion] = useState(() => generateQuestion());
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const { addPoints, completeLesson } = useStore();

  useEffect(() => () => stopSpeaking(), []);

  const startQuiz = () => {
    const q = generateQuestion();
    setQuestion(q);
    setQuestionNum(1);
    setScore(0);
    setAnswered(null);
    setView('quiz');
  };

  const handleAnswer = (id: number) => {
    if (answered !== null) return;
    setAnswered(id);
    const correct = id === question.correct.id;
    const addScore = correct ? 10 : 0;
    if (correct) { playSuccess(); setScore(s => s + 10); addPoints(10); }
    else playError();

    setTimeout(() => {
      if (questionNum >= TOTAL_QUESTIONS) {
        const finalScore = score + addScore;
        const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
        completeLesson({ module: 'alphabet', lesson_id: 2, score: finalScore, stars, completed: true });
        if (stars >= 3) setCelebrate(true);
        setView('result');
      } else {
        const next = generateQuestion();
        setQuestion(next);
        setQuestionNum(n => n + 1);
        setAnswered(null);
      }
    }, 1000);
  };

  const displayed = filter === 'first' ? LETTERS.slice(0, 11) : filter === 'second' ? LETTERS.slice(11) : LETTERS;
  const finalStars = score >= 80 ? 3 : score >= 50 ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-8 max-w-2xl mx-auto pb-24"
    >
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">🔤 Alphabet hébraïque</h1>
          <p className="text-white/60 text-sm">L'Alef-Bet – 22 lettres</p>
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
              onClick={() => setView('grid')}
              className="glass rounded-3xl p-6 text-left flex items-center gap-5 border-2 border-white/20">
              <span className="text-5xl">🔍</span>
              <div>
                <p className="text-white font-black text-xl">Explorer l'alphabet</p>
                <p className="text-white/60 text-sm mt-1">Découvre les 22 lettres, leur son et des exemples</p>
              </div>
            </motion.button>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={startQuiz}
              className="rounded-3xl p-6 text-left flex items-center gap-5 border-2 border-yellow-400 bg-yellow-400/10">
              <span className="text-5xl">🎯</span>
              <div>
                <p className="text-yellow-300 font-black text-xl">Quiz des lettres</p>
                <p className="text-white/60 text-sm mt-1">Vois la lettre hébraïque et retrouve son nom – 10 questions</p>
              </div>
            </motion.button>
          </motion.div>
        )}

        {/* ── GRILLE ───────────────────────────────────────── */}
        {view === 'grid' && (
          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex gap-2 mb-5">
              {(['all', 'first', 'second'] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                    filter === f ? 'bg-white text-purple-700' : 'bg-white/20 text-white'}`}>
                  {f === 'all' ? 'Tout (22)' : f === 'first' ? 'א–כ' : 'ל–ת'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {displayed.map((letter, i) => (
                <motion.div key={letter.id}
                  initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 300 }}>
                  <LetterCard letter={letter} size="sm"
                    onClick={() => { setSelected(letter); setView('detail'); speakHebrew(letter.name_hebrew); }} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── DÉTAIL ───────────────────────────────────────── */}
        {view === 'detail' && (
          <motion.div key="detail" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }} className="flex flex-col items-center gap-5">
            <motion.div className="w-full max-w-sm rounded-4xl p-8 flex flex-col items-center gap-4 shadow-2xl"
              style={{ background: `${selected.color}25`, border: `4px solid ${selected.color}` }}>
              <span className="text-5xl">{selected.emoji}</span>
              <span className="hebrew-text font-black"
                style={{ fontSize: '8rem', color: selected.color, lineHeight: 1 }} dir="rtl">
                {selected.letter}
              </span>
              <div className="text-center">
                <p className="text-white font-black text-3xl">{selected.name}</p>
                <p className="text-white/60" dir="rtl">{selected.name_hebrew}</p>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              <div className="glass rounded-3xl p-4 text-center">
                <p className="text-white/50 text-xs mb-1">SON</p>
                <p className="text-white font-black text-lg">{selected.phonetic}</p>
                <p className="text-white/60 text-xs mt-1">{selected.sound_description}</p>
              </div>
              <div className="glass rounded-3xl p-4 text-center">
                <p className="text-white/50 text-xs mb-1">POSITION</p>
                <p className="text-white font-black text-2xl">#{selected.position}</p>
                {selected.final_form && (
                  <p className="text-white/60 text-xs mt-1">Finale : <span dir="rtl" className="hebrew-text font-black text-white/90">{selected.final_form}</span></p>
                )}
              </div>
            </div>

            <div className="glass rounded-3xl p-5 w-full max-w-sm text-center">
              <p className="text-white/50 text-xs mb-3">EXEMPLE</p>
              <p className="text-5xl">{selected.emoji}</p>
              <button onClick={() => speakHebrew(selected.example_word)} className="mt-2 cursor-pointer">
                <p className="hebrew-text font-black text-white" style={{ fontSize: '2.5rem' }} dir="rtl">
                  {selected.example_word}
                </p>
              </button>
              <p className="text-white/70 font-bold mt-1">{selected.example_word_transliteration}</p>
              <p className="text-white/50 text-sm">{selected.example_word_meaning}</p>
            </div>

            <Button variant="yellow" size="lg" icon="🔊" onClick={() => speakHebrew(selected.name_hebrew)}>
              Écouter
            </Button>
            <div className="flex gap-4">
              <Button variant="ghost" size="md" icon="◀" onClick={() => {
                const prev = LETTERS[(selected.position - 2 + 22) % 22];
                setSelected(prev); speakHebrew(prev.name_hebrew);
              }}>Préc.</Button>
              <Button variant="ghost" size="md" onClick={() => {
                const next = LETTERS[selected.position % 22];
                setSelected(next); speakHebrew(next.name_hebrew);
              }}>Suiv. ►</Button>
            </div>
          </motion.div>
        )}

        {/* ── QUIZ ─────────────────────────────────────────── */}
        {view === 'quiz' && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5">
            {/* Barre de progression */}
            <div className="w-full flex justify-between items-center">
              <span className="text-white/70 font-bold text-sm">{questionNum}/{TOTAL_QUESTIONS}</span>
              <span className="text-yellow-300 font-black text-lg">⭐ {score}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <motion.div className="h-3 bg-yellow-400 rounded-full"
                animate={{ width: `${(questionNum / TOTAL_QUESTIONS) * 100}%` }} />
            </div>

            {/* Lettre à reconnaître */}
            <motion.div key={question.correct.id}
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="glass rounded-4xl p-8 flex flex-col items-center gap-3 w-full max-w-xs"
              style={{ border: `3px solid ${question.correct.color}55` }}>
              <p className="text-white/60 text-sm font-bold">Comment s'appelle cette lettre ?</p>
              <button onClick={() => speakHebrew(question.correct.name_hebrew)} className="cursor-pointer select-none">
                <span className="hebrew-text font-black"
                  style={{ fontSize: '7rem', color: question.correct.color, lineHeight: 1 }} dir="rtl">
                  {question.correct.letter}
                </span>
              </button>
              <p className="text-white/40 text-xs">🔊 Appuie pour entendre</p>
            </motion.div>

            {/* 4 choix de noms */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {question.options.map(opt => {
                let cls = 'bg-white/10 border-white/30 text-white';
                if (answered !== null) {
                  if (opt.id === question.correct.id) cls = 'bg-emerald-400/20 border-emerald-400 text-emerald-200';
                  else if (opt.id === answered) cls = 'bg-red-400/20 border-red-400 text-red-300';
                }
                return (
                  <motion.button key={opt.id}
                    whileTap={!answered ? { scale: 0.92 } : {}}
                    onClick={() => handleAnswer(opt.id)}
                    disabled={answered !== null}
                    className={`rounded-3xl border-2 p-4 text-center font-black text-xl transition-all ${cls}`}>
                    {opt.name}
                    <p className="text-xs font-normal opacity-60 mt-1">{opt.phonetic}</p>
                  </motion.button>
                );
              })}
            </div>

            {answered !== null && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg ${answered === question.correct.id ? 'text-emerald-300' : 'text-red-300'}`}>
                {answered === question.correct.id ? '✅ Exact !' : `❌ C'était ${question.correct.name}`}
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
              <p className="text-white/50">sur {TOTAL_QUESTIONS * 10}</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < finalStars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80">
              {finalStars === 3 ? '🚀 Tu maîtrises l\'alphabet !' : finalStars === 2 ? '💪 Bien joué ! Continue !' : '📚 Revois les lettres et réessaie !'}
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

