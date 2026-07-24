import React, { useState } from 'react';
import { Quiz, Question, QuestionType } from '../types';
import { Plus, Trash2, Save, X, HelpCircle, Check, Sparkles } from 'lucide-react';

interface QuizBuilderModalProps {
  onSaveQuiz: (quiz: Quiz) => void;
  onClose: () => void;
  initialQuiz?: Quiz | null;
}

export const QuizBuilderModal: React.FC<QuizBuilderModalProps> = ({
  onSaveQuiz,
  onClose,
  initialQuiz,
}) => {
  const [title, setTitle] = useState(initialQuiz?.title || '');
  const [subject, setSubject] = useState(initialQuiz?.subject || '가정');
  const [grade, setGrade] = useState(initialQuiz?.grade || '중1');
  const [classCode, setClassCode] = useState(initialQuiz?.classCode || '가정1');
  const [description, setDescription] = useState(initialQuiz?.description || '');

  const [questions, setQuestions] = useState<Question[]>(
    initialQuiz?.questions || [
      {
        id: `q-${Date.now()}-1`,
        type: 'multiple_choice',
        question: '다음 중 우리 몸에 에너지를 공급하는 3대 영양소에 해당하지 않는 것은 무엇인가요?',
        options: ['탄수화물', '단백질', '지방', '비타민'],
        correctAnswer: '3',
        explanation: '비타민은 몸의 기능을 조절하며 에너지를 내지 않습니다.',
        points: 25,
      },
      {
        id: `q-${Date.now()}-2`,
        type: 'short_answer',
        question: '영양소 중 우리 몸의 근육, 장기, 혈액 등을 구성하는 주된 성분의 이름은 무엇인가요? (한글 3글자)',
        options: [],
        correctAnswer: '단백질',
        explanation: '단백질은 신체 조직을 구성하는 필수 영양소입니다.',
        points: 25,
      },
    ]
  );

  const [errorMsg, setErrorMsg] = useState('');

  const handleAddQuestion = (type: QuestionType) => {
    const newQ: Question = {
      id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      question: '',
      options: type === 'multiple_choice' ? ['선택지 1', '선택지 2', '선택지 3', '선택지 4'] : [],
      correctAnswer: type === 'multiple_choice' ? '0' : '',
      explanation: '',
      points: 20,
    };
    setQuestions([...questions, newQ]);
  };

  const handleRemoveQuestion = (id: string) => {
    if (questions.length <= 1) {
      alert('최소 1개 이상의 문항이 필요합니다.');
      return;
    }
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleUpdateQuestion = (id: string, updatedFields: Partial<Question>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updatedFields } : q))
    );
  };

  const handleUpdateOption = (questionId: string, optIdx: number, val: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id !== questionId || !q.options) return q;
        const newOpts = [...q.options];
        newOpts[optIdx] = val;
        return { ...q, options: newOpts };
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('퀴즈 제목을 입력해 주세요.');
      return;
    }
    if (!classCode.trim()) {
      setErrorMsg('수업 코드를 입력해 주세요 (예: SCI202).');
      return;
    }
    if (questions.length === 0) {
      setErrorMsg('최소 1개 이상의 문제를 추가해 주세요.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        setErrorMsg(`문항 ${i + 1}의 문제 지문을 입력해 주세요.`);
        return;
      }
      if (!q.correctAnswer.toString().trim()) {
        setErrorMsg(`문항 ${i + 1}의 정답을 설정해 주세요.`);
        return;
      }
    }

    const quizToSave: Quiz = {
      id: initialQuiz?.id || `quiz-custom-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim(),
      grade: grade.trim(),
      classCode: classCode.trim().toUpperCase(),
      description: description.trim() || '교사 생성 형성평가 퀴즈입니다.',
      questions,
      createdAt: initialQuiz?.createdAt || new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    onSaveQuiz(quizToSave);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-lg">
              {initialQuiz ? '형성평가 퀴즈 수정' : '새 형성평가 퀴즈 만들기'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          {/* Quiz Basic Meta */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 text-xs">
            <h4 className="font-bold text-slate-900 text-sm">기본 퀴즈 정보</h4>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">수업 코드 (필수)</label>
                <input
                  type="text"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                  placeholder="예: 가정1"
                  className="w-full px-3 py-2 border rounded-lg bg-white font-mono font-bold text-slate-900 uppercase"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">과목</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="예: 가정, 기술"
                  className="w-full px-3 py-2 border rounded-lg bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">학년</label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="예: 중1"
                  className="w-full px-3 py-2 border rounded-lg bg-white text-slate-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">퀴즈 제목</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 중1 가정 - 청소년의 성장과 영양 형성평가"
                className="w-full px-3 py-2 border rounded-lg bg-white font-bold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">퀴즈 설명</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="학생들에게 안내할 간단한 요약 문구"
                className="w-full px-3 py-2 border rounded-lg bg-white text-slate-800"
              />
            </div>
          </div>

          {/* Question List Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">
                문항 목록 ({questions.length}개)
              </h4>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddQuestion('multiple_choice')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> + 객관식 문항
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQuestion('short_answer')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> + 단답형 문항
                </button>
              </div>
            </div>

            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 text-xs shadow-xs relative"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-800">
                    문항 {idx + 1} ({q.type === 'multiple_choice' ? '객관식' : '단답형 주관식'})
                  </span>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">배점:</span>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        value={q.points}
                        onChange={(e) =>
                          handleUpdateQuestion(q.id, { points: parseInt(e.target.value, 10) || 20 })
                        }
                        className="w-16 px-2 py-1 border rounded text-center font-bold"
                      />
                      <span className="text-slate-500">점</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(q.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                      title="문항 삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">문제 지문</label>
                  <textarea
                    rows={2}
                    value={q.question}
                    onChange={(e) => handleUpdateQuestion(q.id, { question: e.target.value })}
                    placeholder="문제를 작성하세요..."
                    className="w-full px-3 py-2 border rounded-lg font-medium text-slate-900"
                    required
                  />
                </div>

                {/* Multiple choice options editor */}
                {q.type === 'multiple_choice' && q.options && (
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-700 block">선택지 입력 (라디오버튼으로 정답 지정):</span>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctAnswer === optIdx.toString()}
                          onChange={() => handleUpdateQuestion(q.id, { correctAnswer: optIdx.toString() })}
                          className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="font-mono text-slate-500 text-xs w-5">{optIdx + 1}.</span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => handleUpdateOption(q.id, optIdx, e.target.value)}
                          className="flex-1 px-3 py-1.5 border rounded bg-white text-slate-900"
                          placeholder={`선택지 ${optIdx + 1}`}
                          required
                        />
                        {q.correctAnswer === optIdx.toString() && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            정답 지정됨
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Short answer correct key */}
                {q.type === 'short_answer' && (
                  <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        대표 모범 정답 <span className="text-emerald-700 font-normal">(필수)</span>
                      </label>
                      <input
                        type="text"
                        value={q.correctAnswer}
                        onChange={(e) => handleUpdateQuestion(q.id, { correctAnswer: e.target.value })}
                        placeholder="예: 단백질"
                        className="w-full px-3 py-2 border rounded-lg bg-white font-bold text-emerald-800 text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        추가 인정 답안 <span className="text-slate-400 font-normal text-[11px]">(선택: 쉼표나 슬래시로 구분)</span>
                      </label>
                      <input
                        type="text"
                        value={(q.acceptableAnswers || []).join(', ')}
                        onChange={(e) => {
                          const raw = e.target.value;
                          const list = raw
                            .split(/[,/]+/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          handleUpdateQuestion(q.id, { acceptableAnswers: list });
                        }}
                        placeholder="예: 프로틴, 단백질식품, protein"
                        className="w-full px-3 py-1.5 border rounded-lg bg-white text-slate-800 text-xs font-medium"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        💡 쉼표(,)나 슬래시(/)로 구분하여 유사 정답, 동의어, 한글/영문 인정 답안을 여러 개 지정할 수 있습니다.
                      </p>
                    </div>
                  </div>
                )}

                {/* Explanation */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">문항 상세 해설</label>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => handleUpdateQuestion(q.id, { explanation: e.target.value })}
                    placeholder="학생이 제출 직후 보게 될 해설 문구"
                    className="w-full px-3 py-2 border rounded-lg text-slate-800"
                  />
                </div>

              </div>
            ))}
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 transition"
            >
              <Save className="w-4 h-4" />
              퀴즈 저장하기
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
