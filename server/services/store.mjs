import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const DB_PATH = path.join(DATA_DIR, "db.json");

export function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(4).toString("hex")}`;
}

function createInitialData() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: "usr_donor_1",
        displayName: "Ananya Sharma",
        role: "donor",
        language: "English, Hindi",
        interests: ["Traditional Recipes", "Community Warmth"],
        availability: "Weekends",
        privacySettings: { allowPublicStory: false, allowPhoto: false, notificationsEnabled: true },
        isDemo: true,
        createdAt: now,
      },
      {
        id: "usr_req_1",
        displayName: "Meera Nair",
        role: "requester",
        language: "English, Malayalam",
        interests: ["Stories & Memories"],
        availability: "Mornings",
        privacySettings: { allowPublicStory: false, allowPhoto: false, notificationsEnabled: true },
        isDemo: true,
        createdAt: now,
      },
      {
        id: "usr_vol_1",
        displayName: "Rohan Verma",
        role: "volunteer",
        language: "English, Hindi",
        interests: ["Community Warmth", "Music & Culture"],
        availability: "Evenings & Weekends",
        privacySettings: { allowPublicStory: true, allowPhoto: false, notificationsEnabled: true },
        isDemo: true,
        createdAt: now,
      },
      {
        id: "usr_coord_1",
        displayName: "Dr. Kavita Rao",
        role: "coordinator",
        language: "English, Kannada",
        interests: ["Stories & Memories", "Traditional Recipes"],
        availability: "Daily",
        privacySettings: { allowPublicStory: false, allowPhoto: false, notificationsEnabled: true },
        isDemo: true,
        createdAt: now,
      },
    ],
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
        status: "Available",
        isDemo: true,
        createdAt: now,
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
        createdAt: now,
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
        createdAt: now,
      },
    ],
    requests: [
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
        status: "Open",
        isDemo: true,
        createdAt: now,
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
        createdAt: now,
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
        createdAt: now,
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
        reviewStatus: "Suggested",
        createdAt: now,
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
        createdAt: now,
      },
    ],
    volunteerTasks: [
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
        createdAt: now,
        updatedAt: now,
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
        createdAt: now,
        updatedAt: now,
      },
    ],
    connectionProfiles: [
      {
        id: "prof_demo_1",
        userId: "usr_elder_1",
        displayName: "Dadi Kamla",
        generation: "Older Adult",
        language: "English, Hindi",
        interests: ["Traditional Recipes", "Stories & Memories", "Gardening"],
        availability: "Weekday Afternoons",
        storySnippet: "Loves sharing winter ginger-jaggery recipes and childhood stories from Shimla.",
        optedIn: true,
        checkInOptIn: true,
        isDemo: true,
      },
      {
        id: "prof_demo_2",
        userId: "usr_student_1",
        displayName: "Aarav Mehta",
        generation: "Student / Young Adult",
        language: "English, Hindi",
        interests: ["Traditional Recipes", "Music & Culture", "Stories & Memories"],
        availability: "Weekday Afternoons & Weekends",
        storySnippet: "Engineering student living away from home who misses home-cooked winter meals.",
        optedIn: true,
        checkInOptIn: false,
        isDemo: true,
      },
      {
        id: "prof_demo_3",
        userId: "usr_elder_2",
        displayName: "Mr. Thomas Mathew",
        generation: "Older Adult",
        language: "English, Malayalam",
        interests: ["Music & Culture", "Books & Poetry", "Everyday Conversations"],
        availability: "Mornings",
        storySnippet: "Retired librarian who enjoys classical music, poetry, and warm morning chats.",
        optedIn: true,
        checkInOptIn: true,
        isDemo: true,
      },
    ],
    connections: [
      {
        id: "con_demo_1",
        participantAId: "prof_demo_1",
        participantBId: "prof_demo_2",
        sharedInterests: ["Traditional Recipes", "Stories & Memories"],
        reason: "Shared interests (Traditional Recipes, Stories & Memories) • Common language (English, Hindi) • Overlapping availability",
        consentA: true,
        consentB: false,
        status: "Suggested",
        messages: [
          {
            id: "msg_1",
            senderName: "SOLACE Safe Intro",
            text: "Both participants will be connected once Aarav accepts this introduction.",
            createdAt: now,
          },
        ],
        createdAt: now,
      },
    ],
    recipes: [
      {
        id: "rec_demo_1",
        contributorId: "prof_demo_1",
        contributorName: "Dadi Kamla",
        title: "Winter Ginger & Jaggery Kadha",
        transcript: "Boil two cups of water with crushed fresh ginger, four tulsi leaves, half a teaspoon of crushed black pepper, and two spoons of organic jaggery. Simmer for ten minutes and serve warm.",
        ingredients: [
          "2 cups water",
          "1 inch fresh ginger, crushed",
          "4 tulsi (holy basil) leaves",
          "1/2 tsp crushed black pepper",
          "2 tbsp organic jaggery",
        ],
        steps: [
          "Bring 2 cups of water to a gentle boil in a small saucepan.",
          "Add crushed fresh ginger, tulsi leaves, and crushed black pepper.",
          "Stir in organic jaggery and simmer on low heat for 10 minutes.",
          "Strain into warm mugs and share together.",
        ],
        storyNote: "A family winter staple passed down to keep throats warm on chilly evenings.",
        status: "Published",
        isDemo: true,
        createdAt: now,
      },
    ],
    impactEvents: [
      {
        id: "imp_demo_1",
        eventType: "gift_delivered",
        linkedId: "don_demo_3",
        label: "Insulated bedding mats delivered to East Park",
        verified: true,
        createdAt: now,
      },
      {
        id: "imp_demo_2",
        eventType: "request_fulfilled",
        linkedId: "req_demo_3",
        label: "East Park animal-care bedding request fulfilled",
        verified: true,
        createdAt: now,
      },
      {
        id: "imp_demo_3",
        eventType: "volunteer_task_completed",
        linkedId: "tsk_seed_0",
        label: "Winter blankets delivered in South Ward",
        verified: true,
        createdAt: now,
      },
      {
        id: "imp_demo_4",
        eventType: "connection_formed",
        linkedId: "con_seed_0",
        label: "Intergenerational recipe exchange started",
        verified: true,
        createdAt: now,
      },
    ],
  };
}

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
  }
}

export function readDb() {
  ensureStore();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw);
}

export function writeDb(db) {
  ensureStore();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
  return db;
}
