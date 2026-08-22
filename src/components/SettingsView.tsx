import React, { useState } from 'react';
import {
  Settings,
  Database,
  Download,
  Upload,
  Sparkles,
  Monitor,
  Copy,
  Check,
  Archive,
} from 'lucide-react';
import { AppSettings } from '../types';
import { saveSettings, downloadDataBackup, downloadAllDataZip, importDataBackup } from '../api';
import { t } from '../i18n';

interface SettingsViewProps {
  settings: AppSettings;
  onSettingsUpdated: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSettingsUpdated,
}) => {
  const [customKey, setCustomKey] = useState(settings.custom_api_key || '');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      await downloadAllDataZip();
    } catch (err) {
      alert(t('settings.zipExportError'));
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingKey(true);
    try {
      await saveSettings({ custom_api_key: customKey.trim() });
      onSettingsUpdated();
      alert(t('settings.keySavedSuccess'));
    } catch (err) {
      alert(t('settings.keySavedError'));
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!confirm(t('settings.importConfirm'))) {
        return;
      }
      await importDataBackup(parsed);
      onSettingsUpdated();
      alert(t('settings.importSuccess'));
    } catch (err) {
      alert(t('settings.importInvalidFormat'));
    }
  };

  const electronMainScript = `// electron-main.js - Native Windows Desktop Shell
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1366,
    height: 850,
    title: 'Personal LMS Desktop',
    icon: path.join(__dirname, 'public/favicon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  
  win.loadURL('http://localhost:3000');
}

app.whenReady().then(createWindow);
`;

  const copyScript = () => {
    navigator.clipboard.writeText(electronMainScript);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-3">
        <Settings className="w-6 h-6 text-blue-600" />
        <div>
          <h1 className="text-lg font-bold text-slate-800">{t('settings.title')}</h1>
          <p className="text-xs text-slate-500">
            {t('settings.subtitle')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gemini API Key Configuration (Optional) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('settings.aiKeyTitle')}</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {t('settings.aiKeyDesc')}
          </p>

          <form onSubmit={handleSaveKey} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">{t('settings.customApiKeyLabel')}</label>
              <input
                type="password"
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-white border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-md px-3 py-2 text-slate-800 outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingKey}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-md transition-colors shadow-sm disabled:opacity-50"
            >
              {isSavingKey ? t('common.saving') : t('settings.saveApiKey')}
            </button>
          </form>
        </div>

        {/* Local Backup & Data Portability */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Database className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('settings.portabilityTitle')}</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {t('settings.portabilityDesc')}{' '}
            <code className="text-emerald-700 font-mono font-semibold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200">%APPDATA%/PersonalLMS/data.db</code>.
          </p>

          <div className="space-y-2 pt-2 text-xs">
            <button
              onClick={downloadDataBackup}
              className="w-full py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-md border border-slate-200 flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>{t('settings.exportJsonBackup')}</span>
            </button>

            <label className="w-full py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-md border border-slate-200 flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>{t('settings.importDataBackupFile')}</span>
              <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Archive className="w-5 h-5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('settings.dataManagementTitle')}</h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-slate-800">{t('settings.completeArchiveExport')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {t('settings.completeArchiveDesc')}
            </p>
          </div>

          <button
            onClick={handleExportZip}
            disabled={isExportingZip}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm shrink-0 disabled:opacity-50"
            id="export-all-data-btn"
          >
            <Archive className="w-4 h-4" />
            <span>{isExportingZip ? t('settings.packagingZip') : t('settings.exportAllData')}</span>
          </button>
        </div>
      </div>

      {/* Windows Native Packager Instructions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{t('settings.electronShellTitle')}</h2>
          </div>
          <button
            onClick={copyScript}
            className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md flex items-center gap-1 border border-slate-200"
          >
            {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedScript ? t('common.copied') : t('settings.copyElectronScript')}</span>
          </button>
        </div>

        <p className="text-xs text-slate-600">
          {t('settings.electronInstructions')}{' '}
          <code className="text-slate-800 font-mono font-semibold bg-slate-100 px-1 py-0.5 rounded border border-slate-200">.exe</code>,{' '}
          {t('settings.electronInstructionsPart2')}{' '}
          <code className="text-blue-700 font-mono font-semibold">npm run build</code>{' '}
          {t('settings.electronInstructionsPart3')}
        </p>

        <pre className="bg-slate-900 p-4 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
          {electronMainScript}
        </pre>
      </div>
    </div>
  );
};

