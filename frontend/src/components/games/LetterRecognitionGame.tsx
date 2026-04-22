import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LETTERS } from '../../data/hebrewData';
import { speakHebrew, playSuccess, playError } from '../../utils/audio';
import { useStore } from '../../store/useStore';
import Button from '../ui/Button';
import CelebrationEffect from '../ui/CelebrationEffect';

const QUESTIONS_PER_GAME = 10;

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion() {
  const shuffled = shuffle(LETTERS);
  const correct = shuffled[0];
  const options = shuffle(shuffled.slice(0, 4)).map((l) => ({
    id: l.id,
    letter: l.letter,
    name: l.name,
    color: l.color,
    isCorrect: l.id === correct.id,
  }));
  return { correct, options };
}

type Phase = 'intro' | 'playing' | 'feedback' | 'result';

interface FeedbackState {
  correct: boolean;
  selectedId: number | null;
  correctId: number;
}

export default function LetterRecognitionGame() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [question, setQuestion] = useState(() => generateQuestion());
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  const { addPoints, completeLesson } = useStore();

  const startGame = useCallback(() => {
    setQuestion(generateQuestion());
    setQuestionNum(1);
    setScore(0);
    setFeedback(null);
    setPhase('playing');
    setTimeout(() => speakHebrew(question.correct.name), 300);
  }, []);

  const handleStart = () => startGame();

  const handleAnswer = (selectedId: number) => {
    if (phase !== 'playing') return;

    const isCorrect = question.options.find((o) => o.id === selectedId)?.isCorrect ?? false;

    if (isCorrect) {
      playSuccess();
      setScore((s) => s + 10);
    } else {
      playError();
    }

    setFeedback({
      correct: isCorrect,
      selectedId,
      correctId: question.correct.id,
    });
    setPhase('feedback');

    setTimeout(() => {
      if (questionNum >= QUESTIONS_PER_GAME) {
        // End game
        const finalScore = score + (isCorrect ? 10 : 0);
        const stars = finalScore >= 90 ? 3 : finalScore >= 60 ? 2 : 1;
        addPoints(finalScore);
        completeLesson({ module: 'games', lesson_id: 1, score: finalScore, stars, completed: true });
        if (finalScore >= 80) setCelebrate(true);
        setPhase('result');
      } else {
        const next = generateQuestion();
        setQuestion(next);
        setQuestionNum((n) => n + 1);
        setFeedback(null);
        setPhase('playing');
        setTimeout(() => speakHebrew(next.correct.name), 200);
      }
    }, 1200);
  };

  const playCurrentLetter = () => speakHebrew(question.correct.name);

  const finalScore = score;
  const stars = finalScore >= 90 ? 3 : finalScore >= 60 ? 2 : 1;

  return (
    <div className="flex flex-col items-center gap-6 p-4 max-w-lg mx-auto">
      <CelebrationEffect active={celebrate} onComplete={() => setCelebrate(false)} />

      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center flex flex-col items-center gap-6"
          >
            <div className="text-7xl">👂</div>
            <h2 className="text-2xl font-black text-white">Reconnaissance des lettres</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-xs">
              Écoute le nom de la lettre et appuie sur la bonne lettre hébraïque !
            </p>
            <div className="glass rounded-3xl p-4 text-white/80 text-sm">
              <p>🎯 <strong>10 questions</strong></p>
              <p>⭐ Obtiens <strong>90 %+</strong> pour 3 étoiles</p>
            </div>
            <Button variant="yellow" size="lg" icon="▶️" onClick={handleStart}>
              Commencer !
            </Button>
          </motion.div>
        )}

        {(phase === 'playing' || phase === 'feedback') && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-5"
          >
            {/* Progress */}
            <div className="w-full flex justify-between items-center">
              <span className="text-white/70 font-bold text-sm">{questionNum}/{QUESTIONS_PER_GAME}</span>
              <span className="text-yellow-300 font-black text-lg">⭐ {score}</span>
            </div>

            <div className="w-full bg-white/20 rounded-full h-3">
              <motion.div
                className="h-3 bg-yellow-400 rounded-full"
                animate={{ width: `${(questionNum / QUESTIONS_PER_GAME) * 100}%` }}
              />
            </div>

            {/* Question */}
            <motion.div
              className="glass rounded-3xl p-6 text-center w-full"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
            >
              <p className="text-white/70 text-sm font-bold mb-3">Quelle lettre fait ce son…</p>
              <motion.button
                onClick={playCurrentLetter}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-5xl cursor-pointer select-none"
              >
                🔊
              </motion.button>
              <p className="text-white font-black text-2xl mt-2">{question.correct.name}</p>
              <p className="text-white/50 text-sm mt-1">Appuie sur 🔊 pour réécouter</p>
            </motion.div>

            {/* Options grid */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {question.options.map((opt) => {
                let borderColor = 'border-white/30 bg-white/10';
                if (feedback) {
                  if (opt.id === feedback.correctId) {
                    borderColor = 'border-emerald-400 bg-emerald-400/20';
                  } else if (opt.id === feedback.selectedId && !feedback.correct) {
                    borderColor = 'border-red-400 bg-red-400/20';
                  }
                }

                return (
                  <motion.button
                    key={opt.id}
                    whileHover={!feedback ? { scale: 1.05 } : {}}
                    whileTap={!feedback ? { scale: 0.95 } : {}}
                    onClick={() => handleAnswer(opt.id)}
                    disabled={!!feedback}
                    className={`
                      border-3 rounded-3xl p-4 flex flex-col items-center gap-1
                      cursor-pointer select-none tap-highlight-none
                      transition-all duration-200 border-2
                      ${borderColor}
                    `}
                  >
                    <span
                      className="hebrew-text font-bold"
                      style={{ fontSize: '3.5rem', color: opt.color, lineHeight: 1 }}
                      dir="rtl"
                    >
                      {opt.letter}
                    </span>
                    {feedback && (
                      <span className="text-xs text-white/60">{opt.name}</span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`text-xl font-black ${feedback.correct ? 'text-emerald-300' : 'text-red-300'}`}
                >
                  {feedback.correct ? '✅ Correct ! +10 points' : '❌ Pas tout à fait ! Continue !'}
                </motion.div>
              )}
            </AnimatePresence>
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
            <h2 className="text-3xl font-black text-white">Terminé !</h2>
            <div className="glass rounded-3xl p-6 w-full space-y-3">
              <p className="text-white/70">Ton score</p>
              <p className="text-6xl font-black text-yellow-300">{finalScore}</p>
              <p className="text-white/70">sur 100</p>
              <div className="flex justify-center gap-2 text-4xl mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} style={{ opacity: i < stars ? 1 : 0.3 }}>⭐</span>
                ))}
              </div>
            </div>
            <p className="text-white/80 text-lg">
              {stars === 3 ? '🎉 Incroyable ! Tu es une star !' : stars === 2 ? '👍 Super ! Continue à t’entraîner !' : '💪 Bon essai ! Entraîne-toi encore !'}
            </p>
            <Button variant="yellow" size="lg" icon="🔄" onClick={handleStart}>
              Rejouer !
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
