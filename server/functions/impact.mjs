import { readDb } from "../services/store.mjs";

export function getImpactSummary() {
  const db = readDb();
  const verifiedEvents = db.impactEvents.filter((e) => e.verified);

  const giftsDelivered = verifiedEvents.filter((e) => e.eventType === "gift_delivered").length;
  const requestsFulfilled = verifiedEvents.filter((e) => e.eventType === "request_fulfilled").length;
  const volunteerTasksCompleted = verifiedEvents.filter((e) => e.eventType === "volunteer_task_completed").length;
  const connectionsFormed = verifiedEvents.filter((e) => e.eventType === "connection_formed").length;

  return {
    metrics: {
      giftsDelivered,
      requestsFulfilled,
      volunteerTasksCompleted,
      connectionsFormed,
      totalVerifiedActs: verifiedEvents.length,
    },
    ornaments: verifiedEvents.slice(0, 24),
  };
}
