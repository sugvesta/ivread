// ─── Hebrew Letter ────────────────────────────────────────────────────────────
export interface HebrewLetter {
  id: number;
  letter: string;
  name: string;
  name_hebrew: string;
  phonetic: string;
  sound_description: string;
  example_word: string;
  example_word_transliteration: string;
  example_word_meaning: string;
  emoji: string;
  audio_url: string;
  color: string;
  position: number;
  final_form: string | null;
}

// ─── Vowel (Nikud) ────────────────────────────────────────────────────────────
export interface HebrewVowel {
  id: number;
  name: string;
  name_hebrew: string;
  symbol: string;
  display_with_bet: string;
  sound: string;
  sound_description: string;
  example_with_bet: string;
  example_pronunciation: string;
  position_description: string;
  audio_url: string;
  color: string;
}

// ─── Word ─────────────────────────────────────────────────────────────────────
export interface HebrewWord {
  id: number;
  word: string;
  transliteration: string;
  meaning: string;
  emoji: string;
  level: number;
  audio_url: string;
}

// ─── Sentence ─────────────────────────────────────────────────────────────────
export interface HebrewSentence {
  id: number;
  sentence: string;
  transliteration: string;
  meaning: string;
  emoji: string;
  level: number;
  audio_url: string;
}

// ─── Syllable ─────────────────────────────────────────────────────────────────
export interface Syllable {
  letter: HebrewLetter;
  vowel: HebrewVowel;
  combined: string;
  pronunciation: string;
}

// ─── User / Progress ──────────────────────────────────────────────────────────
export interface UserProfile {
  id: number;
  name: string;
  avatar: string;
  points: number;
  level: number;
  streak: number;
}

export interface LessonProgress {
  module: string;
  lesson_id: number;
  score: number;
  stars: number;
  completed: boolean;
}

export interface Achievement {
  badge_id: string;
  badge_name: string;
  badge_emoji: string;
  earned_at: string;
}

export interface AppState {
  user: UserProfile;
  progress: LessonProgress[];
  achievements: Achievement[];
  totalStars: number;
  // Actions
  setUser: (user: UserProfile) => void;
  addPoints: (pts: number) => void;
  completeLesson: (lesson: LessonProgress) => void;
  addAchievement: (a: Achievement) => void;
  updateStreak: () => void;
}

// ─── Game ──────────────────────────────────────────────────────────────────────
export type GamePhase = 'intro' | 'playing' | 'result';

export interface ExerciseOption {
  id: number;
  text: string;
  is_correct: boolean;
}

export interface Exercise {
  id: number;
  type: string;
  level: number;
  question: string;
  question_en: string;
  target: string;
  target_audio: string;
  options: ExerciseOption[];
  hint?: string | null;
}

// ─── Navigation ───────────────────────────────────────────────────────────────
export interface NavItem {
  path: string;
  label: string;
  emoji: string;
  color: string;
}
