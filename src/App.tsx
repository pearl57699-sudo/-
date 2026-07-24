import React, { useState, useEffect } from 'react';
import { ViewMode, Quiz, Submission } from './types';
import { initStorage, resetToSampleData, getQuizzes, getSubmissions } from './utils/storage';
import { Navbar } from './components/Navbar';
import { ModeSelect } from './components/ModeSelect';
import { StudentLogin } from './components/StudentLogin';
import { StudentQuiz } from './components/StudentQuiz';
import { StudentResult } from './components/StudentResult';
import { TeacherLogin } from './components/TeacherLogin';
import { TeacherDashboard } from './components/TeacherDashboard';

export default function App() {
  const [currentMode, setCurrentMode] = useState<ViewMode>('mode_select');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Active quiz session state
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [studentCode, setStudentCode] = useState<string>('');
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [presetClassCode, setPresetClassCode] = useState<string>('');

  const refreshDataFromStorage = () => {
    const { quizzes: qList, submissions: sList } = initStorage();
    setQuizzes(qList);
    setSubmissions(sList);
  };

  useEffect(() => {
    refreshDataFromStorage();

    const handleStorageEvent = () => refreshDataFromStorage();
    window.addEventListener('edutech_data_changed', handleStorageEvent);
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('edutech_data_changed', handleStorageEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);

  // Reset demo data handler
  const handleResetData = () => {
    if (confirm('샘플 데이터(기본 퀴즈 4종 및 샘플 제출 내역)로 다시 리셋하시겠습니까?')) {
      resetToSampleData();
      refreshDataFromStorage();
      alert('초기 샘플 데이터가 성공적으로 복원되었습니다.');
    }
  };

  // Start quiz for student
  const handleStartStudentQuiz = (quiz: Quiz, code: string) => {
    setActiveQuiz(quiz);
    setStudentCode(code);
    setCurrentMode('student_quiz');
  };

  // Student submitted answers
  const handleQuizSubmitted = (submission: Submission) => {
    setCurrentSubmission(submission);
    setCurrentMode('student_result');
  };

  // Quick start from home cards
  const handleQuickStartStudent = (classCode: string) => {
    setPresetClassCode(classCode);
    setCurrentMode('student_login');
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentMode={currentMode}
        onNavigate={(mode) => setCurrentMode(mode)}
        onResetData={handleResetData}
        activeClassCode={activeQuiz?.classCode}
        studentName={studentCode}
      />

      {/* Main Content Body */}
      <main className="flex-1 pb-12">
        {currentMode === 'mode_select' && (
          <ModeSelect
            quizzes={quizzes}
            onSelectMode={(mode) => setCurrentMode(mode)}
            onQuickStartStudent={handleQuickStartStudent}
          />
        )}

        {currentMode === 'student_login' && (
          <StudentLogin
            quizzes={quizzes}
            initialClassCode={presetClassCode}
            onStartQuiz={handleStartStudentQuiz}
            onCancel={() => setCurrentMode('mode_select')}
          />
        )}

        {currentMode === 'student_quiz' && activeQuiz && (
          <StudentQuiz
            quiz={activeQuiz}
            studentCode={studentCode}
            onSubmitted={handleQuizSubmitted}
            onCancel={() => setCurrentMode('student_login')}
          />
        )}

        {currentMode === 'student_result' && activeQuiz && currentSubmission && (
          <StudentResult
            quiz={activeQuiz}
            submission={currentSubmission}
            onRetake={() => setCurrentMode('student_quiz')}
            onHome={() => setCurrentMode('mode_select')}
          />
        )}

        {currentMode === 'teacher_login' && (
          <TeacherLogin
            onLoginSuccess={() => setCurrentMode('teacher_dashboard')}
            onCancel={() => setCurrentMode('mode_select')}
          />
        )}

        {currentMode === 'teacher_dashboard' && (
          <TeacherDashboard onReturnHome={() => setCurrentMode('mode_select')} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 중학교 실시간 형성평가 에듀테크 스마트 웹앱</span>
          <span className="text-slate-500">
            자동 채점 · 실시간 O/X 대시보드 · 엑셀(CSV) 내보내기 지원
          </span>
        </div>
      </footer>
    </div>
  );
}
