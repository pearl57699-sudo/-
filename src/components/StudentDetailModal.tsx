import React from 'react';
import { Quiz, Submission } from '../types';
import { X, CheckCircle2, XCircle, User, Clock, FileText, Sparkles } from 'lucide-react';

interface StudentDetailModalProps {
  quiz: Quiz;
  submission: Submission;
  onClose: () => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  quiz,
  submission,
  onClose,
}) => {
  const percentage = Math.round((submission.totalScore / submission.maxScore) * 100);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-lg">
              {submission.studentCode.substring(0, 1)}
            </div>
            <div>
              <h3 className="font-bold text-base text-white">{submission.studentCode} 상세 답안지</h3>
              <p className="text-xs text-slate-400">
                {submission.quizTitle} ({submission.classCode})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-2 text-center text-xs shrink-0">
          <div>
            <span className="text-slate-500 block">제출 시간</span>
            <strong className="text-slate-800 font-mono">{submission.submittedAt}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">취득 점수</span>
            <strong className="text-blue-600 text-sm font-extrabold">{submission.totalScore} / {submission.maxScore}점</strong>
          </div>
          <div>
            <span className="text-slate-500 block">정답률</span>
            <strong className="text-emerald-600 text-sm font-extrabold">{percentage}%</strong>
          </div>
        </div>

        {/* Questions Scrollable List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {quiz.questions.map((q, idx) => {
            const ans = submission.answers[q.id];
            const isCorrect = ans ? ans.isCorrect : false;

            return (
              <div
                key={q.id}
                className={`p-4 rounded-xl border space-y-2 text-xs ${
                  isCorrect ? 'bg-emerald-50/30 border-emerald-200' : 'bg-red-50/30 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-900">
                    문항 {idx + 1}. {q.question} ({q.points}점)
                  </span>
                  {isCorrect ? (
                    <span className="text-emerald-700 flex items-center gap-1 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 정답 (O)
                    </span>
                  ) : (
                    <span className="text-red-700 flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded font-bold">
                      <XCircle className="w-3.5 h-3.5" /> 오답 (X)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="text-slate-400 block text-[10px]">학생 답안:</span>
                    <strong className={isCorrect ? 'text-emerald-700' : 'text-red-600'}>
                      {ans?.studentAnswer || '(미작성)'}
                    </strong>
                  </div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    <span className="text-slate-400 block text-[10px]">정답:</span>
                    <strong className="text-blue-700">
                      {q.type === 'multiple_choice' && q.options
                        ? `${parseInt(q.correctAnswer, 10) + 1}번 (${q.options[parseInt(q.correctAnswer, 10)]})`
                        : q.correctAnswer}
                      {q.type === 'short_answer' && q.acceptableAnswers && q.acceptableAnswers.length > 0 && (
                        <span className="block text-[10px] font-normal text-slate-500 mt-0.5">
                          (인정: {q.acceptableAnswers.join(', ')})
                        </span>
                      )}
                    </strong>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 bg-white/80 p-2 rounded border border-slate-100 mt-1">
                  <strong className="text-blue-800">해설: </strong> {q.explanation}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition"
          >
            닫기
          </button>
        </div>

      </div>
    </div>
  );
};
