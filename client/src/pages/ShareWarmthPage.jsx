import { useEffect, useState } from "react";
import {
  Gift,
  CheckCircle2,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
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
  const location = useLocation();

  const [donations, setDonations] = useState([]);
  const [openRequests, setOpenRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    category: "Blankets & Bedding",
    description: "",
    quantity: 2,
    condition: "New",
    generalArea: "North Ward",
    pickupAddress: "",
    donorPhone: "",
    giftWrap: true,
    greetingMessage: "",
  });
  const [checkInDetails, setCheckInDetails] = useState({});
  const [checkInBusyId, setCheckInBusyId] = useState(null);

  const isRealItem = (item, prefix) =>
    Boolean(item) &&
    item.isDemo !== true &&
    !(prefix && String(item.id || "").startsWith(prefix));

  const isCheckInCall = (req) =>
    String(req?.itemCategory || req?.category || "").toLowerCase() ===
    "helper check-in call";

  const isVisibleCommunityNeed = (r) => {
    if (!isRealItem(r, "req_demo_")) return false;
    if (r.status === "Open") return true;
    if (
      isCheckInCall(r) &&
      r.status === "In Progress" &&
      user?.id &&
      r.helperId === user.id
    ) {
      return true;
    }
    return false;
  };

  // Load donations and open requests from AWS (real live data only)
  const loadData = async () => {
    try {
      setError("");

      const [donRes, reqRes] = await Promise.all([
        api.getDonations(),
        api.getRequests(),
      ]);

      setDonations(
        (Array.isArray(donRes?.donations) ? donRes.donations : []).filter((d) =>
          isRealItem(d, "don_demo_")
        )
      );

      setOpenRequests(
        (Array.isArray(reqRes?.requests) ? reqRes.requests : []).filter(
          isVisibleCommunityNeed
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
        const [donRes, reqRes] = await Promise.all([
          api.getDonations(),
          api.getRequests(),
        ]);

        if (!active) return;

        setDonations(
          (Array.isArray(donRes?.donations) ? donRes.donations : []).filter((d) =>
            isRealItem(d, "don_demo_")
          )
        );

        setOpenRequests(
          (Array.isArray(reqRes?.requests) ? reqRes.requests : []).filter(
            isVisibleCommunityNeed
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
  }, [user?.id]);

  const handleAcceptCheckIn = async (req) => {
    if (!user) {
      setError("Please sign in first to check in on a neighbour.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setCheckInBusyId(req.id);
    setError("");
    setFeedback("");
    try {
      const res = await api.checkInRequest(req.id, {
        action: "accept",
        helperId: user.id,
        helperName: user.displayName,
      });
      if (res?.request) {
        setCheckInDetails((prev) => ({
          ...prev,
          [req.id]: res.request,
        }));
      }
      setFeedback(
        "Thank you for stepping in! Their private contact details are now shown below so you can call and check on them."
      );
      await loadData();
    } catch (err) {
      setError(err.message || "Could not accept this check-in call.");
    } finally {
      setCheckInBusyId(null);
    }
  };

  const handleCompleteCheckIn = async (req) => {
    if (!user) return;
    setCheckInBusyId(req.id);
    setError("");
    setFeedback("");
    try {
      await api.checkInRequest(req.id, {
        action: "complete",
        helperId: user.id,
        helperName: user.displayName,
      });
      setCheckInDetails((prev) => {
        const next = { ...prev };
        delete next[req.id];
        return next;
      });
      setFeedback(
        "Thank you for checking in! This act of kindness is now verified and lights up the Christmas tree."
      );
      await loadData();
    } catch (err) {
      setError(err.message || "Could not complete this check-in call.");
    } finally {
      setCheckInBusyId(null);
    }
  };

  // Prefill donation form from a community request
  const prefillForRequest = (req) => {
    setForm((prev) => ({
      ...prev,
      category: CATEGORIES.includes(req.itemCategory)
        ? req.itemCategory
        : prev.category,
      generalArea: req.generalArea || prev.generalArea,
      quantity: Math.max(1, Number(req.quantity) || 1),
      description: req.description
        ? `For need: ${req.description}`
        : prev.description,
    }));

    setFeedback(
      `Prefilled from "${req.itemCategory}" in ${req.generalArea || "your area"}. Review or complete the details below and click Send Your Gift.`
    );

    const formEl = document.getElementById("share-warmth-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 180, behavior: "smooth" });
    }
  };

  // Auto-prefill when arriving from a lookout alert's "Open" button
  useEffect(() => {
    const incoming = location.state?.prefillRequest;
    if (!incoming) return;

    setForm((prev) => ({
      ...prev,
      category: CATEGORIES.includes(incoming.itemCategory)
        ? incoming.itemCategory
        : prev.category,
      generalArea: incoming.generalArea || prev.generalArea,
      quantity: Math.max(1, Number(incoming.quantity) || 1),
      description: incoming.description
        ? `For need: ${incoming.description}`
        : prev.description,
    }));

    setFeedback(
      `Prefilled from "${incoming.itemCategory}" in ${incoming.generalArea || "your area"}. Review or complete the details below and click Send Your Gift.`
    );

    setTimeout(() => {
      const formEl = document.getElementById("share-warmth-form");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 150);
  }, [location.state]);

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

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">

        {/* Header */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-7 sm:h-[500px]">
          <div className="flex flex-col sm:flex-row h-full items-stretch">
            <div className="flex-1 p-7 sm:p-10 flex flex-col justify-center">
              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] leading-tight">
                Share a{" "}
                <span className="italic text-[#B85D3B]">
                  warm gift.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#3D484E] leading-relaxed mt-3 max-w-xl">
                Have an extra blanket, warm coat, or pet bedding?
                Share it here and we&apos;ll match it directly with
                an elder, family, or community lookout near you.
              </p>
            </div>

            <div className="sm:w-[380px] h-96 sm:h-[500px] shrink-0 relative">
              <img
                src="/images/winter-sweaters.jpg"
                alt="Folded warm knitted winter sweaters"
                className="w-full h-full object-cover object-center"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />

              <p className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm font-semibold text-white leading-snug">
                Every wrapped gift includes a warm note.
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Donation Form */}
          <form
            id="share-warmth-form"
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm space-y-5 scroll-mt-28"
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
                Your neighbourhood / area
              </label>

              <input
                required
                type="text"
                value={form.generalArea}
                onChange={(e) =>
                  setForm({ ...form, generalArea: e.target.value })
                }
                placeholder="For example: North Ward, Sirsa"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Full pickup address
              </label>

              <input
                required
                type="text"
                value={form.pickupAddress}
                onChange={(e) =>
                  setForm({ ...form, pickupAddress: e.target.value })
                }
                placeholder="House/flat number, street, landmark"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
              <p className="text-xs text-[#4A6275] mt-1">
                Only shown to the volunteer who accepts your pickup.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                Your phone number
              </label>

              <input
                required
                type="tel"
                value={form.donorPhone}
                onChange={(e) =>
                  setForm({ ...form, donorPhone: e.target.value })
                }
                placeholder="For example: +91 98765 43210"
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-base text-[#1D2D35]"
              />
              <p className="text-xs text-[#4A6275] mt-1">
                Shared only with the assigned volunteer so they can call during pickup.
              </p>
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

          {/* Right Column: Gifts Shared Recently + Live Community Needs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
              <div className="flex items-center gap-2.5 mb-5">
                <HeartHandshake size={20} className="text-[#4A6B57]" />

                <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                  Gifts Shared Recently
                </h2>
              </div>

              {loading ? (
                <p className="text-base text-[#3D484E]">
                  Loading recent gifts...
                </p>
              ) : donations.length === 0 ? (
                <p className="text-base text-[#3D484E]">
                  No gifts shared yet. Be the first to spread some warmth!
                </p>
              ) : (
                <div className="divide-y divide-[#4F6E88]/35">
                  {donations.map((d, index) => (
                    <div
                      key={d.id || d.donationId || index}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-base text-[#1D2D35]">
                            {d.category || d.itemCategory || "Community Gift"}
                          </span>

                          {d.giftWrap && (
                            <span className="text-xs font-medium text-[#2A5476]">
                              · Gift Wrapped
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-[#3D484E] mt-0.5">
                          {d.description || "A gift shared with kindness."}
                        </p>

                        <p className="text-xs text-[#4A6275] mt-1">
                          Quantity: {d.quantity ?? 0} •{" "}
                          {d.generalArea || d.location || "Neighbourhood"}
                        </p>
                      </div>

                      <span className="self-start sm:self-center text-xs font-semibold text-[#1B3B54] shrink-0">
                        {d.status || "Available"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Community Needs */}
            {openRequests.length > 0 && (
              <section className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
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
                    View all lookouts
                    <ArrowRight size={15} />
                  </Link>
                </div>

                <div className="divide-y divide-[#4F6E88]/35">
                  {openRequests.slice(0, 5).map((req) => {
                    const isCall = isCheckInCall(req);
                    const unlocked = checkInDetails[req.id];
                    const acceptedByMe =
                      isCall &&
                      (Boolean(unlocked) ||
                        (req.status === "In Progress" &&
                          user?.id &&
                          req.helperId === user.id));
                    const contactPhone = unlocked?.contactPhone || "";

                    return (
                      <div
                        key={req.id || req.requestId}
                        className="py-3.5 first:pt-1 last:pb-1 space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <h3 className="font-semibold text-base text-[#1D2D35]">
                                {isCall
                                  ? req.itemCategory || req.category
                                  : `${req.itemCategory || req.category} (Need ${req.quantity})`}
                              </h3>

                              <span className="text-xs font-medium text-[#2A5476]">
                                · {req.urgency || "Community Need"} ·{" "}
                                {req.generalArea || req.location || "Neighbourhood"}
                              </span>
                            </div>

                            <p className="text-sm text-[#3D484E] mt-0.5">
                              {req.description}
                            </p>
                          </div>

                          {isCall ? (
                            acceptedByMe ? (
                              <button
                                type="button"
                                disabled={checkInBusyId === req.id}
                                onClick={() => handleCompleteCheckIn(req)}
                                className="self-start sm:self-center text-xs font-semibold bg-[#4A6B57] text-white px-4 py-2 rounded-full hover:opacity-90 transition shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                {checkInBusyId === req.id
                                  ? "Saving..."
                                  : "I Checked In"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={checkInBusyId === req.id}
                                onClick={() => handleAcceptCheckIn(req)}
                                className="self-start sm:self-center text-xs font-semibold bg-[#1B3B54] text-white px-4 py-2 rounded-full hover:bg-[#132A3C] transition shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                {checkInBusyId === req.id
                                  ? "Opening..."
                                  : "Check In"}
                              </button>
                            )
                          ) : (
                            <button
                              type="button"
                              onClick={() => prefillForRequest(req)}
                              className="self-start sm:self-center text-xs font-semibold bg-[#1B3B54] text-white px-4 py-2 rounded-full hover:bg-[#132A3C] transition shrink-0 cursor-pointer"
                            >
                              Donate
                            </button>
                          )}
                        </div>

                        {acceptedByMe && (
                          <div className="border-l-2 border-[#1B3B54] pl-3 py-1 text-sm text-[#1D2D35]">
                            {contactPhone ? (
                              <p className="font-medium">
                                Call to check in:{" "}
                                <a
                                  href={`tel:${contactPhone}`}
                                  className="text-[#1B3B54] font-semibold underline hover:text-[#0B2031]"
                                >
                                  {contactPhone}
                                </a>
                              </p>
                            ) : (
                              <p className="text-xs text-[#3D484E]">
                                No phone number was saved on this older request. Once
                                you have checked in, click &quot;I Checked In&quot; to mark
                                it complete.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
