import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../utils/languages';
import Logo from '../common/Logo';

export default function PreMeetingLobby({
  meetingId,
  defaultName = '',
  defaultLanguage = 'en',
  defaultVoice = 'female',
  onJoin,
  joining = false,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [displayName, setDisplayName] = useState(defaultName);
  const [speakingLanguage, setSpeakingLanguage] = useState(defaultLanguage);
  const [listeningLanguage, setListeningLanguage] = useState(defaultLanguage);
  const [voice, setVoice] = useState(defaultVoice);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [microphones, setMicrophones] = useState([]);
  const [selectedMic, setSelectedMic] = useState('');
  const [permissionError, setPermissionError] = useState('');

  useEffect(() => {
    let mounted = true;
    const startPreview = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            ...(selectedMic ? { deviceId: { exact: selectedMic } } : {}),
          },
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        const mics = devices.filter((d) => d.kind === 'audioinput');
        setMicrophones(mics);
        if (!selectedMic && mics[0]) {
          setSelectedMic(mics[0].deviceId);
        }
        setPermissionError('');
      } catch {
        setPermissionError(
          'Camera or microphone access was denied. Please allow permissions in your browser.'
        );
      }
    };

    startPreview();
    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [selectedMic]);

  const togglePreviewAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const togglePreviewVideo = () => {
    const next = !videoEnabled;
    setVideoEnabled(next);
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const handleJoinClick = (e) => {
    e.preventDefault();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    onJoin({
      displayName: displayName.trim() || defaultName,
      speakingLanguage,
      listeningLanguage,
      voice,
      audioEnabled,
      videoEnabled,
      audioDeviceId: selectedMic,
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Minimal Meet-style Top Header */}
      <header className="px-4 sm:px-8 h-16 flex items-center justify-between">
        <Logo to="/dashboard" />
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          {meetingId}
        </span>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Meet-style Rounded Camera Preview */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#202124] shadow-md flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover scale-x-[-1] ${videoEnabled ? 'block' : 'hidden'}`}
              />
              {!videoEnabled && (
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-medium text-white">
                    {(displayName || 'U')[0].toUpperCase()}
                  </div>
                  <p className="text-sm">Camera is off</p>
                </div>
              )}

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={togglePreviewAudio}
                  className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors border ${
                    audioEnabled
                      ? 'bg-[#202124]/70 hover:bg-[#3c4043] border-white/30 text-white'
                      : 'bg-[#ea4335] hover:bg-red-600 border-[#ea4335] text-white'
                  }`}
                  aria-label={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
                >
                  {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={togglePreviewVideo}
                  className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors border ${
                    videoEnabled
                      ? 'bg-[#202124]/70 hover:bg-[#3c4043] border-white/30 text-white'
                      : 'bg-[#ea4335] hover:bg-red-600 border-[#ea4335] text-white'
                  }`}
                  aria-label={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
                >
                  {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {microphones.length > 0 && (
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-slate-500 shrink-0" />
                <select
                  value={selectedMic}
                  onChange={(e) => setSelectedMic(e.target.value)}
                  className="text-xs px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:border-blue-600 max-w-full truncate"
                >
                  {microphones.map((mic, i) => (
                    <option key={mic.deviceId || i} value={mic.deviceId}>
                      {mic.label || `Microphone ${i + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {permissionError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {permissionError}
              </p>
            )}
          </div>

          {/* Right: Meet-style Ready to Join */}
          <form onSubmit={handleJoinClick} className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <div>
              <h1 className="text-2xl sm:text-3xl font-normal text-slate-900">Ready to join?</h1>
              <p className="text-sm text-slate-500 mt-1">1-on-1 AI translated room</p>
            </div>

            <div className="space-y-3 text-left">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Display name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  placeholder="Your name"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">I speak</label>
                  <select
                    value={speakingLanguage}
                    onChange={(e) => setSpeakingLanguage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    I want to hear
                  </label>
                  <select
                    value={listeningLanguage}
                    onChange={(e) => setListeningLanguage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Translated AI voice
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVoice('female')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors ${
                      ['female', 'alloy', 'nova', 'shimmer'].includes(voice)
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Female Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoice('male')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors ${
                      ['male', 'echo', 'onyx'].includes(voice)
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Male Voice
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={joining}
              className="w-full sm:w-auto px-8 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm shadow-sm transition-colors disabled:opacity-60"
            >
              {joining ? 'Joining...' : 'Join now'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
