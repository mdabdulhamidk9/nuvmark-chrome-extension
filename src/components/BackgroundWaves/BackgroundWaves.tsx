export function BackgroundWaves() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Top-right soft mint organic wave */}
      <svg
        viewBox="0 0 1440 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute top-0 right-0 w-full min-w-[1100px] h-[440px] opacity-95 dark:opacity-25"
        preserveAspectRatio="none"
      >
        <path
          d="M420 0H1440V320C1320 270 1190 220 1050 235C890 252 800 370 630 330C510 302 470 140 420 0Z"
          fill="url(#wave-top-1)"
        />
        <path
          d="M780 0H1440V265C1340 205 1230 145 1090 175C940 208 870 120 780 0Z"
          fill="url(#wave-top-2)"
        />
        <path
          d="M280 280C440 220 560 155 710 185C845 212 965 130 1140 90C1270 60 1370 85 1440 120V0H280V280Z"
          fill="url(#wave-top-3)"
          opacity="0.55"
        />
        <defs>
          <linearGradient id="wave-top-1" x1="1440" y1="0" x2="480" y2="340" gradientUnits="userSpaceOnUse">
            <stop stopColor="#BCEEE0" />
            <stop offset="0.55" stopColor="#DDF5EC" />
            <stop offset="1" stopColor="#F2F7F7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wave-top-2" x1="1400" y1="0" x2="820" y2="260" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A9E6D4" stopOpacity="0.85" />
            <stop offset="1" stopColor="#DDF5EC" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="wave-top-3" x1="1380" y1="0" x2="400" y2="260" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C9F0E4" />
            <stop offset="1" stopColor="#E9F7F3" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom-left & bottom-right soft mint glow waves */}
      <svg
        viewBox="0 0 1440 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 left-0 w-full min-w-[1000px] h-[280px] opacity-90 dark:opacity-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0 160C140 210 260 280 420 260C590 238 690 140 880 185C1080 232 1260 155 1440 90V360H0V160Z"
          fill="url(#wave-bot-1)"
        />
        <path
          d="M0 245C190 185 330 275 510 300C690 325 810 260 980 280C1150 300 1320 235 1440 190V360H0V245Z"
          fill="url(#wave-bot-2)"
        />
        <defs>
          <linearGradient id="wave-bot-1" x1="0" y1="360" x2="1440" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A9E8D5" stopOpacity="0.85" />
            <stop offset="0.45" stopColor="#D8F3EA" stopOpacity="0.45" />
            <stop offset="1" stopColor="#BEEFE0" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id="wave-bot-2" x1="0" y1="240" x2="1200" y2="360" gradientUnits="userSpaceOnUse">
            <stop stopColor="#94E0CA" stopOpacity="0.7" />
            <stop offset="0.6" stopColor="#D9F4EC" stopOpacity="0.25" />
            <stop offset="1" stopColor="#A5E5D2" stopOpacity="0.65" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
