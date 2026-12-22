import env from '../../config/env.js';

const ELEVENLABS_VOICE_MAP = {
  female: '21m00Tcm4TlvDq8ikWAM', // Rachel (Female)
  male: 'pNInz6obpgDQGcFmaJgB',   // Adam (Male)
  alloy: '21m00Tcm4TlvDq8ikWAM',  // Rachel (Female)
  nova: 'EXAVITQu4vr4xnSDxMaL',   // Bella (Female)
  echo: 'ErXwobaYiN019PkySvjV',   // Antoni (Male)
  onyx: 'TxGEqnHWrfWFTfGW9XjX',   // Josh (Male)
  shimmer: 'MF3mGyEYCl7XYWbV9V6O', // Elli (Female)
};

export const synthesizeSpeech = async ({
  text,
  targetLanguage = 'en',
  voice = 'female',
  speed = 1.0,
}) => {
  const cleaned = (text || '').trim();
  if (!cleaned) {
    return { audioBase64: null, mimeType: null, useBrowserFallback: false };
  }

  if (!env.ttsApiKey) {
    return {
      audioBase64: null,
      mimeType: null,
      useBrowserFallback: true,
      targetLanguage,
      voice,
    };
  }

  try {
    if (env.ttsProvider === 'openai') {
      const openAiVoice =
        voice === 'male'
          ? 'onyx'
          : voice === 'female'
            ? 'nova'
            : ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'].includes(voice)
              ? voice
              : 'alloy';

      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.ttsApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: cleaned,
          voice: openAiVoice,
          speed: Math.min(1.5, Math.max(0.75, Number(speed) || 1.0)),
          response_format: 'mp3',
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`OpenAI TTS error (${response.status}): ${errBody}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      return {
        audioBase64: Buffer.from(arrayBuffer).toString('base64'),
        mimeType: 'audio/mpeg',
        useBrowserFallback: false,
      };
    }

    if (env.ttsProvider === 'deepgram') {
      const dgModel = voice === 'male' ? 'aura-orion-en' : 'aura-asteria-en';
      const response = await fetch(
        `https://api.deepgram.com/v1/speak?model=${dgModel}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Token ${env.ttsApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text: cleaned }),
        }
      );

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`Deepgram TTS error (${response.status}): ${errBody}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      return {
        audioBase64: Buffer.from(arrayBuffer).toString('base64'),
        mimeType: 'audio/mpeg',
        useBrowserFallback: false,
      };
    }

    // Default: ElevenLabs multilingual v2 (POST /v1/text-to-speech/:voice_id)
    const voiceId = ELEVENLABS_VOICE_MAP[voice] || ELEVENLABS_VOICE_MAP.female;
    const clampedSpeed = Math.min(1.2, Math.max(0.7, Number(speed) || 1.0));

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': env.ttsApiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: cleaned,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true,
            speed: clampedSpeed,
          },
        }),
      }
    );

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`ElevenLabs TTS error (${response.status}): ${errBody}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return {
      audioBase64: Buffer.from(arrayBuffer).toString('base64'),
      mimeType: 'audio/mpeg',
      useBrowserFallback: false,
    };
  } catch (err) {
    console.warn('[TTS Fallback]', err.message);
    return {
      audioBase64: null,
      mimeType: null,
      useBrowserFallback: true,
      targetLanguage,
      voice,
    };
  }
};
