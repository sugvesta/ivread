import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import { DndProvider } from 'react-dnd';

import NavigationBar from './components/ui/NavigationBar';
import HomePage from './pages/HomePage';
import AlphabetPage from './pages/AlphabetPage';
import NikudPage from './pages/NikudPage';
import SyllablePage from './pages/SyllablePage';
import ReadingPage from './pages/ReadingPage';
import GamesPage from './pages/GamesPage';
import DashboardPage from './pages/DashboardPage';
import OnboardingPage from './pages/OnboardingPage';
import { useStore } from './store/useStore';

// Use TouchBackend on mobile, HTML5 on desktop
const isMobile = window.matchMedia('(pointer: coarse)').matches;
const DndBackend = isMobile ? TouchBackend : HTML5Backend;
const dndOptions = isMobile ? { enableMouseEvents: true } : {};

export default function App() {
  const { user } = useStore();
  const needsOnboarding = !user.name.trim() || user.name.trim() === 'Student';

  return (
    <DndProvider backend={DndBackend} options={dndOptions}>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          {needsOnboarding ? (
            <AnimatePresence>
              <OnboardingPage key="onboarding" />
            </AnimatePresence>
          ) : (
            <>
              <main className="flex-1 pb-24">
                <AnimatePresence mode="wait">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/alphabet" element={<AlphabetPage />} />
                    <Route path="/nikud" element={<NikudPage />} />
                    <Route path="/syllables" element={<SyllablePage />} />
                    <Route path="/reading" element={<ReadingPage />} />
                    <Route path="/games" element={<GamesPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </AnimatePresence>
              </main>
              <NavigationBar />
            </>
          )}
        </div>
      </BrowserRouter>
    </DndProvider>
  );
}
