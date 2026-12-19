import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Bell,
  ArrowRight,
  Gift,
  HeartHandshake,
  Truck,
  MapPin,
  Globe,
  CheckCircle2,
  LogOut,
  Settings,
  Activity,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { DEMO_ACCOUNTS, ROLE_PATHS } from "../data/roles";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";

function getInitials(name) {
  const parts = (name || "S").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, activeRole, signInAs, updateProfile, updatePrivacy, signOut } =
    useAuth();

  const [tab, setTab] = useState("activity");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [profileForm, setProfileForm] = useState({
    displayName: user?.displayName || "",
    language: user?.language || "English, Hindi",
    generalArea: user?.generalArea || "North Ward",
    availability: user?.availability || "Evenings & Weekends",
    bio: user?.bio || "",
  });

  useEffect(() => {
    setProfileForm({
      displayName: user?.displayName || "",
      language: user?.language || "English, Hindi",
      generalArea: user?.generalArea || "North Ward",
      availability: user?.availability || "Evenings & Weekends",
      bio: user?.bio || "",
    });
  }, [user?.id, user?.displayName, user?.language, user?.generalArea, user?.availability, user?.bio]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([api.getDonations(), api.getRequests(), api.getTasks()])
      .then(([donRes, reqRes, taskRes]) => {
        if (!active) return;
        setDonations(donRes.donations || []);
        setRequests(reqRes.requests || []);
        setTasks(taskRes.tasks || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.displayName.trim()) return;
    updateProfile({
      displayName: profileForm.displayName.trim(),
      language: profileForm.language.trim() || "English",
      generalArea: profileForm.generalArea.trim() || "North Ward",
      availability: profileForm.availability.trim(),
      bio: profileForm.bio.trim(),
    });
    setNotice("Profile details saved.");
    setTimeout(() => setNotice(""), 3000);
  };

  const handleSwitchRole = (acc) => {
    signInAs(acc);
    setNotice(`Switched profile to ${acc.roleLabel}.`);
    setTab("activity");
    setTimeout(() => setNotice(""), 3000);
  };

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  // If no role is selected yet, show a clean profile picker
  if (!user || !activeRole) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 sm:px-8 py-14 md:py-20">
          <div className="text-center mb-10">
            <span className="text-xs tracking-[0.2em] uppercase font-bold text-[#8EC2E6]">
              My Profile
            </span>
            <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#EEF5FB] mt-3">
              Select a profile to continue
            </h1>
            <p className="text-base sm:text-lg text-[#C4DAE9] mt-3 max-w-xl mx-auto">
              Choose the role that matches how you are using SOLACE today.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DEMO_ACCOUNTS.map((acc) => {
              const roleMeta = ROLE_PATHS.find((r) => r.key === acc.role);
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleSwitchRole(acc)}
                  className="bg-white border border-[#E5DDD0] rounded-3xl p-5 text-left hover:border-[#B85D3B] hover:shadow-md transition flex items-center gap-4"
                >
                  <div
                    className="w-13 h-13 rounded-full flex items-center justify-center font-bold text-lg text-white shrink-0"
                    style={{ backgroundColor: roleMeta?.accent || "#1D2D35" }}
                  >
                    {getInitials(acc.displayName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-base text-[#1D2D35] truncate">
                      {acc.displayName}
                    </p>
                    <p className="text-sm text-[#5C6468]">{acc.roleLabel}</p>
                  </div>
                  <ArrowRight size={18} className="text-[#B85D3B] shrink-0" />
                </button>
              );
            })}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const myDonations = donations.filter(
    (d) => d.donorId === user.id || d.donorName === user.displayName
  );
  const myRequests = requests.filter(
    (r) =>
      r.requesterId === user.id ||
      (user.role === "reporter" && r.requestKind === "lookout") ||
      (user.role === "elder" && r.requestKind === "elder")
  );
  const myTasks = tasks.filter(
    (t) => t.volunteerId === user.id || t.volunteerName === user.displayName
  );

  const deliveredCount =
    user.role === "donor"
      ? myDonations.filter((d) => d.status === "Delivered").length
      : user.role === "volunteer"
        ? myTasks.filter((t) => t.coordinatorConfirmed || t.status === "Delivered").length
        : myRequests.filter((r) => r.status === "Fulfilled").length;

  const activeCount =
    user.role === "donor"
      ? myDonations.filter((d) => d.status !== "Delivered").length
      : user.role === "volunteer"
        ? myTasks.filter((t) => t.status !== "Delivered").length
        : myRequests.filter((r) => r.status !== "Fulfilled").length;

  const stats = [
    {
      label: "Gifts Shared",
      value: myDonations.length,
      icon: Gift,
      color: "#B85D3B",
      bg: "#F4E7DC",
    },
    {
      label: "Requests & Alerts",
      value: myRequests.length,
      icon: HeartHandshake,
      color: "#4A6B57",
      bg: "#E6EFE8",
    },
    {
      label: "Deliveries Taken",
      value: myTasks.length,
      icon: Truck,
      color: "#9A6E28",
      bg: "#F7EEDB",
    },
    {
      label: "Active / Completed",
      value: `${activeCount} / ${deliveredCount}`,
      icon: CheckCircle2,
      color: "#1D2D35",
      bg: "#E7ECEE",
    },
  ];

  const activityItems = [
    ...myDonations.map((d) => ({
      id: `don-${d.id}`,
      type: "Donation",
      title: `${d.category} (Qty ${d.quantity})`,
      subtitle: `${d.description} • ${d.generalArea}`,
      status: d.status,
      to: "/share",
      accent: "#B85D3B",
    })),
    ...myRequests.map((r) => ({
      id: `req-${r.id}`,
      type: r.requestKind === "lookout" ? "Lookout Alert" : "Request",
      title: `${r.itemCategory} (Need ${r.quantity})`,
      subtitle: `${r.description} • ${r.generalArea}`,
      status: r.status,
      to: r.requestKind === "lookout" ? "/report" : user.role === "elder" ? "/elder" : "/request",
      accent: "#4A6B57",
    })),
    ...myTasks.map((t) => ({
      id: `tsk-${t.id}`,
      type: "Delivery",
      title: t.title,
      subtitle: `Area: ${t.generalArea}${t.giftWrap ? " • Gift Wrapped" : ""}`,
      status: t.status,
      to: "/volunteer",
      accent: "#9A6E28",
    })),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 sm:px-8 lg:px-10 py-10 md:py-14 space-y-8">
        {/* Profile Header Card */}
        <section className="bg-white border border-[#E5DDD0] rounded-[2rem] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-2xl sm:text-3xl font-['Playfair_Display'] font-semibold text-white shrink-0 shadow-sm"
                style={{ backgroundColor: activeRole.accent }}
              >
                {getInitials(user.displayName)}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-['Playfair_Display'] text-2xl sm:text-4xl text-[#1D2D35] leading-tight">
                    {user.displayName}
                  </h1>
                  <span
                    className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: activeRole.surface,
                      color: activeRole.accent,
                    }}
                  >
                    {activeRole.roleLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-sm text-[#5C6468]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} className="text-[#B85D3B]" />
                    {user.generalArea || "North Ward"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe size={15} className="text-[#4A6B57]" />
                    {user.language || "English, Hindi"}
                  </span>
                </div>

                {user.bio && (
                  <p className="text-sm text-[#3D484E] mt-2 max-w-xl">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to={activeRole.homePath}
                className="inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-90 transition shadow-sm"
                style={{ backgroundColor: activeRole.accent }}
              >
                Open {activeRole.shortLabel}
                <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 border border-[#D8CFC2] bg-[#FAF7F0] text-[#1D2D35] px-4 py-2.5 rounded-full text-sm font-semibold hover:border-[#B85D3B] hover:text-[#B85D3B] transition"
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>

          <p className="mt-5 pt-4 border-t border-[#EFE8DC] text-xs text-[#5C6468]">
            Demo profile mode — changes are stored locally in your browser. Exact home addresses and phone numbers are never shown publicly.
          </p>
        </section>

        {/* Quick Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-[#E5DDD0] rounded-2xl p-5 shadow-sm flex items-center gap-3.5"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: item.bg }}
                >
                  <Icon size={20} style={{ color: item.color }} />
                </div>
                <div>
                  <p className="font-['Playfair_Display'] text-2xl font-semibold text-[#1D2D35] leading-none">
                    {item.value}
                  </p>
                  <p className="text-xs font-medium text-[#5C6468] mt-1">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {notice && (
          <div className="rounded-2xl bg-[#E6EFE8] border border-[#4A6B57]/30 px-5 py-3.5 text-sm font-medium text-[#1D2D35] flex items-center gap-2.5">
            <CheckCircle2 size={18} className="text-[#4A6B57] shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="rounded-2xl bg-[#F4E7DC] border border-[#B85D3B]/40 px-5 py-3.5 text-sm text-[#8C3D21]">
            {error}
          </div>
        )}

        {/* Section Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 bg-white border border-[#E5DDD0] rounded-full p-1.5 shadow-sm">
          {[
            { id: "activity", label: "My Activity", icon: Activity },
            { id: "details", label: "Account Details", icon: User },
            { id: "privacy", label: "Privacy & Role", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                  active
                    ? "bg-[#1D2D35] text-white"
                    : "text-[#3D484E] hover:text-[#1D2D35]"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: My Activity */}
        {tab === "activity" && (
          <section className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Recent Activity
              </h2>
              <span className="text-sm text-[#5C6468]">
                {activityItems.length} {activityItems.length === 1 ? "item" : "items"}
              </span>
            </div>

            {loading ? (
              <p className="text-base text-[#5C6468]">Loading your activity...</p>
            ) : activityItems.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF7F0] border border-[#E5DDD0] p-8 text-center">
                <p className="text-base text-[#3D484E]">
                  No activity recorded for this profile yet.
                </p>
                <Link
                  to={activeRole.homePath}
                  className="inline-flex items-center gap-2 mt-4 bg-[#1D2D35] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#B85D3B] transition"
                >
                  Go to {activeRole.shortLabel}
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE8DC]">
                {activityItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#E5DDD0]"
                          style={{ color: item.accent }}
                        >
                          {item.type}
                        </span>
                        <p className="font-semibold text-base text-[#1D2D35]">
                          {item.title}
                        </p>
                      </div>
                      <p className="text-sm text-[#5C6468] mt-1 line-clamp-1">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E6EFE8] text-[#4A6B57]">
                        {item.status}
                      </span>
                      <Link
                        to={item.to}
                        className="text-sm font-semibold text-[#B85D3B] hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Account Details */}
        {tab === "details" && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5"
          >
            <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
              Account Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-1.5">
                  Display Name
                </label>
                <input
                  required
                  type="text"
                  value={profileForm.displayName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, displayName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-1.5">
                  Preferred Language(s)
                </label>
                <input
                  type="text"
                  value={profileForm.language}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, language: e.target.value })
                  }
                  placeholder="e.g., English, Hindi"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-1.5">
                  Neighbourhood / General Area
                </label>
                <input
                  type="text"
                  value={profileForm.generalArea}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, generalArea: e.target.value })
                  }
                  placeholder="Never enter your street address"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-1.5">
                  Availability
                </label>
                <input
                  type="text"
                  value={profileForm.availability}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, availability: e.target.value })
                  }
                  placeholder="e.g., Weekends"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1D2D35] mb-1.5">
                Short Note (Optional)
              </label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, bio: e.target.value })
                }
                placeholder="A brief note about how you'd like to help or be reached..."
                className="w-full rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35] focus:outline-none focus:border-[#B85D3B]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="bg-[#1D2D35] text-white px-7 py-3 rounded-full text-sm font-semibold hover:bg-[#B85D3B] transition shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Privacy & Role Switch */}
        {tab === "privacy" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 text-[#1D2D35]">
                <ShieldCheck size={20} className="text-[#4A6B57]" />
                <h2 className="font-['Playfair_Display'] text-2xl">
                  Privacy Preferences
                </h2>
              </div>

              {[
                {
                  checked: !user.privacySettings?.allowPhoto,
                  onChange: (val) => updatePrivacy({ allowPhoto: !val }),
                  title: "Keep my photo private",
                  desc: "Never display your photo publicly anywhere on SOLACE.",
                },
                {
                  checked: !user.privacySettings?.allowPublicStory,
                  onChange: (val) => updatePrivacy({ allowPublicStory: !val }),
                  title: "Keep my name private",
                  desc: "Hide your name in community impact highlights and stories.",
                },
                {
                  checked: Boolean(user.privacySettings?.notificationsEnabled),
                  onChange: (val) => updatePrivacy({ notificationsEnabled: val }),
                  title: "Match & delivery updates",
                  desc: "Notify me when a gift is paired, in progress, or delivered.",
                  icon: Bell,
                },
              ].map((pref) => (
                <label
                  key={pref.title}
                  className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DDD0] cursor-pointer"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#1D2D35]">
                      {pref.title}
                    </p>
                    <p className="text-xs text-[#5C6468] mt-0.5">{pref.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={pref.checked}
                    onChange={(e) => pref.onChange(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[#4A6B57] shrink-0"
                  />
                </label>
              ))}
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                Switch Active Role
              </h2>
              <p className="text-sm text-[#5C6468]">
                Preview SOLACE from a different perspective.
              </p>

              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const roleMeta = ROLE_PATHS.find((r) => r.key === acc.role);
                  const active = activeRole?.key === acc.role;
                  return (
                    <div
                      key={acc.id}
                      className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                        active
                          ? "bg-[#FAF7F0] border-2"
                          : "border-[#E5DDD0] hover:bg-[#FAF7F0]"
                      }`}
                      style={active ? { borderColor: roleMeta?.accent } : undefined}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{ backgroundColor: roleMeta?.accent || "#1D2D35" }}
                        >
                          {getInitials(acc.displayName)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1D2D35] truncate">
                            {acc.roleLabel}
                          </p>
                          <p className="text-xs text-[#5C6468] truncate">
                            {acc.displayName}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSwitchRole(acc)}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition shrink-0 ${
                          active
                            ? "bg-[#4A6B57] text-white"
                            : "bg-[#F3ECE1] text-[#1D2D35] hover:bg-[#E5DDD0]"
                        }`}
                      >
                        {active ? "Active" : "Switch"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
