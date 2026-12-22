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

export default function MeetingControls({
  audioEnabled,
  videoEnabled,
  screenSharing,
  subtitlesVisible,
  translationPanelOpen,
  isFullscreen,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleSubtitles,
  onToggleTranslationPanel,
  onToggleFullscreen,
  onCopyInvite,
  onEndCall,
}) {
  const btnBase =
    'p-3 rounded-full transition-colors flex items-center justify-center focus:outline-none';

  return (
    <div className="h-20 px-4 bg-slate-950/95 border-t border-slate-800 flex items-center justify-center gap-2.5 sm:gap-3.5">
      <button
        type="button"
        onClick={onToggleAudio}
        title={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
        className={`${btnBase} ${
          audioEnabled
            ? 'bg-slate-800 hover:bg-slate-700 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
      >
        {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </button>

      <button
        type="button"
        onClick={onToggleVideo}
        title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
        className={`${btnBase} ${
          videoEnabled
            ? 'bg-slate-800 hover:bg-slate-700 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
      >
        {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
      </button>

      <button
        type="button"
        onClick={onToggleScreenShare}
        title={screenSharing ? 'Stop sharing screen' : 'Share screen'}
        className={`${btnBase} ${
          screenSharing
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-slate-800 hover:bg-slate-700 text-white'
        }`}
      >
        {screenSharing ? <MonitorOff className="h-5 w-5" /> : <MonitorUp className="h-5 w-5" />}
      </button>

      <button
        type="button"
        onClick={onToggleSubtitles}
        title={subtitlesVisible ? 'Hide subtitles' : 'Show subtitles'}
        className={`${btnBase} ${
          subtitlesVisible
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
        }`}
      >
        <Subtitles className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onToggleTranslationPanel}
        title="AI Translation Settings"
        className={`${btnBase} ${
          translationPanelOpen
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-slate-800 hover:bg-slate-700 text-white'
        }`}
      >
        <Languages className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onCopyInvite}
        title="Copy meeting invite link"
        className={`${btnBase} bg-slate-800 hover:bg-slate-700 text-white hidden sm:flex`}
      >
        <Copy className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onToggleFullscreen}
        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        className={`${btnBase} bg-slate-800 hover:bg-slate-700 text-white hidden sm:flex`}
      >
        {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
      </button>

      <button
        type="button"
        onClick={onEndCall}
        title="Leave / End Call"
        className="px-5 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-2 transition-colors"
      >
        <PhoneOff className="h-5 w-5" />
        <span className="hidden sm:inline text-sm">End</span>
      </button>
    </div>
  );
}
