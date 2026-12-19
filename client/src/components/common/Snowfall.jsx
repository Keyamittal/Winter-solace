const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const left = (i * 29.7) % 100;
  const size = 3 + ((i * 7) % 5);
  const duration = 12 + ((i * 3.1) % 12);
  const delay = -((i * 1.9) % 18);
  const opacity = 0.35 + ((i * 11) % 45) / 100;
  const drift = i % 2 === 0 ? 1 : -1;

  return { id: i, left, size, duration, delay, opacity, drift };
});

export default function Snowfall() {
  return (
    <div
      className="snowfall-layer pointer-events-none fixed inset-0 z-40 overflow-hidden"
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
    </div>
  );
}
