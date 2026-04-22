import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LetterRecognitionGame from '../components/games/LetterRecognitionGame';
import MemoryCardGame from '../components/games/MemoryCardGame';
import BuildTheWordGame from '../components/games/BuildTheWordGame';
import SpeedChallengeGame from '../components/games/SpeedChallengeGame';
import VocabularyGame from '../components/games/VocabularyGame';
import TrueOrFalseGame from '../components/games/TrueOrFalseGame';
import FirstLetterGame from '../components/games/FirstLetterGame';
import Button from '../components/ui/Button';

const GAMES = [
  {
    id: 'recognition',
    name: 'Reconnais la lettre',
    emoji: '👂',
    description: 'Entends le nom d’une lettre → appuie sur la bonne !',
    color: 'from-rose-400 to-pink-600',
    difficulty: 'Débutant',
  },
  {
    id: 'memory',
    name: 'Jeu de mémoire',
    emoji: '🧠',
    description: 'Retourne les cartes pour associer lettres et noms !',
    color: 'from-orange-400 to-amber-500',
    difficulty: 'Débutant',
  },
  {
    id: 'build',
    name: 'Construis le mot',
    emoji: '🧩',
    description: 'Appuie sur les lettres dans le bon ordre pour épeler !',
    color: 'from-teal-400 to-cyan-600',
    difficulty: 'Intermédiaire',
  },
  {
    id: 'speed',
    name: 'Défi vitesse',
    emoji: '⚡',
    description: 'Lis un maximum de syllabes en 60 secondes !',
    color: 'from-violet-400 to-purple-700',
    difficulty: 'Avancé',
  },
  {
    id: 'vocabulary',
    name: 'Devine le mot',
    emoji: '📖',
    description: 'Vois un mot hébreu → retrouve sa signification française !',
    color: 'from-emerald-400 to-teal-600',
    difficulty: 'Débutant',
  },
  {
    id: 'trueorfalse',
    name: 'Vrai ou Faux ?',
    emoji: '🤔',
    description: "Une lettre et un nom s'affichent — est-ce correct ?",
    color: 'from-sky-400 to-blue-600',
    difficulty: 'Débutant',
  },
  {
    id: 'firstletter',
    name: 'La première lettre',
    emoji: '🔤',
    description: 'Vois un emoji → retrouve la lettre hébraïque qui commence le mot !',
    color: 'from-fuchsia-400 to-pink-600',
    difficulty: 'Intermédiaire',
  },
];

type ActiveGame = 'recognition' | 'memory' | 'build' | 'speed' | 'vocabulary' | 'trueorfalse' | 'firstletter' | null;

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-screen p-4 pt-8 max-w-lg mx-auto"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">🎮 Mini-Jeux</h1>
          <p className="text-white/60 text-sm">7 jeux pour pratiquer l'hébreu</p>
        </div>
        {activeGame && (
          <Button variant="ghost" size="sm" onClick={() => setActiveGame(null)}>← Jeux</Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!activeGame && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-4"
          >
            {GAMES.map((game, i) => (
              <motion.button
                key={game.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveGame(game.id as ActiveGame)}
                className={`w-full rounded-3xl p-5 flex items-center gap-4 bg-gradient-to-r ${game.color} shadow-xl`}
              >
                <motion.span
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  className="text-5xl"
                >
                  {game.emoji}
                </motion.span>
                <div className="flex-1 text-left">
                  <p className="text-white font-black text-lg leading-tight">{game.name}</p>
                  <p className="text-white/75 text-sm">{game.description}</p>
                  <span className="inline-block mt-1 text-xs font-bold bg-white/20 rounded-full px-2 py-0.5 text-white/80">
                    {game.difficulty}
                  </span>
                </div>
                <span className="text-white/70 text-xl">›</span>
              </motion.button>
            ))}

            {/* Tips */}
            <div className="glass rounded-3xl p-4 mt-2 text-center">
              <p className="text-white/60 text-xs font-bold mb-1">🎯 Conseils pour gagner des étoiles</p>
              <ul className="text-white/70 text-sm text-left space-y-1 mt-2">
                <li>⭐ Obtiens 3 étoiles en scorant 90 %+</li>
                <li>🔥 Joue chaque jour pour garder ta série</li>
                <li>🏆 Complète tous les jeux pour des badges !</li>
              </ul>
            </div>
          </motion.div>
        )}

        {activeGame === 'recognition' && (
          <motion.div key="recognition" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <LetterRecognitionGame />
          </motion.div>
        )}

        {activeGame === 'memory' && (
          <motion.div key="memory" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <MemoryCardGame />
          </motion.div>
        )}

        {activeGame === 'build' && (
          <motion.div key="build" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <BuildTheWordGame />
          </motion.div>
        )}

        {activeGame === 'speed' && (
          <motion.div key="speed" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <SpeedChallengeGame />
          </motion.div>
        )}

        {activeGame === 'vocabulary' && (
          <motion.div key="vocabulary" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <VocabularyGame />
          </motion.div>
        )}

        {activeGame === 'trueorfalse' && (
          <motion.div key="trueorfalse" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <TrueOrFalseGame />
          </motion.div>
        )}

        {activeGame === 'firstletter' && (
          <motion.div key="firstletter" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <FirstLetterGame />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-4" />
    </motion.div>
  );
}
