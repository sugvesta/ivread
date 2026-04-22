import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDrag, useDrop } from 'react-dnd';
import { LETTERS, VOWELS, SYLLABLES } from '../data/hebrewData';
import { speakHebrew, playSuccess, playError } from '../utils/audio';
import Button from '../components/ui/Button';
import CelebrationEffect from '../components/ui/CelebrationEffect';
import { useStore } from '../store/useStore';

const DND_TYPE = 'VOWEL_TOKEN';

// ─── Draggable vowel tile ─────────────────────────────────────────────────────
function VowelToken({ vowel }: { vowel: typeof VOWELS[0] }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: DND_TYPE,
    item: { vowel },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  }));

  return (
    <motion.div
      ref={drag as unknown as React.Ref<HTMLDivElement>}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => speakHebrew(vowel.display_with_bet)}
      style={{
        opacity: isDragging ? 0.4 : 1,
        cursor: 'grab',
        background: vowel.color + '30',
        borderColor: vowel.color,
      }}
      className="
        border-2 rounded-2xl px-4 py-3 flex flex-col items-center gap-0.5
        select-none tap-highlight-none
      "
    >
      <span
        className="hebrew-text font-black"
        style={{ fontSize: '2rem', color: vowel.color, lineHeight: 1 }}
        dir="rtl"
      >
        {vowel.display_with_bet}
      </span>
      <span className="text-white/60 text-xs font-bold">{vowel.name}</span>
      <span className="text-white/40 text-[10px]">{vowel.sound}</span>
    </motion.div>
  );
}

// ─── Droppable letter zone ────────────────────────────────────────────────────
function LetterDropZone({
  letter,
  droppedVowel,
  onDrop,
  isCorrect,
}: {
  letter: typeof LETTERS[0];
  droppedVowel: typeof VOWELS[0] | null;
  onDrop: (vowel: typeof VOWELS[0]) => void;
  isCorrect: boolean | null;
}) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: DND_TYPE,
    drop: (item: { vowel: typeof VOWELS[0] }) => onDrop(item.vowel),
    collect: (monitor) => ({ isOver: monitor.isOver() }),
  }));

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        ref={drop as unknown as React.Ref<HTMLDivElement>}
        animate={isOver ? { scale: 1.1 } : { scale: 1 }}
        className={`
          w-28 h-28 rounded-3xl flex items-center justify-center
          border-3 border-dashed transition-all duration-200 border-2
          ${isOver ? 'bg-purple-400/30 border-purple-300' : ''}
          ${isCorrect === true ? 'bg-emerald-400/20 border-emerald-400' : ''}
          ${isCorrect === false ? 'bg-red-400/20 border-red-400' : ''}
          ${isCorrect === null && !isOver ? 'bg-white/10 border-white/30' : ''}
        `}
      >
        {droppedVowel ? (
          <span
            className="hebrew-text font-black"
            style={{ fontSize: '3.5rem', color: letter.color, lineHeight: 1 }}
            dir="rtl"
          >
            {letter.letter + droppedVowel.symbol}
          </span>
        ) : (
          <span
            className="hebrew-text font-black text-white/50"
            style={{ fontSize: '3.5rem', lineHeight: 1 }}
            dir="rtl"
          >
            {letter.letter}
          </span>
        )}
      </motion.div>

      <p className="text-white/60 text-xs">
        Dépose une voyelle ici
      </p>
      {isOver && <p className="text-purple-300 text-xs font-bold animate-pulse">Lâche ici !</p>}
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

type View = 'explore' | 'exercise';

