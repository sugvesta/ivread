import axios from 'axios';
import type { HebrewLetter, HebrewVowel, HebrewWord, HebrewSentence, Exercise, LessonProgress } from '../types';

const BASE_URL = '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
});

export const fetchLetters = async (): Promise<HebrewLetter[]> => {
  const res = await api.get('/letters/');
  return res.data;
};

export const fetchVowels = async (): Promise<HebrewVowel[]> => {
  const res = await api.get('/vowels/');
  return res.data;
};

export const fetchWords = async (level?: number): Promise<HebrewWord[]> => {
  const params = level ? { level } : {};
  const res = await api.get('/words/', { params });
  return res.data;
};

export const fetchSentences = async (level?: number): Promise<HebrewSentence[]> => {
  const params = level ? { level } : {};
  const res = await api.get('/sentences/', { params });
  return res.data;
};

export const fetchExercise = async (level: number): Promise<Exercise> => {
  const res = await api.get(`/exercise/${level}`);
  return res.data;
};

export const submitProgress = async (lesson: LessonProgress & { user_id: number }) => {
  const res = await api.post('/progress/', lesson);
  return res.data;
};

export const fetchUserProgress = async (userId: number) => {
  const res = await api.get(`/progress/user/${userId}/summary`);
  return res.data;
};

export const createUser = async (name: string, avatar: string) => {
  const res = await api.post('/progress/user', { name, avatar });
  return res.data;
};

export default api;
