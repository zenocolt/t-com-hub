/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProgress } from '../types';
import {
  Cpu,
  Globe,
  Code2,
  Database,
  BookOpen,
  Award,
  ArrowLeft,
  Timer,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Play,
  AlertTriangle
} from 'lucide-react';

interface PartBPracticeProps {
  progress: UserProgress;
  startQuiz: (mode: 'practice' | 'simulated', category?: string, count?: number) => void;
  setCurrentTab: (tab: string) => void;
}

export default function PartBPractice({ progress, startQuiz, setCurrentTab }: PartBPracticeProps) {
  const categories = [
    {
      id: 'hardware',
      name: 'ฮาร์ดแวร์และสถาปัตยกรรม',
      icon: <Cpu className="w-6 h-6 text-[#111111]" />,
      colorBg: 'bg-[#FFD400]/30',
      borderHover: 'hover:border-[#FFD400]',
      desc: 'วงรอบการทำงาน CPU, แคช, หน่วยความจำ RAM/ROM, ระบบบันทึกข้อมูล RAID และสถาปัตยกรรมคอมพิวเตอร์'
    },
    {
      id: 'network',
      name: 'ระบบปฏิบัติการและเครือข่าย',
      icon: <Globe className="w-6 h-6 text-[#111111]" />,
      colorBg: 'bg-[#FFD400]/30',
      borderHover: 'hover:border-[#FFD400]',
      desc: 'OSI Model 7 เลเยอร์, Subnetting IP, โปรโตคอล TCP/UDP/HTTP, ความปลอดภัยเครือข่าย และระบบปฏิบัติการ'
    },
    {
      id: 'programming',
      name: 'การเขียนโปรแกรมและซอฟต์แวร์',
      icon: <Code2 className="w-6 h-6 text-[#111111]" />,
      colorBg: 'bg-[#FFD400]/30',
      borderHover: 'hover:border-[#FFD400]',
      desc: 'โครงสร้างข้อมูล LIFO/FIFO, OOP, อัลกอริทึม Binary Search, ความซับซ้อน Big-O และ SDLC'
    },
    {
      id: 'database',
      name: 'ระบบฐานข้อมูลและการออกแบบ',
      icon: <Database className="w-6 h-6 text-[#111111]" />,
      colorBg: 'bg-[#FFD400]/30',
      borderHover: 'hover:border-[#FFD400]',
      desc: 'ความสัมพันธ์ตาราง, Primary/Foreign Key, การทำ Normalization 1NF–3NF, SQL คำสั่งพื้นฐาน'
    },
    {
      id: 'education_vocational',
      name: 'กฎหมายและเทคโนโลยีอาชีวะ',
      icon: <BookOpen className="w-6 h-6 text-[#111111]" />,
      colorBg: 'bg-[#FFD400]/30',
      borderHover: 'hover:border-[#FFD400]',
      desc: 'พ.ร.บ.อาชีวศึกษา 2551, หลักสูตรฐานสมรรถนะ, อาชีวระบบทวิภาคี และสื่อการสอนด้านเทคโนโลยี'
    }
  ];

  // Stats
  const partBStats = categories.map(c => progress.categoryScores[c.id] || { correct: 0, total: 0 });
  const totalSolved = partBStats.reduce((acc, s) => acc + s.total, 0);
  const totalCorrect = partBStats.reduce((acc, s) => acc + s.correct, 0);
  const avgAccuracy = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

  const scoredCats = categories.map(cat => {
    const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
    const pct = stats.total > 0 ? (stats.correct / stats.total) * 100 : null;
    return { ...cat, pct };
  });

  const strongCats = scoredCats.filter(c => c.pct !== null && c.pct >= 70).map(c => c.name);
  const weakCats = scoredCats.filter(c => c.pct !== null && c.pct < 70).map(c => c.name);

  return (
    <div className="space-y-8" id="part-b-practice-container">
      {/* Back + Label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className="text-slate-500 hover:text-[#111111] font-semibold text-sm flex items-center space-x-1 cursor-pointer self-start transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ย้อนกลับไปหน้าแรก</span>
        </button>
        <div className="bg-[#FFD400]/30 text-[#111111] text-xs px-3 py-1 rounded-full font-bold border border-[#FFD400]/60 self-start sm:self-center">
          หลักสูตรการสอบครูผู้ช่วย สอศ. ภาค ข (ความรู้ความสามารถเฉพาะตำแหน่ง)
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-[#FFD400] via-[#FFE566] to-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-lg border border-[#FFD400]/60">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 scale-150 pointer-events-none">
          <Award className="w-96 h-96 text-[#111111]" />
        </div>

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-[#111111]/10 px-3 py-1 rounded-full text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-[#111111]" />
            <span className="text-[#111111]">วิชาเอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
            คลังข้อสอบวิชาเอกคอมพิวเตอร์ (ภาค ข)
          </h1>
          <p className="text-[#111111]/70 text-sm md:text-base leading-relaxed">
            รวบรวมแนวข้อสอบ ภาค ข วิชาเอกคอมพิวเตอร์และเทคโนโลยีสารสนเทศ สอศ. ครอบคลุม 5 กลุ่มวิชา
            ได้แก่ ฮาร์ดแวร์, เครือข่าย, การเขียนโปรแกรม, ฐานข้อมูล และกฎหมายอาชีวะ
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => startQuiz('simulated', undefined, 20)}
              className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>สอบจำลองจับเวลา ภาค ข (20 ข้อ)</span>
            </button>
            <button
              onClick={() => startQuiz('simulated', undefined, 10)}
              className="bg-[#111111]/20 hover:bg-[#111111]/30 text-[#111111] font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center space-x-2 border border-[#111111]/30 cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              <span>สอบจำลองแบบเร็ว (10 ข้อ)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="bg-[#FFD400]/30 p-3 rounded-xl">
            <HelpCircle className="w-6 h-6 text-[#111111]" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">ตอบคำถาม ภาค ข แล้ว</span>
            <span className="text-2xl font-extrabold text-slate-800 block">
              {totalSolved} <span className="text-xs text-slate-500 font-normal">ข้อ</span>
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="bg-emerald-50 p-3 rounded-xl">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">ความถูกต้องรวม ภาค ข</span>
            <span className="text-2xl font-extrabold text-slate-800 block">{avgAccuracy}%</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-center space-y-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-600">วิเคราะห์จุดแข็ง-จุดอ่อน ภาค ข</span>
          </div>
          {totalSolved === 0 ? (
            <p className="text-xs text-slate-400">เริ่มทำข้อสอบเพื่อให้ระบบวิเคราะห์จุดเด่นและจุดที่ควรเสริมของคุณ</p>
          ) : (
            <div className="space-y-2">
              {strongCats.length > 0 && (
                <div className="flex items-start space-x-1">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">จุดแข็ง:</span>
                  <span className="text-xs text-slate-600 font-medium">{strongCats.join(', ')}</span>
                </div>
              )}
              {weakCats.length > 0 && (
                <div className="flex items-start space-x-1">
                  <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded">จุดอ่อน:</span>
                  <span className="text-xs text-slate-600 font-medium">{weakCats.join(', ')}</span>
                </div>
              )}
              {weakCats.length === 0 && strongCats.length > 0 && (
                <p className="text-xs text-emerald-600 font-bold">🎉 สุดยอด! คุณทำคะแนนได้ดีเยี่ยมทุกหมวด ภาค ข</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Categories Grid */}
      <div className="space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-extrabold text-slate-800">วิชาสอบย่อยในหมวดวิชาเอกคอมพิวเตอร์ (ภาค ข)</h2>
          <p className="text-xs text-slate-500">เลือกทำข้อสอบรายวิชา เฉลยอธิบายทันทีพร้อมแนวคิดและเทคนิคการจดจำ</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="part-b-categories-grid">
          {categories.map((cat) => {
            const stats = progress.categoryScores[cat.id] || { correct: 0, total: 0 };
            const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;

            return (
              <div
                key={cat.id}
                className={`bg-white border border-slate-200 ${cat.borderHover} hover:shadow-lg rounded-2xl p-6 transition-all flex flex-col justify-between group`}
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
                    {stats.total > 0 ? (
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        percentage !== null && percentage >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        ถูกต้อง {percentage}% ({stats.correct}/{stats.total})
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">ยังไม่ได้ทำ</span>
                    )}
                    {percentage !== null && percentage < 70 && (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => startQuiz('practice', cat.id)}
                      className="bg-slate-50 hover:bg-[#FFD400]/20 text-slate-700 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
                    >
                      ฝึกซ้อมอธิบาย
                    </button>
                    <button
                      onClick={() => startQuiz('simulated', cat.id)}
                      className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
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
