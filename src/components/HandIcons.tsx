import React from 'react';

export function LeafStampSeal({
  className = '',
  label = 'LEAF RECEIPT',
  sublabel = 'WFN DATA',
  color = 'var(--print)',
}: {
  className?: string;
  label?: string;
  sublabel?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <path id="stamp-top-arc" d="M 18 60 A 42 42 0 0 1 102 60" />
        <path id="stamp-bot-arc" d="M 18 60 A 42 42 0 0 0 102 60" />
      </defs>
      <circle cx="60" cy="60" r="54" stroke={color} strokeWidth="2.5" strokeDasharray="6 3" />
      <circle cx="60" cy="60" r="35" stroke={color} strokeWidth="1.6" />
      <path
        d="M44 74C44 55 57 42 75 42C75 60 62 72 44 74Z"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M44 74L66 52" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M55 62L53 53" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M55 62L64 63" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <text
        fill={color}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.8"
        fontFamily="Hind, sans-serif"
      >
        <textPath href="#stamp-top-arc" startOffset="50%" textAnchor="middle">
          {label}
        </textPath>
      </text>
      <text
        fill={color}
        fontSize="8"
        fontWeight="700"
        letterSpacing="1.8"
        fontFamily="Hind, sans-serif"
      >
        <textPath href="#stamp-bot-arc" startOffset="50%" textAnchor="middle">
          {sublabel}
        </textPath>
      </text>
    </svg>
  );
}

export function HandLeafIcon({
  className = 'w-5 h-5',
  color = 'currentColor',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 19C5 11.5 10.5 5 19 5C19 13 13 19 5 19Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 19L15 9" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function HandBucketSvg({
  fillRatio = 1,
  className = 'w-9 h-11',
  delayMs = 0,
}: {
  fillRatio: number;
  className?: string;
  delayMs?: number;
}) {
  const clamped = Math.max(0, Math.min(1, fillRatio));
  const liquidHeight = 25 * clamped;
  const liquidY = 39 - liquidHeight;

  return (
    <svg viewBox="0 0 40 46" className={className} fill="none" aria-hidden="true">
      {/* Handle */}
      <path
        d="M8 14C8 6.5 32 6.5 32 14"
        stroke="var(--print)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Water fill clipped neatly inside bucket trapezoid */}
      <clipPath id={`bucket-clip-${Math.round(clamped * 100)}-${delayMs}`}>
        <path d="M6.5 14H33.5L29.5 39.5H10.5L6.5 14Z" />
      </clipPath>
      <rect
        x="4"
        y={liquidY}
        width="32"
        height={liquidHeight + 2}
        fill="var(--ink)"
        fillOpacity="0.72"
        clipPath={`url(#bucket-clip-${Math.round(clamped * 100)}-${delayMs})`}
      />
      {clamped > 0.08 && (
        <path
          d={`M8 ${liquidY + 1} Q 20 ${liquidY - 1.5} 32 ${liquidY + 1}`}
          stroke="#F6DCD6"
          strokeWidth="1"
          strokeOpacity="0.7"
          clipPath={`url(#bucket-clip-${Math.round(clamped * 100)}-${delayMs})`}
        />
      )}
      {/* Bucket body */}
      <path
        d="M6 14H34L30 40H10L6 14Z"
        stroke="var(--print)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Rim */}
      <path
        d="M4.5 14H35.5"
        stroke="var(--print)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PenScribbleSvg({ className = 'w-48 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 44 C26 14, 40 52, 54 26 C66 8, 78 52, 92 24 C104 10, 118 48, 134 26 C148 12, 162 48, 178 26 C188 16, 198 38, 208 28"
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="scribble-animate"
      />
      <path
        d="M14 52 H206"
        stroke="var(--print)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeOpacity="0.45"
      />
    </svg>
  );
}

export function MarginQuestionDoodle({ className = 'w-10 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 60" className={className} fill="none" aria-hidden="true">
      <path
        d="M11 19C11 10 32 8 33 19C34 28 22 29 22 39"
        stroke="var(--stamp)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="22" cy="50" r="3" fill="var(--stamp)" />
    </svg>
  );
}

export function ScissorIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="6.5" cy="7.5" r="2.8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="6.5" cy="16.5" r="2.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 9.5L20 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 14.5L20 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function TalkingLeafCharacter({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 50C12 27 28 10 52 10C52 34 36 50 12 50Z"
        fill="#1F5C46"
        stroke="#174434"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 50L40 22" stroke="#F6DCD6" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.65" />
      {/* Friendly little eyes & smile */}
      <circle cx="31" cy="29" r="2.2" fill="#F6DCD6" />
      <circle cx="39" cy="31" r="2.2" fill="#F6DCD6" />
      <path
        d="M31 36.5C33.5 39 36.5 39 38.5 36.5"
        stroke="#F6DCD6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M12 50L6 56" stroke="#1F5C46" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function StampBadge({
  text,
  subtext,
  variant = 'green',
  className = '',
}: {
  text: string;
  subtext?: string;
  variant?: 'green' | 'red';
  className?: string;
}) {
  const color = variant === 'red' ? 'var(--stamp)' : 'var(--print)';
  return (
    <div
      className={`inline-flex flex-col items-center justify-center px-3.5 py-2 border-2 border-dashed select-none ${className}`}
      style={{
        color,
        borderColor: color,
        transform: 'rotate(-5deg)',
      }}
      aria-label={`${text}${subtext ? ` ${subtext}` : ''}`}
    >
      <span className="font-ui font-bold text-xs tracking-[0.14em] uppercase leading-tight">
        {text}
      </span>
      {subtext && (
        <span className="font-ui font-semibold text-[10px] tracking-[0.12em] uppercase mt-0.5 leading-none opacity-85">
          {subtext}
        </span>
      )}
    </div>
  );
}

export function HandShowerDropSvg({ className = 'w-6 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 36" className={className} fill="none" aria-hidden="true">
      <path
        d="M14 4 C14 4 4 17 4 23 C4 28.5 8.5 32 14 32 C19.5 32 24 28.5 24 23 C24 17 14 4 14 4 Z"
        fill="var(--ink)"
        fillOpacity="0.65"
        stroke="var(--print)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10 21 C10 24.5 11.5 27 14 27.5"
        stroke="#FBF1EE"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HandGlassSvg({ className = 'w-6 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 36" className={className} fill="none" aria-hidden="true">
      <rect x="5" y="13" width="18" height="17" fill="var(--ink)" fillOpacity="0.58" />
      <path
        d="M4 6 H24 L21 31 H7 L4 6 Z"
        stroke="var(--print)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M6 13 H22" stroke="#FBF1EE" strokeWidth="1.2" strokeOpacity="0.8" />
    </svg>
  );
}

