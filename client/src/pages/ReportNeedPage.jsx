import { useEffect, useState } from "react";
import {
  Eye,
  ShieldAlert,
  CheckCircle2,
  MapPin,
  HeartHandshake,
  ArrowRight,
  PawPrint,
  UserRound,
  Home,
  Snowflake,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const SIGHTING_TYPES = [
  {
    id: "elderly-alone",
    label: "Elderly Person Alone",
    supportCategory: "Person / Household",
    itemCategory: "Blankets & Bedding",
    urgency: "Priority",
    placeholder: "e.g., Elderly neighbour living alone on the 2nd floor with thin bedding...",
    icon: UserRound,
  },
  {
    id: "cold-outdoors",
    label: "Person Out in the Cold",
    supportCategory: "Person / Household",
    itemCategory: "Blankets & Bedding",
    urgency: "Urgent",
    placeholder: "e.g., Person sleeping near the bus shelter without a blanket or warm coat...",
    icon: Snowflake,
  },
  {
    id: "family-warmth",
    label: "Family Needing Warmth",
    supportCategory: "Person / Household",
    itemCategory: "Warm Clothing",
    urgency: "Priority",
    placeholder: "e.g., Family with two young children needing kids' sweaters and warm meals...",
    icon: Home,
  },
  {
    id: "stray-animal",
    label: "Street Animal in Cold",
    supportCategory: "Animal Care",
    itemCategory: "Animal Care Supplies",
    urgency: "Priority",
    placeholder: "e.g., Three community puppies shivering near the market gate, need bedding...",
    icon: PawPrint,
  },
];

export default function ReportNeedPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [selectedType, setSelectedType] = useState(SIGHTING_TYPES[0]);
  const [form, setForm] = useState({
    itemCategory: "Blankets & Bedding",
    description: "",
    quantity: 1,
    urgency: "Priority",
    generalArea: "North Ward",
    safeContactMethod: "Volunteer Check-In Nearby",
    beSomeonesSanta: true,
    consentGiven: true,
  });

  const loadSightings = async () => {
    try {
      const res = await api.getRequests();
      setRequests(res.requests || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .getRequests()
      .then((res) => {
        if (active) setRequests(res.requests || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectType = (typeObj) => {
    setSelectedType(typeObj);
    setForm((prev) => ({
      ...prev,
      itemCategory: typeObj.itemCategory,
      urgency: typeObj.urgency,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in or create a profile first before sending an alert.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    setError("");
    setFeedback("");
    try {
      await api.createRequest({
        ...form,
        supportCategory: selectedType.supportCategory,
        requestKind: "lookout",
        personSituation: selectedType.label,
        reportedBy: user?.displayName || "Kind Neighbour",
        requesterId: user?.id || "usr_lookout_1",
        description:
          form.description.trim() || `${selectedType.label} spotted in ${form.generalArea}`,
      });
      setFeedback(
        "Thank you for looking out! Your sighting has been shared with nearby donors and volunteers so help can reach them quickly."
      );
      setForm((prev) => ({ ...prev, description: "" }));
      await loadSightings();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const lookoutReports = requests.filter(
    (r) => r.requestKind === "lookout" || r.status === "Open"
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">
        {/* Header Banner with Winter Photo */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A6E28] bg-[#F7EEDB] px-4 py-1.5 rounded-full">
                <Eye size={14} />
                Neighbour Lookout Mode
              </span>
              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-4 leading-tight">
                Saw someone who{" "}
                <span className="italic text-[#9A6E28]">needs warmth?</span>
              </h1>
              <p className="text-lg text-[#3D484E] leading-relaxed mt-3 max-w-2xl">
                If you noticed an elderly neighbour living alone, someone out in
                the winter cold, a struggling family, or street animals, tell us
                gently here. Local donors and volunteers will step in.
              </p>
            </div>

            <div className="lg:col-span-5 h-64 lg:h-full min-h-[240px] relative">
              <img
                src="/images/winter-window-tea.jpg"
                alt="Warm cup on a knit blanket beside a snow-covered window"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/65 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-white">
                One quick lookout alert can bring blankets, food, and care to a
                neighbour tonight.
              </p>
            </div>
          </div>
        </section>

        {/* Emergency Disclaimer */}
        <div className="mb-8 rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/35 p-5 flex items-start gap-3">
          <ShieldAlert size={22} className="text-[#B85D3B] shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base text-[#4A2E20] leading-6">
            <strong>Immediate danger or freezing emergency?</strong> Please
            contact local emergency services or a nearby shelter right away
            first. Use SOLACE for non-emergency community warmth, blankets,
            food, and neighbour check-ins.
          </p>
        </div>

        {feedback && (
          <div className="mb-6 rounded-2xl bg-[#E6EFE8] border border-[#4A6B57]/30 px-5 py-4 text-base text-[#1D2D35] flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#4A6B57] shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/40 px-5 py-4 text-base text-[#8C3D21]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Lookout Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm space-y-6"
          >
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Who did you notice?
              </h2>
              <p className="text-sm text-[#5C6468] mt-1">
                Choose the situation that fits best.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SIGHTING_TYPES.map((typeObj) => {
                const Icon = typeObj.icon;
                const active = selectedType.id === typeObj.id;
                return (
                  <button
                    key={typeObj.id}
                    type="button"
                    onClick={() => handleSelectType(typeObj)}
                    className={`rounded-2xl p-4 border-2 text-left transition flex items-center gap-3 ${
                      active
                        ? "bg-[#F7EEDB] border-[#9A6E28] text-[#1D2D35]"
                        : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#9A6E28]/60"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#9A6E28] shrink-0">
                      <Icon size={19} />
                    </div>
                    <span className="font-semibold text-sm sm:text-base">
                      {typeObj.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  What would help them most?
                </label>
                <select
                  value={form.itemCategory}
                  onChange={(e) =>
                    setForm({ ...form, itemCategory: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                >
                  <option value="Blankets & Bedding">Blankets &amp; Bedding</option>
                  <option value="Warm Clothing">Warm Clothing / Coats</option>
                  <option value="Hot Meals & Food">Hot Meals &amp; Food</option>
                  <option value="Winter Accessories">Caps, Scarves &amp; Gloves</option>
                  <option value="Animal Care Supplies">Animal Bedding &amp; Food</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  How urgent is it?
                </label>
                <select
                  value={form.urgency}
                  onChange={(e) =>
                    setForm({ ...form, urgency: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                >
                  <option value="Urgent">Urgent — Cold tonight</option>
                  <option value="Priority">Soon please (1–2 days)</option>
                  <option value="Standard">This week is fine</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Where did you see them? (General area only — never exact house number)
              </label>
              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9A6E28]"
                />
                <input
                  required
                  type="text"
                  value={form.generalArea}
                  onChange={(e) =>
                    setForm({ ...form, generalArea: e.target.value })
                  }
                  placeholder="For example: North Ward near Community Park"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] pl-11 pr-4 py-3.5 text-base text-[#1D2D35]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Tell our local helpers what you saw
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder={selectedType.placeholder}
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#9A6E28] text-white py-4 rounded-full font-semibold text-base hover:bg-[#7F591D] transition disabled:opacity-60 shadow-sm"
            >
              {submitting ? "Alerting nearby helpers..." : "Send Lookout Alert"}
            </button>
          </form>

          {/* Live Community Sightings & Needs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <HeartHandshake size={22} className="text-[#B85D3B]" />
                  <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                    Active Lookout Alerts &amp; Open Needs
                  </h2>
                </div>
                <span className="text-sm font-semibold text-[#5C6468]">
                  {lookoutReports.length} active
                </span>
              </div>

              <div className="space-y-4">
                {lookoutReports.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F7EEDB] text-[#9A6E28]">
                        {r.personSituation || r.supportCategory}
                      </span>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F4E7DC] text-[#B85D3B]">
                        {r.urgency}
                      </span>
                      <span className="ml-auto text-xs font-bold px-3 py-1 rounded-full bg-white border border-[#E5DDD0] text-[#4A6B57]">
                        {r.status}
                      </span>
                    </div>

                    <h3 className="font-semibold text-lg text-[#1D2D35]">
                      {r.itemCategory} (Need {r.quantity})
                    </h3>
                    <p className="text-base text-[#3D484E]">{r.description}</p>
                    <p className="text-sm text-[#5C6468]">
                      Area: {r.generalArea} • Private details protected
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[#3D484E]">
                  Want to fulfill one of these needs yourself right now?
                </p>
                <Link
                  to="/share"
                  className="inline-flex items-center gap-2 bg-[#B85D3B] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#9C492B] transition"
                >
                  Donate Matching Warmth
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
