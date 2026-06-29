/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Cpu, Sparkles, Award, LogOut } from 'lucide-react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user?: User | null;
  onSignOut?: () => void;
}

export default function Header({ currentTab, setCurrentTab, user, onSignOut }: HeaderProps) {
  return (
    <>
      {/* Top Brand Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs" id="top-brand-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            {/* Logo / Brand */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
              <div className="bg-[#FFD400] text-[#111111] p-1.5 rounded-lg flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-1">
                  <span className="font-sans font-bold text-sm sm:text-base text-slate-800 leading-none">ครูคอมอาชีวะ</span>
                  <span className="bg-[#FFD400]/30 text-[#111111] text-[10px] px-1.5 py-0.5 rounded font-medium border border-[#FFD400]/50">
                    สอศ.
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs text-slate-500 font-medium">คลังข้อสอบเตรียมสอบกรณีพิเศษ</span>
              </div>
            </div>

            {/* Indicator / badge + user info */}
            <div className="flex items-center space-x-2">
              <div className="hidden sm:flex bg-slate-100 text-slate-700 text-[10px] sm:text-xs px-2.5 py-1 rounded-full items-center space-x-1 border border-slate-200">
                <Award className="w-3.5 h-3.5 text-yellow-500" />
                <span className="font-semibold text-slate-800">เอกคอมพิวเตอร์ฯ</span>
              </div>
              {user && (
                <div className="flex items-center space-x-2">
                  {user.photoURL && (
                    <img src={user.photoURL} alt="avatar" className="w-7 h-7 rounded-full border border-slate-200" />
                  )}
                  <span className="hidden md:block text-xs text-slate-600 max-w-[140px] truncate">{user.displayName || user.email}</span>
                  <button
                    onClick={onSignOut}
                    title="ออกจากระบบ"
                    className="flex items-center space-x-1 text-xs text-slate-500 hover:text-[#111111] hover:bg-[#FFD400]/30 px-2 py-1.5 rounded-lg transition-colors border border-transparent hover:border-[#FFD400]/50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">ออกจากระบบ</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Menu / Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-lg" id="bottom-navigation-bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop Navigation Items (Hidden on mobile) */}
          <nav className="hidden md:flex justify-center space-x-2 py-3">
            <button
              id="nav-dashboard"
              onClick={() => setCurrentTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentTab === 'dashboard'
                  ? 'bg-[#FFD400]/30 text-[#111111] font-bold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              หน้าแรก & แผงควบคุม
            </button>
            <button
              id="nav-parta"
              onClick={() => setCurrentTab('parta')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentTab === 'parta'
                  ? 'bg-[#111111] text-[#FFD400] font-bold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              ความรู้ทั่วไป (ภาค ก)
            </button>
            <button
              id="nav-practice"
              onClick={() => setCurrentTab('practice')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentTab === 'practice' || currentTab === 'quiz'
                  ? 'bg-[#FFD400]/30 text-[#111111] font-bold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              วิชาเอกคอมพิวเตอร์ (ภาค ข)
            </button>
            <button
              id="nav-custom-exams"
              onClick={() => setCurrentTab('custom-exams')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center space-x-1 ${
                currentTab === 'custom-exams'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>สร้างข้อสอบเอง</span>
            </button>
            <button
              id="nav-review-analytics"
              onClick={() => setCurrentTab('review-analytics')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center space-x-1 ${
                currentTab === 'review-analytics'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>คลังทบทวน & วิเคราะห์</span>
            </button>
          </nav>

          {/* Mobile Tab Navigation (Hidden on desktop) */}
          <div className="md:hidden flex justify-around py-1">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`flex-1 py-1.5 text-center text-[10px] font-bold flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                currentTab === 'dashboard' ? 'text-[#111111] font-extrabold' : 'text-slate-500'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>หน้าแรก</span>
            </button>
            <button
              onClick={() => setCurrentTab('parta')}
              className={`flex-1 py-1.5 text-center text-[10px] font-bold flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                currentTab === 'parta' ? 'text-[#111111] font-extrabold' : 'text-slate-500'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>ภาค ก</span>
            </button>
            <button
              onClick={() => setCurrentTab('practice')}
              className={`flex-1 py-1.5 text-center text-[10px] font-bold flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                currentTab === 'practice' || currentTab === 'quiz' ? 'text-[#111111] font-extrabold' : 'text-slate-500'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>ภาค ข</span>
            </button>
            <button
              onClick={() => setCurrentTab('custom-exams')}
              className={`flex-1 py-1.5 text-center text-[10px] font-bold flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                currentTab === 'custom-exams' ? 'text-indigo-700' : 'text-slate-500'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>สร้างเอง</span>
            </button>
            <button
              onClick={() => setCurrentTab('review-analytics')}
              className={`flex-1 py-1.5 text-center text-[10px] font-bold flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                currentTab === 'review-analytics' ? 'text-amber-700' : 'text-slate-500'
              }`}
            >
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>ทบทวน</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
