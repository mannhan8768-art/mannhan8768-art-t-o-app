import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, X, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { Lesson, LessonStatus } from '../types';
import { t } from '../i18n';

interface QuickEditLessonModalProps {
  lesson: Lesson | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLesson: { id: string; estimated_minutes: number; status: LessonStatus }) => Promise<void>;
}

export const QuickEditLessonModal: React.FC<QuickEditLessonModalProps> = ({
  lesson,
  isOpen,
  onClose,
  onSave,
}) => {
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);
  const [status, setStatus] = useState<LessonStatus>('draft');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (lesson) {
      setEstimatedMinutes(lesson.estimated_minutes || 30);
      setStatus(lesson.status || 'draft');
    }
  }, [lesson]);

  if (!isOpen || !lesson) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        id: lesson.id,
        estimated_minutes: Number(estimatedMinutes),
        status,
      });
      onClose();
    } catch (err) {
      alert(t('quickEdit.failedUpdate'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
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
        className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-5 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">
              {t('quickEdit.title')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
          <div className="text-slate-500 font-medium">{t('quickEdit.lessonTitleLabel')}</div>
          <div className="font-bold text-slate-800 text-sm mt-0.5">{lesson.title}</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>{t('quickEdit.estDurationLabel')}</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-2 text-slate-800 outline-none font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('quickEdit.statusLabel')}</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LessonStatus)}
              className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-2 text-slate-800 outline-none font-medium"
            >
              <option value="draft">{t('status.draft')}</option>
              <option value="in progress">{t('status.inProgress')}</option>
              <option value="ready">{t('status.ready')}</option>
              <option value="completed">{t('status.completed')}</option>
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md disabled:opacity-50 shadow-sm"
            >
              {isSaving ? t('common.saving') : t('common.saveChanges')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

