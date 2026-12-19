import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  UserPlus,
  CheckCircle2,
  Clock,
  Send,
  ArrowRight,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const TIME_SLOTS = ["Morning 9–12", "Afternoon 12–4", "Evening 4–7"];

export default function WarmConnections() {
  const {
    user,
    allUsers,
    connections,
    sendConnectionRequest,
    respondToConnection,
    sendMessage,
  } = useAuth();

  const [selectedSlot, setSelectedSlot] = useState("Evening 4–7");
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatText, setChatText] = useState("");
  const [notice, setNotice] = useState("");

  // Show only real profiles from the opposite generation
  const matches = user
    ? allUsers.filter(
        (other) => other.id !== user.id && Boolean(other.isElder) !== Boolean(user.isElder)
      )
    : [];

  const getConnectionWith = (otherId) =>
    connections.find(
      (c) =>
        (c.fromId === user?.id && c.toId === otherId) ||
        (c.fromId === otherId && c.toId === user?.id)
    );

  const activeChat = connections.find((c) => c.id === activeChatId) || null;
  const activePartner = activeChat
    ? allUsers.find(
        (u) => u.id === (activeChat.fromId === user?.id ? activeChat.toId : activeChat.fromId)
      )
    : null;

  const handleConnect = (other) => {
    sendConnectionRequest(other.id, selectedSlot);
    setNotice(`Connection request sent to ${other.displayName} (${selectedSlot}).`);
    setTimeout(() => setNotice(""), 3500);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!activeChat || !chatText.trim()) return;
    sendMessage(activeChat.id, chatText);
    setChatText("");
  };

  const heading = !user
    ? "Connect Across Generations"
    : user.isElder
      ? "Connect with Younger People"
      : "Connect with Elders";

  const subtitle = !user
    ? "Create your profile with your age to connect with elders or younger neighbours, share recipes and nuskhe, and chat right here."
    : user.isElder
      ? "Share winter recipes, home remedies, and warm stories with younger neighbours and students living alone."
      : "Talk with elders living alone, learn treasured winter recipes and nuskhe, and keep them company.";

  return (
    <section className="px-6 sm:px-8 lg:px-12 py-8 md:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white border border-[#E5DDD0] p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DDD0]">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E4463]">
                Warm Conversations
              </span>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl text-[#1D2D35] mt-1">
                {heading}
              </h2>
              <p className="text-sm text-[#3D484E] mt-1.5 leading-relaxed">
                {subtitle}
              </p>
            </div>

            {!user ? (
              <Link
                to="/login"
                className="self-start sm:self-center inline-flex items-center gap-2 bg-[#1D2D35] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#1A374E] transition whitespace-nowrap"
              >
                Create Your Profile
                <ArrowRight size={15} />
              </Link>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Clock size={15} className="text-[#1E4463]" />
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="border border-[#88A9C4] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1D2D35]"
                  aria-label="Preferred time slot"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {notice && (
            <div className="mt-4 bg-[#FAF7F0] border border-[#88A9C4] px-4 py-2.5 text-sm text-[#1D2D35] flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#1E4463] shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {!user ? (
            <p className="text-sm text-[#5C6468] mt-5">
              Sign up in My Profile using your real name and age (45+ shows the
              elder view; under 45 connects you with elders).
            </p>
          ) : matches.length === 0 ? (
            <div className="mt-5 bg-[#FAF7F0] border border-[#E5DDD0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#3D484E]">
                No{" "}
                {user.isElder ? "younger profiles" : "elder profiles"} yet. Add
                another profile in My Profile to send a connection request and
                test chatting.
              </p>
              <Link
                to="/login"
                className="text-xs font-bold text-[#1E4463] hover:underline whitespace-nowrap"
              >
                Open My Profile →
              </Link>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-[#88A9C4]/45">
              {matches.map((person) => {
                const conn = getConnectionWith(person.id);
                const incoming =
                  conn && conn.status === "pending" && conn.toId === user.id;
                const outgoing =
                  conn && conn.status === "pending" && conn.fromId === user.id;
                const accepted = conn && conn.status === "accepted";

                return (
                  <div
                    key={person.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-base text-[#1D2D35]">
                        {person.displayName}
                        <span className="text-xs font-normal text-[#5C6468] ml-2">
                          Age {person.age} · {person.generalArea} ·{" "}
                          {person.language}
                        </span>
                      </p>
                      {person.bio && (
                        <p className="text-sm text-[#3D484E] mt-0.5 truncate">
                          {person.bio}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {accepted ? (
                        <button
                          type="button"
                          onClick={() => setActiveChatId(conn.id)}
                          className="inline-flex items-center gap-1.5 bg-[#1D2D35] text-white px-4 py-2 text-xs font-semibold hover:bg-[#1A374E] transition"
                        >
                          <MessageCircle size={13} />
                          Chat
                        </button>
                      ) : incoming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => respondToConnection(conn.id, "accept")}
                            className="bg-[#1D2D35] text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-[#1A374E] transition"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToConnection(conn.id, "decline")}
                            className="border border-[#88A9C4] bg-[#FAF7F0] text-[#1D2D35] px-3.5 py-1.5 text-xs font-semibold"
                          >
                            Decline
                          </button>
                        </>
                      ) : outgoing ? (
                        <span className="text-xs font-medium text-[#1E4463]">
                          Request Sent · {conn.preferredTime || selectedSlot}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleConnect(person)}
                          className="inline-flex items-center gap-1.5 bg-[#1D2D35] text-white px-4 py-2 text-xs font-semibold hover:bg-[#1A374E] transition"
                        >
                          <UserPlus size={13} />
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Built-in Inline Chat Panel */}
          {activeChat && activePartner && (
            <div className="mt-6 border border-[#88A9C4] bg-[#FAF7F0] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#88A9C4]/40 pb-2.5">
                <div>
                  <p className="text-sm font-bold text-[#1D2D35]">
                    Chat with {activePartner.displayName}
                  </p>
                  {activeChat.preferredTime && (
                    <p className="text-xs text-[#5C6468]">
                      Preferred time: {activeChat.preferredTime}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveChatId(null)}
                  className="text-[#5C6468] hover:text-[#1D2D35] p-1"
                  aria-label="Close chat"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {(activeChat.messages || []).length === 0 ? (
                  <p className="text-xs text-[#5C6468] py-3">
                    Say hello or ask about a winter recipe or nuskha.
                  </p>
                ) : (
                  activeChat.messages.map((m) => {
                    const mine = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] px-3 py-2 text-xs sm:text-sm ${
                            mine
                              ? "bg-[#1D2D35] text-white"
                              : "bg-white border border-[#88A9C4]/60 text-[#1D2D35]"
                          }`}
                        >
                          <p>{m.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 border border-[#88A9C4] bg-white px-3 py-2 text-sm text-[#1D2D35] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-[#1D2D35] text-white px-4 py-2 text-xs font-semibold hover:bg-[#1A374E] transition"
                >
                  <Send size={13} />
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
