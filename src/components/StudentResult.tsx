import React from 'react';
import { Quiz, Submission, StudentAnswer } from '../types';
import { Award, CheckCircle2, XCircle, RefreshCw, Home, BookOpen, AlertCircle, Sparkles } from 'lucide-react';

interface StudentResultProps {
  quiz: Quiz;
  submission: Submission;
  onRetake: () => void;
  onHome: () => void;
}

export const StudentResult: React.FC<StudentResultProps> = ({
  quiz,
  submission,
  onRetake,
  onHome,
}) => {
  const percentage = Math.round((submission.totalScore / submission.maxScore) * 100);
  
  // Count correct answers
  const correctCount = Object.values(submission.answers).filter((a: StudentAnswer) => a.isCorrect).length;
  const totalCount = quiz.questions.length;

  // Grade badge text & color
  let gradeBadgeColor = 'bg-emerald-500 text-white';
  let gradeMessage = '훌륭합니다! 개념을 완벽하게 이해했네요 🎉';

  if (percentage < 60) {
    gradeBadgeColor = 'bg-amber-500 text-white';
    gradeMessage = '아쉽네요! 아래 해설을 복습하면 다음엔 만점을 받을 수 있어요 💪';
  } else if (percentage < 85) {
    gradeBadgeColor = 'bg-blue-500 text-white';
    gradeMessage = '잘했습니다! 틀린 문제를 해설과 함께 확인해 보세요 👍';
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      
      {/* Top Results Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-lg text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200">
          <Award className="w-4 h-4 text-blue-600" />
          형성평가 자동 채점 완료
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{quiz.title}</h1>
          <p className="text-xs text-slate-500">
            응시 학생: <span className="font-bold text-slate-800">{submission.studentCode}</span> | 제출 시간: {submission.submittedAt}
          </p>
        </div>

        {/* Score Big Display */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="text-4xl sm:text-5xl font-black text-blue-600 tracking-tight">
              {submission.totalScore}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-slate-400">/ {submission.maxScore}점</span>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
            <span>맞힌 문항 수: <strong className="text-emerald-600">{correctCount}개</strong> / {totalCount}개</span>
            <span className="text-slate-300">|</span>
            <span>성취도: <strong className="text-blue-600">{percentage}%</strong></span>
          </div>

          <div className={`p-2.5 rounded-xl text-xs font-bold ${gradeBadgeColor} shadow-xs`}>
            {gradeMessage}
          </div>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={onRetake}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            다시 응시하기
          </button>
          <button
            onClick={onHome}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition"
          >
            <Home className="w-3.5 h-3.5" />
            메인 화면
          </button>
        </div>
      </div>

      {/* Item-by-item Detailed Feedback & Explanations */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 px-1">
          <BookOpen className="w-5 h-5 text-blue-600" />
          문항별 정답 및 상세 해설
        </h2>

        {quiz.questions.map((q, idx) => {
          const ans = submission.answers[q.id];
          const isCorrect = ans ? ans.isCorrect : false;

          return (
            <div
              key={q.id}
              className={`bg-white rounded-2xl border p-6 space-y-4 transition shadow-sm ${
                isCorrect ? 'border-emerald-200 bg-emerald-50/20' : 'border-red-200 bg-red-50/20'
              }`}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    {q.type === 'multiple_choice' ? '객관식' : '단답형 주관식'} ({q.points}점)
                  </span>
                </div>

                {isCorrect ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 정답입니다 (O)
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-3 py-1 rounded-full border border-red-200">
                    <XCircle className="w-4 h-4 text-red-600" /> 오답입니다 (X)
                  </span>
                )}
              </div>

              {/* Question Text */}
              <h3 className="text-base font-bold text-slate-900 leading-snug">{q.question}</h3>

              {/* Multiple Choice Options display */}
              {q.type === 'multiple_choice' && q.options && (
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt, optIdx) => {
                    const optKey = optIdx.toString();
                    const isStudentChoice = ans && ans.studentAnswer === optKey;
                    const isCorrectChoice = q.correctAnswer.trim() === optKey;

                    let optStyle = 'bg-slate-50 border-slate-200 text-slate-600';
                    if (isCorrectChoice) {
                      optStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                    } else if (isStudentChoice && !isCorrectChoice) {
                      optStyle = 'bg-red-100 border-red-300 text-red-900 font-bold line-through';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-2.5 rounded-xl border flex items-center justify-between ${optStyle}`}
                      >
                        <span>{optIdx + 1}. {opt}</span>
                        {isCorrectChoice && (
                          <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                            정답
                          </span>
                        )}
                        {isStudentChoice && !isCorrectChoice && (
                          <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold">
                            내가 선택한 답
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Student Answer vs Correct Answer Summary */}
              <div className="grid sm:grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 font-medium block">작성한 답안:</span>
                  <span className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-red-600'}`}>
                    {ans?.studentAnswer || '(미작성)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">올바른 정답:</span>
                  <span className="font-bold text-blue-700">
                    {q.type === 'multiple_choice' && q.options
                      ? `${parseInt(q.correctAnswer, 10) + 1}번 (${q.options[parseInt(q.correctAnswer, 10)]})`
                      : q.correctAnswer}
                    {q.type === 'short_answer' && q.acceptableAnswers && q.acceptableAnswers.length > 0 && (
                      <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                        (인정 답안: {q.acceptableAnswers.join(', ')})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Teacher Explanation Box */}
              <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 space-y-1.5 text-xs text-blue-950">
                <div className="flex items-center gap-1.5 font-bold text-blue-900">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>선생님의 문항 해설</span>
                </div>
                <p className="leading-relaxed text-slate-700 pl-5">{q.explanation}</p>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
