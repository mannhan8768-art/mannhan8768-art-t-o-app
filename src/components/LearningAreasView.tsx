import React, { useState } from 'react';
import { Layers, Plus, Edit2, Trash2, FolderCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { LearningArea, Subject } from '../types';
import { t } from '../i18n';

interface LearningAreasViewProps {
  areas: LearningArea[];
  subjects: Subject[];
  onSaveArea: (area: Partial<LearningArea>) => Promise<void>;
  onDeleteArea: (id: string) => Promise<void>;
}

export const LearningAreasView: React.FC<LearningAreasViewProps> = ({
  areas,
  subjects,
  onSaveArea,
  onDeleteArea,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Partial<LearningArea> | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenModal = (area?: LearningArea) => {
    if (area) {
      setEditingArea(area);
      setName(area.name);
      setDescription(area.description);
      setNotes(area.notes);
    } else {
      setEditingArea(null);
      setName('');
      setDescription('');
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await onSaveArea({
        id: editingArea?.id,
        name: name.trim(),
        description: description.trim(),
        notes: notes.trim(),
      });
      setIsModalOpen(false);
    } catch (err) {
      alert(t('learningAreas.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const areaSubjects = subjects.filter((s) => s.area_id === id);
    if (areaSubjects.length > 0) {
      if (!confirm(t('learningAreas.deleteConfirmWithSubjects', { count: areaSubjects.length }))) {
        return;
      }
    } else if (!confirm(t('learningAreas.deleteConfirmSimple'))) {
      return;
    }
    await onDeleteArea(id);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-800">{t('learningAreas.title')}</h1>
          </div>
          <p className="text-xs text-slate-500">
            {t('learningAreas.subtitle')}
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md flex items-center gap-2 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('learningAreas.addArea')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {areas.map((area) => {
          const areaSubjects = subjects.filter((s) => s.area_id === area.id);
          return (
            <motion.div
              key={area.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-slate-300 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{area.name}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenModal(area)}
                      className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                      title={t('learningAreas.editArea')}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(area.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                      title={t('learningAreas.deleteArea')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">
                  {area.description || t('learningAreas.noDescription')}
                </p>

                {area.notes && (
                  <div className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-200">
                    "{area.notes}"
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-medium">
                  <FolderCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('learningAreas.subjectsCount', { count: areaSubjects.length })}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">{area.id}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Modal for Add / Edit Area */}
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
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">
                {editingArea ? t('learningAreas.editAreaModalTitle') : t('learningAreas.newAreaModalTitle')}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('learningAreas.areaName')} <span className="text-rose-500">{t('common.requiredField')}</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('learningAreas.areaNamePlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t('learningAreas.description')}</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('learningAreas.descriptionPlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t('learningAreas.notes')}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('learningAreas.notesPlaceholder')}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !name.trim()}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md disabled:opacity-50 shadow-sm"
                >
                  {isSaving ? t('learningAreas.savingArea') : t('learningAreas.saveArea')}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

