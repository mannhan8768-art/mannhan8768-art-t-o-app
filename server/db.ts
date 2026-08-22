import fs from 'fs';
import path from 'path';
import {
  LearningArea,
  Subject,
  Lesson,
  Resource,
  Question,
  QuizAttempt,
  AttemptAnswer,
  AppSettings,
} from '../src/types.js';

interface DatabaseData {
  learning_areas: LearningArea[];
  subjects: Subject[];
  lessons: Lesson[];
  resources: Resource[];
  questions: Question[];
  quiz_attempts: QuizAttempt[];
  attempt_answers: AttemptAnswer[];
  settings: AppSettings;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const RESOURCES_DIR = path.join(DATA_DIR, 'resources');
const DB_FILE = path.join(DATA_DIR, 'PersonalLMS.json');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RESOURCES_DIR)) {
    fs.mkdirSync(RESOURCES_DIR, { recursive: true });
  }
}

function getDefaultData(): DatabaseData {
  return {
    learning_areas: [
      {
        id: 'AREA-001',
        name: 'Computer Science & Software',
        description: 'Systems design, algorithms, web dev, and modern software engineering.',
        notes: 'Core technical focus area.',
      },
      {
        id: 'AREA-002',
        name: 'Personal Finance & Investing',
        description: 'Budgeting, asset allocation, security analysis, and financial planning.',
        notes: 'Long-term wealth building.',
      },
    ],
    subjects: [
      {
        id: 'SUBJ-001',
        name: 'Modern Web Architecture',
        area_id: 'AREA-001',
        source_type: 'self-study',
        source_or_school: 'Self-Directed Roadmap',
        instructor: 'Self-Study',
        description: 'Mastering full-stack web application development, microservices, and databases.',
        priority: 'high',
        status: 'in progress',
        start_date: '2026-08-01',
        overall_progress_pct: 65,
        notes: 'Focus on hands-on building.',
      },
      {
        id: 'SUBJ-002',
        name: 'Financial Independence & Valuation',
        area_id: 'AREA-002',
        source_type: 'course',
        source_or_school: 'Corporate Finance Institute',
        instructor: 'A. Damodaran',
        description: 'Discounted cash flow models, financial statement analysis, and valuation.',
        priority: 'medium',
        status: 'in progress',
        start_date: '2026-08-10',
        overall_progress_pct: 40,
        notes: 'Valuation principles and case studies.',
      },
    ],
    lessons: [
      {
        id: 'LESSON-001',
        subject_id: 'SUBJ-001',
        title: 'REST APIs & Single Page Applications',
        type: 'reading',
        difficulty: 'medium',
        estimated_minutes: 45,
        actual_minutes: 40,
        status: 'ready',
        completed_date: '2026-08-15',
        mastery_pct: 85,
        notes: 'Understood HTTP status codes and CORS headers.',
      },
      {
        id: 'LESSON-002',
        subject_id: 'SUBJ-001',
        title: 'Relational Database Schema Design',
        type: 'practice',
        difficulty: 'hard',
        estimated_minutes: 60,
        actual_minutes: 55,
        status: 'ready',
        completed_date: '2026-08-18',
        mastery_pct: 90,
        notes: 'Primary keys, foreign keys, normalization.',
      },
      {
        id: 'LESSON-003',
        subject_id: 'SUBJ-002',
        title: 'Discounted Cash Flow (DCF) Fundamentals',
        type: 'reading',
        difficulty: 'medium',
        estimated_minutes: 50,
        actual_minutes: 50,
        status: 'ready',
        completed_date: '2026-08-19',
        mastery_pct: 75,
        notes: 'Terminal value, WACC, cash flow projections.',
      },
    ],
    resources: [
      {
        id: 'RES-001',
        lesson_id: 'LESSON-001',
        title: 'REST Architecture Cheatsheet',
        file_type: 'md',
        stored_path: null,
        external_url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST',
        parsed_text_cache: `# REST API Guidelines & Architecture
Representational State Transfer (REST) is an architectural style for designing networked applications.

Key Principles:
1. Client-Server Separation: UI concerns are separated from data storage.
2. Statelessness: Each request from client to server must contain all necessary information.
3. Cacheability: Responses must define themselves as cacheable or non-cacheable.
4. Uniform Interface: Standardized HTTP methods (GET, POST, PUT, DELETE, PATCH).
5. Layered System: Hierarchical layers (proxies, gateways, load balancers).

Common HTTP Status Codes:
- 200 OK: Standard success.
- 201 Created: New resource successfully created.
- 400 Bad Request: Client sent invalid payload.
- 401 Unauthorized: Authentication required.
- 404 Not Found: Resource does not exist.
- 500 Internal Server Error: Server unhandled error.`,
        notes: 'Primary reference notes for REST APIs.',
      },
      {
        id: 'RES-002',
        lesson_id: 'LESSON-002',
        title: 'Database Normalization Guide',
        file_type: 'txt',
        stored_path: null,
        external_url: null,
        parsed_text_cache: `Database Normalization Forms:
1NF (First Normal Form): Eliminate repeating groups in individual tables. Ensure atomic column values.
2NF (Second Normal Form): Satisfy 1NF and remove subsets of data that apply to multiple rows of a table and place them in separate tables.
3NF (Third Normal Form): Satisfy 2NF and remove columns that are not dependent upon the primary key.
BCNF (Boyce-Codd Normal Form): Strict 3NF where every determinant is a candidate key.`,
        notes: 'Database normalization study guide.',
      },
    ],
    questions: [
      {
        id: 'Q-001',
        lesson_id: 'LESSON-001',
        prompt: 'Which HTTP method should be used to retrieve data without side effects?',
        choice_a: 'POST',
        choice_b: 'GET',
        choice_c: 'DELETE',
        choice_d: 'PUT',
        correct_choice: 'b',
        source: 'manual',
        notes: 'Safe idempotent method.',
      },
      {
        id: 'Q-002',
        lesson_id: 'LESSON-001',
        prompt: 'What does HTTP 201 status code signify?',
        choice_a: 'OK',
        choice_b: 'Created',
        choice_c: 'Accepted',
        choice_d: 'No Content',
        correct_choice: 'b',
        source: 'manual',
        notes: 'Resource created.',
      },
      {
        id: 'Q-003',
        lesson_id: 'LESSON-002',
        prompt: 'What is required for a table to be in First Normal Form (1NF)?',
        choice_a: 'Foreign key constraints',
        choice_b: 'Atomic column values with no repeating groups',
        choice_c: 'No transitive dependencies',
        choice_d: 'Cascading delete enabled',
        correct_choice: 'b',
        source: 'manual',
        notes: '1NF definition.',
      },
    ],
    quiz_attempts: [
      {
        id: 'ATT-001',
        lesson_id: 'LESSON-001',
        attempt_number: 1,
        started_at: '2026-08-15T10:00:00.000Z',
        finished_at: '2026-08-15T10:05:00.000Z',
        score: 1,
        max_score: 2,
        score_pct: 50,
        notes: 'Initial attempt.',
      },
      {
        id: 'ATT-002',
        lesson_id: 'LESSON-001',
        attempt_number: 2,
        started_at: '2026-08-16T14:30:00.000Z',
        finished_at: '2026-08-16T14:34:00.000Z',
        score: 2,
        max_score: 2,
        score_pct: 100,
        notes: 'Retake after reading REST cheatsheet.',
      },
    ],
    attempt_answers: [
      {
        id: 'ANS-001',
        attempt_id: 'ATT-001',
        question_id: 'Q-001',
        chosen_choice: 'b',
        is_correct: true,
      },
      {
        id: 'ANS-002',
        attempt_id: 'ATT-001',
        question_id: 'Q-002',
        chosen_choice: 'a',
        is_correct: false,
      },
      {
        id: 'ANS-003',
        attempt_id: 'ATT-002',
        question_id: 'Q-001',
        chosen_choice: 'b',
        is_correct: true,
      },
      {
        id: 'ANS-004',
        attempt_id: 'ATT-002',
        question_id: 'Q-002',
        chosen_choice: 'b',
        is_correct: true,
      },
    ],
    settings: {
      custom_api_key: '',
      ai_provider: 'gemini',
      app_theme: 'dark',
      data_directory: DATA_DIR,
    },
  };
}

