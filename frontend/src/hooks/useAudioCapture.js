import { useEffect, useRef } from 'react';

/**
 * Captures local microphone audio in voice-activity-aware chunks and emits
 * base64 audio segments over Socket.IO for Groq Whisper transcription.
 */
export const useAudioCapture = ({
  localStream,
  audioEnabled,
  translationEnabled = true,
  socket,
  meetingId,
}) => {
  const activeRef = useRef(false);

  useEffect(() => {
    if (!localStream || !audioEnabled || !translationEnabled || !socket || !meetingId) {
      activeRef.current = false;
      return;
    }

    const audioTracks = localStream.getAudioTracks();
    if (!audioTracks.length) return;

    activeRef.current = true;
    const audioOnlyStream = new MediaStream([audioTracks[0]]);

    let audioCtx = null;
    let analyser = null;
    let source = null;
    let mediaRecorder = null;
    let rafId = null;
    let chunks = [];
    let speechDetected = false;
    let silenceStart = null;
    let segmentStart = Date.now();

    const SILENCE_THRESHOLD = 0.015;
    const SILENCE_DURATION_MS = 750;
    const MAX_CHUNK_MS = 4500;
    const MIN_CHUNK_MS = 900;

    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';

    const startNewRecorder = () => {
      if (!activeRef.current) return;
      chunks = [];
      speechDetected = false;
      silenceStart = null;
      segmentStart = Date.now();

      try {
        mediaRecorder = new MediaRecorder(audioOnlyStream, { mimeType });
      } catch {
        mediaRecorder = new MediaRecorder(audioOnlyStream);
      }

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        if (!speechDetected || chunks.length === 0) {
          if (activeRef.current) startNewRecorder();
          return;
        }

        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size >= 1200) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = String(reader.result || '').split(',')[1];
            if (base64 && activeRef.current) {
              socket.emit('audio-chunk', {
                meetingId,
                audioBase64: base64,
                mimeType,
                chunkId: `${socket.id}-${Date.now()}`,
              });
            }
          };
          reader.readAsDataURL(blob);
        }

        if (activeRef.current) {
          startNewRecorder();
        }
      };

      mediaRecorder.start(250);
    };

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      source = audioCtx.createMediaStreamSource(audioOnlyStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const dataArray = new Float32Array(analyser.fftSize);
      startNewRecorder();

      const monitorVolume = () => {
        if (!activeRef.current) return;
        analyser.getFloatTimeDomainData(dataArray);
        let sumSquares = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          sumSquares += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sumSquares / dataArray.length);
        const now = Date.now();
        const elapsed = now - segmentStart;

        if (rms > SILENCE_THRESHOLD) {
          speechDetected = true;
          silenceStart = null;
        } else if (speechDetected) {
          if (!silenceStart) silenceStart = now;
          const silenceElapsed = now - silenceStart;
          if (
            (silenceElapsed >= SILENCE_DURATION_MS && elapsed >= MIN_CHUNK_MS) ||
            elapsed >= MAX_CHUNK_MS
          ) {
            if (mediaRecorder && mediaRecorder.state === 'recording') {
              mediaRecorder.stop();
              return;
            }
          }
        } else if (elapsed >= MAX_CHUNK_MS) {
          // Recycle silent buffer without emitting
          if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
            return;
          }
        }

        rafId = requestAnimationFrame(monitorVolume);
      };

      rafId = requestAnimationFrame(monitorVolume);
    } catch {
      // Fallback if AudioContext fails
    }

    return () => {
      activeRef.current = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try {
          mediaRecorder.stop();
        } catch {
          // ignore
        }
      }
      source?.disconnect();
      audioCtx?.close().catch(() => {});
    };
  }, [localStream, audioEnabled, translationEnabled, socket, meetingId]);
};
