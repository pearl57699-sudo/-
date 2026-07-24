import React from 'react';
import { ViewMode } from '../types';
import { GraduationCap, ShieldCheck, UserCheck, RefreshCw, Sparkles, BookOpen } from 'lucide-react';

interface NavbarProps {
  currentMode: ViewMode;
  onNavigate: (mode: ViewMode) => void;
  onResetData: () => void;
  activeClassCode?: string;
  studentName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onNavigate,
  onResetData,
  activeClassCode,
  studentName,
}) => {
  const isTeacher = currentMode === 'teacher_dashboard';
  const isStudentActive = currentMode === 'student_quiz' || currentMode === 'student_result';

  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand / Title */}
        <div 
          onClick={() => onNavigate('mode_select')}
          className="flex items-center gap-3 cursor-pointer group hover:opacity-95 transition"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-blue-300 transition">
                스마트 형성평가
              </span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                EduTech
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">중학교 실시간 퀴즈 & 자동 채점 분석</p>
          </div>
        </div>

        {/* Current Active Context Info */}
        <div className="hidden md:flex items-center gap-3">
          {isStudentActive && studentName && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-950/80 border border-blue-800 text-xs text-blue-200">
              <UserCheck className="w-4 h-4 text-blue-400" />
              <span>학생: <strong>{studentName}</strong></span>
              {activeClassCode && (
                <span className="bg-blue-800/80 px-2 py-0.5 rounded text-[11px] text-blue-100 font-mono">
                  {activeClassCode}
                </span>
              )}
            </div>
          )}

          {isTeacher && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold">교사 관리자 모드</span>
            </div>
          )}
        </div>

        {/* Navigation Action Controls */}
        <div className="flex items-center gap-2">
          {/* Mode Switcher Buttons */}
          <button
            onClick={() => onNavigate('student_login')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              currentMode.startsWith('student')
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            학생 참여
          </button>

          <button
            onClick={() => {
              if (currentMode === 'teacher_dashboard') {
                // Already in dashboard
              } else {
                onNavigate('teacher_login');
              }
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              currentMode.startsWith('teacher')
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            교사 대시보드
          </button>

          {/* Data Reset Button */}
          <button
            onClick={onResetData}
            title="초기 샘플 데이터로 리셋"
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-amber-300 hover:bg-slate-700 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
