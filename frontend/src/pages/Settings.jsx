import { useState } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { AI_VOICES, SUPPORTED_LANGUAGES } from '../utils/languages';

export default function Settings() {
  const { user, setUser } = useAuth();

  const [defaultLanguage, setDefaultLanguage] = useState(user?.defaultLanguage || 'en');
  const [preferredVoice, setPreferredVoice] = useState(user?.preferredVoice || 'female');
  const [translationPreferences, setTranslationPreferences] = useState({
    enableVoiceTranslation: user?.translationPreferences?.enableVoiceTranslation ?? true,
    enableTranslatedSubtitles: user?.translationPreferences?.enableTranslatedSubtitles ?? true,
    enableOriginalSubtitles: user?.translationPreferences?.enableOriginalSubtitles ?? true,
    voiceSpeed: user?.translationPreferences?.voiceSpeed ?? 1.0,
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailUpdates: user?.notificationSettings?.emailUpdates ?? true,
    meetingAlerts: user?.notificationSettings?.meetingAlerts ?? true,
    soundEffects: user?.notificationSettings?.soundEffects ?? true,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userService.updatePreferences({
        defaultLanguage,
        preferredVoice,
        translationPreferences,
        notificationSettings,
      });
      setUser(res.data.user);
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure your default language, AI voice, translation, and notification preferences.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Default Language
              </label>
              <select
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Preferred AI Voice
              </label>
              <select
                value={preferredVoice}
                onChange={(e) => setPreferredVoice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {AI_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Translation Preferences
            </h2>
            <label className="flex items-center justify-between text-sm">
              <span>Enable AI voice translation by default</span>
              <input
                type="checkbox"
                checked={translationPreferences.enableVoiceTranslation}
                onChange={(e) =>
                  setTranslationPreferences((p) => ({
                    ...p,
                    enableVoiceTranslation: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span>Show translated subtitles</span>
              <input
                type="checkbox"
                checked={translationPreferences.enableTranslatedSubtitles}
                onChange={(e) =>
                  setTranslationPreferences((p) => ({
                    ...p,
                    enableTranslatedSubtitles: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span>Show original subtitles</span>
              <input
                type="checkbox"
                checked={translationPreferences.enableOriginalSubtitles}
                onChange={(e) =>
                  setTranslationPreferences((p) => ({
                    ...p,
                    enableOriginalSubtitles: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
            <div className="pt-2">
              <div className="flex items-center justify-between text-sm mb-1">
                <span>AI Voice Speed</span>
                <span className="font-mono text-xs">
                  {Number(translationPreferences.voiceSpeed).toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.5"
                step="0.05"
                value={translationPreferences.voiceSpeed}
                onChange={(e) =>
                  setTranslationPreferences((p) => ({
                    ...p,
                    voiceSpeed: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Notification Settings
            </h2>
            <label className="flex items-center justify-between text-sm">
              <span>Email updates</span>
              <input
                type="checkbox"
                checked={notificationSettings.emailUpdates}
                onChange={(e) =>
                  setNotificationSettings((n) => ({ ...n, emailUpdates: e.target.checked }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span>Meeting join alerts</span>
              <input
                type="checkbox"
                checked={notificationSettings.meetingAlerts}
                onChange={(e) =>
                  setNotificationSettings((n) => ({ ...n, meetingAlerts: e.target.checked }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span>Sound effects</span>
              <input
                type="checkbox"
                checked={notificationSettings.soundEffects}
                onChange={(e) =>
                  setNotificationSettings((n) => ({ ...n, soundEffects: e.target.checked }))
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>
      </main>
    </div>
  );
}
