import React, { useState } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { Lesson, Question, QuizAttempt } from '../types';
import { submitQuizAttempt } from '../api';
import { t } from '../i18n';

interface QuizViewProps {
  lesson: Lesson;
  questions: Question[];
  attempts: QuizAttempt[];
  onQuizCompleted: () => void;
  onBack: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  lesson,
  questions,
  attempts,
  onQuizCompleted,
  onBack,
}) => {
  const [userAnswers, setUserAnswers] = useState<Record<string, 'a' | 'b' | 'c' | 'd'>>({});
  const [startedAt] = useState<string>(new Date().toISOString());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  if (questions.length === 0) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-4 bg-white border border-slate-200 rounded-xl my-12 shadow-sm">
        <HelpCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-800">{t('quizzes.noQuestionsTitle')}</h2>
        <p className="text-xs text-slate-500">
          {t('quizzes.noQuestionsBody', { title: lesson.title })}
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-md font-semibold"
        >
          {t('quizzes.returnToSubjects')}
        </button>
      </div>
    );
  }

  const handleSelectChoice = (questionId: string, choice: 'a' | 'b' | 'c' | 'd') => {
    if (submittedAttempt) return; // locked after submission
    setUserAnswers((prev) => ({ ...prev, [questionId]: choice }));
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(userAnswers).length;
    if (answeredCount < questions.length) {
      if (!confirm(t('quizzes.submitConfirmUnanswered', { answered: answeredCount, total: questions.length }))) {
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await submitQuizAttempt(lesson.id, userAnswers, startedAt);
      setSubmittedAttempt(res.attempt);
      onQuizCompleted();
    } catch (err) {
      alert(t('quizzes.submitError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetake = () => {
    setUserAnswers({});
    setSubmittedAttempt(null);
    setCurrentQuestionIndex(0);
  };

  const currentQ = questions[currentQuestionIndex];
  const totalQ = questions.length;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              {t('quizzes.autoGradedBadge')}
            </span>
            <span className="text-xs text-slate-400 font-mono">{t('quizzes.lessonCode', { id: lesson.id })}</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">{lesson.title}</h1>
        </div>

        <button
          onClick={onBack}
          className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md border border-slate-200"
        >
          {t('quizzes.backToLessons')}
        </button>
      </div>

      {/* RESULT CARD IF SUBMITTED */}
      {submittedAttempt ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-sm">
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <Award className={`w-12 h-12 mx-auto ${
              submittedAttempt.score_pct >= 80 ? 'text-emerald-600' : 'text-amber-500'
            }`} />
            <h2 className="text-xl font-bold text-slate-800">
              {t('quizzes.resultAttemptTitle', { number: submittedAttempt.attempt_number })}
            </h2>
            <div className="text-3xl font-extrabold text-blue-600">
              {t('quizzes.scoreDisplay', { score: submittedAttempt.score_pct })}
            </div>
            <p className="text-xs text-slate-500">
              {t('quizzes.resultBody', { score: submittedAttempt.score, maxScore: submittedAttempt.max_score })}
            </p>
          </div>

          {/* Answer Breakdown */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('quizzes.reviewHeader')}</h3>
            <div className="space-y-3">
              {questions.map((q, idx) => {
                const userChoice = userAnswers[q.id];
                const isCorrect = userChoice?.toLowerCase() === q.correct_choice.toLowerCase();

                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-lg border space-y-2 text-xs ${
                      isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-slate-800">
                        {idx + 1}. {q.prompt}
                      </div>
                      <div className="flex items-center gap-1 shrink-0 font-bold">
                        {isCorrect ? (
                          <span className="text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {t('quizzes.correctLabel')}
                          </span>
                        ) : (
                          <span className="text-rose-700 flex items-center gap-1">
                            <XCircle className="w-4 h-4 text-rose-600" /> {t('quizzes.incorrectLabel')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1">
                      <div className={`p-2 rounded border ${
                        q.correct_choice === 'a' ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold' : userChoice === 'a' ? 'bg-rose-100 text-rose-900 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        A: {q.choice_a}
                      </div>
                      <div className={`p-2 rounded border ${
                        q.correct_choice === 'b' ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold' : userChoice === 'b' ? 'bg-rose-100 text-rose-900 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        B: {q.choice_b}
                      </div>
                      <div className={`p-2 rounded border ${
                        q.correct_choice === 'c' ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold' : userChoice === 'c' ? 'bg-rose-100 text-rose-900 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        C: {q.choice_c}
                      </div>
                      <div className={`p-2 rounded border ${
                        q.correct_choice === 'd' ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold' : userChoice === 'd' ? 'bg-rose-100 text-rose-900 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        D: {q.choice_d}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Retake Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={onBack}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-md font-semibold"
            >
              {t('quizzes.finishAndReturn')}
            </button>
            <button
              onClick={handleRetake}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md flex items-center gap-2 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('quizzes.retakeQuizBtn', { number: submittedAttempt.attempt_number + 1 })}</span>
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE TEST TAKER UI */
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-sm">
          {/* Progress Tracker Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>{t('quizzes.questionTracker', { current: currentQuestionIndex + 1, total: totalQ })}</span>
              <span>{t('quizzes.answeredTracker', { answered: Object.keys(userAnswers).length, total: totalQ })}</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all"
                style={{ width: `${((currentQuestionIndex + 1) / totalQ) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Question */}
          <div className="space-y-4 py-2">
            <div className="text-sm font-bold text-slate-800 leading-relaxed">
              {currentQuestionIndex + 1}. {currentQ.prompt}
            </div>

            <div className="space-y-2.5">
              {(['a', 'b', 'c', 'd'] as const).map((choiceKey) => {
                const choiceText = currentQ[`choice_${choiceKey}` as keyof Question] as string;
                const isSelected = userAnswers[currentQ.id] === choiceKey;

                return (
                  <button
                    key={choiceKey}
                    onClick={() => handleSelectChoice(currentQ.id, choiceKey)}
                    className={`w-full text-left p-3.5 rounded-lg border text-xs font-semibold transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-600 text-blue-900 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center uppercase font-mono font-bold text-xs shrink-0 ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {choiceKey}
                    </span>
                    <span>{choiceText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Navigation & Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md flex items-center gap-1 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('quizzes.prevQuestion')}</span>
            </button>

            {currentQuestionIndex < totalQ - 1 ? (
              <button
                onClick={() => setCurrentQuestionIndex((prev) => Math.min(totalQ - 1, prev + 1))}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md flex items-center gap-1 shadow-sm"
              >
                <span>{t('quizzes.nextQuestion')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-md flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? t('quizzes.gradingInProgress') : t('quizzes.submitAndGradeBtn')}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

