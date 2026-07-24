import React from 'react';
import { ViewMode, Quiz } from '../types';
import { BookOpen, ShieldCheck, CheckCircle2, Award, Zap, ArrowRight, Layers, FileSpreadsheet } from 'lucide-react';

interface ModeSelectProps {
  quizzes: Quiz[];
  onSelectMode: (mode: ViewMode) => void;
  onQuickStartStudent: (classCode: string) => void;
}

export const ModeSelect: React.FC<ModeSelectProps> = ({
  quizzes,
  onSelectMode,
  onQuickStartStudent,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Main Banner Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold">
          <Zap className="w-3.5 h-3.5 text-blue-600" />
          중학교 수업 현장 맞춤형 형성평가 플랫폼
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          실시간 퀴즈 참여 & 자동 채점 분석
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          종이 시험지와 수동 채점은 그만! 수업 코드로 간편하게 퀴즈에 참여하고, 
          제출 즉시 자동 채점 및 문항별 해설을 확인하세요.
        </p>
      </div>

      {/* Two Main Cards: Student Mode vs Teacher Mode */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Student Mode Entry Card */}
        <div className="bg-white rounded-2xl border border-blue-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-blue-50 rounded-full group-hover:scale-110 transition-transform -z-0 pointer-events-none" />
          
          <div className="relative z-10 space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <BookOpen className="w-7 h-7" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Student Portal</span>
              <h2 className="text-2xl font-bold text-slate-900 mt-0.5">학생 모드 (퀴즈 풀기)</h2>
              <p className="text-sm text-slate-600 mt-2">
                선생님이 안내한 수업 코드와 학번을 입력하여 형성평가에 참여합니다.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                객관식 & 단답형 주관식 즉시 답안 제출
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                제출 직후 점수 및 틀린 문제 오답 해설 즉시 확인
              </li>
            </ul>

            <button
              onClick={() => onSelectMode('student_login')}
              className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition group-hover:bg-blue-700"
            >
              학생 참여 시작하기
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Teacher Mode Entry Card */}
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-emerald-50 rounded-full group-hover:scale-110 transition-transform -z-0 pointer-events-none" />

          <div className="relative z-10 space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Teacher Dashboard</span>
              <h2 className="text-2xl font-bold text-slate-900 mt-0.5">교사 모드 (결과 대시보드)</h2>
              <p className="text-sm text-slate-600 mt-2">
                학생들의 제출 현황, 전체 평균, 문항별 정답률을 실시간으로 확인하고 데이터를 관리합니다.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                실시간 학생별 점수 및 문항 정오표(O/X) 대시보드
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                문항별 정답률 통계 시각화 및 엑셀(CSV) 다운로드
              </li>
            </ul>

            <button
              onClick={() => onSelectMode('teacher_login')}
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition group-hover:bg-emerald-700"
            >
              교사 관리자 접속
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Pre-loaded Sample Quizzes Quick Access Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">내장 샘플 형성평가 목록 (체험용 수업 코드)</h3>
          </div>
          <span className="text-xs text-slate-500">클릭 시 해당 수업 코드로 학생 즉시 진입</span>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              onClick={() => onQuickStartStudent(quiz.classCode)}
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-sm cursor-pointer transition flex flex-col justify-between space-y-2"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-bold text-xs">
                    {quiz.classCode}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">{quiz.subject}</span>
                </div>
                <h4 className="font-semibold text-slate-800 text-xs sm:text-sm line-clamp-2">
                  {quiz.title}
                </h4>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
                <span>문항 수: {quiz.questions.length}개</span>
                <span className="text-blue-600 font-medium">참여하기 →</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
