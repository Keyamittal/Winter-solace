export default function SolaceLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SOLACE snowflake logo"
      className="shrink-0"
    >
      {/* Simple midnight-blue circle with thin frost ring */}
      <circle cx="32" cy="32" r="30" fill="#132534" stroke="#9FC0DA" strokeWidth="1.5" />

      {/* Minimal geometric 6-point snowflake */}
      <g
        transform="translate(32, 32)"
        stroke="#EEF5FB"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="0" y1="-15" x2="0" y2="15" />
        <line x1="-13" y1="-7.5" x2="13" y2="7.5" />
        <line x1="13" y1="-7.5" x2="-13" y2="7.5" />

        {/* Simple outer chevrons */}
        <path d="M-4 -11.5 L0 -7.5 L4 -11.5" />
        <path d="M-4 11.5 L0 7.5 L4 11.5" />

        <path d="M-11.8 -2.4 L-6.5 -3.7 L-7.8 -9" />
        <path d="M11.8 2.4 L6.5 3.7 L7.8 9" />

        <path d="M7.8 -9 L6.5 -3.7 L11.8 -2.4" />
        <path d="M-7.8 9 L-6.5 3.7 L-11.8 2.4" />
      </g>

      {/* Subtle warm-gold center dot */}
      <circle cx="32" cy="32" r="2.6" fill="#E6B85C" />
    </svg>
  );
}
