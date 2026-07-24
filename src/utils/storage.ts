import { Quiz, Submission, StudentAnswer, QuestionStat } from '../types';
import { SAMPLE_QUIZZES } from '../data/sampleQuizzes';

const QUIZZES_STORAGE_KEY = 'edutech_quizzes_v3';
const SUBMISSIONS_STORAGE_KEY = 'edutech_submissions_v3';
const ADMIN_PASSWORD_KEY = 'edutech_admin_password_v3';

// Initialize LocalStorage with default sample data if empty or stale
export function initStorage(): { quizzes: Quiz[]; submissions: Submission[] } {
  let quizzes: Quiz[] = [];
  try {
    const rawQuizzes = localStorage.getItem(QUIZZES_STORAGE_KEY);
    if (rawQuizzes) {
      quizzes = JSON.parse(rawQuizzes);
      // Migrate if old quizzes exist with old subject codes like SCI201 or MATH101
      if (quizzes.some((q) => ['SCI201', 'MATH101', 'KOR101', 'HIST201'].includes(q.classCode))) {
        quizzes = SAMPLE_QUIZZES;
        localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(SAMPLE_QUIZZES));
      }
    } else {
      quizzes = SAMPLE_QUIZZES;
      localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(SAMPLE_QUIZZES));
    }
  } catch (e) {
    console.error('Error reading quizzes from localStorage:', e);
    quizzes = SAMPLE_QUIZZES;
  }

  let submissions: Submission[] = [];
  try {
    const rawSubmissions = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (rawSubmissions) {
      submissions = JSON.parse(rawSubmissions);
    } else {
      // Create a few initial sample submissions for instant teacher dashboard view
      submissions = generateInitialSampleSubmissions(quizzes);
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
    }
  } catch (e) {
    console.error('Error reading submissions from localStorage:', e);
  }

  if (!localStorage.getItem(ADMIN_PASSWORD_KEY)) {
    localStorage.setItem(ADMIN_PASSWORD_KEY, '0720'); // 기본 암호: 0720
  }

  return { quizzes, submissions };
}

// Helper function to extract Grade, Class, and Student Number from submission data or student code string
export function parseGradeClassNumber(
  studentCode: string,
  gradeNum?: number,
  classNum?: number,
  studentNum?: number
): { grade: number; class: number; number: number } {
  if (gradeNum && classNum) {
    return { grade: gradeNum, class: classNum, number: studentNum || 0 };
  }

  if (!studentCode) {
    return { grade: 0, class: 0, number: 0 };
  }

  // 1. Match Korean pattern "2학년 1반 1번" or "2학년 1반"
  const koreanMatch = studentCode.match(/(\d+)학년\s*(\d+)반(?:\s*(\d+)번)?/);
  if (koreanMatch) {
    return {
      grade: parseInt(koreanMatch[1], 10),
      class: parseInt(koreanMatch[2], 10),
      number: koreanMatch[3] ? parseInt(koreanMatch[3], 10) : 0,
    };
  }

  // 2. Match 5-digit number e.g. "20101" -> Grade 2, Class 1, Number 1
  const digitsOnly = studentCode.replace(/\D/g, '');
  if (digitsOnly.length === 5) {
    const g = parseInt(digitsOnly.substring(0, 1), 10);
    const c = parseInt(digitsOnly.substring(1, 3), 10);
    const n = parseInt(digitsOnly.substring(3, 5), 10);
    if (g >= 1 && g <= 9 && c >= 1 && c <= 99) {
      return { grade: g, class: c, number: n };
    }
  }

  return { grade: gradeNum || 0, class: classNum || 0, number: studentNum || 0 };
}

