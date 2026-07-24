import React, { useState } from 'react';
import { Quiz, Submission } from '../types';
import { submitQuizAnswers } from '../utils/storage';
import { BookOpen, User, Send, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';

interface StudentQuizProps {
  quiz: Quiz;
  studentCode: string;
  onSubmitted: (submission: Submission) => void;
  onCancel: () => void;
}

export const StudentQuiz: React.FC<StudentQuizProps> = ({
  quiz,
  studentCode,
  onSubmitted,
  onCancel,
}) => {
  // Store user choices by question id
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [validationError, setValidationError] = useState('');

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] && userAnswers[k].trim() !== ''
  ).length;
  const totalQuestions = quiz.questions.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const handleSelectOption = (questionId: string, value: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
    setValidationError('');
  };

  const handleTextChange = (questionId: string, text: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
    setValidationError('');
  };

  const handlePreSubmit = () => {
    if (answeredCount < totalQuestions) {
      setValidationError(`총 ${totalQuestions}문항 중 ${totalQuestions - answeredCount}개 문항의 답안이 작성되지 않았습니다. 모든 답안을 적었는지 확인해 주세요.`);
      return;
    }
    setShowConfirmModal(true);
  };

  const handleFinalSubmit = () => {
    const submission = submitQuizAnswers(quiz, studentCode, userAnswers);
    onSubmitted(submission);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      
      {/* Quiz Top Info Header */}
      <div className="bg-white rounded-2xl border border-blue-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-mono font-bold text-xs">
              수업 코드: {quiz.classCode}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {quiz.subject} ({quiz.grade})
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <User className="w-4 h-4 text-blue-600" />
            <span>응시 학생: <strong className="text-slate-900">{studentCode}</strong></span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">{quiz.title}</h1>
          <p className="text-xs text-slate-500 mt-1">{quiz.description}</p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between items-center text-xs text-slate-600 font-medium">
            <span>답안 작성 진행률</span>
            <span className="font-bold text-blue-600">
              {answeredCount} / {totalQuestions} 문항 완료 ({progressPercent}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {quiz.questions.map((q, idx) => {
          const isAnswered = Boolean(userAnswers[q.id] && userAnswers[q.id].trim() !== '');

          return (
            <div
              key={q.id}
              className={`bg-white rounded-2xl border p-6 transition-all shadow-sm ${
                isAnswered ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium">
                    {q.type === 'multiple_choice' ? '객관식' : '단답형 주관식'} ({q.points}점)
                  </span>
                </div>

                {isAnswered ? (
                  <span className="flex items-center gap-1 text-xs text-blue-600 font-bold bg-blue-50 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 답변 작성됨
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                    미작성
                  </span>
                )}
              </div>

              {/* Question Text */}
              <h3 className="text-base font-bold text-slate-900 mb-4 leading-snug">
                {q.question}
              </h3>

              {/* Multiple Choice Options */}
              {q.type === 'multiple_choice' && q.options && (
                <div className="space-y-2.5">
                  {q.options.map((opt, optIdx) => {
                    const optKey = optIdx.toString();
                    const isSelected = userAnswers[q.id] === optKey;

                    return (
                      <label
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, optKey)}
                        className={`w-full p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition text-sm font-medium ${
                          isSelected
                            ? 'bg-blue-50/90 border-blue-600 text-blue-900 font-semibold ring-2 ring-blue-500/20'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold transition shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'border-slate-300 bg-white text-slate-500'
                          }`}
                        >
                          {optIdx + 1}
                        </div>
                        <span className="flex-1">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Short Answer Input */}
              {q.type === 'short_answer' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={userAnswers[q.id] || ''}
                    onChange={(e) => handleTextChange(q.id, e.target.value)}
                    placeholder="단답형 정답을 작성하세요..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-sm transition font-medium"
                  />
                  <p className="text-[11px] text-slate-400">
                    * 띄어쓰기나 오탈자에 유의하여 핵심 단어를 작성해 주세요.
                  </p>
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Bottom Sticky Container */}
      <div className="sticky bottom-4 z-20 space-y-3">
        {/* Validation Error Message */}
        {validationError && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg animate-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span className="font-medium">{validationError}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs whitespace-nowrap transition shadow-sm"
            >
              그래도 제출하기
            </button>
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex items-center justify-between gap-4 shadow-xl">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-bold text-xs transition"
          >
            취소 / 나가기
          </button>

          <button
            type="button"
            onClick={handlePreSubmit}
            className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 flex items-center gap-2 transition"
          >
            <Send className="w-4 h-4" />
            답안 제출하고 자동 채점하기
          </button>
        </div>
      </div>

      {/* Confirm Submission Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <HelpCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-slate-900">답안을 제출하시겠습니까?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                제출 즉시 자동 채점되며 정답 및 문항별 해설이 화면에 즉시 표시됩니다. 
                제출 후에도 재응시가 가능합니다.
              </p>
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 font-medium">
                작성 완료: <strong className="text-blue-600">{answeredCount}</strong> / {totalQuestions} 문항
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                검토하기 (돌아가기)
              </button>
              <button
                onClick={handleFinalSubmit}
                className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition"
              >
                확인 및 최종 제출
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
