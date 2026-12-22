import { useRef } from 'react';

export default function OtpInput({ value = '', onChange, length = 6 }) {
  const inputsRef = useRef([]);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const handleChange = (idx, char) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = digits.map((d, i) => (i === idx ? '' : d.trim())).join('');
      onChange(next);
      return;
    }

    if (clean.length > 1) {
      onChange(clean.slice(0, length));
      const focusIdx = Math.min(clean.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = digits.map((d, i) => (i === idx ? clean : d.trim())).join('');
    onChange(next);
    if (idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx].trim() && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-between gap-2">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={digit.trim()}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`OTP digit ${idx + 1}`}
          className="w-11 h-12 sm:w-12 sm:h-13 text-center text-lg font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ))}
    </div>
  );
}
