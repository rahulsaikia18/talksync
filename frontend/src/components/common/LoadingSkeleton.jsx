export default function LoadingSkeleton({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-16 w-full rounded-xl bg-[#e8eaed] animate-pulse"
        />
      ))}
    </div>
  );
}
