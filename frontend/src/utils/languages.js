export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', bcp47: 'es-ES' },
  { code: 'fr', name: 'French', nativeName: 'Français', bcp47: 'fr-FR' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', bcp47: 'de-DE' },
  { code: 'zh', name: 'Mandarin Chinese', nativeName: '中文', bcp47: 'zh-CN' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', bcp47: 'ja-JP' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', bcp47: 'ko-KR' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', bcp47: 'ar-SA' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', bcp47: 'pt-BR' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', bcp47: 'ru-RU' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', bcp47: 'it-IT' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', bcp47: 'mr-IN' },
];

export const AI_VOICES = [
  { id: 'female', name: 'Female Voice (Rachel — ElevenLabs)' },
  { id: 'male', name: 'Male Voice (Adam — ElevenLabs)' },
  { id: 'nova', name: 'Female — Bella (Warm)' },
  { id: 'onyx', name: 'Male — Josh (Deep)' },
  { id: 'echo', name: 'Male — Antoni (Clear)' },
  { id: 'shimmer', name: 'Female — Elli (Bright)' },
];

export const getLanguageName = (code) => {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return found ? found.name : code?.toUpperCase() || 'English';
};

export const getLanguageBcp47 = (code) => {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
  return found ? found.bcp47 : 'en-US';
};
