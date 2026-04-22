import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/',          emoji: '🏠', label: 'Accueil'  },
  { path: '/alphabet',  emoji: '🔤', label: 'Lettres'  },
  { path: '/nikud',     emoji: '✍️', label: 'Voyelles' },
  { path: '/syllables', emoji: '🧩', label: 'Syllabes' },
  { path: '/reading',   emoji: '📖', label: 'Lire'     },
  { path: '/games',     emoji: '🎮', label: 'Jeux'     },
  { path: '/dashboard', emoji: '⭐', label: 'Progrès'  },
];

export default function NavigationBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 safe-area-inset-bottom">
      <div className="glass border-t border-white/20 px-2 py-2">
        <div className="flex justify-around items-center max-w-xl mx-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className="tap-highlight-none"
            >
              {({ isActive }) => (
                <motion.div
                  whileTap={{ scale: 0.85 }}
                  className={`
                    flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl
                    transition-colors duration-150 min-w-[3rem]
                    ${isActive ? 'bg-white/25' : 'hover:bg-white/10'}
                  `}
                >
                  <motion.span
                    animate={isActive ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="text-xl leading-none"
                  >
                    {item.emoji}
                  </motion.span>
                  <span
                    className={`text-[9px] font-bold leading-none ${
                      isActive ? 'text-white' : 'text-white/60'
                    }`}
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="w-1 h-1 rounded-full bg-yellow-400"
                    />
                  )}
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
