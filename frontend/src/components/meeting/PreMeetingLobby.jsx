import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, ArrowRight } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../utils/languages';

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
    // Stop preview stream so MeetingRoom cleanly initializes with selected device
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
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
        {/* Camera Preview */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover scale-x-[-1] ${videoEnabled ? 'block' : 'hidden'}`}
            />
            {!videoEnabled && (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-white">
                  {(displayName || 'U')[0].toUpperCase()}
                </div>
                <p className="text-sm">Camera is off</p>
              </div>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
              <button
                type="button"
                onClick={togglePreviewAudio}
                className={`p-3 rounded-full transition-colors ${
                  audioEnabled
                    ? 'bg-slate-800/90 hover:bg-slate-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
                aria-label={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
              >
                {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={togglePreviewVideo}
                className={`p-3 rounded-full transition-colors ${
                  videoEnabled
                    ? 'bg-slate-800/90 hover:bg-slate-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
                aria-label={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
              >
                {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {permissionError && (
            <p className="text-xs text-amber-400 bg-amber-950/50 border border-amber-800 rounded-xl px-3.5 py-2.5">
              {permissionError}
            </p>
          )}
        </div>

        {/* Join Form */}
        <form
          onSubmit={handleJoinClick}
          className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div>
            <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
              Ready to join
            </p>
            <h1 className="mt-1 text-xl font-bold">Meeting {meetingId}</h1>
            <p className="text-xs text-slate-400 mt-1">1-on-1 room (max 2 participants)</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your name"
            />
          </div>

          {microphones.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Microphone
              </label>
              <select
                value={selectedMic}
                onChange={(e) => setSelectedMic(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {microphones.map((mic, i) => (
                  <option key={mic.deviceId || i} value={mic.deviceId}>
                    {mic.label || `Microphone ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">I Speak</label>
              <select
                value={speakingLanguage}
                onChange={(e) => setSpeakingLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                I Want to Hear
              </label>
              <select
                value={listeningLanguage}
                onChange={(e) => setListeningLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Translated AI Voice
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVoice('female')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  ['female', 'alloy', 'nova', 'shimmer'].includes(voice)
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Female Voice
              </button>
              <button
                type="button"
                onClick={() => setVoice('male')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  ['male', 'echo', 'onyx'].includes(voice)
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Male Voice
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={joining}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {joining ? 'Joining...' : 'Join Meeting'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
