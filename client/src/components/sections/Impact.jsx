import { useEffect, useState } from "react";
import { Gift, CheckCircle2, Users } from "lucide-react";
import { api } from "../../services/api";

export default function Impact() {
  const [metrics, setMetrics] = useState({
    giftsDelivered: 0,
    requestsFulfilled: 0,
    volunteerTasksCompleted: 0,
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
  ];

  return (
    <section id="impact" className="bg-transparent py-20 md:py-24 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14 md:mb-16">
          <span className="text-sm tracking-[0.2em] uppercase font-bold text-[#8EC2E6]">
            Real Community Impact
          </span>
          <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl text-[#EEF5FB] mt-4 leading-tight">
            Every number is a
            <span className="italic text-[#7EB8E2]"> real moment of care.</span>
          </h2>
          <p className="text-lg text-[#C4DAE9] leading-relaxed mt-5">
            We only count help that has truly been delivered and confirmed by our
            community helpers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-stretch max-w-5xl mx-auto">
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
      </div>
    </section>
  );
}
