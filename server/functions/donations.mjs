import { readDb, writeDb, createId } from "../services/store.mjs";
import { computeMatchCandidates } from "../services/matching.mjs";

export function listDonations() {
  const db = readDb();
  return { donations: db.donations };
}

export function createDonation(body) {
  const { category, description, quantity, condition, generalArea, giftWrap, greetingMessage, donorId, donorName } = body;
  if (!category || !description || !generalArea) {
    return { status: 400, error: "category, description, and generalArea are required" };
  }

  const db = readDb();
  const now = new Date().toISOString();
  const donation = {
    id: createId("don"),
    donorId: donorId || "usr_donor_1",
    donorName: donorName || "Community Donor",
    category,
    description: description.trim(),
    quantity: Math.max(1, Number(quantity) || 1),
    condition: condition || "Gently Used — Clean",
    generalArea: generalArea.trim(),
    giftWrap: Boolean(giftWrap),
    greetingMessage: (greetingMessage || "").trim(),
    status: "Available",
    isDemo: false,
    createdAt: now,
  };

  db.donations.unshift(donation);

  // Recompute explainable match suggestions for available donations & open requests
  const candidates = computeMatchCandidates(db.donations, db.requests);
  for (const cand of candidates) {
    if (cand.donationId !== donation.id) continue;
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
  return { status: 201, data: { donation } };
}
