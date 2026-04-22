import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS, WORDS, SENTENCES } from '../data/hebrewData';
import { speakHebrew, playSuccess, playError, stopSpeaking } from '../utils/audio';
import Button from '../components/ui/Button';
import StarRating from '../components/ui/StarRating';
import CelebrationEffect from '../components/ui/CelebrationEffect';
import { useStore } from '../store/useStore';

type Level = 1 | 2 | 3 | 4 | 5;

const LEVEL_META = [
  { level: 1 as Level, label: 'Lettres',          emoji: '🔤', sub: 'Identifier les lettres isolées',       color: 'from-rose-400 to-pink-600' },
  { level: 2 as Level, label: 'Lettres + voyelles', emoji: '✍️', sub: 'Lire les lettres avec voyelles',       color: 'from-orange-400 to-amber-500' },
  { level: 3 as Level, label: 'Syllabes',          emoji: '🧩', sub: 'Combiner lettre et voyelle',            color: 'from-yellow-400 to-lime-500' },
  { level: 4 as Level, label: 'Mots',              emoji: '📝', sub: 'Lire des mots hébraïques simples',       color: 'from-teal-400 to-cyan-600' },
  { level: 5 as Level, label: 'Phrases',           emoji: '📖', sub: 'Lire de courtes phrases',               color: 'from-violet-400 to-purple-700' },
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildOptions(correct: string, pool: string[]) {
  const distractors = shuffle(pool.filter((x) => x !== correct)).slice(0, 3);
  return shuffle([correct, ...distractors]);
}

type View = 'menu' | 'lesson' | 'result';

export default function ReadingPage() {
  const [view, setView] = useState<View>('menu');
  const [level, setLevel] = useState<Level>(1);
  const [items, setItems] = useState<{ text: string; meaning?: string; emoji?: string }[]>([]);
  const [idx, setIdx] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [answered, setAnswered] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const { addPoints, completeLesson } = useStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const TOTAL = 8;

  const buildLesson = (lvl: Level) => {
    if (lvl === 1 || lvl === 2) {
      const pool = shuffle(LETTERS).slice(0, 8);
      return pool.map((l) => ({ text: l.letter, meaning: l.name, emoji: l.emoji }));
    }
    if (lvl === 3) {
      const syls = [
        { text: 'בַ', meaning: 'ba' }, { text: 'מִ', meaning: 'mi' },
        { text: 'לָ', meaning: 'la' }, { text: 'נֵ', meaning: 'ne' },
        { text: 'שִׁ', meaning: 'shi' }, { text: 'תַּ', meaning: 'ta' },
        { text: 'דָּ', meaning: 'da' }, { text: 'רֶ', meaning: 're' },
      ];
      return shuffle(syls);
    }
    if (lvl === 4) {
      return shuffle(WORDS).slice(0, 8).map((w) => ({ text: w.word, meaning: w.meaning, emoji: w.emoji }));
    }
    // lvl 5
    return shuffle(SENTENCES).slice(0, 8).map((s) => ({ text: s.sentence, meaning: s.meaning, emoji: s.emoji }));
  };

  const startLesson = (lvl: Level) => {
    setLevel(lvl);
    const lessonItems = buildLesson(lvl);
    setItems(lessonItems);
    setIdx(0);
    setScore(0);
    setAnswered(null);
    const current = lessonItems[0];
    const meanings = lessonItems.map((i) => i.meaning ?? '');
    setOptions(buildOptions(current.meaning ?? '', meanings));
    setView('lesson');
    timerRef.current = setTimeout(() => speakHebrew(current.text), 400);
  };

  const handleAnswer = (opt: string) => {
    if (answered !== null) return;
    setAnswered(opt);
    const correct = opt === items[idx].meaning;
    if (correct) {
      playSuccess();
      setScore((s) => s + 10);
      addPoints(10);
    } else {
      playError();
    }

    timerRef.current = setTimeout(() => {
      const nextIdx = idx + 1;
      if (nextIdx >= TOTAL) {
        const finalScore = score + (correct ? 10 : 0);
        const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;
        completeLesson({ module: 'reading', lesson_id: level, score: finalScore, stars, completed: true });
        if (stars === 3) setCelebrate(true);
        setView('result');
        return;
      }
      setIdx(nextIdx);
      setAnswered(null);
      const next = items[nextIdx];
      const meanings = items.map((i) => i.meaning ?? '');
      setOptions(buildOptions(next.meaning ?? '', meanings));
      speakHebrew(next.text);
    }, 1300);
  };

  const finalScore = score;
  const stars = finalScore >= 80 ? 3 : finalScore >= 50 ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-8 max-w-lg mx-auto"
    >
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">📖 Lecture guidée</h1>
          <p className="text-white/60 text-sm">5 niveaux de difficulté</p>
        </div>
        {view !== 'menu' && (
          <Button variant="ghost" size="sm" onClick={() => setView('menu')}>← Menu</Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-3">
            {LEVEL_META.map((meta, i) => (
              <motion.button
                key={meta.level}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => startLesson(meta.level)}
                className={`w-full rounded-3xl p-4 flex items-center gap-4 bg-gradient-to-r ${meta.color} shadow-lg`}
              >
                <span className="text-4xl">{meta.emoji}</span>
                <div className="flex-1 text-left">
                  <p className="text-white font-black text-lg">Niveau {meta.level} : {meta.label}</p>
                  <p className="text-white/75 text-sm">{meta.sub}</p>
                </div>
                <span className="text-white/70 text-xl">›</span>
              </motion.button>
            ))}
          </motion.div>
        )}

        {view === 'lesson' && items.length > 0 && (
          <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-5">
            <div className="flex justify-between w-full">
              <span className="text-white/70 font-bold">{idx + 1}/{TOTAL}</span>
              <span className="text-yellow-300 font-bold">⭐ {score}</span>
            </div>

            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div className="h-2 bg-yellow-400 rounded-full" animate={{ width: `${((idx + 1) / TOTAL) * 100}%` }} />
            </div>

            {/* Hebrew text card */}
            <motion.div
              key={idx}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass rounded-3xl p-6 text-center w-full"
            >
              <p className="text-white/50 text-xs mb-3">Que signifie ce mot ?</p>
              {items[idx].emoji && <p className="text-4xl mb-2">{items[idx].emoji}</p>}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => speakHebrew(items[idx].text)}
              >
                <p
                  className="hebrew-text font-black text-white"
                  style={{ fontSize: level >= 4 ? '2.2rem' : '4rem', lineHeight: 1.2 }}
                  dir="rtl"
                >
                  {items[idx].text}
                </p>
              </motion.button>
              <p className="text-white/40 text-xs mt-3">Appuie pour entendre 🔊</p>
            </motion.div>

            {/* Answer options */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {options.map((opt) => {
                let cls = 'bg-white/10 border-white/30';
                if (answered !== null) {
                  if (opt === items[idx].meaning) cls = 'bg-emerald-400/20 border-emerald-400';
                  else if (opt === answered) cls = 'bg-red-400/20 border-red-400';
                }
                return (
                  <motion.button
                    key={opt}
                    whileTap={!answered ? { scale: 0.93 } : {}}
                    onClick={() => handleAnswer(opt)}
                    disabled={!!answered}
                    className={`
                      rounded-2xl border-2 p-3 text-white font-bold text-sm text-center
                      transition-all cursor-pointer ${cls}
                    `}
                  >
                    {opt}
                  </motion.button>
                );
              })}
            </div>

            {answered && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`font-black text-lg ${answered === items[idx].meaning ? 'text-emerald-300' : 'text-red-300'}`}
              >
                {answered === items[idx].meaning ? '✅ Correct ! +10 points' : `❌ Ça signifie « ${items[idx].meaning} »`}
              </motion.p>
            )}
          </motion.div>
        )}

        {view === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center"
          >
            <div className="text-7xl">{stars === 3 ? '🏆' : stars === 2 ? '🥈' : '🥉'}</div>
            <h2 className="text-3xl font-black text-white">Niveau {level} terminé !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <StarRating count={stars} size="lg" />
              <p className="text-5xl font-black text-yellow-300">{finalScore}</p>
              <p className="text-white/60">sur {TOTAL * 10} points</p>
            </div>
            <p className="text-white/80 text-lg">
              {stars === 3 ? '🎉 Parfait ! Essaie le niveau suivant !' : '💪 Bien joué ! Entraîne-toi encore pour améliorer ton score !'}
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" size="md" icon="🔄" onClick={() => startLesson(level)}>Réessayer</Button>
              {level < 5 && (
                <Button variant="yellow" size="md" icon="►" onClick={() => startLesson((level + 1) as Level)}>
                  Niveau {level + 1} !
                </Button>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={() => setView('menu')}>← Retour au menu</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-4" />
    </motion.div>
  );
}
