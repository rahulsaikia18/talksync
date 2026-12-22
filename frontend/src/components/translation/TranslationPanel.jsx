import { X, Volume2, VolumeX } from 'lucide-react';
import { AI_VOICES, SUPPORTED_LANGUAGES } from '../../utils/languages';

export default function TranslationPanel({
  isOpen,
  onClose,
  speakingLanguage,
  listeningLanguage,
  onLanguageChange,
  enableVoiceTranslation,
  onToggleVoiceTranslation,
  showTranslatedSubtitles,
  onToggleTranslatedSubtitles,
  showOriginalSubtitles,
  onToggleOriginalSubtitles,
  aiAudioMuted,
  onToggleAiAudioMute,
  voice,
  onVoiceChange,
  voiceSpeed,
  onVoiceSpeedChange,
}) {
  if (!isOpen) return null;

  return (
    <aside className="fixed inset-0 z-40 md:static md:z-auto w-full md:w-80 bg-slate-900 border-l border-slate-800 p-5 flex flex-col gap-5 overflow-y-auto custom-scrollbar text-white">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">AI Translation Settings</h2>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800"
          aria-label="Close translation panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            My Speaking Language
          </label>
          <select
            value={speakingLanguage}
            onChange={(e) => onLanguageChange({ speakingLanguage: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            My Preferred Listening Language
          </label>
          <select
            value={listeningLanguage}
            onChange={(e) => onLanguageChange({ listeningLanguage: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-4 space-y-3">
        <label className="flex items-center justify-between text-sm">
          <span>AI Voice Translation</span>
          <input
            type="checkbox"
            checked={enableVoiceTranslation}
            onChange={(e) => onToggleVoiceTranslation(e.target.checked)}
            className="h-4 w-4 rounded text-blue-600"
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          <span>Translated Subtitles</span>
          <input
            type="checkbox"
            checked={showTranslatedSubtitles}
            onChange={(e) => onToggleTranslatedSubtitles(e.target.checked)}
            className="h-4 w-4 rounded text-blue-600"
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          <span>Original Subtitles</span>
          <input
            type="checkbox"
            checked={showOriginalSubtitles}
            onChange={(e) => onToggleOriginalSubtitles(e.target.checked)}
            className="h-4 w-4 rounded text-blue-600"
          />
        </label>

        <button
          type="button"
          onClick={onToggleAiAudioMute}
          className={`w-full py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 border ${
            aiAudioMuted
              ? 'border-amber-700 bg-amber-950/40 text-amber-300'
              : 'border-slate-700 bg-slate-800 text-slate-200'
          }`}
        >
          {aiAudioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          {aiAudioMuted ? 'AI Dubbed Audio Muted' : 'Mute AI Dubbed Audio Only'}
        </button>
      </div>

      <div className="border-t border-slate-800 pt-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Translated Voice Gender
          </label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              type="button"
              onClick={() => onVoiceChange('female')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                ['female', 'alloy', 'nova', 'shimmer'].includes(voice)
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Female
            </button>
            <button
              type="button"
              onClick={() => onVoiceChange('male')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                ['male', 'echo', 'onyx'].includes(voice)
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Male
            </button>
          </div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">AI Voice Profile</label>
          <select
            value={voice}
            onChange={(e) => onVoiceChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
          >
            {AI_VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>AI Voice Speed</span>
            <span>{voiceSpeed.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.75"
            max="1.5"
            step="0.05"
            value={voiceSpeed}
            onChange={(e) => onVoiceSpeedChange(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      </div>
    </aside>
  );
}
