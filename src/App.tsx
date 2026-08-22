import React, { useState, useEffect } from 'react';
import { DesktopHeader } from './components/DesktopHeader';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LearningAreasView } from './components/LearningAreasView';
import { SubjectsView } from './components/SubjectsView';
import { LessonWizardModal } from './components/LessonWizardModal';
import { ReaderModal } from './components/ReaderModal';
import { QuizView } from './components/QuizView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { QuickEditLessonModal } from './components/QuickEditLessonModal';
import { t, formatString } from './i18n';

import {
  LearningArea,
  Subject,
  Lesson,
  Resource,
  Question,
  QuizAttempt,
  AppSettings,
  LessonStatus,
} from './types';

import {
  getLearningAreas,
  saveLearningArea,
  deleteLearningArea,
  getSubjects,
  saveSubject,
  deleteSubject,
  getLessons,
  saveLesson,
  getLessonDetail,
  getResources,
  getQuizAttempts,
  getSettings,
} from './api';

import { Play, FileText, Search, Pencil } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // App Data State
  const [areas, setAreas] = useState<LearningArea[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    ai_provider: 'gemini',
    app_theme: 'dark',
    data_directory: './data',
  });

  // Modal / Active Item State
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardSubjectId, setWizardSubjectId] = useState<string | undefined>(undefined);

  const [activeQuizLessonId, setActiveQuizLessonId] = useState<string | null>(null);
  const [activeQuizLesson, setActiveQuizLesson] = useState<Lesson | null>(null);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[]>([]);

  const [activeReaderLessonId, setActiveReaderLessonId] = useState<string | null>(null);
  const [activeReaderResources, setActiveReaderResources] = useState<Resource[]>([]);

  // Search Filters & Quick Edit
  const [readerSearchQuery, setReaderSearchQuery] = useState('');
  const [quizSearchQuery, setQuizSearchQuery] = useState('');
  const [quickEditLesson, setQuickEditLesson] = useState<Lesson | null>(null);

  const [loading, setLoading] = useState(true);

  // Load all data
  const refreshData = async () => {
    try {
      const [areasRes, subjectsRes, lessonsRes, attemptsRes, settingsRes] = await Promise.all([
        getLearningAreas(),
        getSubjects(),
        getLessons(),
        getQuizAttempts(),
        getSettings(),
      ]);

      setAreas(areasRes);
      setSubjects(subjectsRes);
      setLessons(lessonsRes);
      setAttempts(attemptsRes);
      setSettings(settingsRes);
    } catch (err) {
      console.error(t('app.loadDataError'), err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenLessonWizard = (subjectId?: string) => {
    setWizardSubjectId(subjectId);
    setIsWizardOpen(true);
  };

  const handleStartQuiz = async (lessonId: string) => {
    try {
      const detail = await getLessonDetail(lessonId);
      setActiveQuizLesson(detail.lesson);
      setActiveQuizQuestions(detail.questions);
      setActiveQuizLessonId(lessonId);
      setActiveTab('quizzes');
    } catch (err) {
      alert(t('app.couldNotLoadQuiz'));
    }
  };

  const handleOpenReader = async (lessonId: string) => {
    try {
      const resList = await getResources(lessonId);
      if (resList.length === 0) {
        alert(t('app.noResourcesYet'));
        return;
      }
      setActiveReaderResources(resList);
      setActiveReaderLessonId(lessonId);
    } catch (err) {
      alert(t('app.failedOpenReader'));
    }
  };

  const handleSaveQuickEditLesson = async (updated: {
    id: string;
    estimated_minutes: number;
    status: LessonStatus;
  }) => {
    const target = lessons.find((l) => l.id === updated.id);
    if (!target) return;
    await saveLesson({
      ...target,
      estimated_minutes: updated.estimated_minutes,
      status: updated.status,
    });
    await refreshData();
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'} flex flex-col font-sans select-none antialiased`}>
      {/* Windows Desktop Header */}
      <DesktopHeader
        theme={theme}
        onToggleTheme={handleToggleTheme}
        hasApiKey={Boolean(settings.custom_api_key || process.env.GEMINI_API_KEY)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveQuizLessonId(null);
            setActiveTab(tab);
          }}
          onOpenLessonWizard={() => handleOpenLessonWizard()}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto bg-slate-50 text-slate-800">
          {loading ? (
            <div className="flex items-center justify-center h-full text-xs text-slate-500 font-medium">
              <span>{t('app.loadingDatabase')}</span>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  subjects={subjects}
                  lessons={lessons}
                  attempts={attempts}
                  areas={areas}
                  onSelectSubject={() => setActiveTab('subjects')}
                  onOpenLessonWizard={() => handleOpenLessonWizard()}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  onStartQuiz={handleStartQuiz}
                />
              )}

              {activeTab === 'areas' && (
                <LearningAreasView
                  areas={areas}
                  subjects={subjects}
                  onSaveArea={async (area) => {
                    await saveLearningArea(area);
                    refreshData();
                  }}
                  onDeleteArea={async (id) => {
                    await deleteLearningArea(id);
                    refreshData();
                  }}
                />
              )}

              {activeTab === 'subjects' && (
                <SubjectsView
                  subjects={subjects}
                  lessons={lessons}
                  areas={areas}
                  onSaveSubject={async (subject) => {
                    await saveSubject(subject);
                    refreshData();
                  }}
                  onDeleteSubject={async (id) => {
                    await deleteSubject(id);
                    refreshData();
                  }}
                  onOpenLessonWizard={handleOpenLessonWizard}
                  onSelectLesson={(id) => handleStartQuiz(id)}
                  onStartQuiz={handleStartQuiz}
                  onOpenReaderForLesson={handleOpenReader}
                  onQuickEditLesson={(lesson) => setQuickEditLesson(lesson)}
                />
              )}

              {activeTab === 'reader' && (
                <div className="p-6 max-w-6xl mx-auto space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <h1 className="text-lg font-bold text-slate-800">{t('app.readerTitle')}</h1>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('app.readerSub')}
                      </p>
                    </div>
                  </div>

                  {/* Search Input Field */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={t('app.filterLessonsPlaceholder')}
                      value={readerSearchQuery}
                      onChange={(e) => setReaderSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm font-medium"
                    />
                  </div>

                  {lessons.filter((l) => l.title.toLowerCase().includes(readerSearchQuery.toLowerCase())).length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs bg-white rounded-xl border border-slate-200">
                      {formatString(t('app.noMatchingLessons'), { query: readerSearchQuery })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {lessons
                        .filter((l) => l.title.toLowerCase().includes(readerSearchQuery.toLowerCase()))
                        .map((lesson) => (
                          <div key={lesson.id} className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 shadow-sm hover:border-blue-300 transition-colors flex flex-col justify-between">
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-xs font-bold text-slate-800">{lesson.title}</div>
                                <button
                                  onClick={() => setQuickEditLesson(lesson)}
                                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded shrink-0"
                                  title={t('app.quickEditTooltip')}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-[11px] text-slate-500 uppercase font-semibold">{lesson.type} • {lesson.difficulty} • {formatString(t('app.minutesFormat'), { minutes: lesson.estimated_minutes })}</p>
                            </div>
                            <button
                              onClick={() => handleOpenReader(lesson.id)}
                              className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                            >
                              <FileText className="w-4 h-4 text-blue-600" />
                              <span>{t('app.openDocumentReader')}</span>
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'quizzes' && (
                activeQuizLessonId && activeQuizLesson ? (
                  <QuizView
                    lesson={activeQuizLesson}
                    questions={activeQuizQuestions}
                    attempts={attempts.filter((a) => a.lesson_id === activeQuizLessonId)}
                    onQuizCompleted={refreshData}
                    onBack={() => setActiveQuizLessonId(null)}
                  />
                ) : (
                  <div className="p-6 max-w-6xl mx-auto space-y-6">
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                      <h1 className="text-lg font-bold text-slate-800">{t('app.quizCenterTitle')}</h1>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t('app.quizCenterSub')}
                      </p>
                    </div>

                    {/* Search Input Field */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={t('app.filterLessonsPlaceholder')}
                        value={quizSearchQuery}
                        onChange={(e) => setQuizSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-sm font-medium"
                      />
                    </div>

                    {lessons.filter((l) => l.title.toLowerCase().includes(quizSearchQuery.toLowerCase())).length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs bg-white rounded-xl border border-slate-200">
                        {formatString(t('app.noMatchingLessons'), { query: quizSearchQuery })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {lessons
                          .filter((l) => l.title.toLowerCase().includes(quizSearchQuery.toLowerCase()))
                          .map((lesson) => {
                            const lessonAttempts = attempts.filter((a) => a.lesson_id === lesson.id);
                            return (
                              <div key={lesson.id} className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 shadow-sm hover:border-blue-300 transition-colors flex flex-col justify-between">
                                <div className="space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-xs font-bold text-slate-800">{lesson.title}</h3>
                                    <button
                                      onClick={() => setQuickEditLesson(lesson)}
                                      className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded shrink-0"
                                      title={t('app.quickEditTooltip')}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-500">{formatString(t('app.attemptsFormat'), { count: lessonAttempts.length, minutes: lesson.estimated_minutes })}</p>
                                </div>

                                <button
                                  onClick={() => handleStartQuiz(lesson.id)}
                                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  <span>{t('app.takeQuizAttempt')}</span>
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView
                  subjects={subjects}
                  lessons={lessons}
                  attempts={attempts}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  onSettingsUpdated={refreshData}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Lesson Wizard Modal */}
      {isWizardOpen && (
        <LessonWizardModal
          subjects={subjects}
          initialSubjectId={wizardSubjectId}
          onClose={() => setIsWizardOpen(false)}
          onLessonCreated={refreshData}
        />
      )}

      {/* In-App Document Reader Modal */}
      {activeReaderLessonId && activeReaderResources.length > 0 && (
        <ReaderModal
          resources={activeReaderResources}
          lesson={lessons.find((l) => l.id === activeReaderLessonId)}
          onClose={() => {
            setActiveReaderLessonId(null);
            setActiveReaderResources([]);
          }}
        />
      )}

      {/* Quick Edit Lesson Modal */}
      <QuickEditLessonModal
        lesson={quickEditLesson}
        isOpen={Boolean(quickEditLesson)}
        onClose={() => setQuickEditLesson(null)}
        onSave={handleSaveQuickEditLesson}
      />
    </div>
  );
}
export default App;