export default function SyllablePage() {
  const [view, setView] = useState<View>('explore');

  // Explore state
  const [selectedLetter, setSelectedLetter] = useState(LETTERS[1]); // ב
  const [droppedVowel, setDroppedVowel] = useState<typeof VOWELS[0] | null>(null);

  // Exercise state
  const [targetSyllable, setTargetSyllable] = useState(() => SYLLABLES[0]);
  const [exerciseDropped, setExerciseDropped] = useState<typeof VOWELS[0] | null>(null);
  const [exResult, setExResult] = useState<boolean | null>(null);
  const [exScore, setExScore] = useState(0);
  const [exQuestion, setExQuestion] = useState(1);
  const [celebrate, setCelebrate] = useState(false);

  const { addPoints, completeLesson } = useStore();

  const handleExploreDrop = (vowel: typeof VOWELS[0]) => {
    setDroppedVowel(vowel);
    speakHebrew(selectedLetter.letter + vowel.symbol);
  };

  const nextExercise = () => {
    const next = SYLLABLES[Math.floor(Math.random() * SYLLABLES.length)];
    setTargetSyllable(next);
    setExerciseDropped(null);
    setExResult(null);
    setExQuestion((q) => q + 1);
    speakHebrew(next.combined);
  };

  const handleExerciseDrop = (vowel: typeof VOWELS[0]) => {
    setExerciseDropped(vowel);
    const correct = vowel.symbol === targetSyllable.vowel;
    setExResult(correct);
    if (correct) {
      playSuccess();
      setExScore((s) => s + 10);
      addPoints(10);
      speakHebrew(targetSyllable.combined);
    } else {
      playError();
    }
    setTimeout(() => {
      if (exQuestion >= 8) {
        const finalScore = exScore + (correct ? 10 : 0);
        const stars = finalScore >= 70 ? 3 : finalScore >= 40 ? 2 : 1;
        completeLesson({ module: 'syllables', lesson_id: 1, score: finalScore, stars, completed: true });
        if (stars >= 2) setCelebrate(true);
        setView('explore');
        setExScore(0);
        setExQuestion(1);
        return;
      }
      nextExercise();
    }, 1400);
  };

  const startExercise = () => {
    const first = SYLLABLES[Math.floor(Math.random() * SYLLABLES.length)];
    setTargetSyllable(first);
    setExerciseDropped(null);
    setExResult(null);
    setExScore(0);
    setExQuestion(1);
    setView('exercise');
    setTimeout(() => speakHebrew(first.combined), 400);
  };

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
          <h1 className="text-2xl font-black text-white">🧩 Constructeur de syllabes</h1>
          <p className="text-white/60 text-sm">Combine lettres et voyelles</p>
        </div>
        {view === 'exercise' && (
          <Button variant="ghost" size="sm" onClick={() => setView('explore')}>← Retour</Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === 'explore' && (
          <motion.div key="explore" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-5">

            {/* Letter selector */}
            <div>
              <p className="text-white/70 text-sm font-bold mb-2">1. Choisis une lettre :</p>
              <div className="flex gap-2 flex-wrap" dir="rtl">
                {LETTERS.slice(0, 10).map((letter) => (
                  <motion.button
                    key={letter.id}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setSelectedLetter(letter);
                      setDroppedVowel(null);
                    }}
                    className={`
                      hebrew-text font-black rounded-2xl w-12 h-12 flex items-center justify-center
                      transition-all border-2
                      ${selectedLetter.id === letter.id ? 'bg-purple-500 border-purple-300' : 'bg-white/15 border-white/20'}
                    `}
                    style={{ fontSize: '1.8rem', color: selectedLetter.id === letter.id ? 'white' : letter.color }}
                  >
                    {letter.letter}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Drop zone */}
            <div>
              <p className="text-white/70 text-sm font-bold mb-3">2. Fais glisser une voyelle sur la lettre :</p>
              <div className="flex justify-center">
                <LetterDropZone
                  letter={selectedLetter}
                  droppedVowel={droppedVowel}
                  onDrop={handleExploreDrop}
                  isCorrect={null}
                />
              </div>
              {droppedVowel && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center mt-3"
                >
                  <p className="text-white/70 text-sm">
                    <span className="font-black text-white">{selectedLetter.name}</span> + <span className="font-black text-white">{droppedVowel.name}</span> = 
                    <span className="font-black text-yellow-300 ml-1">"{selectedLetter.phonetic.split('/')[0].trim()}{droppedVowel.sound}"</span>
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="🔊"
                    onClick={() => speakHebrew(selectedLetter.letter + droppedVowel.symbol)}
                    className="mt-2"
                  >
                    Écouter !
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Vowel tokens to drag */}
            <div>
              <p className="text-white/70 text-sm font-bold mb-2">Voyelles (glisse-en une):</p>
              <div className="flex flex-wrap gap-2">
                {VOWELS.slice(0, 6).map((vowel) => (
                  <VowelToken key={vowel.id} vowel={vowel} />
                ))}
              </div>
            </div>

            {/* Syllable examples */}
            <div className="glass rounded-3xl p-4">
              <p className="text-white/60 text-xs mb-3 font-bold">SYLLABES EXEMPLES</p>
              <div className="flex flex-wrap gap-3" dir="rtl">
                {SYLLABLES.slice(0, 6).map((s) => (
                  <motion.button
                    key={s.combined}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => speakHebrew(s.combined)}
                    className="glass rounded-2xl px-3 py-2 flex flex-col items-center"
                  >
                    <span className="hebrew-text font-black text-white" style={{ fontSize: '2rem' }}>{s.combined}</span>
                    <span className="text-white/50 text-xs">{s.pronunciation}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <Button variant="success" size="lg" fullWidth icon="🎯" onClick={startExercise}>
              S’entraîner !
            </Button>
          </motion.div>
        )}

        {view === 'exercise' && (
          <motion.div key="exercise" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-5">
            <div className="flex justify-between w-full">
              <span className="text-white/70 font-bold">{exQuestion}/8</span>
              <span className="text-yellow-300 font-bold">⭐ {exScore}</span>
            </div>

            <div className="glass rounded-3xl p-5 text-center w-full">
              <p className="text-white/60 text-sm mb-2">Fais glisser la bonne voyelle pour former cette syllabe :</p>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => speakHebrew(targetSyllable.combined)}
              >
                <span
                  className="hebrew-text font-black text-white"
                  style={{ fontSize: '5rem', lineHeight: 1 }}
                  dir="rtl"
                >
                  {targetSyllable.combined}
                </span>
              </motion.button>
              <p className="text-white/50 text-sm mt-1">"{targetSyllable.pronunciation}" – appuie pour entendre 🔊</p>
              <p className="text-white/40 text-xs">
                Lettre : <strong className="text-white/60">{targetSyllable.letterName}</strong> + Voyelle : <strong className="text-white/60">?</strong>
              </p>
            </div>

            {/* Target letter drop zone */}
            <div className="flex justify-center">
              <LetterDropZone
                letter={LETTERS.find((l) => l.letter === targetSyllable.letter) || LETTERS[1]}
                droppedVowel={exerciseDropped}
                onDrop={handleExerciseDrop}
                isCorrect={exResult}
              />
            </div>

            {exResult !== null && (
              <p className={`font-black text-lg ${exResult ? 'text-emerald-300' : 'text-red-300'}`}>
                {exResult ? '✅ Correct !' : `❌ La voyelle était ${targetSyllable.vowelName}`}
              </p>
            )}

            {/* Vowel options */}
            <div>
              <p className="text-white/60 text-sm mb-2 text-center">Fais glisser une voyelle sur la lettre :</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {shuffle(VOWELS).slice(0, 4).map((v) => (
                  <VowelToken key={v.id} vowel={v} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-4" />
    </motion.div>
  );
}
