const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const left = (i * 29.7) % 100;
  const size = 3 + ((i * 7) % 5);
  const duration = 12 + ((i * 3.1) % 12);
  const delay = -((i * 1.9) % 18);
  const opacity = 0.35 + ((i * 11) % 45) / 100;
  const drift = i % 2 === 0 ? 1 : -1;

  return { id: i, left, size, duration, delay, opacity, drift };
});

const CRYSTALS = [
  { id: "c1", left: 8, size: 16, duration: 24, delay: -4, opacity: 0.32, drift: 22 },
  { id: "c2", left: 21, size: 12, duration: 28, delay: -14, opacity: 0.26, drift: -18 },
  { id: "c3", left: 36, size: 18, duration: 26, delay: -9, opacity: 0.28, drift: 20 },
  { id: "c4", left: 52, size: 14, duration: 30, delay: -21, opacity: 0.24, drift: -16 },
  { id: "c5", left: 68, size: 16, duration: 25, delay: -6, opacity: 0.3, drift: 24 },
  { id: "c6", left: 82, size: 13, duration: 29, delay: -17, opacity: 0.26, drift: -20 },
  { id: "c7", left: 93, size: 15, duration: 27, delay: -11, opacity: 0.28, drift: -14 },
  { id: "c8", left: 15, size: 11, duration: 32, delay: -25, opacity: 0.22, drift: 16 },
  { id: "c9", left: 61, size: 12, duration: 31, delay: -19, opacity: 0.24, drift: -22 },
  { id: "c10", left: 45, size: 15, duration: 28, delay: -2, opacity: 0.25, drift: 18 },
];

function SnowflakeCrystal() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 12 12)`}>
          <line
            x1="12"
            y1="2"
            x2="12"
            y2="22"
            stroke="#E8F3FB"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <polyline
            points="9.5,5.5 12,8 14.5,5.5"
            stroke="#E8F3FB"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="9.5,18.5 12,16 14.5,18.5"
            stroke="#E8F3FB"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}

export default function Snowfall() {
  return (
    <div
      className="snowfall-layer pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            "--snow-drift": `${flake.drift * (14 + (flake.id % 16))}px`,
          }}
        />
      ))}

      {CRYSTALS.map((crystal) => (
        <span
          key={crystal.id}
          className="snowflake-crystal"
          style={{
            left: `${crystal.left}%`,
            width: `${crystal.size}px`,
            height: `${crystal.size}px`,
            opacity: crystal.opacity,
            animationDuration: `${crystal.duration}s`,
            animationDelay: `${crystal.delay}s`,
            "--snow-drift": `${crystal.drift}px`,
          }}
        >
          <SnowflakeCrystal />
        </span>
      ))}
    </div>
  );
}
