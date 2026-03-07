import React, { useRef, useState, useEffect } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { useJournalStore } from '../../store/journalStore';
import { useUiStore } from '../../store/uiStore';
import type { AppSettings, JournalEntry } from '../../types';
import { isValidJournalEntry } from '../../lib/validation';
import ConfirmModal from '../ConfirmModal';

const SettingsView: React.FC = () => {
  const { settings, setSettings } = useSettingsStore();
  const { entries, setEntries } = useJournalStore();
  const { showToast } = useUiStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const fileToImport = useRef<File | null>(null);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handlePreferencesSave = () => {
    setSettings(prev => ({
      ...prev,
      deckType: localSettings.deckType,
      includeReversals: localSettings.includeReversals,
    }));
    showToast('Reading preferences saved!');
  };

  const handleRemindersSave = async () => {
    if (localSettings.notificationsEnabled && 'Notification' in window && Notification.permission !== 'granted') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        showToast('Notifications permission not granted.');
        const updatedSettings = { ...localSettings, notificationsEnabled: false };
        setLocalSettings(updatedSettings);
        setSettings(updatedSettings);
      } else {
        setSettings(localSettings);
        showToast('Notifications enabled!');
      }
    } else {
       setSettings(localSettings);
       showToast('Reminder settings saved.');
    }
  };

  const handleExport = () => {
    if (entries.length === 0) {
      showToast('Journal is empty, nothing to export.');
      return;
    }
    const dataStr = JSON.stringify(entries, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    const date = new Date().toISOString().slice(0, 10);
    link.download = `tarot-companion-backup-${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Journal exported successfully.');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      fileToImport.current = file;
      setIsConfirmOpen(true);
    }
    event.target.value = ''; // Reset file input
  };

  const proceedWithImport = () => {
    if (!fileToImport.current) return;

    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("File could not be read");
        const importedEntries = JSON.parse(text);
        if (Array.isArray(importedEntries)) {
          // Validate every entry
          const allValid = importedEntries.every(isValidJournalEntry);
          if (allValid) {
             setEntries(importedEntries);
             showToast(`Successfully imported ${importedEntries.length} entries.`);
          } else {
            throw new Error("File does not appear to be a valid journal backup. One or more entries are malformed.");
          }
        } else {
          throw new Error("Invalid journal file format.");
        }
      } catch (error) {
        showToast(`Import failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    };
    reader.readAsText(fileToImport.current);
    setIsConfirmOpen(false);
    fileToImport.current = null;
  };

  const deckTypeOptions = [
    { id: 'full', label: 'Full Deck (78)' },
    { id: 'major', label: 'Major Arcana (22)' },
    { id: 'minor', label: 'Minor Arcana (56)' },
  ]

  return (
    <>
    <div className="space-y-8 font-serif">
      <h2 className="text-3xl font-bold text-accent text-center">Settings</h2>

      <section className="bg-surface rounded-card shadow-main p-6 card-border">
        <h3 className="text-xl font-bold text-accent mb-4">Reading Preferences</h3>
        <div className="space-y-6 font-sans">
          <div>
            <label className="text-text block mb-2">Deck Used for Drawings</label>
            <div className="flex flex-col sm:flex-row gap-2 rounded-lg bg-bg/50 p-1">
              {deckTypeOptions.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setLocalSettings(prev => ({ ...prev, deckType: opt.id as any }))}
                  className={`flex-1 p-2 rounded-md text-sm transition-colors ${
                    localSettings.deckType === opt.id ? 'bg-accent text-accent-dark font-bold' : 'hover:bg-border'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label htmlFor="includeReversals" className="text-text">Include reversed cards</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="includeReversals"
                type="checkbox"
                checked={localSettings.includeReversals}
                onChange={e => setLocalSettings(prev => ({ ...prev, includeReversals: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-border peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
           <button onClick={handlePreferencesSave} className="w-full bg-accent text-accent-dark font-bold py-2 px-4 rounded-ui mt-2 hover:opacity-90 transition-opacity">
            Save Preferences
          </button>
        </div>
      </section>

      <section className="bg-surface rounded-card shadow-main p-6 card-border">
        <h3 className="text-xl font-bold text-accent mb-4">Reminders</h3>
        <div className="space-y-4 font-sans">
          <div className="flex items-center justify-between">
            <label htmlFor="reminderTime" className="text-text">Daily reminder time</label>
            <input
              id="reminderTime"
              type="time"
              value={localSettings.reminderTime}
              onChange={e => setLocalSettings(prev => ({ ...prev, reminderTime: e.target.value }))}
              className="bg-bg/50 border border-border rounded-lg p-2 text-text"
            />
          </div>
          <div className="flex items-center justify-between">
            <label htmlFor="enableNotifs" className="text-text">Enable notifications</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="enableNotifs"
                type="checkbox"
                checked={localSettings.notificationsEnabled}
                onChange={e => setLocalSettings(prev => ({ ...prev, notificationsEnabled: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-border peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
          <button onClick={handleRemindersSave} className="w-full bg-accent text-accent-dark font-bold py-2 px-4 rounded-ui mt-4 hover:opacity-90 transition-opacity">
            Save Reminder Settings
          </button>
        </div>
      </section>

      <section className="bg-surface rounded-card shadow-main p-6 card-border">
        <h3 className="text-xl font-bold text-accent mb-4">Data Management</h3>
        <div className="space-y-4 font-sans">
          <p className="text-sub text-sm">All your data is stored securely in your browser. You can back it up to a file or import a previous backup.</p>
          <div className="flex gap-4">
            <button onClick={handleExport} className="flex-1 bg-border text-text font-bold py-2 px-4 rounded-ui hover:bg-border/70 transition-colors">
              Export Journal
            </button>
            <button onClick={handleImportClick} className="flex-1 bg-border text-text font-bold py-2 px-4 rounded-ui hover:bg-border/70 transition-colors">
              Import Journal
            </button>
            <input
              type="file"
              ref={fileInputRef}
              accept="application/json"
              onChange={handleFileSelected}
              className="hidden"
            />
          </div>
        </div>
      </section>
    </div>

    <ConfirmModal
      isOpen={isConfirmOpen}
      onClose={() => setIsConfirmOpen(false)}
      onConfirm={proceedWithImport}
      title="Overwrite Journal?"
    >
      <p>Importing this file will replace all entries in your current journal. This action cannot be undone.</p>
      <p className="mt-2">Are you sure you want to continue?</p>
    </ConfirmModal>
    </>
  );
};

export default SettingsView;