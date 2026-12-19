import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { api } from "../../services/api";

// Coordinates in SVG viewBox (0 0 420 460) placed directly on the pine boughs
const ORNAMENT_SLOTS = [
  { x: 210, y: 122, color: "#C85A38", type: "bauble" },
  { x: 174, y: 164, color: "#E6B85C", type: "star" },
  { x: 244, y: 168, color: "#D16955", type: "heart" },
  { x: 150, y: 222, color: "#E6B85C", type: "bauble" },
  { x: 209, y: 212, color: "#B84735", type: "bauble" },
  { x: 268, y: 224, color: "#5E9176", type: "star" },
  { x: 124, y: 282, color: "#D16955", type: "heart" },
  { x: 176, y: 274, color: "#E6B85C", type: "bauble" },
  { x: 238, y: 278, color: "#C85A38", type: "bauble" },
  { x: 294, y: 284, color: "#E6B85C", type: "star" },
  { x: 104, y: 342, color: "#5E9176", type: "bauble" },
  { x: 156, y: 344, color: "#C85A38", type: "heart" },
  { x: 210, y: 338, color: "#E6B85C", type: "bauble" },
  { x: 262, y: 346, color: "#D16955", type: "star" },
  { x: 314, y: 342, color: "#B84735", type: "bauble" },
];

const FAIRY_LIGHTS = [
  { cx: 188, cy: 136, delay: "0s" },
  { cx: 232, cy: 142, delay: "0.4s" },
  { cx: 162, cy: 192, delay: "0.8s" },
  { cx: 196, cy: 198, delay: "0.2s" },
  { cx: 234, cy: 196, delay: "1.1s" },
  { cx: 259, cy: 188, delay: "0.6s" },
  { cx: 134, cy: 252, delay: "0.3s" },
  { cx: 172, cy: 258, delay: "0.9s" },
  { cx: 214, cy: 258, delay: "0.1s" },
  { cx: 254, cy: 252, delay: "0.7s" },
  { cx: 284, cy: 244, delay: "1.3s" },
  { cx: 112, cy: 312, delay: "0.5s" },
  { cx: 156, cy: 318, delay: "1.2s" },
  { cx: 202, cy: 320, delay: "0.3s" },
  { cx: 248, cy: 314, delay: "0.8s" },
  { cx: 290, cy: 308, delay: "0.2s" },
  { cx: 318, cy: 300, delay: "1.0s" },
];

function KindnessOrnament({ slot, event, isActive, onSelect }) {
  const isLit = Boolean(event);
  const fill = isLit ? slot.color : "#8EA0A8";
  const ring = isActive ? "#FFF7DC" : "rgba(255,255,255,0.9)";
  const scale = isActive ? 1.28 : isLit ? 1.08 : 0.88;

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
      style={{ opacity: isLit ? 1 : 0.4 }}
    >
      <title>{isLit ? event.label : "Waiting for a verified act of kindness"}</title>

      {/* Hanging string */}
      <line x1="0" y1="-18" x2="0" y2="-9" stroke="#E6D2A2" strokeWidth="1.4" />

      <g transform={`scale(${scale})`} style={{ transition: "transform 180ms ease" }}>
        {isLit && isActive && (
          <circle cx="0" cy="1" r="16" fill="#FDE6A8" opacity="0.55" />
        )}

        {slot.type === "star" ? (
          <>
            <polygon
              points="0,-11 3.3,-3.6 11,-2.6 5.2,2.6 6.8,10.5 0,6.4 -6.8,10.5 -5.2,2.6 -11,-2.6 -3.3,-3.6"
              fill={fill}
              stroke={ring}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {isLit && <circle cx="-2.2" cy="-2.2" r="1.5" fill="#FFFFFF" opacity="0.72" />}
          </>
        ) : slot.type === "heart" ? (
          <>
            <path
              d="M0 9.5 C-10 2.8 -11.5 -5 -5.8 -8 C-2.8 -9.4 -0.6 -7.2 0 -5.2 C0.6 -7.2 2.8 -9.4 5.8 -8 C11.5 -5 10 2.8 0 9.5 Z"
              fill={fill}
              stroke={ring}
              strokeWidth="1.4"
            />
            {isLit && <circle cx="-3.2" cy="-3.6" r="1.4" fill="#FFFFFF" opacity="0.65" />}
          </>
        ) : (
          <>
            <rect x="-3.4" y="-11.5" width="6.8" height="3.6" rx="1" fill="#E6C275" />
            <circle cx="0" cy="1" r="9.8" fill={fill} stroke={ring} strokeWidth="1.5" />
            <ellipse
              cx="-3.1"
              cy="-2.4"
              rx="2.9"
              ry="1.8"
              transform="rotate(-32 -3.1 -2.4)"
              fill="#FFFFFF"
              opacity={isLit ? "0.72" : "0.25"}
            />
          </>
        )}
      </g>
    </g>
  );
}

