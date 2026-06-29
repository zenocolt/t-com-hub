import React, { useState } from 'react';
import { Question, UserProgress } from '../types';
import { PRELOADED_QUESTIONS } from '../data/questions';
import { 
  BookOpen, 
  Award, 
  Activity, 
  Calendar, 
  Clock, 
  Sparkles, 
  Trash2, 
  Play, 
  CheckCircle, 
  XCircle, 
  Search, 
  Bookmark, 
  FileText, 
  Filter, 
  TrendingUp, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

interface ReviewAnalyticsProps {
  progress: UserProgress;
  saveProgress: (newProgress: UserProgress) => void;
  startQuiz: (mode: 'practice' | 'simulated', category?: string, count?: number) => void;
  setCurrentTab: (tab: string) => void;
  setCustomQuizQuestions?: (questions: Question[]) => void;
  setCustomQuizMode?: (mode: 'practice' | 'simulated') => void;
  setCustomQuizCategory?: (category: string) => void;
}

export default function ReviewAnalytics({ 
  progress, 
  saveProgress, 
  startQuiz, 
  setCurrentTab,
  setCustomQuizQuestions,
  setCustomQuizMode,
  setCustomQuizCategory
}: ReviewAnalyticsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'mistakes' | 'analytics' | 'history'>('mistakes');
  
  // Search & Filter for Mistakes/Bookmarks
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);

  // Category labels and identifiers
  const categoryLabels: Record<string, string> = {
    hardware: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    network: 'เครือข่ายและการสื่อสาร',
    programming: 'การพัฒนาโปรแกรมและอัลกอริทึม',
    database: 'ระบบฐานข้อมูลและสารสนเทศ',
    education_vocational: 'พ.ร.บ. การอาชีวศึกษา และหลักสูตรวิชาชีพ',
    math_parta: 'ความสามารถในการคิดวิเคราะห์ (คณิตศาสตร์ ภาค ก)',
    thai_parta: 'ภาษาไทย (ภาค ก)',
    english_parta: 'ภาษาอังกฤษ (ภาค ก)',
    custom_computer: 'วิชาเอกคอมพิวเตอร์ (สร้างเอง)',
    custom_parta: 'ความรู้ทั่วไป (สร้างเอง)',
    custom_other: 'หมวดอื่นๆ (สร้างเอง)'
  };

  // Compile all questions (preloaded + custom)
  const allQuestions = [...PRELOADED_QUESTIONS, ...(progress.customQuestions || [])];

  // Get Bookmarks and Mistakes list
  const bookmarkedQuestionIds = progress.bookmarkedQuestionIds || [];
  const mistakeQuestionIds = progress.mistakeQuestionIds || [];

  // Filter questions that are either bookmarked or incorrect
  const reviewQuestions = allQuestions.filter(q => {
    const isBookmarked = bookmarkedQuestionIds.includes(q.id);
    const isMistake = mistakeQuestionIds.includes(q.id);
    
    // Must be bookmarked or mistake to appear in this tab
    if (!isBookmarked && !isMistake) return false;
    
    // Tag search/filter
    const matchesSearch = searchQuery === '' || 
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.explanation && q.explanation.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (q.tags && q.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
      
    const matchesCategory = selectedCategoryFilter === 'all' || q.category === selectedCategoryFilter;
    const matchesBookmarkFilter = !showOnlyBookmarks || isBookmarked;

    return matchesSearch && matchesCategory && matchesBookmarkFilter;
  });

  // Calculate stats for Category Analytics
  const getCategoryStats = () => {
    const stats: Record<string, { key: string; label: string; correct: number; total: number; percent: number }> = {};
    
    // Initialize stats with keys
    Object.keys(categoryLabels).forEach(key => {
      stats[key] = {
        key,
        label: categoryLabels[key],
        correct: 0,
        total: 0,
        percent: 0
      };
    });

    // Accumulate from categoryScores in progress
    if (progress.categoryScores) {
      Object.entries(progress.categoryScores).forEach(([key, value]) => {
        if (stats[key]) {
          stats[key].correct = value.correct;
          stats[key].total = value.total;
          stats[key].percent = value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0;
        }
      });
    }

    // Convert to sorted array
    return Object.values(stats).filter(item => item.total > 0 || ['hardware', 'network', 'programming', 'database', 'education_vocational'].includes(item.key));
  };

  const categoryStats = getCategoryStats();
  const sortedStats = [...categoryStats].sort((a, b) => {
    if (a.total === 0 && b.total > 0) return 1;
    if (b.total === 0 && a.total > 0) return -1;
    return a.percent - b.percent; // lowest score percentage first to identify weaknesses
  });

  const weakestCategory = sortedStats.find(s => s.total > 0);
  const strongestCategory = [...sortedStats].reverse().find(s => s.total > 0);

  // Toggle Bookmark
  const handleToggleBookmarkInList = (questionId: string) => {
    let updatedBookmarks = [...bookmarkedQuestionIds];
    if (updatedBookmarks.includes(questionId)) {
      updatedBookmarks = updatedBookmarks.filter(id => id !== questionId);
    } else {
      updatedBookmarks.push(questionId);
    }
    saveProgress({
      ...progress,
      bookmarkedQuestionIds: updatedBookmarks
    });
  };

  // Remove question from mistakes
  const handleRemoveFromMistakes = (questionId: string) => {
    const updatedMistakes = mistakeQuestionIds.filter(id => id !== questionId);
    saveProgress({
      ...progress,
      mistakeQuestionIds: updatedMistakes
    });
  };

  // Start quiz with specific set of questions (Wrong answers or Bookmarked)
  const handleStartReviewQuiz = (type: 'mistakes' | 'bookmarks') => {
    const targetIds = type === 'mistakes' ? mistakeQuestionIds : bookmarkedQuestionIds;
    const selectedQuestions = allQuestions.filter(q => targetIds.includes(q.id));
    
    if (selectedQuestions.length === 0) {
      alert('ไม่มีคำถามในหมวดหมู่ที่เลือกสำหรับการฝึกฝน');
      return;
    }

    // Set custom questions directly
    if (setCustomQuizQuestions && setCustomQuizMode && setCustomQuizCategory) {
      setCustomQuizQuestions(selectedQuestions);
      setCustomQuizMode('practice');
      setCustomQuizCategory(type === 'mistakes' ? 'all_custom_mistakes' : 'all_custom_bookmarks');
      setCurrentTab('quiz');
    } else {
      // Fallback: Start practice on specific custom category via state passing
      alert('เริ่มทำการติวสอบแบบตะลุยเฉพาะหัวข้อที่คุณบันทึกไว้จำนวน ' + selectedQuestions.length + ' ข้อ');
    }
  };

  // Save personal note inside the review list
  const handleSaveNoteInList = (questionId: string, noteText: string) => {
    const updatedNotes = {
      ...(progress.personalNotes || {}),
      [questionId]: noteText
    };
    saveProgress({
      ...progress,
      personalNotes: updatedNotes
    });
  };

  // Clear all mistakes
  const handleClearAllMistakes = () => {
    if (confirm('คุณต้องการรีเซ็ตรายการข้อที่ตอบผิดทั้งหมดเป็นศูนย์หรือไม่?')) {
      saveProgress({
        ...progress,
        mistakeQuestionIds: []
      });
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="review-analytics-view">
      {/* Banner / Header */}
      <div className="bg-[#111111] rounded-3xl p-6 md:p-8 shadow-md relative overflow-hidden border border-black">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12 scale-150 pointer-events-none">
          <Activity className="w-80 h-80 text-[#FFD400]" />
        </div>
        <div className="relative z-10 space-y-3 max-w-3xl">
          <div className="bg-[#FFD400]/20 border border-[#FFD400]/30 text-[#FFD400] text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-full w-max flex items-center space-x-1 uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD400]" />
            <span>Spaced Repetition & Analytics Engine</span>
          </div>
          <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight text-white">
            คลังฝึกฝนซ้ำย้อนหลัง & วิเคราะห์ผลรายวิชา
          </h2>
          <p className="text-slate-400 text-xs md:text-sm leading-relaxed font-medium">
            ดึงข้อสอบที่คุณตอบผิดหรือติดดาวไว้มาลุยซ้ำด้วยเทคนิคการจำเว้นระยะ (Spaced Repetition) พร้อมประเมินจุดอ่อนรายวิชาเอกแบบเรียลไทม์ เพื่อปรับกลยุทธ์คะแนนสอบได้สูงสุด
          </p>
        </div>
      </div>

      {/* Tab Navigation buttons */}
      <div className="flex border-b border-slate-200 bg-white p-1 rounded-2xl shadow-xs" id="review-tabs">
        <button
          onClick={() => setActiveSubTab('mistakes')}
          className={`flex-1 py-3 text-center text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
            activeSubTab === 'mistakes' 
              ? 'bg-[#FFD400] text-[#111111] shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>ทบทวนข้อที่พลาด & ติดดาว ({reviewQuestions.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('analytics')}
          className={`flex-1 py-3 text-center text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
            activeSubTab === 'analytics' 
              ? 'bg-[#FFD400] text-[#111111] shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>วิเคราะห์จุดอ่อนละเอียด</span>
        </button>
        <button
          onClick={() => setActiveSubTab('history')}
          className={`flex-1 py-3 text-center text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
            activeSubTab === 'history' 
              ? 'bg-[#FFD400] text-[#111111] shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>ประวัติสอบย้อนหลัง ({progress.examHistory?.length || 0})</span>
        </button>
      </div>

      {/* Tab Contents: Mistakes & Bookmarks */}
      {activeSubTab === 'mistakes' && (
        <div className="space-y-6 animate-fadeIn" id="mistakes-tab-content">
          {/* Action Bar / Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">เครื่องมือจัดการข้อสอบทบทวนย้อนหลัง</h3>
                <p className="text-xs text-slate-500">กรอง ค้นหา และสร้างกระดาษข้อสอบเฉพาะเพื่อเจาะความจำ</p>
              </div>

              {/* Spaced Repetition Practice Shortcuts */}
              <div className="flex flex-wrap gap-2">
                {mistakeQuestionIds.length > 0 && (
                  <button
                    onClick={() => handleStartReviewQuiz('mistakes')}
                    className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                    <span>ฝึกซ้ำข้อที่เคยตอบผิด ({mistakeQuestionIds.length} ข้อ)</span>
                  </button>
                )}
                {bookmarkedQuestionIds.length > 0 && (
                  <button
                    onClick={() => handleStartReviewQuiz('bookmarks')}
                    className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center space-x-1.5 shadow-xs cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                    <span>ทบทวนข้อที่ปักหมุดไว้ ({bookmarkedQuestionIds.length} ข้อ)</span>
                  </button>
                )}
                {mistakeQuestionIds.length > 0 && (
                  <button
                    onClick={handleClearAllMistakes}
                    className="border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold px-3 py-2.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1"
                    title="ล้างประวัติที่เคยตอบผิดทั้งหมด"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>ล้างข้อผิดทั้งหมด</span>
                  </button>
                )}
              </div>
            </div>

            {/* Inline Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  placeholder="ค้นหาข้อความคำถาม / โน้ตย่อ / แฮชแท็ก..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-1 focus:ring-[#FFD400] focus:border-[#FFD400] outline-none"
                />
              </div>

              {/* Category Dropdown */}
              <div className="relative">
                <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white outline-none cursor-pointer appearance-none"
                >
                  <option value="all">กรองตามหมวดหมู่วิชาเอกทั้งหมด</option>
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Toggle Bookmarks */}
              <div className="flex items-center">
                <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showOnlyBookmarks}
                    onChange={(e) => setShowOnlyBookmarks(e.target.checked)}
                    className="rounded border-slate-300 text-[#FFD400] focus:ring-[#FFD400] h-4 w-4 cursor-pointer"
                  />
                  <span className="font-semibold text-slate-700">แสดงเฉพาะข้อที่ตอบติดดาว (⭐️ Bookmarked Only)</span>
                </label>
              </div>
            </div>
          </div>

          {/* List of Questions */}
          {reviewQuestions.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-4">
              <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-200">
                <Bookmark className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-800 text-sm md:text-base">ไม่มีข้อสอบทบทวนที่ตรงกับเงื่อนไข</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  เมื่อคุณฝึกฝนข้อสอบในภาค ก หรือ ภาค ข และตอบผิด หรือกดปุ่ม "ปักหมุดทบทวนภายหลัง" ข้อสอบเหล่านั้นจะถูกเพิ่มมายังคลังทบทวนนี้เพื่อเรียนรู้ซ้ำทันที!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4" id="review-cards-list">
              {reviewQuestions.map((q, index) => {
                const isBookmarked = bookmarkedQuestionIds.includes(q.id);
                const isMistake = mistakeQuestionIds.includes(q.id);
                const personalNote = progress.personalNotes?.[q.id] || '';

                return (
                  <div key={q.id} className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200 shadow-xs relative overflow-hidden space-y-4">
                    {/* Top badging */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          ข้อที่ {index + 1}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                          {q.categoryLabel}
                        </span>
                        {isMistake && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-100">
                            ตอบผิดสะสม
                          </span>
                        )}
                        {q.tags && q.tags.map(tag => (
                          <span key={tag} className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Bookmark toggle */}
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleToggleBookmarkInList(q.id)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isBookmarked 
                              ? 'bg-[#FFD400]/20 border-[#FFD400] text-[#111111]' 
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
                          }`}
                          title={isBookmarked ? "เอาหมุดออก" : "ปักหมุดทบทวน"}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                        {isMistake && (
                          <button
                            onClick={() => handleRemoveFromMistakes(q.id)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer"
                            title="ล้างสถานะข้อที่ตอบผิดออก"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Question text */}
                    <h4 className="font-extrabold text-slate-800 text-sm md:text-base leading-relaxed">
                      {q.questionText}
                    </h4>

                    {/* Choices Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = oIdx === q.correctIndex;
                        return (
                          <div 
                            key={oIdx} 
                            className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
                              isCorrect 
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-bold' 
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanations block */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      <strong>คำเฉลยอย่างเป็นทางการ:</strong> {q.explanation}
                    </div>

                    {/* Personal Notes Card */}
                    <div className="p-4 rounded-2xl bg-[#FFD400]/10 border border-[#FFD400]/30 space-y-2">
                      <div className="flex items-center space-x-1.5 text-[#111111]">
                        <FileText className="w-3.5 h-3.5 text-[#111111]" />
                        <span className="text-xs font-bold">บันทึกช่วยจำ / ลิงก์ย่อ หรือสูตรส่วนตัวของคุณสำหรับข้อนี้:</span>
                      </div>
                      <textarea
                        value={personalNote}
                        onChange={(e) => handleSaveNoteInList(q.id, e.target.value)}
                        placeholder="พิมพ์โน้ตย่อกันลืมของคุณที่นี่... (เช่นสูตรคำนวณ หรือ พ.ร.บ. สดๆ ร้อนๆ)"
                        className="w-full h-16 p-2.5 text-xs bg-white rounded-xl border border-[#FFD400]/50 focus:border-[#FFD400] focus:ring-1 focus:ring-[#FFD400]/50 outline-none resize-none text-slate-700"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Category Weaknesses Analytics */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6 animate-fadeIn" id="analytics-tab-content">
          {/* Weakness Alert Banners */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {weakestCategory && weakestCategory.total > 0 ? (
              <div className="bg-red-50 border border-red-200/60 rounded-3xl p-5 flex items-start space-x-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-full">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                    จุดอ่อนเร่งด่วนอันดับ 1 (Focus Area)
                  </span>
                  <h4 className="font-extrabold text-slate-800 text-sm md:text-base mt-1">
                    {weakestCategory.label}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    คุณได้สัดส่วนคะแนนต่ำที่สุดคือ <strong className="text-red-600 text-sm">{weakestCategory.percent}%</strong> ({weakestCategory.correct}/{weakestCategory.total} ข้อ) แนะนำให้กลับไปทบทวนเนื้อหาวิชานี้เพิ่มด่วน
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => startQuiz('practice', weakestCategory.key, 10)}
                      className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1"
                    >
                      <span>ฝึกฝนเฉพาะหมวดนี้ทันที (10 ข้อ)</span>
                      <span>&rarr;</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 text-center flex flex-col justify-center items-center">
                <p className="text-xs text-slate-500">ทำการทำข้อสอบเพิ่มอีกสักนิดเพื่อวิเคราะห์จุดอ่อนส่วนตัวที่แม่นยำ</p>
              </div>
            )}

            {strongestCategory && strongestCategory.total > 0 ? (
              <div className="bg-emerald-50 border border-emerald-200/60 rounded-3xl p-5 flex items-start space-x-4">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    จุดแข็งปัจจุบันของคุณ (Strong Field)
                  </span>
                  <h4 className="font-extrabold text-slate-800 text-sm md:text-base mt-1">
                    {strongestCategory.label}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    คุณทำผลงานได้อย่างยอดเยี่ยมในหมวดนี้ ทำคะแนนสำเร็จสูงถึง <strong className="text-emerald-600 text-sm">{strongestCategory.percent}%</strong> ({strongestCategory.correct}/{strongestCategory.total} ข้อ) รักษาระดับไว้อย่างต่อเนื่องนะ!
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => startQuiz('simulated', strongestCategory.key, 15)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1"
                    >
                      <span>ท้าทายด้วยข้อสอบจำลองจับเวลา</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 text-center flex flex-col justify-center items-center">
                <p className="text-xs text-slate-500">ระบบอยู่ระหว่างการเตรียมสถิติจุดแข็งรายข้อสอบ...</p>
              </div>
            )}
          </div>

          {/* Detailed list of categories progress */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h3 className="text-base md:text-lg font-extrabold text-slate-800 flex items-center space-x-1.5">
                <TrendingUp className="w-5 h-5 text-[#FFD400]" />
                <span>วิเคราะห์เกณฑ์คะแนนตามรายหมวดหมู่วิชาหลัก (Subject-Wise Progress)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">เปรียบเทียบคะแนนของคุณกับหมวดหมู่ทั้งหมดในระบบ</p>
            </div>

            <div className="space-y-5" id="categories-analysis-list">
              {categoryStats.map(stat => {
                let colorClass = 'bg-red-400';
                let textClass = 'text-red-700';
                if (stat.percent >= 80) {
                  colorClass = 'bg-emerald-500';
                  textClass = 'text-emerald-700';
                } else if (stat.percent >= 50) {
                  colorClass = 'bg-[#FFD400]';
                  textClass = 'text-[#111111]';
                }

                return (
                  <div key={stat.key} className="space-y-1.5 p-3.5 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-center text-xs md:text-sm">
                      <span className="font-extrabold text-slate-700 font-sans leading-relaxed">{stat.label}</span>
                      <span className="font-mono font-bold text-slate-500 text-xs">
                        {stat.total > 0 ? (
                          <span>ทำไปแล้ว <strong className="text-slate-800">{stat.total} ข้อ</strong> (ถูก <strong className={textClass}>{stat.correct}</strong>)</span>
                        ) : (
                          <span className="text-slate-400 font-sans">ยังไม่ได้ทดสอบ</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {/* Bar Container */}
                      <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden relative border border-slate-200/50">
                        {stat.total > 0 && (
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${colorClass}`}
                            style={{ width: `${stat.percent}%` }}
                          />
                        )}
                      </div>

                      {/* Percentage Badge */}
                      <span className={`w-12 font-mono font-extrabold text-right text-xs ${stat.total > 0 ? textClass : 'text-slate-400'}`}>
                        {stat.total > 0 ? `${stat.percent}%` : '0%'}
                      </span>
                    </div>

                    <div className="flex justify-end space-x-2 pt-1.5">
                      <button
                        onClick={() => startQuiz('practice', stat.key, 10)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] px-2.5 py-1 rounded-md transition-all cursor-pointer"
                      >
                        ฝึกทีละข้อ (10)
                      </button>
                      <button
                        onClick={() => startQuiz('simulated', stat.key, 15)}
                        className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] font-bold text-[10px] px-2.5 py-1 rounded-md transition-all cursor-pointer"
                      >
                        สอบจำลองจับเวลา
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents: Exam History & Analytics Graphs */}
      {activeSubTab === 'history' && (
        <div className="space-y-6 animate-fadeIn" id="history-tab-content">
          {/* History chart compared scores over time */}
          {progress.examHistory && progress.examHistory.length > 0 ? (
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="text-base md:text-lg font-extrabold text-slate-800">
                  แผนภูมิเปรียบเทียบพัฒนาการ (Trend of Scores over Attempts)
                </h3>
                <p className="text-xs text-slate-500">ประเมินสัดส่วนคะแนนสะสมเปรียบเทียบเวลาที่ใช้ในการตอบ</p>
              </div>

              {/* Handcrafted Visual Progress Line via simple SVG */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center">
                <svg className="w-full max-w-4xl h-48 md:h-64" viewBox="0 0 800 240">
                  {/* Grid Lines */}
                  <line x1="50" y1="20" x2="780" y2="20" stroke="#f1f5f9" strokeWidth="2" />
                  <line x1="50" y1="70" x2="780" y2="70" stroke="#f1f5f9" strokeWidth="2" />
                  <line x1="50" y1="120" x2="780" y2="120" stroke="#f1f5f9" strokeWidth="2" />
                  <line x1="50" y1="170" x2="780" y2="170" stroke="#f1f5f9" strokeWidth="2" />
                  <line x1="50" y1="210" x2="780" y2="210" stroke="#cbd5e1" strokeWidth="2" />

                  {/* Score axis label */}
                  <text x="15" y="25" fill="#94a3b8" fontSize="10" fontWeight="bold">100%</text>
                  <text x="20" y="120" fill="#94a3b8" fontSize="10" fontWeight="bold">50%</text>
                  <text x="25" y="215" fill="#94a3b8" fontSize="10" fontWeight="bold">0%</text>

                  {/* Draw the points and lines */}
                  {(() => {
                    const items = [...(progress.examHistory || [])].reverse();
                    if (items.length < 1) return null;

                    const width = 730;
                    const xStep = items.length > 1 ? width / (items.length - 1) : width;
                    const points: { x: number; y: number; val: number; label: string; time: number }[] = [];

                    items.forEach((item, idx) => {
                      const percent = item.total > 0 ? (item.score / item.total) : 0;
                      const x = 50 + (idx * xStep);
                      const y = 210 - (percent * 190); // Scale 0-100% within 210 - 20 (height of chart)
                      points.push({ x, y, val: Math.round(percent * 100), label: item.categoryLabel, time: item.timeSpent });
                    });

                    // Build path
                    let d = '';
                    points.forEach((pt, idx) => {
                      if (idx === 0) d += `M ${pt.x} ${pt.y}`;
                      else d += ` L ${pt.x} ${pt.y}`;
                    });

                    return (
                      <>
                        {/* Area fill */}
                        {points.length > 1 && (
                          <path
                            d={`${d} L ${points[points.length - 1].x} 210 L ${points[0].x} 210 Z`}
                            fill="url(#score-area-grad)"
                            opacity="0.15"
                          />
                        )}

                        {/* Gradient definitions */}
                        <defs>
                          <linearGradient id="score-area-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FFD400" />
                            <stop offset="100%" stopColor="#111111" />
                          </linearGradient>
                        </defs>

                        {/* Main score line */}
                        <path
                          d={d}
                          fill="none"
                          stroke="#FFD400"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Nodes / Dots */}
                        {points.map((pt, idx) => (
                          <g key={idx} className="cursor-pointer group">
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="6"
                              fill="#ffffff"
                              stroke="#FFD400"
                              strokeWidth="3"
                            />
                            {/* Hover tooltip */}
                            <rect
                              x={pt.x - 50}
                              y={pt.y - 45}
                              width="100"
                              height="35"
                              rx="8"
                              fill="#1e293b"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                            <text
                              x={pt.x}
                              y={pt.y - 32}
                              fill="#ffffff"
                              fontSize="10"
                              fontWeight="bold"
                              textAnchor="middle"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              {pt.val}% ({pt.time}s)
                            </text>
                            <text
                              x={pt.x}
                              y={pt.y - 20}
                              fill="#94a3b8"
                              fontSize="8"
                              textAnchor="middle"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              {pt.label.slice(0, 10)}...
                            </text>

                            {/* Attemp label */}
                            <text
                              x={pt.x}
                              y="225"
                              fill="#64748b"
                              fontSize="8"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              รอบที่ {idx + 1}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
                <span className="text-[10px] text-slate-500 font-medium font-sans mt-2">
                  💡 คำแนะนำ: วางเม้าส์เหนือนอกจุดแดงบนแผนภูมิต้นแบบ เพื่อประเมินสัดส่วน % คะแนนเฉลี่ย และเวลาทำสอบสะสมรายรอบ
                </span>
              </div>
            </div>
          ) : null}

          {/* Table list of attempts */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-base md:text-lg font-extrabold text-slate-800">
                  บันทึกสมรรถนะรายรอบ (Detailed Exam Attempt History)
                </h3>
                <p className="text-xs text-slate-500">รายการเรียงลำดับจากล่าสุด ย้อนอดีต</p>
              </div>

              {progress.examHistory && progress.examHistory.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('ต้องการล้างประวัติการสอบจำลองทั้งหมดหรือไม่?')) {
                      saveProgress({
                        ...progress,
                        examHistory: []
                      });
                    }
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ล้างประวัติทั้งหมด</span>
                </button>
              )}
            </div>

            {/* Table layout */}
            {!progress.examHistory || progress.examHistory.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                ไม่มีประวัติการสอบจำลองที่สมบูรณ์ในระบบ ณ ขณะนี้ ทำการลุยข้อสอบกันเถอะ!
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200" id="history-attempts-table">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-bold font-sans">
                      <th className="p-4">ลำดับ / วันที่สอบ</th>
                      <th className="p-4">วิชาเอก / ชุดข้อสอบ</th>
                      <th className="p-4">โหมด</th>
                      <th className="p-4">เวลาที่ใช้</th>
                      <th className="p-4">คะแนนที่ได้</th>
                      <th className="p-4">ผลวิเคราะห์</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                    {progress.examHistory.map((item, index) => {
                      const idxInverted = progress.examHistory!.length - index;
                      const percent = item.total > 0 ? Math.round((item.score / item.total) * 100) : 0;
                      let percentColor = 'text-red-600 bg-red-50 border-red-200';
                      if (percent >= 80) percentColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
                      else if (percent >= 50) percentColor = 'text-amber-700 bg-amber-50 border-amber-200';

                      // Format timeSpent to minute:second
                      const min = Math.floor(item.timeSpent / 60);
                      const sec = item.timeSpent % 60;
                      const timeStr = min > 0 ? `${min} นาที ${sec} วิ` : `${sec} วินาที`;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 font-sans space-y-1">
                            <span className="font-bold text-slate-800">รอบที่ {idxInverted}</span>
                            <div className="text-[10px] text-slate-400 flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>{item.date}</span>
                            </div>
                          </td>
                          <td className="p-4 font-extrabold text-slate-800">{item.categoryLabel}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              item.mode === 'simulated' 
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}>
                              {item.mode === 'simulated' ? 'จำลองข้อสอบ' : 'ฝึกทีละข้อ'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center space-x-1 text-slate-500">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{timeStr}</span>
                            </div>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-900">
                            {item.score} / {item.total} ข้อ
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${percentColor}`}>
                              {percent}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
