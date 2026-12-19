import { useEffect, useState } from "react";
import {
  Heart,
  PhoneCall,
  Soup,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  BedDouble,
  Shirt,
  Clock,
  Coffee,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const WARMTH_CHOICES = [
  {
    label: "Warm Blankets",
    itemCategory: "Blankets & Bedding",
    icon: BedDouble,
    helper: "Thick woollen blankets or quilts for cold nights",
  },
  {
    label: "Coat or Shawl",
    itemCategory: "Warm Clothing",
    icon: Shirt,
    helper: "Warm sweater, cardigan, shawl, or thermal socks",
  },
  {
    label: "Hot Meals & Tea",
    itemCategory: "Hot Meals & Food",
    icon: Soup,
    helper: "Warm home-cooked food, soup, or tea essentials",
  },
  {
    label: "Winter Accessories",
    itemCategory: "Winter Accessories",
    icon: Sparkles,
    helper: "Warm cap, scarf, gloves, or hot-water bottle",
  },
];

const CALL_SLOTS = ["Morning 9–12", "Afternoon 12–4", "Evening 4–7"];
const CALL_TOPICS = [
  "Friendly Check-In",
  "Share a Winter Recipe",
  "Share a Home Remedy / Nuskha",
];

export default function ElderSupportPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("warmth");
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [callSubmitting, setCallSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [checkInStatus, setCheckInStatus] = useState(() => {
    try {
      return localStorage.getItem("solace_elder_checkin") || "";
    } catch {
      return "";
    }
  });
  const [checkInTime, setCheckInTime] = useState(() => {
    try {
      return localStorage.getItem("solace_elder_checkin_time") || "";
    } catch {
      return "";
    }
  });
  const [checkInStreak, setCheckInStreak] = useState(() => {
    try {
      return Number(localStorage.getItem("solace_elder_streak") || 1);
    } catch {
      return 1;
    }
  });
  const [callSubmitted, setCallSubmitted] = useState(false);

  const [form, setForm] = useState({
    itemCategory: "Blankets & Bedding",
    description: "",
    quantity: 1,
    urgency: "Priority",
    generalArea: "North Ward",
    safeContactMethod: "Gentle Phone Call from Helper",
    consentGiven: true,
    beSomeonesSanta: true,
  });

  const [callForm, setCallForm] = useState({
    slot: "Evening 4–7",
    topic: "Share a Winter Recipe",
    language: "Hindi & English",
    generalArea: "North Ward",
    note: "",
  });

  useEffect(() => {
    let active = true;
    api
      .getRequests()
      .then((reqRes) => {
        if (active) setRequests(reqRes.requests || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAskWarmth = async (e) => {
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
        supportCategory: "Person / Household",
        requestKind: "elder",
        personSituation: "Elder / Living Alone",
        requesterId: user?.id || "usr_elder_1",
      });
      setFeedback(
        "We received your request gently. A nearby helper will bring warmth to your area — your private address is never shown publicly."
      );
      setForm((prev) => ({ ...prev, description: "" }));
      const reqRes = await api.getRequests();
      setRequests(reqRes.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickCheckIn = (choice) => {
    setCheckInStatus(choice);
    setError("");
    setCallSubmitted(false);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    const todayKey = new Date().toDateString();

    try {
      localStorage.setItem("solace_elder_checkin", choice);
      if (choice === "doing-well") {
        const lastDate = localStorage.getItem("solace_elder_checkin_date");
        const nextStreak =
          lastDate && lastDate !== todayKey ? checkInStreak + 1 : checkInStreak;
        setCheckInStreak(nextStreak);
        setCheckInTime(nowTime);
        localStorage.setItem("solace_elder_checkin_time", nowTime);
        localStorage.setItem("solace_elder_checkin_date", todayKey);
        localStorage.setItem("solace_elder_streak", String(nextStreak));
      }
    } catch {
      // ignore
    }

    if (choice === "need-warmth") {
      setActiveTab("warmth");
      setFeedback("Let us know what would keep you warm tonight below.");
    } else if (choice === "want-call") {
      setFeedback("");
    } else {
      setFeedback(
        "Thank you for checking in! We are so glad you are warm and doing well today."
      );
    }
  };

  const handleRequestCall = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in or create a profile first before requesting a call.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setCallSubmitting(true);
    setError("");
    try {
      await api.createRequest({
        supportCategory: "Person / Household",
        itemCategory: "Helper Check-In Call",
        description: `${callForm.topic} · Preferred: ${callForm.slot} (${callForm.language})${
          callForm.note.trim() ? ` — ${callForm.note.trim()}` : ""
        }`,
        quantity: 1,
        urgency: "Standard",
        generalArea: callForm.generalArea || "North Ward",
        safeContactMethod: "Gentle Phone Call from Helper",
        consentGiven: true,
        beSomeonesSanta: false,
        requestKind: "elder",
        personSituation: "Elder / Living Alone",
        requesterId: user?.id || "usr_elder_1",
      });
      setCallSubmitted(true);
      setFeedback(
        `Your call request (${callForm.slot} · ${callForm.topic}) has been saved safely.`
      );
      setCallForm((prev) => ({ ...prev, note: "" }));
      const reqRes = await api.getRequests();
      setRequests(reqRes.requests || []);
    } catch (err) {
      setError(err.message || "Could not send your call request.");
    } finally {
      setCallSubmitting(false);
    }
  };

  const myElderRequests = requests.filter(
    (r) => r.requestKind === "elder" || r.requesterId === user?.id
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-8 md:py-11">
        {/* Warm Reassuring Elder Hero with Winter Photos */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-8">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4A6B57] bg-[#E6EFE8] px-3.5 py-1 rounded-full">
                <Heart size={13} />
                Calm &amp; Simple Elder Space
              </span>

              <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl text-[#1D2D35] mt-3 leading-tight">
                You are warm, heard, and{" "}
                <span className="italic text-[#4A6B57]">never alone.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#3D484E] leading-relaxed mt-3">
                Everything here uses large, clear buttons. Ask for a warm
                blanket, request a meal, or let our local helpers know you are
                okay today.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5 text-sm text-[#4A6B57] font-medium">
                <span className="inline-flex items-center gap-1.5 bg-[#FAF7F0] border border-[#E5DDD0] px-3.5 py-1.5 rounded-full">
                  <ShieldCheck size={16} />
                  Your address stays private
                </span>
                <span className="inline-flex items-center gap-1.5 bg-[#FAF7F0] border border-[#E5DDD0] px-3.5 py-1.5 rounded-full">
                  <PhoneCall size={16} />
                  Gentle helper check-ins
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-2 p-4 bg-[#F3ECE1]/60 h-full">
              <div className="rounded-2xl overflow-hidden h-48 sm:h-52 border border-[#E5DDD0]">
                <img
                  src="/images/elder-porch-snow.jpg"
                  alt="Older woman in warm winter coat standing on a snowy porch"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden h-48 sm:h-52 border border-[#E5DDD0]">
                <img
                  src="/images/elder-scarf-warm.jpg"
                  alt="Smiling elderly man wrapped in a warm knitted scarf"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Two Big, Clear Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
          <button
            type="button"
            onClick={() => setActiveTab("warmth")}
            className={`rounded-3xl p-4 border-2 text-left transition flex items-center gap-3.5 ${
              activeTab === "warmth"
                ? "bg-[#4A6B57] text-white border-[#4A6B57] shadow-md"
                : "bg-white text-[#1D2D35] border-[#E5DDD0] hover:border-[#4A6B57]"
            }`}
          >
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTab === "warmth"
                  ? "bg-white/20 text-white"
                  : "bg-[#E6EFE8] text-[#4A6B57]"
              }`}
            >
              <BedDouble size={22} />
            </div>
            <div>
              <p className="text-base font-bold">1. Ask for Warmth</p>
              <p
                className={`text-xs ${
                  activeTab === "warmth" ? "text-white/85" : "text-[#5C6468]"
                }`}
              >
                Blankets, shawls or meals
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("checkin")}
            className={`rounded-3xl p-4 border-2 text-left transition flex items-center gap-3.5 ${
              activeTab === "checkin"
                ? "bg-[#1D2D35] text-white border-[#1D2D35] shadow-md"
                : "bg-white text-[#1D2D35] border-[#E5DDD0] hover:border-[#1D2D35]"
            }`}
          >
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTab === "checkin"
                  ? "bg-white/20 text-white"
                  : "bg-[#E7ECEE] text-[#1D2D35]"
              }`}
            >
              <PhoneCall size={22} />
            </div>
            <div>
              <p className="text-base font-bold">2. Daily Check-In</p>
              <p
                className={`text-xs ${
                  activeTab === "checkin" ? "text-white/85" : "text-[#5C6468]"
                }`}
              >
                Tap once to say hello
              </p>
            </div>
          </button>
        </div>

        {feedback && (
          <div className="mb-6 rounded-2xl bg-[#E6EFE8] border border-[#4A6B57]/30 px-5 py-3.5 text-base text-[#1D2D35] flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#4A6B57] shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/40 px-5 py-3.5 text-base text-[#8C3D21]">
            {error}
          </div>
        )}

        {/* TAB 1: Simple Warmth Request */}
        {activeTab === "warmth" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <form
              onSubmit={handleAskWarmth}
              className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm space-y-5"
            >
              <div>
                <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                  What would keep you warm today?
                </h2>
                <p className="text-sm sm:text-base text-[#3D484E] mt-1">
                  Tap one item below — no complicated steps.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WARMTH_CHOICES.map((choice) => {
                  const Icon = choice.icon;
                  const active = form.itemCategory === choice.itemCategory;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, itemCategory: choice.itemCategory })
                      }
                      className={`rounded-2xl p-3.5 border-2 text-left transition flex items-start gap-3 ${
                        active
                          ? "bg-[#E6EFE8] border-[#4A6B57] text-[#1D2D35]"
                          : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#4A6B57]/60"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#4A6B57] shrink-0 shadow-xs">
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-base font-bold">{choice.label}</p>
                        <p className="text-xs text-[#4A565C] mt-0.5">
                          {choice.helper}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-sm font-bold text-[#1D2D35] mb-1.5">
                  Anything you want our helper to know? (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="For example: Living alone, a thick warm blanket would help on cold nights."
                  className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#1D2D35] mb-1.5">
                    Your Neighbourhood / Area
                  </label>
                  <input
                    required
                    type="text"
                    value={form.generalArea}
                    onChange={(e) =>
                      setForm({ ...form, generalArea: e.target.value })
                    }
                    placeholder="For example: North Ward"
                    className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#1D2D35] mb-1.5">
                    How soon do you need it?
                  </label>
                  <select
                    value={form.urgency}
                    onChange={(e) =>
                      setForm({ ...form, urgency: e.target.value })
                    }
                    className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35]"
                  >
                    <option value="Priority">Soon please (1–2 days)</option>
                    <option value="Urgent">Cold tonight — Urgent</option>
                    <option value="Standard">Anytime this week</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#4A6B57] text-white py-3.5 rounded-full font-bold text-base hover:bg-[#3B5947] transition disabled:opacity-60 shadow-sm"
              >
                {submitting ? "Sending gently..." : "Send My Warmth Request"}
              </button>
            </form>

            {/* Active Requests Status */}
            <div className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-6 shadow-sm space-y-4">
              <h2 className="font-['Playfair_Display'] text-xl text-[#1D2D35]">
                Your Warmth Requests
              </h2>
              {myElderRequests.length === 0 ? (
                <p className="text-sm text-[#3D484E]">
                  You haven&apos;t asked for anything yet. Whenever you are
                  ready, tap an item on the left.
                </p>
              ) : (
                <div className="space-y-3">
                  {myElderRequests.slice(0, 5).map((req) => (
                    <div
                      key={req.id}
                      className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#1D2D35]">
                          {req.itemCategory}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E6EFE8] text-[#4A6B57]">
                          {req.status}
                        </span>
                      </div>
                      {req.description && (
                        <p className="text-xs text-[#3D484E] mt-1">
                          {req.description}
                        </p>
                      )}
                      <p className="text-[11px] text-[#5C6468] mt-1">
                        Area: {req.generalArea} • Private &amp; Safe
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Gentle Daily Check-In */}
        {activeTab === "checkin" && (
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A6B57]">
                Gentle Daily Check-In
              </span>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#1D2D35] mt-1.5">
                How are you feeling today?
              </h2>
              <p className="text-base text-[#3D484E] mt-1.5">
                Just tap one button below so our caring neighbourhood team knows
                how your winter day is going.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => handleQuickCheckIn("doing-well")}
                className={`rounded-3xl p-5 border-2 text-left transition space-y-2 ${
                  checkInStatus === "doing-well"
                    ? "bg-[#E6EFE8] border-[#4A6B57] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#4A6B57]"
                }`}
              >
                <CheckCircle2 size={24} className="text-[#4A6B57]" />
                <p className="text-lg font-bold text-[#1D2D35]">
                  I&apos;m Warm &amp; Doing Well
                </p>
                <p className="text-sm text-[#3D484E]">
                  Let our helpers know you&apos;re cozy and fine today.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickCheckIn("want-call")}
                className={`rounded-3xl p-5 border-2 text-left transition space-y-2 ${
                  checkInStatus === "want-call"
                    ? "bg-[#F4E7DC] border-[#B85D3B] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#B85D3B]"
                }`}
              >
                <PhoneCall size={24} className="text-[#B85D3B]" />
                <p className="text-lg font-bold text-[#1D2D35]">
                  I&apos;d Like a Helper Call
                </p>
                <p className="text-sm text-[#3D484E]">
                  Pick a time to chat or share a winter recipe &amp; nuskha.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickCheckIn("need-warmth")}
                className={`rounded-3xl p-5 border-2 text-left transition space-y-2 ${
                  checkInStatus === "need-warmth"
                    ? "bg-[#E7ECEE] border-[#1D2D35] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#1D2D35]"
                }`}
              >
                <Heart size={24} className="text-[#1D2D35]" />
                <p className="text-lg font-bold text-[#1D2D35]">
                  I Need a Blanket or Meal
                </p>
                <p className="text-sm text-[#3D484E]">
                  Jump straight to our simple warmth request form.
                </p>
              </button>
            </div>

            {/* Inline Panel for Option 1: Warm & Doing Well */}
            {checkInStatus === "doing-well" && (
              <div className="bg-[#FAF7F0] border border-[#88A9C4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-[#D5E5F2] text-[#1E4463] flex items-center justify-center shrink-0">
                    <Coffee size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-base text-[#1D2D35]">
                      Glad you&apos;re warm today!
                    </p>
                    <p className="text-sm text-[#3D484E] mt-0.5">
                      {checkInTime
                        ? `Checked in at ${checkInTime}. `
                        : "Checked in for today. "}
                      Keep a warm cup of tea or water nearby, and tap again
                      tomorrow anytime.
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C6468]">
                    Daily Streak
                  </p>
                  <p className="text-lg font-bold text-[#1E4463]">
                    {checkInStreak} {checkInStreak === 1 ? "day" : "days"}
                  </p>
                </div>
              </div>
            )}

            {/* Inline Panel for Option 2: Request a Helper Call / Recipe Chat */}
            {checkInStatus === "want-call" && (
              <div className="bg-[#FAF7F0] border border-[#88A9C4] p-5 sm:p-6 space-y-4">
                {callSubmitted ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={22}
                      className="text-[#1E4463] shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="font-bold text-base text-[#1D2D35]">
                        Call request sent safely
                      </p>
                      <p className="text-sm text-[#3D484E] mt-0.5">
                        A helper or student looking to connect can see your
                        preferred window ({callForm.slot}) and topic (
                        {callForm.topic}). Your phone number stays private.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRequestCall} className="space-y-4">
                    <div className="flex items-center gap-2 text-[#1D2D35]">
                      <Clock size={18} className="text-[#1E4463]" />
                      <h3 className="font-bold text-base">
                        When would you like a call?
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#5C6468] mb-1">
                          Preferred Time
                        </label>
                        <select
                          value={callForm.slot}
                          onChange={(e) =>
                            setCallForm({ ...callForm, slot: e.target.value })
                          }
                          className="w-full border border-[#88A9C4] bg-white px-3 py-2.5 text-sm text-[#1D2D35]"
                        >
                          {CALL_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#5C6468] mb-1">
                          Topic
                        </label>
                        <select
                          value={callForm.topic}
                          onChange={(e) =>
                            setCallForm({ ...callForm, topic: e.target.value })
                          }
                          className="w-full border border-[#88A9C4] bg-white px-3 py-2.5 text-sm text-[#1D2D35]"
                        >
                          {CALL_TOPICS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#5C6468] mb-1">
                          Language
                        </label>
                        <input
                          type="text"
                          value={callForm.language}
                          onChange={(e) =>
                            setCallForm({
                              ...callForm,
                              language: e.target.value,
                            })
                          }
                          placeholder="Hindi & English"
                          className="w-full border border-[#88A9C4] bg-white px-3 py-2.5 text-sm text-[#1D2D35]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#5C6468] mb-1">
                          Area (General Only)
                        </label>
                        <input
                          required
                          type="text"
                          value={callForm.generalArea}
                          onChange={(e) =>
                            setCallForm({
                              ...callForm,
                              generalArea: e.target.value,
                            })
                          }
                          placeholder="North Ward"
                          className="w-full border border-[#88A9C4] bg-white px-3 py-2.5 text-sm text-[#1D2D35]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={callForm.note}
                        onChange={(e) =>
                          setCallForm({ ...callForm, note: e.target.value })
                        }
                        placeholder="Optional note (e.g. happy to share my ginger-jaggery kadha recipe)"
                        className="flex-1 border border-[#88A9C4] bg-white px-3.5 py-2.5 text-sm text-[#1D2D35]"
                      />
                      <button
                        type="submit"
                        disabled={callSubmitting}
                        className="bg-[#1D2D35] text-white px-6 py-2.5 text-sm font-semibold hover:bg-[#1A374E] transition disabled:opacity-60 whitespace-nowrap"
                      >
                        {callSubmitting ? "Sending..." : "Request Call"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            <div className="rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/30 p-4 text-sm text-[#4A2E20]">
              <strong>Medical or Urgent Emergency?</strong> If you feel unwell
              or need immediate medical help, please call your local emergency
              number or a family member right away.
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
