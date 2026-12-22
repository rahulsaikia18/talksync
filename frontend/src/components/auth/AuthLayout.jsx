import Logo from '../common/Logo';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa]">
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-white border-b border-[#dadce0]">
        <Logo to="/" />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#dadce0] p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-normal text-[#202124] tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-[#5f6368]">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
