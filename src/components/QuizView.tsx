/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Question, QuizSession } from '../types';
import { PRELOADED_QUESTIONS } from '../data/questions';
import { 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  ArrowLeft, 
  ArrowRight, 
  Timer, 
  Sparkles, 
  Bookmark, 
  Send,
  BookOpen,
  ChevronRight,
  AlertCircle,
  FileText
} from 'lucide-react';

interface QuizViewProps {
  mode: 'practice' | 'simulated';
  category?: string;
  count?: number;
  onClose: () => void;
  onSaveResult: (
    score: number,
    total: number,
    category: string,
    mode: 'practice' | 'simulated',
    timeSpent: number,
    wrongQuestionIds: string[],
    bookmarkedQuestionIds: string[],
    sessionQuestionIds?: string[]
  ) => void;
  customQuestions?: Question[];
  personalNotes?: Record<string, string>;
  onSaveNote?: (questionId: string, noteText: string) => void;
  bookmarkedQuestionIds?: string[];
}

export default function QuizView({ 
  mode, 
  category, 
  count, 
  onClose, 
  onSaveResult, 
  customQuestions,
  personalNotes,
  onSaveNote,
  bookmarkedQuestionIds
}: QuizViewProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [startTime] = useState<number>(Date.now());
  
  // AI explanations state
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [loadingAiExplain, setLoadingAiExplain] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Initialize questions
  useEffect(() => {
    const combined = [...PRELOADED_QUESTIONS, ...(customQuestions || [])];
    let filtered = combined;
    if (category === 'all_custom' || category === 'all_custom_mistakes' || category === 'all_custom_bookmarks') {
      filtered = customQuestions || [];
    } else if (category === 'all_parta') {
      filtered = combined.filter(q => ['math_parta', 'thai_parta', 'english_parta'].includes(q.category));
    } else if (category) {
      filtered = combined.filter(q => q.category === category);
    }
    
    // Shuffle the selected questions and slice by count if in simulated mode
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selected = count ? shuffled.slice(0, count) : shuffled;
    
    setQuestions(selected);

    // Initialize flaggedQuestions based on existing bookmarkedQuestionIds
    if (bookmarkedQuestionIds) {
      const initialFlags: Record<string, boolean> = {};
      selected.forEach(q => {
        if (bookmarkedQuestionIds.includes(q.id)) {
          initialFlags[q.id] = true;
        }
      });
      setFlaggedQuestions(initialFlags);
    }
    
    // Set timer for simulated mode: 1.5 minutes per question
    if (mode === 'simulated') {
      setTimeRemaining(selected.length * 90); 
    }
  }, [category, count, mode, customQuestions, bookmarkedQuestionIds]);

  // Countdown timer for simulated mode
  useEffect(() => {
    if (mode !== 'simulated' || isCompleted || timeRemaining <= 0) return;
    
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishExam(true); // Auto-submit when time's up
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mode, isCompleted, timeRemaining]);

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-500">
        <span className="relative flex h-5 w-5 mb-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-5 w-5 bg-red-600"></span>
        </span>
        <span className="text-sm font-medium">กำลังเตรียมคลังข้อสอบด่วน...</span>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedOptionIndex = userAnswers[currentQuestion.id];
  const isFlagged = flaggedQuestions[currentQuestion.id] || false;

  const handleSelectOption = (index: number) => {
    if (isAnswerSubmitted && mode === 'practice') return; // Cannot change answer in practice after submitting
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: index
    }));
  };

  const handleToggleFlag = () => {
    setFlaggedQuestions(prev => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id]
    }));
  };

  // Submit single answer in practice mode
  const handleSubmitAnswerPractice = () => {
    if (selectedOptionIndex === undefined) return;
    setIsAnswerSubmitted(true);
  };

  // Next question
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsAnswerSubmitted(false);
      setAiError(null);
    }
  };

  // Previous question
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsAnswerSubmitted(false);
      setAiError(null);
    }
  };

  // Finish exam simulation
  const handleFinishExam = (isAutoSubmit = false) => {
    if (isCompleted) return;

    // Calculate score
    let score = 0;
    const wrongQuestionIds: string[] = [];
    
    questions.forEach(q => {
      const isCorrect = userAnswers[q.id] === q.correctIndex;
      if (isCorrect) {
        score += 1;
      } else {
        wrongQuestionIds.push(q.id);
      }
    });

    const timeSpent = Math.max(5, Math.floor((Date.now() - startTime) / 1000));
    
    // Accumulate bookmarked IDs based on current flaggedQuestions
    const bookmarkedIds = Object.keys(flaggedQuestions).filter(id => flaggedQuestions[id]);

    setIsCompleted(true);
    onSaveResult(
      score, 
      questions.length, 
      category || 'general_simulation', 
      mode,
      timeSpent,
      wrongQuestionIds,
      bookmarkedIds,
      questions.map(q => q.id)
    );
    
    if (isAutoSubmit) {
      alert('หมดเวลาสอบแล้ว! ระบบทำการส่งกระดาษคำตอบของคุณโดยอัตโนมัติ');
    }
  };

  // Call Gemini explanation endpoint on server side
  const handleRequestAiExplanation = async (q: Question) => {
    if (aiExplanations[q.id]) return; // already loaded

    setLoadingAiExplain(true);
    setAiError(null);

    try {
      const response = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: q.questionText,
          options: q.options,
          correctIndex: q.correctIndex,
          userSelectedIndex: userAnswers[q.id],
          categoryLabel: q.categoryLabel
        })
      });

      if (!response.ok) {
        throw new Error('การขอข้อมูลอรรถาธิบายจาก AI ล้มเหลว โปรดลองอีกครั้ง');
      }

      const data = await response.json();
      setAiExplanations(prev => ({
        ...prev,
        [q.id]: data.explanation
      }));
    } catch (err: any) {
      setAiError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ AI ติวเตอร์');
    } finally {
      setLoadingAiExplain(false);
    }
  };

  // Format timer string
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate score values
  const scoreRaw = questions.reduce((acc, q) => acc + (userAnswers[q.id] === q.correctIndex ? 1 : 0), 0);
  const passingScore = Math.ceil(questions.length * 0.6); // 60% passing grade for Thai civil services
  const isPassed = scoreRaw >= passingScore;

  return (
    <div className="space-y-6" id="quiz-workspace">
      {/* Quiz Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
            id="back-to-dashboard-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded border border-red-200">
              {mode === 'practice' ? 'โหมดฝึกซ้อมทำโจทย์' : 'โหมดจำลองสอบเสมือนจริง'}
            </span>
            <h2 className="text-sm font-bold text-slate-800 mt-1">
              {category ? currentQuestion.categoryLabel : 'ชุดสอบจำลองคละรายวิชาเอก'}
            </h2>
          </div>
        </div>

        {/* Status / Timer Area */}
        <div className="flex items-center space-x-4 self-end md:self-auto">
          {mode === 'simulated' && !isCompleted && (
            <div className="flex items-center space-x-2 bg-red-50 text-red-700 px-3.5 py-2 rounded-xl font-mono font-bold text-sm border border-red-100 animate-pulse">
              <Timer className="w-4 h-4" />
              <span>{formatTime(timeRemaining)}</span>
            </div>
          )}

          <div className="text-xs text-slate-500 font-medium">
            ข้อที่ <span className="text-slate-800 font-bold">{currentIndex + 1}</span> จากทั้งหมด <span className="text-slate-800 font-bold">{questions.length}</span> ข้อ
          </div>
        </div>
      </div>

      {!isCompleted ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Question & Options Panel */}
          <div className="lg:col-span-3 space-y-5">
            {/* Question card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-xs space-y-6" id="question-card">
              <div className="flex justify-between items-start gap-4">
                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Question {currentIndex + 1}
                </span>

                <button 
                  onClick={handleToggleFlag}
                  className={`flex items-center space-x-1 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    isFlagged 
                      ? 'bg-amber-50 text-amber-700 border-amber-300' 
                      : 'bg-white text-slate-400 border-slate-200 hover:text-slate-600'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                  <span>{isFlagged ? 'ปักหมุดไว้ทบทวนแล้ว' : 'ปักหมุดไว้ทบทวนภายหลัง'}</span>
                </button>
              </div>

              {/* Question Text */}
              <h3 className="text-base md:text-lg font-bold text-slate-800 leading-relaxed font-sans" id="question-text">
                {currentQuestion.questionText}
              </h3>

              {/* Options list */}
              <div className="space-y-3" id="options-list">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedOptionIndex === idx;
                  let optionStyle = 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';
                  
                  // In practice mode, style options directly after submittal
                  if (mode === 'practice' && isAnswerSubmitted) {
                    if (idx === currentQuestion.correctIndex) {
                      optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
                    } else if (isSelected) {
                      optionStyle = 'border-red-500 bg-red-50 text-red-900 font-medium';
                    } else {
                      optionStyle = 'border-slate-200 bg-white text-slate-400';
                    }
                  } else if (isSelected) {
                    optionStyle = 'border-red-600 bg-red-50/50 text-red-900 font-bold ring-1 ring-red-500';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={mode === 'practice' && isAnswerSubmitted}
                      className={`w-full text-left p-4 rounded-2xl border text-sm transition-all flex items-start space-x-3 cursor-pointer ${optionStyle}`}
                    >
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border shrink-0 ${
                        isSelected 
                          ? 'bg-red-600 border-red-600 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed pt-0.5">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Practice Mode Instant Explanation */}
              {mode === 'practice' && isAnswerSubmitted && (
                <div className="mt-6 pt-6 border-t border-slate-100 space-y-4 animate-fadeIn" id="explanation-box">
                  <div className={`p-4 rounded-2xl flex items-start space-x-3 ${
                    selectedOptionIndex === currentQuestion.correctIndex 
                      ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' 
                      : 'bg-red-50 border border-red-100 text-red-800'
                  }`}>
                    {selectedOptionIndex === currentQuestion.correctIndex ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-bold text-sm">
                        {selectedOptionIndex === currentQuestion.correctIndex ? 'ตอบถูกต้อง!' : 'ตอบยังไม่ถูก'}
                      </h4>
                      <p className="text-xs mt-1 text-slate-600 leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  </div>

                  {/* AI explain request button */}
                  <div className="space-y-3">
                    <button
                      onClick={() => handleRequestAiExplanation(currentQuestion)}
                      disabled={loadingAiExplain}
                      className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
                      <span>{loadingAiExplain ? 'ติวเตอร์ AI กำลังเรียบเรียงเนื้อหาอรรถาธิบาย...' : '🤖 ขอคำอธิบายอย่างละเอียดเจาะลึกเพิ่มเติมจากติวเตอร์ AI'}</span>
                    </button>

                    {aiError && (
                      <div className="text-red-600 text-xs flex items-center space-x-1 bg-red-50 p-2.5 rounded-lg border border-red-100">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{aiError}</span>
                      </div>
                    )}

                    {aiExplanations[currentQuestion.id] && (
                      <div className="bg-radial from-amber-50/70 to-orange-50/70 p-5 rounded-2xl border border-amber-200/60 shadow-xs space-y-3">
                        <div className="flex items-center space-x-1 text-amber-800 font-bold text-xs border-b border-amber-200/50 pb-2">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-300" />
                          <span>ผลการอรรถาธิบายวิเคราะห์ความรู้จาก AI ติวเตอร์:</span>
                        </div>
                        <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line font-sans font-medium space-y-2">
                          {aiExplanations[currentQuestion.id]}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Personal Notes Card */}
              {onSaveNote && (
                <div className="mt-6 p-4 rounded-2xl bg-amber-50/60 border border-amber-200/50 shadow-xs">
                  <div className="flex items-center space-x-1.5 mb-2 text-amber-800">
                    <FileText className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold font-sans">สมุดจดโน้ตย่อและทริคช่วยจำส่วนตัว</span>
                  </div>
                  <textarea
                    value={personalNotes?.[currentQuestion.id] || ''}
                    onChange={(e) => onSaveNote(currentQuestion.id, e.target.value)}
                    placeholder="พิมพ์จุดสำคัญ ทริคจดจำด่วน หรือสูตรลัดไว้สำหรับกลับมาทบทวนข้อนี้ได้ตลอดเวลา..."
                    className="w-full h-16 p-2.5 text-xs bg-white rounded-xl border border-amber-200/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-300 outline-none resize-none text-slate-700 font-sans"
                  />
                </div>
              )}
            </div>

            {/* Pagination Actions */}
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="px-4 py-2 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold flex items-center space-x-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>ข้อก่อนหน้า</span>
              </button>

              {mode === 'practice' && !isAnswerSubmitted ? (
                <button
                  onClick={handleSubmitAnswerPractice}
                  disabled={selectedOptionIndex === undefined}
                  className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-xl text-xs font-bold disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  ตรวจคำตอบ
                </button>
              ) : (
                currentIndex === questions.length - 1 && mode === 'simulated' ? (
                  <button
                    onClick={() => handleFinishExam(false)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ส่งคำตอบเพื่อประเมินผล</span>
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    disabled={currentIndex === questions.length - 1}
                    className="px-4 py-2 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    <span>ข้อถัดไป</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Right Sidebar: Question Map Panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center space-x-1.5 pb-2 border-b border-slate-100">
                <BookOpen className="w-4 h-4 text-red-600" />
                <span>แผนผังแผ่นคำถาม</span>
              </h4>

              <div className="grid grid-cols-5 gap-2" id="question-map-grid">
                {questions.map((q, idx) => {
                  const isAnswered = userAnswers[q.id] !== undefined;
                  const isCur = idx === currentIndex;
                  const isFlg = flaggedQuestions[q.id];

                  let btnStyle = 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100';
                  
                  if (isAnswered) {
                    btnStyle = 'bg-slate-800 border-slate-800 text-white';
                  }
                  if (isFlg) {
                    btnStyle = 'bg-amber-100 border-amber-300 text-amber-800';
                  }
                  if (isCur) {
                    btnStyle = 'bg-red-600 border-red-600 text-white font-extrabold ring-2 ring-offset-2 ring-red-500';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setIsAnswerSubmitted(false);
                        setAiError(null);
                      }}
                      className={`h-9 w-9 rounded-lg border text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Map legend */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 bg-red-600 rounded-xs"></span>
                  <span>ข้อปัจจุบันที่กำลังทำ</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 bg-slate-800 rounded-xs"></span>
                  <span>ข้อที่เลือกคำตอบแล้ว</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 bg-amber-400 rounded-xs"></span>
                  <span>ปักหมุดไว้ทบทวน</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 bg-slate-100 border border-slate-200 rounded-xs"></span>
                  <span>ยังไม่ได้เริ่มทำ</span>
                </div>
              </div>

              {mode === 'simulated' && (
                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={() => {
                      if (confirm('คุณต้องการส่งกระดาษคำตอบวิชาเอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศใช่หรือไม่?')) {
                        handleFinishExam(false);
                      }
                    }}
                    className="w-full bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>ส่งคำตอบเพื่อประเมินผล</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== EXAM REVIEW SUMMARY ==================== */
        <div className="space-y-6 animate-fadeIn" id="review-panel">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm text-center space-y-4 max-w-xl mx-auto">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
              isPassed ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
            }`}>
              <CheckCircle className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-800">สรุปการทดสอบประเมินสมรรถนะ</h3>
              <p className="text-xs text-slate-500">สอบครูผู้ช่วยสอศ. (กรณีพิเศษ) เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ</p>
            </div>

            {/* Score indicators */}
            <div className="bg-slate-50 rounded-2xl p-4 flex justify-around items-center border border-slate-100">
              <div className="text-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">คะแนนที่ทำได้</span>
                <span className="text-3xl font-extrabold text-slate-800">{scoreRaw}</span>
                <span className="text-xs text-slate-400"> / {questions.length} ข้อ</span>
              </div>
              <div className="border-r border-slate-200 h-10"></div>
              <div className="text-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">เปอร์เซ็นต์</span>
                <span className="text-3xl font-extrabold text-slate-800">
                  {Math.round((scoreRaw / questions.length) * 100)}%
                </span>
              </div>
              <div className="border-r border-slate-200 h-10"></div>
              <div className="text-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">เกณฑ์ประเมิน</span>
                <span className={`text-sm font-bold block ${isPassed ? 'text-emerald-600' : 'text-red-600'}`}>
                  {isPassed ? 'ผ่านเกณฑ์ 60%' : 'ไม่ผ่านเกณฑ์'}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed px-4">
              {isPassed 
                ? 'ยอดเยี่ยมมากครับ! ความรู้เชิงลึกด้านวิชาเอกคอมพิวเตอร์ของคุณพร้อมสอบแล้ว รักษามาตรฐานวิญญาณความเป็นครูอาชีวะและลุยข้อสอบชุดต่อไปได้เลย!' 
                : 'ไม่ต้องเสียใจไปนะครับ ความพยายามไม่เคยทรยศใคร ลองศึกษารายละเอียดของข้อที่คุณผิดในคู่มืออรรถาธิบาย หรือย้อนกลับไปทบทวนเพื่อเสริมทักษะได้ตลอดเวลาครับ'}
            </p>

            <div className="flex gap-2 pt-2">
              <button
                onClick={onClose}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                กลับหน้าหลัก
              </button>
              <button
                onClick={() => {
                  setQuestions([]);
                  setCurrentIndex(0);
                  setUserAnswers({});
                  setFlaggedQuestions({});
                  setIsAnswerSubmitted(false);
                  setIsCompleted(false);
                  setTimeRemaining(questions.length * 90);
                }}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                ลองทำอีกครั้ง
              </button>
            </div>
          </div>

          {/* Interactive review of questions */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center space-x-1.5">
              <span>เจาะลึกทบทวนข้อสอบเป็นรายข้อ (Review & Learning):</span>
            </h4>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userChoice = userAnswers[q.id];
                const isCorrect = userChoice === q.correctIndex;
                const showAiExplain = aiExplanations[q.id];

                return (
                  <div key={q.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400">ข้อที่ {idx + 1} ({q.categoryLabel})</span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {isCorrect ? 'ตอบถูก' : 'ตอบผิด / ไม่ได้ตอบ'}
                      </span>
                    </div>

                    <h5 className="font-bold text-slate-800 text-sm leading-relaxed">{q.questionText}</h5>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        let style = 'bg-slate-50 border-slate-200 text-slate-600';
                        if (oIdx === q.correctIndex) {
                          style = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                        } else if (oIdx === userChoice && !isCorrect) {
                          style = 'bg-red-50 border-red-300 text-red-900 font-bold';
                        }

                        return (
                          <div key={oIdx} className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${style}`}>
                            <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      <strong>คำเฉลย:</strong> {q.explanation}
                    </div>

                    {/* AI explanation panel */}
                    <div className="space-y-3 pt-2">
                      <button
                        onClick={() => handleRequestAiExplanation(q)}
                        disabled={loadingAiExplain}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>ขอคำอธิบายวิเคราะห์อย่างละเอียดด้วย AI ติวเตอร์</span>
                      </button>

                      {showAiExplain && (
                        <div className="bg-radial from-amber-50/70 to-orange-50/70 p-4 rounded-xl border border-amber-200/60 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                          {showAiExplain}
                        </div>
                      )}
                    </div>

                    {/* Personal Notepad on review */}
                    {onSaveNote && (
                      <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/40 text-xs mt-2 space-y-2">
                        <div className="flex items-center space-x-1.5 text-amber-800 font-bold">
                          <FileText className="w-3.5 h-3.5 text-amber-600" />
                          <span>บันทึกความเข้าใจหรือสูตรจำสำหรับข้อนี้:</span>
                        </div>
                        <textarea
                          value={personalNotes?.[q.id] || ''}
                          onChange={(e) => onSaveNote(q.id, e.target.value)}
                          placeholder="บันทึกย่อกันลืม (จะถูกนำไปแสดงในส่วนคลังทบทวนด้วย)..."
                          className="w-full h-14 p-2 text-xs bg-white rounded-lg border border-amber-200 focus:border-amber-400 outline-none resize-none text-slate-700"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
