import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorOff,
  PhoneOff,
  Subtitles,
  Languages,
  Maximize2,
  Minimize2,
  Copy,
} from 'lucide-react';
import { formatDuration } from '../../utils/formatters';

export default function MeetingControls({
  meetingId,
  elapsedSeconds = 0,
  audioEnabled,
  videoEnabled,
  screenSharing,
  subtitlesVisible,
  translationPanelOpen,
  isFullscreen,
  isListening,
  isSpeaking,
  translationStatus,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleSubtitles,
  onToggleTranslationPanel,
  onToggleFullscreen,
  onCopyInvite,
  onEndCall,
}) {
  const circleBtn =
    'h-10 w-10 sm:h-11 sm:w-11 rounded-full transition-colors flex items-center justify-center focus:outline-none';

  return (
    <footer className="h-16 sm:h-20 px-3 sm:px-6 bg-[#202124] flex items-center justify-between gap-2 shrink-0">
      {/* Left: Google Meet style Time + Meeting Code */}
      <div className="hidden md:flex items-center gap-3 text-sm text-slate-200 min-w-0">
        <span className="font-mono text-xs text-slate-300">{formatDuration(elapsedSeconds)}</span>
        <span className="text-slate-600">|</span>
        <span className="font-mono text-xs text-slate-200">{meetingId}</span>
        <button
          type="button"
          onClick={onCopyInvite}
          title="Copy meeting link"
          className="p-1.5 rounded-full hover:bg-[#3c4043] text-slate-300 transition-colors"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>

      {/* Center: Google Meet Circular Controls */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mx-auto md:mx-0">
        <button
          type="button"
          onClick={onToggleAudio}
          title={audioEnabled ? 'Turn off microphone' : 'Turn on microphone'}
          className={`${circleBtn} ${
            audioEnabled
              ? 'bg-[#3c4043] hover:bg-[#4a4d51] text-white'
              : 'bg-[#ea4335] hover:bg-red-600 text-white'
          }`}
        >
          {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleVideo}
          title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
          className={`${circleBtn} ${
            videoEnabled
              ? 'bg-[#3c4043] hover:bg-[#4a4d51] text-white'
              : 'bg-[#ea4335] hover:bg-red-600 text-white'
          }`}
        >
          {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleSubtitles}
          title={subtitlesVisible ? 'Turn off captions' : 'Turn on captions'}
          className={`${circleBtn} ${
            subtitlesVisible
              ? 'bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]'
              : 'bg-[#3c4043] hover:bg-[#4a4d51] text-white'
          }`}
        >
          <Subtitles className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleScreenShare}
          title={screenSharing ? 'Stop presenting' : 'Present now'}
          className={`${circleBtn} ${
            screenSharing
              ? 'bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]'
              : 'bg-[#3c4043] hover:bg-[#4a4d51] text-white'
          }`}
        >
          {screenSharing ? <MonitorOff className="h-5 w-5" /> : <MonitorUp className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleTranslationPanel}
          title="Translation & voice settings"
          className={`${circleBtn} ${
            translationPanelOpen
              ? 'bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]'
              : 'bg-[#3c4043] hover:bg-[#4a4d51] text-white'
          }`}
        >
          <Languages className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className={`${circleBtn} bg-[#3c4043] hover:bg-[#4a4d51] text-white hidden sm:flex`}
        >
          {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onEndCall}
          title="Leave call"
          className="h-10 sm:h-11 px-4 sm:px-5 rounded-full bg-[#ea4335] hover:bg-red-600 text-white flex items-center justify-center transition-colors ml-1"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </div>

      {/* Right: Live AI Status */}
      <div className="hidden lg:flex items-center justify-end gap-2 min-w-[160px] text-xs">
        {translationStatus !== 'idle' ? (
          <span className="px-2.5 py-1 rounded-full bg-[#3c4043] text-[#8ab4f8]">
            {translationStatus === 'transcribing'
              ? 'Transcribing...'
              : translationStatus === 'translating'
                ? 'Translating...'
                : 'Dubbing...'}
          </span>
        ) : (
          isListening && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3c4043] text-slate-200">
              <span
                className={`h-2 w-2 rounded-full ${
                  isSpeaking ? 'bg-emerald-400 animate-ping' : 'bg-emerald-500'
                }`}
              />
              {isSpeaking ? 'Voice Detected' : 'Listening'}
            </span>
          )
        )}
      </div>
    </footer>
  );
}
