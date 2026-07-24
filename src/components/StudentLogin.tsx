import React, { useState } from 'react';
import { Quiz } from '../types';
import { getQuizByClassCode } from '../utils/storage';
import { BookOpen, User, Key, AlertCircle, ArrowRight, HelpCircle, CheckCircle2 } from 'lucide-react';

interface StudentLoginProps {
  quizzes: Quiz[];
  initialClassCode?: string;
  onStartQuiz: (quiz: Quiz, studentCode: string) => void;
  onCancel: () => void;
}

export const StudentLogin: React.FC<StudentLoginProps> = ({
  quizzes,
  initialClassCode = '',
  onStartQuiz,
  onCancel,
}) => {
  const [classCode, setClassCode] = useState(initialClassCode || '가정1');
  const [gradeNum, setGradeNum] = useState<number>(2);
  const [classNum, setClassNum] = useState<number>(1);
  const [studentNum, setStudentNum] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState('');

  const formattedStudentCode = `${gradeNum}학년 ${classNum}반 ${studentNum}번`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!classCode.trim()) {
      setErrorMsg('수업 코드를 입력해 주세요.');
      return;
    }

    const matchedQuiz = getQuizByClassCode(classCode);
    if (!matchedQuiz) {
      setErrorMsg(`'${classCode.toUpperCase()}' 수업 코드에 해당하는 퀴즈를 찾을 수 없습니다. 아래 예시 코드를 참고해 주세요.`);
      return;
    }

    onStartQuiz(matchedQuiz, formattedStudentCode);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold">형성평가 학생 참여</h2>
          <p className="text-xs text-blue-100">
            선생님이 안내한 수업 코드와 학년, 반, 번호를 선택하세요.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>{errorMsg}</div>
            </div>
          )}

          {/* Class Code Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-blue-600" />
              수업 코드 (Class Code)
            </label>
            <input
              type="text"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              placeholder="예: 가정1, 가정2, 기술1, 기술2"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono uppercase text-slate-900 font-semibold text-sm transition"
              required
            />
          </div>

          {/* Grade, Class, Number Selector */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-600" />
              학생 정보 선택 (학년 · 반 · 번호)
            </label>

            <div className="grid grid-cols-3 gap-2">
              {/* Grade Selector */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">학년</span>
                <select
                  value={gradeNum}
                  onChange={(e) => setGradeNum(Number(e.target.value))}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {[1, 2, 3].map((g) => (
                    <option key={g} value={g}>
                      {g}학년
                    </option>
                  ))}
                </select>
              </div>

              {/* Class Selector */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">반</span>
                <select
                  value={classNum}
                  onChange={(e) => setClassNum(Number(e.target.value))}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {Array.from({ length: 15 }, (_, i) => i + 1).map((c) => (
                    <option key={c} value={c}>
                      {c}반
                    </option>
                  ))}
                </select>
              </div>

              {/* Number Selector */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">번호</span>
                <select
                  value={studentNum}
                  onChange={(e) => setStudentNum(Number(e.target.value))}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}번
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Info Confirmation Card */}
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between text-xs text-blue-900 font-medium">
              <span className="text-blue-700">입장할 학번/정보:</span>
              <span className="font-bold font-mono text-blue-900 text-sm bg-white px-2.5 py-1 rounded-md border border-blue-200">
                {formattedStudentCode}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              * 개인정보 보호를 위해 성명 없이 학년, 반, 번호로만 기록됩니다.
            </p>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition"
          >
            퀴즈 문제지 입장하기
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Sample Quizzes Quick Preset Selection */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              체험 가능한 수업 코드 (선택 시 자동 입력)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quizzes.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setClassCode(q.classCode);
                    setErrorMsg('');
                  }}
                  className={`px-3 py-2 rounded-lg text-xs text-left border transition flex items-center justify-between ${
                    classCode.toUpperCase() === q.classCode.toUpperCase()
                      ? 'border-blue-500 bg-blue-50 text-blue-800 font-bold'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span className="font-mono">{q.classCode}</span>
                  <span className="text-[10px] text-slate-500 truncate max-w-[80px]">{q.subject}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              ← 이전 화면으로 돌아가기
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