export default function ChristmasTree() {
  const [ornaments, setOrnaments] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .getImpact()
      .then((res) => {
        const list = res.ornaments || [];
        setOrnaments(list);
        if (list.length > 0) {
          setSelected(list[0]);
        }
      })
      .catch(() => {});
  }, []);

  const displayedSlots = ORNAMENT_SLOTS.slice(0, Math.max(ornaments.length, 10));

  return (
    <section className="relative py-16 md:py-24 px-6 sm:px-8 lg:px-12 overflow-x-clip">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        <span className="text-xs sm:text-sm tracking-[0.22em] uppercase font-bold text-[#8EC2E6]">
          Christmas Tree of Kindness
        </span>

        <h2 className="font-['Playfair_Display'] text-3xl sm:text-5xl md:text-6xl text-[#EEF5FB] mt-3 leading-tight max-w-3xl">
          Every kind act hangs{" "}
          <span className="italic text-[#7EB8E2]">one more decoration.</span>
        </h2>

        {/* Full frameless evergreen tree sitting directly on the winter background */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="relative w-full max-w-[540px] mt-6 md:mt-8"
        >
          <svg
            viewBox="0 0 420 460"
            className="w-full h-auto drop-shadow-[0_24px_38px_rgba(29,45,53,0.16)]"
            aria-label="Christmas Tree of Kindness decorated with ornaments for each verified act of kindness"
          >
            <defs>
              <linearGradient id="pineTopOpen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F8365" />
                <stop offset="100%" stopColor="#264C39" />
              </linearGradient>
              <linearGradient id="pineMidOpen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3E7054" />
                <stop offset="100%" stopColor="#1D3D2D" />
              </linearGradient>
              <linearGradient id="pineBottomOpen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#326046" />
                <stop offset="100%" stopColor="#162F23" />
              </linearGradient>
              <radialGradient id="starAuraOpen" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE69A" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#E6B85C" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#E6B85C" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="snowHillOpen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#DCE7F0" />
              </linearGradient>
            </defs>

            {/* Soft snowy drift directly under the tree */}
            <ellipse cx="210" cy="426" rx="194" ry="30" fill="url(#snowHillOpen)" opacity="0.95" />
            <ellipse cx="210" cy="404" rx="108" ry="12" fill="#B8CCD9" opacity="0.4" />

            {/* Sturdy wooden trunk */}
            <rect x="187" y="362" width="46" height="52" rx="6" fill="#5D3E2E" />
            <rect x="192" y="362" width="14" height="52" rx="3" fill="#78523E" opacity="0.6" />

            {/* Bottom pine tier (scalloped boughs) */}
            <path
              d="M210 226 L56 368 Q92 380 128 364 Q166 382 210 368 Q254 382 292 364 Q328 380 364 368 Z"
              fill="url(#pineBottomOpen)"
            />
            <path
              d="M66 361 Q92 372 118 360 Q92 356 66 361 Z M142 368 Q178 380 210 366 Q176 361 142 368 Z M240 368 Q272 380 298 363 Q270 359 240 368 Z M312 362 Q338 372 358 361 Q336 355 312 362 Z"
              fill="#F2F7FB"
              opacity="0.92"
            />

            {/* Middle-lower tier */}
            <path
              d="M210 162 L84 310 Q118 320 152 306 Q180 322 210 308 Q240 322 268 306 Q302 320 336 310 Z"
              fill="url(#pineMidOpen)"
            />
            <path
              d="M94 303 Q120 313 144 302 Q118 296 94 303 Z M164 308 Q194 319 222 305 Q194 299 164 308 Z M276 304 Q304 314 328 303 Q302 296 276 304 Z"
              fill="#F6FAFC"
              opacity="0.92"
            />

            {/* Middle-upper tier */}
            <path
              d="M210 106 L114 244 Q146 254 174 242 Q210 256 246 242 Q274 254 306 244 Z"
              fill="url(#pineMidOpen)"
            />
            <path
              d="M124 237 Q148 247 170 236 Q146 231 124 237 Z M250 236 Q274 247 296 237 Q274 231 250 236 Z"
              fill="#F6FAFC"
              opacity="0.92"
            />

            {/* Top tier */}
            <path
              d="M210 52 L144 178 Q174 188 210 176 Q246 188 276 178 Z"
              fill="url(#pineTopOpen)"
            />
            <path
              d="M154 172 Q178 182 204 170 Q178 166 154 172 Z M222 170 Q246 182 268 172 Q246 166 222 170 Z"
              fill="#FFFFFF"
              opacity="0.94"
            />

            {/* Warm golden garland curves */}
            <path
              d="M178 128 Q210 150 242 130 M150 186 Q210 212 272 182 M122 246 Q210 278 300 238 M92 308 Q210 340 328 296"
              fill="none"
              stroke="#E6C275"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.78"
            />

            {/* Twinkling fairy lights */}
            {FAIRY_LIGHTS.map((light, i) => (
              <circle
                key={i}
                cx={light.cx}
                cy={light.cy}
                r="3.4"
                fill="#FFE69A"
                className="tree-fairy-light"
                style={{ animationDelay: light.delay }}
              />
            ))}

            {/* Wrapped gifts nestled in the snow */}
            <g>
              <rect x="104" y="384" width="44" height="34" rx="4" fill="#B85D3B" />
              <rect x="122" y="384" width="7" height="34" fill="#F2D28B" />
              <rect x="104" y="398" width="44" height="6" fill="#F2D28B" />
              <path d="M125.5 384 C116 372 110 378 125.5 384 C141 378 135 372 125.5 384 Z" fill="#F2D28B" />

              <rect x="154" y="394" width="34" height="26" rx="4" fill="#E6B85C" />
              <rect x="168" y="394" width="6" height="26" fill="#B85D3B" />
              <rect x="154" y="404" width="34" height="5" fill="#B85D3B" />

              <rect x="240" y="386" width="52" height="34" rx="4" fill="#4A6B57" />
              <rect x="262.5" y="386" width="7" height="34" fill="#FAF7F0" />
              <rect x="240" y="400" width="52" height="6" fill="#FAF7F0" />
              <path d="M266 386 C255 373 250 380 266 386 C282 380 277 373 266 386 Z" fill="#FAF7F0" />

              <rect x="298" y="396" width="28" height="24" rx="4" fill="#D16955" />
              <rect x="309" y="396" width="6" height="24" fill="#FFE69A" />
            </g>

            {/* Glowing star topper */}
            <circle cx="210" cy="42" r="28" fill="url(#starAuraOpen)" />
            <polygon
              points="210,12 217.5,31 238,32.5 222.5,45.5 227.5,65 210,54 192.5,65 197.5,45.5 182,32.5 202.5,31"
              fill="#F5C963"
              stroke="#FFF6D6"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Kindness ornaments hanging on the branches */}
            {displayedSlots.map((slot, idx) => {
              const event = ornaments[idx];
              const isActive = Boolean(selected && event && selected.id === event.id);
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

        {/* Minimal inline label for the hovered/tapped ornament */}
        {selected && (
          <div className="mt-4 inline-flex items-center gap-2 text-sm sm:text-base text-[#E6EEF4] font-medium">
            <CheckCircle2 size={17} className="text-[#8FC0A2] shrink-0" />
            <span>{selected.label}</span>
          </div>
        )}
      </div>
    </section>
  );
}
