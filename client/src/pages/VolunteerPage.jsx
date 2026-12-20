import { useEffect, useState } from "react";
import { CheckCircle2, MapPin } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

function isDemoRecord(item, prefix) {
  if (!item) return true;
  if (item.isDemo === true) return true;
  const id = String(item.id || "");
  if (prefix && id.startsWith(prefix)) return true;
  return false;
}

export default function VolunteerPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [matches, setMatches] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [taskRes, matchRes, donRes, reqRes] = await Promise.all([
        api.getTasks(),
        api.getMatches(),
        api.getDonations(),
        api.getRequests(),
      ]);
      setTasks(Array.isArray(taskRes?.tasks) ? taskRes.tasks : []);
      setMatches(Array.isArray(matchRes?.matches) ? matchRes.matches : []);
      setDonations(Array.isArray(donRes?.donations) ? donRes.donations : []);
      setRequests(Array.isArray(reqRes?.requests) ? reqRes.requests : []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getTasks(),
      api.getMatches(),
      api.getDonations(),
      api.getRequests(),
    ])
      .then(([taskRes, matchRes, donRes, reqRes]) => {
        if (!active) return;
        setTasks(Array.isArray(taskRes?.tasks) ? taskRes.tasks : []);
        setMatches(Array.isArray(matchRes?.matches) ? matchRes.matches : []);
        setDonations(Array.isArray(donRes?.donations) ? donRes.donations : []);
        setRequests(Array.isArray(reqRes?.requests) ? reqRes.requests : []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateTask = async (id, payload, msg) => {
    if (!user) {
      setError("Please sign in first to accept or update a delivery.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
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
    if (!user) {
      setError("Please sign in first to approve or skip a match.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError("");
    setFeedback("");
    try {
      await api.reviewMatch(id, status);
      setFeedback(
        status === "Approved"
          ? "Match approved and added to Deliveries."
          : "Match skipped."
      );
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Real data only — exclude seeded demo items
  const realDonations = donations.filter((d) => !isDemoRecord(d, "don_demo_"));
  const realRequests = requests.filter((r) => !isDemoRecord(r, "req_demo_"));

  const realTasks = tasks
    .filter((t) => !isDemoRecord(t, "tsk_demo_"))
    .filter((t) => t.volunteerName !== "Rohan Verma")
    .map((task) => {
      const donation = realDonations.find((d) => d.id === task.donationId);
      const request = realRequests.find((r) => r.id === task.requestId);
      return {
        ...task,
        pickupArea:
          task.pickupArea || donation?.generalArea || task.generalArea || "",
        deliveryArea:
          task.deliveryArea || request?.generalArea || task.generalArea || "",
        donorName: task.donorName || donation?.donorName || "Donor",
        donationDescription:
          task.donationDescription || donation?.description || "",
        requestDescription:
          task.requestDescription || request?.description || "",
        quantity: task.quantity || request?.quantity || donation?.quantity || 1,
        pickupAddress:
          task.pickupAddress || donation?.pickupAddress || "",
        deliveryAddress:
          task.deliveryAddress || request?.deliveryAddress || "",
      };
    });

  const realMatches = matches.filter(
    (m) =>
      !isDemoRecord(m, "mat_demo_") &&
      !isDemoRecord(m.donation, "don_demo_") &&
      !isDemoRecord(m.request, "req_demo_")
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 md:py-14">
        {/* Header with Volunteer Photo */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] overflow-hidden shadow-sm mb-7 sm:h-[500px]">
          <div className="flex flex-col sm:flex-row h-full items-stretch">
            <div className="flex-1 p-7 sm:p-10 flex flex-col justify-center">
              <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] leading-tight">
                Lend a{" "}
                <span className="italic text-[#B85D3B]">helping hand.</span>
              </h1>
              <p className="text-base sm:text-lg text-[#3D484E] leading-relaxed mt-3 max-w-xl">
                Pick up a nearby delivery, view exact pickup and drop-off
                details once accepted, and confirm when warmth arrives safely.
              </p>
            </div>

            <div className="sm:w-[380px] h-96 sm:h-[500px] shrink-0 relative">
              <img
                src="/images/volunteer-care.jpg"
                alt="Hands placing a folded warm blanket and parcel beside a frosted window"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D2D35]/60 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm font-semibold text-white leading-snug">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Volunteer Deliveries */}
          <div className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Deliveries You Can Help With
              </h2>
              <span className="text-sm text-[#5C6468]">
                {realTasks.length} total
              </span>
            </div>

            {realTasks.length === 0 ? (
              <p className="text-base text-[#3D484E]">
                No real deliveries assigned yet. Approve a gift pair on the
                right to create a delivery with pickup and drop-off details.
              </p>
            ) : (
              <div className="divide-y divide-[#4F6E88]/35">
                {realTasks.map((task) => {
                  const isAcceptedByMe =
                    user &&
                    (task.volunteerId === user.id ||
                      task.volunteerName === user.displayName);
                  const showRouteDetails =
                    task.status !== "Open" && (isAcceptedByMe || task.coordinatorConfirmed);

                  return (
                    <div key={task.id} className="py-5 first:pt-1 last:pb-1 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-base sm:text-lg text-[#1D2D35]">
                          {task.title}
                        </h3>
                        <span className="text-xs font-semibold text-[#1B3B54]">
                          {task.status}
                        </span>
                      </div>

                      <p className="text-sm text-[#3D484E]">
                        Qty: {task.quantity} • Area: {task.generalArea}
                        {task.giftWrap ? " • Gift Wrapped" : ""}
                      </p>

                      {/* Route details unlocked once accepted */}
                      {showRouteDetails ? (
                        <div className="border-l-2 border-[#1B3B54] pl-4 py-1 space-y-2 text-sm text-[#1D2D35]">
                          <div className="flex items-start gap-2">
                            <MapPin size={15} className="text-[#1B3B54] mt-0.5 shrink-0" />
                            <div>
                              <p className="font-semibold">
                                Pick up from: {task.donorName} ({task.pickupArea})
                              </p>
                              {task.pickupAddress && (
                                <p className="text-xs text-[#3D484E]">
                                  Address: {task.pickupAddress}
                                </p>
                              )}
                              {task.donorPhone && (
                                <p className="text-xs text-[#1B3B54] font-medium">
                                  Phone:{" "}
                                  <a
                                    href={`tel:${task.donorPhone}`}
                                    className="underline hover:text-[#0B2031]"
                                  >
                                    {task.donorPhone}
                                  </a>
                                </p>
                              )}
                              {task.donationDescription && (
                                <p className="text-xs text-[#3D484E]">
                                  Item: {task.donationDescription}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <MapPin size={15} className="text-[#B85D3B] mt-0.5 shrink-0" />
                            <div>
                              <p className="font-semibold">
                                Deliver to: {task.deliveryArea}
                              </p>
                              {task.deliveryAddress && (
                                <p className="text-xs text-[#3D484E]">
                                  Address: {task.deliveryAddress}
                                </p>
                              )}
                              {task.recipientPhone && (
                                <p className="text-xs text-[#1B3B54] font-medium">
                                  Phone:{" "}
                                  <a
                                    href={`tel:${task.recipientPhone}`}
                                    className="underline hover:text-[#0B2031]"
                                  >
                                    {task.recipientPhone}
                                  </a>
                                </p>
                              )}
                              {task.requestDescription && (
                                <p className="text-xs text-[#3D484E]">
                                  Note: {task.requestDescription}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#4A6275]">
                          Route: {task.pickupArea || task.generalArea} →{" "}
                          {task.deliveryArea || task.generalArea} · Accept to
                          view full pickup &amp; drop-off details
                        </p>
                      )}

                      {task.greetingMessage && (
                        <p className="text-sm italic text-[#5E4335]">
                          Greeting Note: &quot;{task.greetingMessage}&quot;
                        </p>
                      )}

                      {task.volunteerName && (
                        <p className="text-sm text-[#4A6B57]">
                          Helper: <strong>{task.volunteerName}</strong>
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {task.status === "Open" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateTask(
                                task.id,
                                {
                                  status: "Accepted",
                                  volunteerId: user?.id,
                                  volunteerName: user?.displayName,
                                },
                                "Delivery accepted! Pickup and drop-off details are now shown below."
                              )
                            }
                            className="text-xs sm:text-sm font-semibold bg-[#1B3B54] text-white px-5 py-2 rounded-full hover:bg-[#132A3C] transition cursor-pointer"
                          >
                            I Can Deliver This
                          </button>
                        )}

                        {task.status === "Accepted" && isAcceptedByMe && (
                          <button
                            type="button"
                            onClick={() =>
                              updateTask(
                                task.id,
                                { status: "In Progress" },
                                "Marked as On the Way."
                              )
                            }
                            className="text-xs sm:text-sm font-semibold bg-[#C48F3F] text-white px-5 py-2 rounded-full hover:opacity-90 transition cursor-pointer"
                          >
                            Mark On the Way
                          </button>
                        )}

                        {(task.status === "Accepted" ||
                          task.status === "In Progress") &&
                          isAcceptedByMe &&
                          !task.coordinatorConfirmed && (
                            <button
                              type="button"
                              onClick={() =>
                                updateTask(
                                  task.id,
                                  {
                                    status: "Delivered",
                                    coordinatorConfirmed: true,
                                  },
                                  "Delivery confirmed! Thank you for sharing warmth."
                                )
                              }
                              className="text-xs sm:text-sm font-semibold bg-[#4A6B57] text-white px-5 py-2 rounded-full hover:opacity-90 transition cursor-pointer"
                            >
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
                  );
                })}
              </div>
            )}
          </div>

          {/* Gifts Ready to Pair */}
          <div className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Gifts Ready to Pair
              </h2>
              <span className="text-sm text-[#5C6468]">
                {realMatches.length} total
              </span>
            </div>

            {realMatches.length === 0 ? (
              <p className="text-base text-[#3D484E]">
                No gift pairs waiting right now. Once a donor and a request
                match, they&apos;ll appear here.
              </p>
            ) : (
              <div className="divide-y divide-[#4F6E88]/35">
                {realMatches.map((m, idx) => (
                  <div key={m.id || idx} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#B85D3B]">
                        {m.score != null ? `${m.score}% Match` : "Suggested Match"}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6B57]">
                        {m.reviewStatus}
                      </span>
                    </div>

                    <p className="text-base font-semibold text-[#1D2D35]">
                      {m.donation?.category || "Winter Gift"} →{" "}
                      {m.request?.generalArea || "Neighbourhood"}
                    </p>

                    {Array.isArray(m.reasons) && m.reasons.length > 0 && (
                      <p className="text-xs text-[#3D484E]">
                        {m.reasons.slice(0, 2).join(" · ")}
                      </p>
                    )}

                    {(m.reviewStatus === "Suggested" ||
                      m.reviewStatus === "Pending") &&
                      m.id && (
                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => handleReviewMatch(m.id, "Approved")}
                            className="text-xs font-semibold bg-[#1B3B54] text-white px-4 py-2 rounded-full hover:bg-[#132A3C] transition cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewMatch(m.id, "Overridden")}
                            className="text-xs font-semibold border border-[#4F6E88] text-[#1D2D35] px-4 py-2 rounded-full hover:bg-[#FAF7F0] transition cursor-pointer"
                          >
                            Skip
                          </button>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
