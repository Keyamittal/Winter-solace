import { motion } from "framer-motion";
import { Snowflake, ArrowRight, Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HowItWorks from "../components/sections/HowItWorks";
import WarmConnections from "../components/sections/WarmConnections";
import { ROLE_PATHS } from "../data/roles";
import { useAuth } from "../hooks/useAuth";

const WINTER_GALLERY = [
  {
    src: "/images/winter-hero.jpg",
    alt: "Smiling person wrapped warmly in a cream winter coat and blanket in fresh snow",
    title: "Warmth Against the Cold",
    caption: "Coats, shawls, and blankets shared directly with neighbours facing freezing nights.",
  },
  {
    src: "/images/cozy-knit-tea.jpg",
    alt: "Warm cup resting on a chunky knit blanket beside a winter window",
    title: "Comfort & Hot Meals",
    caption: "A hot drink, a warm meal, and someone checking in on chilly evenings.",
  },
  {
    src: "/images/elder-smile.jpg",
    alt: "Smiling older woman in a warm winter coat",
    title: "No Elder Feels Forgotten",
    caption: "Gentle weekly check-ins, warm conversations, and treasured family recipes.",
  },
  {
    src: "/images/volunteer-care.jpg",
    alt: "Volunteers packing food and winter care parcels for the community",
    title: "Neighbours Looking Out",
    caption: "Local donors and volunteers stepping in whenever someone spots a need.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { activeRole, selectRole } = useAuth();

  const handleSelectPath = (roleObj) => {
    selectRole(roleObj.key);
    navigate(roleObj.homePath);
  };

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-transparent">
      <Navbar />

      {/* Starting Interface: Compact Role Selector + Winter Photo Showcase */}
      <section className="relative px-6 sm:px-8 lg:px-12 pt-7 pb-10 md:pt-9 md:pb-12 bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            {/* Left Column: Heading + Compact Role Cards */}
            <div className="lg:col-span-7 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-xs border border-[#8EC2E6]/35 px-3 py-1 rounded-full mb-3.5">
                  <Snowflake size={13} className="text-[#8EC2E6] shrink-0" />
                  <span className="text-xs tracking-wide text-[#DCECF8] font-semibold">
                    SOLACE • Winter Care &amp; Community Warmth
                  </span>
                </div>

                <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.14] text-[#EEF5FB]">
                  Welcome. Tell us{" "}
                  <span className="italic text-[#7EB8E2]">who you are</span>{" "}
                  today.
                </h1>

                <p className="mt-2.5 text-[15px] md:text-base leading-relaxed text-[#C4DAE9] max-w-xl">
                  Choose one option below to open a clean, dedicated space built
                  for what you need today.
                </p>
              </motion.div>

              {/* Compact Role Selection Cards */}
              <div
                className="space-y-3"
                role="list"
                aria-label="Choose how you want to use SOLACE"
              >
                {ROLE_PATHS.map((roleObj, index) => {
                  const isSelected = activeRole?.key === roleObj.key;

                  return (
                    <motion.button
                      key={roleObj.key}
                      type="button"
                      role="listitem"
                      onClick={() => handleSelectPath(roleObj)}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className={`group w-full text-left rounded-2xl border p-3 sm:p-3.5 transition-all duration-300 flex flex-col sm:flex-row sm:items-center gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 ${
                        isSelected
                          ? "bg-white border-2"
                          : "bg-white/95 border-[#E5DDD0] hover:border-[#B85D3B]/60"
                      }`}
                      style={
                        isSelected ? { borderColor: roleObj.accent } : undefined
                      }
                    >
                      {/* Smaller Winter Thumbnail */}
                      <div className="relative w-full sm:w-20 h-28 sm:h-16 rounded-xl overflow-hidden shrink-0 bg-[#F3ECE1]">
                        <img
                          src={roleObj.image}
                          alt={roleObj.imageAlt}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        {isSelected && (
                          <div className="mb-0.5">
                            <span className="text-[11px] font-semibold text-[#4A6B57]">
                              ✓ Selected
                            </span>
                          </div>
                        )}

                        <h2 className="font-['Playfair_Display'] text-lg text-[#1D2D35] leading-snug">
                          {roleObj.title}
                        </h2>
                        <p className="text-xs sm:text-[13px] text-[#3D484E] mt-0.5 leading-snug line-clamp-2">
                          {roleObj.description}
                        </p>
                      </div>

                      {/* Compact Go Button */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5DDD0]">
                        <span
                          className="inline-flex items-center gap-1.5 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold transition group-hover:gap-2.5"
                          style={{ backgroundColor: roleObj.accent }}
                        >
                          Enter
                          <ArrowRight size={13} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Scaled-Down Winter Photo Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 lg:sticky lg:top-28 space-y-3.5"
            >
              {/* Main Hero Winter Photo */}
              <div className="relative rounded-3xl overflow-hidden aspect-[3/2] shadow-md border border-[#E5DDD0] bg-[#E7ECEE]">
                <img
                  src="/images/winter-hero.jpg"
                  alt="Smiling person wrapped warmly in a winter coat and wool blanket outdoors in the snow"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/75 via-[#1D2D35]/15 to-transparent" />

                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-bold text-[#1D2D35] shadow-sm">
                  <Snowflake size={12} className="text-[#B85D3B]" />
                  Winter Warmth Drive
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-['Playfair_Display'] text-xl sm:text-2xl leading-snug">
                    No one should feel cold, forgotten, or alone this winter.
                  </p>
                  <p className="text-xs text-white/85 mt-1">
                    Every path opens a clean space tailored to your needs.
                  </p>
                </div>
              </div>

              {/* Two Secondary Portrait Photos (framed at 4:5 to show full subjects) */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/5] border border-[#E5DDD0] shadow-sm">
                  <img
                    src="/images/winter-window-tea.jpg"
                    alt="Warm cup on a knit blanket beside a snowy winter window"
                    className="w-full h-full object-cover object-bottom"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-white">
                    Warmth &amp; Hot Meals
                  </span>
                </div>

                <div className="relative rounded-2xl overflow-hidden aspect-[4/5] border border-[#E5DDD0] shadow-sm">
                  <img
                    src="/images/elder-scarf-warm.jpg"
                    alt="Smiling older man in a warm knitted winter scarf"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-white">
                    Care for Every Elder
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Distinct Companion Circle Box: Connect with Elders or Peers */}
      <WarmConnections />

      {/* Compact Winter Photo Stories Strip */}
      <section className="bg-[#0E1E2A]/65 py-12 md:py-14 px-6 sm:px-8 lg:px-12 border-y border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.18em] uppercase font-bold text-[#8EC2E6]">
                <Camera size={14} />
                Moments of Winter Warmth
              </span>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#EEF5FB] mt-1.5 leading-tight">
                Why we separate every{" "}
                <span className="italic text-[#7EB8E2]">journey.</span>
              </h2>
            </div>
            <p className="text-sm text-[#C4DAE9] max-w-md leading-relaxed">
              An elder asking for a blanket shouldn&apos;t have to search through
              volunteer forms. Pick your path above, and SOLACE shows only what
              matters to you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WINTER_GALLERY.map((item) => (
              <div
                key={item.title}
                className="group rounded-2xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F0] flex flex-col"
              >
                <div className="h-40 overflow-hidden bg-[#E7ECEE]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-['Playfair_Display'] text-lg text-[#1D2D35]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#3D484E] mt-1.5 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HowItWorks />
      <Footer />
    </main>
  );
}
