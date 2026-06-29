/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProgress, Question } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import QuizView from './components/QuizView';
import PartAPractice from './components/PartAPractice';
import PartBPractice from './components/PartBPractice';
import CustomExams from './components/CustomExams';
import ReviewAnalytics from './components/ReviewAnalytics';
import LoginPage from './components/LoginPage';
import { BookOpen, Cpu, Sparkles, BookOpenCheck } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { loadUserProgress, saveUserProgress } from './firebase/db';
import { signOut } from './firebase/auth';

const INITIAL_PROGRESS: UserProgress = {
  completedQuizzes: [],
  examHistory: [],
  categoryScores: {
    hardware: { correct: 0, total: 0 },
    network: { correct: 0, total: 0 },
    programming: { correct: 0, total: 0 },
    database: { correct: 0, total: 0 },
    education_vocational: { correct: 0, total: 0 },
    math_parta: { correct: 0, total: 0 },
    thai_parta: { correct: 0, total: 0 },
    english_parta: { correct: 0, total: 0 }
  },
  streak: 1,
  lastActiveDate: undefined,
  weakTopics: [],
  strongTopics: [],
  dailyGoal: 10,
  customQuestions: [],
  bookmarkedQuestionIds: [],
  mistakeQuestionIds: [],
  personalNotes: {}
};

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [progress, setProgress] = useState<UserProgress>(INITIAL_PROGRESS);
  const [progressLoading, setProgressLoading] = useState(true);
  
  // Quiz view specific states
  const [activeQuizMode, setActiveQuizMode] = useState<'practice' | 'simulated' | null>(null);
  const [activeQuizCategory, setActiveQuizCategory] = useState<string | undefined>(undefined);
  const [activeQuizCount, setActiveQuizCount] = useState<number | undefined>(undefined);
  const [customQuizQuestions, setCustomQuizQuestions] = useState<Question[] | undefined>(undefined);

  const handleSaveNote = (questionId: string, noteText: string) => {
    const updatedNotes = {
      ...(progress.personalNotes || {}),
      [questionId]: noteText
    };
    saveProgress({
      ...progress,
      personalNotes: updatedNotes
    });
  };

  // Load progress from Firestore when user logs in
  useEffect(() => {
    if (!user) { setProgressLoading(false); return; }
    setProgressLoading(true);
    loadUserProgress(user.uid).then(saved => {
      const parsed = saved;
      if (parsed) {
        setProgress(parsed);
        // Handle streak logic based on dates
        const todayStr = new Date().toDateString();
        if (parsed.lastActiveDate) {
          const lastActive = new Date(parsed.lastActiveDate);
          const diffTime = Math.abs(new Date(todayStr).getTime() - new Date(lastActive.toDateString()).getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            // Consecutive day! Keep streak or increment
            setProgress(prev => ({
              ...prev,
              streak: prev.streak + 1,
              lastActiveDate: todayStr
            }));
          } else if (diffDays > 1) {
            // Streak broken
            setProgress(prev => ({
              ...prev,
              streak: 1,
              lastActiveDate: todayStr
            }));
          }
        } else {
          // First active date setting
          setProgress(prev => ({
            ...prev,
            lastActiveDate: todayStr
          }));
        }
      } else {
        setProgress({
          ...INITIAL_PROGRESS,
          lastActiveDate: new Date().toDateString()
        });
      }
      setProgressLoading(false);
    }).catch(e => {
      console.error('Error loading progress from Firestore — using local default:', e);
      setProgress({ ...INITIAL_PROGRESS, lastActiveDate: new Date().toDateString() });
      setProgressLoading(false);
    });
  }, [user]);

  // Save progress to Firestore
  const saveProgress = (newProgress: UserProgress) => {
    setProgress(newProgress);
    if (user) saveUserProgress(user.uid, newProgress);
  };

  const handleStartQuiz = (mode: 'practice' | 'simulated', category?: string, count?: number) => {
    setActiveQuizMode(mode);
    setActiveQuizCategory(category);
    setActiveQuizCount(count);
    setCurrentTab('quiz');
  };

  const handleSaveQuizResult = (
    score: number, 
    total: number, 
    category: string, 
    mode: 'practice' | 'simulated',
    timeSpent: number = 60,
    wrongQuestionIds: string[] = [],
    bookmarkedIds: string[] = [],
    sessionQuestionIds: string[] = []
  ) => {
    const todayStr = new Date().toDateString();
    
    // Create completed record
    const record = {
      date: new Date().toLocaleDateString('th-TH'),
      score,
      total,
      category,
      mode
    };

    const getCategoryLabel = (cat?: string) => {
      const labels: Record<string, string> = {
        hardware: 'ฮาร์ดแวร์และสถาปัตยกรรม',
        network: 'เครือข่ายและการสื่อสาร',
        programming: 'การพัฒนาโปรแกรมและอัลกอริทึม',
        database: 'ระบบฐานข้อมูลและสารสนเทศ',
        education_vocational: 'พ.ร.บ. การอาชีวศึกษา และหลักสูตรวิชาชีพ',
        math_parta: 'คณิตศาสตร์ (ภาค ก)',
        thai_parta: 'ภาษาไทย (ภาค ก)',
        english_parta: 'ภาษาอังกฤษ (ภาค ก)',
        custom_computer: 'วิชาเอกคอมพิวเตอร์ (สร้างเอง)',
        custom_parta: 'ความรู้ทั่วไป (สร้างเอง)',
        custom_other: 'หมวดอื่นๆ (สร้างเอง)',
        all_custom: 'ข้อสอบสร้างเองทั้งหมด',
        all_parta: 'คละความรู้ทั่วไป (ภาค ก)',
        all_custom_mistakes: 'ฝึกฝนข้อสอบที่เคยตอบผิด',
        all_custom_bookmarks: 'ทบทวนข้อสอบปักหมุดไว้'
      };
      return labels[cat || ''] || 'ชุดสอบจำลองคละรายวิชาเอก';
    };

    const historyItem = {
      id: `history-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      score,
      total,
      category,
      categoryLabel: getCategoryLabel(category),
      mode,
      timeSpent
    };

    // Update category-wise scoring logic if specific category was played
    const updatedCategoryScores = { ...progress.categoryScores };
    if (category && category !== 'all_custom_mistakes' && category !== 'all_custom_bookmarks') {
      const prev = updatedCategoryScores[category] || { correct: 0, total: 0 };
      updatedCategoryScores[category] = {
        correct: prev.correct + score,
        total: prev.total + total
      };
    }

    // Update mistake tracker (Spaced Repetition Style)
    let updatedMistakeIds = [...(progress.mistakeQuestionIds || [])];
    wrongQuestionIds.forEach(id => {
      if (!updatedMistakeIds.includes(id)) {
        updatedMistakeIds.push(id);
      }
    });
    // Remove correct answers that were previously in mistakes
    const correctQuestionIds = sessionQuestionIds.filter(id => !wrongQuestionIds.includes(id));
    updatedMistakeIds = updatedMistakeIds.filter(id => !correctQuestionIds.includes(id));

    // Update bookmarked IDs
    let updatedBookmarkIds = [...(progress.bookmarkedQuestionIds || [])];
    bookmarkedIds.forEach(id => {
      if (!updatedBookmarkIds.includes(id)) {
        updatedBookmarkIds.push(id);
      }
    });
    sessionQuestionIds.forEach(id => {
      if (!bookmarkedIds.includes(id) && updatedBookmarkIds.includes(id)) {
        updatedBookmarkIds = updatedBookmarkIds.filter(bId => bId !== id);
      }
    });

    const updatedProgress: UserProgress = {
      ...progress,
      completedQuizzes: [record, ...progress.completedQuizzes],
      examHistory: [historyItem, ...(progress.examHistory || [])],
      categoryScores: updatedCategoryScores,
      mistakeQuestionIds: updatedMistakeIds,
      bookmarkedQuestionIds: updatedBookmarkIds,
      lastActiveDate: todayStr
    };

    saveProgress(updatedProgress);
  };

  const handleResetProgress = () => {
    if (confirm('ต้องการเริ่มต้นคะแนนและประวัติฝึกหัดข้อสอบใหม่ทั้งหมดหรือไม่?')) {
      const reset = { ...INITIAL_PROGRESS, lastActiveDate: new Date().toDateString() };
      setProgress(reset);
      if (user) saveUserProgress(user.uid, reset);
    }
  };

  if (authLoading || progressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{backgroundColor:'var(--light)'}}>
        <div className="flex flex-col items-center gap-3" style={{color:'var(--dark)'}}>
          <Cpu className="w-8 h-8 animate-pulse" style={{color:'var(--primary)'}} />
          <span className="text-sm">กำลังโหลด...</span>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{backgroundColor:'var(--light)',color:'var(--dark)'}} id="kru-app-root">
      {/* Smiley background decor */}
      <div className="smiley-bg">🙂</div>

      {/* Header component */}
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} user={user} onSignOut={signOut} />

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24" id="main-content-area">
        {currentTab === 'dashboard' && (
          <Dashboard 
            progress={progress} 
            startQuiz={handleStartQuiz} 
            resetProgress={handleResetProgress} 
            setCurrentTab={setCurrentTab}
            saveProgress={saveProgress}
          />
        )}

        {currentTab === 'practice' && (
          <PartBPractice
            progress={progress}
            startQuiz={handleStartQuiz}
            setCurrentTab={setCurrentTab}
          />
        )}

        {currentTab === 'parta' && (
          <PartAPractice
            progress={progress}
            startQuiz={handleStartQuiz}
            setCurrentTab={setCurrentTab}
            resetProgress={handleResetProgress}
          />
        )}

        {currentTab === 'custom-exams' && (
          <CustomExams
            progress={progress}
            saveProgress={saveProgress}
            startQuiz={handleStartQuiz}
            setCurrentTab={setCurrentTab}
          />
        )}

        {currentTab === 'review-analytics' && (
          <ReviewAnalytics
            progress={progress}
            saveProgress={saveProgress}
            startQuiz={handleStartQuiz}
            setCurrentTab={setCurrentTab}
            setCustomQuizQuestions={setCustomQuizQuestions}
            setCustomQuizMode={setActiveQuizMode}
            setCustomQuizCategory={setActiveQuizCategory}
          />
        )}

        {currentTab === 'quiz' && activeQuizMode && (
          <QuizView 
            mode={activeQuizMode}
            category={activeQuizCategory}
            count={activeQuizCount}
            onClose={() => {
              setCustomQuizQuestions(undefined);
              setCurrentTab('dashboard');
            }}
            onSaveResult={handleSaveQuizResult}
            customQuestions={customQuizQuestions || progress.customQuestions}
            personalNotes={progress.personalNotes || {}}
            onSaveNote={handleSaveNote}
            bookmarkedQuestionIds={progress.bookmarkedQuestionIds || []}
          />
        )}
      </main>

      {/* Footer copyright credentials */}
      <footer className="bg-white border-t border-slate-200 py-6 mb-20 md:mb-24" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center space-x-2">
            <div className="bg-slate-100 p-1.5 rounded-md border border-slate-200">
              <Cpu className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <span className="font-bold text-slate-700 block">ระบบจำลองประเมินทักษะคลังข้อสอบ สอศ.</span>
              <span>เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ (กรณีพิเศษ)</span>
            </div>
          </div>

          <div className="flex flex-col md:items-end text-center md:text-right">
            <span>พัฒนาขึ้นโดยได้รับการรับรองมาตรฐานด้วย Gemini 3.5 AI Engine</span>
            <span className="font-mono mt-0.5 text-slate-400">© 2026 AI Studio. All Rights Reseved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

