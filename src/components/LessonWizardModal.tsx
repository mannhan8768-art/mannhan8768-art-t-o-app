import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  FileText,
  Upload,
  Sparkles,
  Trash2,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Info,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Subject,
  LessonType,
  LessonDifficulty,
} from '../types';
import { uploadResourceFile, draftQuestionsFromText } from '../api';
import { t } from '../i18n';

const DRAFT_STORAGE_KEY = 'lms_lesson_wizard_draft';

interface LessonWizardModalProps {
  subjects: Subject[];
  initialSubjectId?: string;
  onClose: () => void;
  onLessonCreated: () => void;
}

export const LessonWizardModal: React.FC<LessonWizardModalProps> = ({
  subjects,
  initialSubjectId,
  onClose,
  onLessonCreated,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1 State: Basic Info
  const [subjectId, setSubjectId] = useState<string>(initialSubjectId || subjects[0]?.id || '');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<LessonType>('reading');
  const [difficulty, setDifficulty] = useState<LessonDifficulty>('medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);
  const [notes, setNotes] = useState('');

  // Step 2 State: Resources
  const [resources, setResources] = useState<Array<{
    title: string;
    fileType: 'pdf' | 'docx' | 'txt' | 'md' | 'link';
    parsedText: string;
    externalUrl?: string;
    fileObj?: File;
  }>>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkContent, setLinkContent] = useState('');

  // Step 3 State: Questions
  const [questions, setQuestions] = useState<Array<{
    id: string;
    prompt: string;
    choice_a: string;
    choice_b: string;
    choice_c: string;
    choice_d: string;
    correct_choice: 'a' | 'b' | 'c' | 'd';
    source: 'manual' | 'ai_draft_edited';
  }>>([]);

  // Manual Question Builder Form
  const [qPrompt, setQPrompt] = useState('');
  const [choiceA, setChoiceA] = useState('');
  const [choiceB, setChoiceB] = useState('');
  const [choiceC, setChoiceC] = useState('');
  const [choiceD, setChoiceD] = useState('');
  const [correctChoice, setCorrectChoice] = useState<'a' | 'b' | 'c' | 'd'>('a');

  // AI Draft State
  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [aiQuestionCount, setAiQuestionCount] = useState(5);
  const [aiError, setAiError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          (parsed.title ||
            parsed.notes ||
            (parsed.resources && parsed.resources.length > 0) ||
            (parsed.questions && parsed.questions.length > 0))
        ) {
          if (parsed.step) setStep(parsed.step);
          if (parsed.subjectId) setSubjectId(parsed.subjectId);
          if (parsed.title) setTitle(parsed.title);
          if (parsed.type) setType(parsed.type);
          if (parsed.difficulty) setDifficulty(parsed.difficulty);
          if (parsed.estimatedMinutes) setEstimatedMinutes(parsed.estimatedMinutes);
          if (parsed.notes) setNotes(parsed.notes);
          if (parsed.resources && Array.isArray(parsed.resources)) setResources(parsed.resources);
          if (parsed.questions && Array.isArray(parsed.questions)) setQuestions(parsed.questions);
          if (parsed.linkUrl) setLinkUrl(parsed.linkUrl);
          if (parsed.linkTitle) setLinkTitle(parsed.linkTitle);
          if (parsed.linkContent) setLinkContent(parsed.linkContent);
          setHasRestoredDraft(true);
        }
      }
    } catch (err) {
      console.error('Failed to restore draft from localStorage', err);
    }
  }, []);

  // Auto-save draft on state changes
  useEffect(() => {
    if (!title && !notes && resources.length === 0 && questions.length === 0) {
      return;
    }
    const draftData = {
      step,
      subjectId,
      title,
      type,
      difficulty,
      estimatedMinutes,
      notes,
      resources: resources.map((r) => ({
        title: r.title,
        fileType: r.fileType,
        parsedText: r.parsedText,
        externalUrl: r.externalUrl,
      })),
      questions,
      linkUrl,
      linkTitle,
      linkContent,
    };
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftData));
    } catch (err) {
      console.error('Failed to auto-save wizard draft', err);
    }
  }, [step, subjectId, title, type, difficulty, estimatedMinutes, notes, resources, questions, linkUrl, linkTitle, linkContent]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {}
    setTitle('');
    setNotes('');
    setResources([]);
    setQuestions([]);
    setLinkUrl('');
    setLinkTitle('');
    setLinkContent('');
    setStep(1);
    setHasRestoredDraft(false);
  };

  // Combine all parsed texts from resources for AI drafting
  const combinedParsedText = resources.map((r) => r.parsedText).join('\n\n');

  // Handle Local File Upload for Step 2
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Temporary extraction preview
      const ext = file.name.split('.').pop()?.toLowerCase() || 'txt';
      let fType: 'pdf' | 'docx' | 'txt' | 'md' = 'txt';
      if (ext === 'pdf') fType = 'pdf';
      else if (ext === 'docx' || ext === 'doc') fType = 'docx';
      else if (ext === 'md') fType = 'md';

      // Read text client side or upload directly
      const text = await file.text().catch(() => `[File Uploaded: ${file.name}]`);

      setResources((prev) => [
        ...prev,
        {
          title: file.name,
          fileType: fType,
          parsedText: text.slice(0, 10000) || `[File Uploaded: ${file.name}]`,
          fileObj: file,
        },
      ]);
    } catch (err) {
      alert(t('wizard.readfileError'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddLinkResource = () => {
    if (!linkUrl.trim()) return;
    setResources((prev) => [
      ...prev,
      {
        title: linkTitle.trim() || linkUrl.trim(),
        fileType: 'link',
        externalUrl: linkUrl.trim(),
        parsedText: linkContent.trim() || `Reference URL: ${linkUrl.trim()}`,
      },
    ]);
    setLinkUrl('');
    setLinkTitle('');
    setLinkContent('');
  };

  const handleAddManualQuestion = () => {
    if (!qPrompt.trim() || !choiceA.trim() || !choiceB.trim() || !choiceC.trim() || !choiceD.trim()) {
      alert(t('wizard.fillAllFieldsAlert'));
      return;
    }
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-temp-${Date.now()}`,
        prompt: qPrompt.trim(),
        choice_a: choiceA.trim(),
        choice_b: choiceB.trim(),
        choice_c: choiceC.trim(),
        choice_d: choiceD.trim(),
        correct_choice: correctChoice,
        source: 'manual',
      },
    ]);
    setQPrompt('');
    setChoiceA('');
    setChoiceB('');
    setChoiceC('');
    setChoiceD('');
    setCorrectChoice('a');
  };

  const handleDraftQuestionsWithAi = async () => {
    if (!combinedParsedText || combinedParsedText.trim().length === 0) {
      setAiError(t('wizard.noResourceContentError'));
      return;
    }

    setIsAiDrafting(true);
    setAiError(null);

    try {
      const drafted = await draftQuestionsFromText(combinedParsedText, aiQuestionCount);
      const newQuestions = drafted.map((q) => ({
        id: `q-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        prompt: q.prompt,
        choice_a: q.choice_a,
        choice_b: q.choice_b,
        choice_c: q.choice_c,
        choice_d: q.choice_d,
        correct_choice: q.correct_choice,
        source: 'ai_draft_edited' as const,
      }));

      setQuestions((prev) => [...prev, ...newQuestions]);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : t('wizard.aiGenFailedFallback'));
    } finally {
      setIsAiDrafting(false);
    }
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleFinalSubmit = async () => {
    if (!title.trim() || !subjectId) {
      alert(t('wizard.titleAndSubjectAlert'));
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create Lesson
      const lessonRes = await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject_id: subjectId,
          title: title.trim(),
          type,
          difficulty,
          estimated_minutes: Number(estimatedMinutes) || 30,
          status: 'ready',
          notes: notes.trim(),
        }),
      });
      const lesson = await lessonRes.json();

      // 2. Upload / Save Resources
      for (const resItem of resources) {
        if (resItem.fileObj) {
          await uploadResourceFile(resItem.fileObj, lesson.id, resItem.title, 'Uploaded via Lesson Wizard');
        } else {
          await fetch('/api/resources', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lesson_id: lesson.id,
              title: resItem.title,
              file_type: resItem.fileType,
              external_url: resItem.externalUrl || null,
              parsed_text_cache: resItem.parsedText,
              notes: 'Added via Lesson Wizard',
            }),
          });
        }
      }

      // 3. Save Questions
      for (const q of questions) {
        await fetch('/api/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lesson_id: lesson.id,
            prompt: q.prompt,
            choice_a: q.choice_a,
            choice_b: q.choice_b,
            choice_c: q.choice_c,
            choice_d: q.choice_d,
            correct_choice: q.correct_choice,
            source: q.source,
          }),
        });
      }

      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) {}

      onLessonCreated();
      onClose();
    } catch (err) {
      alert(t('wizard.saveLessonError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl p-6 space-y-6 shadow-xl my-8 max-h-[90vh] flex flex-col justify-between overflow-hidden"
      >
        {/* Restored Draft Banner */}
        {hasRestoredDraft && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-center justify-between text-xs text-amber-800 shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-semibold">{t('wizard.draftRestored')}</span>
            </div>
            <button
              onClick={handleClearDraft}
              className="text-amber-700 hover:text-amber-900 font-bold underline cursor-pointer shrink-0 text-xs"
            >
              {t('wizard.clearDraft')}
            </button>
          </div>
        )}

        {/* Wizard Header & Step Indicator */}
        <div className="space-y-4 border-b border-slate-100 pb-4 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-800">{t('wizard.wizardTitle')}</h2>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper Tabs */}
          <div className="grid grid-cols-4 gap-2 text-xs">
            <div className={`p-2 rounded-md border text-center transition-colors font-semibold ${
              step === 1 ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' : step > 1 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              1. {t('wizard.step1Tab')}
            </div>
            <div className={`p-2 rounded-md border text-center transition-colors font-semibold ${
              step === 2 ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' : step > 2 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              2. {t('wizard.step2Tab')}
            </div>
            <div className={`p-2 rounded-md border text-center transition-colors font-semibold ${
              step === 3 ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' : step > 3 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              3. {t('wizard.step3Tab')}
            </div>
            <div className={`p-2 rounded-md border text-center transition-colors font-semibold ${
              step === 4 ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}>
              4. {t('wizard.step4Tab')}
            </div>
          </div>
        </div>

        {/* STEP 1: BASIC INFO */}
        {step === 1 && (
          <div className="space-y-4 text-xs overflow-y-auto pr-1">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 flex items-start gap-2 font-medium">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
              <span>{t('wizard.step1InfoBanner')}</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('wizard.targetSubjectLabel')} <span className="text-rose-500">*</span>
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-2 text-slate-800 outline-none font-medium"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {t('wizard.lessonTitleLabel')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('wizard.lessonTitlePlaceholder')}
                className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-2 text-slate-800 outline-none text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('wizard.lessonTypeLabel')}</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as LessonType)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none font-medium"
                >
                  <option value="reading">{t('wizard.typeReading')}</option>
                  <option value="practice">{t('wizard.typePractice')}</option>
                  <option value="video-notes">{t('wizard.typeVideoNotes')}</option>
                  <option value="mixed">{t('wizard.typeMixed')}</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('wizard.difficultyLabel')}</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as LessonDifficulty)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none font-medium"
                >
                  <option value="easy">{t('wizard.diffEasy')}</option>
                  <option value="medium">{t('wizard.diffMedium')}</option>
                  <option value="hard">{t('wizard.diffHard')}</option>
                  <option value="advanced">{t('wizard.diffAdvanced')}</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('wizard.estMinutesLabel')}</label>
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-1.5 text-slate-800 outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">{t('wizard.lessonNotesLabel')}</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('wizard.lessonNotesPlaceholder')}
                className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md px-3 py-2 text-slate-800 outline-none font-medium"
              />
            </div>
          </div>
        )}

        {/* STEP 2: RESOURCE ATTACHMENTS */}
        {step === 2 && (
          <div className="space-y-4 text-xs overflow-y-auto pr-1">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800">{t('wizard.attachResourcesTitle')}</h3>
                <p className="text-slate-500 text-[11px]">
                  {t('wizard.attachResourcesSub')}
                </p>
              </div>
              <span className="text-slate-400 italic text-[11px]">{t('wizard.optionalStep')}</span>
            </div>

            {/* File Upload Drop Zone */}
            <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50 p-5 rounded-xl text-center space-y-2 transition-colors">
              <Upload className="w-6 h-6 text-blue-600 mx-auto" />
              <div className="text-slate-800 font-semibold">{t('wizard.uploadZoneTitle')}</div>
              <p className="text-slate-500 text-[11px]">{t('wizard.uploadZoneSub')}</p>
              <label className="inline-block px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md cursor-pointer transition-colors shadow-sm">
                <span>{isUploading ? t('wizard.extractingText') : t('wizard.selectLocalFile')}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>

            {/* External Link Input */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <span className="font-bold text-slate-800">{t('wizard.addExternalLinkHeader')}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={t('wizard.linkTitlePlaceholder')}
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-800 outline-none font-medium"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-800 outline-none font-medium"
                />
              </div>
              <textarea
                rows={2}
                placeholder={t('wizard.linkNotesPlaceholder')}
                value={linkContent}
                onChange={(e) => setLinkContent(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-800 outline-none font-medium"
              />
              <button
                type="button"
                onClick={handleAddLinkResource}
                disabled={!linkUrl.trim()}
                className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded disabled:opacity-50"
              >
                + {t('wizard.addLinkBtn')}
              </button>
            </div>

            {/* Attached Resources List & Live Text Preview */}
            {resources.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800">{t('wizard.attachedResourcesHeader', { count: resources.length })}</h4>
                <div className="space-y-2">
                  {resources.map((res, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg space-y-2 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold text-slate-800">
                          <FileText className="w-4 h-4 text-amber-500" />
                          <span>{res.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 uppercase text-slate-600 font-mono">
                            {res.fileType}
                          </span>
                        </div>
                        <button
                          onClick={() => setResources((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Live Text Preview Pane */}
                      <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] font-mono text-slate-600 max-h-24 overflow-y-auto whitespace-pre-wrap">
                        {res.parsedText}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: BUILD QUIZ */}
        {step === 3 && (
          <div className="space-y-4 text-xs overflow-y-auto pr-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <h3 className="font-bold text-slate-800">{t('wizard.buildQuizTitle')}</h3>
                <p className="text-slate-500 text-[11px]">
                  {t('wizard.buildQuizSub')}
                </p>
              </div>

              {/* AI Assistant Button */}
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={aiQuestionCount}
                  onChange={(e) => setAiQuestionCount(Number(e.target.value))}
                  className="bg-white border border-slate-200 text-slate-800 font-semibold rounded px-2 py-1 text-xs"
                >
                  <option value={3}>3 {t('wizard.draftsCount')}</option>
                  <option value={5}>5 {t('wizard.draftsCount')}</option>
                  <option value={8}>8 {t('wizard.draftsCount')}</option>
                </select>

                <button
                  type="button"
                  onClick={handleDraftQuestionsWithAi}
                  disabled={isAiDrafting || !combinedParsedText}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-md flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
                  title={t('wizard.aiDraftTooltip')}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAiDrafting ? t('wizard.draftingInProgress') : t('wizard.aiDraftBtn')}</span>
                </button>
              </div>
            </div>

            {aiError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium">
                {aiError}
              </div>
            )}

            {/* Manual Question Form */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <h4 className="font-bold text-slate-800">{t('wizard.addManualQHeader')}</h4>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">{t('wizard.qPromptLabel')}</label>
                <input
                  type="text"
                  value={qPrompt}
                  onChange={(e) => setQPrompt(e.target.value)}
                  placeholder={t('wizard.qPromptPlaceholder')}
                  className="w-full bg-white border border-slate-200 rounded px-3 py-1.5 text-slate-800 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">{t('wizard.optionA')}</label>
                  <input
                    type="text"
                    value={choiceA}
                    onChange={(e) => setChoiceA(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-slate-800 outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">{t('wizard.optionB')}</label>
                  <input
                    type="text"
                    value={choiceB}
                    onChange={(e) => setChoiceB(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-slate-800 outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">{t('wizard.optionC')}</label>
                  <input
                    type="text"
                    value={choiceC}
                    onChange={(e) => setChoiceC(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-slate-800 outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-0.5">{t('wizard.optionD')}</label>
                  <input
                    type="text"
                    value={choiceD}
                    onChange={(e) => setChoiceD(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-slate-800 outline-none font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <label className="text-slate-700 font-bold">{t('wizard.correctChoiceLabel')}:</label>
                  <select
                    value={correctChoice}
                    onChange={(e) => setCorrectChoice(e.target.value as any)}
                    className="bg-white border border-slate-200 text-slate-800 rounded px-2 py-1 font-mono font-bold"
                  >
                    <option value="a">A</option>
                    <option value="b">B</option>
                    <option value="c">C</option>
                    <option value="d">D</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddManualQuestion}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shadow-sm"
                >
                  + {t('wizard.addQuestionBtn')}
                </button>
              </div>
            </div>

            {/* Questions Table */}
            {questions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-slate-800 font-bold">
                  <span>{t('wizard.qListHeader', { count: questions.length })}</span>
                  <span className="text-[11px] text-slate-500 font-normal">{t('wizard.qListSub')}</span>
                </div>

                <div className="space-y-2">
                  {questions.map((q, idx) => (
                    <div key={q.id} className="p-3 bg-white border border-slate-200 rounded-lg space-y-1.5 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-slate-800">
                          {idx + 1}. {q.prompt}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {q.source === 'ai_draft_edited' && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">
                              {t('wizard.aiDraftedBadge')}
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600 font-mono">
                        <div className={q.correct_choice === 'a' ? 'text-emerald-700 font-bold' : ''}>A: {q.choice_a}</div>
                        <div className={q.correct_choice === 'b' ? 'text-emerald-700 font-bold' : ''}>B: {q.choice_b}</div>
                        <div className={q.correct_choice === 'c' ? 'text-emerald-700 font-bold' : ''}>C: {q.choice_c}</div>
                        <div className={q.correct_choice === 'd' ? 'text-emerald-700 font-bold' : ''}>D: {q.choice_d}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: REVIEW & SAVE */}
        {step === 4 && (
          <div className="space-y-4 text-xs overflow-y-auto pr-1">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                {t('wizard.summaryOverviewHeader')}
              </h3>

              <div className="grid grid-cols-2 gap-3 text-slate-700 border-t border-slate-200 pt-3">
                <div>
                  <span className="text-slate-500 font-medium">{t('wizard.summarySubject')}:</span>
                  <div className="font-bold">{subjects.find((s) => s.id === subjectId)?.name}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">{t('wizard.summaryTitle')}:</span>
                  <div className="font-bold text-blue-700">{title}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">{t('wizard.summaryFormatDiff')}:</span>
                  <div className="capitalize font-semibold">{type} • {difficulty}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">{t('wizard.summaryEstDuration')}:</span>
                  <div className="font-semibold">{t('wizard.minutesFormat', { minutes: estimatedMinutes })}</div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <div className="flex items-center justify-between text-slate-800 font-bold">
                  <span>{t('wizard.summaryResourcesHeader', { count: resources.length })}</span>
                </div>
                {resources.length === 0 ? (
                  <div className="text-slate-500 italic text-[11px]">{t('wizard.noResourcesAttached')}</div>
                ) : (
                  <div className="space-y-1">
                    {resources.map((r, i) => (
                      <div key={i} className="text-slate-700 text-[11px] font-medium flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-amber-500" />
                        <span>{r.title} ({r.fileType})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <div className="flex items-center justify-between text-slate-800 font-bold">
                  <span>{t('wizard.summaryQuestionsHeader', { count: questions.length })}</span>
                </div>
                {questions.length === 0 ? (
                  <div className="text-amber-700 italic text-[11px]">
                    {t('wizard.noQuestionsWarning')}
                  </div>
                ) : (
                  <div className="text-slate-600 text-[11px]">
                    {t('wizard.questionsReadyCount', { count: questions.length })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setStep((prev) => (prev > 1 ? (prev - 1) as any : 1))}
            disabled={step === 1}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md flex items-center gap-1 disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('wizard.backStepBtn')}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && (!title.trim() || !subjectId)) {
                  alert(t('wizard.enterTitleSubjectAlert'));
                  return;
                }
                setStep((prev) => (prev < 4 ? (prev + 1) as any : 4));
              }}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md flex items-center gap-1 shadow-sm"
            >
              <span>{t('wizard.nextStepBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-md flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isSubmitting ? t('wizard.savingLessonProgress') : t('wizard.saveAndPublishBtn')}</span>
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

