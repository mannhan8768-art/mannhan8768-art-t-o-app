import {
  LearningArea,
  Subject,
  Lesson,
  Resource,
  Question,
  QuizAttempt,
  AppSettings,
  TrendAnalysis,
} from './types';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errorData.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Learning Areas
export async function getLearningAreas(): Promise<LearningArea[]> {
  return fetchJson('/api/areas');
}

export async function saveLearningArea(area: Partial<LearningArea>): Promise<LearningArea> {
  return fetchJson('/api/areas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(area),
  });
}

export async function deleteLearningArea(id: string): Promise<void> {
  await fetchJson(`/api/areas/${id}`, { method: 'DELETE' });
}

// Subjects
export async function getSubjects(): Promise<Subject[]> {
  return fetchJson('/api/subjects');
}

export async function getSubjectDetail(id: string): Promise<{ subject: Subject; lessons: Lesson[] }> {
  return fetchJson(`/api/subjects/${id}`);
}

export async function saveSubject(subject: Partial<Subject>): Promise<Subject> {
  return fetchJson('/api/subjects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subject),
  });
}

export async function deleteSubject(id: string): Promise<void> {
  await fetchJson(`/api/subjects/${id}`, { method: 'DELETE' });
}

// Lessons
export async function getLessons(subjectId?: string): Promise<Lesson[]> {
  const url = subjectId ? `/api/lessons?subject_id=${subjectId}` : '/api/lessons';
  return fetchJson(url);
}

export async function getLessonDetail(id: string): Promise<{
  lesson: Lesson;
  resources: Resource[];
  questions: Question[];
  attempts: QuizAttempt[];
}> {
  return fetchJson(`/api/lessons/${id}`);
}

export async function saveLesson(lesson: Partial<Lesson>): Promise<Lesson> {
  return fetchJson('/api/lessons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lesson),
  });
}

export async function deleteLesson(id: string): Promise<void> {
  await fetchJson(`/api/lessons/${id}`, { method: 'DELETE' });
}

// Resources & Upload
export async function getResources(lessonId?: string): Promise<Resource[]> {
  const url = lessonId ? `/api/resources?lesson_id=${lessonId}` : '/api/resources';
  return fetchJson(url);
}

export async function uploadResourceFile(
  file: File,
  lessonId: string,
  title?: string,
  notes?: string
): Promise<Resource> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('lesson_id', lessonId);
  if (title) formData.append('title', title);
  if (notes) formData.append('notes', notes);

  return fetchJson('/api/resources/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function saveResource(resource: Partial<Resource>): Promise<Resource> {
  return fetchJson('/api/resources', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resource),
  });
}

export async function deleteResource(id: string): Promise<void> {
  await fetchJson(`/api/resources/${id}`, { method: 'DELETE' });
}

// Questions & AI Draft
export async function getQuestions(lessonId?: string): Promise<Question[]> {
  const url = lessonId ? `/api/questions?lesson_id=${lessonId}` : '/api/questions';
  return fetchJson(url);
}

export async function saveQuestion(question: Partial<Question>): Promise<Question> {
  return fetchJson('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(question),
  });
}

export async function deleteQuestion(id: string): Promise<void> {
  await fetchJson(`/api/questions/${id}`, { method: 'DELETE' });
}

export async function draftQuestionsFromText(
  sourceText: string,
  questionCount: number = 5
): Promise<{ prompt: string; choice_a: string; choice_b: string; choice_c: string; choice_d: string; correct_choice: 'a' | 'b' | 'c' | 'd' }[]> {
  const res = await fetchJson<{ questions: any[] }>('/api/ai/draft-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source_text: sourceText, question_count: questionCount }),
  });
  return res.questions;
}

// Quiz Attempts & Auto-Grading
export async function getQuizAttempts(lessonId?: string): Promise<QuizAttempt[]> {
  const url = lessonId ? `/api/quiz/attempts?lesson_id=${lessonId}` : '/api/quiz/attempts';
  return fetchJson(url);
}

export async function submitQuizAttempt(
  lessonId: string,
  userAnswers: Record<string, 'a' | 'b' | 'c' | 'd'>,
  startedAt: string,
  notes?: string
): Promise<{ attempt: QuizAttempt; answers: any[] }> {
  return fetchJson('/api/quiz/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lesson_id: lessonId,
      answers: userAnswers,
      started_at: startedAt,
      notes,
    }),
  });
}

export async function deleteQuizAttempt(id: string): Promise<void> {
  await fetchJson(`/api/quiz/attempts/${id}`, { method: 'DELETE' });
}

// Settings
export async function getSettings(): Promise<AppSettings> {
  return fetchJson('/api/settings');
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  return fetchJson('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
}

// Data Backup & Import
export async function downloadDataBackup(): Promise<void> {
  const res = await fetch('/api/data/export');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PersonalLMS_DataBackup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  window.URL.revokeObjectURL(url);
}

export async function downloadAllDataZip(): Promise<void> {
  const res = await fetch('/api/data/export-zip');
  if (!res.ok) {
    throw new Error('Failed to generate ZIP export');
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PersonalLMS_FullBackup_${new Date().toISOString().split('T')[0]}.zip`;
  a.click();
  window.URL.revokeObjectURL(url);
}

export async function importDataBackup(jsonData: any): Promise<void> {
  await fetchJson('/api/data/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jsonData),
  });
}

// Trend calculation helper
export function computeTrendAnalysis(attempts: QuizAttempt[]): TrendAnalysis {
  if (!attempts || attempts.length === 0) {
    return {
      verdict: 'Needs More Data',
      scoreChangePct: 0,
      averageScorePct: 0,
      totalAttempts: 0,
      lastAttemptScore: 0,
    };
  }

  // Sort ascending by finished_at or attempt_number
  const sorted = [...attempts].sort((a, b) => new Date(a.finished_at).getTime() - new Date(b.finished_at).getTime());
  const total = sorted.length;
  const avgScore = Math.round(sorted.reduce((sum, a) => sum + a.score_pct, 0) / total);
  const lastScore = sorted[total - 1].score_pct;

  if (total === 1) {
    return {
      verdict: 'Needs More Data',
      scoreChangePct: 0,
      averageScorePct: avgScore,
      totalAttempts: 1,
      lastAttemptScore: lastScore,
    };
  }

  const firstHalf = sorted.slice(0, Math.ceil(total / 2));
  const secondHalf = sorted.slice(Math.floor(total / 2));

  const avgFirst = firstHalf.reduce((sum, a) => sum + a.score_pct, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((sum, a) => sum + a.score_pct, 0) / secondHalf.length;

  const diff = avgSecond - avgFirst;

  let verdict: TrendAnalysis['verdict'] = 'Flat';
  if (diff >= 5) {
    verdict = 'Improving';
  } else if (diff <= -5) {
    verdict = 'Declining';
  } else {
    verdict = 'Flat';
  }

  return {
    verdict,
    scoreChangePct: Math.round(diff),
    averageScorePct: avgScore,
    totalAttempts: total,
    lastAttemptScore: lastScore,
  };
}
