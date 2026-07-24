export type QuestionType = 'multiple_choice' | 'short_answer';

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // 4 or 5 options for multiple choice
  correctAnswer: string; // Choice text or option index string ("0", "1", etc.), or short answer string
  acceptableAnswers?: string[]; // Additional acceptable answers for short answer questions
  explanation: string; // 상세 해설
  points: number; // 배점 (기본 20점 or 25점)
}

export interface Quiz {
  id: string;
  title: string;
  subject: string;
  grade: string;
  classCode: string; // 수업 코드 (학생들이 진입할 때 입력하는 코드)
  description: string;
  questions: Question[];
  createdAt: string;
}

export interface StudentAnswer {
  questionId: string;
  studentAnswer: string;
  isCorrect: boolean;
  score: number;
}

export interface Submission {
  id: string;
  quizId: string;
  quizTitle: string;
  classCode: string;
  studentCode: string; // 학번 표시 (예: "2학년 1반 1번" 또는 "20101")
  gradeNum?: number;   // 학년 (예: 2)
  classNum?: number;   // 반 (예: 1)
  studentNum?: number; // 번호 (예: 1)
  submittedAt: string; // YYYY-MM-DD HH:mm:ss
  totalScore: number;
  maxScore: number;
  answers: Record<string, StudentAnswer>; // questionId -> Answer detail
}

export type ViewMode = 'mode_select' | 'student_login' | 'student_quiz' | 'student_result' | 'teacher_login' | 'teacher_dashboard';

export interface QuestionStat {
  questionId: string;
  questionText: string;
  correctCount: number;
  totalCount: number;
  accuracyRate: number; // 0 ~ 100%
}
