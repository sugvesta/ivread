import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

export default function OnboardingPage() {
  const [name, setName] = useState('');
  const { user, setUser } = useStore();

  const confirm = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setUser({ ...user, name: trimmed });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-6 max-w-sm mx-auto text-center"
    >
      <p className="text-6xl mb-4">👋</p>
      <h1 className="text-3xl font-black text-white mb-2">Bienvenue !</h1>
      <p className="text-white/60 mb-8 text-base">
        Comment tu t'appelles ?
      </p>

      <input
        className="w-full bg-white/15 text-white font-bold rounded-2xl px-5 py-4 text-lg border border-white/20 outline-none placeholder-white/30 focus:border-yellow-400 transition-colors mb-4"
        placeholder="Ton prénom…"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && confirm()}
        autoFocus
        maxLength={24}
      />

      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={confirm}
        disabled={!name.trim()}
        className="w-full bg-yellow-400 text-slate-900 font-black text-lg rounded-2xl py-4 disabled:opacity-40 transition-opacity"
      >
        Commencer →
      </motion.button>
    </motion.div>
  );
}
