import Groq, { toFile } from 'groq-sdk';
import env from '../../config/env.js';
import { getLanguageByCode } from '../../utils/languages.js';
import { ApiError } from '../../utils/ApiError.js';

let groqClient = null;
let cachedChatModel = null;

const PREFERRED_CHAT_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'qwen/qwen3-32b',
];

const EXCLUDED_MODEL_PATTERNS = /whisper|guard|safeguard|orpheus|tts|embed/i;

const getGroqClient = () => {
  if (!env.groqApiKey) {
    throw new ApiError(
      503,
      'GROQ_API_KEY is not configured on the server. Please add it to your backend .env file.'
    );
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey: env.groqApiKey });
  }
  return groqClient;
};

const resolveChatModel = async (groq, forceRefresh = false) => {
  if (process.env.GROQ_TRANSLATION_MODEL) {
    return process.env.GROQ_TRANSLATION_MODEL.trim();
  }
  if (cachedChatModel && !forceRefresh) {
    return cachedChatModel;
  }

  const modelsRes = await groq.models.list();
  const availableIds = (modelsRes?.data || []).map((m) => m.id);

  for (const preferred of PREFERRED_CHAT_MODELS) {
    if (availableIds.includes(preferred)) {
      cachedChatModel = preferred;
      console.log(`[Groq] Selected translation model: ${cachedChatModel}`);
      return cachedChatModel;
    }
  }

  const fallback = availableIds.find((id) => !EXCLUDED_MODEL_PATTERNS.test(id));
  if (!fallback) {
    throw new ApiError(503, 'No compatible chat translation model found on your Groq account.');
  }

  cachedChatModel = fallback;
  console.log(`[Groq] Selected fallback translation model: ${cachedChatModel}`);
  return cachedChatModel;
};

const SILENCE_HALLUCINATIONS = new Set([
  'thank you.',
  'thanks for watching.',
  'you',
  'you.',
  'bye.',
  'thank you for watching.',
  'subtitles by the amara.org community',
  '[music]',
  '(music)',
  '[applause]',
  '...',
]);

export const transcribeAudioChunk = async ({
  audioBuffer,
  mimeType = 'audio/webm',
  sourceLanguage = 'en',
}) => {
  if (!audioBuffer || audioBuffer.length < 800) {
    return { text: '', language: sourceLanguage };
  }

  const groq = getGroqClient();
  const ext = mimeType.includes('ogg')
    ? 'ogg'
    : mimeType.includes('mp4')
      ? 'mp4'
      : mimeType.includes('wav')
        ? 'wav'
        : 'webm';

  const file = await toFile(audioBuffer, `chunk.${ext}`, { type: mimeType });

  const transcription = await groq.audio.transcriptions.create({
    file,
    model: 'whisper-large-v3-turbo',
    language: sourceLanguage || undefined,
    response_format: 'json',
    temperature: 0,
  });

  const text = (transcription?.text || '').trim();
  const cleanedAlpha = text.replace(/[\s.,!?'"()[\]-]/g, '');
  if (!text || cleanedAlpha.length < 2 || SILENCE_HALLUCINATIONS.has(text.toLowerCase())) {
    return { text: '', language: sourceLanguage };
  }

  return {
    text,
    language: sourceLanguage,
  };
};

export const translateText = async ({
  text,
  sourceLanguage = 'en',
  targetLanguage = 'hi',
}) => {
  const cleaned = (text || '').trim();
  if (!cleaned) return '';

  if (sourceLanguage === targetLanguage) {
    return cleaned;
  }

  const groq = getGroqClient();
  const sourceLangObj = getLanguageByCode(sourceLanguage);
  const targetLangObj = getLanguageByCode(targetLanguage);
  const model = await resolveChatModel(groq);

  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 512,
    messages: [
      {
        role: 'system',
        content: `You are a real-time spoken conversation translator. Translate the user's speech accurately and naturally from ${sourceLangObj.name} to ${targetLangObj.name} (${targetLangObj.nativeName}). Preserve tone, intent, and conversational phrasing. Output ONLY the translated text with no quotes, no explanations, and no extra formatting.`,
      },
      {
        role: 'user',
        content: cleaned,
      },
    ],
  });

  return (completion.choices?.[0]?.message?.content || '').trim();
};
