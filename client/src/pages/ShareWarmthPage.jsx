import { useEffect, useState } from "react";
import {
  Gift,
  Sparkles,
  CheckCircle2,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const CATEGORIES = [
  "Blankets & Bedding",
  "Warm Clothing",
  "Winter Accessories",
  "Hot Meals & Food",
  "Animal Care Supplies",
];

export default function ShareWarmthPage() {
  const { user } = useAuth();

  const [donations, setDonations] = useState([]);
  const [matches, setMatches] = useState([]);
  const [openRequests, setOpenRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [approvingMatch, setApprovingMatch] = useState(null);

  const [form, setForm] = useState({
    category: "Blankets & Bedding",
    description: "",
    quantity: 2,
    condition: "New",
    generalArea: "North Ward",
    giftWrap: true,
    greetingMessage: "",
  });

  // Load donations, matches and requests from AWS
  const loadData = async () => {
    try {
      setError("");

      const [donRes, matRes, reqRes] = await Promise.all([
        api.getDonations(),
        api.getMatches(),
        api.getRequests(),
      ]);

      setDonations(
        Array.isArray(donRes?.donations) ? donRes.donations : []
      );

      setMatches(
        Array.isArray(matRes?.matches) ? matRes.matches : []
      );

      setOpenRequests(
        (Array.isArray(reqRes?.requests) ? reqRes.requests : []).filter(
          (r) => r.status === "Open"
        )
      );
    } catch (err) {
      console.error("Error loading Share Warmth data:", err);
      setError(err.message || "Unable to load community data.");
    }
  };

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [donRes, matRes, reqRes] = await Promise.all([
          api.getDonations(),
          api.getMatches(),
          api.getRequests(),
        ]);

        if (!active) return;

        setDonations(
          Array.isArray(donRes?.donations) ? donRes.donations : []
        );

        setMatches(
          Array.isArray(matRes?.matches) ? matRes.matches : []
        );

        setOpenRequests(
          (Array.isArray(reqRes?.requests) ? reqRes.requests : []).filter(
            (r) => r.status === "Open"
          )
        );
      } catch (err) {
        if (active) {
          console.error("Error fetching Share Warmth data:", err);
          setError(err.message || "Unable to load community data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, []);

  // Prefill donation form from a community request
  const prefillForRequest = (req) => {
    setForm((prev) => ({
      ...prev,
      category: CATEGORIES.includes(req.itemCategory)
        ? req.itemCategory
        : prev.category,
      generalArea: req.generalArea || prev.generalArea,
      quantity: Math.max(1, Number(req.quantity) || 1),
    }));

    setFeedback(
      `Your gift form is ready for "${req.itemCategory}". Add a note and send your gift!`
    );

    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  // Submit a new donation
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in or create a profile first before sending a gift.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      await api.createDonation({
        ...form,
        donorId: user?.id || "usr_donor_1",
        donorName: user?.displayName || "Kind Neighbour",
      });

      setFeedback(
        "Thank you! Your gift has been listed successfully."
      );

      setForm((prev) => ({
        ...prev,
        description: "",
        greetingMessage: "",
      }));

      await loadData();
    } catch (err) {
      console.error("Donation submission error:", err);
      setError(err.message || "Could not submit your gift.");
    } finally {
      setSubmitting(false);
    }
  };

  // Approve a suggested match
  const handleApproveMatch = async (matchId) => {
    if (!matchId) {
      setError("Match ID is missing. Please refresh and try again.");
      return;
    }

    try {
      setApprovingMatch(matchId);
      setError("");
      setFeedback("");

      await api.reviewMatch(matchId, "Approved");

      setFeedback(
        "Wonderful! This match has been approved for the next delivery step."
      );

      await loadData();
    } catch (err) {
      console.error("Match approval error:", err);
      setError(err.message || "Could not approve this match.");
    } finally {
      setApprovingMatch(null);
    }
  };

  // Get a readable match status
  const getMatchStatus = (status) => {
    if (status === "Approved") return "Ready for Delivery";
    if (status === "Suggested") return "Suggested Match";
    if (status === "Pending") return "Waiting for Approval";
    return status || "Waiting for Approval";
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">

        {/* Header */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B85D3B] bg-[#F4E7DC] px-4 py-1.5 rounded-full">
                <Gift size={13} />
                Give Warmth • Donor Hub
              </span>

              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-4 leading-tight">
                Share a{" "}
                <span className="italic text-[#B85D3B]">
                  warm gift.
                </span>
              </h1>

              <p className="text-lg text-[#3D484E] leading-relaxed mt-3 max-w-2xl">
                Have an extra blanket, warm coat, or pet bedding?
                Share it here and we&apos;ll match it directly with
                an elder, family, or community lookout near you.
              </p>
            </div>

            <div className="lg:col-span-5 h-60 lg:h-full min-h-[220px] relative">
              <img
                src="/images/winter-sweaters.jpg"
                alt="Folded warm knitted winter sweaters"
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/55 via-transparent to-transparent" />

              <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-white">
                Every wrapped gift includes a warm note from a caring neighbour.
              </p>
            </div>
          </div>
        </section>

        {/* Feedback */}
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

        {/* Community Needs */}
        {openRequests.length > 0 && (
          <section className="mb-10 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B85D3B]">
                  Live Community Needs
                </span>

                <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mt-1">
                  Neighbours Waiting for Warmth Right Now
                </h2>
              </div>

              <Link
                to="/report"
                className="text-sm font-semibold text-[#B85D3B] inline-flex items-center gap-1 hover:underline"
              >
                View all community lookouts
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {openRequests.slice(0, 3).map((req) => (
                <div
                  key={req.id || req.requestId}
                  className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4E7DC] text-[#B85D3B]">
                        {req.urgency || "Community Need"}
                      </span>

                      <span className="text-xs font-semibold text-[#5C6468]">
                        {req.generalArea || req.location || "Neighbourhood"}
                      </span>
                    </div>

                    <h3 className="font-semibold text-base text-[#1D2D35] mt-2">
                      {req.itemCategory || req.category} (Need {req.quantity})
                    </h3>

                    <p className="text-sm text-[#3D484E] mt-1 line-clamp-2">
                      {req.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => prefillForRequest(req)}
                    className="w-full text-sm font-semibold bg-[#1D2D35] text-white py-2.5 rounded-full hover:bg-[#B85D3B] transition"
                  >
                    Donate for This Need
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Donation Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2.5 text-[#1D2D35]">
              <Gift size={22} className="text-[#B85D3B]" />

              <h2 className="font-['Playfair_Display'] text-2xl">
                What would you like to give?
              </h2>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Type of item
              </label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Tell us a little about it
              </label>

              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="For example: 2 soft wool blankets, clean and folded"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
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
                  max={100}
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      quantity: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  Condition
                </label>

                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
                >
                  <option value="New">Brand New</option>
                  <option value="Gently Used — Clean">
                    Clean &amp; Gently Used
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Your neighbourhood (never your street address)
              </label>

              <input
                required
                type="text"
                value={form.generalArea}
                onChange={(e) =>
                  setForm({ ...form, generalArea: e.target.value })
                }
                placeholder="For example: North Ward"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
            </div>

            <div className="rounded-2xl bg-[#F3ECE1] border border-[#E5DDD0] p-4 space-y-3">
              <label className="flex items-center gap-3 text-base font-semibold text-[#1D2D35]">
                <input
                  type="checkbox"
                  checked={form.giftWrap}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      giftWrap: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-[#B85D3B]"
                />

                Wrap it like a Christmas gift with a kind note
              </label>

              {form.giftWrap && (
                <input
                  type="text"
                  value={form.greetingMessage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      greetingMessage: e.target.value,
                    })
                  }
                  placeholder="Write a warm message (optional)..."
                  className="w-full rounded-xl border border-[#D8CFC2] bg-white px-4 py-3 text-base text-[#1D2D35]"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#B85D3B] text-white py-4 rounded-full font-semibold text-base hover:bg-[#9C492B] transition disabled:opacity-60 shadow-sm"
            >
              {submitting ? "Sending..." : "Send Your Gift"}
            </button>
          </form>

          {/* Matches and Donations */}
          <div className="lg:col-span-7 space-y-8">

            {/* Suggested Matches */}
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <Sparkles size={20} className="text-[#B85D3B]" />

                  <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                    People Who Match Your Gift
                  </h2>
                </div>
              </div>

              {loading ? (
                <p className="text-base text-[#3D484E]">
                  Checking nearby needs...
                </p>
              ) : matches.length === 0 ? (
                <p className="text-base text-[#3D484E]">
                  No matches yet. We will match your gift as soon as someone nearby asks.
                </p>
              ) : (
                <div className="divide-y divide-[#88A9C4]/45">
                  {matches.slice(0, 5).map((m, index) => {
                    const matchId = m.matchId || m.id;
                    const giftCategory =
                      m.donationCategory || m.donation?.category || "Gift";
                    const giftQuantity =
                      m.donationQuantity ?? m.donation?.quantity ?? 0;
                    const requestCategory =
                      m.requestCategory ||
                      m.request?.itemCategory ||
                      "Community Need";
                    const supportCategory =
                      m.supportCategory || m.request?.supportCategory || "";
                    const requestQuantity =
                      m.requestQuantity ?? m.request?.quantity ?? 0;
                    const suggestedQuantity =
                      m.suggestedQuantity ??
                      Math.min(Number(giftQuantity), Number(requestQuantity));
                    const location =
                      m.location ||
                      m.request?.generalArea ||
                      m.donation?.generalArea ||
                      "Neighbourhood";
                    const status = m.reviewStatus || m.status || "Pending";
                    const score = m.score ?? m.matchScore;

                    const title =
                      requestCategory && requestCategory !== giftCategory
                        ? `${giftCategory} → ${requestCategory}`
                        : giftCategory;

                    const meta = [
                      supportCategory,
                      location,
                      suggestedQuantity > 0 ? `Qty ${suggestedQuantity}` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <div
                        key={matchId || index}
                        className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base text-[#1D2D35] truncate">
                            {title}
                          </h3>
                          <p className="text-sm text-[#4A6275] mt-0.5">{meta}</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-medium text-[#2A5476] whitespace-nowrap">
                            {score != null ? `${score}% match · ` : ""}
                            {getMatchStatus(status)}
                          </span>

                          {status !== "Approved" && (
                            <button
                              type="button"
                              disabled={!matchId || approvingMatch === matchId}
                              onClick={() => handleApproveMatch(matchId)}
                              className="text-xs font-semibold bg-[#1D2D35] text-white px-4 py-2 rounded-full hover:bg-[#B85D3B] transition disabled:opacity-50 whitespace-nowrap"
                            >
                              {approvingMatch === matchId
                                ? "Approving..."
                                : "Confirm & Send"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recently Shared Gifts */}
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
              <div className="flex items-center gap-2.5 mb-5">
                <HeartHandshake size={20} className="text-[#4A6B57]" />

                <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                  Gifts Shared Recently
                </h2>
              </div>

              {donations.length === 0 ? (
                <p className="text-base text-[#3D484E]">
                  No gifts shared yet. Be the first to spread some warmth!
                </p>
              ) : (
                <div className="space-y-3">
                  {donations.map((d, index) => (
                    <div
                      key={d.id || d.donationId || index}
                      className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-base text-[#1D2D35]">
                            {d.category || d.itemCategory || "Community Gift"}
                          </span>

                          {d.giftWrap && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F4E7DC] text-[#B85D3B] font-semibold">
                              Gift Wrapped
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-[#3D484E] mt-1">
                          {d.description || "A gift shared with kindness."}
                        </p>

                        <p className="text-sm text-[#5C6468] mt-1">
                          Quantity: {d.quantity ?? 0} •{" "}
                          {d.generalArea || d.location || "Neighbourhood"}
                        </p>
                      </div>

                      <span className="self-start sm:self-center text-sm font-semibold px-3.5 py-1.5 rounded-full bg-[#E6EFE8] text-[#4A6B57] shrink-0">
                        {d.status || "Available"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}