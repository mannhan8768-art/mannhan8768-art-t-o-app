import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  TrendingUp,
  FileText,
  Plus,
  Play,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { Subject, Lesson, QuizAttempt, LearningArea } from '../types';
import { t } from '../i18n';

interface DashboardViewProps {
  subjects: Subject[];
  lessons: Lesson[];
  attempts: QuizAttempt[];
  areas: LearningArea[];
  onSelectSubject: (subject: Subject) => void;
  onOpenLessonWizard: () => void;
  onNavigateToTab: (tab: any) => void;
  onStartQuiz: (lessonId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  subjects,
  lessons,
  attempts,
  areas,
  onSelectSubject,
  onOpenLessonWizard,
  onNavigateToTab,
  onStartQuiz,
}) => {
  const readyLessons = lessons.filter((l) => l.status === 'ready' || l.status === 'completed');
  const totalMastery = subjects.length > 0
    ? Math.round(subjects.reduce((sum, s) => sum + s.overall_progress_pct, 0) / subjects.length)
    : 0;

  const recentAttempts = [...attempts]
    .sort((a, b) => new Date(b.finished_at).getTime() - new Date(a.finished_at).getTime())
    .slice(0, 5);

  const getPriorityLabel = (p: string) => {
    if (p === 'high') return t('common.highPriority');
    if (p === 'medium') return t('common.mediumPriority');
    return t('common.lowPriority');
  };

  const getSourceTypeLabel = (s: string) => {
    if (s === 'self-study') return t('subjects.selfStudyOption');
    if (s === 'course') return t('subjects.courseOption');
    if (s === 'mentor') return t('subjects.mentorOption');
    return t('subjects.otherOption');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              {t('dashboard.appBadge')}
            </span>
            <span className="text-xs font-medium text-slate-500">{t('dashboard.offlineNotice')}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-800">{t('dashboard.commandCenter')}</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            {t('dashboard.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenLessonWizard}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t('dashboard.createLesson')}</span>
          </button>
          <button
            onClick={() => onNavigateToTab('subjects')}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-md border border-slate-200 flex items-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span>{t('dashboard.manageSubjects')}</span>
          </button>
        </div>
      </div>

      {/* Stats Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
            <span>{t('dashboard.totalSubjects')}</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{subjects.length}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{t('dashboard.startDatesRecorded')}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
            <span>{t('dashboard.lessonsReady')}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{readyLessons.length}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <span>{t('dashboard.lessonsCountFormat', { total: lessons.length })}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
            <span>{t('dashboard.averageMastery')}</span>
            <TrendingUp className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{totalMastery}%</div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
            <div className="bg-amber-500 h-full transition-all" style={{ width: `${totalMastery}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
            <span>{t('dashboard.quizAttemptsTaken')}</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{attempts.length}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <span>{t('dashboard.unlimitedRetakes')}</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Subjects Overview & Recent Attempts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Subjects List */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('dashboard.activeSubjects')}</h2>
              <p className="text-xs text-slate-500">{t('dashboard.activeSubjectsSub')}</p>
            </div>
            <button
              onClick={() => onNavigateToTab('subjects')}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-semibold"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-lg border border-slate-200">
              {t('dashboard.noSubjectsYet')}
            </div>
          ) : (
            <div className="space-y-3">
              {subjects.map((subject) => {
                const area = areas.find((a) => a.id === subject.area_id);
                const subjectLessons = lessons.filter((l) => l.subject_id === subject.id);
                return (
                  <div
                    key={subject.id}
                    onClick={() => onSelectSubject(subject)}
                    className="p-3.5 bg-slate-50/70 border border-slate-200/80 hover:border-blue-400 rounded-lg transition-all cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                          {subject.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                          {area?.name || t('common.general')}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          subject.priority === 'high'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : subject.priority === 'medium'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {getPriorityLabel(subject.priority)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-[11px] text-slate-500">
                        <span>{t('dashboard.started')}: <strong className="text-slate-700">{subject.start_date}</strong></span>
                        <span>{t('dashboard.lessons')}: <strong className="text-slate-700">{subjectLessons.length}</strong></span>
                        <span>{t('dashboard.source')}: <strong className="text-slate-700">{getSourceTypeLabel(subject.source_type)}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-800">{subject.overall_progress_pct}% {t('dashboard.mastery')}</div>
                        <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                          <div
                            className="bg-blue-600 h-full"
                            style={{ width: `${subject.overall_progress_pct}%` }}
                          />
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Quiz Attempts Side Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('dashboard.recentQuizAttempts')}</h2>
            <button
              onClick={() => onNavigateToTab('quizzes')}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
            >
              {t('dashboard.allQuizzes')}
            </button>
          </div>

          {recentAttempts.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-lg border border-slate-200">
              {t('dashboard.noQuizAttempts')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentAttempts.map((att) => {
                const lesson = lessons.find((l) => l.id === att.lesson_id);
                return (
                  <div
                    key={att.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5 pr-2">
                      <div className="font-semibold text-slate-800 truncate max-w-[170px]">
                        {lesson?.title || t('dashboard.lessonQuizFallback')}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {t('dashboard.attempt')} #{att.attempt_number} • {new Date(att.finished_at).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`font-bold ${
                        att.score_pct >= 80 ? 'text-emerald-600' : att.score_pct >= 60 ? 'text-amber-600' : 'text-rose-600'
                      }`}>
                        {att.score_pct}%
                      </div>
                      <div className="text-[10px] text-slate-500">{t('dashboard.correctCount', { score: att.score, max: att.max_score })}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Quiz Launch */}
          {readyLessons.length > 0 && (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">{t('dashboard.quickPractice')}</span>
              <div className="space-y-1">
                {readyLessons.slice(0, 3).map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => onStartQuiz(lesson.id)}
                    className="w-full text-left p-2 rounded bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 text-xs flex items-center justify-between transition-colors font-medium"
                  >
                    <span className="truncate">{lesson.title}</span>
                    <Play className="w-3 h-3 text-blue-600 shrink-0 ml-1" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

