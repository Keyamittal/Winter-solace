import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Heart,
    MessageCircle,
    BookOpen,
    ChefHat,
    Music,
    ArrowUpRight,
    Sparkles,
    ShieldCheck,
} from "lucide-react";

const interests = [
    { icon: ChefHat, label: "Family Recipes" },
    { icon: BookOpen, label: "Stories & Memories" },
    { icon: Music, label: "Music & Traditions" },
];

export default function GenerationsConnect() {
    return (
        <section
            id="generations"
            className="bg-[#FBF8F3] py-20 md:py-24 px-6 sm:px-8 lg:px-12 overflow-x-clip"
        >
            <div className="max-w-7xl mx-auto">
                {/* Section heading */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-3xl mx-auto mb-14 md:mb-16"
                >
                    <span className="inline-flex items-center gap-2 text-sm tracking-[0.2em] uppercase font-bold text-[#B85D3B]">
                        <Heart size={15} />
                        Friendship Across Ages
                    </span>

                    <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#1D2D35] mt-4 leading-tight">
                        Different ages.
                        <br />
                        <span className="italic text-[#B85D3B]">
                            One warm friendship.
                        </span>
                    </h2>

                    <p className="text-lg text-[#3D484E] leading-relaxed mt-5">
                        Sometimes all someone needs is a kind conversation. We help older
                        adults and younger people meet safely to share stories, recipes,
                        and company.
                    </p>
                </motion.div>

                {/* Main feature */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Image */}
                    <motion.div
                        initial={{ opacity: 0, x: -25 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="relative pb-8 lg:pb-6 min-w-0"
                    >
                        <div className="rounded-[2rem] overflow-hidden h-[380px] sm:h-[440px] md:h-[520px] border border-[#E5DDD0] shadow-md">
                            <img
                                src="/images/elder-smile.jpg"
                                alt="Smiling older woman in warm winter layers"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="absolute bottom-0 right-4 left-4 sm:left-auto sm:right-6 lg:-right-6 bg-white border border-[#E5DDD0] rounded-2xl shadow-xl p-5 max-w-[270px] ml-auto">
                            <div className="flex items-center gap-2 text-[#B85D3B] mb-2">
                                <Heart size={17} fill="currentColor" />
                                <span className="text-xs font-bold tracking-wider uppercase">
                                    Never Forgotten
                                </span>
                            </div>

                            <p className="font-['Playfair_Display'] text-lg text-[#1D2D35]">
                                "A little time and a warm chat can brighten a whole week."
                            </p>
                        </div>
                    </motion.div>

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 25 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="lg:pl-8 mt-4 lg:mt-0 min-w-0"
                    >
                        <span className="text-sm font-bold tracking-wide uppercase text-[#4A6B57]">
                            Generations Connect
                        </span>

                        <h3 className="font-['Playfair_Display'] text-3xl md:text-4xl text-[#1D2D35] mt-4 leading-snug">
                            Wisdom deserves to be heard, and
                            <span className="italic text-[#B85D3B]">
                                {" "}every heart deserves a friend.
                            </span>
                        </h3>

                        <p className="text-base md:text-lg text-[#3D484E] leading-relaxed mt-6">
                            An older neighbour may have a lifetime of stories and winter
                            recipes to share. A student living far from home may miss a
                            grandparent's voice or a comforting home-cooked dish.
                        </p>

                        <p className="text-base md:text-lg text-[#3D484E] leading-relaxed mt-4">
                            You only talk when <strong>both people say yes</strong>, and you
                            are always in full control.
                        </p>

                        {/* Interests */}
                        <div className="mt-8">
                            <p className="text-xs uppercase tracking-[0.18em] font-bold text-[#5C6468] mb-3.5">
                                Bond over shared joys
                            </p>

                            <div className="flex flex-wrap gap-3">
                                {interests.map((item, index) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={index}
                                            className="flex items-center gap-2 bg-white border border-[#E5DDD0] rounded-full px-4 py-2.5 text-sm font-medium text-[#1D2D35]"
                                        >
                                            <Icon size={16} className="text-[#B85D3B] shrink-0" />
                                            {item.label}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* CTA */}
                        <Link
                            to="/generations"
                            className="inline-flex items-center gap-3 mt-9 bg-[#B85D3B] text-white px-7 py-4 rounded-full text-base font-semibold hover:bg-[#9C492B] transition-all duration-300 shadow-md"
                        >
                            Find a Friend
                            <ArrowUpRight size={19} />
                        </Link>
                    </motion.div>
                </div>

                {/* Bottom cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 md:mt-24 items-stretch">
                    <div className="bg-white rounded-3xl p-7 border border-[#E5DDD0] h-full flex flex-col">
                        <div className="w-12 h-12 rounded-2xl bg-[#F4E7DC] flex items-center justify-center text-[#B85D3B] shrink-0">
                            <MessageCircle size={23} />
                        </div>
                        <h4 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mt-5">
                            Friendly Conversations
                        </h4>
                        <p className="text-base text-[#3D484E] leading-7 mt-3">
                            Share everyday moments, laughter, and kind words that make
                            someone's winter day feel lighter.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-7 border border-[#E5DDD0] h-full flex flex-col">
                        <div className="w-12 h-12 rounded-2xl bg-[#E6EFE8] flex items-center justify-center text-[#4A6B57] shrink-0">
                            <BookOpen size={23} />
                        </div>
                        <h4 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mt-5">
                            Grandma's Kitchen
                        </h4>
                        <p className="text-base text-[#3D484E] leading-7 mt-3">
                            Save beloved family recipes and childhood memories so they are
                            never forgotten and can be cooked by younger hands.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-7 border border-[#E5DDD0] h-full flex flex-col">
                        <div className="w-12 h-12 rounded-2xl bg-[#F7EEDB] flex items-center justify-center text-[#9A6E28] shrink-0">
                            <ShieldCheck size={23} />
                        </div>
                        <h4 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mt-5">
                            Safe & Respectful
                        </h4>
                        <p className="text-base text-[#3D484E] leading-7 mt-3">
                            Both people must agree before chatting. You can pause or leave a
                            conversation at any time with one click.
                        </p>
                    </div>
                </div>

                {/* Closing statement */}
                <div className="text-center mt-20 md:mt-24">
                    <Sparkles className="mx-auto text-[#B85D3B]" size={26} />

                    <h3 className="font-['Playfair_Display'] text-2xl sm:text-3xl md:text-4xl text-[#1D2D35] mt-5 leading-snug">
                        One generation shares a lifetime.
                        <br />
                        <span className="italic text-[#B85D3B]">
                            Another finds a little home.
                        </span>
                    </h3>
                </div>
            </div>
        </section>
    );
}
