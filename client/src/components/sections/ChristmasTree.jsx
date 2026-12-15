import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Gift, Users, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

const ORNAMENT_POSITIONS = [
  { top: "18%", left: "48%", color: "#B85D3B" },
  { top: "30%", left: "39%", color: "#C48F3F" },
  { top: "32%", left: "56%", color: "#4A6B57" },
  { top: "45%", left: "32%", color: "#B85D3B" },
  { top: "47%", left: "48%", color: "#C48F3F" },
  { top: "46%", left: "63%", color: "#B85D3B" },
  { top: "61%", left: "26%", color: "#4A6B57" },
  { top: "63%", left: "41%", color: "#B85D3B" },
  { top: "62%", left: "54%", color: "#C48F3F" },
  { top: "64%", left: "69%", color: "#4A6B57" },
  { top: "76%", left: "33%", color: "#C48F3F" },
  { top: "77%", left: "59%", color: "#B85D3B" },
];

export default function ChristmasTree() {
  const [ornaments, setOrnaments] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .getImpact()
      .then((res) => {
        setOrnaments(res.ornaments || []);
        if (res.ornaments?.length > 0) {
          setSelected(res.ornaments[0]);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="bg-white py-20 md:py-24 px-6 sm:px-8 lg:px-12 border-y border-[#E5DDD0]/60">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left: Visual Tree */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative bg-[#FBF8F3] border border-[#E5DDD0] rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center min-h-[420px]"
        >
          <div className="inline-flex items-center gap-2 bg-[#F4E7DC] px-4 py-2 rounded-full mb-6">
            <Sparkles size={15} className="text-[#B85D3B]" />
            <span className="text-sm font-bold text-[#B85D3B]">
              {ornaments.length} Kind Acts Lit on Our Tree
            </span>
          </div>

          <div className="relative w-64 sm:w-72 h-72 flex items-center justify-center">
            <svg viewBox="0 0 240 260" className="w-full h-full drop-shadow-sm" aria-label="Christmas Tree of Kindness">
              <polygon points="120,16 74,86 166,86" fill="#5D7D67" />
              <polygon points="120,58 54,142 186,142" fill="#4A6B57" />
              <polygon points="120,108 32,206 208,206" fill="#3B5947" />
              <rect x="104" y="206" width="32" height="36" rx="4" fill="#6E4E3D" />
              <polygon
                points="120,2 124,12 134,12 126,18 129,28 120,22 111,28 114,18 106,12 116,12"
                fill="#C48F3F"
              />
            </svg>

            {ORNAMENT_POSITIONS.slice(0, Math.max(ornaments.length, 4)).map((pos, idx) => {
              const event = ornaments[idx];
              const isLit = Boolean(event);
              const isActive = selected && event && selected.id === event.id;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => event && setSelected(event)}
                  title={event ? event.label : "Waiting for a kind act"}
                  style={{
                    top: pos.top,
                    left: pos.left,
                    backgroundColor: isLit ? pos.color : "#E5DDD0",
                  }}
                  className={`absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow transition-transform ${
                    isLit ? "hover:scale-125" : "opacity-60 cursor-default"
                  } ${isActive ? "ring-4 ring-[#B85D3B]/35 scale-125" : ""}`}
                />
              );
            })}
          </div>

          <p className="text-sm text-[#3D484E] mt-4 text-center max-w-sm">
            Tap any glowing ornament to see a real act of kindness shared by our community.
          </p>
        </motion.div>

        {/* Right: Story & Selected Ornament */}
        <div className="min-w-0">
          <span className="text-sm tracking-[0.2em] uppercase font-bold text-[#B85D3B]">
            Christmas Tree of Kindness
          </span>

          <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl text-[#1D2D35] mt-4 leading-tight">
            Every kind act lights
            <span className="italic text-[#B85D3B]"> one more ornament.</span>
          </h2>

          <p className="text-lg text-[#3D484E] leading-relaxed mt-5">
            Each time a warm gift is delivered, a family is helped, or a new
            friendship begins, a new light appears on our shared tree. Names and
            private details are always kept safe.
          </p>

          {selected && (
            <div className="mt-7 bg-[#FBF8F3] border border-[#E5DDD0] rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4A6B57]">
                <CheckCircle2 size={16} />
                A Real Act of Kindness
              </div>
              <p className="font-['Playfair_Display'] text-xl text-[#1D2D35] mt-2">
                {selected.label}
              </p>
              <p className="text-sm text-[#5C6468] mt-1.5">
                Shared on {new Date(selected.createdAt).toLocaleDateString()}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              to="/share"
              className="inline-flex items-center gap-2 bg-[#B85D3B] text-white px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#9C492B] transition"
            >
              <Gift size={18} />
              Be Someone's Santa
            </Link>
            <Link
              to="/volunteer"
              className="inline-flex items-center gap-2 border-2 border-[#1D2D35]/20 text-[#1D2D35] px-6 py-3.5 rounded-full text-base font-semibold hover:border-[#B85D3B] hover:text-[#B85D3B] transition"
            >
              <Users size={18} />
              Help Deliver a Gift
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
