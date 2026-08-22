import React, { useState } from 'react';
import {
  FileText,
  X,
  Search,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Resource, Lesson } from '../types';
import { t } from '../i18n';

interface ReaderModalProps {
  resources: Resource[];
  selectedResourceId?: string;
  lesson?: Lesson;
  onClose: () => void;
}

export const ReaderModal: React.FC<ReaderModalProps> = ({
  resources,
  selectedResourceId,
  lesson,
  onClose,
}) => {
  const [activeResId, setActiveResId] = useState<string>(
    selectedResourceId || resources[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSize, setFontSize] = useState<number>(14); // in px
  const [copied, setCopied] = useState(false);

  const activeResource = resources.find((r) => r.id === activeResId) || resources[0];

  const handleCopy = () => {
    if (!activeResource?.parsed_text_cache) return;
    navigator.clipboard.writeText(activeResource.parsed_text_cache);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const textContent = activeResource?.parsed_text_cache || t('reader.noTextExtracted');
  const wordCount = textContent.trim().split(/\s+/).filter(Boolean).length;
  const lineCount = textContent.split('\n').length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl h-[85vh] flex flex-col shadow-xl overflow-hidden"
      >
        {/* Top Header Bar */}
        <div className="bg-white px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 select-none">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-800">
                  {activeResource?.title || t('reader.readerTitle')}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                  {t('reader.openDocumentMode')}
                </span>
              </div>
              {lesson && <div className="text-xs text-slate-500 font-medium">{t('reader.lessonLabel')}: {lesson.title}</div>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder={t('reader.searchTextPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-50 border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none w-40 sm:w-56"
              />
            </div>

            {/* Font Zoom Controls */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 p-1 rounded-md">
              <button
                onClick={() => setFontSize((prev) => Math.max(10, prev - 2))}
                className="p-1 text-slate-500 hover:text-slate-800"
                title={t('reader.decreaseFontSize')}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-slate-600 font-mono px-1 font-semibold">{fontSize}px</span>
              <button
                onClick={() => setFontSize((prev) => Math.min(24, prev + 2))}
                className="p-1 text-slate-500 hover:text-slate-800"
                title={t('reader.increaseFontSize')}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Copy Button */}
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md flex items-center gap-1 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t('common.copied') : t('common.copy')}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Resource Selector Sidebar (if multiple) */}
          {resources.length > 1 && (
            <div className="w-60 bg-slate-50 border-r border-slate-200 p-3 space-y-2 shrink-0 overflow-y-auto">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('reader.attachedDocs')}</div>
              {resources.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActiveResId(r.id)}
                  className={`w-full text-left p-2.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-2 ${
                    activeResId === r.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0 text-blue-600" />
                  <span className="truncate">{r.title}</span>
                </button>
              ))}
            </div>
          )}

          {/* Reader Canvas */}
          <div className="flex-1 p-6 bg-slate-50 overflow-y-auto font-sans leading-relaxed text-slate-800 select-text">
            {!activeResource ? (
              <div className="text-center py-20 text-slate-400 text-xs">{t('reader.noDocSelected')}</div>
            ) : (
              <div
                style={{ fontSize: `${fontSize}px` }}
                className="max-w-3xl mx-auto bg-white border border-slate-200 p-8 rounded-xl shadow-sm whitespace-pre-wrap font-mono leading-relaxed text-slate-800"
              >
                {textContent}
              </div>
            )}
          </div>
        </div>

        {/* Reader Status Bar */}
        <div className="bg-slate-50 px-5 py-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 shrink-0 font-mono font-medium">
          <div>
            {t('reader.formatLabel')}: <span className="text-slate-700 font-bold uppercase">{activeResource?.file_type || 'TXT'}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{t('reader.wordsLabel')}: <strong className="text-slate-800">{wordCount}</strong></span>
            <span>{t('reader.linesLabel')}: <strong className="text-slate-800">{lineCount}</strong></span>
            <span>{t('reader.localFileCache')}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

