import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Copy, Globe, MicOff, Loader2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { meetingService } from '../services/meetingService';
import { useWebRTC } from '../hooks/useWebRTC';
import { useAudioCapture } from '../hooks/useAudioCapture';
import { useTranslationAudioQueue } from '../hooks/useTranslationAudioQueue';
import PreMeetingLobby from '../components/meeting/PreMeetingLobby';
import MeetingControls from '../components/meeting/MeetingControls';
import SubtitleOverlay from '../components/translation/SubtitleOverlay';
import TranslationPanel from '../components/translation/TranslationPanel';
import { formatDuration } from '../utils/formatters';
import { getLanguageName } from '../utils/languages';

export default function MeetingRoom() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, connected } = useSocket();

  const containerRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pendingJoinPayloadRef = useRef(null);

  const [inLobby, setInLobby] = useState(true);
  const [joining, setJoining] = useState(false);
  const [meetingFullError, setMeetingFullError] = useState('');
  const [remoteParticipant, setRemoteParticipant] = useState(null);
  const [remoteAudioEnabled, setRemoteAudioEnabled] = useState(true);
  const [remoteVideoEnabled, setRemoteVideoEnabled] = useState(true);

  const [speakingLanguage, setSpeakingLanguage] = useState(user?.defaultLanguage || 'en');
  const [listeningLanguage, setListeningLanguage] = useState(user?.defaultLanguage || 'en');
  const [enableVoiceTranslation, setEnableVoiceTranslation] = useState(
    user?.translationPreferences?.enableVoiceTranslation ?? true
  );
  const [showTranslatedSubtitles, setShowTranslatedSubtitles] = useState(
    user?.translationPreferences?.enableTranslatedSubtitles ?? true
  );
  const [showOriginalSubtitles, setShowOriginalSubtitles] = useState(
    user?.translationPreferences?.enableOriginalSubtitles ?? true
  );
  const [subtitlesVisible, setSubtitlesVisible] = useState(true);
  const [aiAudioMuted, setAiAudioMuted] = useState(false);
  const [voice, setVoice] = useState(user?.preferredVoice || 'female');
  const [voiceSpeed, setVoiceSpeed] = useState(
    user?.translationPreferences?.voiceSpeed || 1.0
  );

  const [translationPanelOpen, setTranslationPanelOpen] = useState(false);
  const [translationStatus, setTranslationStatus] = useState('idle');
  const [subtitles, setSubtitles] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    localStream,
    remoteStream,
    audioEnabled,
    videoEnabled,
    screenSharing,
    connectionState,
    initMedia,
    createAndSendOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    closePeer,
    cleanup,
  } = useWebRTC({ socket, meetingId });

  const { enqueueAudio, clearQueue } = useTranslationAudioQueue({ aiAudioMuted });

  const { isListening, isSpeaking } = useAudioCapture({
    localStream,
    audioEnabled,
    translationEnabled: !inLobby,
    socket,
    meetingId,
  });

  // Attach local & remote streams to video elements
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, inLobby]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Meeting timer
  useEffect(() => {
    if (inLobby) return;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [inLobby]);

  // Socket.IO signaling & translation event listeners
  useEffect(() => {
    if (!socket || inLobby) return;

    const onRoomState = ({ participants }) => {
      if (participants && participants.length > 0) {
        const peer = participants[0];
        setRemoteParticipant(peer);
        setRemoteAudioEnabled(peer.audioEnabled ?? true);
        setRemoteVideoEnabled(peer.videoEnabled ?? true);
      }
    };

    const onUserJoined = async ({ participant }) => {
      setRemoteParticipant(participant);
      setRemoteAudioEnabled(participant.audioEnabled ?? true);
      setRemoteVideoEnabled(participant.videoEnabled ?? true);
      toast.success(`${participant.displayName} joined the meeting`);
      // Existing participant initiates WebRTC offer to newcomer
      await createAndSendOffer(participant.socketId);
    };

    const onUserLeft = ({ displayName }) => {
      toast(`${displayName || 'Participant'} left the meeting`);
      setRemoteParticipant(null);
      closePeer();
      clearQueue();
    };

    const onMeetingFull = ({ message }) => {
      setMeetingFullError(message || 'Meeting is full (maximum 2 participants).');
      cleanup();
    };

    const onMeetingEnded = () => {
      toast('Meeting ended.');
      clearQueue();
      cleanup();
      navigate('/dashboard');
    };

    const onToggleAudio = ({ enabled }) => setRemoteAudioEnabled(enabled);
    const onToggleVideo = ({ enabled }) => setRemoteVideoEnabled(enabled);

    const onLanguageChanged = ({ speakingLanguage: sLang, listeningLanguage: lLang }) => {
      setRemoteParticipant((prev) =>
        prev ? { ...prev, speakingLanguage: sLang, listeningLanguage: lLang } : prev
      );
    };

    const onSubtitlesUpdate = (segment) => {
      setSubtitles((prev) => {
        if (prev.some((item) => item.id === segment.id)) return prev;
        return [...prev.slice(-30), segment];
      });
    };

    const onTranslatedAudioReady = (payload) => {
      enqueueAudio(payload);
    };

    const onTranslationStatus = ({ status }) => {
      setTranslationStatus(status || 'idle');
    };

    const onTranslationError = ({ message }) => {
      if (message) toast.error(message);
    };

    socket.on('room-state', onRoomState);
    socket.on('user-joined', onUserJoined);
    socket.on('user-left', onUserLeft);
    socket.on('meeting-full', onMeetingFull);
    socket.on('meeting-ended', onMeetingEnded);
    socket.on('offer', handleOffer);
    socket.on('answer', handleAnswer);
    socket.on('ice-candidate', handleIceCandidate);
    socket.on('toggle-audio', onToggleAudio);
    socket.on('toggle-video', onToggleVideo);
    socket.on('language-changed', onLanguageChanged);
    socket.on('subtitles-update', onSubtitlesUpdate);
    socket.on('translated-audio-ready', onTranslatedAudioReady);
    socket.on('translation-status', onTranslationStatus);
    socket.on('translation-error', onTranslationError);

    if (pendingJoinPayloadRef.current) {
      socket.emit('join-room', pendingJoinPayloadRef.current);
      pendingJoinPayloadRef.current = null;
    }

    return () => {
      socket.off('room-state', onRoomState);
      socket.off('user-joined', onUserJoined);
      socket.off('user-left', onUserLeft);
      socket.off('meeting-full', onMeetingFull);
      socket.off('meeting-ended', onMeetingEnded);
      socket.off('offer', handleOffer);
      socket.off('answer', handleAnswer);
      socket.off('ice-candidate', handleIceCandidate);
      socket.off('toggle-audio', onToggleAudio);
      socket.off('toggle-video', onToggleVideo);
      socket.off('language-changed', onLanguageChanged);
      socket.off('subtitles-update', onSubtitlesUpdate);
      socket.off('translated-audio-ready', onTranslatedAudioReady);
      socket.off('translation-status', onTranslationStatus);
      socket.off('translation-error', onTranslationError);
    };
  }, [
    socket,
    inLobby,
    createAndSendOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    closePeer,
    clearQueue,
    cleanup,
    enqueueAudio,
    navigate,
  ]);

  const handleJoinFromLobby = async (lobbyConfig) => {
    if (!socket) {
      toast.error('Real-time connection not ready. Please wait a moment.');
      return;
    }

    setJoining(true);
    try {
      await meetingService.joinMeeting({
        meetingId,
        displayName: lobbyConfig.displayName,
        speakingLanguage: lobbyConfig.speakingLanguage,
        listeningLanguage: lobbyConfig.listeningLanguage,
      });

      await initMedia({
        audio: lobbyConfig.audioEnabled,
        video: lobbyConfig.videoEnabled,
        audioDeviceId: lobbyConfig.audioDeviceId,
      });

      setSpeakingLanguage(lobbyConfig.speakingLanguage);
      setListeningLanguage(lobbyConfig.listeningLanguage);
      if (lobbyConfig.voice) setVoice(lobbyConfig.voice);

      pendingJoinPayloadRef.current = {
        meetingId,
        displayName: lobbyConfig.displayName,
        speakingLanguage: lobbyConfig.speakingLanguage,
        listeningLanguage: lobbyConfig.listeningLanguage,
        audioEnabled: lobbyConfig.audioEnabled,
        videoEnabled: lobbyConfig.videoEnabled,
        enableVoiceTranslation,
        voice: lobbyConfig.voice || voice,
        voiceSpeed,
      };

      setInLobby(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoining(false);
    }
  };

  const emitPreferenceUpdate = (updates) => {
    socket?.emit('language-changed', {
      meetingId,
      speakingLanguage: updates.speakingLanguage ?? speakingLanguage,
      listeningLanguage: updates.listeningLanguage ?? listeningLanguage,
      enableVoiceTranslation: updates.enableVoiceTranslation ?? enableVoiceTranslation,
      voice: updates.voice ?? voice,
      voiceSpeed: updates.voiceSpeed ?? voiceSpeed,
    });
  };

  const handleLanguageChange = ({ speakingLanguage: s, listeningLanguage: l }) => {
    if (s) setSpeakingLanguage(s);
    if (l) setListeningLanguage(l);
    emitPreferenceUpdate({ speakingLanguage: s, listeningLanguage: l });
  };

  const handleCopyInvite = () => {
    const link = `${window.location.origin}/meeting/${meetingId}`;
    navigator.clipboard.writeText(link);
    toast.success('Meeting invite link copied!');
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleEndCall = async () => {
    clearQueue();
    socket?.emit('leave-room');
    try {
      await meetingService.leaveMeeting(meetingId);
    } catch {
      // ignore
    }
    cleanup();
    navigate('/dashboard');
  };

  if (meetingFullError) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4">
          <Users className="h-10 w-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold">Meeting Room Full</h1>
          <p className="text-sm text-slate-400">{meetingFullError}</p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-sm font-semibold hover:bg-blue-700"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (inLobby) {
    return (
      <PreMeetingLobby
        meetingId={meetingId}
        defaultName={user?.name || ''}
        defaultLanguage={user?.defaultLanguage || 'en'}
        defaultVoice={user?.preferredVoice || 'female'}
        onJoin={handleJoinFromLobby}
        joining={joining}
      />
    );
  }

  return (
    <div ref={containerRef} className="h-screen flex flex-col bg-slate-950 text-white overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 px-4 sm:px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/90 shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-sm sm:text-base">TalkSync AI</span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono">
            {meetingId}
          </span>
          <button
            type="button"
            onClick={handleCopyInvite}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Link
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {translationStatus !== 'idle' ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-950 border border-blue-800 text-blue-300">
              <Loader2 className="h-3 w-3 animate-spin" />
              {translationStatus === 'transcribing'
                ? 'Transcribing...'
                : translationStatus === 'translating'
                  ? 'Translating...'
                  : translationStatus === 'synthesizing'
                    ? 'Generating AI Voice...'
                    : 'Listening...'}
            </span>
          ) : (
            isListening && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                  isSpeaking
                    ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSpeaking ? 'bg-emerald-400 animate-ping' : 'bg-emerald-500'
                  }`}
                />
                {isSpeaking ? 'Voice Detected' : 'Listening'}
              </span>
            )
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
            <Globe className="h-3.5 w-3.5 text-blue-400" />
            {getLanguageName(speakingLanguage)} → {getLanguageName(listeningLanguage)}
          </span>
          <span className="font-mono text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {formatDuration(elapsedSeconds)}
          </span>
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected && connectionState === 'connected'
                ? 'bg-emerald-500'
                : connected
                  ? 'bg-amber-400'
                  : 'bg-red-500'
            }`}
            title={`Socket: ${connected ? 'connected' : 'disconnected'} | WebRTC: ${connectionState}`}
          />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0 relative">
        <div className="flex-1 p-3 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0 relative">
          {/* Remote Participant Tile */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            {remoteParticipant && remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`w-full h-full object-cover ${remoteVideoEnabled ? 'block' : 'hidden'}`}
              />
            ) : null}

            {(!remoteParticipant || !remoteStream || !remoteVideoEnabled) && (
              <div className="flex flex-col items-center gap-2 text-slate-400 p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-white">
                  {remoteParticipant ? remoteParticipant.displayName[0].toUpperCase() : '?'}
                </div>
                <p className="text-sm font-medium text-slate-200">
                  {remoteParticipant
                    ? `${remoteParticipant.displayName} (Camera Off)`
                    : 'Waiting for the second participant to join...'}
                </p>
                {!remoteParticipant && (
                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Invite Link
                  </button>
                )}
              </div>
            )}

            {remoteParticipant && (
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/75 backdrop-blur-sm text-xs font-medium flex items-center gap-2">
                <span>{remoteParticipant.displayName}</span>
                {!remoteAudioEnabled && <MicOff className="h-3.5 w-3.5 text-red-400" />}
              </div>
            )}
          </div>

          {/* Local Participant Tile */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover ${
                screenSharing ? '' : 'scale-x-[-1]'
              } ${videoEnabled || screenSharing ? 'block' : 'hidden'}`}
            />
            {!videoEnabled && !screenSharing && (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-white">
                  {(user?.name || 'Y')[0].toUpperCase()}
                </div>
                <p className="text-sm">Camera Off</p>
              </div>
            )}
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/75 backdrop-blur-sm text-xs font-medium flex items-center gap-2">
              <span>{user?.name} (You)</span>
              {!audioEnabled && <MicOff className="h-3.5 w-3.5 text-red-400" />}
            </div>
          </div>

          <SubtitleOverlay
            subtitles={subtitles}
            showTranslated={showTranslatedSubtitles}
            showOriginal={showOriginalSubtitles}
            visible={subtitlesVisible}
          />
        </div>

        <TranslationPanel
          isOpen={translationPanelOpen}
          onClose={() => setTranslationPanelOpen(false)}
          speakingLanguage={speakingLanguage}
          listeningLanguage={listeningLanguage}
          onLanguageChange={handleLanguageChange}
          enableVoiceTranslation={enableVoiceTranslation}
          onToggleVoiceTranslation={(val) => {
            setEnableVoiceTranslation(val);
            emitPreferenceUpdate({ enableVoiceTranslation: val });
          }}
          showTranslatedSubtitles={showTranslatedSubtitles}
          onToggleTranslatedSubtitles={setShowTranslatedSubtitles}
          showOriginalSubtitles={showOriginalSubtitles}
          onToggleOriginalSubtitles={setShowOriginalSubtitles}
          aiAudioMuted={aiAudioMuted}
          onToggleAiAudioMute={() => setAiAudioMuted((m) => !m)}
          voice={voice}
          onVoiceChange={(val) => {
            setVoice(val);
            emitPreferenceUpdate({ voice: val });
          }}
          voiceSpeed={voiceSpeed}
          onVoiceSpeedChange={(val) => {
            setVoiceSpeed(val);
            emitPreferenceUpdate({ voiceSpeed: val });
          }}
        />
      </div>

      {/* Bottom Controls */}
      <MeetingControls
        audioEnabled={audioEnabled}
        videoEnabled={videoEnabled}
        screenSharing={screenSharing}
        subtitlesVisible={subtitlesVisible}
        translationPanelOpen={translationPanelOpen}
        isFullscreen={isFullscreen}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleScreenShare={screenSharing ? stopScreenShare : startScreenShare}
        onToggleSubtitles={() => setSubtitlesVisible((v) => !v)}
        onToggleTranslationPanel={() => setTranslationPanelOpen((o) => !o)}
        onToggleFullscreen={handleToggleFullscreen}
        onCopyInvite={handleCopyInvite}
        onEndCall={handleEndCall}
      />
    </div>
  );
}
