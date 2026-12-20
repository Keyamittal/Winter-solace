const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function normalizeDonation(d) {
  if (!d || typeof d !== "object") return d;
  return {
    ...d,
    id: d.id || d.donationId,
    category: d.category || d.itemCategory || "Community Gift",
    generalArea: d.generalArea || d.location || "Neighbourhood",
    quantity: Number(d.quantity ?? 0),
    status: d.status || "Available",
  };
}

function normalizeRequest(r) {
  if (!r || typeof r !== "object") return r;
  const { safeContactMethod: _omit, ...safe } = r;
  return {
    ...safe,
    id: safe.id || safe.requestId,
    itemCategory: safe.itemCategory || safe.category || "Winter Support",
    generalArea: safe.generalArea || safe.location || "Neighbourhood",
    quantity: Number(safe.quantity ?? 0),
    status: safe.status || "Open",
  };
}

function normalizeMatch(m) {
  if (!m || typeof m !== "object") return m;
  const id = m.id || m.matchId;
  const score = m.score ?? m.matchScore ?? null;
  const reviewStatus = m.reviewStatus || m.status || "Pending";
  const reasons = Array.isArray(m.reasons)
    ? m.reasons
    : m.reason
      ? [m.reason]
      : [];

  const donation = m.donation
    ? normalizeDonation(m.donation)
    : {
        id: m.donationId,
        category: m.donationCategory || "Gift",
        quantity: Number(m.donationQuantity ?? 0),
        generalArea: m.location || "Neighbourhood",
      };

  const requestObj = m.request
    ? normalizeRequest(m.request)
    : {
        id: m.requestId,
        itemCategory: m.requestCategory || "Community Need",
        supportCategory: m.supportCategory || "",
        quantity: Number(m.requestQuantity ?? 0),
        generalArea: m.location || "Neighbourhood",
      };

  return {
    ...m,
    id,
    score,
    reviewStatus,
    reasons,
    donation,
    request: requestObj,
  };
}

function normalizeTask(t) {
  if (!t || typeof t !== "object") return t;
  return {
    ...t,
    id: t.id || t.taskId,
    status: t.status || "Open",
    generalArea: t.generalArea || t.location || "Neighbourhood",
  };
}

function normalizeImpact(res) {
  if (!res || typeof res !== "object") {
    return { metrics: {}, ornaments: [] };
  }
  const metrics = res.metrics || {
    giftsDelivered: res.giftsDelivered ?? 0,
    requestsFulfilled: res.requestsFulfilled ?? 0,
    volunteerTasksCompleted: res.volunteerTasksCompleted ?? 0,
    connectionsFormed: res.connectionsFormed ?? 0,
    totalVerifiedActs: res.totalVerifiedActs ?? 0,
  };
  return {
    ...res,
    metrics,
    ornaments: Array.isArray(res.ornaments) ? res.ornaments : [],
  };
}

function isRealRecord(item) {
  if (!item || typeof item !== "object") return false;
  if (item.isDemo === true) return false;
  const id = String(item.id || "");
  if (id.includes("_demo_") || id.startsWith("imp_demo_")) return false;
  return true;
}

export const api = {
  getImpact: async () => {
    const res = normalizeImpact(await request("/impact"));
    const realOrnaments = (res.ornaments || []).filter(isRealRecord);
    return {
      ...res,
      ornaments: realOrnaments,
      metrics: {
        giftsDelivered: realOrnaments.filter((e) => e.eventType === "gift_delivered").length,
        requestsFulfilled: realOrnaments.filter((e) => e.eventType === "request_fulfilled").length,
        volunteerTasksCompleted: realOrnaments.filter(
          (e) => e.eventType === "volunteer_task_completed"
        ).length,
        connectionsFormed: res.metrics?.connectionsFormed ?? 0,
        totalVerifiedActs: realOrnaments.length,
      },
    };
  },
  getDonations: async () => {
    const res = await request("/donations");
    const list = Array.isArray(res?.donations)
      ? res.donations
      : Array.isArray(res)
        ? res
        : [];
    return { ...res, donations: list.map(normalizeDonation).filter(isRealRecord) };
  },
  createDonation: async (payload) => {
    const res = await request("/donations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res?.donation ? { ...res, donation: normalizeDonation(res.donation) } : res;
  },
  getRequests: async () => {
    const res = await request("/requests");
    const list = Array.isArray(res?.requests)
      ? res.requests
      : Array.isArray(res)
        ? res
        : [];
    return { ...res, requests: list.map(normalizeRequest).filter(isRealRecord) };
  },
  createRequest: async (payload) => {
    const res = await request("/requests", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res?.request ? { ...res, request: normalizeRequest(res.request) } : res;
  },
  checkInRequest: (id, payload) =>
    request(`/requests/${id}/checkin`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getMatches: async () => {
    const res = await request("/matches");
    const list = Array.isArray(res?.matches)
      ? res.matches
      : Array.isArray(res)
        ? res
        : [];
    return {
      ...res,
      matches: list
        .map(normalizeMatch)
        .filter(
          (m) =>
            isRealRecord(m) &&
            isRealRecord(m.donation) &&
            isRealRecord(m.request)
        ),
    };
  },
  reviewMatch: (id, reviewStatus) =>
    request(`/matches/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ reviewStatus }),
    }),
  getTasks: async () => {
    const res = await request("/tasks");
    const list = Array.isArray(res?.tasks)
      ? res.tasks
      : Array.isArray(res)
        ? res
        : [];
    return {
      ...res,
      tasks: list
        .map(normalizeTask)
        .filter((t) => isRealRecord(t) && t.volunteerName !== "Rohan Verma"),
    };
  },
  updateTask: (id, payload) =>
    request(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getGenerations: () => request("/generations"),
  createProfile: (payload) =>
    request("/generations/profiles", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateConnection: (id, payload) =>
    request(`/generations/connections/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getRecipes: () => request("/recipes"),
  createRecipeDraft: (payload) =>
    request("/recipes/draft", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  approveRecipe: (id, payload) =>
    request(`/recipes/${id}/approve`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getUsers: async () => {
    const res = await request("/users");
    return { ...res, users: Array.isArray(res?.users) ? res.users : [] };
  },
  createUser: (payload) =>
    request("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  loginUser: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateUser: (id, payload) =>
    request(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getConnections: async () => {
    const res = await request("/connections");
    return {
      ...res,
      connections: Array.isArray(res?.connections) ? res.connections : [],
    };
  },
  createConnection: (payload) =>
    request("/connections", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  respondConnection: (id, action) =>
    request(`/connections/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ action }),
    }),
  sendConnectionMessage: (id, payload) =>
    request(`/connections/${id}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
