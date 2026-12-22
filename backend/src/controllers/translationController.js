import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  transcribeAudioChunk,
  translateText,
} from '../services/translation/groqService.js';
import { synthesizeSpeech } from '../services/speech/ttsService.js';

export const transcribe = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Audio file is required.');
  }
  const sourceLanguage = req.body.sourceLanguage || 'en';
  const result = await transcribeAudioChunk({
    audioBuffer: req.file.buffer,
    mimeType: req.file.mimetype,
    sourceLanguage,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const translate = asyncHandler(async (req, res) => {
  const { text, sourceLanguage = 'en', targetLanguage = 'hi' } = req.body;
  if (!text || !text.trim()) {
    throw new ApiError(400, 'Text to translate is required.');
  }

  const translatedText = await translateText({
    text,
    sourceLanguage,
    targetLanguage,
  });

  res.status(200).json({
    success: true,
    data: {
      originalText: text,
      translatedText,
      sourceLanguage,
      targetLanguage,
    },
  });
});

export const synthesize = asyncHandler(async (req, res) => {
  const { text, targetLanguage = 'en', voice = 'alloy', speed = 1.0 } = req.body;
  if (!text || !text.trim()) {
    throw new ApiError(400, 'Text to synthesize is required.');
  }

  const result = await synthesizeSpeech({
    text,
    targetLanguage,
    voice,
    speed,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});
