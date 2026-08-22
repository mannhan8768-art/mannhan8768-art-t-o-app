import React, { useState } from 'react';
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Download,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { Subject, Lesson, QuizAttempt } from '../types';
import { computeTrendAnalysis } from '../api';
import { t } from '../i18n';

interface AnalyticsViewProps {
  subjects: Subject[];
  lessons: Lesson[];
  attempts: QuizAttempt[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  subjects,
  lessons,
  attempts,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    lessons[0]?.id || ''
  );

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0];
  const lessonAttempts = attempts
    .filter((a) => a.lesson_id === selectedLesson?.id)
    .sort((a, b) => new Date(a.finished_at).getTime() - new Date(b.finished_at).getTime());

  const trend = computeTrendAnalysis(lessonAttempts);

  // Line chart data for selected lesson attempts
  const lineChartData = lessonAttempts.map((a) => ({
    name: `${t('analytics.attemptLabel')} #${a.attempt_number}`,
    score: a.score_pct,
    date: new Date(a.finished_at).toLocaleDateString(),
  }));

  // Bar chart data for subjects overall mastery
  const subjectMasteryData = subjects.map((s) => ({
    name: s.name.length > 18 ? s.name.slice(0, 18) + '...' : s.name,
    mastery: s.overall_progress_pct,
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  const getVerdictLabel = (v: string) => {
    if (v === 'Improving') return `${t('analytics.improving')} (+${trend.scoreChangePct}%)`;
    if (v === 'Declining') return `${t('analytics.declining')} (${trend.scoreChangePct}%)`;
    if (v === 'Flat') return t('analytics.stable');
    return t('analytics.needsData');
  };

  const handleDownloadCSV = () => {
    if (!attempts || attempts.length === 0) {
      alert(t('analytics.noAttemptsToExport'));
      return;
    }

    const headers = [
      'ID',
      'Môn học (Subject)',
      'Bài học (Lesson)',
      'Lần làm (Attempt #)',
      'Điểm số % (Score %)',
      'Số câu đúng (Correct)',
      'Tổng số câu (Total)',
      'Thời gian hoàn thành (Finished At)',
    ];

    const rows = attempts.map((a) => {
      const lesson = lessons.find((l) => l.id === a.lesson_id);
      const subject = subjects.find((s) => s.id === lesson?.subject_id);
      const subjectName = subject?.name || '';
      const lessonTitle = lesson?.title || '';
      const formattedDate = new Date(a.finished_at).toLocaleString();

      return [
        `"${a.id}"`,
        `"${subjectName.replace(/"/g, '""')}"`,
        `"${lessonTitle.replace(/"/g, '""')}"`,
        a.attempt_number,
        a.score_pct,
        a.correct_count,
        a.total_questions,
        `"${formattedDate}"`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bao-cao-ket-qua-kiem-tra-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-6 max-w-7xl mx-auto space-y-6"
    >
      {/* Top Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-800">{t('analytics.title')}</h1>
          </div>
          <p className="text-xs text-slate-500">
            {t('analytics.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">{t('analytics.selectLesson')}:</span>
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="bg-white border border-slate-200 text-slate-800 text-xs font-medium rounded-md px-3 py-1.5 outline-none focus:border-blue-600 shadow-sm max-w-xs"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title} ({t('analytics.attemptsCountFormat', { count: attempts.filter((a) => a.lesson_id === l.id).length })})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleDownloadCSV}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-md flex items-center gap-1.5 transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('analytics.downloadCsv')}</span>
          </button>
        </div>
      </div>

      {/* Trend Verdict Banner for Selected Lesson */}
      {selectedLesson && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('analytics.trendVerdict')}</span>
            <div className="flex items-center gap-2 pt-1">
              {trend.verdict === 'Improving' && (
                <span className="px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs flex items-center gap-1.5">
                  <ArrowUpRight className="w-4 h-4 text-emerald-600" /> {getVerdictLabel(trend.verdict)}
                </span>
              )}
              {trend.verdict === 'Declining' && (
                <span className="px-3 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs flex items-center gap-1.5">
                  <ArrowDownRight className="w-4 h-4 text-rose-600" /> {getVerdictLabel(trend.verdict)}
                </span>
              )}
              {trend.verdict === 'Flat' && (
                <span className="px-3 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-700 font-bold text-xs flex items-center gap-1.5">
                  <Minus className="w-4 h-4 text-amber-600" /> {getVerdictLabel(trend.verdict)}
                </span>
              )}
              {trend.verdict === 'Needs More Data' && (
                <span className="px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium">
                  {getVerdictLabel(trend.verdict)}
                </span>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('analytics.attemptsRecorded')}</span>
            <div className="text-2xl font-bold text-slate-800">{trend.totalAttempts}</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('analytics.avgQuizScore')}</span>
            <div className="text-2xl font-bold text-blue-600">{trend.averageScorePct}%</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('analytics.latestScore')}</span>
            <div className="text-2xl font-bold text-emerald-600">{trend.lastAttemptScore}%</div>
          </div>
        </div>
      )}

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lesson Score Progression Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">
                {t('analytics.scoreProgressionTitle', { title: selectedLesson?.title || t('common.general') })}
              </h3>
              <p className="text-xs text-slate-500">{t('analytics.scoreProgressionSub')}</p>
            </div>
          </div>

          {lineChartData.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs bg-slate-50 rounded-lg border border-slate-200">
              {t('analytics.noAttemptsForLesson')}
            </div>
          ) : (
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#1e293b' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ fill: '#2563eb', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Subjects Mastery Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('analytics.subjectMasteryTitle')}</h3>
            <p className="text-xs text-slate-500">{t('analytics.subjectMasterySub')}</p>
          </div>

          {subjectMasteryData.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs bg-slate-50 rounded-lg border border-slate-200">
              {t('analytics.noSubjectsCreated')}
            </div>
          ) : (
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectMasteryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#1e293b' }}
                  />
                  <Bar dataKey="mastery" radius={[4, 4, 0, 0]}>
                    {subjectMasteryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

