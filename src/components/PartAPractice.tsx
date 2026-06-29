/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProgress } from '../types';
import { 
  Calculator, 
  BookOpen, 
  GraduationCap, 
  Award, 
  Sparkles, 
  ArrowLeft,
  Timer,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

interface PartAPracticeProps {
  progress: UserProgress;
  startQuiz: (mode: 'practice' | 'simulated', category?: string, count?: number) => void;
  setCurrentTab: (tab: string) => void;
  resetProgress: () => void;
}

export default function PartAPractice({ progress, startQuiz, setCurrentTab, resetProgress }: PartAPracticeProps) {
  // Define Part A categories
  const partACategories = [
    { 
      id: 'math_parta', 
      name: 'คิดวิเคราะห์เชิงปริมาณและเหตุผล (คณิตศาสตร์)', 
      icon: <Calculator className="w-6 h-6 text-indigo-600" />, 
      colorBg: 'bg-indigo-50',
      borderColor: 'hover:border-indigo-300',
      desc: 'อนุกรมตัวเลข, อุปมาอุปไมย, การเทียบบัญญัติไตรยางศ์, โจทย์ร้อยละ/เปอร์เซ็นต์ และเซตเวนน์-ออยเลอร์',
      count: 5
    },
    { 
      id: 'thai_parta', 
      name: 'วิชาภาษาไทย', 
      icon: <BookOpen className="w-6 h-6 text-emerald-600" />, 
      colorBg: 'bg-emerald-50',
      borderColor: 'hover:border-emerald-300',
      desc: 'หลักภาษาไทย, สะกดคำถูกต้องตามพจนานุกรม, ลักษณนาม, โครงสร้างกริยา/คำนาม, สำนวนไทย และการตีความ',
      count: 5
    },
    { 
      id: 'english_parta', 
      name: 'วิชาภาษาอังกฤษ', 
      icon: <GraduationCap className="w-6 h-6 text-amber-600" />, 
      colorBg: 'bg-amber-50',
      borderColor: 'hover:border-amber-300',
      desc: 'Present Perfect/Simple Grammar, คำศัพท์ (Synonym), บทสนทนาในชีวิตประจำวัน, และคำศัพท์สายอาชีพ',
      count: 5
    }
  ];

  // Calculate statistics for Part A
  const mathStats = progress.categoryScores['math_parta'] || { correct: 0, total: 0 };
  const thaiStats = progress.categoryScores['thai_parta'] || { correct: 0, total: 0 };
  const englishStats = progress.categoryScores['english_parta'] || { correct: 0, total: 0 };

  const totalPartASolved = mathStats.total + thaiStats.total + englishStats.total;
  const totalPartACorrect = mathStats.correct + thaiStats.correct + englishStats.correct;
  const averagePartAAccuracy = totalPartASolved > 0 
    ? Math.round((totalPartACorrect / totalPartASolved) * 100) 
    : 0;

  // Weak/Strong for Part A
  const scoredCategories = partACategories.map(cat => {
    const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
    const pct = stats.total > 0 ? (stats.correct / stats.total) * 100 : null;
    return { ...cat, pct, total: stats.total };
  });

  const strongPartA = scoredCategories
    .filter(cat => cat.pct !== null && cat.pct >= 70)
    .map(cat => cat.name);
  const weakPartA = scoredCategories
    .filter(cat => cat.pct !== null && cat.pct < 70)
    .map(cat => cat.name);

  return (
    <div className="space-y-8 animate-fade-in" id="part-a-practice-container">
      {/* Navigation and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className="text-slate-500 hover:text-slate-800 font-semibold text-sm flex items-center space-x-1 cursor-pointer self-start transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ย้อนกลับไปหน้าแรก</span>
        </button>
        <div className="bg-[#111111] text-[#FFD400] text-xs px-3 py-1 rounded-full font-bold border border-[#FFD400]/40 self-start sm:self-center">
          หลักสูตรการสอบครูผู้ช่วย สอศ. ภาค ก (ความรู้ความสามารถทั่วไป)
        </div>
      </div>

      {/* Hero Banner Section */}
      <div className="bg-[#111111] rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-lg border border-black">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 scale-150 pointer-events-none">
          <Award className="w-96 h-96 text-[#FFD400]" />
        </div>

        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-[#FFD400]/20 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD400] fill-[#FFD400]" />
            <span className="text-[#FFD400]">คลังข้อสอบ ภาค ก แบบปรับแต่งใหม่</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
            คลังข้อสอบความรู้ความสามารถทั่วไป (ภาค ก)
          </h1>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            รวบรวมแนวข้อสอบภาค ก สังกัด สอศ. สำหรับเตรียมสอบกรณีพิเศษและทั่วไป ครอบคลุมวิชาคิดวิเคราะห์เชิงปริมาณ (คณิตศาสตร์), วิชาภาษาไทย เพื่อการสื่อสารอย่างถูกต้อง และวิชาภาษาอังกฤษพื้นฐานสำหรับการทำงาน
          </p>
          
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => startQuiz('simulated', 'all_parta', 15)}
              className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 cursor-pointer"
            >
              <Timer className="w-4 h-4 animate-pulse" />
              <span>สอบจำลองจับเวลา ภาค ก (15 ข้อ)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stat Section for Part A */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Solved Stats Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="bg-[#FFD400]/20 text-[#111111] p-3 rounded-xl">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">ตอบคำถามภาค ก แล้ว</span>
            <span className="text-2xl font-extrabold text-slate-800 block">
              {totalPartASolved} <span className="text-xs text-slate-500 font-normal">ข้อ</span>
            </span>
          </div>
        </div>

        {/* Accuracy Stats Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">ความถูกต้องรวม ภาค ก</span>
            <span className="text-2xl font-extrabold text-slate-800 block">
              {averagePartAAccuracy}%
            </span>
          </div>
        </div>

        {/* Diagnosis & Recommendations Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-center space-y-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-600">วิเคราะห์จุดแข็ง-จุดอ่อน ภาค ก</span>
          </div>

          {totalPartASolved === 0 ? (
            <p className="text-xs text-slate-400">
              เมื่อเริ่มทำข้อสอบ ระบบจะวิเคราะห์จุดเด่นและจุดที่ควรปรับปรุงเพื่อเสนอวิชาแนะแนวแก่คุณโดยเฉพาะ
            </p>
          ) : (
            <div className="space-y-2">
              {strongPartA.length > 0 && (
                <div className="flex items-start space-x-1">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">จุดแข็ง:</span>
                  <span className="text-xs text-slate-600 font-medium truncate max-w-[200px]">{strongPartA.join(', ')}</span>
                </div>
              )}
              {weakPartA.length > 0 && (
                <div className="flex items-start space-x-1">
                  <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded">จุดอ่อน:</span>
                  <span className="text-xs text-slate-600 font-medium truncate max-w-[200px]">{weakPartA.join(', ')}</span>
                </div>
              )}
              {weakPartA.length === 0 && strongPartA.length > 0 && (
                <p className="text-xs text-emerald-600 font-bold">
                  🎉 สุดยอดมาก! คุณทำคะแนนได้ดีเยี่ยมในทุกหมวดความรู้ทั่วไป ภาค ก
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Categories Section */}
      <div className="space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-extrabold text-slate-800">วิชาสอบย่อยในหมวดความรู้ทั่วไป (ภาค ก)</h2>
          <p className="text-xs text-slate-500">เลือกทำข้อสอบฝึกฝนรายวิชา เฉลยอธิบายจุดสังเกตแบบละเอียดเพื่อประมวลทักษะคิดวิเคราะห์</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="part-a-categories-grid">
          {partACategories.map((cat) => {
            const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
            const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;

            return (
              <div 
                key={cat.id}
                className={`bg-white border border-slate-200 ${cat.borderColor} hover:shadow-lg rounded-2xl p-6 transition-all flex flex-col justify-between group`}
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cat.colorBg} group-hover:scale-110 transition-transform`}>
                    {cat.icon}
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-800 text-base leading-snug group-hover:text-[#111111] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed min-h-[48px]">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-medium">คลังข้อสอบย่อย: {cat.count} ข้อ</span>
                    {stats.total > 0 ? (
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        percentage !== null && percentage >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        ถูกต้อง {percentage}% ({stats.correct}/{stats.total})
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">ยังไม่ได้ทำ</span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => startQuiz('practice', cat.id)}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
                    >
                      ฝึกซ้อมอธิบาย
                    </button>
                    <button
                      onClick={() => startQuiz('simulated', cat.id, cat.count)}
                      className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
                    >
                      สอบจริงจับเวลา
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