// Generate realistic demo submissions for demo visualization in teacher dashboard
function generateInitialSampleSubmissions(quizzes: Quiz[]): Submission[] {
  const defaultQuiz = quizzes.find((q) => q.classCode === '가정1') || quizzes[0];
  if (!defaultQuiz) return [];

  const now = new Date();
  const formatTime = (minusMinutes: number) => {
    const d = new Date(now.getTime() - minusMinutes * 60 * 1000);
    return d.toISOString().replace('T', ' ').substring(0, 19);
  };

  return [
    {
      id: 'sub-demo-1',
      quizId: defaultQuiz.id,
      quizTitle: defaultQuiz.title,
      classCode: defaultQuiz.classCode,
      studentCode: '2학년 1반 1번',
      gradeNum: 2,
      classNum: 1,
      studentNum: 1,
      submittedAt: formatTime(35),
      totalScore: 100,
      maxScore: 100,
      answers: {
        'q-he1-1': { questionId: 'q-he1-1', studentAnswer: '3', isCorrect: true, score: 25 },
        'q-he1-2': { questionId: 'q-he1-2', studentAnswer: '0', isCorrect: true, score: 25 },
        'q-he1-3': { questionId: 'q-he1-3', studentAnswer: '식품표시제도', isCorrect: true, score: 25 },
        'q-he1-4': { questionId: 'q-he1-4', studentAnswer: '단백질', isCorrect: true, score: 25 },
      },
    },
    {
      id: 'sub-demo-2',
      quizId: defaultQuiz.id,
      quizTitle: defaultQuiz.title,
      classCode: defaultQuiz.classCode,
      studentCode: '2학년 1반 2번',
      gradeNum: 2,
      classNum: 1,
      studentNum: 2,
      submittedAt: formatTime(25),
      totalScore: 75,
      maxScore: 100,
      answers: {
        'q-he1-1': { questionId: 'q-he1-1', studentAnswer: '3', isCorrect: true, score: 25 },
        'q-he1-2': { questionId: 'q-he1-2', studentAnswer: '0', isCorrect: true, score: 25 },
        'q-he1-3': { questionId: 'q-he1-3', studentAnswer: '식품표시제도', isCorrect: true, score: 25 },
        'q-he1-4': { questionId: 'q-he1-4', studentAnswer: '탄수화물', isCorrect: false, score: 0 },
      },
    },
    {
      id: 'sub-demo-3',
      quizId: defaultQuiz.id,
      quizTitle: defaultQuiz.title,
      classCode: defaultQuiz.classCode,
      studentCode: '2학년 1반 3번',
      gradeNum: 2,
      classNum: 1,
      studentNum: 3,
      submittedAt: formatTime(15),
      totalScore: 50,
      maxScore: 100,
      answers: {
        'q-he1-1': { questionId: 'q-he1-1', studentAnswer: '0', isCorrect: false, score: 0 },
        'q-he1-2': { questionId: 'q-he1-2', studentAnswer: '0', isCorrect: true, score: 25 },
        'q-he1-3': { questionId: 'q-he1-3', studentAnswer: '식품표시', isCorrect: false, score: 0 },
        'q-he1-4': { questionId: 'q-he1-4', studentAnswer: '단백질', isCorrect: true, score: 25 },
      },
    },
    {
      id: 'sub-demo-4',
      quizId: defaultQuiz.id,
      quizTitle: defaultQuiz.title,
      classCode: defaultQuiz.classCode,
      studentCode: '2학년 2반 1번',
      gradeNum: 2,
      classNum: 2,
      studentNum: 1,
      submittedAt: formatTime(5),
      totalScore: 100,
      maxScore: 100,
      answers: {
        'q-he1-1': { questionId: 'q-he1-1', studentAnswer: '3', isCorrect: true, score: 25 },
        'q-he1-2': { questionId: 'q-he1-2', studentAnswer: '0', isCorrect: true, score: 25 },
        'q-he1-3': { questionId: 'q-he1-3', studentAnswer: '식품표시제도', isCorrect: true, score: 25 },
        'q-he1-4': { questionId: 'q-he1-4', studentAnswer: '단백질', isCorrect: true, score: 25 },
      },
    },
  ];
}

export function getQuizzes(): Quiz[] {
  try {
    const raw = localStorage.getItem(QUIZZES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : SAMPLE_QUIZZES;
  } catch (e) {
    return SAMPLE_QUIZZES;
  }
}

export function saveQuizzes(quizzes: Quiz[]) {
  localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(quizzes));
  // Dispatch custom storage event for same-tab updates
  window.dispatchEvent(new Event('edutech_data_changed'));
}

export function getQuizByClassCode(classCode: string): Quiz | undefined {
  const quizzes = getQuizzes();
  const normalized = classCode.trim().toUpperCase();
  return quizzes.find((q) => q.classCode.toUpperCase() === normalized);
}

export function getSubmissions(): Submission[] {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (!raw) return [];
    const list: Submission[] = JSON.parse(raw);
    let modified = false;
    const seenIds = new Set<string>();
    const sanitized = list.map((s, idx) => {
      let id = s.id;
      if (!id || seenIds.has(id)) {
        id = `sub-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`;
        modified = true;
      }
      seenIds.add(id);
      return { ...s, id };
    });
    if (modified) {
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(sanitized));
    }
    return sanitized;
  } catch (e) {
    return [];
  }
}

export function saveSubmissions(submissions: Submission[]) {
  localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
  window.dispatchEvent(new Event('edutech_data_changed'));
}

export function deleteSubmission(id: string): Submission[] {
  const current = getSubmissions();
  const updated = current.filter((s) => s.id !== id);
  saveSubmissions(updated);
  return updated;
}

/**
 * Auto Grading Logic:
 * Evaluates student answers against answer keys and generates submission record
 */
