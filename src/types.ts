export type Priority = 'low' | 'medium' | 'high';
export type SubjectStatus = 'not started' | 'in progress' | 'paused' | 'completed';
export type SourceType = 'self-study' | 'course' | 'mentor' | 'other';

export type LessonType = 'reading' | 'practice' | 'video-notes' | 'mixed';
export type LessonDifficulty = 'easy' | 'medium' | 'hard' | 'advanced';
export type LessonStatus = 'draft' | 'in progress' | 'completed' | 'ready';

export type FileType = 'pdf' | 'docx' | 'txt' | 'md' | 'link';
export type QuestionSource = 'manual' | 'ai_draft_edited';

export interface LearningArea {
  id: string;
  name: string;
  description: string;
  notes: string;
}

export interface Subject {
  id: string;
  name: string;
  area_id: string;
  source_type: SourceType;
  source_or_school?: string;
  instructor?: string;
  description?: string;
  priority: Priority;
  status: SubjectStatus;
  start_date: string; // YYYY-MM-DD required
  target_date?: string; // optional reference
  overall_progress_pct: number;
  notes?: string;
}

export interface Lesson {
  id: string;
  subject_id: string;
  title: string;
  type: LessonType;
  difficulty: LessonDifficulty;
  estimated_minutes: number;
  actual_minutes?: number;
  status: LessonStatus;
  completed_date?: string | null;
  mastery_pct: number;
  notes?: string;
}

export interface Resource {
  id: string;
  lesson_id: string;
  title: string;
  file_type: FileType;
  stored_path?: string | null;
  external_url?: string | null;
  parsed_text_cache: string;
  notes?: string;
}

export interface Question {
  id: string;
  lesson_id: string;
  prompt: string;
  choice_a: string;
  choice_b: string;
  choice_c: string;
  choice_d: string;
  correct_choice: 'a' | 'b' | 'c' | 'd';
  source: QuestionSource;
  notes?: string;
}

export interface QuizAttempt {
  id: string;
  lesson_id: string;
  attempt_number: number;
  started_at: string;
  finished_at: string;
  score: number;
  max_score: number;
  score_pct: number;
  notes?: string;
}

export interface AttemptAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  chosen_choice: 'a' | 'b' | 'c' | 'd';
  is_correct: boolean;
}

export interface AppSettings {
  custom_api_key?: string;
  ai_provider: 'gemini' | 'custom';
  app_theme: 'dark' | 'light';
  data_directory: string;
}

export interface TrendAnalysis {
  verdict: 'Improving' | 'Flat' | 'Declining' | 'Needs More Data';
  scoreChangePct: number;
  averageScorePct: number;
  totalAttempts: number;
  lastAttemptScore: number;
}
