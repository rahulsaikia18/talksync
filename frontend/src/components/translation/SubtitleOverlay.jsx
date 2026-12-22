import { formatTime } from '../../utils/formatters';

export default function SubtitleOverlay({
  subtitles = [],
  showTranslated = true,
  showOriginal = true,
  visible = true,
}) {
  if (!visible || (!showTranslated && !showOriginal) || subtitles.length === 0) {
    return null;
  }

  const latest = subtitles.slice(-2);

  return (
    <div className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-20 space-y-2">
      {latest.map((item) => (
        <div
          key={item.id}
          className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-700/70 px-4 py-2.5 text-white shadow-lg"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold text-blue-400">{item.speakerName}</span>
            <span>{formatTime(item.timestamp)}</span>
          </div>
          {showOriginal && item.originalText && (
            <p className="text-xs text-slate-300 leading-snug">{item.originalText}</p>
          )}
          {showTranslated && item.translatedText && (
            <p className="text-sm font-medium text-white mt-1 leading-snug">
              {item.translatedText}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