export function submitQuizAnswers(
  quiz: Quiz,
  studentCode: string,
  userAnswers: Record<string, string>
): Submission {
  const answers: Record<string, StudentAnswer> = {};
  let totalScore = 0;
  let maxScore = 0;

  quiz.questions.forEach((q) => {
    maxScore += q.points;
    const rawUserAnswer = (userAnswers[q.id] || '').trim();
    let isCorrect = false;

    if (q.type === 'multiple_choice') {
      // Multiple choice matches choice index ("0", "1", etc.) or choice string
      isCorrect = rawUserAnswer === q.correctAnswer.trim();
    } else {
      // Short answer: compare normalized lowercased strings ignoring spaces against all candidates
      const normInput = rawUserAnswer.replace(/\s+/g, '').toLowerCase();

      // Collect all acceptable answer candidates
      const rawCandidates: string[] = [];
      if (q.correctAnswer) {
        q.correctAnswer.split(/[,/;\n]+/).forEach((c) => rawCandidates.push(c));
      }
      if (q.acceptableAnswers && Array.isArray(q.acceptableAnswers)) {
        q.acceptableAnswers.forEach((acc) => {
          acc.split(/[,/;\n]+/).forEach((c) => rawCandidates.push(c));
        });
      }

      // Allow minor synonyms automatically
      if (rawCandidates.some((c) => c.trim().toLowerCase() === '염도')) {
        rawCandidates.push('염분');
      }

      const normalizedCandidates = rawCandidates
        .map((c) => c.replace(/\s+/g, '').toLowerCase())
        .filter((c) => c.length > 0);

      isCorrect = normInput.length > 0 && normalizedCandidates.includes(normInput);
    }

    const score = isCorrect ? q.points : 0;
    totalScore += score;

    answers[q.id] = {
      questionId: q.id,
      studentAnswer: rawUserAnswer,
      isCorrect,
      score,
    };
  });

  const now = new Date();
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  const formattedDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const parsed = parseGradeClassNumber(studentCode);

  const submission: Submission = {
    id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    classCode: quiz.classCode,
    studentCode: studentCode.trim(),
    gradeNum: parsed.grade || undefined,
    classNum: parsed.class || undefined,
    studentNum: parsed.number || undefined,
    submittedAt: formattedDate,
    totalScore,
    maxScore,
    answers,
  };

  const currentSubmissions = getSubmissions();
  const updated = [submission, ...currentSubmissions];
  saveSubmissions(updated);

  return submission;
}

// Calculate Question-by-Question Statistics for a Quiz
export function calculateQuestionStats(quiz: Quiz, submissions: Submission[]): QuestionStat[] {
  const quizSubmissions = submissions.filter((s) => s.quizId === quiz.id);
  const totalSubmissions = quizSubmissions.length;

  return quiz.questions.map((q) => {
    if (totalSubmissions === 0) {
      return {
        questionId: q.id,
        questionText: q.question,
        correctCount: 0,
        totalCount: 0,
        accuracyRate: 0,
      };
    }

    let correctCount = 0;
    quizSubmissions.forEach((s) => {
      if (s.answers[q.id] && s.answers[q.id].isCorrect) {
        correctCount++;
      }
    });

    const accuracyRate = Math.round((correctCount / totalSubmissions) * 100);

    return {
      questionId: q.id,
      questionText: q.question,
      correctCount,
      totalCount: totalSubmissions,
      accuracyRate,
    };
  });
}

// Export Submissions to Excel/CSV with UTF-8 BOM
export function exportSubmissionsToCSV(quiz: Quiz, submissions: Submission[]) {
  const filtered = submissions.filter((s) => s.quizId === quiz.id);
  if (filtered.length === 0) {
    alert('다운로드할 제출 데이터가 없습니다.');
    return;
  }

  // Header row
  const headers = [
    '제출번호',
    '수업코드',
    '학번',
    '제출시간',
    '총점',
    '만점',
    '취득점수율(%)',
  ];

  // Add columns for each question
  quiz.questions.forEach((q, idx) => {
    headers.push(`문항${idx + 1}(${q.points}점) 정오`);
    headers.push(`문항${idx + 1} 학생답안`);
  });

  const rows: string[][] = [headers];

  filtered.forEach((s) => {
    const row = [
      s.id,
      s.classCode,
      `"${s.studentCode}"`,
      `"${s.submittedAt}"`,
      s.totalScore.toString(),
      s.maxScore.toString(),
      Math.round((s.totalScore / s.maxScore) * 100).toString(),
    ];

    quiz.questions.forEach((q) => {
      const ans = s.answers[q.id];
      if (ans) {
        row.push(ans.isCorrect ? 'O' : 'X');
        let dispAns = ans.studentAnswer;
        if (q.type === 'multiple_choice' && q.options) {
          const optIdx = parseInt(ans.studentAnswer, 10);
          if (!isNaN(optIdx) && q.options[optIdx]) {
            dispAns = `${optIdx + 1}번 (${q.options[optIdx]})`;
          }
        }
        row.push(`"${dispAns.replace(/"/g, '""')}"`);
      } else {
        row.push('-');
        row.push('-');
      }
    });

    rows.push(row);
  });

  const csvContent = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${quiz.classCode}_${quiz.title}_형성평가_결과.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Reset data back to initial sample state
export function resetToSampleData() {
  localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(SAMPLE_QUIZZES));
  const initialSubmissions = generateInitialSampleSubmissions(SAMPLE_QUIZZES);
  localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(initialSubmissions));
  window.dispatchEvent(new Event('edutech_data_changed'));
}

// Clear all student submissions
export function clearAllSubmissions() {
  localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify([]));
  window.dispatchEvent(new Event('edutech_data_changed'));
}

export function getAdminPassword(): string {
  return localStorage.getItem(ADMIN_PASSWORD_KEY) || '0720';
}

export function setAdminPassword(password: string) {
  localStorage.setItem(ADMIN_PASSWORD_KEY, password);
}
