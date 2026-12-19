import { useEffect, useState } from "react";
import { CheckCircle2, Truck, ClipboardCheck, Sparkles, Eye } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function VolunteerPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [taskRes, matchRes, reqRes] = await Promise.all([
        api.getTasks(),
        api.getMatches(),
        api.getRequests(),
      ]);
      setTasks(taskRes.tasks || []);
      setMatches(matchRes.matches || []);
      setRequests(reqRes.requests || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([api.getTasks(), api.getMatches(), api.getRequests()])
      .then(([taskRes, matchRes, reqRes]) => {
        if (!active) return;
        setTasks(taskRes.tasks || []);
        setMatches(matchRes.matches || []);
        setRequests(reqRes.requests || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateTask = async (id, payload, msg) => {
    setError("");
    setFeedback("");
    try {
      await api.updateTask(id, payload);
      setFeedback(msg);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReviewMatch = async (id, status) => {
    setError("");
    setFeedback("");
    try {
      await api.reviewMatch(id, status);
      setFeedback(
        status === "Approved"
          ? "Match approved and ready for a volunteer."
          : "Match skipped."
      );
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const openLookouts = requests.filter(
    (r) => r.status === "Open" && (r.requestKind === "lookout" || r.requestKind === "elder")
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">
        {/* Header with Volunteer Photo */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#3B5947] bg-[#E6EFE8] px-4 py-1.5 rounded-full">
                <Truck size={13} />
                Volunteer &amp; Helper Hub
              </span>
              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-4 leading-tight">
                Lend a{" "}
                <span className="italic text-[#B85D3B]">helping hand.</span>
              </h1>
              <p className="text-lg text-[#3D484E] leading-relaxed mt-3 max-w-2xl">
                Pick up a nearby delivery, check on elder &amp; lookout alerts,
                and confirm when warmth arrives safely. Every confirmed delivery
                lights a new ornament on our Christmas Tree of Kindness.
              </p>
            </div>

            <div className="lg:col-span-5 h-60 lg:h-full min-h-[220px] relative">
              <img
                src="/images/volunteer-care.jpg"
                alt="Volunteers organizing care packages for community delivery"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-white">
                Real neighbours delivering warmth across every ward.
              </p>
            </div>
          </div>
        </section>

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

        {/* Open Elder & Community Lookout Check-Ins */}
        {openLookouts.length > 0 && (
          <section className="mb-8 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <Eye size={20} className="text-[#9A6E28]" />
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Elder &amp; Neighbour Lookout Alerts Waiting for Check-In
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {openLookouts.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F7EEDB] text-[#9A6E28]">
                        {r.personSituation || "Elder / Lookout"}
                      </span>
                      <span className="text-xs font-bold text-[#B85D3B]">
                        {r.urgency}
                      </span>
                    </div>
                    <p className="font-semibold text-base text-[#1D2D35] mt-1.5">
                      {r.itemCategory} — {r.generalArea}
                    </p>
                    <p className="text-sm text-[#3D484E] mt-1">
                      {r.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Volunteer Tasks */}
          <div className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
            <div className="flex items-center gap-2.5 mb-6">
              <Truck size={22} className="text-[#B85D3B]" />
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Deliveries You Can Help With
              </h2>
            </div>

            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-lg text-[#1D2D35]">
                      {task.title}
                    </h3>
                    <span className="text-xs font-bold px-3.5 py-1 rounded-full bg-white border border-[#E5DDD0] text-[#1D2D35]">
                      {task.status}
                    </span>
                  </div>

                  <p className="text-sm text-[#3D484E]">
                    {task.supportCategory} • {task.urgency} • Area:{" "}
                    {task.generalArea}
                    {task.giftWrap ? " • Includes Gift Wrapping" : ""}
                  </p>

                  {task.greetingMessage && (
                    <p className="text-sm italic text-[#5E4335] bg-[#F4E7DC] px-4 py-2.5 rounded-xl">
                      Greeting Note: &quot;{task.greetingMessage}&quot;
                    </p>
                  )}

                  {task.volunteerName && (
                    <p className="text-sm text-[#4A6B57]">
                      Helper: <strong>{task.volunteerName}</strong>
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {task.status === "Open" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(
                            task.id,
                            {
                              status: "Accepted",
                              volunteerId: user?.id || "usr_vol_1",
                              volunteerName: user?.displayName || "Rohan Verma",
                            },
                            "Thank you for taking this delivery! Mark it On the Way when you leave."
                          )
                        }
                        className="text-sm font-semibold bg-[#1D2D35] text-white px-5 py-2.5 rounded-full hover:bg-[#B85D3B] transition"
                      >
                        I Can Deliver This
                      </button>
                    )}

                    {task.status === "Accepted" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(
                            task.id,
                            { status: "In Progress" },
                            "Marked as On the Way."
                          )
                        }
                        className="text-sm font-semibold bg-[#C48F3F] text-white px-5 py-2.5 rounded-full hover:opacity-90 transition"
                      >
                        Mark On the Way
                      </button>
                    )}

                    {(task.status === "Accepted" ||
                      task.status === "In Progress") &&
                      !task.coordinatorConfirmed && (
                        <button
                          type="button"
                          onClick={() =>
                            updateTask(
                              task.id,
                              { status: "Delivered", coordinatorConfirmed: true },
                              "Delivery confirmed! A new ornament is lit on the Christmas Tree."
                            )
                          }
                          className="text-sm font-semibold bg-[#4A6B57] text-white px-5 py-2.5 rounded-full hover:opacity-90 transition inline-flex items-center gap-2"
                        >
                          <ClipboardCheck size={16} />
                          Confirm Delivered
                        </button>
                      )}

                    {task.coordinatorConfirmed && (
                      <span className="text-sm font-semibold text-[#4A6B57] inline-flex items-center gap-1.5">
                        <CheckCircle2 size={16} />
                        Delivered &amp; Verified
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Helper Check-In / Match Review */}
          <div className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
            <div className="flex items-center gap-2.5 mb-6">
              <Sparkles size={20} className="text-[#B85D3B]" />
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Gifts Ready to Pair
              </h2>
            </div>

            <div className="space-y-4">
              {matches.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className="rounded-2xl border border-[#E5DDD0] p-4 bg-[#FAF7F0]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#B85D3B]">
                      {m.score != null ? `${m.score}% Good Fit` : "Suggested Fit"}
                    </span>
                    <span className="text-xs font-semibold text-[#4A6B57]">
                      {m.reviewStatus}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-[#1D2D35] mt-2">
                    {m.donation?.category || "Winter Gift"} →{" "}
                    {m.request?.generalArea || "Neighbourhood"}
                  </p>
                  {Array.isArray(m.reasons) && m.reasons.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {m.reasons.slice(0, 2).map((r, i) => (
                        <li key={i} className="text-sm text-[#3D484E]">
                          • {r}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(m.reviewStatus === "Suggested" || m.reviewStatus === "Pending") && m.id && (
                    <div className="flex gap-2.5 mt-3">
                      <button
                        type="button"
                        onClick={() => handleReviewMatch(m.id, "Approved")}
                        className="text-sm font-semibold bg-[#1D2D35] text-white px-4 py-2 rounded-full hover:bg-[#B85D3B] transition"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewMatch(m.id, "Overridden")}
                        className="text-sm font-semibold border border-[#D8CFC2] text-[#1D2D35] px-4 py-2 rounded-full hover:bg-white transition"
                      >
                        Skip
                      </button>
                    </div>
                  )}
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
