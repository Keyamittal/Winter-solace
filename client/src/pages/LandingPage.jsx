import { motion } from "framer-motion";
import {
  Snowflake,
  HeartHandshake,
  ShieldAlert,
  Gift,
  Users,
  UserRound,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Camera,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HowItWorks from "../components/sections/HowItWorks";
import { ROLE_PATHS } from "../data/roles";
import { useAuth } from "../hooks/useAuth";

const ROLE_ICONS = {
  elder: UserRound,
  requester: HeartHandshake,
  reporter: ShieldAlert,
  donor: Gift,
  volunteer: Users,
};

const WINTER_GALLERY = [
  {
    src: "/images/winter-hero.jpg",
    alt: "Smiling person wrapped warmly in a cream winter coat and blanket in fresh snow",
    title: "Warmth Against the Cold",
    caption: "Coats, shawls, and blankets shared directly with neighbours facing freezing nights.",
  },
  {
    src: "/images/winter-window-tea.jpg",
    alt: "Warm cup resting on a chunky knit blanket beside a snow-covered window",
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
    <main className="min-h-screen w-full overflow-x-clip bg-[#FAF7F0]">
      <Navbar />

      {/* Starting Interface: Winter Photo Showcase + Separate Role Selector */}
      <section className="relative px-6 sm:px-8 lg:px-12 pt-10 pb-16 md:pt-14 md:pb-24 bg-gradient-to-b from-[#FBF8F3] via-[#FAF7F0] to-[#F3ECE1]/60">
        <div className="max-w-7xl mx-auto">
          {/* Returning user banner if they already selected a role */}
          {activeRole && (
            <div className="mb-8 rounded-2xl bg-white border border-[#E5DDD0] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: activeRole.surface, color: activeRole.accent }}
                >
                  <CheckCircle2 size={20} />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider font-bold text-[#5C6468]">
                    Active Profile Mode
                  </p>
                  <p className="text-base font-semibold text-[#1D2D35]">
                    You are currently browsing as{" "}
                    <span style={{ color: activeRole.accent }}>{activeRole.title}</span>
                  </p>
                </div>
              </div>
              <Link
                to={activeRole.homePath}
                className="inline-flex items-center justify-center gap-2 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition hover:opacity-90 shrink-0"
                style={{ backgroundColor: activeRole.accent }}
              >
                Open My Page
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {/* Top Grid: Welcome Copy + Winter Photography + Role Options */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Heading + Separate Role Cards */}
            <div className="lg:col-span-7 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 bg-[#F3ECE1] border border-[#E5DDD0] px-4 py-2 rounded-full mb-5">
                  <Snowflake size={16} className="text-[#B85D3B] shrink-0" />
                  <span className="text-sm tracking-wide text-[#5E4335] font-semibold">
                    SOLACE • Winter Care &amp; Community Warmth
                  </span>
                </div>

                <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.12] text-[#1D2D35]">
                  Welcome. Tell us{" "}
                  <span className="italic text-[#B85D3B]">who you are</span>{" "}
                  today.
                </h1>

                <p className="mt-4 text-lg md:text-xl leading-relaxed text-[#3D484E] max-w-2xl">
                  Choose one option below. The website will open a simple,
                  dedicated experience built specifically for what you need —
                  so you can find everything in one click.
                </p>
              </motion.div>

              {/* Role / Profile Selection Cards */}
              <div className="space-y-4" role="list" aria-label="Choose how you want to use SOLACE">
                {ROLE_PATHS.map((roleObj, index) => {
                  const Icon = ROLE_ICONS[roleObj.key] || HeartHandshake;
                  const isSelected = activeRole?.key === roleObj.key;

                  return (
                    <motion.button
                      key={roleObj.key}
                      type="button"
                      role="listitem"
                      onClick={() => handleSelectPath(roleObj)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: index * 0.07 }}
                      className={`group w-full text-left rounded-3xl border p-4 sm:p-5 transition-all duration-300 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 ${
                        isSelected
                          ? "bg-white border-2"
                          : "bg-white/95 border-[#E5DDD0] hover:border-[#B85D3B]/60"
                      }`}
                      style={isSelected ? { borderColor: roleObj.accent } : undefined}
                    >
                      {/* Winter Thumbnail */}
                      <div className="relative w-full sm:w-28 h-36 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-[#F3ECE1]">
                        <img
                          src={roleObj.image}
                          alt={roleObj.imageAlt}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                            style={{
                              backgroundColor: roleObj.surface,
                              color: roleObj.accent,
                            }}
                          >
                            <Icon size={13} />
                            {roleObj.badge}
                          </span>
                          {isSelected && (
                            <span className="text-xs font-semibold text-[#4A6B57]">
                              ✓ Selected
                            </span>
                          )}
                        </div>

                        <h2 className="font-['Playfair_Display'] text-xl sm:text-2xl text-[#1D2D35] leading-snug">
                          {roleObj.title}
                        </h2>
                        <p className="text-sm sm:text-base text-[#3D484E] mt-1 leading-relaxed">
                          {roleObj.description}
                        </p>
                      </div>

                      {/* Go Arrow */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5DDD0]">
                        <span
                          className="inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition group-hover:gap-3"
                          style={{ backgroundColor: roleObj.accent }}
                        >
                          Enter
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Rich Winter Photo Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75 }}
              className="lg:col-span-5 lg:sticky lg:top-28 space-y-5"
            >
              {/* Main Hero Winter Photo */}
              <div className="relative rounded-[2.25rem] overflow-hidden h-[360px] sm:h-[430px] shadow-lg border border-[#E5DDD0] bg-[#E7ECEE]">
                <img
                  src="/images/winter-hero.jpg"
                  alt="Smiling person wrapped warmly in a winter coat and wool blanket outdoors in the snow"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/75 via-[#1D2D35]/15 to-transparent" />

                <div className="absolute top-4 left-4 inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold text-[#1D2D35] shadow-sm">
                  <Snowflake size={14} className="text-[#B85D3B]" />
                  Winter Warmth Drive
                </div>

                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="font-['Playfair_Display'] text-2xl sm:text-3xl leading-snug">
                    No one should feel cold, forgotten, or alone this winter.
                  </p>
                  <p className="text-sm text-white/85 mt-1.5">
                    Every path opens a clean space tailored to your needs.
                  </p>
                </div>
              </div>

              {/* Two Secondary Cozy Winter Photos Side by Side */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative rounded-3xl overflow-hidden h-44 border border-[#E5DDD0] shadow-sm">
                  <img
                    src="/images/winter-window-tea.jpg"
                    alt="Warm cup on a knit blanket beside a snowy winter window"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 text-xs font-semibold text-white">
                    Warmth &amp; Hot Meals
                  </span>
                </div>

                <div className="relative rounded-3xl overflow-hidden h-44 border border-[#E5DDD0] shadow-sm">
                  <img
                    src="/images/elder-scarf-warm.jpg"
                    alt="Smiling older man in a warm knitted winter scarf"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 text-xs font-semibold text-white">
                    Care for Every Elder
                  </span>
                </div>
              </div>

              {/* Quick Link to Community Impact & Christmas Tree */}
              <div className="bg-white border border-[#E5DDD0] rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E6EFE8] text-[#4A6B57] flex items-center justify-center shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-base text-[#1D2D35]">
                      Want to explore our impact first?
                    </p>
                    <p className="text-sm text-[#5C6468]">
                      See our Christmas Tree of Kindness &amp; verified deliveries.
                    </p>
                  </div>
                </div>
                <Link
                  to="/impact"
                  className="text-sm font-bold text-[#B85D3B] hover:underline whitespace-nowrap shrink-0"
                >
                  Explore →
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Winter Photo Stories Strip */}
      <section className="bg-white py-16 md:py-20 px-6 sm:px-8 lg:px-12 border-y border-[#E5DDD0]/70">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-sm tracking-[0.18em] uppercase font-bold text-[#B85D3B]">
                <Camera size={15} />
                Moments of Winter Warmth
              </span>
              <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl text-[#1D2D35] mt-2 leading-tight">
                Why we separate every{" "}
                <span className="italic text-[#B85D3B]">journey.</span>
              </h2>
            </div>
            <p className="text-base text-[#3D484E] max-w-md leading-relaxed">
              An elder asking for a blanket shouldn&apos;t have to search through
              volunteer forms. Pick your path above, and SOLACE shows only what
              matters to you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WINTER_GALLERY.map((item) => (
              <div
                key={item.title}
                className="group rounded-3xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F0] flex flex-col"
              >
                <div className="h-52 overflow-hidden bg-[#E7ECEE]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-['Playfair_Display'] text-xl text-[#1D2D35]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#3D484E] mt-2 leading-relaxed">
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
