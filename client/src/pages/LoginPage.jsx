import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Bell,
  ArrowRight,
  Gift,
  HeartHandshake,
  MapPin,
  Globe,
  CheckCircle2,
  LogOut,
  Settings,
  Activity,
  MessageCircle,
  Users,
  Send,
  UserPlus,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SolaceLogo from "../components/common/SolaceLogo";
import { ROLE_PATHS } from "../data/roles";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";

function getInitials(name) {
  const parts = (name || "S").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LoginPage() {
  const navigate = useNavigate();
  const {
    user,
    allUsers,
    connections,
    activeRole,
    createAccount,
    loginAccount,
    updateProfile,
    updatePrivacy,
    sendConnectionRequest,
    respondToConnection,
    sendMessage,
    signOut,
  } = useAuth();

  const [authMode, setAuthMode] = useState("signin");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [tab, setTab] = useState("connections");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [activeChatId, setActiveChatId] = useState(null);
  const [chatText, setChatText] = useState("");

  const [signupForm, setSignupForm] = useState({
    displayName: "",
    username: "",
    password: "",
    age: "",
    experience: "general", // "general" | "elder" — explicit user choice
    role: "donor",
    generalArea: "",
    language: "English, Hindi",
    bio: "",
  });

  const [profileForm, setProfileForm] = useState({
    displayName: user?.displayName || "",
    age: user?.age ?? "",
    isElder: Boolean(user?.isElder),
    language: user?.language || "English, Hindi",
    generalArea: user?.generalArea || "North Ward",
    bio: user?.bio || "",
  });

  useEffect(() => {
    setProfileForm({
      displayName: user?.displayName || "",
      age: user?.age ?? "",
      isElder: Boolean(user?.isElder),
      language: user?.language || "English, Hindi",
      generalArea: user?.generalArea || "North Ward",
      bio: user?.bio || "",
    });
  }, [
    user?.id,
    user?.displayName,
    user?.age,
    user?.isElder,
    user?.language,
    user?.generalArea,
    user?.bio,
  ]);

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

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    if (!signupForm.displayName.trim()) return;
    setAuthBusy(true);
    setAuthError("");
    try {
      const wantsElder = signupForm.experience === "elder";
      const created = await createAccount({
        displayName: signupForm.displayName.trim(),
        username: signupForm.username,
        password: signupForm.password,
        age: signupForm.age ? Number(signupForm.age) : null,
        isElder: wantsElder,
        role: wantsElder ? "elder" : signupForm.role,
        generalArea: signupForm.generalArea.trim() || "North Ward",
        language: signupForm.language.trim() || "English",
        bio: signupForm.bio.trim(),
      });
      setNotice(`Welcome, ${created.displayName}! Your profile is ready.`);
      setSignupForm({
        displayName: "",
        username: "",
        password: "",
        age: "",
        experience: "general",
        role: "donor",
        generalArea: "",
        language: "English, Hindi",
        bio: "",
      });
      setTab("connections");
      navigate("/");
    } catch (err) {
      setAuthError(err.message || "Could not create your account.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError("");
    try {
      await loginAccount(loginForm);
      setLoginForm({ username: "", password: "" });
      navigate("/");
    } catch (err) {
      setAuthError(err.message || "Invalid username or password.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.displayName.trim()) return;
    updateProfile({
      displayName: profileForm.displayName.trim(),
      age: profileForm.age ? Number(profileForm.age) : null,
      isElder: Boolean(profileForm.isElder),
      generation: profileForm.isElder ? "elder" : "young",
      language: profileForm.language.trim() || "English",
      generalArea: profileForm.generalArea.trim() || "North Ward",
      bio: profileForm.bio.trim(),
    });
    setNotice("Profile details saved.");
    setTimeout(() => setNotice(""), 3000);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!activeChatId || !chatText.trim()) return;
    sendMessage(activeChatId, chatText);
    setChatText("");
  };

  const handleSignOut = () => {
    signOut();
    setActiveChatId(null);
    setAuthError("");
    setAuthMode("signin");
  };

  // Signed-out screen: sleek centered Login / Create Account card
  if (!user || !activeRole) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-6 py-12 md:py-16">
          <div className="w-full max-w-md bg-white border border-[#4F6E88] p-7 sm:p-8 shadow-lg">
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <SolaceLogo size={42} />
              <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#091622] mt-3">
                {authMode === "signin" ? "Welcome back" : "Join SOLACE"}
              </h1>
              <p className="text-xs text-[#1F394F] mt-1">
                Where every heart finds warmth.
              </p>
            </div>

            {/* Clean Sign In / Create Account Toggle */}
            <div className="grid grid-cols-2 border border-[#4F6E88] bg-[#FAF7F0] p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError("");
                }}
                className={`py-2 text-xs font-semibold transition ${
                  authMode === "signin"
                    ? "bg-[#1B3B54] text-white"
                    : "text-[#142838] hover:text-[#091622]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                }}
                className={`py-2 text-xs font-semibold transition ${
                  authMode === "signup"
                    ? "bg-[#1B3B54] text-white"
                    : "text-[#142838] hover:text-[#091622]"
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="mb-4 bg-[#F4E7DC] border border-[#B85D3B]/40 px-3.5 py-2.5 text-xs text-[#8C3D21]">
                {authError}
              </div>
            )}

            {authMode === "signin" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#091622] mb-1">
                    Username
                  </label>
                  <input
                    required
                    type="text"
                    autoComplete="username"
                    value={loginForm.username}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, username: e.target.value })
                    }
                    placeholder="Enter your username"
                    className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#091622] mb-1">
                    Password
                  </label>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, password: e.target.value })
                    }
                    placeholder="Enter your password"
                    className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-[#1B3B54] text-white py-3 text-sm font-semibold hover:bg-[#132A3C] transition disabled:opacity-60"
                >
                  {authBusy ? "Signing in..." : "Sign In"}
                  {!authBusy && <ArrowRight size={14} />}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCreateAccount} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#091622] mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={signupForm.displayName}
                    onChange={(e) =>
                      setSignupForm({
                        ...signupForm,
                        displayName: e.target.value,
                      })
                    }
                    placeholder="Enter your name"
                    className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#091622] mb-1">
                      Username
                    </label>
                    <input
                      required
                      type="text"
                      autoComplete="username"
                      minLength={3}
                      value={signupForm.username}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          username: e.target.value,
                        })
                      }
                      placeholder="e.g., keya"
                      className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#091622] mb-1">
                      Password
                    </label>
                    <input
                      required
                      type="password"
                      autoComplete="new-password"
                      minLength={4}
                      value={signupForm.password}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          password: e.target.value,
                        })
                      }
                      placeholder="Min 4 chars"
                      className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#091622] mb-1">
                      Age (optional)
                    </label>
                    <input
                      type="number"
                      min={13}
                      max={110}
                      value={signupForm.age}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, age: e.target.value })
                      }
                      placeholder="e.g., 22"
                      className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#091622] mb-1">
                      Area
                    </label>
                    <input
                      type="text"
                      value={signupForm.generalArea}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          generalArea: e.target.value,
                        })
                      }
                      placeholder="North Ward"
                      className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#091622] placeholder:text-[#355168] focus:outline-none focus:border-[#1B3B54]"
                    />
                  </div>
                </div>

                {/* Explicit Experience Choice — not forced by age */}
                <div>
                  <label className="block text-xs font-semibold text-[#091622] mb-1.5">
                    Which experience would you like?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSignupForm({ ...signupForm, experience: "general" })
                      }
                      className={`p-3 border text-left transition ${
                        signupForm.experience === "general"
                          ? "bg-[#1B3B54] border-[#1B3B54] text-white"
                          : "bg-[#FAF7F0] border-[#4F6E88] text-[#091622]"
                      }`}
                    >
                      <p className="text-xs font-bold">Standard View</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          signupForm.experience === "general"
                            ? "text-[#DCECF8]"
                            : "text-[#1F394F]"
                        }`}
                      >
                        Give, volunteer &amp; connect with elders
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setSignupForm({ ...signupForm, experience: "elder" })
                      }
                      className={`p-3 border text-left transition ${
                        signupForm.experience === "elder"
                          ? "bg-[#1B3B54] border-[#1B3B54] text-white"
                          : "bg-[#FAF7F0] border-[#4F6E88] text-[#091622]"
                      }`}
                    >
                      <p className="text-xs font-bold">Elder / Calm View</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          signupForm.experience === "elder"
                            ? "text-[#DCECF8]"
                            : "text-[#1F394F]"
                        }`}
                      >
                        Simple layout &amp; connect with youth
                      </p>
                    </button>
                  </div>
                </div>

                {signupForm.experience === "general" && (
                  <div>
                    <label className="block text-xs font-semibold text-[#091622] mb-1">
                      Primary Role
                    </label>
                    <select
                      value={signupForm.role}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, role: e.target.value })
                      }
                      className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#091622]"
                    >
                      {ROLE_PATHS.filter((r) => r.key !== "elder").map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.roleLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1B3B54] text-white py-3 text-sm font-semibold hover:bg-[#132A3C] transition"
                >
                  Create Account
                </button>
              </form>
            )}

            <p className="text-[11px] text-[#1F394F] text-center mt-5 pt-4 border-t border-[#4F6E88]/40">
              Exact home addresses and private contacts are never shown publicly.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Signed-in calculations
  const incomingRequests = connections.filter(
    (c) => c.status === "pending" && c.toId === user.id
  );
  const acceptedConnections = connections.filter(
    (c) =>
      c.status === "accepted" && (c.fromId === user.id || c.toId === user.id)
  );
  const suggestedPeople = allUsers.filter(
    (other) =>
      other.id !== user.id &&
      !connections.some(
        (c) =>
          (c.fromId === user.id && c.toId === other.id) ||
          (c.fromId === other.id && c.toId === user.id)
      )
  );

  const activeChat =
    acceptedConnections.find((c) => c.id === activeChatId) || null;
  const activePartner = activeChat
    ? allUsers.find(
        (u) =>
          u.id ===
          (activeChat.fromId === user.id ? activeChat.toId : activeChat.fromId)
      )
    : null;

  const myDonations = donations.filter(
    (d) => d.donorId === user.id || d.donorName === user.displayName
  );
  const myRequests = requests.filter((r) => r.requesterId === user.id);
  const myTasks = tasks.filter(
    (t) => t.volunteerId === user.id || t.volunteerName === user.displayName
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 sm:px-8 lg:px-10 py-10 md:py-12 space-y-6">
        {/* Profile Header */}
        <section className="bg-white border border-[#E5DDD0] p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-xl sm:text-2xl font-['Playfair_Display'] font-semibold text-white shrink-0"
                style={{ backgroundColor: activeRole.accent }}
              >
                {getInitials(user.displayName)}
              </div>

              <div className="min-w-0">
                <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#1D2D35]">
                  {user.displayName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-sm text-[#5C6468]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} className="text-[#13314A]" />
                    {user.generalArea}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe size={14} className="text-[#13314A]" />
                    {user.language}
                  </span>
                </div>
                {user.bio && (
                  <p className="text-sm text-[#3D484E] mt-1.5 max-w-xl">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 border border-[#4F6E88] bg-[#FAF7F0] text-[#1D2D35] px-4 py-2 text-xs font-semibold"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        </section>

        {/* Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Connections", value: acceptedConnections.length, icon: Users },
            { label: "Pending Requests", value: incomingRequests.length, icon: UserPlus },
            { label: "Gifts Shared", value: myDonations.length, icon: Gift },
            { label: "Requests & Tasks", value: myRequests.length + myTasks.length, icon: HeartHandshake },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white border border-[#E5DDD0] p-4 shadow-sm flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-[#F4E7DC] text-[#13314A] flex items-center justify-center shrink-0">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="font-['Playfair_Display'] text-2xl font-semibold text-[#1D2D35] leading-none">
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#5C6468] mt-1">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </section>

        {notice && (
          <div className="bg-[#FAF7F0] border border-[#4F6E88] px-4 py-3 text-sm text-[#1D2D35] flex items-center gap-2">
            <CheckCircle2 size={16} className="text-[#13314A] shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="bg-[#FAF7F0] border border-[#4F6E88] px-4 py-3 text-sm text-[#8C3D21]">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 bg-white border border-[#E5DDD0] p-1.5 shadow-sm">
          {[
            { id: "connections", label: "Connections & Chat", icon: MessageCircle },
            { id: "activity", label: "My Activity", icon: Activity },
            { id: "settings", label: "Account & Privacy", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                  active ? "bg-[#1B3B54] text-white" : "text-[#142838]"
                }`}
              >
                <Icon size={14} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Connections, Requests & In-Website Chat */}
        {tab === "connections" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-5">
              {/* Incoming Requests */}
              <div className="bg-white border border-[#E5DDD0] p-5 shadow-sm space-y-3">
                <h2 className="font-['Playfair_Display'] text-xl text-[#1D2D35]">
                  Connection Requests ({incomingRequests.length})
                </h2>
                {incomingRequests.length === 0 ? (
                  <p className="text-sm text-[#5C6468]">No pending requests right now.</p>
                ) : (
                  <div className="divide-y divide-[#4F6E88]/45">
                    {incomingRequests.map((c) => {
                      const sender = allUsers.find((u) => u.id === c.fromId);
                      if (!sender) return null;
                      return (
                        <div
                          key={c.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#1D2D35]">
                              {sender.displayName}
                              {sender.age ? ` (Age ${sender.age})` : ""}
                            </p>
                            <p className="text-xs text-[#5C6468]">
                              {sender.generalArea}
                              {c.preferredTime ? ` · ${c.preferredTime}` : ""}
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => respondToConnection(c.id, "accept")}
                              className="bg-[#1B3B54] text-white px-3 py-1.5 text-xs font-semibold"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToConnection(c.id, "decline")}
                              className="border border-[#4F6E88] bg-[#FAF7F0] text-[#1D2D35] px-3 py-1.5 text-xs font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* My Accepted Connections */}
              <div className="bg-white border border-[#E5DDD0] p-5 shadow-sm space-y-3">
                <h2 className="font-['Playfair_Display'] text-xl text-[#1D2D35]">
                  My Connections ({acceptedConnections.length})
                </h2>
                {acceptedConnections.length === 0 ? (
                  <p className="text-sm text-[#5C6468]">
                    Once a request is accepted, your connections appear here.
                  </p>
                ) : (
                  <div className="divide-y divide-[#4F6E88]/45">
                    {acceptedConnections.map((c) => {
                      const partner = allUsers.find(
                        (u) => u.id === (c.fromId === user.id ? c.toId : c.fromId)
                      );
                      if (!partner) return null;
                      return (
                        <div
                          key={c.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#1D2D35]">
                              {partner.displayName}
                              {partner.age ? ` (Age ${partner.age})` : ""}
                            </p>
                            <p className="text-xs text-[#5C6468]">
                              {partner.generalArea} · {partner.language}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveChatId(c.id)}
                            className="inline-flex items-center gap-1.5 bg-[#1B3B54] text-white px-3.5 py-1.5 text-xs font-semibold"
                          >
                            <MessageCircle size={13} />
                            Chat
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Suggested People */}
              {suggestedPeople.length > 0 && (
                <div className="bg-white border border-[#E5DDD0] p-5 shadow-sm space-y-3">
                  <h2 className="font-['Playfair_Display'] text-xl text-[#1D2D35]">
                    {user.isElder
                      ? "Younger People to Connect With"
                      : "Elders to Connect With"}
                  </h2>
                  <div className="divide-y divide-[#4F6E88]/45">
                    {suggestedPeople.map((person) => (
                      <div
                        key={person.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1D2D35]">
                            {person.displayName}
                            {person.age ? ` (Age ${person.age})` : ""}
                          </p>
                          <p className="text-xs text-[#5C6468]">
                            {person.generalArea} · {person.language}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            sendConnectionRequest(person.id, "Evening 4–7");
                            setNotice(`Request sent to ${person.displayName}.`);
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#1B3B54] text-white px-3.5 py-1.5 text-xs font-semibold"
                        >
                          <UserPlus size={13} />
                          Connect
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Built-in Chat */}
            <div className="lg:col-span-6 bg-white border border-[#E5DDD0] p-5 shadow-sm flex flex-col min-h-[320px]">
              <h2 className="font-['Playfair_Display'] text-xl text-[#1D2D35] pb-3 border-b border-[#4F6E88]/45">
                {activePartner
                  ? `Chat with ${activePartner.displayName}`
                  : "In-Website Chat"}
              </h2>

              {!activeChat || !activePartner ? (
                <p className="text-sm text-[#5C6468] py-10 text-center">
                  Select a connection and click <strong>Chat</strong> to start
                  talking right here.
                </p>
              ) : (
                <>
                  <div className="flex-1 max-h-72 overflow-y-auto space-y-2.5 py-4 pr-1">
                    {(activeChat.messages || []).length === 0 ? (
                      <p className="text-xs text-[#5C6468]">
                        Say hello or share a winter recipe.
                      </p>
                    ) : (
                      activeChat.messages.map((m) => {
                        const mine = m.senderId === user.id;
                        return (
                          <div
                            key={m.id}
                            className={`flex ${mine ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[82%] px-3.5 py-2 text-sm ${
                                mine
                                  ? "bg-[#1B3B54] text-white"
                                  : "bg-[#FAF7F0] border border-[#4F6E88] text-[#1D2D35]"
                              }`}
                            >
                              <p>{m.text}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={handleSendChat}
                    className="flex gap-2 pt-3 border-t border-[#4F6E88]/45"
                  >
                    <input
                      type="text"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2 text-sm text-[#1D2D35]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-[#1B3B54] text-white px-4 py-2 text-xs font-semibold"
                    >
                      <Send size={13} />
                      Send
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Activity */}
        {tab === "activity" && (
          <section className="bg-white border border-[#E5DDD0] p-6 shadow-sm">
            <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35] mb-4">
              Recent Activity
            </h2>
            {loading ? (
              <p className="text-sm text-[#5C6468]">Loading...</p>
            ) : myDonations.length + myRequests.length + myTasks.length === 0 ? (
              <p className="text-sm text-[#5C6468]">
                No donations, requests, or tasks recorded for this profile yet.
              </p>
            ) : (
              <div className="divide-y divide-[#4F6E88]/45">
                {myDonations.map((d) => (
                  <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1D2D35]">
                        Gift: {d.category} (Qty {d.quantity})
                      </p>
                      <p className="text-xs text-[#5C6468]">{d.generalArea}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#13314A]">{d.status}</span>
                  </div>
                ))}
                {myRequests.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1D2D35]">
                        Request: {r.itemCategory}
                      </p>
                      <p className="text-xs text-[#5C6468]">{r.generalArea}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#13314A]">{r.status}</span>
                  </div>
                ))}
                {myTasks.map((t) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1D2D35]">{t.title}</p>
                      <p className="text-xs text-[#5C6468]">{t.generalArea}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#13314A]">{t.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Account & Privacy */}
        {tab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-white border border-[#E5DDD0] p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2 text-[#1D2D35]">
                <User size={18} className="text-[#13314A]" />
                <h2 className="font-['Playfair_Display'] text-xl">Edit Profile</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  value={profileForm.displayName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, displayName: e.target.value })
                  }
                  placeholder="Name"
                  className="border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1D2D35]"
                />
                <input
                  type="number"
                  min={13}
                  max={110}
                  value={profileForm.age}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, age: e.target.value })
                  }
                  placeholder="Age (optional)"
                  className="border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1D2D35]"
                />
                <input
                  type="text"
                  value={profileForm.generalArea}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, generalArea: e.target.value })
                  }
                  placeholder="General area"
                  className="border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1D2D35]"
                />
                <input
                  type="text"
                  value={profileForm.language}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, language: e.target.value })
                  }
                  placeholder="Languages"
                  className="border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1D2D35]"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 bg-[#FAF7F0] border border-[#4F6E88] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.isElder}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, isElder: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#1B3B54]"
                />
                <span className="text-sm text-[#1D2D35]">
                  Use Elder / Calm View (connect with younger people)
                </span>
              </label>

              <textarea
                rows={2}
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, bio: e.target.value })
                }
                placeholder="Short bio or recipes/stories you'd like to share"
                className="w-full border border-[#4F6E88] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1D2D35]"
              />

              <button
                type="submit"
                className="bg-[#1B3B54] text-white px-6 py-2.5 text-sm font-semibold"
              >
                Save Changes
              </button>
            </form>

            <div className="lg:col-span-5 bg-white border border-[#E5DDD0] p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#1D2D35]">
                <ShieldCheck size={18} className="text-[#13314A]" />
                <h2 className="font-['Playfair_Display'] text-xl">Privacy</h2>
              </div>

              {[
                {
                  checked: !user.privacySettings?.allowPhoto,
                  onChange: (val) => updatePrivacy({ allowPhoto: !val }),
                  title: "Keep photo private",
                },
                {
                  checked: !user.privacySettings?.allowPublicStory,
                  onChange: (val) => updatePrivacy({ allowPublicStory: !val }),
                  title: "Keep name private in public stories",
                },
                {
                  checked: Boolean(user.privacySettings?.notificationsEnabled),
                  onChange: (val) => updatePrivacy({ notificationsEnabled: val }),
                  title: "Match & delivery updates",
                  icon: Bell,
                },
              ].map((pref) => (
                <label
                  key={pref.title}
                  className="flex items-center justify-between gap-3 p-3.5 bg-[#FAF7F0] border border-[#4F6E88] cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#1D2D35]">
                    {pref.title}
                  </span>
                  <input
                    type="checkbox"
                    checked={pref.checked}
                    onChange={(e) => pref.onChange(e.target.checked)}
                    className="w-4 h-4 accent-[#1B3B54]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
