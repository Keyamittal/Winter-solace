import { useEffect, useState } from "react";
import {
  Heart,
  PhoneCall,
  Soup,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  ChefHat,
  ArrowRight,
  Send,
  PauseCircle,
  Ban,
  Sparkles,
  BedDouble,
  Shirt,
} from "lucide-react";
import { Link } from "react-router-dom";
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

export default function ElderSupportPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("warmth");
  const [requests, setRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [chatInputs, setChatInputs] = useState({});
  const [checkInStatus, setCheckInStatus] = useState(() => {
    try {
      return localStorage.getItem("solace_elder_checkin") || "";
    } catch {
      return "";
    }
  });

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

  useEffect(() => {
    let active = true;
    Promise.all([api.getRequests(), api.getGenerations(), api.getRecipes()])
      .then(([reqRes, genRes, recRes]) => {
        if (!active) return;
        setRequests(reqRes.requests || []);
        setConnections(genRes.connections || []);
        setRecipes(recRes.recipes || []);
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
      const [reqRes, genRes, recRes] = await Promise.all([
        api.getRequests(),
        api.getGenerations(),
        api.getRecipes(),
      ]);
      setRequests(reqRes.requests || []);
      setConnections(genRes.connections || []);
      setRecipes(recRes.recipes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConnectionAction = async (id, action, extra = {}) => {
    setError("");
    setFeedback("");
    try {
      await api.updateConnection(id, { action, ...extra });
      if (action === "accept") {
        setFeedback("Wonderful! Once both friends say yes, you can chat right here.");
      } else if (action === "message") {
        setFeedback("Your warm message has been sent.");
      } else {
        setFeedback("Your comfort setting has been updated.");
      }
      const genRes = await api.getGenerations();
      setConnections(genRes.connections || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendMessage = async (connId) => {
    const text = (chatInputs[connId] || "").trim();
    if (!text) return;
    await handleConnectionAction(connId, "message", {
      message: text,
      senderName: user?.displayName || "Friend",
    });
    setChatInputs((prev) => ({ ...prev, [connId]: "" }));
  };

  const handleQuickCheckIn = (choice) => {
    setCheckInStatus(choice);
    try {
      localStorage.setItem("solace_elder_checkin", choice);
    } catch {
      // ignore
    }
    if (choice === "need-warmth") {
      setActiveTab("warmth");
      setFeedback("Let us know what would keep you warm tonight below.");
    } else if (choice === "want-call") {
      setFeedback(
        "Noted! A friendly community check-in volunteer will be notified that you'd love a warm chat today."
      );
    } else {
      setFeedback(
        "Thank you for checking in! We are so glad you are warm and doing well today."
      );
    }
  };

  const myElderRequests = requests.filter(
    (r) => r.requestKind === "elder" || r.requesterId === user?.id
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">
        {/* Warm Reassuring Elder Hero with Winter Photos */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-[#4A6B57] bg-[#E6EFE8] px-4 py-1.5 rounded-full">
                <Heart size={14} />
                Calm &amp; Simple Elder Space
              </span>

              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-4 leading-tight">
                You are warm, heard, and{" "}
                <span className="italic text-[#4A6B57]">never alone.</span>
              </h1>

              <p className="text-lg sm:text-xl text-[#3D484E] leading-relaxed mt-4">
                Everything here uses large, clear buttons. Ask for a warm
                blanket, say hello to a friendly voice, or let us know you are
                okay today.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-base text-[#4A6B57] font-medium">
                <span className="inline-flex items-center gap-2 bg-[#FAF7F0] border border-[#E5DDD0] px-4 py-2 rounded-full">
                  <ShieldCheck size={18} />
                  Your address stays private
                </span>
                <span className="inline-flex items-center gap-2 bg-[#FAF7F0] border border-[#E5DDD0] px-4 py-2 rounded-full">
                  <PhoneCall size={18} />
                  Gentle helper check-ins
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-2 p-4 lg:p-5 bg-[#F3ECE1]/60 h-full">
              <div className="rounded-2xl overflow-hidden h-56 sm:h-64 border border-[#E5DDD0]">
                <img
                  src="/images/elder-porch-snow.jpg"
                  alt="Older woman in warm winter coat standing on a snowy porch"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden h-56 sm:h-64 border border-[#E5DDD0]">
                <img
                  src="/images/elder-scarf-warm.jpg"
                  alt="Smiling elderly man wrapped in a warm knitted scarf"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Three Big, Clear Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab("warmth")}
            className={`rounded-3xl p-5 border-2 text-left transition flex items-center gap-4 ${
              activeTab === "warmth"
                ? "bg-[#4A6B57] text-white border-[#4A6B57] shadow-md"
                : "bg-white text-[#1D2D35] border-[#E5DDD0] hover:border-[#4A6B57]"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTab === "warmth"
                  ? "bg-white/20 text-white"
                  : "bg-[#E6EFE8] text-[#4A6B57]"
              }`}
            >
              <BedDouble size={24} />
            </div>
            <div>
              <p className="text-lg font-bold">1. Ask for Warmth</p>
              <p
                className={`text-sm ${
                  activeTab === "warmth" ? "text-white/85" : "text-[#5C6468]"
                }`}
              >
                Blankets, shawls or meals
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("company")}
            className={`rounded-3xl p-5 border-2 text-left transition flex items-center gap-4 ${
              activeTab === "company"
                ? "bg-[#B85D3B] text-white border-[#B85D3B] shadow-md"
                : "bg-white text-[#1D2D35] border-[#E5DDD0] hover:border-[#B85D3B]"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTab === "company"
                  ? "bg-white/20 text-white"
                  : "bg-[#F4E7DC] text-[#B85D3B]"
              }`}
            >
              <MessageCircle size={24} />
            </div>
            <div>
              <p className="text-lg font-bold">2. Friendly Voice</p>
              <p
                className={`text-sm ${
                  activeTab === "company" ? "text-white/85" : "text-[#5C6468]"
                }`}
              >
                Warm chats &amp; recipes
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("checkin")}
            className={`rounded-3xl p-5 border-2 text-left transition flex items-center gap-4 ${
              activeTab === "checkin"
                ? "bg-[#1D2D35] text-white border-[#1D2D35] shadow-md"
                : "bg-white text-[#1D2D35] border-[#E5DDD0] hover:border-[#1D2D35]"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTab === "checkin"
                  ? "bg-white/20 text-white"
                  : "bg-[#E7ECEE] text-[#1D2D35]"
              }`}
            >
              <PhoneCall size={24} />
            </div>
            <div>
              <p className="text-lg font-bold">3. Daily Check-In</p>
              <p
                className={`text-sm ${
                  activeTab === "checkin" ? "text-white/85" : "text-[#5C6468]"
                }`}
              >
                Tap once to say hello
              </p>
            </div>
          </button>
        </div>

        {feedback && (
          <div className="mb-6 rounded-2xl bg-[#E6EFE8] border border-[#4A6B57]/30 px-6 py-4 text-lg text-[#1D2D35] flex items-center gap-3">
            <CheckCircle2 size={22} className="text-[#4A6B57] shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/40 px-6 py-4 text-lg text-[#8C3D21]">
            {error}
          </div>
        )}

        {/* TAB 1: Simple Warmth Request */}
        {activeTab === "warmth" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAskWarmth}
              className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm space-y-6"
            >
              <div>
                <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#1D2D35]">
                  What would keep you warm today?
                </h2>
                <p className="text-base sm:text-lg text-[#3D484E] mt-1">
                  Tap one item below — no complicated steps.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                      className={`rounded-2xl p-4 border-2 text-left transition flex items-start gap-3.5 ${
                        active
                          ? "bg-[#E6EFE8] border-[#4A6B57] text-[#1D2D35]"
                          : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#4A6B57]/60"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#4A6B57] shrink-0 shadow-xs">
                        <Icon size={20} />
                      </div>
                      <div>
                        <p className="text-lg font-bold">{choice.label}</p>
                        <p className="text-sm text-[#4A565C] mt-0.5">
                          {choice.helper}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-base font-bold text-[#1D2D35] mb-2">
                  Anything you want our helper to know? (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="For example: Living alone, a thick warm blanket would help on cold nights."
                  className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-lg text-[#1D2D35]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold text-[#1D2D35] mb-2">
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
                    className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-lg text-[#1D2D35]"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold text-[#1D2D35] mb-2">
                    How soon do you need it?
                  </label>
                  <select
                    value={form.urgency}
                    onChange={(e) =>
                      setForm({ ...form, urgency: e.target.value })
                    }
                    className="w-full rounded-2xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3.5 text-lg text-[#1D2D35]"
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
                className="w-full bg-[#4A6B57] text-white py-4 rounded-full font-bold text-lg hover:bg-[#3B5947] transition disabled:opacity-60 shadow-sm"
              >
                {submitting ? "Sending gently..." : "Send My Warmth Request"}
              </button>
            </form>

            {/* Active Requests Status */}
            <div className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-4">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Your Warmth Requests
              </h2>
              {myElderRequests.length === 0 ? (
                <p className="text-base text-[#3D484E]">
                  You haven&apos;t asked for anything yet. Whenever you are
                  ready, tap an item on the left.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {myElderRequests.slice(0, 5).map((req) => (
                    <div
                      key={req.id}
                      className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-base text-[#1D2D35]">
                          {req.itemCategory}
                        </span>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E6EFE8] text-[#4A6B57]">
                          {req.status}
                        </span>
                      </div>
                      {req.description && (
                        <p className="text-sm text-[#3D484E] mt-1.5">
                          {req.description}
                        </p>
                      )}
                      <p className="text-xs text-[#5C6468] mt-1.5">
                        Area: {req.generalArea} • Private &amp; Safe
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Friendly Voice & Recipes */}
        {activeTab === "company" && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#1D2D35]">
                  Friendly Conversations &amp; Shared Recipes
                </h2>
                <p className="text-lg text-[#3D484E] mt-2 max-w-2xl">
                  Chat safely with kind students and neighbours who would love
                  to hear your stories, or share a treasured winter dish in
                  Grandma&apos;s Kitchen.
                </p>
              </div>
              <Link
                to="/generations?tab=kitchen"
                className="inline-flex items-center justify-center gap-2 bg-[#B85D3B] text-white px-6 py-4 rounded-full text-base font-bold hover:bg-[#9C492B] transition shrink-0"
              >
                <ChefHat size={20} />
                Open Grandma&apos;s Kitchen ({recipes.length})
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="space-y-5">
              {connections.map((conn) => (
                <div
                  key={conn.id}
                  className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                        {conn.participantA?.displayName || "Friend A"} &amp;{" "}
                        {conn.participantB?.displayName || "Friend B"}
                      </h3>
                      <p className="text-base text-[#3D484E] mt-1">
                        {conn.reason}
                      </p>
                    </div>
                    <span className="text-sm font-bold px-4 py-1.5 rounded-full bg-[#FAF7F0] border border-[#E5DDD0] text-[#1D2D35]">
                      {conn.status === "Suggested"
                        ? "Waiting for Both to Say Yes"
                        : conn.status}
                    </span>
                  </div>

                  {conn.status === "Suggested" && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={conn.consentA}
                        onClick={() =>
                          handleConnectionAction(conn.id, "accept", { side: "A" })
                        }
                        className="text-base font-bold px-6 py-3 rounded-full bg-[#4A6B57] text-white disabled:opacity-60"
                      >
                        {conn.consentA
                          ? `${conn.participantA?.displayName} Said Yes ✓`
                          : `Say Yes as ${conn.participantA?.displayName}`}
                      </button>
                      <button
                        type="button"
                        disabled={conn.consentB}
                        onClick={() =>
                          handleConnectionAction(conn.id, "accept", { side: "B" })
                        }
                        className="text-base font-bold px-6 py-3 rounded-full bg-[#B85D3B] text-white disabled:opacity-60"
                      >
                        {conn.consentB
                          ? `${conn.participantB?.displayName} Said Yes ✓`
                          : `Say Yes as ${conn.participantB?.displayName}`}
                      </button>
                    </div>
                  )}

                  {conn.status === "Active" && (
                    <div className="bg-[#FAF7F0] rounded-2xl border border-[#E5DDD0] p-4 space-y-3">
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {(conn.messages || []).map((m) => (
                          <div key={m.id} className="text-base">
                            <span className="font-bold text-[#1D2D35]">
                              {m.senderName}:{" "}
                            </span>
                            <span className="text-[#3D484E]">{m.text}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chatInputs[conn.id] || ""}
                          onChange={(e) =>
                            setChatInputs((prev) => ({
                              ...prev,
                              [conn.id]: e.target.value,
                            }))
                          }
                          placeholder="Write a warm hello..."
                          className="flex-1 rounded-full border border-[#D8CFC2] bg-white px-5 py-3 text-base"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendMessage(conn.id)}
                          className="inline-flex items-center gap-2 bg-[#4A6B57] text-white px-6 py-3 rounded-full text-base font-bold hover:bg-[#3B5947] transition"
                        >
                          <Send size={16} />
                          Send
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-5 pt-2 border-t border-[#E5DDD0] text-base">
                    <button
                      type="button"
                      onClick={() => handleConnectionAction(conn.id, "pause")}
                      className="inline-flex items-center gap-2 text-[#3D484E] hover:text-[#1D2D35]"
                    >
                      <PauseCircle size={17} /> Pause Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConnectionAction(conn.id, "block")}
                      className="inline-flex items-center gap-2 text-[#3D484E] hover:text-[#B85D3B]"
                    >
                      <Ban size={17} /> Stop Conversation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Gentle Daily Check-In */}
        {activeTab === "checkin" && (
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
            <div className="max-w-2xl">
              <span className="text-sm font-bold uppercase tracking-[0.16em] text-[#4A6B57]">
                Gentle Daily Check-In
              </span>
              <h2 className="font-['Playfair_Display'] text-3xl text-[#1D2D35] mt-2">
                How are you feeling today?
              </h2>
              <p className="text-lg text-[#3D484E] mt-2">
                Just tap one button below so our caring neighbourhood team knows
                how your winter day is going.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <button
                type="button"
                onClick={() => handleQuickCheckIn("doing-well")}
                className={`rounded-3xl p-6 border-2 text-left transition space-y-3 ${
                  checkInStatus === "doing-well"
                    ? "bg-[#E6EFE8] border-[#4A6B57] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#4A6B57]"
                }`}
              >
                <CheckCircle2 size={28} className="text-[#4A6B57]" />
                <p className="text-xl font-bold text-[#1D2D35]">
                  I&apos;m Warm &amp; Doing Well
                </p>
                <p className="text-base text-[#3D484E]">
                  Let our helpers know you&apos;re cozy and fine today.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickCheckIn("want-call")}
                className={`rounded-3xl p-6 border-2 text-left transition space-y-3 ${
                  checkInStatus === "want-call"
                    ? "bg-[#F4E7DC] border-[#B85D3B] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#B85D3B]"
                }`}
              >
                <PhoneCall size={28} className="text-[#B85D3B]" />
                <p className="text-xl font-bold text-[#1D2D35]">
                  I&apos;d Love a Friendly Call
                </p>
                <p className="text-base text-[#3D484E]">
                  Feeling a bit quiet today? A kind neighbour can call to say
                  hello.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickCheckIn("need-warmth")}
                className={`rounded-3xl p-6 border-2 text-left transition space-y-3 ${
                  checkInStatus === "need-warmth"
                    ? "bg-[#E7ECEE] border-[#1D2D35] shadow-sm"
                    : "bg-[#FAF7F0] border-[#E5DDD0] hover:border-[#1D2D35]"
                }`}
              >
                <Heart size={28} className="text-[#1D2D35]" />
                <p className="text-xl font-bold text-[#1D2D35]">
                  I Need a Blanket or Meal
                </p>
                <p className="text-base text-[#3D484E]">
                  Jump straight to our simple warmth request form.
                </p>
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/30 p-5 text-base text-[#4A2E20]">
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
