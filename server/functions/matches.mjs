import { readDb, writeDb, createId } from "../services/store.mjs";
import { computeMatchCandidates } from "../services/matching.mjs";

export function listMatches() {
  const db = readDb();
  const freshCandidates = computeMatchCandidates(db.donations, db.requests);
  const now = new Date().toISOString();
  let changed = false;

  for (const cand of freshCandidates) {
    const exists = db.matches.some(
      (m) => m.donationId === cand.donationId && m.requestId === cand.requestId
    );
    if (!exists) {
      db.matches.unshift({
        id: createId("mat"),
        ...cand,
        reviewStatus: "Suggested",
        createdAt: now,
      });
      changed = true;
    }
  }
  if (changed) writeDb(db);

  const enriched = db.matches.map((m) => {
    const reqRecord = db.requests.find((r) => r.id === m.requestId) || null;
    const safeRequest = reqRecord
      ? (({ safeContactMethod: _omit, ...rest }) => rest)(reqRecord)
      : null;
    return {
      ...m,
      donation: db.donations.find((d) => d.id === m.donationId) || null,
      request: safeRequest,
    };
  });

  return { matches: enriched };
}

export function reviewMatch(matchId, body) {
  const { reviewStatus } = body;
  if (!["Approved", "Overridden"].includes(reviewStatus)) {
    return { status: 400, error: "reviewStatus must be Approved or Overridden" };
  }

  const db = readDb();
  const match = db.matches.find((m) => m.id === matchId);
  if (!match) return { status: 404, error: "Match not found" };

  match.reviewStatus = reviewStatus;
  const now = new Date().toISOString();

  if (reviewStatus === "Approved") {
    const donation = db.donations.find((d) => d.id === match.donationId);
    const request = db.requests.find((r) => r.id === match.requestId);
    if (donation) donation.status = "Matched";
    if (request) request.status = "Matched";

    const existingTask = db.volunteerTasks.find((t) => t.matchId === match.id);
    if (!existingTask) {
      db.volunteerTasks.unshift({
        id: createId("tsk"),
        matchId: match.id,
        requestId: match.requestId,
        donationId: match.donationId,
        title: `Deliver ${donation?.category || "Winter Support"} (${request?.generalArea || "Local Area"})`,
        generalArea: request?.generalArea || donation?.generalArea || "Community Area",
        giftWrap: Boolean(donation?.giftWrap),
        volunteerId: null,
        volunteerName: null,
        status: "Open",
        coordinatorConfirmed: false,
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  writeDb(db);
  return { status: 200, data: { match } };
}
