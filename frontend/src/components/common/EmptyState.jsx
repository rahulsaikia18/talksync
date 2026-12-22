export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-[#dadce0] bg-[#f8f9fa]">
      {Icon && (
        <div className="h-12 w-12 rounded-xl bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center mb-4">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-medium text-[#202124]">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-[#5f6368] max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
