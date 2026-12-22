import { useEffect, useRef, useState } from 'react';

/**
 * Downsamples Float32 PCM audio to 16kHz mono 16-bit WAV for Groq Whisper.
 */
const encodeWavBase64 = (float32Arrays, inputSampleRate) => {
  const totalLength = float32Arrays.reduce((sum, arr) => sum + arr.length, 0);
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const arr of float32Arrays) {
    merged.set(arr, offset);
    offset += arr.length;
  }

  const targetRate = 16000;
  const ratio = inputSampleRate / targetRate;
  const outputLength = Math.max(1, Math.floor(merged.length / ratio));
  const buffer = new ArrayBuffer(44 + outputLength * 2);
  const view = new DataView(buffer);

  const writeString = (pos, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(pos + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + outputLength * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, outputLength * 2, true);

  let byteOffset = 44;
  for (let i = 0; i < outputLength; i += 1) {
    const sampleIdx = Math.min(merged.length - 1, Math.floor(i * ratio));
    const clamped = Math.max(-1, Math.min(1, merged[sampleIdx]));
    view.setInt16(byteOffset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    byteOffset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

/**
 * Continuously listens to the local microphone using a voice-band filter
 * (85Hz–3600Hz) and an adaptive noise floor so background noise is ignored
 * and only the main speaker's voice triggers translation.
 */
export const useAudioCapture = ({
  localStream,
  audioEnabled,
  translationEnabled = true,
  socket,
  meetingId,
}) => {
  const activeRef = useRef(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (!localStream || !audioEnabled || !translationEnabled || !socket || !meetingId) {
      activeRef.current = false;
      setIsListening(false);
      setIsSpeaking(false);
      return;
    }

    const audioTracks = localStream.getAudioTracks();
    if (!audioTracks.length) return;

    activeRef.current = true;
    setIsListening(true);

    const audioOnlyStream = new MediaStream([audioTracks[0]]);
    let audioCtx = null;
    let source = null;
    let highPass = null;
    let lowPass = null;
    let processor = null;
    let silentGain = null;
    let resumeTimer = null;

    const MIN_SPEECH_RMS = 0.015;
    const NOISE_MULTIPLIER = 2.6;
    const CONSECUTIVE_SPEECH_FRAMES = 2;
    const SILENCE_DURATION_MS = 650;
    const MAX_CHUNK_MS = 4000;
    const MIN_CHUNK_MS = 500;

    let noiseFloor = 0.005;
    let consecutiveSpeechFrames = 0;
    let preRoll = [];
    let pcmChunks = [];
    let speechDetected = false;
    let speechStart = 0;
    let silenceStart = 0;

    const flushSpeech = (sampleRate) => {
      if (!speechDetected || pcmChunks.length === 0) {
        pcmChunks = [];
        speechDetected = false;
        consecutiveSpeechFrames = 0;
        return;
      }

      const durationMs = Date.now() - speechStart;
      const toSend = pcmChunks;
      pcmChunks = [];
      speechDetected = false;
      silenceStart = 0;
      consecutiveSpeechFrames = 0;

      if (durationMs < MIN_CHUNK_MS) return;

      const audioBase64 = encodeWavBase64(toSend, sampleRate);
      if (audioBase64 && activeRef.current) {
        socket.emit('audio-chunk', {
          meetingId,
          audioBase64,
          mimeType: 'audio/wav',
          chunkId: `${socket.id}-${Date.now()}`,
        });
      }
    };

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      source = audioCtx.createMediaStreamSource(audioOnlyStream);

      // Isolate human speech frequencies (85 Hz - 3600 Hz) and cut fan/hum/hiss noise
      highPass = audioCtx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.frequency.value = 85;

      lowPass = audioCtx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.value = 3600;

      processor = audioCtx.createScriptProcessor(4096, 1, 1);
      silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;

      processor.onaudioprocess = (event) => {
        if (!activeRef.current) return;
        const input = event.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input);

        let sumSquares = 0;
        for (let i = 0; i < copy.length; i += 1) {
          sumSquares += copy[i] * copy[i];
        }
        const rms = Math.sqrt(sumSquares / copy.length);
        const now = Date.now();
        const dynamicThreshold = Math.max(MIN_SPEECH_RMS, noiseFloor * NOISE_MULTIPLIER);

        if (rms > dynamicThreshold) {
          consecutiveSpeechFrames += 1;
          if (!speechDetected && consecutiveSpeechFrames >= CONSECUTIVE_SPEECH_FRAMES) {
            speechDetected = true;
            speechStart = now;
            pcmChunks = [...preRoll];
          }
          if (speechDetected) {
            silenceStart = 0;
            pcmChunks.push(copy);
            setIsSpeaking(true);
            if (now - speechStart >= MAX_CHUNK_MS) {
              flushSpeech(audioCtx.sampleRate);
            }
          } else {
            preRoll.push(copy);
            if (preRoll.length > 4) preRoll.shift();
          }
        } else {
          consecutiveSpeechFrames = 0;
          setIsSpeaking(false);

          // Adapt noise floor slowly during background silence
          if (!speechDetected) {
            noiseFloor = noiseFloor * 0.94 + rms * 0.06;
            preRoll.push(copy);
            if (preRoll.length > 4) preRoll.shift();
          } else {
            pcmChunks.push(copy);
            if (!silenceStart) silenceStart = now;
            if (now - silenceStart >= SILENCE_DURATION_MS) {
              flushSpeech(audioCtx.sampleRate);
            }
          }
        }
      };

      source.connect(highPass);
      highPass.connect(lowPass);
      lowPass.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(audioCtx.destination);

      resumeTimer = setInterval(() => {
        if (audioCtx?.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
      }, 1500);
    } catch {
      setIsListening(false);
    }

    return () => {
      activeRef.current = false;
      setIsListening(false);
      setIsSpeaking(false);
      if (resumeTimer) clearInterval(resumeTimer);
      processor?.disconnect();
      lowPass?.disconnect();
      highPass?.disconnect();
      silentGain?.disconnect();
      source?.disconnect();
      audioCtx?.close().catch(() => {});
    };
  }, [localStream, audioEnabled, translationEnabled, socket, meetingId]);

  return { isListening, isSpeaking };
};
