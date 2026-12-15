import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Heart,
  ShieldCheck,
  ChefHat,
  CheckCircle2,
  PauseCircle,
  Ban,
  Flag,
  Send,
  Mic,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const INTEREST_OPTIONS = [
  "Traditional Recipes",
  "Stories & Memories",
  "Music & Culture",
  "Books & Poetry",
  "Gardening",
  "Everyday Conversations",
];

export default function GenerationsPage() {
  const { user, activeRoleKey } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "kitchen" ? "kitchen" : "connect";
  const [tab, setTab] = useState(initialTab);
  const [profiles, setProfiles] = useState([]);
  const [connections, setConnections] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [chatInputs, setChatInputs] = useState({});

  const [profileForm, setProfileForm] = useState({
    displayName: user?.displayName || "",
    generation:
      activeRoleKey === "elder" ? "Older Adult" : "Student / Young Adult",
    language: user?.language || "English, Hindi",
    interests: ["Traditional Recipes", "Stories & Memories"],
    availability: activeRoleKey === "elder" ? "Weekday Afternoons" : "Weekends",
    storySnippet: "",
    optedIn: true,
    checkInOptIn: activeRoleKey === "elder",
  });

  const [recipeForm, setRecipeForm] = useState({
    title: "",
    transcript: "",
    storyNote: "",
  });

  const loadAll = async () => {
    try {
      const [genRes, recRes] = await Promise.all([api.getGenerations(), api.getRecipes()]);
      setProfiles(genRes.profiles || []);
      setConnections(genRes.connections || []);
      setRecipes(recRes.recipes || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([api.getGenerations(), api.getRecipes()])
      .then(([genRes, recRes]) => {
        if (!active) return;
        setProfiles(genRes.profiles || []);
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

  const toggleInterest = (interest) => {
    setProfileForm((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    try {
      await api.createProfile({ ...profileForm, userId: user?.id });
      setFeedback("Your friendly profile is ready! We suggested people who share your interests.");
      setProfileForm((prev) => ({ ...prev, displayName: "", storySnippet: "" }));
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConnectionAction = async (id, action, extra = {}) => {
    setError("");
    setFeedback("");
    try {
      await api.updateConnection(id, { action, ...extra });
      if (action === "accept") {
        setFeedback("Thank you! Once both people say yes, you can chat safely here.");
      } else if (action === "pause" || action === "block" || action === "report") {
        setFeedback(`Done. This conversation is now ${action}ed. Your comfort always comes first.`);
      }
      await loadAll();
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

  const handleCreateRecipeDraft = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    try {
      await api.createRecipeDraft({
        ...recipeForm,
        contributorId: user?.id,
        contributorName: user?.displayName || "Kind Neighbour",
      });
      setFeedback("We organized your recipe into ingredients and steps! Review it below before sharing.");
      setRecipeForm({ title: "", transcript: "", storyNote: "" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApproveRecipe = async (recipeId) => {
    try {
      await api.approveRecipe(recipeId, {});
      setFeedback("Your recipe is now shared in Grandma's Kitchen!");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="text-sm tracking-[0.18em] uppercase font-bold text-[#B85D3B]">
              Make a Friend
            </span>
            <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl text-[#1D2D35] mt-3 leading-tight">
              Generations <span className="italic text-[#B85D3B]">Connect.</span>
            </h1>
            <p className="text-lg text-[#3D484E] leading-relaxed mt-4">
              Meet kind people of different ages to share stories, warmth, and
              company—or save a beloved family recipe in Grandma's Kitchen.
            </p>
          </div>

          <div className="inline-flex bg-white border border-[#E5DDD0] rounded-full p-1.5 self-start shadow-sm">
            <button
              type="button"
              onClick={() => setTab("connect")}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "connect" ? "bg-[#1D2D35] text-white" : "text-[#1D2D35]"
              }`}
            >
              Friendly Chats ({connections.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("kitchen")}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "kitchen" ? "bg-[#B85D3B] text-white" : "text-[#1D2D35]"
              }`}
            >
              Grandma's Kitchen ({recipes.length})
            </button>
          </div>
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

        {tab === "connect" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Create Profile */}
            <form
              onSubmit={handleCreateProfile}
              className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-5"
            >
              <div className="flex items-center gap-2.5 text-[#1D2D35]">
                <Heart size={20} className="text-[#B85D3B]" />
                <h2 className="font-['Playfair_Display'] text-2xl">
                  Your Friendly Profile
                </h2>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  Your First Name or Nickname
                </label>
                <input
                  required
                  type="text"
                  value={profileForm.displayName}
                  onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                  placeholder="For example: Dadi Asha or Rahul"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-4 py-3.5 text-base"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                    I am an...
                  </label>
                  <select
                    value={profileForm.generation}
                    onChange={(e) => setProfileForm({ ...profileForm, generation: e.target.value })}
                    className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-3 py-3.5 text-base"
                  >
                    <option value="Older Adult">Older Adult</option>
                    <option value="Student / Young Adult">Student / Young Adult</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                    Languages I Speak
                  </label>
                  <input
                    required
                    type="text"
                    value={profileForm.language}
                    onChange={(e) => setProfileForm({ ...profileForm, language: e.target.value })}
                    className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-3 py-3.5 text-base"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  Things I Enjoy
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((interest) => {
                    const active = profileForm.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-3.5 py-2 rounded-full text-sm font-medium border transition ${
                          active
                            ? "bg-[#B85D3B] text-white border-[#B85D3B]"
                            : "bg-[#FBF8F3] text-[#1D2D35] border-[#D8CFC2]"
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  A little hello about yourself
                </label>
                <textarea
                  rows={2}
                  value={profileForm.storySnippet}
                  onChange={(e) => setProfileForm({ ...profileForm, storySnippet: e.target.value })}
                  placeholder="Share a favourite hobby, memory, or dish..."
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-4 py-3.5 text-base"
                />
              </div>

              <label className="flex items-start gap-3 text-sm text-[#3D484E]">
                <input
                  type="checkbox"
                  checked={profileForm.checkInOptIn}
                  onChange={(e) => setProfileForm({ ...profileForm, checkInOptIn: e.target.checked })}
                  className="w-5 h-5 mt-0.5 accent-[#B85D3B]"
                />
                <span>Yes, I'd like a gentle weekly hello check-in.</span>
              </label>

              <button
                type="submit"
                className="w-full bg-[#B85D3B] text-white py-4 rounded-full font-semibold text-base hover:bg-[#9C492B] transition shadow-sm"
              >
                Save My Friendly Profile
              </button>
            </form>

            {/* Suggested & Active Connections */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck size={22} className="text-[#4A6B57]" />
                    <h2 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                      Friends Waiting to Say Hello
                    </h2>
                  </div>
                  <span className="text-sm text-[#5C6468]">{profiles.length} people</span>
                </div>

                <div className="space-y-5">
                  {connections.map((conn) => (
                    <div
                      key={conn.id}
                      className="rounded-2xl border border-[#E5DDD0] bg-[#FBF8F3] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-lg text-[#1D2D35]">
                            {conn.participantA?.displayName || "Friend A"} ↔{" "}
                            {conn.participantB?.displayName || "Friend B"}
                          </h3>
                          <p className="text-sm text-[#3D484E] mt-1">{conn.reason}</p>
                        </div>
                        <span className="text-xs font-bold px-3.5 py-1 rounded-full bg-white border border-[#E5DDD0] text-[#1D2D35]">
                          {conn.status === "Suggested" ? "Waiting for Both to Say Yes" : conn.status}
                        </span>
                      </div>

                      {/* Mutual Consent Controls */}
                      {conn.status === "Suggested" && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            disabled={conn.consentA}
                            onClick={() => handleConnectionAction(conn.id, "accept", { side: "A" })}
                            className="text-sm font-semibold px-4 py-2.5 rounded-full bg-[#1D2D35] text-white disabled:bg-[#4A6B57]"
                          >
                            {conn.consentA
                              ? `${conn.participantA?.displayName} Said Yes ✓`
                              : `Say Yes as ${conn.participantA?.displayName}`}
                          </button>
                          <button
                            type="button"
                            disabled={conn.consentB}
                            onClick={() => handleConnectionAction(conn.id, "accept", { side: "B" })}
                            className="text-sm font-semibold px-4 py-2.5 rounded-full bg-[#B85D3B] text-white disabled:bg-[#4A6B57]"
                          >
                            {conn.consentB
                              ? `${conn.participantB?.displayName} Said Yes ✓`
                              : `Say Yes as ${conn.participantB?.displayName}`}
                          </button>
                        </div>
                      )}

                      {/* Safe Mediated Conversation */}
                      {conn.status === "Active" && (
                        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-3">
                          <div className="space-y-2 max-h-44 overflow-y-auto">
                            {(conn.messages || []).map((m) => (
                              <div key={m.id} className="text-sm">
                                <span className="font-bold text-[#1D2D35]">{m.senderName}: </span>
                                <span className="text-[#3D484E]">{m.text}</span>
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={chatInputs[conn.id] || ""}
                              onChange={(e) =>
                                setChatInputs((prev) => ({ ...prev, [conn.id]: e.target.value }))
                              }
                              placeholder="Write a warm message..."
                              className="flex-1 rounded-full border border-[#D8CFC2] px-4 py-2.5 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendMessage(conn.id)}
                              className="inline-flex items-center gap-1.5 bg-[#1D2D35] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#B85D3B] transition"
                            >
                              <Send size={14} />
                              Send
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Safety Controls: Pause / Block / Report */}
                      <div className="flex flex-wrap gap-4 pt-2 border-t border-[#E5DDD0] text-sm">
                        <button
                          type="button"
                          onClick={() => handleConnectionAction(conn.id, "pause")}
                          className="inline-flex items-center gap-1.5 text-[#3D484E] hover:text-[#1D2D35]"
                        >
                          <PauseCircle size={16} /> Pause Chat
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConnectionAction(conn.id, "block")}
                          className="inline-flex items-center gap-1.5 text-[#3D484E] hover:text-[#B85D3B]"
                        >
                          <Ban size={16} /> Stop & Block
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConnectionAction(conn.id, "report")}
                          className="inline-flex items-center gap-1.5 text-[#8C3D21] hover:underline"
                        >
                          <Flag size={16} /> Report Concern
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Grandma's Kitchen */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <form
              onSubmit={handleCreateRecipeDraft}
              className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-5"
            >
              <div className="flex items-center gap-2.5 text-[#1D2D35]">
                <Mic size={20} className="text-[#B85D3B]" />
                <h2 className="font-['Playfair_Display'] text-2xl">
                  Share a Family Recipe
                </h2>
              </div>
              <p className="text-base text-[#3D484E] leading-relaxed">
                Write how you normally explain a dish out loud. We will neatly
                organize it into ingredients and steps for you to check first.
              </p>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  Name of the Dish
                </label>
                <input
                  required
                  type="text"
                  value={recipeForm.title}
                  onChange={(e) => setRecipeForm({ ...recipeForm, title: e.target.value })}
                  placeholder="For example: Nani's Warm Almond Milk"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-4 py-3.5 text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  Write or Tell Your Recipe
                </label>
                <textarea
                  required
                  rows={4}
                  value={recipeForm.transcript}
                  onChange={(e) => setRecipeForm({ ...recipeForm, transcript: e.target.value })}
                  placeholder="For example: Warm two cups of milk, add a pinch of cardamom, two spoons of crushed almonds, and one spoon of honey. Simmer gently for five minutes."
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-4 py-3.5 text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1D2D35] mb-2">
                  A Memory Behind This Dish
                </label>
                <input
                  type="text"
                  value={recipeForm.storyNote}
                  onChange={(e) => setRecipeForm({ ...recipeForm, storyNote: e.target.value })}
                  placeholder="Who taught you this recipe?"
                  className="w-full rounded-xl border border-[#D8CFC2] bg-[#FBF8F3] px-4 py-3.5 text-base"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#B85D3B] text-white py-4 rounded-full font-semibold text-base hover:bg-[#9C492B] transition shadow-sm"
              >
                Organize My Recipe
              </button>
            </form>

            <div className="lg:col-span-7 space-y-5">
              {recipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="bg-white border border-[#E5DDD0] rounded-3xl p-7 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <ChefHat size={22} className="text-[#B85D3B]" />
                      <h3 className="font-['Playfair_Display'] text-2xl text-[#1D2D35]">
                        {recipe.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-bold px-3.5 py-1 rounded-full ${
                        recipe.status === "Published"
                          ? "bg-[#E6EFE8] text-[#4A6B57]"
                          : "bg-[#F4E7DC] text-[#B85D3B]"
                      }`}
                    >
                      {recipe.status === "Published" ? "Shared" : "Draft — Review First"}
                    </span>
                  </div>

                  <p className="text-sm text-[#5C6468]">
                    Shared with love by {recipe.contributorName}
                  </p>
                  <p className="text-base italic text-[#5E4335]">{recipe.storyNote}</p>

                  <div className="grid sm:grid-cols-2 gap-6 pt-2">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-[#1D2D35] mb-2">
                        Ingredients
                      </h4>
                      <ul className="space-y-1.5 text-base text-[#3D484E]">
                        {recipe.ingredients.map((ing, i) => (
                          <li key={i}>• {ing}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-[#1D2D35] mb-2">
                        How to Make It
                      </h4>
                      <ol className="space-y-2 text-base text-[#3D484E] list-decimal list-inside">
                        {recipe.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {recipe.status === "Draft" && (
                    <div className="pt-4 border-t border-[#E5DDD0]">
                      <button
                        type="button"
                        onClick={() => handleApproveRecipe(recipe.id)}
                        className="inline-flex items-center gap-2 bg-[#1D2D35] text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#4A6B57] transition"
                      >
                        <CheckCircle2 size={16} />
                        Looks Good — Share Recipe
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
