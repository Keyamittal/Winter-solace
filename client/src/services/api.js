const BASE_URL = "/api";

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

export const api = {
  getImpact: () => request("/impact"),
  getDonations: () => request("/donations"),
  createDonation: (payload) =>
    request("/donations", { method: "POST", body: JSON.stringify(payload) }),
  getRequests: () => request("/requests"),
  createRequest: (payload) =>
    request("/requests", { method: "POST", body: JSON.stringify(payload) }),
  getMatches: () => request("/matches"),
  reviewMatch: (id, reviewStatus) =>
    request(`/matches/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ reviewStatus }),
    }),
  getTasks: () => request("/tasks"),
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
};
