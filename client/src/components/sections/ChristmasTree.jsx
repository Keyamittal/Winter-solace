import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

// 18 ornament slots across 6 lush pine tiers
const ORNAMENT_SLOTS = [
  { x: 250, y: 108, color: "#C85A38", type: "star" },
  { x: 224, y: 146, color: "#E6B85C", type: "bauble" },
  { x: 276, y: 150, color: "#D16955", type: "heart" },
  { x: 204, y: 194, color: "#E6B85C", type: "bauble" },
  { x: 250, y: 188, color: "#B84735", type: "bauble" },
  { x: 296, y: 196, color: "#5E9176", type: "star" },
  { x: 182, y: 242, color: "#D16955", type: "heart" },
  { x: 226, y: 236, color: "#E6B85C", type: "bauble" },
  { x: 272, y: 240, color: "#C85A38", type: "bauble" },
  { x: 318, y: 244, color: "#E6B85C", type: "star" },
  { x: 162, y: 292, color: "#5E9176", type: "bauble" },
  { x: 206, y: 296, color: "#C85A38", type: "heart" },
  { x: 250, y: 290, color: "#E6B85C", type: "bauble" },
  { x: 294, y: 296, color: "#D16955", type: "star" },
  { x: 338, y: 292, color: "#B84735", type: "bauble" },
  { x: 148, y: 344, color: "#E6B85C", type: "bauble" },
  { x: 250, y: 346, color: "#D16955", type: "heart" },
  { x: 352, y: 344, color: "#5E9176", type: "star" },
];

const SCENE_SNOWFLAKES = [
  { x: 48, y: 74, r: 2.2, o: 0.75 },
  { x: 96, y: 124, r: 1.8, o: 0.6 },
  { x: 142, y: 56, r: 2.6, o: 0.8 },
  { x: 184, y: 92, r: 1.6, o: 0.5 },
  { x: 324, y: 66, r: 2.4, o: 0.78 },
  { x: 382, y: 112, r: 1.9, o: 0.62 },
  { x: 438, y: 52, r: 2.8, o: 0.82 },
  { x: 472, y: 146, r: 2.1, o: 0.7 },
  { x: 416, y: 214, r: 1.7, o: 0.55 },
  { x: 64, y: 224, r: 2.0, o: 0.6 },
  { x: 108, y: 310, r: 1.6, o: 0.45 },
  { x: 456, y: 284, r: 2.3, o: 0.65 },
  { x: 488, y: 344, r: 1.8, o: 0.5 },
  { x: 26, y: 162, r: 2.0, o: 0.55 },
];

