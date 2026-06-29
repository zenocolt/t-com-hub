/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProgress, Question } from '../types';
import { 
  Plus, 
  Trash2, 
  Play, 
  Download, 
  Upload, 
  BookOpen, 
  CheckCircle, 
  HelpCircle, 
  Info, 
  FileText,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  Tag
} from 'lucide-react';

interface CustomExamsProps {
  progress: UserProgress;
  saveProgress: (newProgress: UserProgress) => void;
  startQuiz: (mode: 'practice' | 'simulated', category?: string, count?: number) => void;
  setCurrentTab: (tab: string) => void;
}

export default function CustomExams({ progress, saveProgress, startQuiz, setCurrentTab }: CustomExamsProps) {
  const customQuestions = progress.customQuestions || [];

  // Form states for creating a new question
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [questionText, setQuestionText] = useState<string>('');
  const [category, setCategory] = useState<string>('custom_computer');
  const [option1, setOption1] = useState<string>('');
  const [option2, setOption2] = useState<string>('');
  const [option3, setOption3] = useState<string>('');
  const [option4, setOption4] = useState<string>('');
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState<string>('');
  const [tagsInput, setTagsInput] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  // Search/Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Handle creating a new question
  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    // Validation
    if (!questionText.trim()) {
      setFormError('กรุณากรอกโจทย์คำถาม');
      return;
    }
    if (!option1.trim() || !option2.trim() || !option3.trim() || !option4.trim()) {
      setFormError('กรุณากรอกตัวเลือกให้ครบทั้ง 4 ตัวเลือก');
      return;
    }

    const categoryLabels: Record<string, string> = {
      custom_computer: 'วิชาเอกคอมพิวเตอร์ (สร้างเอง)',
      custom_parta: 'ความรู้ความสามารถทั่วไป ภาค ก (สร้างเอง)',
      custom_other: 'หมวดอื่นๆ (สร้างเอง)'
    };

    const parsedTags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .map(t => t.startsWith('#') ? t : `#${t}`);

    const newQuestion: Question = {
      id: `custom-q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category,
      categoryLabel: categoryLabels[category] || 'ข้อสอบสร้างเอง',
      questionText: questionText.trim(),
      options: [option1.trim(), option2.trim(), option3.trim(), option4.trim()],
      correctIndex,
      explanation: explanation.trim() || 'อธิบายรายละเอียดของข้อสอบนี้',
      tags: parsedTags
    };

    const updatedQuestions = [newQuestion, ...customQuestions];
    saveProgress({
      ...progress,
      customQuestions: updatedQuestions
    });

    // Reset Form
    setQuestionText('');
    setOption1('');
    setOption2('');
    setOption3('');
    setOption4('');
    setCorrectIndex(0);
    setExplanation('');
    setTagsInput('');
    setSuccessMessage('บันทึกข้อสอบของคุณเสร็จสิ้นแล้ว!');
    
    // Auto collapse after a brief delay
    setTimeout(() => {
      setShowCreateForm(false);
      setSuccessMessage('');
    }, 1500);
  };

  // Delete a custom question
  const handleDeleteQuestion = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อสอบข้อนี้?')) {
      const updatedQuestions = customQuestions.filter(q => q.id !== id);
      saveProgress({
        ...progress,
        customQuestions: updatedQuestions
      });
    }
  };

  // Reset/Clear all custom questions
  const handleClearAll = () => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อสอบที่สร้างเองทั้งหมด? การดำเนินการนี้ไม่สามารถย้อนกลับได้')) {
      saveProgress({
        ...progress,
        customQuestions: []
      });
    }
  };

  // Export custom questions to JSON
  const handleExportJSON = () => {
    if (customQuestions.length === 0) {
      alert('คุณยังไม่มีข้อสอบที่สร้างเองให้ส่งออก');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(customQuestions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `kru_custom_exams_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import custom questions from JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // Quick validation of array items
          const validQuestions = parsed.filter(item => {
            return (
              item.id &&
              item.category &&
              item.categoryLabel &&
              item.questionText &&
              Array.isArray(item.options) &&
              item.options.length === 4 &&
              typeof item.correctIndex === 'number'
            );
          });

          if (validQuestions.length === 0) {
            alert('ไม่พบข้อสอบที่ตรงตามรูปแบบโครงสร้างที่ถูกต้องในไฟล์นี้');
            return;
          }

          // Merge without duplicates
          const currentIds = new Set(customQuestions.map(q => q.id));
          const uniqueImported = validQuestions.filter(q => !currentIds.has(q.id));

          if (uniqueImported.length === 0) {
            alert('ข้อสอบทั้งหมดในไฟล์นี้มีอยู่แล้วในคลังของคุณ');
            return;
          }

          const merged = [...uniqueImported, ...customQuestions];
          saveProgress({
            ...progress,
            customQuestions: merged
          });

          alert(`นำเข้าข้อสอบที่สร้างเองเสร็จสิ้นจำนวน ${uniqueImported.length} ข้อ!`);
        } else {
          alert('ไฟล์ที่เลือกไม่มีรูปแบบชุดอาร์เรย์ข้อสอบที่ถูกต้อง');
        }
      } catch (error) {
        alert('เกิดข้อผิดพลาดในการอ่านหรือถอดรหัสไฟล์ JSON');
        console.error(error);
      }
    };
    fileReader.readAsText(files[0]);
    // Clear value to allow triggering change event on the same file again
    e.target.value = '';
  };

  // Filter and search logic
  const filteredQuestions = customQuestions.filter(q => {
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.options.some(o => o.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || q.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-fade-in" id="custom-exams-view">
      {/* Header and Quick Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className="text-slate-500 hover:text-slate-800 font-semibold text-sm flex items-center space-x-1 cursor-pointer self-start transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ย้อนกลับไปหน้าแรก</span>
        </button>
        <div className="bg-[#FFD400]/20 text-[#111111] text-xs px-3 py-1 rounded-full font-bold border border-[#FFD400]/60 self-start sm:self-center">
          ระบบคลังข้อสอบส่วนบุคคล (Personalized Exam Builder)
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-[#111111] rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-lg">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 scale-150 pointer-events-none">
          <ClipboardList className="w-96 h-96 text-[#FFD400]" />
        </div>

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-[#FFD400]/20 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD400]" />
            <span className="text-[#FFD400]">สร้าง ออกแบบ และทดสอบตัวกรองของคุณเอง</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-white">
            สร้างและฝึกฝนชุดข้อสอบของตัวเอง
          </h1>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            เพิ่มทักษะความจำและการเขียนประยุกต์ ด้วยการป้อนคำถาม ตัวเลือก พร้อมคำอธิบายเฉลยด้วยตัวคุณเอง คุณยังสามารถแชร์ส่งออกไฟล์ข้อสอบไปแบ่งปันเพื่อนฝูงเพื่อเตรียมสอบไปพร้อมกันได้!
          </p>
          
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showCreateForm ? 'ปิดหน้าต่างป้อนข้อสอบ' : 'เพิ่มข้อสอบใหม่ด้วยตัวเอง'}</span>
            </button>

            {customQuestions.length > 0 && (
              <button
                onClick={() => startQuiz('simulated', 'all_custom', customQuestions.length)}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>สอบจำลองด้วยข้อสอบที่คุณสร้างเอง ({customQuestions.length} ข้อ)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Create New Question Form */}
      {showCreateForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 animate-fade-in" id="create-question-form-container">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h2 className="text-base font-bold text-slate-800 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-[#111111]" />
              <span>รายละเอียดข้อสอบใหม่</span>
            </h2>
            <span className="text-xs text-slate-400 font-medium">ทุกฟิลด์จะได้รับการบันทึกในอุปกรณ์นี้</span>
          </div>

          <form onSubmit={handleCreateQuestion} className="space-y-4">
            {formError && (
              <div className="bg-red-50 text-red-700 p-3.5 rounded-xl text-xs flex items-center space-x-2 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold">{formError}</span>
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-xl text-xs flex items-center space-x-2 border border-emerald-200">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold">{successMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Category */}
              <div className="md:col-span-1 space-y-1">
                <label className="text-xs font-bold text-slate-700">หมวดหมู่ของข้อสอบ</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-hidden focus:border-[#FFD400] font-semibold"
                >
                  <option value="custom_computer">วิชาเอกคอมพิวเตอร์ (สร้างเอง)</option>
                  <option value="custom_parta">ความรู้ทั่วไป ภาค ก (สร้างเอง)</option>
                  <option value="custom_other">หมวดอื่นๆ (สร้างเอง)</option>
                </select>
              </div>

              {/* Question Text */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-700">โจทย์ข้อสอบ / คำถาม</label>
                <textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="เช่น มาตรฐานเครือข่ายไร้สายข้อใดใช้ความถี่ 5GHz ในการทำงาน?"
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-hidden focus:border-[#FFD400] font-medium resize-none"
                />
              </div>
            </div>

            {/* Options Input with Correct Answer Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                ป้อนตัวเลือกคำตอบ 4 ข้อ (กดเครื่องหมายสีเขียวเพื่อเลือกข้อที่ถูกต้องหลัก)
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Option 1 */}
                <div
                  className={`flex items-center space-x-2 border rounded-xl p-2 transition-colors ${correctIndex === 0 ? 'bg-[#FFD400]/20 border-[#FFD400]' : 'bg-slate-50 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(0)}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${correctIndex === 0 ? 'bg-[#111111] text-[#FFD400]' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    title="กำหนดให้เป็นเฉลยที่ถูกต้อง"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={option1}
                    onChange={(e) => setOption1(e.target.value)}
                    placeholder="ตัวเลือกที่ 1 (ก.)"
                    className="bg-transparent border-0 outline-hidden w-full text-xs font-medium"
                  />
                </div>

                {/* Option 2 */}
                <div
                  className={`flex items-center space-x-2 border rounded-xl p-2 transition-colors ${correctIndex === 1 ? 'bg-[#FFD400]/20 border-[#FFD400]' : 'bg-slate-50 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(1)}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${correctIndex === 1 ? 'bg-[#111111] text-[#FFD400]' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    title="กำหนดให้เป็นเฉลยที่ถูกต้อง"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={option2}
                    onChange={(e) => setOption2(e.target.value)}
                    placeholder="ตัวเลือกที่ 2 (ข.)"
                    className="bg-transparent border-0 outline-hidden w-full text-xs font-medium"
                  />
                </div>

                {/* Option 3 */}
                <div
                  className={`flex items-center space-x-2 border rounded-xl p-2 transition-colors ${correctIndex === 2 ? 'bg-[#FFD400]/20 border-[#FFD400]' : 'bg-slate-50 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(2)}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${correctIndex === 2 ? 'bg-[#111111] text-[#FFD400]' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    title="กำหนดให้เป็นเฉลยที่ถูกต้อง"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={option3}
                    onChange={(e) => setOption3(e.target.value)}
                    placeholder="ตัวเลือกที่ 3 (ค.)"
                    className="bg-transparent border-0 outline-hidden w-full text-xs font-medium"
                  />
                </div>

                {/* Option 4 */}
                <div
                  className={`flex items-center space-x-2 border rounded-xl p-2 transition-colors ${correctIndex === 3 ? 'bg-[#FFD400]/20 border-[#FFD400]' : 'bg-slate-50 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(3)}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${correctIndex === 3 ? 'bg-[#111111] text-[#FFD400]' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                    title="กำหนดให้เป็นเฉลยที่ถูกต้อง"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={option4}
                    onChange={(e) => setOption4(e.target.value)}
                    placeholder="ตัวเลือกที่ 4 (ง.)"
                    className="bg-transparent border-0 outline-hidden w-full text-xs font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>คำอธิบายเฉลยเพิ่มเติม (Explanation)</span>
              </label>
              <textarea
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="อธิบายสรุป ย่อหน้า หรือแนวคิดของหัวข้อนั้นเพื่อให้คุณใช้ทวนหลังจากกดทำข้อสอบเสร็จสิ้น"
                rows={2}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-hidden focus:border-[#FFD400] font-medium resize-none"
              />
            </div>

            {/* Tags Input */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>แฮชแท็ก / ป้ายกำกับหมวดหมู่ย่อย (คั่นด้วยเครื่องหมายจุลภาค)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="เช่น #SQL, #Photoshop, #พ.ร.บ.อาชีวะ"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden focus:border-[#FFD400] font-medium"
              />
              <span className="text-[10px] text-slate-400 block">แฮชแท็กช่วยให้คุณสร้างชุดฝึกฝนจำกัดเนื้อหาย่อยได้แม่นยำยิ่งขึ้นในหน้า คลังทบทวน & วิเคราะห์</span>
            </div>

            {/* Submit Actions */}
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] font-bold text-sm px-5 py-2 rounded-xl transition-all shadow-md cursor-pointer"
              >
                บันทึกข้อสอบลงคลัง
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Exporter / Importer Control Center */}
      <div
          className="bg-white border border-[#FFD400]/40 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-1.5">
            <ClipboardList className="w-4 h-4 text-slate-500" />
            <span>เครื่องมือนำเข้าและส่งออกข้อมูลข้อสอบ</span>
          </h3>
          <p className="text-xs text-slate-500 leading-normal">
            คุณสามารถส่งออกชุดข้อสอบที่บันทึกไว้ในเบราว์เซอร์นี้ เพื่อนำไปแชร์ให้เพื่อนใช้ทบทวน หรือเก็บเป็นไฟล์สำรอง
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Import JSON Trigger */}
          <label className="bg-[#111111] hover:bg-[#111111]/80 text-[#FFD400] px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer flex-1 md:flex-none justify-center">
            <Upload className="w-3.5 h-3.5" />
            <span>นำเข้าไฟล์ (.json)</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          {/* Export JSON Trigger */}
          <button
            onClick={handleExportJSON}
            disabled={customQuestions.length === 0}
            className="bg-[#FFD400] hover:bg-[#FFD400]/80 text-[#111111] disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer flex-1 md:flex-none justify-center"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ส่งออกคลังคุณเอง</span>
          </button>
        </div>
      </div>

      {/* Main Grid View of Custom Questions */}
      <div className="space-y-4">
        {/* Search bar and Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch justify-between" id="filter-controls">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาข้อสอบของคุณ... (เช่น โจทย์ หรือคำตอบ)"
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-hidden focus:border-[#FFD400]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-hidden focus:border-[#FFD400]"
            >
              <option value="all">แสดงทุกวิชา</option>
              <option value="custom_computer">วิชาเอกคอมพิวเตอร์ (สร้างเอง)</option>
              <option value="custom_parta">ความรู้ทั่วไป ภาค ก (สร้างเอง)</option>
              <option value="custom_other">หมวดอื่นๆ (สร้างเอง)</option>
            </select>

            {customQuestions.length > 0 && (
              <button
                onClick={handleClearAll}
                className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer"
                title="ลบข้อสอบทั้งหมด"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบหมด</span>
              </button>
            )}
          </div>
        </div>

        {/* Counter indicator */}
        <div className="flex justify-between items-center text-xs font-bold text-slate-500">
          <span>พบข้อสอบที่ตรงเงื่อนไข: {filteredQuestions.length} ข้อจากทั้งหมด {customQuestions.length} ข้อ</span>
        </div>

        {/* List of custom questions */}
        {filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center space-y-3">
            <div className="bg-[#FFD400]/20 text-[#111111] p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="font-bold text-slate-800 text-base">ไม่มีข้อสอบที่คุณสร้าง</h4>
              <p className="text-xs text-slate-500">
                คุณยังไม่ได้ป้อนข้อสอบใหม่ หรือข้อสอบที่คุณค้นหาไม่มีอยู่จริงในระบบ ลองกดปุ่ม <strong>"เพิ่มข้อสอบใหม่ด้วยตัวเอง"</strong> เพื่อเริ่มสร้างคลังข้อสอบส่วนบุคคล
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="custom-questions-grid">
            {filteredQuestions.map((q, index) => {
              const categoryColorMap: Record<string, string> = {
                custom_computer: 'bg-[#FFD400]/20 text-[#111111] border-[#FFD400]/40',
                custom_parta:    'bg-[#111111]/10 text-[#111111] border-[#111111]/20',
                custom_other:    'bg-slate-100 text-slate-700 border-slate-200'
              };

              return (
                <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all relative group">
                  <div className="space-y-3">
                    {/* Category Label and index */}
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${categoryColorMap[q.category] || categoryColorMap.custom_other}`}>
                        {q.categoryLabel}
                      </span>
                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
                        title="ลบข้อสอบข้อนี้"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Question text */}
                    <p className="font-bold text-slate-800 text-sm leading-relaxed">
                      {index + 1}. {q.questionText}
                    </p>

                    {/* Tags */}
                    {q.tags && q.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {q.tags.map(tag => (
                          <span key={tag} className="text-[9px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-md">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Show correct answer directly */}
                    <div className="space-y-1.5 pt-1">
                      {q.options.map((opt, optIdx) => (
                        <div 
                          key={optIdx} 
                          className={`text-xs p-2.5 rounded-xl flex items-center justify-between border ${
                            optIdx === q.correctIndex ? 'bg-[#FFD400] border-[#FFD400]/60 text-[#111111] font-bold' 
                              : 'bg-slate-50 text-slate-600 border-slate-100'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className={`text-[10px] uppercase tracking-wide font-extrabold w-5 h-5 rounded-md flex items-center justify-center ${
                              optIdx === q.correctIndex ? 'bg-[#111111] text-[#FFD400]' : 'bg-slate-200 text-slate-500'
                            }`}>
                              {String.fromCharCode(97 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {optIdx === q.correctIndex && (
                              <span className="text-[10px] font-bold text-[#111111] bg-[#FFD400]/50 px-1.5 py-0.5 rounded">
                              ถูกต้อง (เฉลย)
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Explanation */}
                    {q.explanation && (
                      <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/80">
                        <span className="text-[10px] font-extrabold text-slate-500 block">อรรถาธิบายเฉลย:</span>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium mt-0.5">{q.explanation}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400">ID: {q.id.slice(0, 16)}...</span>
                    <button
                      onClick={() => startQuiz('practice', q.category)}
                      className="text-xs font-bold text-[#111111] hover:text-[#111111]/70 flex items-center space-x-0.5 cursor-pointer"
                    >
                      <span>เริ่มฝึกวิชานี้</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
