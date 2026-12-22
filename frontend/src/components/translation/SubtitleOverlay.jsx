import { useEffect, useState } from 'react';

export default function SubtitleOverlay({
  subtitles = [],
  showTranslated = true,
  showOriginal = true,
  visible = true,
}) {
  const latest = subtitles.length > 0 ? subtitles[subtitles.length - 1] : null;
  const [activeSubtitle, setActiveSubtitle] = useState(null);

  useEffect(() => {
    if (!latest) return;
    setActiveSubtitle(latest);

    const timer = setTimeout(() => {
      setActiveSubtitle(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [latest]);

  if (!visible || (!showTranslated && !showOriginal) || !activeSubtitle) {
    return null;
  }

  const displayText =
    (showTranslated && activeSubtitle.translatedText) ||
    (showOriginal && activeSubtitle.originalText) ||
    '';

  if (!displayText) return null;

  return (
    <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-3xl px-6 z-20 text-center">
      {showOriginal && activeSubtitle.originalText && showTranslated && activeSubtitle.translatedText && (
        <p className="text-xs sm:text-sm font-medium text-slate-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] mb-1">
          {activeSubtitle.speakerName}: {activeSubtitle.originalText}
        </p>
      )}
      <p className="text-base sm:text-xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)] leading-snug">
        {!(showOriginal && activeSubtitle.originalText && showTranslated && activeSubtitle.translatedText)
          ? `${activeSubtitle.speakerName}: ${displayText}`
          : activeSubtitle.translatedText}
      </p>
    </div>
  );
}