class LocalDatabaseManager {
  private cache: DatabaseData | null = null;

  constructor() {
    ensureDirectories();
  }

  private load(): DatabaseData {
    if (this.cache) return this.cache;
    ensureDirectories();

    if (!fs.existsSync(DB_FILE)) {
      const defaultData = getDefaultData();
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
      this.cache = defaultData;
      return defaultData;
    }

    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      this.cache = JSON.parse(raw);
      return this.cache!;
    } catch (err) {
      console.error('Failed to read database file, restoring defaults:', err);
      const defaultData = getDefaultData();
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
      this.cache = defaultData;
      return defaultData;
    }
  }

  private save(): void {
    if (!this.cache) return;
    ensureDirectories();
    fs.writeFileSync(DB_FILE, JSON.stringify(this.cache, null, 2), 'utf-8');
  }

  // Recalculate metrics
  private recalculateMetrics(): void {
    const data = this.load();

    // Recalculate Lesson mastery_pct from latest attempt
    for (const lesson of data.lessons) {
      const attempts = data.quiz_attempts
        .filter((a) => a.lesson_id === lesson.id)
        .sort((a, b) => new Date(b.finished_at).getTime() - new Date(a.finished_at).getTime());

      if (attempts.length > 0) {
        lesson.mastery_pct = Math.round(attempts[0].score_pct);
      } else {
        lesson.mastery_pct = 0;
      }
    }

    // Recalculate Subject overall_progress_pct from lessons average mastery_pct
    for (const subject of data.subjects) {
      const subjLessons = data.lessons.filter((l) => l.subject_id === subject.id);
      if (subjLessons.length > 0) {
        const totalMastery = subjLessons.reduce((sum, l) => sum + l.mastery_pct, 0);
        subject.overall_progress_pct = Math.round(totalMastery / subjLessons.length);
      } else {
        subject.overall_progress_pct = 0;
      }
    }

    this.save();
  }

  // CRUD for Learning Areas
  getLearningAreas(): LearningArea[] {
    return this.load().learning_areas;
  }

  saveLearningArea(area: Partial<LearningArea>): LearningArea {
    const data = this.load();
    if (area.id) {
      const idx = data.learning_areas.findIndex((a) => a.id === area.id);
      if (idx !== -1) {
        data.learning_areas[idx] = { ...data.learning_areas[idx], ...area };
        this.save();
        return data.learning_areas[idx];
      }
    }
    const newArea: LearningArea = {
      id: `AREA-${Date.now()}`,
      name: area.name || 'New Learning Area',
      description: area.description || '',
      notes: area.notes || '',
    };
    data.learning_areas.push(newArea);
    this.save();
    return newArea;
  }

  deleteLearningArea(id: string): boolean {
    const data = this.load();
    data.learning_areas = data.learning_areas.filter((a) => a.id !== id);
    this.save();
    return true;
  }

  // CRUD for Subjects
  getSubjects(): Subject[] {
    this.recalculateMetrics();
    return this.load().subjects;
  }

  getSubject(id: string): Subject | null {
    this.recalculateMetrics();
    return this.load().subjects.find((s) => s.id === id) || null;
  }

  saveSubject(subject: Partial<Subject>): Subject {
    const data = this.load();
    if (subject.id) {
      const idx = data.subjects.findIndex((s) => s.id === subject.id);
      if (idx !== -1) {
        data.subjects[idx] = { ...data.subjects[idx], ...subject };
        this.recalculateMetrics();
        return data.subjects[idx];
      }
    }
    const newSubj: Subject = {
      id: `SUBJ-${Date.now()}`,
      name: subject.name || 'New Subject',
      area_id: subject.area_id || (data.learning_areas[0]?.id || 'AREA-001'),
      source_type: subject.source_type || 'self-study',
      source_or_school: subject.source_or_school || '',
      instructor: subject.instructor || '',
      description: subject.description || '',
      priority: subject.priority || 'medium',
      status: subject.status || 'not started',
      start_date: subject.start_date || new Date().toISOString().split('T')[0],
      target_date: subject.target_date || '',
      overall_progress_pct: 0,
      notes: subject.notes || '',
    };
    data.subjects.push(newSubj);
    this.save();
    return newSubj;
  }

  deleteSubject(id: string): boolean {
    const data = this.load();
    data.subjects = data.subjects.filter((s) => s.id !== id);
    // Cascade delete lessons, resources, questions, attempts
    const lessonIdsToDelete = data.lessons.filter((l) => l.subject_id === id).map((l) => l.id);
    data.lessons = data.lessons.filter((l) => l.subject_id !== id);
    data.resources = data.resources.filter((r) => !lessonIdsToDelete.includes(r.lesson_id));
    data.questions = data.questions.filter((q) => !lessonIdsToDelete.includes(q.lesson_id));
    
    const attemptIdsToDelete = data.quiz_attempts.filter((a) => lessonIdsToDelete.includes(a.lesson_id)).map((a) => a.id);
    data.quiz_attempts = data.quiz_attempts.filter((a) => !lessonIdsToDelete.includes(a.lesson_id));
    data.attempt_answers = data.attempt_answers.filter((ans) => !attemptIdsToDelete.includes(ans.attempt_id));

    this.save();
    return true;
  }

  // CRUD for Lessons
  getLessons(subjectId?: string): Lesson[] {
    this.recalculateMetrics();
    const lessons = this.load().lessons;
    return subjectId ? lessons.filter((l) => l.subject_id === subjectId) : lessons;
  }

  getLesson(id: string): Lesson | null {
    this.recalculateMetrics();
    return this.load().lessons.find((l) => l.id === id) || null;
  }

  saveLesson(lesson: Partial<Lesson>): Lesson {
    const data = this.load();
    if (lesson.id) {
      const idx = data.lessons.findIndex((l) => l.id === lesson.id);
      if (idx !== -1) {
        data.lessons[idx] = { ...data.lessons[idx], ...lesson };
        this.recalculateMetrics();
        return data.lessons[idx];
      }
    }
    const newLesson: Lesson = {
      id: `LESSON-${Date.now()}`,
      subject_id: lesson.subject_id || '',
      title: lesson.title || 'New Lesson',
      type: lesson.type || 'reading',
      difficulty: lesson.difficulty || 'medium',
      estimated_minutes: lesson.estimated_minutes || 30,
      actual_minutes: lesson.actual_minutes || 0,
      status: lesson.status || 'draft',
      completed_date: lesson.completed_date || null,
      mastery_pct: 0,
      notes: lesson.notes || '',
    };
    data.lessons.push(newLesson);
    this.recalculateMetrics();
    return newLesson;
  }

  deleteLesson(id: string): boolean {
    const data = this.load();
    data.lessons = data.lessons.filter((l) => l.id !== id);
    data.resources = data.resources.filter((r) => r.lesson_id !== id);
    data.questions = data.questions.filter((q) => q.lesson_id !== id);

    const attemptIds = data.quiz_attempts.filter((a) => a.lesson_id === id).map((a) => a.id);
    data.quiz_attempts = data.quiz_attempts.filter((a) => a.lesson_id !== id);
    data.attempt_answers = data.attempt_answers.filter((ans) => !attemptIds.includes(ans.attempt_id));

    this.recalculateMetrics();
    return true;
  }

  // CRUD for Resources
  getResources(lessonId?: string): Resource[] {
    const resources = this.load().resources;
    return lessonId ? resources.filter((r) => r.lesson_id === lessonId) : resources;
  }

  saveResource(resource: Partial<Resource>): Resource {
    const data = this.load();
    if (resource.id) {
      const idx = data.resources.findIndex((r) => r.id === resource.id);
      if (idx !== -1) {
        data.resources[idx] = { ...data.resources[idx], ...resource };
        this.save();
        return data.resources[idx];
      }
    }
    const newRes: Resource = {
      id: `RES-${Date.now()}`,
      lesson_id: resource.lesson_id || '',
      title: resource.title || 'Resource',
      file_type: resource.file_type || 'txt',
      stored_path: resource.stored_path || null,
      external_url: resource.external_url || null,
      parsed_text_cache: resource.parsed_text_cache || '',
      notes: resource.notes || '',
    };
    data.resources.push(newRes);
    this.save();
    return newRes;
  }

  deleteResource(id: string): boolean {
    const data = this.load();
    data.resources = data.resources.filter((r) => r.id !== id);
    this.save();
    return true;
  }

  // CRUD for Questions
  getQuestions(lessonId?: string): Question[] {
    const questions = this.load().questions;
    return lessonId ? questions.filter((q) => q.lesson_id === lessonId) : questions;
  }

  saveQuestion(question: Partial<Question>): Question {
    const data = this.load();
    if (question.id) {
      const idx = data.questions.findIndex((q) => q.id === question.id);
      if (idx !== -1) {
        data.questions[idx] = { ...data.questions[idx], ...question };
        this.save();
        return data.questions[idx];
      }
    }
    const newQ: Question = {
      id: `Q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      lesson_id: question.lesson_id || '',
      prompt: question.prompt || '',
      choice_a: question.choice_a || '',
      choice_b: question.choice_b || '',
      choice_c: question.choice_c || '',
      choice_d: question.choice_d || '',
      correct_choice: question.correct_choice || 'a',
      source: question.source || 'manual',
      notes: question.notes || '',
    };
    data.questions.push(newQ);
    this.save();
    return newQ;
  }

  deleteQuestion(id: string): boolean {
    const data = this.load();
    data.questions = data.questions.filter((q) => q.id !== id);
    this.save();
    return true;
  }

  // Quiz Attempts & Auto Grading
  getAttempts(lessonId?: string): QuizAttempt[] {
    const attempts = this.load().quiz_attempts;
    return lessonId
      ? attempts.filter((a) => a.lesson_id === lessonId).sort((a, b) => b.attempt_number - a.attempt_number)
      : attempts.sort((a, b) => new Date(b.finished_at).getTime() - new Date(a.finished_at).getTime());
  }

  getAttemptAnswers(attemptId: string): AttemptAnswer[] {
    return this.load().attempt_answers.filter((ans) => ans.attempt_id === attemptId);
  }

  recordQuizAttempt(
    lessonId: string,
    userAnswers: Record<string, 'a' | 'b' | 'c' | 'd'>,
    startedAt: string,
    notes?: string
  ): { attempt: QuizAttempt; answers: AttemptAnswer[] } {
    const data = this.load();
    const lessonQuestions = data.questions.filter((q) => q.lesson_id === lessonId);

    const existingAttempts = data.quiz_attempts.filter((a) => a.lesson_id === lessonId);
    const attemptNumber = existingAttempts.length + 1;

    let score = 0;
    const maxScore = lessonQuestions.length;
    const attemptId = `ATT-${Date.now()}`;
    const answers: AttemptAnswer[] = [];

    for (const q of lessonQuestions) {
      const chosen = userAnswers[q.id] || 'a';
      const isCorrect = chosen.toLowerCase() === q.correct_choice.toLowerCase();
      if (isCorrect) score++;

      answers.push({
        id: `ANS-${Date.now()}-${q.id}`,
        attempt_id: attemptId,
        question_id: q.id,
        chosen_choice: chosen,
        is_correct: isCorrect,
      });
    }

    const scorePct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const attempt: QuizAttempt = {
      id: attemptId,
      lesson_id: lessonId,
      attempt_number: attemptNumber,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      score,
      max_score: maxScore,
      score_pct: scorePct,
      notes: notes || '',
    };

    data.quiz_attempts.push(attempt);
    data.attempt_answers.push(...answers);

    this.recalculateMetrics();

    return { attempt, answers };
  }

  deleteAttempt(attemptId: string): boolean {
    const data = this.load();
    data.quiz_attempts = data.quiz_attempts.filter((a) => a.id !== attemptId);
    data.attempt_answers = data.attempt_answers.filter((ans) => ans.attempt_id !== attemptId);
    this.recalculateMetrics();
    return true;
  }

  // App Settings
  getSettings(): AppSettings {
    return this.load().settings;
  }

  saveSettings(settings: Partial<AppSettings>): AppSettings {
    const data = this.load();
    data.settings = { ...data.settings, ...settings };
    this.save();
    return data.settings;
  }

  // Backup Export/Import
  exportAllData(): DatabaseData {
    return this.load();
  }

  importAllData(newData: DatabaseData): boolean {
    this.cache = newData;
    this.recalculateMetrics();
    return true;
  }

  getStorageDir(): string {
    return DATA_DIR;
  }

  getResourcesDir(): string {
    return RESOURCES_DIR;
  }
}

export const db = new LocalDatabaseManager();
