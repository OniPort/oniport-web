import React from 'react';

export default function OniPortLogo({ theme = 'dark', size = 'md' }) {
  const isDark = theme === 'dark';
  const heightClass = size === 'lg' ? 'h-12' : size === 'sm' ? 'h-8' : 'h-9';

  const primaryStroke = isDark ? '#34d399' : '#059669';
  const secondaryStroke = isDark ? '#ffffff' : '#0f172a';
  const textFill = isDark ? '#ffffff' : '#0f172a';
  const accentFill = isDark ? '#34d399' : '#059669';
  const nodeCore = isDark ? '#020617' : '#ffffff';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${heightClass} w-auto shrink-0`}
        aria-hidden="true"
      >
        {/* Outer Cloud Silhouette */}
        <path
          d="M17.5 38H47.5C53.299 38 58 33.299 58 27.5C58 22.025 53.809 17.529 48.458 17.044C46.798 10.692 41.028 6 34.15 6C26.906 6 20.892 11.213 19.635 18.095C18.943 17.873 18.206 17.75 17.44 17.75C12.226 17.75 8 21.976 8 27.19C8 33.16 12.253 38 17.5 38Z"
          stroke={primaryStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inner Port Ring */}
        <circle
          cx="33"
          cy="24.5"
          r="9.5"
          stroke={secondaryStroke}
          strokeWidth="2.6"
        />

        {/* Circuit Traces & Port Pins */}
        <line x1="33" y1="15" x2="33" y2="10.5" stroke={primaryStroke} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="33" cy="10.5" r="2.1" fill={accentFill} />

        <line x1="42.5" y1="24.5" x2="48" y2="24.5" stroke={primaryStroke} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="48" cy="24.5" r="2.1" fill={accentFill} />

        <line x1="23.5" y1="24.5" x2="18" y2="24.5" stroke={primaryStroke} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="18" cy="24.5" r="2.1" fill={accentFill} />

        {/* Center Port Core */}
        <circle
          cx="33"
          cy="24.5"
          r="3.6"
          fill={nodeCore}
          stroke={primaryStroke}
          strokeWidth="2.4"
        />
      </svg>

      <div className="flex items-baseline tracking-tight font-extrabold text-xl">
        <span style={{ color: textFill }}>Oni</span>
        <span style={{ color: accentFill }}>Port</span>
        <span
          style={{ color: textFill }}
          className="text-[10px] font-semibold ml-0.5 -translate-y-2 inline-block opacity-75"
        >
          TM
        </span>
      </div>
    </div>
  );
}