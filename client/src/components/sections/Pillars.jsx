import { Heart, Users, Gift, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const pillars = [
    {
        number: "01",
        title: "Warmth for the Body",
        subtitle: "Blankets, coats, food & animal care",
        description:
            "Share or request warm winter clothes, blankets, hot meals, or bedding for people and street animals who need comfort.",
        actionLabel: "Give or Request Support",
        image: "/images/winter-sweaters.jpg",
        imageAlt: "Folded warm knitted sweaters in cozy winter colours",
        icon: Heart,
        color: "#B85D3B",
        background: "#F4E7DC",
        to: "/share",
    },
    {
        number: "02",
        title: "Warmth for the Heart",
        subtitle: "Conversations, recipes & friendship",
        description:
            "Elders with stories to tell meet students and neighbours who miss home. Share a warm chat, a memory, or a family recipe.",
        actionLabel: "Make a Friend",
        image: "/images/elder-smile.jpg",
        imageAlt: "Smiling older woman in warm winter clothing",
        icon: Users,
        color: "#4A6B57",
        background: "#E6EFE8",
        to: "/generations",
    },
    {
        number: "03",
        title: "Warmth Together",
        subtitle: "Neighbours helping neighbours",
        description:
            "Volunteer a little of your time to wrap a gift, write a kind greeting card, or deliver warmth to someone nearby.",
        actionLabel: "Help Deliver Warmth",
        image: "/images/cozy-knit-tea.jpg",
        imageAlt: "Warm cup of tea beside a cozy knit winter blanket",
        icon: Gift,
        color: "#9A6E28",
        background: "#F7EEDB",
        to: "/volunteer",
    },
];

export default function Pillars() {
    return (
        <section id="pillars" className="bg-white py-20 md:py-24 px-6 sm:px-8 lg:px-12 border-y border-[#E5DDD0]/60">
            <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-14 md:mb-16">
                    <span className="text-sm tracking-[0.2em] uppercase font-bold text-[#B85D3B]">
                        How SOLACE Helps
                    </span>

                    <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl text-[#1D2D35] mt-4 leading-tight">
                        Warmth comes in
                        <span className="italic text-[#B85D3B]"> many forms.</span>
                    </h2>

                    <p className="text-lg text-[#3D484E] leading-relaxed mt-5">
                        Sometimes warmth is a thick blanket. Sometimes it is a friendly
                        phone call. And sometimes it is simply knowing someone cares.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                    {pillars.map((pillar, index) => {
                        const Icon = pillar.icon;

                        return (
                            <motion.div
                                key={pillar.number}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.12 }}
                                className="group h-full flex flex-col border border-[#E5DDD0] rounded-3xl overflow-hidden bg-[#FBF8F3] hover:-translate-y-1.5 hover:shadow-xl transition-all duration-400"
                            >
                                <div className="relative h-52 overflow-hidden bg-[#F3ECE1]">
                                    <img
                                        src={pillar.image}
                                        alt={pillar.imageAlt}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>

                                <div className="p-7 flex flex-col flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-[#5C6468]">
                                            {pillar.number}
                                        </span>

                                        <div
                                            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                                            style={{ backgroundColor: pillar.background }}
                                        >
                                            <Icon size={22} style={{ color: pillar.color }} />
                                        </div>
                                    </div>

                                    <h3 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mt-5">
                                        {pillar.title}
                                    </h3>

                                    <p
                                        className="text-sm font-bold mt-2"
                                        style={{ color: pillar.color }}
                                    >
                                        {pillar.subtitle}
                                    </p>

                                    <p className="text-base text-[#3D484E] leading-7 mt-4 flex-1">
                                        {pillar.description}
                                    </p>

                                    <Link
                                        to={pillar.to}
                                        className="mt-auto pt-6 inline-flex items-center gap-2 text-base font-bold"
                                        style={{ color: pillar.color }}
                                    >
                                        {pillar.actionLabel}
                                        <ArrowUpRight
                                            size={18}
                                            className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                                        />
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
