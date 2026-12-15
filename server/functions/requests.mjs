import { readDb, writeDb, createId } from "../services/store.mjs";
import { computeMatchCandidates } from "../services/matching.mjs";

export function listRequests() {
  const db = readDb();
  // Never expose private contact details in public-facing listings
  const safeRequests = db.requests.map(({ safeContactMethod: _omit, ...rest }) => rest);
  return { requests: safeRequests };
}

export function createRequest(body) {
  const {
    supportCategory,
    itemCategory,
    description,
    quantity,
    urgency,
    generalArea,
    safeContactMethod,
    consentGiven,
    beSomeonesSanta,
    requesterId,
    requestKind,
    personSituation,
    reportedBy,
  } = body;

  if (!supportCategory || !itemCategory || !description || !generalArea) {
    return { status: 400, error: "supportCategory, itemCategory, description, and generalArea are required" };
  }
  if (!consentGiven) {
    return { status: 400, error: "Informed consent is required before submitting a request" };
  }

  const db = readDb();
  const now = new Date().toISOString();
  const request = {
    id: createId("req"),
    requesterId: requesterId || "usr_req_1",
    requestKind: ["self", "elder", "lookout"].includes(requestKind) ? requestKind : "self",
    personSituation: (personSituation || "").trim(),
    reportedBy: (reportedBy || "").trim(),
    supportCategory,
    itemCategory,
    description: description.trim(),
    quantity: Math.max(1, Number(quantity) || 1),
    urgency: urgency || "Standard",
    generalArea: generalArea.trim(),
    safeContactMethod: (safeContactMethod || "Coordinator Relay").trim(),
    consentGiven: true,
    beSomeonesSanta: Boolean(beSomeonesSanta),
    status: "Open",
    isDemo: false,
    createdAt: now,
  };

  db.requests.unshift(request);

  const candidates = computeMatchCandidates(db.donations, db.requests);
  for (const cand of candidates) {
    if (cand.requestId !== request.id) continue;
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
    }
  }

  writeDb(db);
  const { safeContactMethod: _omit, ...publicRequest } = request;
  return { status: 201, data: { request: publicRequest } };
}
