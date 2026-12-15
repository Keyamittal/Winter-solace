import { motion } from "framer-motion";
import {
    HandHeart,
    Sparkles,
    Users,
    Gift,
    ArrowRight,
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Tell Us",
        description:
            "Let us know if you have a warm item to give, if you need help, or if you would like a friendly chat.",
        icon: HandHeart,
    },
    {
        number: "02",
        title: "We Pair Safely",
        description:
            "We match nearby gifts and people in need—always keeping private addresses and phone numbers safe.",
        icon: Sparkles,
    },
    {
        number: "03",
        title: "Kind Hands Help",
        description:
            "Local volunteers wrap the gift, add a warm greeting card, and bring it with care and respect.",
        icon: Users,
    },
    {
        number: "04",
        title: "Warmth Is Shared",
        description:
            "A family stays warm, an elder hears a friendly voice, and one small act brightens someone's winter.",
        icon: Gift,
    },
];

export default function HowItWorks() {
    return (
        <section id="how-it-works" className="bg-[#F3ECE1] py-20 md:py-24 px-6 sm:px-8 lg:px-12">
            <div className="max-w-7xl mx-auto">
                <div className="max-w-2xl mb-14 md:mb-16">
                    <span className="text-sm tracking-[0.2em] uppercase font-bold text-[#B85D3B]">
                        Simple & Easy to Use
                    </span>

                    <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl text-[#1D2D35] mt-4 leading-tight">
                        How SOLACE works,
                        <span className="italic text-[#B85D3B]"> step by step.</span>
                    </h2>

                    <p className="text-lg text-[#3D484E] leading-relaxed mt-5">
                        You don't need to be good with computers. Everything is clear,
                        safe, and guided by real people.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: index * 0.1 }}
                                className="relative flex flex-col bg-white border border-[#E5DDD0] rounded-3xl p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-sm font-bold text-[#5C6468]">
                                        Step {step.number}
                                    </span>

                                    <div className="w-13 h-13 rounded-2xl bg-[#F4E7DC] flex items-center justify-center shrink-0">
                                        <Icon size={24} className="text-[#B85D3B]" />
                                    </div>
                                </div>

                                <h3 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                                    {step.title}
                                </h3>

                                <p className="text-base text-[#3D484E] leading-7 mt-3">
                                    {step.description}
                                </p>

                                {index !== steps.length - 1 && (
                                    <div className="hidden lg:flex items-center justify-center absolute top-1/2 -right-7 -translate-y-1/2 pointer-events-none text-[#B85D3B]/60">
                                        <ArrowRight size={20} />
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