function KindnessOrnament({ slot, event, isActive, onSelect }) {
  const isLit = Boolean(event);
  const fill = isLit ? slot.color : "#7B93A3";
  const ring = isActive ? "#FFF7DC" : isLit ? "rgba(255,255,255,0.9)" : "rgba(220,234,244,0.35)";
  const scale = isActive ? 1.28 : isLit ? 1.08 : 0.82;

  return (
    <g
      transform={`translate(${slot.x}, ${slot.y})`}
      role={isLit ? "button" : undefined}
      tabIndex={isLit ? 0 : -1}
      aria-label={isLit ? event.label : "Unlit kindness ornament"}
      onClick={() => isLit && onSelect(event)}
      onMouseEnter={() => isLit && onSelect(event)}
      onKeyDown={(e) => {
        if (isLit && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect(event);
        }
      }}
      className={isLit ? "cursor-pointer outline-none" : "cursor-default"}
      style={{ opacity: isLit ? 1 : 0.42 }}
    >
      <title>
        {isLit ? event.label : "Complete a verified delivery to light this ornament"}
      </title>

      <line x1="0" y1="-16" x2="0" y2="-8" stroke="#E6D2A2" strokeWidth="1.2" opacity={isLit ? 0.9 : 0.35} />

      <g transform={`scale(${scale})`} style={{ transition: "transform 180ms ease" }}>
        {isLit && isActive && (
          <circle cx="0" cy="1" r="15" fill="#FDE6A8" opacity="0.55" />
        )}

        {slot.type === "star" ? (
          <>
            <polygon
              points="0,-10 3,-3.2 10,-2.2 4.8,2.4 6.2,9.6 0,5.8 -6.2,9.6 -4.8,2.4 -10,-2.2 -3,-3.2"
              fill={fill}
              stroke={ring}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {isLit && <circle cx="-2" cy="-2" r="1.4" fill="#FFFFFF" opacity="0.72" />}
          </>
        ) : slot.type === "heart" ? (
          <>
            <path
              d="M0 8.8 C-9 2.6 -10.5 -4.6 -5.3 -7.4 C-2.6 -8.6 -0.6 -6.6 0 -4.8 C0.6 -6.6 2.6 -8.6 5.3 -7.4 C10.5 -4.6 9 2.6 0 8.8 Z"
              fill={fill}
              stroke={ring}
              strokeWidth="1.3"
            />
            {isLit && <circle cx="-3" cy="-3.2" r="1.3" fill="#FFFFFF" opacity="0.65" />}
          </>
        ) : (
          <>
            <rect x="-3" y="-10.5" width="6" height="3.2" rx="1" fill="#E6C275" opacity={isLit ? 1 : 0.45} />
            <circle cx="0" cy="1" r="8.8" fill={fill} stroke={ring} strokeWidth="1.4" />
            <ellipse
              cx="-2.8"
              cy="-2.2"
              rx="2.6"
              ry="1.6"
              transform="rotate(-32 -2.8 -2.2)"
              fill="#FFFFFF"
              opacity={isLit ? "0.7" : "0.18"}
            />
          </>
        )}
      </g>
    </g>
  );
}

// Only live acts created from go-live onward light up the tree
const LIVE_START_AT = "2026-12-20T10:35:00.000Z";

