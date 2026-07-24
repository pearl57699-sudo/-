import React, { useState, useEffect } from 'react';
import { Quiz, Submission } from '../types';
import {
  getSubmissions,
  getQuizzes,
  calculateQuestionStats,
  exportSubmissionsToCSV,
  clearAllSubmissions,
  saveSubmissions,
  deleteSubmission,
  saveQuizzes,
  parseGradeClassNumber,
} from '../utils/storage';
import { StudentDetailModal } from './StudentDetailModal';
import { QuizBuilderModal } from './QuizBuilderModal';
import {
  X,
  Users,
  Award,
  BarChart3,
  FileSpreadsheet,
  Search,
  Filter,
  Plus,
  Trash2,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Layers,
  ChevronRight,
  Sparkles,
  Check,
} from 'lucide-react';

interface TeacherDashboardProps {
  onReturnHome: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onReturnHome }) => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedQuizId, setSelectedQuizId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'submissions' | 'analytics' | 'quizzes'>('submissions');

  // Modals state
  const [selectedSubmission, setSelectedSubmission] = useState<{
    quiz: Quiz;
    submission: Submission;
  } | null>(null);

  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Custom confirmation modals state (replaces native confirm() blocked in iframe)
  const [submissionToDelete, setSubmissionToDelete] = useState<Submission | null>(null);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const reloadData = () => {
    const qList = getQuizzes();
    const sList = getSubmissions();
    setQuizzes(qList);
    setSubmissions(sList);
  };

  useEffect(() => {
    reloadData();

    const handleDataChange = () => reloadData();
    window.addEventListener('edutech_data_changed', handleDataChange);
    window.addEventListener('storage', handleDataChange);

    // Auto refresh every 3 seconds for smooth real-time classroom updates
    const interval = setInterval(() => {
      reloadData();
    }, 3000);

    return () => {
      window.removeEventListener('edutech_data_changed', handleDataChange);
      window.removeEventListener('storage', handleDataChange);
      clearInterval(interval);
    };
  }, []);

  // Helper functions for robust search normalization (handles fullwidth IME characters and spaces)
  const normalizeText = (text: string | number) => {
    if (text === null || text === undefined) return '';
    return String(text)
      .normalize('NFKC') // Converts fullwidth digits (e.g. ２０１０１) to standard ASCII (20101)
      .toLowerCase();
  };

  const compactText = (text: string | number) => {
    return normalizeText(text).replace(/\s+/g, '');
  };

  // Filtered submissions based on Quiz, Grade, Class, and Search Term
  const selectedQuiz = quizzes.find((q) => q.id === selectedQuizId);
  const filteredSubmissions = submissions.filter((s) => {
    // 1. Check quiz / classCode match
    const matchesQuiz =
      selectedQuizId === 'all' ||
      s.quizId === selectedQuizId ||
      (selectedQuiz && compactText(s.classCode) === compactText(selectedQuiz.classCode));

    if (!matchesQuiz) return false;

    // 2. Check Grade & Class match
    const { grade, class: cls } = parseGradeClassNumber(
      s.studentCode,
      s.gradeNum,
      s.classNum,
      s.studentNum
    );

    if (selectedGrade !== 'all' && grade !== Number(selectedGrade)) {
      return false;
    }

    if (selectedClass !== 'all' && cls !== Number(selectedClass)) {
      return false;
    }

    // 3. Search term matching
    const rawSearch = normalizeText(searchTerm).trim();
    if (!rawSearch) return true;

    const compactSearch = compactText(searchTerm);

    const studentCodeNorm = normalizeText(s.studentCode);
    const studentCodeCompact = compactText(s.studentCode);

    const classCodeNorm = normalizeText(s.classCode);
    const classCodeCompact = compactText(s.classCode);

    const quizTitleNorm = normalizeText(s.quizTitle);

    return (
      studentCodeNorm.includes(rawSearch) ||
      studentCodeCompact.includes(compactSearch) ||
      classCodeNorm.includes(rawSearch) ||
      classCodeCompact.includes(compactSearch) ||
      quizTitleNorm.includes(rawSearch)
    );
  });

  // Calculate Overall Stats based on filteredSubmissions
  const totalStudents = filteredSubmissions.length;
  const avgScore = totalStudents > 0
    ? Math.round(
        (filteredSubmissions.reduce((sum, s) => sum + (s.totalScore / s.maxScore) * 100, 0) /
          totalStudents) *
          10
      ) / 10
    : 0;

  const highestScore = totalStudents > 0
    ? Math.max(...filteredSubmissions.map((s) => Math.round((s.totalScore / s.maxScore) * 100)))
    : 0;

  const lowestScore = totalStudents > 0
    ? Math.min(...filteredSubmissions.map((s) => Math.round((s.totalScore / s.maxScore) * 100)))
    : 0;

  // Selected Quiz object
  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  // Question stats for analytics
  const questionStats = activeQuiz ? calculateQuestionStats(activeQuiz, filteredSubmissions) : [];

  // Execution handlers for modal confirmations
  const confirmDeleteSingleSubmission = () => {
    if (!submissionToDelete) return;
    const updated = deleteSubmission(submissionToDelete.id);
    setSubmissions(updated);
    showToast(`'${submissionToDelete.studentCode}' 학생의 답안 기록이 삭제되었습니다.`);
    setSubmissionToDelete(null);
  };

  const confirmClearSubmissions = (mode: 'all' | 'filtered') => {
    if (mode === 'all') {
      clearAllSubmissions();
      setSubmissions([]);
      showToast('모든 학생의 답안 제출 기록이 초기화되었습니다.');
    } else {
      const filteredIds = new Set(filteredSubmissions.map((s) => s.id));
      const remaining = submissions.filter((s) => !filteredIds.has(s.id));
      saveSubmissions(remaining);
      setSubmissions(remaining);
      showToast(`선택된 조건의 답안 (${filteredSubmissions.length}건)이 삭제되었습니다.`);
    }
    setIsClearAllModalOpen(false);
  };

  const handleSaveQuiz = (quizToSave: Quiz) => {
    const existingIdx = quizzes.findIndex((q) => q.id === quizToSave.id);
    let updated: Quiz[] = [];
    if (existingIdx >= 0) {
      updated = quizzes.map((q) => (q.id === quizToSave.id ? quizToSave : q));
    } else {
      updated = [quizToSave, ...quizzes];
    }
    saveQuizzes(updated);
    setQuizzes(updated);
    setIsBuilderOpen(false);
    setEditingQuiz(null);
    showToast(`'${quizToSave.title}' 퀴즈가 저장되었습니다.`);
  };

  const confirmDeleteQuiz = () => {
    if (!quizToDelete) return;
    if (quizzes.length <= 1) {
      showToast('최소 1개 이상의 형성평가 퀴즈가 존재해야 합니다.');
      setQuizToDelete(null);
      return;
    }
    const updated = quizzes.filter((q) => q.id !== quizToDelete.id);
    saveQuizzes(updated);
    setQuizzes(updated);
    if (selectedQuizId === quizToDelete.id) {
      setSelectedQuizId('all');
    }
    showToast(`'${quizToDelete.title}' 퀴즈가 삭제되었습니다.`);
    setQuizToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      {/* Dashboard Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 mb-1">
            <Sparkles className="w-4 h-4" />
            실시간 관리자 모드
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">교사 종합 결과 대시보드</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            학생들의 형성평가 제출 결과가 실시간으로 수집·분석됩니다.
          </p>
        </div>

        {/* Global Toolbar Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {activeQuiz && (
            <button
              onClick={() => exportSubmissionsToCSV(activeQuiz, submissions)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-emerald-500/20 transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              엑셀(CSV) 다운로드
            </button>
          )}

          <button
            onClick={() => {
              setEditingQuiz(null);
              setIsBuilderOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            새 퀴즈 만들기
          </button>

          <button
            onClick={() => setIsClearAllModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center gap-1 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            제출 데이터 전체 삭제
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">총 제출 학생 수</span>
            <strong className="text-2xl font-black text-slate-900">{totalStudents}명</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">전체 평균 점수</span>
            <strong className="text-2xl font-black text-emerald-600">{avgScore}점</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">최고 성적</span>
            <strong className="text-2xl font-black text-indigo-600">{highestScore}점</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">최저 성적</span>
            <strong className="text-2xl font-black text-amber-600">{lowestScore}점</strong>
          </div>
        </div>
      </div>

      {/* Tabs & Filter Control Row */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'submissions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            학생별 제출 현황 ({filteredSubmissions.length}명)
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            문항별 정답률 통계
          </button>

          <button
            onClick={() => setActiveTab('quizzes')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'quizzes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            퀴즈 / 수업코드 관리 ({quizzes.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Grade Select */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
            <Users className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-600">학년:</span>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="bg-transparent font-bold text-slate-800 focus:outline-hidden"
            >
              <option value="all">전체 학년</option>
              {[1, 2, 3].map((g) => (
                <option key={g} value={g}>
                  {g}학년
                </option>
              ))}
            </select>
          </div>

          {/* Class Select */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
            <span className="font-semibold text-slate-600">반:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-transparent font-bold text-slate-800 focus:outline-hidden"
            >
              <option value="all">전체 반</option>
              {Array.from({ length: 15 }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  {c}반
                </option>
              ))}
            </select>
          </div>

          {/* Quiz Select */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-600">수업/퀴즈:</span>
            <select
              value={selectedQuizId}
              onChange={(e) => setSelectedQuizId(e.target.value)}
              className="bg-transparent font-bold text-slate-800 focus:outline-hidden max-w-[160px] truncate"
            >
              <option value="all">전체 수업/퀴즈 보기</option>
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  [{q.classCode}] {q.title}
                </option>
              ))}
            </select>
          </div>

          {/* Search Box */}
          {activeTab === 'submissions' && (
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="학번/번호 검색..."
                className="pl-8 pr-8 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 w-36 sm:w-48"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 transition"
                  title="검색어 지우기"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Filter Reset Button if any filter active */}
          {(selectedGrade !== 'all' || selectedClass !== 'all' || selectedQuizId !== 'all' || searchTerm) && (
            <button
              onClick={() => {
                setSelectedGrade('all');
                setSelectedClass('all');
                setSelectedQuizId('all');
                setSearchTerm('');
              }}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition"
              title="필터 초기화"
            >
              <RefreshCw className="w-3 h-3 text-slate-500" />
              초기화
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: Real-time Submissions Table */}
      {activeTab === 'submissions' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">학번 (Student ID)</th>
                  <th className="p-4">수업 코드</th>
                  <th className="p-4">제출 시간</th>
                  <th className="p-4">총점 / 백분율</th>
                  <th className="p-4">문항별 정오표 (O/X)</th>
                  <th className="p-4 text-right">상세조회</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      제출된 학생 답안 데이터가 없습니다. (학생 모드에서 퀴즈를 풀면 실시간으로 업데이트됩니다)
                    </td>
                  </tr>
                ) : (
                  filteredSubmissions.map((s) => {
                    const quiz = quizzes.find((q) => q.id === s.quizId) || activeQuiz;
                    const pct = Math.round((s.totalScore / s.maxScore) * 100);

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition">
                        <td className="p-4 font-bold text-slate-900">
                          {s.studentCode}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-800 font-mono font-bold text-[11px] border border-blue-100">
                            {s.classCode}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 font-mono text-[11px]">
                          {s.submittedAt}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">
                              {s.totalScore}점
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pct >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {pct}%
                            </span>
                          </div>
                        </td>

                        {/* Per-question O/X status pills */}
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {quiz?.questions.map((q, qIdx) => {
                              const ans = s.answers[q.id];
                              const isCorrect = ans ? ans.isCorrect : false;

                              return (
                                <span
                                  key={q.id}
                                  title={`문항${qIdx + 1}: ${isCorrect ? '정답' : '오답'}`}
                                  className={`w-6 h-6 rounded-md font-bold text-[10px] flex items-center justify-center border ${
                                    isCorrect
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                      : 'bg-red-50 text-red-700 border-red-300'
                                  }`}
                                >
                                  {isCorrect ? 'O' : 'X'}
                                </span>
                              );
                            })}
                          </div>
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedSubmission({ quiz, submission: s })}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              답안지 보기
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSubmissionToDelete(s);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="답안 기록 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Question-by-Question Analytics */}
      {activeTab === 'analytics' && activeQuiz && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                [{activeQuiz.classCode}] 문항별 정답률 시각화 분석
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                학생들이 어려워하는 취약 오답 문항을 파악하여 피드백에 활용하세요.
              </p>
            </div>
            <span className="px-3 py-1 bg-blue-50 text-blue-800 font-bold text-xs rounded-full">
              총 {questionStats.length}개 문항 분석
            </span>
          </div>

          <div className="space-y-4">
            {questionStats.map((stat, idx) => {
              let barColor = 'bg-emerald-500';
              if (stat.accuracyRate < 50) barColor = 'bg-red-500';
              else if (stat.accuracyRate < 75) barColor = 'bg-amber-500';

              return (
                <div key={stat.questionId} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-900 font-semibold">
                      문항 {idx + 1}. {stat.questionText}
                    </span>
                    <span className="text-slate-700 font-mono">
                      정답률: <strong className="text-sm text-blue-600">{stat.accuracyRate}%</strong> ({stat.correctCount}/{stat.totalCount}명)
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all duration-500`}
                      style={{ width: `${stat.accuracyRate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Quiz & Class Code Management */}
      {activeTab === 'quizzes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">등록된 형성평가 퀴즈 목록</h3>
            <button
              onClick={() => {
                setEditingQuiz(null);
                setIsBuilderOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" /> + 새 퀴즈 추가
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-3 py-1 rounded-md bg-blue-100 text-blue-800 font-mono font-bold text-xs">
                      수업 코드: {q.classCode}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {q.subject} ({q.grade})
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-base">{q.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{q.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>문항 수: <strong>{q.questions.length}문항</strong></span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingQuiz(q);
                        setIsBuilderOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                    >
                      수정하기
                    </button>
                    <button
                      onClick={() => setQuizToDelete(q)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      {selectedSubmission && (
        <StudentDetailModal
          quiz={selectedSubmission.quiz}
          submission={selectedSubmission.submission}
          onClose={() => setSelectedSubmission(null)}
        />
      )}

      {/* Quiz Builder / Creator Modal */}
      {isBuilderOpen && (
        <QuizBuilderModal
          initialQuiz={editingQuiz}
          onSaveQuiz={handleSaveQuiz}
          onClose={() => {
            setIsBuilderOpen(false);
            setEditingQuiz(null);
          }}
        />
      )}

      {/* Custom Confirmation Modal: Single Submission Delete */}
      {submissionToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">학생 답안 기록 삭제</h3>
                <p className="text-xs text-slate-500">삭제 후 데이터는 복구할 수 없습니다.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-700 font-medium">
              <p><strong className="text-slate-900 font-bold">학생 학번/이름:</strong> {submissionToDelete.studentCode}</p>
              <p><strong className="text-slate-900 font-bold">수업/퀴즈:</strong> {submissionToDelete.quizTitle || submissionToDelete.classCode}</p>
              <p><strong className="text-slate-900 font-bold">제출 일시:</strong> {submissionToDelete.submittedAt}</p>
              <p><strong className="text-slate-900 font-bold">취득 점수:</strong> {submissionToDelete.totalScore}점 / {submissionToDelete.maxScore}점 ({Math.round((submissionToDelete.totalScore / submissionToDelete.maxScore) * 100)}%)</p>
            </div>

            <p className="text-xs font-semibold text-slate-800">
              해당 학생의 형성평가 제출 답안을 삭제하시겠습니까?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubmissionToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={confirmDeleteSingleSubmission}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm shadow-red-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal: Clear Submissions */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">제출 답안 데이터 정리/삭제</h3>
                <p className="text-xs text-slate-500">누적된 학생 제출 데이터를 삭제합니다.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              삭제할 범위를 선택해주세요. 이 작업은 즉시 수행되며 취소할 수 없습니다.
            </p>

            <div className="space-y-2">
              {(selectedGrade !== 'all' || selectedClass !== 'all' || selectedQuizId !== 'all' || searchTerm) && (
                <button
                  type="button"
                  onClick={() => confirmClearSubmissions('filtered')}
                  className="w-full text-left p-3.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 transition text-xs font-bold text-blue-900 flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="block font-extrabold">현재 선택/검색된 답안만 삭제</span>
                    <span className="text-[11px] text-blue-700 font-normal">필터링된 {filteredSubmissions.length}건만 삭제</span>
                  </div>
                  <Trash2 className="w-4 h-4 text-blue-600 shrink-0" />
                </button>
              )}

              <button
                type="button"
                onClick={() => confirmClearSubmissions('all')}
                className="w-full text-left p-3.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 transition text-xs font-bold text-red-900 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="block font-extrabold">전체 제출 답안 데이터 삭제</span>
                  <span className="text-[11px] text-red-700 font-normal">누적된 총 {submissions.length}건의 모든 데이터 삭제</span>
                </div>
                <Trash2 className="w-4 h-4 text-red-600 shrink-0" />
              </button>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsClearAllModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal: Delete Quiz */}
      {quizToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">퀴즈 삭제 확인</h3>
                <p className="text-xs text-slate-500">등록된 형성평가 퀴즈를 삭제합니다.</p>
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-800">
              '<span className="text-blue-600 font-bold">[{quizToDelete.classCode}] {quizToDelete.title}</span>' 퀴즈를 정말 삭제하시겠습니까?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setQuizToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={confirmDeleteQuiz}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm shadow-red-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                퀴즈 삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl font-bold text-xs flex items-center gap-2 animate-in slide-in-from-bottom-2 fade-in duration-200 border border-slate-700">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
};
