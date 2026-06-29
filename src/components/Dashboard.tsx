/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProgress, Question } from '../types';
import { PRELOADED_QUESTIONS } from '../data/questions';
import { 
  Award, 
  Flame, 
  CheckCircle, 
  Timer, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  Activity,
  AlertTriangle,
  Play,
  RotateCcw,
  TrendingUp,
  Target
} from 'lucide-react';

interface DashboardProps {
  progress: UserProgress;
  startQuiz: (mode: 'practice' | 'simulated', category?: string, count?: number) => void;
  resetProgress: () => void;
  setCurrentTab: (tab: string) => void;
  saveProgress: (newProgress: UserProgress) => void;
}

export default function Dashboard({ progress, startQuiz, resetProgress, setCurrentTab, saveProgress }: DashboardProps) {
  // Group questions by category
  const categories = [
    { id: 'hardware', name: 'ฮาร์ดแวร์และสถาปัตยกรรม', icon: '💻', desc: 'วงรอบการทำงาน CPU, แคช, หน่วยความจำ, ระบบบันทึกข้อมูล (RAID)' },
    { id: 'network', name: 'ระบบปฏิบัติการและเครือข่าย', icon: '🌐', desc: 'OSI Model 7 เลเยอร์, Subnetting, โปรโตคอล TCP/UDP, ความปลอดภัย' },
    { id: 'programming', name: 'การเขียนโปรแกรมและซอฟต์แวร์', icon: '⚡', desc: 'โครงสร้างข้อมูล LIFO/FIFO, OOP, อัลกอริทึม Binary Search, SDLC' },
    { id: 'database', name: 'ระบบฐานข้อมูลและการออกแบบ', icon: '💾', desc: 'ความสัมพันธ์ตาราง, คีย์ภายนอก, การทำ Normalization 1NF-3NF' },
    { id: 'education_vocational', name: 'กฎหมายและเทคโนโลยีอาชีวะ', icon: '🏫', desc: 'พ.ร.บ.อาชีวศึกษา 2551, หลักสูตรฐานสมรรถนะ, อาชีวระบบทวิภาคี' }
  ];

  // Calculate some simple stats
  const totalCompleted = progress.completedQuizzes.length;
  const averageScore = totalCompleted > 0 
    ? Math.round(progress.completedQuizzes.reduce((acc, q) => acc + (q.score / q.total) * 100, 0) / totalCompleted) 
    : 0;

  // Daily Goal Calculations
  const dailyGoal = progress.dailyGoal || 10;
  const todayStr = new Date().toLocaleDateString('th-TH');
  const questionsAnsweredToday = progress.completedQuizzes
    .filter(quiz => quiz.date === todayStr)
    .reduce((sum, quiz) => sum + quiz.total, 0);

  const goalPercentage = Math.min(Math.round((questionsAnsweredToday / dailyGoal) * 100), 100);

  const handleUpdateGoal = (newGoal: number) => {
    if (newGoal < 1) return;
    saveProgress({
      ...progress,
      dailyGoal: newGoal
    });
  };

  // Find strong and weak categories based on practice data
  const sortedCategories = categories.map(cat => {
    const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
    const percentage = stats.total > 0 ? (stats.correct / stats.total) * 100 : null;
    return { ...cat, percentage, totalSolved: stats.total };
  });

  const solvedAny = sortedCategories.some(cat => cat.totalSolved > 0);
  const strongCats = sortedCategories
    .filter(cat => cat.percentage !== null && cat.percentage >= 70)
    .map(cat => cat.name);
  const weakCats = sortedCategories
    .filter(cat => cat.percentage !== null && cat.percentage < 70)
    .map(cat => cat.name);

  return (
    <div className="space-y-8" id="dashboard-container">
      {/* Welcome Banner */}
      <div className="bg-[#FFD400] rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-6">
          <Award className="w-96 h-96 text-[#111111]" />
        </div>

        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="bg-[#111111]/20 text-[#111111] text-xs font-bold px-3 py-1 rounded-full border border-[#111111]/20 tracking-wider">
            PREPARATION HUBS
          </span>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
            ครูคอม Hub 
          </h1>
          <p className="text-[#111111]/70 text-sm md:text-base leading-relaxed">
            ยินดีต้อนรับสู่ระบบฝึกอบรมและทักษะประมวลผลก่อนสอบครูผู้ช่วยอาชีวศึกษา (กรณีพิเศษ) เอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ 
            ร่วมประลองฝีมือวิชาเอกที่ตรงประเด็น ครอบคลุมกฎหมายอาชีวะ และประเมินจุดแข็งจุดอ่อนเพื่อเสริมความพร้อมสู่ห้องสอบจริง
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              id="start-full-simulated-btn"
              onClick={() => startQuiz('simulated', undefined, 20)}
              className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>สอบจำลองจับเวลา (20 ข้อ)</span>
            </button>
            <button
              id="start-quick-simulated-btn"
              onClick={() => startQuiz('simulated', undefined, 10)}
              className="bg-[#111111]/20 hover:bg-[#111111]/30 text-[#111111] px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 border border-[#111111]/30 shadow-md cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              <span>สอบจำลองแบบเร็ว (10 ข้อ)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Daily Practice Goal Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4" id="daily-goal-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-[#FFD400]/30 text-[#111111] p-2.5 rounded-xl">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">เป้าหมายฝึกฝนประจำวัน (Daily Goal)</h2>
              <p className="text-xs text-slate-500">
                ตั้งเป้าหมายจำนวนข้อสอบที่ต้องการทำให้สำเร็จในแต่ละวันเพื่อกระตุ้นวินัยในการเตรียมสอบ
              </p>
            </div>
          </div>
          
          {/* Goal Controller */}
          <div className="flex items-center space-x-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 self-start sm:self-center">
            <button
              onClick={() => handleUpdateGoal(dailyGoal - 5)}
              disabled={dailyGoal <= 5}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold text-xs cursor-pointer"
              title="ลดเป้าหมาย 5 ข้อ"
            >
              -5
            </button>
            <span className="text-sm font-extrabold text-slate-800 px-3 w-16 text-center">
              {dailyGoal} ข้อ
            </span>
            <button
              onClick={() => handleUpdateGoal(dailyGoal + 5)}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors font-bold text-xs cursor-pointer"
              title="เพิ่มเป้าหมาย 5 ข้อ"
            >
              +5
            </button>
          </div>
        </div>

        {/* Progress Bar and Indicator */}
        <div className="space-y-2">
          <div className="flex justify-between items-baseline text-xs font-semibold text-slate-600">
            <div className="flex items-center space-x-1.5">
              <span>ความคืบหน้าวันนี้:</span>
              <span className="text-sm font-extrabold text-[#111111] bg-[#FFD400]/30 px-2 py-0.5 rounded-md">
                {questionsAnsweredToday}
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-sm font-bold text-slate-700">
                {dailyGoal} ข้อ
              </span>
            </div>
            <span className="text-sm font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
              {goalPercentage}%
            </span>
          </div>

          {/* Visual Bar */}
          <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden border border-slate-200/50">
            <div 
              className={`h-full transition-all duration-500 ease-out rounded-full ${
                questionsAnsweredToday >= dailyGoal 
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse' 
                  : 'bg-[#FFD400]'
              }`}
              style={{ width: `${goalPercentage}%` }}
            />
          </div>

          {/* Encouraging text */}
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-slate-500 flex items-center space-x-1">
              {questionsAnsweredToday >= dailyGoal ? (
                <span className="text-emerald-600 font-bold flex items-center">
                  🎉 ยินดีด้วยครับ! คุณบรรลุเป้าหมายการทบทวนประจำวันเรียบร้อยแล้วครูอาชีวะคนเก่ง!
                </span>
              ) : questionsAnsweredToday > 0 ? (
                <span>
                  ทำข้อสอบไปแล้ว {questionsAnsweredToday} ข้อ เหลืออีกเพียง {Math.max(0, dailyGoal - questionsAnsweredToday)} ข้อจะสำเร็จเป้าหมาย สู้ๆ ครับ!
                </span>
              ) : (
                <span>
                  วันนี้คุณยังไม่มีการทำข้อสอบเลย ลองเริ่มทำข้อสอบเพื่อเก็บคะแนนวันนี้กันครับ!
                </span>
              )}
            </p>
            {questionsAnsweredToday >= dailyGoal && (
              <span className="text-[10px] uppercase tracking-wider font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Completed
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-section">
        {/* Stat 1: Streak */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-medium">สถิติลุยโจทย์ติดต่อกัน</span>
            <div className="text-2xl font-bold text-slate-800 flex items-baseline space-x-1">
              <span>{progress.streak}</span>
              <span className="text-xs text-slate-500 font-normal">วันต่อเนื่อง</span>
            </div>
          </div>
          <div className="bg-orange-50 text-orange-600 p-3 rounded-2xl">
            <Flame className="w-6 h-6 fill-current animate-pulse" />
          </div>
        </div>

        {/* Stat 2: Completed Quizzes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-medium">จำนวนรอบการทำข้อสอบ</span>
            <div className="text-2xl font-bold text-slate-800 flex items-baseline space-x-1">
              <span>{totalCompleted}</span>
              <span className="text-xs text-slate-500 font-normal">ครั้งที่สอบเสร็จ</span>
            </div>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 3: Average Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-medium">คะแนนเฉลี่ยรวม</span>
            <div className="text-2xl font-bold text-slate-800 flex items-baseline space-x-1">
              <span>{averageScore}%</span>
              <span className="text-xs text-slate-500 font-normal">ความถูกต้อง</span>
            </div>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 4: Total Preloaded Questions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-medium">ข้อสอบที่มีอยู่ในคลัง</span>
            <div className="text-2xl font-bold text-slate-800 flex items-baseline space-x-1">
              <span>{PRELOADED_QUESTIONS.length}</span>
              <span className="text-xs text-slate-500 font-normal">ข้อมาตรฐาน</span>
            </div>
          </div>
          <div className="bg-purple-50 text-purple-600 p-3 rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Weak / Strong topics analysis */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-[#FFD400]" />
            <h2 className="text-lg font-bold text-slate-800">วิเคราะห์จุดอ่อน-จุดแข็ง</h2>
          </div>
          
          {!solvedAny ? (
            <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
              <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500 leading-relaxed">
                ยังไม่มีข้อมูลการวิเคราะห์ความสามารถ กรุณาทำข้อสอบหรือซ้อมตอบคำถามอย่างน้อย 1 ครั้ง เพื่อระบุจุดแข็งและหัวข้อที่ต้องปรับปรุง
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              {strongCats.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center w-max space-x-1">
                    <CheckCircle className="w-3 h-3 text-emerald-600" />
                    <span>จุดแข็งที่ควรคงรักษาไว้ (≥70%):</span>
                  </span>
                  <ul className="list-disc list-inside text-slate-600 text-xs pl-1.5 space-y-1">
                    {strongCats.map((cat, i) => (
                      <li key={i}>{cat}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {weakCats.length > 0 ? (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-full flex items-center w-max space-x-1">
                    <AlertTriangle className="w-3 h-3 text-red-600" />
                    <span>จุดอ่อนที่ต้องทบทวนด่วน (&lt;70%):</span>
                  </span>
                  <ul className="list-disc list-inside text-slate-600 text-xs pl-1.5 space-y-1">
                    {weakCats.map((cat, i) => (
                      <li key={i} className="text-slate-700 font-medium">{cat}</li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-slate-400 leading-normal pt-1">
                    *คำแนะนำ: ลองเลือกฝึกฝนข้อสอบเฉพาะวิชาในกลุ่มรายวิชาที่เป็นจุดอ่อนเพื่อเพิ่มทักษะความคุ้นเคยอย่างแม่นยำ
                  </p>
                </div>
              ) : (
                <p className="text-xs text-emerald-700 font-medium">
                  ยินดีด้วย! คะแนนเฉลี่ยทุกหมวดวิชาเอกของคุณอยู่ในเกณฑ์ดีเยี่ยม (สูงกว่า 70%) ลุยทำข้อสอบจับเวลาเพิ่มความชำนาญเลยครับ
                </p>
              )}
            </div>
          )}
        </div>

        {solvedAny && (
          <button
            onClick={resetProgress}
            className="text-slate-400 hover:text-[#111111] text-xs font-medium flex items-center space-x-1.5 self-start pt-4 border-t border-slate-100 w-full transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้างสถิติและผลการเรียนทั้งหมด</span>
          </button>
        )}
      </div>

      {/* Categories Grid for Practice */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-0.5">
            <h2 className="text-xl font-extrabold text-slate-800">ฝึกหัดทีละหมวดวิชาเอก (Category Practice)</h2>
            <p className="text-xs text-slate-500">ฝึกซ้อมทำข้อสอบโดยไม่มีเวลาจำกัด เฉลยทันทีข้อต่อข้อ พร้อมคำอธิบายเชิงลึก</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4" id="categories-grid">
          {categories.map((cat) => {
            const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
            const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;
            
            return (
              <div 
                key={cat.id} 
                className="bg-white border border-slate-200 hover:border-[#FFD400] hover:shadow-md rounded-2xl p-5 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="text-3xl bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-800 text-sm leading-tight group-hover:text-[#111111] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 space-y-3">
                  {stats.total > 0 ? (
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-400 font-medium">ตอบแล้ว {stats.total} ข้อ</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        (percentage ?? 0) >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        ถูกต้อง {percentage}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400">ยังไม่เคยฝึกฝน</span>
                  )}

                  <button
                    onClick={() => startQuiz('practice', cat.id)}
                    className="w-full bg-slate-50 hover:bg-[#FFD400] hover:text-[#111111] text-slate-700 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <span>เริ่มฝึกข้อสอบ</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Exams Feature Promotion Card */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg border border-indigo-950 mt-8">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 scale-150 pointer-events-none">
          <BookOpen className="w-64 h-64" />
        </div>
        <div className="max-w-2xl space-y-3 relative z-10">
          <span className="bg-indigo-500/30 text-indigo-300 text-xs font-bold px-2.5 py-1 rounded-md border border-indigo-500/20">
            ฟีเจอร์ใหม่ (New Feature)
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">
            สร้าง จัดหมวดหมู่ และฝึกฝนข้อสอบของคุณเอง!
          </h3>
          <p className="text-indigo-200 text-xs md:text-sm leading-relaxed">
            เพิ่มความมั่นใจในการทำข้อสอบด้วยการสร้างชุดข้อสอบส่วนบุคคล บันทึกคำถามและตัวเลือกที่คุณจดจำหรือพบบ่อย พร้อมระบบดาวน์โหลดและนำเข้าไฟล์ (.json) เพื่อแชร์ไปประลองกับกลุ่มเพื่อนได้ฟรี
          </p>
          <div className="pt-2">
            <button
              onClick={() => setCurrentTab('custom-exams')}
              className="bg-white hover:bg-indigo-50 text-indigo-950 font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center space-x-1"
            >
              <span>ไปที่เมนูสร้างข้อสอบของฉัน</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
