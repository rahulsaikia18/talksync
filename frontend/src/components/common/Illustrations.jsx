/**
 * Clean, transparent-background SVG illustrations styled with Google Meet's palette.
 */
export function HeroMeetingSvg({ className = 'w-full max-w-md mx-auto animate-float-slow' }) {
  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="52" cy="64" r="6" fill="#d2e3fc" />
      <circle cx="430" cy="78" r="8" fill="#ceead6" />
      <circle cx="410" cy="278" r="5" fill="#feefc3" />
      <circle cx="72" cy="264" r="7" fill="#fad2cf" />

      {/* Left Participant Card */}
      <rect x="34" y="64" width="184" height="148" rx="18" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="126" cy="122" r="28" fill="#e8f0fe" />
      <circle cx="126" cy="114" r="10" fill="#1a73e8" />
      <path d="M108 138C108 129.163 116.059 124 126 124C135.941 124 144 129.163 144 138" fill="#1a73e8" />
      <rect x="54" y="168" width="144" height="28" rx="14" fill="#f1f3f4" />
      <circle cx="72" cy="182" r="4" fill="#1a73e8" />
      <rect x="84" y="179" width="92" height="6" rx="3" fill="#5f6368" />

      {/* Right Participant Card */}
      <rect x="262" y="102" width="184" height="148" rx="18" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="354" cy="160" r="28" fill="#e6f4ea" />
      <circle cx="354" cy="152" r="10" fill="#1e8e3e" />
      <path d="M336 176C336 167.163 344.059 162 354 162C363.941 162 372 167.163 372 176" fill="#1e8e3e" />
      <rect x="282" y="206" width="144" height="28" rx="14" fill="#e8f0fe" />
      <circle cx="300" cy="220" r="4" fill="#1a73e8" />
      <rect x="312" y="217" width="92" height="6" rx="3" fill="#1a73e8" />

      {/* Center Translation Bridge */}
      <path
        d="M218 134C240 134 240 174 262 174"
        stroke="#1a73e8"
        strokeWidth="2.5"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <circle cx="240" cy="154" r="22" fill="#1a73e8" />
      <path d="M231 151V157" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M237 147V161" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M243 149V159" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M249 152V156" stroke="white" strokeWidth="2.5" strokeLinecap="round" />

      {/* Bottom Meet Mini Bar */}
      <rect x="148" y="274" width="184" height="40" rx="20" fill="#202124" />
      <circle cx="182" cy="294" r="11" fill="#3c4043" />
      <circle cx="216" cy="294" r="11" fill="#3c4043" />
      <circle cx="250" cy="294" r="11" fill="#8ab4f8" />
      <rect x="274" y="283" width="38" height="22" rx="11" fill="#ea4335" />
    </svg>
  );
}

export function TranslationBridgeSvg({ className = 'w-full max-w-sm mx-auto' }) {
  return (
    <svg
      viewBox="0 0 360 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="16" y="34" width="112" height="112" rx="20" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="72" cy="76" r="18" fill="#e8f0fe" />
      <path d="M64 76H80M72 68V84" stroke="#1a73e8" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="38" y="110" width="68" height="14" rx="7" fill="#f1f3f4" />

      <path
        d="M134 90H226"
        stroke="#1a73e8"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <circle cx="180" cy="90" r="22" fill="#e8f0fe" stroke="#1a73e8" strokeWidth="2" />
      <path d="M172 86L180 94L188 86" stroke="#1a73e8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="232" y="34" width="112" height="112" rx="20" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="288" cy="76" r="18" fill="#e6f4ea" />
      <path d="M280 76L286 82L297 71" stroke="#1e8e3e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="254" y="110" width="68" height="14" rx="7" fill="#e8f0fe" />
    </svg>
  );
}

export function SecurityShieldSvg({ className = 'w-20 h-20 shrink-0' }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M48 10L18 22V46C18 65.5 30.8 83.2 48 88C65.2 83.2 78 65.5 78 46V22L48 10Z"
        fill="#e6f4ea"
        stroke="#1e8e3e"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M36 48L44 56L61 39"
        stroke="#1e8e3e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DashboardCallSvg({ className = 'w-full max-w-[240px] mx-auto animate-float-slow' }) {
  return (
    <svg
      viewBox="0 0 280 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="20" y="16" width="240" height="118" rx="16" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <rect x="34" y="30" width="136" height="90" rx="10" fill="#f1f3f4" />
      <circle cx="102" cy="68" r="18" fill="#e8f0fe" />
      <circle cx="102" cy="63" r="6" fill="#1a73e8" />
      <path d="M90 79C90 73.5 95.4 70 102 70C108.6 70 114 73.5 114 79" fill="#1a73e8" />
      <rect x="184" y="34" width="62" height="12" rx="6" fill="#e8f0fe" />
      <rect x="184" y="54" width="48" height="10" rx="5" fill="#e8eaed" />
      <rect x="184" y="74" width="62" height="12" rx="6" fill="#e6f4ea" />
      <rect x="184" y="94" width="44" height="10" rx="5" fill="#e8eaed" />
    </svg>
  );
}

export function AboutTeamSvg({ className = 'w-full max-w-xs mx-auto animate-float-slow' }) {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="110" r="82" stroke="#dadce0" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="160" cy="110" r="52" stroke="#e8f0fe" strokeWidth="2" />
      <circle cx="160" cy="110" r="24" fill="#1a73e8" />
      <path d="M150 110H170M160 100V120" stroke="white" strokeWidth="2.5" strokeLinecap="round" />

      <circle cx="88" cy="64" r="22" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="88" cy="64" r="10" fill="#e8f0fe" />
      <circle cx="232" cy="64" r="22" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="232" cy="64" r="10" fill="#e6f4ea" />
      <circle cx="88" cy="156" r="22" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="88" cy="156" r="10" fill="#fef7e0" />
      <circle cx="232" cy="156" r="22" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <circle cx="232" cy="156" r="10" fill="#fce8e6" />
    </svg>
  );
}

export function FeaturesStageSvg({ className = 'w-full max-w-sm mx-auto animate-float-slow' }) {
  return (
    <svg
      viewBox="0 0 360 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="24" y="20" width="312" height="170" rx="20" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <rect x="42" y="38" width="186" height="106" rx="12" fill="#f1f3f4" />
      <circle cx="135" cy="84" r="22" fill="#e8f0fe" />
      <circle cx="135" cy="78" r="8" fill="#1a73e8" />
      <path d="M120 98C120 91 126.7 87 135 87C143.3 87 150 91 150 98" fill="#1a73e8" />
      <rect x="242" y="38" width="76" height="50" rx="10" fill="#e8f0fe" />
      <rect x="242" y="96" width="76" height="48" rx="10" fill="#e6f4ea" />
      {/* Captions bar */}
      <rect x="74" y="156" width="212" height="18" rx="9" fill="#202124" />
      <rect x="92" y="162" width="176" height="6" rx="3" fill="#8ab4f8" />
    </svg>
  );
}

export function ContactWaveSvg({ className = 'w-full max-w-[220px] mx-auto animate-float-slow' }) {
  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="24" y="28" width="192" height="110" rx="18" fill="#ffffff" stroke="#dadce0" strokeWidth="2" />
      <path
        d="M36 44L120 96L204 44"
        stroke="#1a73e8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="192" cy="36" r="14" fill="#e6f4ea" stroke="#1e8e3e" strokeWidth="2" />
      <path d="M186 36L190 40L198 32" stroke="#1e8e3e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
