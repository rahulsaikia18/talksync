import Groq, { toFile } from 'groq-sdk';
import env from '../../config/env.js';
import { getLanguageByCode } from '../../utils/languages.js';
import { ApiError } from '../../utils/ApiError.js';

let groqClient = null;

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

const SILENCE_HALLUCINATIONS = new Set([
  'thank you.',
  'thanks for watching.',
  'you',
  'bye.',
  'thank you for watching.',
  'subtitles by the amara.org community',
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
  if (!text || SILENCE_HALLUCINATIONS.has(text.toLowerCase())) {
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

  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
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
