/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  category: string;
  categoryLabel: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  tags?: string[]; // Custom tags e.g. #SQL, #Photoshop
}

export interface QuizSession {
  id: string;
  mode: 'practice' | 'simulated';
  category?: string;
  questions: Question[];
  userAnswers: Record<string, number>; // questionId -> selectedIndex
  timeRemaining: number; // in seconds, only for simulated mode
  isCompleted: boolean;
  score: number;
  totalTime: number; // in seconds
}

export interface Flashcard {
  id: string;
  category: string;
  title: string;
  front: string;
  back: string;
  notes?: string;
}

export interface ExamHistoryItem {
  id: string;
  date: string;
  score: number;
  total: number;
  category: string;
  categoryLabel: string;
  mode: 'practice' | 'simulated';
  timeSpent: number; // in seconds
}

export interface UserProgress {
  completedQuizzes: {
    date: string;
    score: number;
    total: number;
    category: string;
    mode: 'practice' | 'simulated';
  }[];
  examHistory?: ExamHistoryItem[]; // Detailed history of attempts
  categoryScores: Record<string, { correct: number; total: number }>;
  streak: number;
  lastActiveDate?: string;
  weakTopics: string[];
  strongTopics: string[];
  dailyGoal?: number;
  customQuestions?: Question[];
  bookmarkedQuestionIds?: string[]; // IDs of bookmarked questions
  mistakeQuestionIds?: string[]; // Unique IDs of questions answered incorrectly
  personalNotes?: Record<string, string>; // Map of questionId -> user notes
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
