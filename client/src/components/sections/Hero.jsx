import { ArrowRight, Heart, Snowflake } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Hero() {
    return (
        <section id="mission" className="bg-[#FBF8F3] px-6 sm:px-8 lg:px-12 pt-10 pb-20 md:pt-14 md:pb-24">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                {/* Left Content */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="min-w-0"
                >
                    <div className="inline-flex items-center gap-2 bg-[#F3ECE1] border border-[#E5DDD0] px-4 py-2 rounded-full mb-7">
                        <Snowflake size={16} className="text-[#B85D3B] shrink-0" />
                        <span className="text-sm tracking-wide text-[#5E4335] font-semibold">
                            Warmth for every home this winter
                        </span>
                    </div>

                    <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] leading-[1.12] text-[#1D2D35] break-words">
                        Where every
                        <br />
                        heart finds
                        <br />
                        <span className="italic text-[#B85D3B]">warmth.</span>
                    </h1>

                    <p className="mt-7 text-lg md:text-xl leading-relaxed text-[#3D484E] max-w-xl">
                        Winter can feel cold and lonely. SOLACE brings neighbours,
                        elders, children, and kind hearts together—so no one is left
                        without a warm blanket, a hot meal, or a friendly voice.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-9">
                        <Link
                            to="/share"
                            className="inline-flex items-center gap-3 bg-[#B85D3B] text-white px-7 py-4 rounded-full text-base font-semibold hover:bg-[#9C492B] transition duration-300 shadow-sm"
                        >
                            Give Warmth
                            <ArrowRight size={19} />
                        </Link>

                        <Link
                            to="/request"
                            className="inline-flex items-center gap-3 bg-white border-2 border-[#1D2D35]/20 text-[#1D2D35] px-7 py-4 rounded-full text-base font-semibold hover:border-[#B85D3B] hover:text-[#B85D3B] transition duration-300"
                        >
                            Ask for Help
                        </Link>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        <div className="flex -space-x-2.5 shrink-0">
                            <div className="w-9 h-9 rounded-full bg-[#C48F3F] border-2 border-[#FBF8F3]" />
                            <div className="w-9 h-9 rounded-full bg-[#4A6B57] border-2 border-[#FBF8F3]" />
                            <div className="w-9 h-9 rounded-full bg-[#B85D3B] border-2 border-[#FBF8F3]" />
                        </div>

                        <p className="text-base text-[#3D484E]">
                            <span className="font-bold text-[#1D2D35]">One caring community.</span>{" "}
                            Every small act matters.
                        </p>
                    </div>
                </motion.div>

                {/* Right Winter Photograph */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.9 }}
                    className="relative pb-8 lg:pb-6 min-w-0"
                >
                    <div className="relative h-[380px] sm:h-[460px] md:h-[540px] rounded-[140px_140px_28px_28px] sm:rounded-[180px_180px_28px_28px] overflow-hidden shadow-md border border-[#E5DDD0]">
                        <img
                            src="/images/winter-hero.jpg"
                            alt="Smiling person wrapped warmly in a winter coat and wool blanket outdoors in the snow"
                            className="w-full h-full object-cover"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/45 via-transparent to-transparent" />
                    </div>

                    {/* Floating promise card */}
                    <div className="absolute bottom-0 left-4 right-4 sm:right-auto sm:left-6 lg:-left-8 bg-white border border-[#E5DDD0] p-5 rounded-2xl shadow-xl max-w-[290px]">
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="w-8 h-8 rounded-full bg-[#F4E7DC] flex items-center justify-center shrink-0">
                                <Heart size={16} className="text-[#B85D3B]" fill="currentColor" />
                            </div>

                            <span className="text-xs font-bold tracking-wide text-[#B85D3B] uppercase">
                                Our Promise
                            </span>
                        </div>

                        <p className="text-base leading-6 text-[#1D2D35] font-medium">
                            No one should feel cold, forgotten, or alone.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
