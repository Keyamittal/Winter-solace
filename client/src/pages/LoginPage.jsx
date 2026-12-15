import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, UserCheck, Bell, ArrowRight, Sparkles } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { DEMO_ACCOUNTS, ROLE_PATHS } from "../data/roles";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, activeRole, signInAs, updatePrivacy, updateDisplayName } = useAuth();
  const [nameInput, setNameInput] = useState(user?.displayName || "");
  const [savedNotice, setSavedNotice] = useState("");

  const handleSelectAccount = (acc) => {
    signInAs(acc);
    setNameInput(acc.displayName);
    setSavedNotice(`Switched to ${acc.roleLabel} mode.`);
  };

  const handleSaveName = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    updateDisplayName(nameInput.trim());
    setSavedNotice("Your display name has been updated.");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="text-sm tracking-[0.18em] uppercase font-bold text-[#B85D3B]">
              Your Profile &amp; Comfort
            </span>
            <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-3 leading-tight">
              Profile, Role &amp;{" "}
              <span className="italic text-[#B85D3B]">Privacy.</span>
            </h1>
            <p className="text-lg text-[#3D484E] leading-relaxed mt-4">
              Each role opens a dedicated experience made for what you need.
              Switch your role anytime or customize your privacy preferences.
            </p>
          </div>

          {activeRole && (
            <button
              type="button"
              onClick={() => navigate(activeRole.homePath)}
              className="inline-flex items-center justify-center gap-2 text-white px-6 py-3.5 rounded-full text-base font-semibold transition hover:opacity-90 shrink-0 shadow-sm"
              style={{ backgroundColor: activeRole.accent }}
            >
              <Sparkles size={17} />
              Go to {activeRole.shortLabel} Page
              <ArrowRight size={17} />
            </button>
          )}
        </div>

        {savedNotice && (
          <div className="mb-6 rounded-2xl bg-[#E6EFE8] border border-[#4A6B57]/30 px-5 py-3.5 text-base text-[#1D2D35]">
            {savedNotice}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Role / Profile Selector */}
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 text-[#1D2D35]">
              <UserCheck size={22} className="text-[#B85D3B]" />
              <h2 className="font-['Playfair_Display'] text-2xl">
                Choose Your Role Profile
              </h2>
            </div>

            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const roleMeta = ROLE_PATHS.find((r) => r.key === acc.role);
                const active = activeRole?.key === acc.role;
                return (
                  <div
                    key={acc.id}
                    className={`rounded-2xl border p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      active
                        ? "border-2 bg-[#FAF7F0]"
                        : "border-[#E5DDD0] hover:bg-[#FAF7F0]"
                    }`}
                    style={active ? { borderColor: roleMeta?.accent } : undefined}
                  >
                    <div className="flex items-center gap-3.5">
                      {roleMeta && (
                        <img
                          src={roleMeta.image}
                          alt={roleMeta.imageAlt}
                          className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#E5DDD0]"
                        />
                      )}
                      <div>
                        <p className="font-bold text-base text-[#1D2D35]">
                          {roleMeta?.title || acc.roleLabel}
                        </p>
                        <p className="text-sm text-[#5C6468] mt-0.5">
                          {active ? user?.displayName : acc.displayName} •{" "}
                          {acc.roleLabel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectAccount(acc)}
                        className={`text-sm font-bold px-4 py-2 rounded-full transition ${
                          active
                            ? "bg-[#B85D3B] text-white"
                            : "bg-[#F3ECE1] text-[#1D2D35] hover:bg-[#E5DDD0]"
                        }`}
                      >
                        {active ? "Active" : "Select"}
                      </button>
                      {roleMeta && (
                        <button
                          type="button"
                          onClick={() => {
                            signInAs(acc);
                            navigate(roleMeta.homePath);
                          }}
                          className="text-sm font-semibold px-4 py-2 rounded-full bg-[#1D2D35] text-white hover:bg-[#B85D3B] transition inline-flex items-center gap-1"
                        >
                          Open
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Display Name + Privacy Preferences */}
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-6">
            <div className="flex items-center gap-2.5 text-[#1D2D35]">
              <ShieldCheck size={22} className="text-[#4A6B57]" />
              <h2 className="font-['Playfair_Display'] text-2xl">
                Your Comfort &amp; Privacy
              </h2>
            </div>

            {user ? (
              <div className="space-y-5 text-base text-[#1D2D35]">
                <form onSubmit={handleSaveName} className="space-y-2">
                  <label className="block text-sm font-semibold text-[#1D2D35]">
                    Your Display Name ({user.roleLabel})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="flex-1 rounded-xl border border-[#D8CFC2] bg-[#FAF7F0] px-4 py-3 text-base text-[#1D2D35]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-[#1D2D35] text-white text-sm font-semibold hover:bg-[#B85D3B] transition"
                    >
                      Save
                    </button>
                  </div>
                </form>

                <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DDD0]">
                  <input
                    type="checkbox"
                    checked={!user.privacySettings?.allowPhoto}
                    onChange={(e) =>
                      updatePrivacy({ allowPhoto: !e.target.checked })
                    }
                    className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
                  />
                  <span>
                    <strong>Keep my photo private</strong> — Never show my photo
                    anywhere on the website.
                  </span>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DDD0]">
                  <input
                    type="checkbox"
                    checked={!user.privacySettings?.allowPublicStory}
                    onChange={(e) =>
                      updatePrivacy({ allowPublicStory: !e.target.checked })
                    }
                    className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
                  />
                  <span>
                    <strong>Keep my name private</strong> — Do not show my name
                    in public stories.
                  </span>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DDD0]">
                  <input
                    type="checkbox"
                    checked={Boolean(user.privacySettings?.notificationsEnabled)}
                    onChange={(e) =>
                      updatePrivacy({ notificationsEnabled: e.target.checked })
                    }
                    className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
                  />
                  <span className="inline-flex items-center gap-2">
                    <Bell size={17} className="text-[#B85D3B] shrink-0" />
                    <span>
                      Let me know when a gift is matched or delivered.
                    </span>
                  </span>
                </label>
              </div>
            ) : (
              <p className="text-base text-[#3D484E]">
                Pick a role profile on the left to manage its name and privacy
                settings.
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
