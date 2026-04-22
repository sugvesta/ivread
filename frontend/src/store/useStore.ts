import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState, UserProfile, LessonProgress, Achievement } from '../types';

const LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 520, 730, 990];

function computeLevel(points: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (points >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: {
        id: 1,
        name: '',
        avatar: 'owl',
        points: 0,
        level: 1,
        streak: 0,
      },
      progress: [],
      achievements: [],
      totalStars: 0,

      setUser: (user: UserProfile) => set({ user }),

      addPoints: (pts: number) =>
        set((state) => {
          const newPoints = state.user.points + pts;
          return {
            user: {
              ...state.user,
              points: newPoints,
              level: computeLevel(newPoints),
            },
          };
        }),

      completeLesson: (lesson: LessonProgress) =>
        set((state) => {
          const existing = state.progress.findIndex(
            (p) => p.module === lesson.module && p.lesson_id === lesson.lesson_id
          );
          const updated = [...state.progress];
          if (existing >= 0) {
            if (lesson.score > updated[existing].score) {
              updated[existing] = lesson;
            }
          } else {
            updated.push(lesson);
          }
          const totalStars = updated.reduce((sum, p) => sum + p.stars, 0);
          const totalPoints = updated.reduce((sum, p) => sum + p.score, 0);
          return {
            progress: updated,
            totalStars,
            user: {
              ...state.user,
              points: totalPoints,
              level: computeLevel(totalPoints),
            },
          };
        }),

      addAchievement: (a: Achievement) =>
        set((state) => {
          const exists = state.achievements.some((x) => x.badge_id === a.badge_id);
          if (exists) return state;
          return { achievements: [...state.achievements, a] };
        }),

      updateStreak: () =>
        set((state) => ({
          user: { ...state.user, streak: state.user.streak + 1 },
        })),
    }),
    {
      name: 'ivread-store',
    }
  )
);