export default function ChristmasTree() {
  const { user } = useAuth();
  const [liveOrnaments, setLiveOrnaments] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;

    const loadImpact = () => {
      api
        .getImpact()
        .then((res) => {
          if (!active) return;
          const list = (Array.isArray(res?.ornaments) ? res.ornaments : []).filter(
            (e) =>
              e &&
              e.isDemo !== true &&
              !String(e.id || "").includes("_demo_") &&
              String(e.createdAt || "") >= LIVE_START_AT
          );
          setLiveOrnaments(list);
        })
        .catch(() => {
          if (active) setLiveOrnaments([]);
        });
    };

    loadImpact();
    const timer = setInterval(loadImpact, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const displayOrnaments = user
    ? [
        {
          id: "login_welcome",
          label: "Welcome! You have successfully logged in.",
          isLoginOrnament: true,
        },
        ...liveOrnaments,
      ]
    : liveOrnaments;

  useEffect(() => {
    setSelected((prev) => {
      if (prev && displayOrnaments.some((item) => item.id === prev.id)) {
        return prev;
      }
      return displayOrnaments.length > 0 ? displayOrnaments[0] : null;
    });
  }, [user?.id, liveOrnaments]);

  const hasLitActs = displayOrnaments.length > 0;

  return (
    <section className="relative py-16 md:py-24 px-6 sm:px-8 lg:px-12 overflow-x-clip">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        <span className="text-xs sm:text-sm tracking-[0.22em] uppercase font-bold text-[#8EC2E6]">
          Christmas Tree of Kindness
        </span>

        <h2 className="font-['Playfair_Display'] text-3xl sm:text-5xl md:text-6xl text-[#EEF5FB] mt-3 leading-tight max-w-3xl">
          Every kind act lights{" "}
          <span className="italic text-[#7EB8E2]">one more decoration.</span>
        </h2>

        {/* Full Christmas Scene: 6-tier evergreen tree, twinkling lights, gifts, snowflakes & Santa */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="relative w-full max-w-[660px] mt-6 md:mt-8"
        >
          <svg
            viewBox="0 0 520 465"
            className="w-full h-auto drop-shadow-[0_24px_38px_rgba(12,24,36,0.35)]"
            aria-label="Christmas Tree of Kindness decorated with ornaments for each verified act of kindness"
          >
            <defs>
              <linearGradient id="pineTier1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#568C6D" />
                <stop offset="100%" stopColor="#2A533E" />
              </linearGradient>
              <linearGradient id="pineTier2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#467A5C" />
                <stop offset="100%" stopColor="#214533" />
              </linearGradient>
              <linearGradient id="pineTier3" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#39684D" />
                <stop offset="100%" stopColor="#1A392A" />
              </linearGradient>
              <linearGradient id="pineTier4" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2D573F" />
                <stop offset="100%" stopColor="#142B20" />
              </linearGradient>
              <radialGradient id="starAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE69A" stopOpacity={hasLitActs ? "0.95" : "0.28"} />
                <stop offset="55%" stopColor="#E6B85C" stopOpacity={hasLitActs ? "0.4" : "0.1"} />
                <stop offset="100%" stopColor="#E6B85C" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#DCE8F2" />
              </linearGradient>
            </defs>

            {/* Drifting snowflakes in the scene */}
            {SCENE_SNOWFLAKES.map((s, i) => (
              <g key={i} opacity={s.o}>
                <circle cx={s.x} cy={s.y} r={s.r} fill="#EEF6FC" />
                {s.r > 2.2 && (
                  <path
                    d={`M${s.x - 5} ${s.y} L${s.x + 5} ${s.y} M${s.x} ${s.y - 5} L${s.x} ${s.y + 5}`}
                    stroke="#EEF6FC"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}

            {/* Soft snowy drift under the tree and Santa */}
            <ellipse cx="260" cy="428" rx="236" ry="30" fill="url(#snowGround)" opacity="0.96" />
            <ellipse cx="250" cy="404" rx="116" ry="12" fill="#B5C9D8" opacity="0.42" />
            <ellipse cx="98" cy="410" rx="44" ry="8" fill="#B5C9D8" opacity="0.35" />

            {/* Tree trunk */}
            <rect x="228" y="366" width="44" height="50" rx="6" fill="#5D3E2E" />
            <rect x="233" y="366" width="13" height="50" rx="3" fill="#7B5440" opacity="0.58" />

            {/* Layer 6 (Bottom-most wide tier) */}
            <path
              d="M250 250 L96 372 Q134 385 172 368 Q212 387 250 372 Q288 387 328 368 Q366 385 404 372 Z"
              fill="url(#pineTier4)"
            />
            <path
              d="M108 365 Q134 376 160 364 Q134 358 108 365 Z M184 372 Q214 384 242 370 Q214 364 184 372 Z M268 370 Q296 384 324 368 Q296 363 268 370 Z M344 365 Q370 376 394 364 Q370 358 344 365 Z"
              fill="#F1F7FB"
              opacity="0.9"
            />

            {/* Layer 5 */}
            <path
              d="M250 206 L116 324 Q152 336 186 320 Q218 338 250 322 Q282 338 314 320 Q348 336 384 324 Z"
              fill="url(#pineTier3)"
            />
            <path
              d="M126 318 Q152 328 176 316 Q152 311 126 318 Z M202 324 Q230 335 258 320 Q230 314 202 324 Z M324 318 Q350 328 374 316 Q350 310 324 318 Z"
              fill="#F5F9FC"
              opacity="0.92"
            />

            {/* Layer 4 */}
            <path
              d="M250 162 L138 274 Q170 286 200 272 Q226 286 250 274 Q274 286 300 272 Q330 286 362 274 Z"
              fill="url(#pineTier2)"
            />
            <path
              d="M148 268 Q174 278 196 266 Q172 261 148 268 Z M304 268 Q328 278 352 266 Q328 261 304 268 Z"
              fill="#F6FAFD"
              opacity="0.92"
            />

            {/* Layer 3 */}
            <path
              d="M250 122 L160 226 Q188 236 214 224 Q250 238 286 224 Q312 236 340 226 Z"
              fill="url(#pineTier2)"
            />
            <path
              d="M170 220 Q192 229 212 218 Q190 214 170 220 Z M288 218 Q308 229 330 220 Q308 214 288 218 Z"
              fill="#F8FBFE"
              opacity="0.92"
            />

            {/* Layer 2 */}
            <path
              d="M250 86 L180 178 Q206 188 230 176 Q250 186 270 176 Q294 188 320 178 Z"
              fill="url(#pineTier1)"
            />
            <path
              d="M190 172 Q212 181 230 170 Q210 166 190 172 Z M270 170 Q288 181 310 172 Q288 166 270 170 Z"
              fill="#FFFFFF"
              opacity="0.92"
            />

            {/* Layer 1 (Top crown) */}
            <path
              d="M250 50 L204 134 Q226 142 250 132 Q274 142 296 134 Z"
              fill="url(#pineTier1)"
            />
            <path
              d="M214 129 Q232 136 248 127 Q230 124 214 129 Z M252 127 Q268 136 286 129 Q268 124 252 127 Z"
              fill="#FFFFFF"
              opacity="0.94"
            />

            {/* Warm golden garland swags */}
            <path
              d="M218 118 Q250 138 282 118 M194 164 Q250 188 306 164 M172 212 Q250 242 328 210 M148 262 Q250 296 352 258 M124 316 Q250 350 376 312"
              fill="none"
              stroke="#E6C275"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={hasLitActs ? "0.82" : "0.35"}
            />

            {/* Subtle still background stars in the night sky */}
            {[
              [62, 44],
              [122, 86],
              [392, 58],
              [454, 96],
              [466, 206],
            ].map(([sx, sy], i) => (
              <circle
                key={`bg-star-${i}`}
                cx={sx}
                cy={sy}
                r="1.8"
                fill="#E8F2FA"
                opacity="0.55"
              />
            ))}

            {/* Glowing star topper (bright gold only when live acts are lit) */}
            <circle cx="250" cy="40" r="28" fill="url(#starAura)" />
            <polygon
              points="250,10 257.5,29 278,30.5 262.5,43.5 267.5,63 250,52 232.5,63 237.5,43.5 222,30.5 242.5,29"
              fill={hasLitActs ? "#F5C963" : "#A6B9C7"}
              stroke={hasLitActs ? "#FFF6D6" : "#D4E1EA"}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Wrapped gifts nestled around the tree */}
            <g>
              {/* Left-center gift */}
              <rect x="148" y="384" width="44" height="34" rx="4" fill="#B85D3B" />
              <rect x="166" y="384" width="7" height="34" fill="#F2D28B" />
              <rect x="148" y="398" width="44" height="6" fill="#F2D28B" />
              <path d="M169.5 384 C160 372 154 378 169.5 384 C185 378 179 372 169.5 384 Z" fill="#F2D28B" />

              {/* Small gold gift */}
              <rect x="198" y="394" width="32" height="24" rx="3" fill="#E6B85C" />
              <rect x="211" y="394" width="6" height="24" fill="#B85D3B" />
              <rect x="198" y="403" width="32" height="5" fill="#B85D3B" />

              {/* Right green gift */}
              <rect x="282" y="384" width="52" height="36" rx="4" fill="#4A6B57" />
              <rect x="304" y="384" width="7" height="36" fill="#FAF7F0" />
              <rect x="282" y="399" width="52" height="6" fill="#FAF7F0" />
              <path d="M307.5 384 C296 371 291 378 307.5 384 C324 378 319 371 307.5 384 Z" fill="#FAF7F0" />

              {/* Right coral gift */}
              <rect x="340" y="394" width="34" height="26" rx="4" fill="#D16955" />
              <rect x="354" y="394" width="6" height="26" fill="#FFE69A" />
              <rect x="340" y="404" width="34" height="5" fill="#FFE69A" />

              {/* Far right cream gift */}
              <rect x="380" y="400" width="28" height="20" rx="3" fill="#8BB2CC" />
              <rect x="391" y="400" width="6" height="20" fill="#FFFFFF" />
              <rect x="380" y="408" width="28" height="4" fill="#FFFFFF" />
            </g>

            {/* Cozy Santa standing beside the tree with his gift sack */}
            <g transform="translate(96, 300)">
              {/* Toy sack behind Santa */}
              <ellipse cx="-26" cy="84" rx="22" ry="26" fill="#8C5A3C" />
              <path d="M-36 60 Q-26 50 -16 60 L-22 66 L-30 66 Z" fill="#B87A52" />
              <path d="M-31 64 Q-26 68 -21 64" stroke="#E6B85C" strokeWidth="2.5" fill="none" />

              {/* Boots */}
              <ellipse cx="-10" cy="108" rx="10" ry="6" fill="#1D2D35" />
              <ellipse cx="12" cy="108" rx="10" ry="6" fill="#1D2D35" />

              {/* Red coat body */}
              <path
                d="M-24 54 Q-28 96 -18 104 L20 104 Q30 96 24 54 Z"
                fill="#C84B31"
              />
              {/* Coat white trim */}
              <rect x="-20" y="96" width="42" height="9" rx="4" fill="#FAF7F0" />
              <rect x="-3" y="54" width="8" height="42" rx="3" fill="#FAF7F0" />

              {/* Belt & gold buckle */}
              <rect x="-23" y="76" width="48" height="8" rx="2" fill="#1D2D35" />
              <rect x="-5" y="74" width="12" height="12" rx="2" fill="none" stroke="#F5C963" strokeWidth="2.8" />

              {/* Waving right arm toward the tree */}
              <path d="M22 60 Q40 46 38 30" stroke="#C84B31" strokeWidth="12" strokeLinecap="round" fill="none" />
              <circle cx="38" cy="27" r="6.5" fill="#1D2D35" />

              {/* Left arm holding sack */}
              <path d="M-22 62 Q-34 72 -30 82" stroke="#C84B31" strokeWidth="11" strokeLinecap="round" fill="none" />
              <circle cx="-30" cy="83" r="6" fill="#1D2D35" />

              {/* Face */}
              <circle cx="1" cy="36" r="16" fill="#F6D0B4" />
              {/* Rosy cheeks */}
              <circle cx="-6" cy="39" r="3" fill="#E5988B" opacity="0.65" />
              <circle cx="8" cy="39" r="3" fill="#E5988B" opacity="0.65" />
              {/* Eyes */}
              <circle cx="-4" cy="33" r="1.9" fill="#1D2D35" />
              <circle cx="6" cy="33" r="1.9" fill="#1D2D35" />

              {/* Fluffy white beard & mustache */}
              <path
                d="M-16 40 Q-18 64 1 68 Q20 64 18 40 Q10 46 1 44 Q-8 46 -16 40 Z"
                fill="#FFFFFF"
              />
              <path
                d="M-9 41 Q-3 46 1 42 Q5 46 11 41"
                stroke="#E5EEF4"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
              {/* Little nose */}
              <circle cx="1" cy="38" r="2.6" fill="#DE8F7A" />

              {/* Red Santa hat */}
              <path d="M-15 26 Q0 2 22 14 L26 24 Q12 18 17 26 Z" fill="#C84B31" />
              <rect x="-17" y="21" width="36" height="8" rx="4" fill="#FFFFFF" />
              <circle cx="26" cy="24" r="5" fill="#FFFFFF" />
            </g>

            {/* All 18 ornament slots stay visible; only login + live verified acts light up */}
            {ORNAMENT_SLOTS.map((slot, idx) => {
              const event = displayOrnaments[idx] || null;
              const isActive = Boolean(
                event && selected && selected.id === event.id
              );
              return (
                <KindnessOrnament
                  key={event?.id || `slot-${idx}`}
                  slot={slot}
                  event={event}
                  isActive={isActive}
                  onSelect={setSelected}
                />
              );
            })}
          </svg>
        </motion.div>

        {/* Live status text under the tree */}
        {selected ? (
          <div className="mt-4 inline-flex items-center gap-2 text-sm sm:text-base text-[#E6EEF4] font-medium">
            <CheckCircle2 size={17} className="text-[#8FC0A2] shrink-0" />
            <span>
              {displayOrnaments.length}{" "}
              {displayOrnaments.length === 1 ? "ornament" : "ornaments"} lit ·{" "}
              {selected.label}
            </span>
          </div>
        ) : (
          <p className="mt-4 text-sm sm:text-base text-[#C4DAE9]">
            0 ornaments lit so far — log in or complete a delivery to light the
            first ornament.
          </p>
        )}
      </div>
    </section>
  );
}
