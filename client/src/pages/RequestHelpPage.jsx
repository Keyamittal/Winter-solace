import { useEffect, useState } from "react";
import { ShieldAlert, CheckCircle2, Heart, PawPrint, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const ITEM_CATEGORIES = [
  "Blankets & Bedding",
  "Warm Clothing",
  "Winter Accessories",
  "Hot Meals & Food",
  "Animal Care Supplies",
];

export default function RequestHelpPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    supportCategory: "Person / Household",
    itemCategory: "Blankets & Bedding",
    description: "",
    quantity: 1,
    urgency: "Priority",
    generalArea: "North Ward",
    safeContactMethod: "Safe Helper Call",
    beSomeonesSanta: true,
    consentGiven: true,
  });

  const loadRequests = async () => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in or create a profile first before sending a request.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    setError("");
    setFeedback("");
    try {
      await api.createRequest({
        ...form,
        requestKind: "self",
        requesterId: user?.id || "usr_req_1",
      });
      setFeedback(
        "Your request has been safely shared. Your address and phone number stay completely private."
      );
      setForm((prev) => ({ ...prev, description: "" }));
      await loadRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">
        {/* Header with Winter Photo */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#1D2D35] bg-[#E7ECEE] px-4 py-1.5 rounded-full">
                <Heart size={13} />
                Asking for Help • Safe &amp; Private
              </span>
              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-4 leading-tight">
                We are here{" "}
                <span className="italic text-[#B85D3B]">for you.</span>
              </h1>
              <p className="text-lg text-[#3D484E] leading-relaxed mt-3 max-w-2xl">
                If you, your family, or a street animal near you needs warmth
                this winter, tell us gently here. Your private details are never
                shown publicly.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <Link
                  to="/elder"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#4A6B57] bg-[#E6EFE8] px-4 py-2 rounded-full hover:opacity-90 transition"
                >
                  Elderly or living alone? Open Simple View
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/report"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#9A6E28] bg-[#F7EEDB] px-4 py-2 rounded-full hover:opacity-90 transition"
                >
                  Saw someone else in need? Report here
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 h-64 lg:h-full min-h-[240px] relative">
              <img
                src="/images/winter-scarf-snow.jpg"
                alt="Person wrapping a warm wool scarf around themselves in winter snow"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-white">
                Only your general area and item needed are shared with helpers.
              </p>
            </div>
          </div>
        </section>

        <div className="mb-8 rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/30 p-5 flex items-start gap-3">
          <ShieldAlert size={22} className="text-[#B85D3B] shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base text-[#4A2E20] leading-6">
            <strong>Please note:</strong> SOLACE is for community kindness—not
            emergency medical or vet care. If someone or an animal is in
            immediate danger, please call local emergency services right away.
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
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm space-y-5"
          >
            <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
              Tell us what you need
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {["Person / Household", "Animal Care"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      supportCategory: cat,
                      itemCategory:
                        cat === "Animal Care"
                          ? "Animal Care Supplies"
                          : "Blankets & Bedding",
                    })
                  }
                  className={`py-3.5 px-3 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-2 transition ${
                    form.supportCategory === cat
                      ? "bg-[#1D2D35] text-white border-[#1D2D35]"
                      : "bg-[#FAF7F0] text-[#1D2D35] border-[#D8CFC2]"
                  }`}
                >
                  {cat === "Animal Care" ? <PawPrint size={16} /> : <Heart size={16} />}
                  {cat}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                What would help most?
              </label>
              <select
                value={form.itemCategory}
                onChange={(e) =>
                  setForm({ ...form, itemCategory: e.target.value })
                }
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Short note (please do not write your home address or phone)
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="For example: Two warm blankets for cold nights"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  How many?
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  How soon?
                </label>
                <select
                  value={form.urgency}
                  onChange={(e) =>
                    setForm({ ...form, urgency: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                >
                  <option value="Standard">This week is fine</option>
                  <option value="Priority">Soon please</option>
                  <option value="Urgent">Urgent (cold tonight)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  General Area
                </label>
                <input
                  required
                  type="text"
                  value={form.generalArea}
                  onChange={(e) =>
                    setForm({ ...form, generalArea: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  How should we reach you?
                </label>
                <select
                  value={form.safeContactMethod}
                  onChange={(e) =>
                    setForm({ ...form, safeContactMethod: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                >
                  <option value="Safe Helper Call">Safe Helper Call</option>
                  <option value="In-App Message">In-App Message</option>
                  <option value="Volunteer Drop-off">Volunteer Drop-off</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-3 text-sm text-[#3D484E] pt-1">
              <input
                type="checkbox"
                checked={form.beSomeonesSanta}
                onChange={(e) =>
                  setForm({ ...form, beSomeonesSanta: e.target.checked })
                }
                className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
              />
              <span>
                Include this in <strong>Be Someone&apos;s Santa</strong> so a
                neighbour can send a wrapped gift.
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-[#3D484E]">
              <input
                type="checkbox"
                required
                checked={form.consentGiven}
                onChange={(e) =>
                  setForm({ ...form, consentGiven: e.target.checked })
                }
                className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
              />
              <span>
                I agree to share only my general neighbourhood and what item is
                needed.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1D2D35] text-white py-4 rounded-full font-semibold text-base hover:bg-[#B85D3B] transition disabled:opacity-60 shadow-sm"
            >
              {submitting ? "Sending..." : "Ask for Support"}
            </button>
          </form>

          {/* Privacy-Protected Requests & Status */}
          <div className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Requests &amp; Live Status
              </h2>
              <span className="text-sm text-[#5C6468]">
                {requests.length} total
              </span>
            </div>

            <div className="space-y-4">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E6EFE8] text-[#4A6B57]">
                        {r.personSituation || r.supportCategory}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F4E7DC] text-[#B85D3B]">
                        {r.urgency}
                      </span>
                      {r.beSomeonesSanta && (
                        <span className="text-xs font-semibold text-[#9A6E28]">
                          ★ Be Someone&apos;s Santa
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-lg text-[#1D2D35] mt-2">
                      {r.itemCategory} (Need {r.quantity})
                    </h3>
                    <p className="text-base text-[#3D484E] mt-1">
                      {r.description}
                    </p>
                    <p className="text-sm text-[#5C6468] mt-1.5">
                      Area: {r.generalArea} • Personal details kept private
                    </p>
                  </div>

                  <span className="self-start sm:self-center text-sm font-semibold px-4 py-1.5 rounded-full bg-white border border-[#E5DDD0] text-[#1D2D35] shrink-0">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
