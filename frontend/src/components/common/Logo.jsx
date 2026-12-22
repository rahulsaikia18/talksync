import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} rounded-xl transition-transform group-hover:scale-105`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#1a73e8" />
        <path
          d="M18 24C18 20.6863 20.6863 18 24 18H40C43.3137 18 46 20.6863 46 24V34C46 37.3137 43.3137 40 40 40H31L23 46V40H24C20.6863 40 18 37.3137 18 34V24Z"
          fill="white"
          fillOpacity="0.18"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M26 26V32" stroke="white" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 23V35" stroke="white" strokeWidth="3" strokeLinecap="round" />
        <path d="M38 26V32" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="font-medium text-[#202124] tracking-tight text-lg">
        TalkSync <span className="text-[#1a73e8] font-semibold">AI</span>
      </span>
    </Link>
  );
}
