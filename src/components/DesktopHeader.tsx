import React from 'react';
import { Sparkles, Sun, Moon } from 'lucide-react';
import { t } from '../i18n';

interface DesktopHeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  hasApiKey: boolean;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  theme,
  onToggleTheme,
  hasApiKey,
}) => {
  return (
    <header className="h-12 bg-slate-50 border-b border-slate-200 text-slate-700 flex items-center justify-between px-4 select-none drag">
      <div className="flex items-center gap-3">
        <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xs shadow-sm">
          M
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-xs font-bold tracking-tight text-slate-800 uppercase">{t('header.appTitle')}</h1>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-mono font-semibold">{t('header.version')}</span>
        </div>
        <div className="h-4 w-px bg-slate-200 mx-1" />
        <div className="flex items-center gap-1.5 text-slate-500 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
          <span className="text-[11px] font-medium text-slate-600">{t('header.localDbActive')}</span>
          <span className="font-mono text-[10px] text-slate-400 hidden sm:inline">(AppData/PersonalLMS/data.db)</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {hasApiKey ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>{t('header.aiDraftActive')}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium">
            <span>{t('header.manualQuizBuilder')}</span>
          </div>
        )}

        <button
          onClick={onToggleTheme}
          className="p-1.5 hover:bg-slate-200/80 rounded-md text-slate-600 transition-colors"
          title={t('header.switchTheme')}
          id="theme-toggle-btn"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-600" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Desktop Window Control Decorative Buttons */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <button className="w-3 h-3 rounded-full bg-slate-300 hover:bg-amber-400 transition-colors" title={t('header.minimize')} />
          <button className="w-3 h-3 rounded-full bg-slate-300 hover:bg-emerald-400 transition-colors" title={t('header.maximize')} />
          <button className="w-3 h-3 rounded-full bg-slate-300 hover:bg-rose-400 transition-colors" title={t('header.close')} />
        </div>
      </div>
    </header>
  );
};


