import React, { useRef } from 'react';
import {
  ArrowLeft,
  Download,
  FileCode2,
  History,
  LayoutGrid,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CardDensity, Category, GridColumns, Settings, ThemeMode } from '../types';

interface SettingsPageProps {
  settings: Settings;
  categories: Category[];
  bookmarkCount: number;
  archivedCount: number;
  backupTimestamp?: number | null;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onContentScroll: (scrollTop: number) => void;
  onBack: () => void;
  onUpdateSettings: (partial: Partial<Settings>) => void;
  onExportJson: () => void;
  onExportHtml: () => void;
  onImportJson: (jsonText: string) => Promise<boolean>;
  onCreateBackup: () => void;
  onRestoreBackup: () => void;
  onRequestClearAll: () => void;
  onRequestResetDefaults: () => void;
}

export function SettingsPage({
  settings,
  categories,
  bookmarkCount,
  archivedCount,
  backupTimestamp,
  scrollContainerRef,
  onContentScroll,
  onBack,
  onUpdateSettings,
  onExportJson,
  onExportHtml,
  onImportJson,
  onCreateBackup,
  onRestoreBackup,
  onRequestClearAll,
  onRequestResetDefaults,
}: SettingsPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await onImportJson(text);
    e.target.value = '';
  };

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'Light Mode', icon: <Sun className="w-4 h-4" /> },
    { id: 'dark', label: 'Dark Mode', icon: <Moon className="w-4 h-4" /> },
    { id: 'system', label: 'System Default', icon: <Monitor className="w-4 h-4" /> },
  ];

  const densities: { id: CardDensity; label: string }[] = [
    { id: 'compact', label: 'Compact' },
    { id: 'comfortable', label: 'Comfortable' },
    { id: 'spacious', label: 'Spacious' },
  ];

  const columnOptions: { value: GridColumns; label: string }[] = [
    { value: 'auto', label: 'Auto' },
    { value: 3, label: '3 Cols' },
    { value: 4, label: '4 Cols' },
    { value: 5, label: '5 Cols' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0 pr-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#087F68] dark:text-[#34D399] hover:text-[#075B4D] mb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] rounded-lg px-1 py-0.5 -ml-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="mb-6">
          <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#17212B] dark:text-[#F0F6F5]">
            Settings
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B] dark:text-[#92A8A3]">
            Customize your appearance, dashboard layout, bookmark behavior, and local backups.
          </p>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={(e) => onContentScroll(e.currentTarget.scrollTop)}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-2 pb-12"
      >
        <div className="space-y-5 max-w-4xl">
        {/* Appearance */}
        <section className="rounded-[22px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-6 bookmarkly-card-shadow">
          <div className="flex items-center gap-2.5 mb-4">
            <Sun className="w-5 h-5 text-[#087F68] dark:text-[#34D399]" />
            <h2 className="text-[17px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
              Appearance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themes.map((item) => {
              const active = settings.theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: item.id })}
                  className={`flex items-center justify-center gap-2.5 h-12 rounded-xl border text-[13.5px] font-semibold transition-all ${
                    active
                      ? 'bg-[#E6F5F0] dark:bg-[#143730] border-[#087F68] text-[#075B4D] dark:text-[#6EE7B7] ring-2 ring-[#087F68]/15'
                      : 'bg-[#F8FBFA] dark:bg-[#0F1B19] border-[#DCE6E3] dark:border-[#243B36] text-[#334155] dark:text-[#CBD5E1] hover:border-[#087F68]/40'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EDF2F1] dark:border-[#1E312E]">
            <label
              htmlFor="setting-username"
              className="block text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Personal Greeting Name <span className="font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <input
              id="setting-username"
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value.slice(0, 40) })}
              placeholder="e.g., Alex"
              className="w-full max-w-xs h-10 px-3.5 rounded-xl bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36] text-[13.5px] text-[#17212B] dark:text-[#F0F6F5] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#087F68]/30 focus:border-[#087F68]"
            />
          </div>
        </section>

        {/* Dashboard Preferences */}
        <section className="rounded-[22px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-6 bookmarkly-card-shadow">
          <div className="flex items-center gap-2.5 mb-4">
            <LayoutGrid className="w-5 h-5 text-[#087F68] dark:text-[#34D399]" />
            <h2 className="text-[17px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
              Dashboard
            </h2>
          </div>

          <div className="space-y-4">
            <ToggleRow
              title="Show greeting"
              description="Display time-aware greeting at the top of the dashboard."
              checked={settings.showGreeting}
              onChange={(checked) => onUpdateSettings({ showGreeting: checked })}
            />
            <ToggleRow
              title="Show date and time"
              description="Display live clock and calendar date beside the greeting."
              checked={settings.showDateTime}
              onChange={(checked) => onUpdateSettings({ showDateTime: checked })}
            />
            <ToggleRow
              title="Show category counts"
              description="Display bookmark count badges in the sidebar and section headers."
              checked={settings.showCategoryCounts}
              onChange={(checked) => onUpdateSettings({ showCategoryCounts: checked })}
            />

            <div className="pt-3 border-t border-[#EDF2F1] dark:border-[#1E312E] grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className="text-[13px] font-semibold text-[#17212B] dark:text-[#F0F6F5] mb-2">
                  Card density
                </p>
                <div className="flex p-1 rounded-xl bg-[#F2F7F7] dark:bg-[#0F1B19] border border-[#E5ECEA] dark:border-[#243B36] gap-1">
                  {densities.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onUpdateSettings({ cardDensity: d.id })}
                      className={`flex-1 py-2 rounded-lg text-[12.5px] font-semibold transition-all ${
                        settings.cardDensity === d.id
                          ? 'bg-white dark:bg-[#173A32] text-[#075B4D] dark:text-[#6EE7B7] shadow-sm'
                          : 'text-[#64748B] dark:text-[#92A8A3] hover:text-[#17212B] dark:hover:text-[#F0F6F5]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#17212B] dark:text-[#F0F6F5] mb-2">
                  Grid columns
                </p>
                <div className="flex p-1 rounded-xl bg-[#F2F7F7] dark:bg-[#0F1B19] border border-[#E5ECEA] dark:border-[#243B36] gap-1">
                  {columnOptions.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => onUpdateSettings({ gridColumns: opt.value })}
                      className={`flex-1 py-2 rounded-lg text-[12.5px] font-semibold transition-all ${
                        settings.gridColumns === opt.value
                          ? 'bg-white dark:bg-[#173A32] text-[#075B4D] dark:text-[#6EE7B7] shadow-sm'
                          : 'text-[#64748B] dark:text-[#92A8A3] hover:text-[#17212B] dark:hover:text-[#F0F6F5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bookmark Behavior */}
        <section className="rounded-[22px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-6 bookmarkly-card-shadow">
          <div className="flex items-center gap-2.5 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#087F68] dark:text-[#34D399]" />
            <h2 className="text-[17px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
              Bookmark Behavior
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#EDF2F1] dark:border-[#1E312E]">
              <div>
                <p className="text-[14px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Default category
                </p>
                <p className="text-[12.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Pre-selected category when adding a new bookmark.
                </p>
              </div>
              <select
                value={settings.defaultCategoryId}
                onChange={(e) => onUpdateSettings({ defaultCategoryId: e.target.value })}
                aria-label="Default bookmark category"
                className="h-10 px-3 rounded-xl bg-[#F8FBFA] dark:bg-[#0F1B19] border border-[#DCE6E3] dark:border-[#243B36] text-[13.5px] font-medium text-[#17212B] dark:text-[#F0F6F5] min-w-[180px]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <ToggleRow
              title="Open bookmarks in new tabs"
              description="Clicking a bookmark card launches it in a new browser tab."
              checked={settings.openInNewTab}
              onChange={(checked) => onUpdateSettings({ openInNewTab: checked })}
            />
            <ToggleRow
              title="Enable duplicate detection"
              description="Warn when saving a URL that already exists in Nuvmark."
              checked={settings.enableDuplicateDetection}
              onChange={(checked) => onUpdateSettings({ enableDuplicateDetection: checked })}
            />
          </div>
        </section>

        {/* Data Management */}
        <section className="rounded-[22px] bg-white dark:bg-[#13201E] border border-[#E5ECEA] dark:border-[#203430] p-6 bookmarkly-card-shadow">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Save className="w-5 h-5 text-[#087F68] dark:text-[#34D399]" />
              <h2 className="text-[17px] font-bold text-[#17212B] dark:text-[#F0F6F5]">
                Data Management
              </h2>
            </div>
            <span className="tabular-nums text-[12.5px] font-medium text-[#64748B] dark:text-[#92A8A3]">
              {bookmarkCount} active &middot; {archivedCount} archived &middot; {categories.length} categories
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelected}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={onExportJson}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors"
            >
              <Download className="w-4 h-4 text-[#087F68] dark:text-[#34D399] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Export JSON
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Full Nuvmark backup
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors"
            >
              <Upload className="w-4 h-4 text-[#087F68] dark:text-[#34D399] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Import JSON
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Restore from a JSON file
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onExportHtml}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors"
            >
              <FileCode2 className="w-4 h-4 text-[#087F68] dark:text-[#34D399] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Export HTML
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Standard Chrome format
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onCreateBackup}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors"
            >
              <Save className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Save Snapshot
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Create quick restore point
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onRestoreBackup}
              disabled={!backupTimestamp}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <History className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Restore Backup
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  {backupTimestamp
                    ? new Date(backupTimestamp).toLocaleDateString()
                    : 'No snapshot yet'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onRequestResetDefaults}
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8F7] dark:bg-[#182926] border border-[#DCE6E3] dark:border-[#243B36] hover:border-[#087F68]/50 text-left transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#64748B] dark:text-[#92A8A3] shrink-0" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">
                  Restore Defaults
                </p>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#92A8A3]">
                  Load starter bookmarks
                </p>
              </div>
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EDF2F1] dark:border-[#1E312E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[13.5px] font-semibold text-red-600 dark:text-red-400">
                Clear all application data
              </p>
              <p className="text-[12px] text-[#64748B] dark:text-[#92A8A3]">
                Removes all Nuvmark bookmarks and custom categories. Native Chrome bookmarks remain untouched.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestClearAll}
              className="h-10 px-4 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-[13px] font-semibold inline-flex items-center gap-2 shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Data</span>
            </button>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-[14px] font-semibold text-[#17212B] dark:text-[#F0F6F5]">{title}</p>
        <p className="text-[12.5px] text-[#64748B] dark:text-[#92A8A3]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F68] ${
          checked ? 'bg-[#087F68]' : 'bg-[#CBD5E1] dark:bg-[#2A423D]'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-150 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
