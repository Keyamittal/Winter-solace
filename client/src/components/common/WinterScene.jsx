export default function WinterScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 overflow-hidden select-none opacity-80"
    >
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-[180px] sm:h-[220px] md:h-[240px] block"
      >
        <defs>
          <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#264C6B" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0E1E2C" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D3C56" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#0B1823" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="mtnSnow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCECF8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#7DA6C7" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="groundDrift" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#23445F" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#09131D" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Distant layered snow-capped mountains */}
        <path
          d="M0 190 L180 78 L310 152 L500 54 L690 156 L860 88 L1040 162 L1230 62 L1440 148 L1440 240 L0 240 Z"
          fill="url(#mtnFar)"
        />
        {/* Delicate moonlit snow caps on distant peaks */}
        <path
          d="M180 78 L142 102 L168 106 L186 96 L208 104 L218 99 Z M500 54 L448 86 L482 94 L506 80 L534 92 L552 84 Z M860 88 L826 110 L852 114 L868 104 L890 112 L898 106 Z M1230 62 L1184 90 L1216 98 L1238 86 L1264 96 L1278 88 Z"
          fill="url(#mtnSnow)"
        />

        {/* Closer pine-lined mountain ridge */}
        <path
          d="M0 168 L140 124 L290 182 L440 118 L640 188 L820 132 L1020 186 L1190 116 L1360 172 L1440 152 L1440 240 L0 240 Z"
          fill="url(#mtnMid)"
        />

        {/* Soft foreground snowbank */}
        <path
          d="M0 202 Q260 174 520 198 T1040 194 T1440 200 L1440 240 L0 240 Z"
          fill="url(#groundDrift)"
        />

        {/* Subtle minimalist steaming coffee / cocoa mug on left drift */}
        <g transform="translate(88, 152)" opacity="0.62">
          {/* Gentle rising steam wisps */}
          <path
            d="M14 -4 C10 -14 20 -20 16 -30"
            fill="none"
            stroke="#CFE4F5"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M25 -6 C21 -16 30 -24 26 -35"
            fill="none"
            stroke="#CFE4F5"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.4"
          />
          {/* Mug body */}
          <rect x="4" y="4" width="30" height="28" rx="3" fill="#B8D2E8" opacity="0.9" />
          {/* Mug handle */}
          <path
            d="M34 10 C43 10 43 24 34 24"
            fill="none"
            stroke="#B8D2E8"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Tiny snowflake stripe on mug */}
          <line x1="4" y1="18" x2="34" y2="18" stroke="#1E415E" strokeWidth="2.5" opacity="0.45" />
          {/* Soft base saucer */}
          <ellipse cx="19" cy="34" rx="20" ry="3.2" fill="#DCECF8" opacity="0.55" />
        </g>

        {/* Subtle minimalist snowman silhouette on right drift */}
        <g transform="translate(1312, 118)" opacity="0.66">
          {/* Snowman base & body */}
          <circle cx="24" cy="64" r="21" fill="#CBE0F0" />
          <circle cx="24" cy="38" r="14.5" fill="#D8E8F5" />
          <circle cx="24" cy="18" r="10.2" fill="#E6F1FA" />

          {/* Simple twig arms */}
          <path
            d="M11 36 L-4 28 M-1 30 L-4 22 M37 36 L52 27 M48 29 L52 21"
            stroke="#3E617D"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Cozy slate-blue scarf */}
          <path
            d="M14 27 Q24 32 34 27"
            fill="none"
            stroke="#2D5A7D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M30 28 L33 44"
            fill="none"
            stroke="#2D5A7D"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Sober top hat */}
          <rect x="13" y="8" width="22" height="2.8" rx="1" fill="#132534" />
          <rect x="17" y="-2" width="14" height="11" rx="1.2" fill="#132534" />
          <rect x="17" y="5.5" width="14" height="2" fill="#8EC2E6" opacity="0.8" />

          {/* Minimal eyes & buttons */}
          <circle cx="20.5" cy="16.5" r="1.2" fill="#132534" />
          <circle cx="27.5" cy="16.5" r="1.2" fill="#132534" />
          <circle cx="24" cy="39" r="1.5" fill="#1C3A52" />
          <circle cx="24" cy="46" r="1.5" fill="#1C3A52" />
          <circle cx="24" cy="59" r="1.5" fill="#1C3A52" />
        </g>

        {/* Sparse minimalist pine trees flanking the ridge */}
        <g fill="#122738" opacity="0.85">
          <polygon points="184,186 170,214 198,214" />
          <polygon points="184,174 173,196 195,196" />
          <polygon points="1240,180 1226,210 1254,210" />
          <polygon points="1240,168 1229,190 1251,190" />
          <polygon points="1266,188 1255,212 1277,212" />
        </g>
      </svg>
    </div>
  );
}
