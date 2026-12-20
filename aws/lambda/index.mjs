import crypto from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";

const REGION = process.env.AWS_REGION || "ap-south-1";
const TABLES = {
  donations: process.env.DONATIONS_TABLE || "solace-donations",
  requests: process.env.REQUESTS_TABLE || "solace-requests",
  matches: process.env.MATCHES_TABLE || "solace-matches",
  tasks: process.env.TASKS_TABLE || "solace-tasks",
  impact: process.env.IMPACT_TABLE || "solace-impact-events",
  users: process.env.USERS_TABLE || "solace-users",
  connections: process.env.CONNECTIONS_TABLE || "solace-connections",
};

const client = new DynamoDBClient({ region: REGION });
const doc = DynamoDBDocumentClient.from(client);

const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const URGENCY_WEIGHT = { Urgent: 25, Priority: 15, Standard: 5 };
const ALLOWED_TASK_STATUSES = [
  "Open",
  "Accepted",
  "In Progress",
  "Delivered",
  "Unable to Complete",
];

function respond(statusCode, body) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(body),
  };
}

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(4).toString("hex")}`;
}

function stripPrivateFields(request) {
  if (!request) return null;
  const { safeContactMethod: _omit, contactPhone, ...rest } = request;
  return {
    ...rest,
    hasPhone: Boolean(contactPhone),
  };
}

function normalizeUsername(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _ph, passwordSalt: _ps, ...safe } = user;
  return safe;
}

async function scanAll(tableName) {
  const res = await doc.send(new ScanCommand({ TableName: tableName }));
  return (res.Items || []).sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );
}

function computeMatchCandidates(donations, requests) {
  const available = donations.filter((d) => d.status === "Available");
  const open = requests.filter((r) => r.status === "Open");
  const candidates = [];

  for (const donation of available) {
    for (const request of open) {
      if (donation.category !== request.itemCategory) continue;

      let score = 40;
      const reasons = [`Exact category match (${donation.category})`];

      if (Number(donation.quantity) >= Number(request.quantity)) {
        score += 25;
        reasons.push(
          `Sufficient quantity (${donation.quantity} available >= ${request.quantity} needed)`
        );
      } else {
        score += 10;
        reasons.push(
          `Partial quantity match (${donation.quantity} available of ${request.quantity} needed)`
        );
      }

      if (
        donation.generalArea &&
        request.generalArea &&
        donation.generalArea.trim().toLowerCase() ===
          request.generalArea.trim().toLowerCase()
      ) {
        score += 20;
        reasons.push(`Same general area (${donation.generalArea})`);
      } else {
        score += 5;
        reasons.push(
          `Cross-area coordination (${donation.generalArea} -> ${request.generalArea})`
        );
      }

      score += URGENCY_WEIGHT[request.urgency] ?? 5;
      reasons.push(`${request.urgency || "Standard"} priority request`);

      if (donation.giftWrap && request.beSomeonesSanta) {
        score += 5;
        reasons.push("Eligible for gift wrap & warm note");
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

const SEED_DATA = {
  donations: [
    {
      id: "don_demo_1",
      donorId: "usr_donor_1",
      donorName: "Ananya Sharma",
      category: "Blankets & Bedding",
      description: "Heavy woollen winter blankets, freshly laundered and packed.",
      quantity: 4,
      condition: "New",
      generalArea: "North Ward",
      giftWrap: true,
      greetingMessage: "Wishing you warmth, comfort, and brighter days this winter.",
      status: "Matched",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "don_demo_2",
      donorId: "usr_donor_1",
      donorName: "Ananya Sharma",
      category: "Warm Clothing",
      description: "Unisex fleece-lined winter jackets and thermal socks (sizes M–L).",
      quantity: 3,
      condition: "Gently Used — Clean",
      generalArea: "Central District",
      giftWrap: true,
      greetingMessage: "Sent with warmth and care from a neighbour.",
      status: "Available",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "don_demo_3",
      donorId: "usr_donor_1",
      donorName: "Ananya Sharma",
      category: "Animal Care Supplies",
      description: "Insulated stray-dog bedding mats and dry winter kibble bags.",
      quantity: 5,
      condition: "New",
      generalArea: "East Park",
      giftWrap: false,
      greetingMessage: "",
      status: "Delivered",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
  ],
  requests: [
    {
      id: "req_594f13ef",
      requesterId: "usr_lookout_1",
      requestKind: "lookout",
      personSituation: "Person Out in the Cold",
      reportedBy: "Kind Neighbour",
      supportCategory: "Person / Household",
      itemCategory: "Blankets & Bedding",
      description: "Person sleeping near bus stand without any blanket.",
      quantity: 1,
      urgency: "Priority",
      generalArea: "North Ward",
      safeContactMethod: "Volunteer Check-In Nearby",
      consentGiven: true,
      beSomeonesSanta: true,
      status: "Open",
      isDemo: true,
      createdAt: "2026-12-15T15:37:58.800Z",
    },
    {
      id: "req_8ae1365c",
      requesterId: "usr_donor_1",
      requestKind: "lookout",
      personSituation: "Street Animal in Cold",
      reportedBy: "Ananya Sharma",
      supportCategory: "Animal Care",
      itemCategory: "Animal Care Supplies",
      description: "Two community puppies shivering near the East Park gate.",
      quantity: 1,
      urgency: "Priority",
      generalArea: "East Park",
      safeContactMethod: "Volunteer Check-In Nearby",
      consentGiven: true,
      beSomeonesSanta: true,
      status: "Open",
      isDemo: true,
      createdAt: "2026-12-15T15:33:27.878Z",
    },
    {
      id: "req_fb551191",
      requesterId: "usr_donor_1",
      requestKind: "elder",
      personSituation: "Elder / Living Alone",
      reportedBy: "",
      supportCategory: "Person / Household",
      itemCategory: "Blankets & Bedding",
      description: "I live alone and nights are very cold lately.",
      quantity: 1,
      urgency: "Priority",
      generalArea: "North Ward",
      safeContactMethod: "Gentle Phone Call from Helper",
      consentGiven: true,
      beSomeonesSanta: true,
      status: "Open",
      isDemo: true,
      createdAt: "2026-12-15T15:32:44.092Z",
    },
    {
      id: "req_95011274",
      requesterId: "usr_req_1",
      requestKind: "lookout",
      personSituation: "Elderly Person Alone",
      reportedBy: "Kind Neighbour",
      supportCategory: "Person / Household",
      itemCategory: "Blankets & Bedding",
      description: "Elderly man alone in West End needs a thick quilt.",
      quantity: 1,
      urgency: "Urgent",
      generalArea: "West End",
      safeContactMethod: "Coordinator Relay",
      consentGiven: true,
      beSomeonesSanta: false,
      status: "Open",
      isDemo: true,
      createdAt: "2026-12-15T15:29:18.629Z",
    },
    {
      id: "req_demo_1",
      requesterId: "usr_req_1",
      supportCategory: "Person / Household",
      itemCategory: "Blankets & Bedding",
      description: "Two warm blankets for an elderly household facing cold nights.",
      quantity: 2,
      urgency: "Urgent",
      generalArea: "North Ward",
      safeContactMethod: "Coordinator Relay",
      consentGiven: true,
      beSomeonesSanta: true,
      status: "Matched",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "req_demo_2",
      requesterId: "usr_req_1",
      supportCategory: "Person / Household",
      itemCategory: "Warm Clothing",
      description: "Warm jacket and socks for a student working late evening shifts.",
      quantity: 1,
      urgency: "Priority",
      generalArea: "Central District",
      safeContactMethod: "In-App Relay",
      consentGiven: true,
      beSomeonesSanta: true,
      status: "Open",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "req_demo_3",
      requesterId: "usr_req_1",
      supportCategory: "Animal Care",
      itemCategory: "Animal Care Supplies",
      description: "Warm bedding mats for three community dogs near the East Park shelter.",
      quantity: 3,
      urgency: "Priority",
      generalArea: "East Park",
      safeContactMethod: "Volunteer Drop-off",
      consentGiven: true,
      beSomeonesSanta: false,
      status: "Fulfilled",
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
  ],
  matches: [
    {
      id: "mat_demo_1",
      donationId: "don_demo_1",
      requestId: "req_demo_1",
      score: 96,
      reasons: [
        "Exact category match (Blankets & Bedding)",
        "Sufficient quantity (4 available >= 2 needed)",
        "Same general area (North Ward)",
        "Urgent priority request",
      ],
      reviewStatus: "Approved",
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "mat_demo_2",
      donationId: "don_demo_2",
      requestId: "req_demo_2",
      score: 91,
      reasons: [
        "Exact category match (Warm Clothing)",
        "Sufficient quantity (3 available >= 1 needed)",
        "Same general area (Central District)",
        "Priority request",
      ],
      reviewStatus: "Approved",
      createdAt: "2026-12-15T13:29:48.891Z",
    },
  ],
  tasks: [
    {
      id: "tsk_demo_1",
      matchId: "mat_demo_2",
      requestId: "req_demo_2",
      donationId: "don_demo_2",
      title: "Deliver Warm Clothing (Central District)",
      generalArea: "Central District",
      giftWrap: true,
      volunteerId: "usr_vol_1",
      volunteerName: "Rohan Verma",
      status: "Accepted",
      coordinatorConfirmed: false,
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
      updatedAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "tsk_demo_2",
      matchId: "mat_demo_1",
      requestId: "req_demo_1",
      donationId: "don_demo_1",
      title: "Deliver Blankets & Bedding (North Ward)",
      generalArea: "North Ward",
      giftWrap: true,
      volunteerId: null,
      volunteerName: null,
      status: "Open",
      coordinatorConfirmed: false,
      isDemo: true,
      createdAt: "2026-12-15T13:29:48.891Z",
      updatedAt: "2026-12-15T13:29:48.891Z",
    },
  ],
  impact: [
    {
      id: "imp_demo_1",
      eventType: "gift_delivered",
      linkedId: "don_demo_3",
      label: "Insulated bedding mats delivered to East Park",
      verified: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "imp_demo_2",
      eventType: "request_fulfilled",
      linkedId: "req_demo_3",
      label: "East Park animal-care bedding request fulfilled",
      verified: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
    {
      id: "imp_demo_3",
      eventType: "volunteer_task_completed",
      linkedId: "tsk_seed_0",
      label: "Winter blankets delivered in South Ward",
      verified: true,
      createdAt: "2026-12-15T13:29:48.891Z",
    },
  ],
};

export const handler = async (event) => {
  const method =
    event.requestContext?.http?.method || event.httpMethod || "GET";
  const rawPath = event.rawPath || event.path || "/";
  const path = rawPath.replace(/\/+$/, "") || "/";

  if (method === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }

  let body = {};
  if (event.body) {
    try {
      body = JSON.parse(event.body);
    } catch {
      return respond(400, { error: "Invalid JSON body" });
    }
  }

  try {
    // Health check
    if (method === "GET" && path === "/api/health") {
      return respond(200, { ok: true, service: "solace-api", region: REGION });
    }

    // One-time safe demo data seed (only inserts if table is empty)
    if ((method === "GET" || method === "POST") && path === "/api/seed") {
      const counts = {};
      for (const [key, tableName] of Object.entries(TABLES)) {
        const seedItems = SEED_DATA[key];
        if (!Array.isArray(seedItems) || seedItems.length === 0) {
          counts[key] = "skipped (no seed data)";
          continue;
        }
        const existing = await scanAll(tableName);
        if (existing.length === 0) {
          for (const item of seedItems) {
            await doc.send(new PutCommand({ TableName: tableName, Item: item }));
          }
          counts[key] = `seeded ${seedItems.length}`;
        } else {
          counts[key] = `skipped (${existing.length} already present)`;
        }
      }
      return respond(200, { ok: true, counts });
    }

    // Impact summary for stats & Christmas Tree of Kindness
    if (method === "GET" && path === "/api/impact") {
      const events = await scanAll(TABLES.impact);
      const verified = events.filter((e) => e.verified);
      return respond(200, {
        metrics: {
          giftsDelivered: verified.filter((e) => e.eventType === "gift_delivered").length,
          requestsFulfilled: verified.filter((e) => e.eventType === "request_fulfilled").length,
          volunteerTasksCompleted: verified.filter(
            (e) => e.eventType === "volunteer_task_completed"
          ).length,
          totalVerifiedActs: verified.length,
        },
        ornaments: verified.slice(0, 24),
      });
    }

    // Donations
    if (method === "GET" && path === "/api/donations") {
      const donations = await scanAll(TABLES.donations);
      return respond(200, { donations });
    }

    if (method === "POST" && path === "/api/donations") {
      const {
        category,
        description,
        quantity,
        condition,
        generalArea,
        pickupAddress,
        donorPhone,
        giftWrap,
        greetingMessage,
        donorId,
        donorName,
      } = body;

      if (!category || !description || !generalArea) {
        return respond(400, {
          error: "category, description, and generalArea are required",
        });
      }

      const now = new Date().toISOString();
      const donation = {
        id: createId("don"),
        donorId: donorId || "usr_donor_1",
        donorName: donorName || "Community Donor",
        category,
        description: String(description).trim(),
        quantity: Math.max(1, Number(quantity) || 1),
        condition: condition || "Gently Used — Clean",
        generalArea: String(generalArea).trim(),
        pickupAddress: String(pickupAddress || "").trim(),
        donorPhone: String(donorPhone || "").trim(),
        giftWrap: Boolean(giftWrap),
        greetingMessage: String(greetingMessage || "").trim(),
        status: "Available",
        isDemo: false,
        createdAt: now,
      };

      await doc.send(new PutCommand({ TableName: TABLES.donations, Item: donation }));

      const [donations, requests, matches] = await Promise.all([
        scanAll(TABLES.donations),
        scanAll(TABLES.requests),
        scanAll(TABLES.matches),
      ]);

      const candidates = computeMatchCandidates(donations, requests);
      for (const cand of candidates) {
        if (cand.donationId !== donation.id) continue;
        const exists = matches.some(
          (m) => m.donationId === cand.donationId && m.requestId === cand.requestId
        );
        if (!exists) {
          await doc.send(
            new PutCommand({
              TableName: TABLES.matches,
              Item: {
                id: createId("mat"),
                ...cand,
                reviewStatus: "Suggested",
                createdAt: now,
              },
            })
          );
        }
      }

      return respond(201, { donation });
    }

    // Requests & Lookout Alerts
    if (method === "GET" && path === "/api/requests") {
      const requests = await scanAll(TABLES.requests);
      return respond(200, { requests: requests.map(stripPrivateFields) });
    }

    if (method === "POST" && path === "/api/requests") {
      const {
        supportCategory,
        itemCategory,
        description,
        quantity,
        urgency,
        generalArea,
        safeContactMethod,
        contactPhone,
        consentGiven,
        beSomeonesSanta,
        requesterId,
        requestKind,
        personSituation,
        reportedBy,
      } = body;

      if (!supportCategory || !itemCategory || !description || !generalArea) {
        return respond(400, {
          error:
            "supportCategory, itemCategory, description, and generalArea are required",
        });
      }
      if (!consentGiven) {
        return respond(400, {
          error: "Informed consent is required before submitting a request",
        });
      }

      const now = new Date().toISOString();
      const request = {
        id: createId("req"),
        requesterId: requesterId || "usr_req_1",
        requestKind: ["self", "elder", "lookout"].includes(requestKind)
          ? requestKind
          : "self",
        personSituation: String(personSituation || "").trim(),
        reportedBy: String(reportedBy || "").trim(),
        supportCategory,
        itemCategory,
        description: String(description).trim(),
        quantity: Math.max(1, Number(quantity) || 1),
        urgency: urgency || "Standard",
        generalArea: String(generalArea).trim(),
        safeContactMethod: String(safeContactMethod || "Coordinator Relay").trim(),
        contactPhone: String(contactPhone || "").trim(),
        consentGiven: true,
        beSomeonesSanta: Boolean(beSomeonesSanta),
        status: "Open",
        isDemo: false,
        createdAt: now,
      };

      await doc.send(new PutCommand({ TableName: TABLES.requests, Item: request }));

      const [donations, requests, matches] = await Promise.all([
        scanAll(TABLES.donations),
        scanAll(TABLES.requests),
        scanAll(TABLES.matches),
      ]);

      const candidates = computeMatchCandidates(donations, requests);
      for (const cand of candidates) {
        if (cand.requestId !== request.id) continue;
        const exists = matches.some(
          (m) => m.donationId === cand.donationId && m.requestId === cand.requestId
        );
        if (!exists) {
          await doc.send(
            new PutCommand({
              TableName: TABLES.matches,
              Item: {
                id: createId("mat"),
                ...cand,
                reviewStatus: "Suggested",
                createdAt: now,
              },
            })
          );
        }
      }

      return respond(201, { request: stripPrivateFields(request) });
    }

    // Matches
    if (method === "GET" && path === "/api/matches") {
      const [donations, requests, matches] = await Promise.all([
        scanAll(TABLES.donations),
        scanAll(TABLES.requests),
        scanAll(TABLES.matches),
      ]);

      const now = new Date().toISOString();
      const candidates = computeMatchCandidates(donations, requests);
      for (const cand of candidates) {
        const exists = matches.some(
          (m) => m.donationId === cand.donationId && m.requestId === cand.requestId
        );
        if (!exists) {
          const newMatch = {
            id: createId("mat"),
            ...cand,
            reviewStatus: "Suggested",
            createdAt: now,
          };
          await doc.send(new PutCommand({ TableName: TABLES.matches, Item: newMatch }));
          matches.unshift(newMatch);
        }
      }

      const enriched = matches.map((m) => ({
        ...m,
        donation: donations.find((d) => d.id === m.donationId) || null,
        request: stripPrivateFields(
          requests.find((r) => r.id === m.requestId) || null
        ),
      }));

      return respond(200, { matches: enriched });
    }

    const matchReviewMatch = path.match(/^\/api\/matches\/([^/]+)\/review$/);
    if (method === "PATCH" && matchReviewMatch) {
      const matchId = matchReviewMatch[1];
      const { reviewStatus } = body;
      if (!["Approved", "Overridden"].includes(reviewStatus)) {
        return respond(400, {
          error: "reviewStatus must be Approved or Overridden",
        });
      }

      const matchRes = await doc.send(
        new GetCommand({ TableName: TABLES.matches, Key: { id: matchId } })
      );
      const match = matchRes.Item;
      if (!match) return respond(404, { error: "Match not found" });

      match.reviewStatus = reviewStatus;
      await doc.send(
        new UpdateCommand({
          TableName: TABLES.matches,
          Key: { id: matchId },
          UpdateExpression: "SET reviewStatus = :s",
          ExpressionAttributeValues: { ":s": reviewStatus },
        })
      );

      if (reviewStatus === "Approved") {
        const [donRes, reqRes, tasks] = await Promise.all([
          doc.send(
            new GetCommand({
              TableName: TABLES.donations,
              Key: { id: match.donationId },
            })
          ),
          doc.send(
            new GetCommand({
              TableName: TABLES.requests,
              Key: { id: match.requestId },
            })
          ),
          scanAll(TABLES.tasks),
        ]);

        const donation = donRes.Item;
        const request = reqRes.Item;

        if (donation) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.donations,
              Key: { id: donation.id },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "Matched" },
            })
          );
        }

        if (request) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.requests,
              Key: { id: request.id },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "Matched" },
            })
          );
        }

        const existingTask = tasks.find((t) => t.matchId === match.id);
        if (!existingTask) {
          const now = new Date().toISOString();
          await doc.send(
            new PutCommand({
              TableName: TABLES.tasks,
              Item: {
                id: createId("tsk"),
                matchId: match.id,
                requestId: match.requestId,
                donationId: match.donationId,
                title: `Deliver ${donation?.category || "Winter Support"} (${request?.generalArea || "Local Area"})`,
                generalArea:
                  request?.generalArea || donation?.generalArea || "Community Area",
                giftWrap: Boolean(donation?.giftWrap),
                volunteerId: null,
                volunteerName: null,
                status: "Open",
                coordinatorConfirmed: false,
                isDemo: false,
                createdAt: now,
                updatedAt: now,
              },
            })
          );
        }
      }

      return respond(200, { match });
    }

    // Helper Check-In Call accept & complete (reveals contactPhone only to accepting helper)
    const checkInMatch = path.match(/^\/api\/requests\/([^/]+)\/checkin$/);
    if (method === "PATCH" && checkInMatch) {
      const requestId = checkInMatch[1];
      const reqRes = await doc.send(
        new GetCommand({ TableName: TABLES.requests, Key: { id: requestId } })
      );
      const reqItem = reqRes.Item;
      if (!reqItem) return respond(404, { error: "Request not found" });

      const action = String(body.action || "").trim();
      const helperId = String(body.helperId || "").trim();
      const helperName = String(body.helperName || "SOLACE Helper").trim();
      const now = new Date().toISOString();

      if (action === "accept") {
        const updated = {
          ...reqItem,
          status: "In Progress",
          helperId: helperId || reqItem.helperId || null,
          helperName,
          updatedAt: now,
        };
        await doc.send(new PutCommand({ TableName: TABLES.requests, Item: updated }));
        return respond(200, {
          request: {
            ...updated,
            hasPhone: Boolean(updated.contactPhone),
          },
        });
      }

      if (action === "complete") {
        const updated = {
          ...reqItem,
          status: "Fulfilled",
          helperId: helperId || reqItem.helperId || null,
          helperName: helperName || reqItem.helperName || "SOLACE Helper",
          completedAt: now,
          updatedAt: now,
        };
        await doc.send(new PutCommand({ TableName: TABLES.requests, Item: updated }));

        await doc.send(
          new PutCommand({
            TableName: TABLES.impact,
            Item: {
              id: createId("imp"),
              eventType: "request_fulfilled",
              linkedId: requestId,
              label: `Friendly check-in call completed by ${updated.helperName}`,
              verified: true,
              createdAt: now,
            },
          })
        );

        return respond(200, {
          request: stripPrivateFields(updated),
        });
      }

      return respond(400, { error: "action must be accept or complete" });
    }

    // Volunteer Tasks
    if (method === "GET" && path === "/api/tasks") {
      const [tasks, donations, requests] = await Promise.all([
        scanAll(TABLES.tasks),
        scanAll(TABLES.donations),
        scanAll(TABLES.requests),
      ]);

      const enriched = tasks.map((task) => {
        const donation = donations.find((d) => d.id === task.donationId);
        const request = requests.find((r) => r.id === task.requestId);
        return {
          ...task,
          itemCategory:
            donation?.category || request?.itemCategory || "Winter Support",
          greetingMessage: donation?.greetingMessage || "",
          supportCategory: request?.supportCategory || "Person / Household",
          urgency: request?.urgency || "Standard",
          quantity: request?.quantity || donation?.quantity || 1,
          donorName: donation?.donorName || "",
          donorPhone: donation?.donorPhone || "",
          pickupArea: donation?.generalArea || task.generalArea || "",
          deliveryArea: request?.generalArea || task.generalArea || "",
          pickupAddress: donation?.pickupAddress || "",
          deliveryAddress: request?.deliveryAddress || "",
          recipientPhone: request?.contactPhone || "",
          donationDescription: donation?.description || "",
          requestDescription: request?.description || "",
        };
      });

      return respond(200, { tasks: enriched });
    }

    const taskMatch = path.match(/^\/api\/tasks\/([^/]+)$/);
    if (method === "PATCH" && taskMatch) {
      const taskId = taskMatch[1];
      const taskRes = await doc.send(
        new GetCommand({ TableName: TABLES.tasks, Key: { id: taskId } })
      );
      const task = taskRes.Item;
      if (!task) return respond(404, { error: "Task not found" });

      const { status, volunteerId, volunteerName, coordinatorConfirmed } = body;
      const now = new Date().toISOString();

      if (status) {
        if (!ALLOWED_TASK_STATUSES.includes(status)) {
          return respond(400, { error: "Invalid task status" });
        }
        task.status = status;
      }
      if (volunteerId !== undefined) task.volunteerId = volunteerId;
      if (volunteerName !== undefined) task.volunteerName = volunteerName;

      if (task.status === "In Progress") {
        if (task.donationId) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.donations,
              Key: { id: task.donationId },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "In Delivery" },
            })
          );
        }
        if (task.requestId) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.requests,
              Key: { id: task.requestId },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "In Progress" },
            })
          );
        }
      }

      if (coordinatorConfirmed === true && !task.coordinatorConfirmed) {
        task.coordinatorConfirmed = true;
        task.status = "Delivered";

        const donRes = task.donationId
          ? await doc.send(
              new GetCommand({
                TableName: TABLES.donations,
                Key: { id: task.donationId },
              })
            )
          : { Item: null };

        if (task.donationId) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.donations,
              Key: { id: task.donationId },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "Delivered" },
            })
          );
        }
        if (task.requestId) {
          await doc.send(
            new UpdateCommand({
              TableName: TABLES.requests,
              Key: { id: task.requestId },
              UpdateExpression: "SET #st = :s",
              ExpressionAttributeNames: { "#st": "status" },
              ExpressionAttributeValues: { ":s": "Fulfilled" },
            })
          );
        }

        const impactItems = [
          {
            id: createId("imp"),
            eventType: "gift_delivered",
            linkedId: task.donationId || task.id,
            label: `${donRes.Item?.category || "Winter gift"} delivered in ${task.generalArea}`,
            verified: true,
            createdAt: now,
          },
          {
            id: createId("imp"),
            eventType: "request_fulfilled",
            linkedId: task.requestId || task.id,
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
          },
        ];

        for (const item of impactItems) {
          await doc.send(new PutCommand({ TableName: TABLES.impact, Item: item }));
        }
      }

      task.updatedAt = now;
      await doc.send(new PutCommand({ TableName: TABLES.tasks, Item: task }));
      return respond(200, { task });
    }

    // Users (cross-device profiles with salted password auth)
    if (method === "GET" && path === "/api/users") {
      const users = await scanAll(TABLES.users);
      return respond(200, { users: users.map(sanitizeUser) });
    }

    if (method === "POST" && path === "/api/users") {
      const displayName = String(body.displayName || "").trim();
      const username = normalizeUsername(body.username);
      const password = String(body.password || "");

      if (!displayName) {
        return respond(400, { error: "Full name is required" });
      }
      if (!username || username.length < 3) {
        return respond(400, {
          error: "Username must be at least 3 characters",
        });
      }
      if (password.length < 4) {
        return respond(400, {
          error: "Password must be at least 4 characters",
        });
      }

      const existingUsers = await scanAll(TABLES.users);
      if (existingUsers.some((u) => normalizeUsername(u.username) === username)) {
        return respond(409, {
          error: "That username is already taken. Please choose another.",
        });
      }

      const { salt, hash } = hashPassword(password);
      const now = new Date().toISOString();
      const isElder = Boolean(body.isElder);
      const numericAge = Number(body.age);
      const user = {
        id:
          body.id && String(body.id).startsWith("usr_")
            ? String(body.id)
            : createId("usr"),
        username,
        passwordSalt: salt,
        passwordHash: hash,
        displayName,
        age: Number.isFinite(numericAge) && numericAge > 0 ? numericAge : null,
        isElder,
        generation: isElder ? "elder" : "young",
        role: isElder ? "elder" : body.role || "donor",
        roleLabel:
          body.roleLabel || (isElder ? "Elder / Alone" : "Give Warmth"),
        homePath: body.homePath || (isElder ? "/elder" : "/share"),
        generalArea: String(body.generalArea || "North Ward").trim(),
        language: String(body.language || "English").trim(),
        bio: String(body.bio || "").trim(),
        privacySettings: body.privacySettings || {
          allowPhoto: false,
          allowPublicStory: false,
          notificationsEnabled: true,
        },
        createdAt: body.createdAt || now,
        updatedAt: now,
      };
      await doc.send(new PutCommand({ TableName: TABLES.users, Item: user }));
      return respond(201, { user: sanitizeUser(user) });
    }

    if (method === "POST" && path === "/api/auth/login") {
      const username = normalizeUsername(body.username);
      const password = String(body.password || "");
      if (!username || !password) {
        return respond(400, {
          error: "Username and password are required",
        });
      }

      const existingUsers = await scanAll(TABLES.users);
      const found = existingUsers.find(
        (u) => normalizeUsername(u.username) === username
      );
      if (
        !found ||
        !verifyPassword(password, found.passwordSalt, found.passwordHash)
      ) {
        return respond(401, { error: "Invalid username or password" });
      }

      return respond(200, { user: sanitizeUser(found) });
    }

    const userMatch = path.match(/^\/api\/users\/([^/]+)$/);
    if (method === "PATCH" && userMatch) {
      const userId = userMatch[1];
      const existingRes = await doc.send(
        new GetCommand({ TableName: TABLES.users, Key: { id: userId } })
      );
      const existing = existingRes.Item;
      if (!existing) return respond(404, { error: "User not found" });

      const nextAge =
        body.age !== undefined
          ? body.age === null || body.age === ""
            ? null
            : Number(body.age)
          : existing.age;
      const isElder =
        typeof body.isElder === "boolean" ? body.isElder : existing.isElder;

      const updated = {
        ...existing,
        ...body,
        id: userId,
        username: existing.username,
        passwordHash: existing.passwordHash,
        passwordSalt: existing.passwordSalt,
        age: Number.isFinite(nextAge) && nextAge > 0 ? nextAge : null,
        isElder,
        generation: isElder ? "elder" : "young",
        privacySettings: body.privacySettings
          ? { ...(existing.privacySettings || {}), ...body.privacySettings }
          : existing.privacySettings,
        updatedAt: new Date().toISOString(),
      };
      await doc.send(new PutCommand({ TableName: TABLES.users, Item: updated }));
      return respond(200, { user: sanitizeUser(updated) });
    }

    // Connections & In-App Chat (cross-device)
    if (method === "GET" && path === "/api/connections") {
      const connections = await scanAll(TABLES.connections);
      return respond(200, { connections });
    }

    if (method === "POST" && path === "/api/connections") {
      const fromId = String(body.fromId || "").trim();
      const toId = String(body.toId || "").trim();
      if (!fromId || !toId || fromId === toId) {
        return respond(400, { error: "Valid fromId and toId are required" });
      }

      const existingAll = await scanAll(TABLES.connections);
      const duplicate = existingAll.find(
        (c) =>
          (c.fromId === fromId && c.toId === toId) ||
          (c.fromId === toId && c.toId === fromId)
      );
      if (duplicate) {
        return respond(200, { connection: duplicate });
      }

      const connection = {
        id:
          body.id && String(body.id).startsWith("conn_")
            ? String(body.id)
            : createId("conn"),
        fromId,
        toId,
        preferredTime: String(body.preferredTime || "").trim(),
        status: "pending",
        messages: [],
        createdAt: new Date().toISOString(),
      };
      await doc.send(
        new PutCommand({ TableName: TABLES.connections, Item: connection })
      );
      return respond(201, { connection });
    }

    const connMatch = path.match(/^\/api\/connections\/([^/]+)$/);
    if (method === "PATCH" && connMatch) {
      const connId = connMatch[1];
      const action = body.action;
      if (action === "decline" || action === "remove") {
        await doc.send(
          new DeleteCommand({
            TableName: TABLES.connections,
            Key: { id: connId },
          })
        );
        return respond(200, { ok: true, removed: true, id: connId });
      }

      if (action === "accept") {
        const res = await doc.send(
          new UpdateCommand({
            TableName: TABLES.connections,
            Key: { id: connId },
            UpdateExpression: "SET #st = :s",
            ExpressionAttributeNames: { "#st": "status" },
            ExpressionAttributeValues: { ":s": "accepted" },
            ReturnValues: "ALL_NEW",
          })
        );
        return respond(200, { connection: res.Attributes });
      }

      return respond(400, { error: "action must be accept or remove" });
    }

    const msgMatch = path.match(/^\/api\/connections\/([^/]+)\/messages$/);
    if (method === "POST" && msgMatch) {
      const connId = msgMatch[1];
      const text = String(body.text || "").trim();
      const senderId = String(body.senderId || "").trim();
      if (!text || !senderId) {
        return respond(400, { error: "senderId and text are required" });
      }

      const existingRes = await doc.send(
        new GetCommand({ TableName: TABLES.connections, Key: { id: connId } })
      );
      const conn = existingRes.Item;
      if (!conn) return respond(404, { error: "Connection not found" });

      const message = {
        id:
          body.id && String(body.id).startsWith("msg_")
            ? String(body.id)
            : createId("msg"),
        senderId,
        senderName: String(body.senderName || "").trim(),
        text,
        createdAt: new Date().toISOString(),
      };
      const messages = [
        ...(Array.isArray(conn.messages) ? conn.messages : []),
        message,
      ];
      const updated = { ...conn, messages };
      await doc.send(
        new PutCommand({ TableName: TABLES.connections, Item: updated })
      );
      return respond(201, { message, connection: updated });
    }

    return respond(404, { error: "Route not found", method, path });
  } catch (err) {
    console.error("Lambda error:", err);
    return respond(500, { error: err.message || "Internal server error" });
  }
};
