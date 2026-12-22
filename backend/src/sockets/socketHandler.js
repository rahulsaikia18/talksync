import { verifySocketToken } from '../middleware/authMiddleware.js';
import { Meeting } from '../models/Meeting.js';
import { leaveMeetingRoom, endMeetingRoom } from '../services/meeting/meetingService.js';
import { transcribeAudioChunk, translateText } from '../services/translation/groqService.js';
import { synthesizeSpeech } from '../services/speech/ttsService.js';

// In-memory room state: Map<meetingId, Map<socketId, ParticipantState>>
const roomParticipants = new Map();

const getRoomMap = (meetingId) => {
  if (!roomParticipants.has(meetingId)) {
    roomParticipants.set(meetingId, new Map());
  }
  return roomParticipants.get(meetingId);
};

export const setupSocketHandlers = (io) => {
  // Authenticate every socket connection with JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      const user = await verifySocketToken(token);
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Unauthorized socket connection'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join-room', async (payload = {}) => {
      try {
        const {
          meetingId,
          displayName,
          speakingLanguage = 'en',
          listeningLanguage = 'en',
          audioEnabled = true,
          videoEnabled = true,
          enableVoiceTranslation = true,
          voice = 'alloy',
          voiceSpeed = 1.0,
        } = payload;

        if (!meetingId) {
          socket.emit('translation-error', { message: 'Meeting ID is required.' });
          return;
        }

        const meeting = await Meeting.findOne({ meetingId });
        if (!meeting || meeting.status === 'ended') {
          socket.emit('meeting-ended', { meetingId, reason: 'Meeting not found or ended.' });
          return;
        }

        const roomMap = getRoomMap(meetingId);
        const userId = String(socket.user._id);

        // Remove any stale socket belonging to the same userId (reconnect)
        for (const [sid, p] of roomMap.entries()) {
          if (p.userId === userId && sid !== socket.id) {
            roomMap.delete(sid);
          }
        }

        // Strict 2-participant limit
        if (roomMap.size >= 2 && !roomMap.has(socket.id)) {
          socket.emit('meeting-full', {
            meetingId,
            message: 'This meeting already has 2 participants.',
          });
          return;
        }

        const participantInfo = {
          socketId: socket.id,
          userId,
          displayName: displayName?.trim() || socket.user.name,
          speakingLanguage,
          listeningLanguage,
          audioEnabled,
          videoEnabled,
          screenSharing: false,
          enableVoiceTranslation,
          voice,
          voiceSpeed,
          lastSegmentText: '',
        };

        roomMap.set(socket.id, participantInfo);
        socket.join(meetingId);
        socket.data.meetingId = meetingId;

        const others = Array.from(roomMap.values()).filter((p) => p.socketId !== socket.id);

        // Send existing participant list to the newly joined user
        socket.emit('room-state', {
          meetingId,
          participants: others,
          self: participantInfo,
        });

        // Notify existing participant
        socket.to(meetingId).emit('user-joined', {
          participant: participantInfo,
        });
      } catch (err) {
        socket.emit('translation-error', {
          message: err.message || 'Failed to join meeting room.',
        });
      }
    });

    // WebRTC Signaling Events
    socket.on('offer', ({ meetingId, toSocketId, offer }) => {
      if (!meetingId || !offer) return;
      if (toSocketId) {
        io.to(toSocketId).emit('offer', { fromSocketId: socket.id, offer });
      } else {
        socket.to(meetingId).emit('offer', { fromSocketId: socket.id, offer });
      }
    });

    socket.on('answer', ({ meetingId, toSocketId, answer }) => {
      if (!meetingId || !answer) return;
      if (toSocketId) {
        io.to(toSocketId).emit('answer', { fromSocketId: socket.id, answer });
      } else {
        socket.to(meetingId).emit('answer', { fromSocketId: socket.id, answer });
      }
    });

    socket.on('ice-candidate', ({ meetingId, toSocketId, candidate }) => {
      if (!meetingId || !candidate) return;
      if (toSocketId) {
        io.to(toSocketId).emit('ice-candidate', { fromSocketId: socket.id, candidate });
      } else {
        socket.to(meetingId).emit('ice-candidate', { fromSocketId: socket.id, candidate });
      }
    });

    // Media State Events
    socket.on('toggle-audio', ({ meetingId, enabled }) => {
      const roomMap = roomParticipants.get(meetingId);
      const participant = roomMap?.get(socket.id);
      if (!participant) return;
      participant.audioEnabled = Boolean(enabled);
      socket.to(meetingId).emit('toggle-audio', {
        socketId: socket.id,
        userId: participant.userId,
        enabled: participant.audioEnabled,
      });
    });

    socket.on('toggle-video', ({ meetingId, enabled }) => {
      const roomMap = roomParticipants.get(meetingId);
      const participant = roomMap?.get(socket.id);
      if (!participant) return;
      participant.videoEnabled = Boolean(enabled);
      socket.to(meetingId).emit('toggle-video', {
        socketId: socket.id,
        userId: participant.userId,
        enabled: participant.videoEnabled,
      });
    });

    socket.on('screen-share-started', ({ meetingId }) => {
      const roomMap = roomParticipants.get(meetingId);
      const participant = roomMap?.get(socket.id);
      if (!participant) return;
      participant.screenSharing = true;
      socket.to(meetingId).emit('screen-share-started', {
        socketId: socket.id,
        userId: participant.userId,
      });
    });

    socket.on('screen-share-stopped', ({ meetingId }) => {
      const roomMap = roomParticipants.get(meetingId);
      const participant = roomMap?.get(socket.id);
      if (!participant) return;
      participant.screenSharing = false;
      socket.to(meetingId).emit('screen-share-stopped', {
        socketId: socket.id,
        userId: participant.userId,
      });
    });

    // Language & Translation Preferences Update
    socket.on('language-changed', async ({
      meetingId,
      speakingLanguage,
      listeningLanguage,
      enableVoiceTranslation,
      voice,
      voiceSpeed,
    }) => {
      const roomMap = roomParticipants.get(meetingId);
      const participant = roomMap?.get(socket.id);
      if (!participant) return;

      if (speakingLanguage) participant.speakingLanguage = speakingLanguage;
      if (listeningLanguage) participant.listeningLanguage = listeningLanguage;
      if (enableVoiceTranslation !== undefined) {
        participant.enableVoiceTranslation = Boolean(enableVoiceTranslation);
      }
      if (voice) participant.voice = voice;
      if (voiceSpeed !== undefined) participant.voiceSpeed = Number(voiceSpeed) || 1.0;

      socket.to(meetingId).emit('language-changed', {
        socketId: socket.id,
        userId: participant.userId,
        speakingLanguage: participant.speakingLanguage,
        listeningLanguage: participant.listeningLanguage,
      });
    });

    socket.on('translation-start', ({ meetingId }) => {
      const roomMap = roomParticipants.get(meetingId);
      if (!roomMap?.has(socket.id)) return;
      io.to(meetingId).emit('translation-status', {
        socketId: socket.id,
        status: 'listening',
      });
    });

    // Core Real-time AI Translation Pipeline
    socket.on('audio-chunk', async ({ meetingId, audioBase64, mimeType, chunkId }) => {
      const roomMap = roomParticipants.get(meetingId);
      const speaker = roomMap?.get(socket.id);
      if (!speaker) {
        socket.emit('translation-error', { message: 'Unauthorized: not in meeting room.' });
        return;
      }

      try {
        const audioBuffer = Buffer.from(audioBase64, 'base64');
        if (!audioBuffer || audioBuffer.length < 800) return;

        // Find intended receiving participant (the other user in the 2-person room)
        const receivers = Array.from(roomMap.values()).filter(
          (p) => p.socketId !== socket.id
        );

        io.to(meetingId).emit('translation-status', {
          socketId: socket.id,
          speakerName: speaker.displayName,
          status: 'transcribing',
        });

        const { text: originalText } = await transcribeAudioChunk({
          audioBuffer,
          mimeType: mimeType || 'audio/webm',
          sourceLanguage: speaker.speakingLanguage,
        });

        if (!originalText) {
          io.to(meetingId).emit('translation-status', {
            socketId: socket.id,
            status: 'idle',
          });
          return;
        }

        // Deduplicate identical consecutive transcriptions within 3 seconds
        const nowMs = Date.now();
        if (
          speaker.lastSegmentText === originalText &&
          speaker.lastSegmentAt &&
          nowMs - speaker.lastSegmentAt < 3000
        ) {
          io.to(meetingId).emit('translation-status', {
            socketId: socket.id,
            status: 'idle',
          });
          return;
        }
        speaker.lastSegmentText = originalText;
        speaker.lastSegmentAt = nowMs;

        console.log(
          `[Translation] ${speaker.displayName} (${speaker.speakingLanguage}): "${originalText}" -> ${receivers.length} receiver(s)`
        );

        const timestamp = new Date().toISOString();

        // Send original transcription to speaker for their own original subtitle display
        socket.emit('transcription-result', {
          chunkId,
          speakerSocketId: socket.id,
          speakerName: speaker.displayName,
          originalText,
          sourceLanguage: speaker.speakingLanguage,
          timestamp,
        });

        socket.emit('subtitles-update', {
          id: chunkId || `${socket.id}-${Date.now()}`,
          speakerSocketId: socket.id,
          speakerName: speaker.displayName,
          originalText,
          translatedText: null,
          sourceLanguage: speaker.speakingLanguage,
          targetLanguage: speaker.speakingLanguage,
          isSelf: true,
          timestamp,
        });

        // Process translation & TTS independently for the receiving participant ONLY
        for (const receiver of receivers) {
          io.to(receiver.socketId).emit('translation-status', {
            socketId: socket.id,
            speakerName: speaker.displayName,
            status: 'translating',
          });

          const targetLang = receiver.listeningLanguage || 'en';
          const translatedText = await translateText({
            text: originalText,
            sourceLanguage: speaker.speakingLanguage,
            targetLanguage: targetLang,
          });

          const segmentPayload = {
            id: chunkId || `${socket.id}-${Date.now()}`,
            speakerSocketId: socket.id,
            speakerName: speaker.displayName,
            originalText,
            translatedText,
            sourceLanguage: speaker.speakingLanguage,
            targetLanguage: targetLang,
            isSelf: false,
            timestamp,
          };

          io.to(receiver.socketId).emit('translation-result', segmentPayload);
          io.to(receiver.socketId).emit('subtitles-update', segmentPayload);

          // Synthesize AI voice ONLY for the receiver if receiver has voice translation enabled
          if (receiver.enableVoiceTranslation && translatedText) {
            io.to(receiver.socketId).emit('translation-status', {
              socketId: socket.id,
              speakerName: speaker.displayName,
              status: 'synthesizing',
            });

            const ttsResult = await synthesizeSpeech({
              text: translatedText,
              targetLanguage: targetLang,
              voice: receiver.voice || 'female',
              speed: receiver.voiceSpeed || 1.0,
            });

            console.log(
              `[TTS] -> ${receiver.displayName} (${targetLang}, voice=${receiver.voice}): "${translatedText}" | audio=${ttsResult.audioBase64 ? 'elevenlabs/api' : 'browser-fallback'}`
            );

            io.to(receiver.socketId).emit('translated-audio-ready', {
              id: segmentPayload.id,
              speakerSocketId: socket.id,
              speakerName: speaker.displayName,
              translatedText,
              targetLanguage: targetLang,
              voice: receiver.voice || 'female',
              audioBase64: ttsResult.audioBase64,
              mimeType: ttsResult.mimeType,
              useBrowserFallback: ttsResult.useBrowserFallback,
              speed: receiver.voiceSpeed || 1.0,
              timestamp,
            });
          }
        }

        io.to(meetingId).emit('translation-status', {
          socketId: socket.id,
          status: 'idle',
        });
      } catch (err) {
        socket.emit('translation-error', {
          message: err.message || 'Translation pipeline error.',
        });
        io.to(meetingId).emit('translation-status', {
          socketId: socket.id,
          status: 'idle',
        });
      }
    });

    // End or Leave Meeting
    socket.on('meeting-ended', async ({ meetingId }) => {
      if (!meetingId) return;
      try {
        await endMeetingRoom({ meetingId, userId: socket.user._id });
      } catch {
        // ignore if already ended
      }
      io.to(meetingId).emit('meeting-ended', {
        meetingId,
        endedBy: socket.user.name,
      });
      roomParticipants.delete(meetingId);
    });

    const handleLeave = async () => {
      const meetingId = socket.data.meetingId;
      if (!meetingId) return;

      const roomMap = roomParticipants.get(meetingId);
      if (roomMap) {
        const leaving = roomMap.get(socket.id);
        roomMap.delete(socket.id);
        if (roomMap.size === 0) {
          roomParticipants.delete(meetingId);
        }
        if (leaving) {
          socket.to(meetingId).emit('user-left', {
            socketId: socket.id,
            userId: leaving.userId,
            displayName: leaving.displayName,
          });
        }
      }

      socket.leave(meetingId);
      socket.data.meetingId = null;

      try {
        await leaveMeetingRoom({ meetingId, userId: socket.user._id });
      } catch {
        // ignore cleanup errors
      }
    };

    socket.on('leave-room', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};
