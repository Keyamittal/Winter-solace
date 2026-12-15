import { readDb, writeDb, createId } from "../services/store.mjs";

const ALLOWED_STATUSES = ["Open", "Accepted", "In Progress", "Delivered", "Unable to Complete"];

export function listTasks() {
  const db = readDb();
  const enriched = db.volunteerTasks.map((task) => {
    const donation = db.donations.find((d) => d.id === task.donationId);
    const request = db.requests.find((r) => r.id === task.requestId);
    return {
      ...task,
      itemCategory: donation?.category || request?.itemCategory || "Winter Support",
      greetingMessage: donation?.greetingMessage || "",
      supportCategory: request?.supportCategory || "Person / Household",
      urgency: request?.urgency || "Standard",
    };
  });
  return { tasks: enriched };
}

export function updateTask(taskId, body) {
  const { status, volunteerId, volunteerName, coordinatorConfirmed } = body;
  const db = readDb();
  const task = db.volunteerTasks.find((t) => t.id === taskId);
  if (!task) return { status: 404, error: "Task not found" };

  const now = new Date().toISOString();

  if (status) {
    if (!ALLOWED_STATUSES.includes(status)) {
      return { status: 400, error: "Invalid task status" };
    }
    task.status = status;
  }

  if (volunteerId !== undefined) task.volunteerId = volunteerId;
  if (volunteerName !== undefined) task.volunteerName = volunteerName;

  const donation = db.donations.find((d) => d.id === task.donationId);
  const request = db.requests.find((r) => r.id === task.requestId);

  if (task.status === "In Progress") {
    if (donation) donation.status = "In Delivery";
    if (request) request.status = "In Progress";
  }

  if (coordinatorConfirmed === true && !task.coordinatorConfirmed) {
    task.coordinatorConfirmed = true;
    task.status = "Delivered";
    if (donation) donation.status = "Delivered";
    if (request) request.status = "Fulfilled";

    // Record verified impact events only upon coordinator confirmation
    db.impactEvents.unshift(
      {
        id: createId("imp"),
        eventType: "gift_delivered",
        linkedId: donation?.id || task.id,
        label: `${donation?.category || "Winter gift"} delivered in ${task.generalArea}`,
        verified: true,
        createdAt: now,
      },
      {
        id: createId("imp"),
        eventType: "request_fulfilled",
        linkedId: request?.id || task.id,
        label: `Support request fulfilled in ${task.generalArea}`,
        verified: true,
        createdAt: now,
      },
      {
        id: createId("imp"),
        eventType: "volunteer_task_completed",
        linkedId: task.id,
        label: `Volunteer task completed by ${task.volunteerName || "SOLACE Volunteer"}`,
        verified: true,
        createdAt: now,
      }
    );
  }

  task.updatedAt = now;
  writeDb(db);
  return { status: 200, data: { task } };
}
