import { readDb, writeDb, createId } from "../services/store.mjs";
import { suggestConnections } from "../services/matching.mjs";

export function listGenerationsData() {
  const db = readDb();
  const suggestions = suggestConnections(db.connectionProfiles, db.connections);
  const now = new Date().toISOString();
  let changed = false;

  for (const sug of suggestions) {
    db.connections.unshift({
      id: createId("con"),
      ...sug,
      consentA: false,
      consentB: false,
      status: "Suggested",
      messages: [
        {
          id: createId("msg"),
          senderName: "SOLACE Safe Intro",
          text: "Both participants must accept before contact or conversation begins.",
          createdAt: now,
        },
      ],
      createdAt: now,
    });
    changed = true;
  }
  if (changed) writeDb(db);

  const enrichedConnections = db.connections.map((c) => ({
    ...c,
    participantA: db.connectionProfiles.find((p) => p.id === c.participantAId) || null,
    participantB: db.connectionProfiles.find((p) => p.id === c.participantBId) || null,
  }));

  return {
    profiles: db.connectionProfiles,
    connections: enrichedConnections,
  };
}

export function createProfile(body) {
  const { displayName, generation, language, interests, availability, storySnippet, optedIn, checkInOptIn, userId } = body;
  if (!displayName || !generation || !language) {
    return { status: 400, error: "displayName, generation, and language are required" };
  }

  const db = readDb();
  const profile = {
    id: createId("prof"),
    userId: userId || createId("usr"),
    displayName: displayName.trim(),
    generation,
    language: language.trim(),
    interests: Array.isArray(interests) && interests.length > 0 ? interests : ["Stories & Memories"],
    availability: (availability || "Weekends").trim(),
    storySnippet: (storySnippet || "").trim(),
    optedIn: optedIn !== false,
    checkInOptIn: Boolean(checkInOptIn),
    isDemo: false,
  };

  db.connectionProfiles.unshift(profile);
  writeDb(db);
  return { status: 201, data: { profile } };
}

export function updateConnection(connectionId, body) {
  const { action, side, message, senderName } = body;
  const db = readDb();
  const conn = db.connections.find((c) => c.id === connectionId);
  if (!conn) return { status: 404, error: "Connection not found" };

  const now = new Date().toISOString();

  if (action === "accept") {
    if (side === "A") conn.consentA = true;
    if (side === "B") conn.consentB = true;
    if (conn.consentA && conn.consentB && conn.status === "Suggested") {
      conn.status = "Active";
      conn.messages.push({
        id: createId("msg"),
        senderName: "SOLACE Safe Intro",
        text: "Mutual consent confirmed. You can now exchange warm messages safely.",
        createdAt: now,
      });
      db.impactEvents.unshift({
        id: createId("imp"),
        eventType: "connection_formed",
        linkedId: conn.id,
        label: "Mutual Generations Connect introduction formed",
        verified: true,
        createdAt: now,
      });
    }
  } else if (action === "pause") {
    conn.status = "Paused";
  } else if (action === "block") {
    conn.status = "Blocked";
  } else if (action === "report") {
    conn.status = "Reported";
  } else if (action === "message" && message?.trim()) {
    if (conn.status !== "Active") {
      return { status: 400, error: "Both participants must consent before messaging" };
    }
    conn.messages.push({
      id: createId("msg"),
      senderName: senderName || "Participant",
      text: message.trim(),
      createdAt: now,
    });
  }

  writeDb(db);
  return { status: 200, data: { connection: conn } };
}
