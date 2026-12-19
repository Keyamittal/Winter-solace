import { Snowflake } from "lucide-react";

const LIGHT_POSITIONS = [6, 14, 22, 30, 38, 46, 54, 62, 70, 78, 86, 94];

export default function WinterGarland() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full h-7 bg-[#0E1E2B]/95 border-b border-[#8FB7D6]/30 overflow-hidden select-none pointer-events-none"
    >
      {/* Delicate pine & frost vine */}
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        {/* Soft curved evergreen cord */}
        <path
          d="M0 6 Q150 22 300 8 Q450 24 600 8 Q750 24 900 8 Q1050 22 1200 6"
          fill="none"
          stroke="#4F8365"
          strokeWidth="2.2"
          opacity="0.85"
        />
        <path
          d="M0 4 Q150 20 300 6 Q450 22 600 6 Q750 22 900 6 Q1050 20 1200 4"
          fill="none"
          stroke="#C8E1F4"
          strokeWidth="0.9"
          opacity="0.5"
        />
      </svg>

      {/* Tiny warm twinkling winter lights along the garland */}
      {LIGHT_POSITIONS.map((leftPct, i) => (
        <span
          key={leftPct}
          className="tree-fairy-light absolute w-2 h-2 rounded-full"
          style={{
            left: `${leftPct}%`,
            top: i % 2 === 0 ? "11px" : "15px",
            backgroundColor: i % 3 === 0 ? "#FFE69A" : i % 3 === 1 ? "#E69672" : "#B8DEF7",
            boxShadow:
              i % 3 === 0
                ? "0 0 7px rgba(255, 230, 154, 0.9)"
                : i % 3 === 1
                  ? "0 0 7px rgba(230, 150, 114, 0.85)"
                  : "0 0 7px rgba(184, 222, 247, 0.9)",
            animationDelay: `${(i % 5) * 0.45}s`,
          }}
        />
      ))}

      {/* Subtle crystalline snowflakes spaced across */}
      {[10, 26, 42, 58, 74, 90].map((leftPct, i) => (
        <Snowflake
          key={`flake-${leftPct}`}
          size={11}
          className="absolute text-[#D8ECFA]/65"
          style={{
            left: `${leftPct}%`,
            top: i % 2 === 0 ? "8px" : "6px",
          }}
        />
      ))}
    </div>
  );
}
