import React from 'react';
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  FileText,
  HelpCircle,
  TrendingUp,
  Settings,
  PlusCircle,
} from 'lucide-react';
import { t } from '../i18n';

export type NavTab = 'dashboard' | 'areas' | 'subjects' | 'reader' | 'quizzes' | 'analytics' | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenLessonWizard: () => void;
  unreadCount?: number;
}

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenLessonWizard,
}) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: t('sidebar.dashboard'), icon: LayoutDashboard },
    { id: 'areas', label: t('sidebar.learningAreas'), icon: Layers },
    { id: 'subjects', label: t('sidebar.subjectsAndLessons'), icon: BookOpen },
    { id: 'reader', label: t('sidebar.inAppReader'), icon: FileText, badge: t('sidebar.readerBadge') },
    { id: 'quizzes', label: t('sidebar.quizzesAndRetakes'), icon: HelpCircle },
    { id: 'analytics', label: t('sidebar.trendAnalytics'), icon: TrendingUp },
    { id: 'settings', label: t('sidebar.settingsAndPackage'), icon: Settings },
  ];

  return (
    <aside className="w-56 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 select-none border-r border-slate-800">
      <div>
        {/* Quick Action Button */}
        <div className="p-3 border-b border-slate-800">
          <button
            onClick={onOpenLessonWizard}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md shadow-sm transition-all"
            id="new-lesson-wizard-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('sidebar.newLessonWizard')}</span>
          </button>
        </div>

        {/* Section Header */}
        <div className="text-[10px] uppercase font-bold text-slate-500 px-4 pt-3 pb-1 tracking-widest">
          {t('sidebar.navigation')}
        </div>

        {/* Navigation Items */}
        <nav className="px-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                id={`nav-tab-${item.id}`}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 font-medium'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 uppercase">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/50">
        <button
          onClick={() => onSelectTab('settings')}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded text-slate-300 border border-slate-700 transition-colors"
        >
          {t('sidebar.settingsAndBackup')}
        </button>
      </div>
    </aside>
  );
};

