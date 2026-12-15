import { useEffect, useState } from "react";
import { Gift, CheckCircle2, Users, HeartHandshake, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

export default function Impact() {
  const [metrics, setMetrics] = useState({
    giftsDelivered: 0,
    requestsFulfilled: 0,
    volunteerTasksCompleted: 0,
    connectionsFormed: 0,
  });

  useEffect(() => {
    api
      .getImpact()
      .then((res) => {
        if (res.metrics) setMetrics(res.metrics);
      })
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: "Warm Gifts Delivered",
      value: metrics.giftsDelivered,
      icon: Gift,
      color: "#B85D3B",
      bg: "#F4E7DC",
    },
    {
      label: "Families & Animals Helped",
      value: metrics.requestsFulfilled,
      icon: CheckCircle2,
      color: "#4A6B57",
      bg: "#E6EFE8",
    },
    {
      label: "Volunteer Deliveries",
      value: metrics.volunteerTasksCompleted,
      icon: Users,
      color: "#9A6E28",
      bg: "#F7EEDB",
    },
    {
      label: "Friendships Started",
      value: metrics.connectionsFormed,
      icon: HeartHandshake,
      color: "#1D2D35",
      bg: "#E7ECEE",
    },
  ];

  return (
    <section id="impact" className="bg-[#F3ECE1] py-20 md:py-24 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14 md:mb-16">
          <span className="text-sm tracking-[0.2em] uppercase font-bold text-[#B85D3B]">
            Real Community Impact
          </span>
          <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl text-[#1D2D35] mt-4 leading-tight">
            Every number is a
            <span className="italic text-[#B85D3B]"> real moment of care.</span>
          </h2>
          <p className="text-lg text-[#3D484E] leading-relaxed mt-5">
            We only count help that has truly been delivered and confirmed by our
            community helpers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-[#E5DDD0] rounded-3xl p-7 flex flex-col justify-between shadow-sm"
              >
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: item.bg }}
                >
                  <Icon size={24} style={{ color: item.color }} />
                </div>
                <div className="mt-6">
                  <p className="font-['Playfair_Display'] text-4xl font-semibold text-[#1D2D35]">
                    {item.value}
                  </p>
                  <p className="text-base font-medium text-[#3D484E] mt-2">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* The Gift of Warmth CTA banner */}
        <div className="mt-14 bg-[#1D2D35] text-white rounded-3xl p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-md">
          <div className="max-w-2xl">
            <span className="text-xs tracking-[0.2em] uppercase font-bold text-[#E6B86A]">
              The Gift of Warmth
            </span>
            <h3 className="font-['Playfair_Display'] text-2xl sm:text-3xl md:text-4xl mt-3 leading-snug">
              Every gift carries warmth. Every connection feels like home.
            </h3>
            <p className="text-base text-[#DCE3E6] mt-3 leading-relaxed">
              Give a warm blanket or coat, ask for safe support for your home or a
              street animal, or join as a friendly neighbour.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/share"
              className="inline-flex items-center gap-2 bg-[#B85D3B] text-white px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#9C492B] transition"
            >
              Give Warmth
              <ArrowUpRight size={17} />
            </Link>
            <Link
              to="/request"
              className="inline-flex items-center gap-2 bg-white text-[#1D2D35] px-6 py-3.5 rounded-full text-base font-semibold hover:bg-[#F3ECE1] transition"
            >
              Ask for Help
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
