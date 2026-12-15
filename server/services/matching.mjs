const URGENCY_WEIGHT = {
  Urgent: 25,
  Priority: 15,
  Standard: 5,
};

/**
 * Rules-based explainable matching between donations and open requests.
 * Returns ranked candidates with transparent human-readable reasons.
 */
export function computeMatchCandidates(donations, requests) {
  const availableDonations = donations.filter((d) => d.status === "Available");
  const openRequests = requests.filter((r) => r.status === "Open");
  const candidates = [];

  for (const donation of availableDonations) {
    for (const request of openRequests) {
      if (donation.category !== request.itemCategory) continue;

      let score = 40;
      const reasons = [`Exact category match (${donation.category})`];

      if (donation.quantity >= request.quantity) {
        score += 25;
        reasons.push(`Sufficient quantity (${donation.quantity} available >= ${request.quantity} needed)`);
      } else {
        score += 10;
        reasons.push(`Partial quantity match (${donation.quantity} available of ${request.quantity} needed)`);
      }

      if (
        donation.generalArea &&
        request.generalArea &&
        donation.generalArea.trim().toLowerCase() === request.generalArea.trim().toLowerCase()
      ) {
        score += 20;
        reasons.push(`Same general area (${donation.generalArea})`);
      } else {
        score += 5;
        reasons.push(`Cross-area coordination (${donation.generalArea} -> ${request.generalArea})`);
      }

      const urgencyBoost = URGENCY_WEIGHT[request.urgency] ?? 5;
      score += urgencyBoost;
      reasons.push(`${request.urgency} priority request`);

      if (donation.giftWrap && request.beSomeonesSanta) {
        score += 5;
        reasons.push("Eligible for Be Someone's Santa gift wrap");
      }

      candidates.push({
        donationId: donation.id,
        requestId: request.id,
        score: Math.min(score, 99),
        reasons,
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score);
}

/**
 * Suggests consent-based Generations Connect introductions using shared interests and language.
 */
export function suggestConnections(profiles, existingConnections) {
  const optedIn = profiles.filter((p) => p.optedIn);
  const suggestions = [];

  for (let i = 0; i < optedIn.length; i++) {
    for (let j = i + 1; j < optedIn.length; j++) {
      const a = optedIn[i];
      const b = optedIn[j];
      if (a.generation === b.generation) continue;

      const alreadyExists = existingConnections.some(
        (c) =>
          (c.participantAId === a.id && c.participantBId === b.id) ||
          (c.participantAId === b.id && c.participantBId === a.id)
      );
      if (alreadyExists) continue;

      const sharedInterests = (a.interests || []).filter((item) =>
        (b.interests || []).includes(item)
      );
      if (sharedInterests.length === 0) continue;

      const langA = (a.language || "").split(",").map((s) => s.trim().toLowerCase());
      const langB = (b.language || "").split(",").map((s) => s.trim().toLowerCase());
      const commonLanguages = langA.filter((l) => l && langB.includes(l));

      const reasons = [
        `Shared interests (${sharedInterests.join(", ")})`,
        commonLanguages.length > 0
          ? `Common language (${commonLanguages.join(", ")})`
          : "Cross-language cultural exchange",
      ];

      suggestions.push({
        participantAId: a.id,
        participantBId: b.id,
        sharedInterests,
        reason: reasons.join(" • "),
      });
    }
  }

  return suggestions;
}
