import { Languages } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${boxSize} rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors`}
      >
        <Languages className={iconSize} />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base">
          TalkSync <span className="text-blue-600 dark:text-blue-400">AI</span>
        </span>
      </div>
    </Link>
  );
}
