import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Calendar,
  Edit2,
  Trash2,
  Play,
  FileText,
  Clock,
  Pencil,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Subject, Lesson, LearningArea, SourceType, Priority, SubjectStatus } from '../types';
import { t } from '../i18n';

interface SubjectsViewProps {
  subjects: Subject[];
  lessons: Lesson[];
  areas: LearningArea[];
  onSaveSubject: (subject: Partial<Subject>) => Promise<void>;
  onDeleteSubject: (id: string) => Promise<void>;
  onOpenLessonWizard: (subjectId?: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onStartQuiz: (lessonId: string) => void;
  onOpenReaderForLesson: (lessonId: string) => void;
  onQuickEditLesson?: (lesson: Lesson) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  lessons,
  areas,
  onSaveSubject,
  onDeleteSubject,
  onOpenLessonWizard,
  onSelectLesson,
  onStartQuiz,
  onOpenReaderForLesson,
  onQuickEditLesson,
}) => {
  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Partial<Subject> | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [areaId, setAreaId] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('self-study');
  const [sourceOrSchool, setSourceOrSchool] = useState('');
  const [instructor, setInstructor] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<SubjectStatus>('in progress');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const filteredSubjects = selectedAreaFilter === 'all'
    ? subjects
    : subjects.filter((s) => s.area_id === selectedAreaFilter);

  const handleOpenModal = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setName(subject.name);
      setAreaId(subject.area_id);
      setSourceType(subject.source_type);
      setSourceOrSchool(subject.source_or_school || '');
      setInstructor(subject.instructor || '');
      setDescription(subject.description || '');
      setPriority(subject.priority);
      setStatus(subject.status);
      setStartDate(subject.start_date);
      setNotes(subject.notes || '');
    } else {
      setEditingSubject(null);
      setName('');
      setAreaId(areas[0]?.id || '');
      setSourceType('self-study');
      setSourceOrSchool('');
      setInstructor('');
      setDescription('');
      setPriority('medium');
      setStatus('in progress');
      setStartDate(new Date().toISOString().split('T')[0]);
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate) {
      alert(t('subjects.validationError'));
      return;
    }
    setIsSaving(true);
    try {
      await onSaveSubject({
        id: editingSubject?.id,
        name: name.trim(),
        area_id: areaId || areas[0]?.id || 'AREA-001',
        source_type: sourceType,
        source_or_school: sourceOrSchool.trim(),
        instructor: instructor.trim(),
        description: description.trim(),
        priority,
        status,
        start_date: startDate,
        notes: notes.trim(),
      });
      setIsModalOpen(false);
    } catch (err) {
      alert(t('subjects.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const subjLessons = lessons.filter((l) => l.subject_id === id);
    if (!confirm(t('subjects.deleteConfirm', { count: subjLessons.length }))) {
      return;
    }
    await onDeleteSubject(id);
  };

  const getPriorityText = (p: Priority) => {
    if (p === 'high') return t('common.highPriority');
    if (p === 'medium') return t('common.mediumPriority');
    return t('common.lowPriority');
  };

  const getStatusText = (s: SubjectStatus) => {
    if (s === 'not started') return t('common.notStarted');
    if (s === 'in progress') return t('common.inProgress');
    if (s === 'paused') return t('common.paused');
    return t('common.completed');
  };

  const getLessonStatusText = (s: string) => {
    if (s === 'ready') return t('common.ready');
    if (s === 'completed') return t('common.completed');
    if (s === 'in progress') return t('common.inProgress');
    return t('common.draft');
  };

  const getLessonTypeText = (type: string) => {
    if (type === 'reading') return t('wizard.typeReading');
    if (type === 'practice') return t('wizard.typePractice');
    if (type === 'video-notes') return t('wizard.typeVideoNotes');
    return t('wizard.typeMixed');
  };

  const getDifficultyText = (d: string) => {
    if (d === 'easy') return t('common.easy');
    if (d === 'medium') return t('common.medium');
    if (d === 'hard') return t('common.hard');
    return t('common.advanced');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-800">{t('subjects.title')}</h1>
          </div>
          <p className="text-xs text-slate-500">
            {t('subjects.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            value={selectedAreaFilter}
            onChange={(e) => setSelectedAreaFilter(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-xs rounded-md px-3 py-2 outline-none focus:border-blue-600 font-medium shadow-sm"
          >
            <option value="all">{t('subjects.allLearningAreas')}</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md flex items-center gap-2 transition-colors shadow-sm"
            id="create-subject-btn"
          >
            <Plus className="w-4 h-4" />
            <span>{t('subjects.newSubject')}</span>
          </button>
        </div>
      </div>

      {/* Subjects Accordion / List */}
      <div className="space-y-6">
        {filteredSubjects.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs bg-white rounded-xl border border-slate-200 shadow-sm">
            {t('subjects.noSubjectsFound')}
          </div>
        ) : (
          filteredSubjects.map((subject) => {
            const area = areas.find((a) => a.id === subject.area_id);
            const subjectLessons = lessons.filter((l) => l.subject_id === subject.id);

            return (
              <div
                key={subject.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm space-y-0"
              >
                {/* Subject Header */}
                <div className="p-4 bg-white border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-slate-800">{subject.name}</h2>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                        {area?.name || t('common.general')}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        subject.priority === 'high'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : subject.priority === 'medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {getPriorityText(subject.priority)}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {getStatusText(subject.status)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap pt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>{t('subjects.startDate')}: <strong className="text-slate-700">{subject.start_date}</strong></span>
                      </span>
                      {subject.source_or_school && (
                        <span>{t('dashboard.source')}: <strong className="text-slate-700">{subject.source_or_school}</strong></span>
                      )}
                      {subject.instructor && (
                        <span>{t('subjects.instructorAuthor')}: <strong className="text-slate-700">{subject.instructor}</strong></span>
                      )}
                    </div>

                    {subject.description && (
                      <p className="text-xs text-slate-600 pt-1 line-clamp-2">{subject.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-slate-500 font-medium">{t('subjects.subjectMastery')}</div>
                      <div className="text-base font-bold text-blue-600">{subject.overall_progress_pct}%</div>
                    </div>

                    <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
                      <button
                        onClick={() => onOpenLessonWizard(subject.id)}
                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs rounded-md font-semibold flex items-center gap-1 transition-colors"
                        title={t('subjects.addLesson')}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('subjects.addLesson')}</span>
                      </button>
                      <button
                        onClick={() => handleOpenModal(subject)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
                        title={t('subjects.editSubject')}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(subject.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-md"
                        title={t('subjects.deleteSubject')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Lessons Table / Cards */}
                <div className="p-4 bg-slate-50/50">
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-tight mb-3 flex items-center justify-between">
                    <span>{t('subjects.lessonsForSubject', { name: subject.name, count: subjectLessons.length })}</span>
                    <span className="text-[11px] text-slate-500 font-normal normal-case">{t('subjects.stepByStepCreated')}</span>
                  </div>

                  {subjectLessons.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs bg-white rounded-lg border border-dashed border-slate-200">
                      {t('subjects.noLessonsInSubject')}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {subjectLessons.map((lesson) => (
                        <motion.div
                          key={lesson.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.18 }}
                          className="p-3.5 bg-white border border-slate-200 hover:border-blue-300 rounded-lg flex flex-col justify-between space-y-3 transition-colors shadow-sm"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h4
                                onClick={() => onSelectLesson(lesson.id)}
                                className="text-xs font-bold text-slate-800 hover:text-blue-600 cursor-pointer transition-colors"
                              >
                                {lesson.title}
                              </h4>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0 uppercase ${
                                lesson.status === 'ready' || lesson.status === 'completed'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                                {getLessonStatusText(lesson.status)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                              <span className="capitalize">{getLessonTypeText(lesson.type)}</span>
                              <span>•</span>
                              <span className="capitalize">{getDifficultyText(lesson.difficulty)}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{lesson.estimated_minutes} {t('common.minutes')}</span>
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <div className="text-slate-500">
                              {t('subjects.masteryLabel')} <strong className="text-blue-600 font-bold">{lesson.mastery_pct}%</strong>
                            </div>

                            <div className="flex items-center gap-1">
                              {onQuickEditLesson && (
                                <button
                                  onClick={() => onQuickEditLesson(lesson)}
                                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded"
                                  title={t('subjects.quickEditToolTip')}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => onOpenReaderForLesson(lesson.id)}
                                className="p-1 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded"
                                title={t('subjects.openReaderToolTip')}
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onStartQuiz(lesson.id)}
                                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors shadow-sm"
                                title={t('subjects.takeQuizToolTip')}
                              >
                                <Play className="w-3 h-3" />
                                <span>{t('subjects.quizBtn')}</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for Add / Edit Subject */}
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">
                {editingSubject ? t('subjects.editSubjectModalTitle') : t('subjects.newSubjectModalTitle')}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {t('subjects.subjectName')} <span className="text-rose-500">{t('common.requiredField')}</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('subjects.subjectNamePlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.learningArea')}</label>
                  <select
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  >
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {t('subjects.startDate')} <span className="text-rose-500">{t('subjects.replacesDeadline')}</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.sourceType')}</label>
                  <select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as SourceType)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  >
                    <option value="self-study">{t('subjects.selfStudyOption')}</option>
                    <option value="course">{t('subjects.courseOption')}</option>
                    <option value="mentor">{t('subjects.mentorOption')}</option>
                    <option value="other">{t('subjects.otherOption')}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.sourceProviderName')}</label>
                  <input
                    type="text"
                    value={sourceOrSchool}
                    onChange={(e) => setSourceOrSchool(e.target.value)}
                    placeholder={t('subjects.sourceProviderPlaceholder')}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.instructorAuthor')}</label>
                  <input
                    type="text"
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                    placeholder={t('subjects.instructorPlaceholder')}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.priority')}</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  >
                    <option value="low">{t('common.lowPriority')}</option>
                    <option value="medium">{t('common.mediumPriority')}</option>
                    <option value="high">{t('common.highPriority')}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('subjects.status')}</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SubjectStatus)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                  >
                    <option value="not started">{t('common.notStarted')}</option>
                    <option value="in progress">{t('common.inProgress')}</option>
                    <option value="paused">{t('common.paused')}</option>
                    <option value="completed">{t('common.completed')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('subjects.description')}</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('subjects.descriptionPlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('subjects.notes')}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('subjects.notesPlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md disabled:opacity-50 shadow-sm"
                >
                  {isSaving ? t('subjects.savingSubject') : t('subjects.saveSubject')}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

