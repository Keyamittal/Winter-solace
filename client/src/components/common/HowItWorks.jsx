import {
    HandHeart,
    Sparkles,
    Users,
    Gift,
    ArrowRight
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Reach Out",
        description:
            "Share what you can give or tell us what you need. Every act of kindness starts with a connection.",
        icon: HandHeart,
    },
    {
        number: "02",
        title: "Find a Match",
        description:
            "We connect available resources, people and communities so that support reaches where it matters.",
        icon: Sparkles,
    },
    {
        number: "03",
        title: "Come Together",
        description:
            "Volunteers and kind-hearted people come together to make every contribution meaningful.",
        icon: Users,
    },
    {
        number: "04",
        title: "Spread Warmth",
        description:
            "A gift reaches someone, a connection grows, and one small gesture creates a lasting difference.",
        icon: Gift,
    },
];

export default function HowItWorks() {
    return (
        <section
            id="how-it-works"
            className="bg-[#faf6ee] py-20 px-6 md:px-12"
        >
            <div className="max-w-7xl mx-auto">

                <p className="text-sm tracking-[0.3em] text-[#c97955] font-semibold mb-4">
                    SIMPLE ACTS. MEANINGFUL CHANGE.
                </p>

                <h2 className="text-4xl md:text-6xl text-[#1e3040] font-serif mb-5">
                    A little kindness can{" "}
                    <span className="text-[#c97955]">go a long way.</span>
                </h2>

                <p className="text-[#858078] text-lg max-w-2xl mb-16 leading-relaxed">
                    Making a difference doesn't have to be complicated.
                    Sometimes, all it takes is one person willing to care.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <div key={step.number} className="relative">

                                <div className="flex justify-between items-center mb-7">

                                    <span className="text-[#b9aa96] text-sm">
                                        {step.number}
                                    </span>

                                    <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                                        <Icon className="text-[#c97955]" size={27} />
                                    </div>

                                </div>

                                <h3 className="text-2xl font-serif text-[#1e3040] mb-3">
                                    {step.title}
                                </h3>

                                <p className="text-[#858078] leading-7 text-sm">
                                    {step.description}
                                </p>

                                {index !== steps.length - 1 && (
                                    <ArrowRight
                                        className="hidden lg:block absolute -right-7 top-7 text-[#dca17f]"
                                        size={20}
                                    />
                                )}

                            </div>
                        );
                    })}

                </div>

            </div>
        </section>
    );
}