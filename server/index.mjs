import http from "node:http";
import { sendJson, sendError, readJsonBody } from "./utils/http.mjs";
import { listDonations, createDonation } from "./functions/donations.mjs";
import { listRequests, createRequest } from "./functions/requests.mjs";
import { listMatches, reviewMatch } from "./functions/matches.mjs";
import { listTasks, updateTask } from "./functions/tasks.mjs";
import { listGenerationsData, createProfile, updateConnection } from "./functions/connections.mjs";
import { listRecipes, createRecipeDraft, approveRecipe } from "./functions/recipes.mjs";
import { getImpactSummary } from "./functions/impact.mjs";

const PORT = Number(process.env.PORT) || 5001;

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    return res.end();
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const path = url.pathname;

  try {
    if (req.method === "GET" && path === "/api/health") {
      return sendJson(res, 200, { ok: true, service: "solace-api" });
    }

    if (req.method === "GET" && path === "/api/impact") {
      return sendJson(res, 200, getImpactSummary());
    }

    if (req.method === "GET" && path === "/api/donations") {
      return sendJson(res, 200, listDonations());
    }

    if (req.method === "POST" && path === "/api/donations") {
      const body = await readJsonBody(req);
      const result = createDonation(body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    if (req.method === "GET" && path === "/api/requests") {
      return sendJson(res, 200, listRequests());
    }

    if (req.method === "POST" && path === "/api/requests") {
      const body = await readJsonBody(req);
      const result = createRequest(body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    if (req.method === "GET" && path === "/api/matches") {
      return sendJson(res, 200, listMatches());
    }

    const matchReviewMatch = path.match(/^\/api\/matches\/([^/]+)\/review$/);
    if (req.method === "PATCH" && matchReviewMatch) {
      const body = await readJsonBody(req);
      const result = reviewMatch(matchReviewMatch[1], body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    if (req.method === "GET" && path === "/api/tasks") {
      return sendJson(res, 200, listTasks());
    }

    const taskMatch = path.match(/^\/api\/tasks\/([^/]+)$/);
    if (req.method === "PATCH" && taskMatch) {
      const body = await readJsonBody(req);
      const result = updateTask(taskMatch[1], body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    if (req.method === "GET" && path === "/api/generations") {
      return sendJson(res, 200, listGenerationsData());
    }

    if (req.method === "POST" && path === "/api/generations/profiles") {
      const body = await readJsonBody(req);
      const result = createProfile(body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    const connMatch = path.match(/^\/api\/generations\/connections\/([^/]+)$/);
    if (req.method === "PATCH" && connMatch) {
      const body = await readJsonBody(req);
      const result = updateConnection(connMatch[1], body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    if (req.method === "GET" && path === "/api/recipes") {
      return sendJson(res, 200, listRecipes());
    }

    if (req.method === "POST" && path === "/api/recipes/draft") {
      const body = await readJsonBody(req);
      const result = createRecipeDraft(body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    const recipeApproveMatch = path.match(/^\/api\/recipes\/([^/]+)\/approve$/);
    if (req.method === "PATCH" && recipeApproveMatch) {
      const body = await readJsonBody(req);
      const result = approveRecipe(recipeApproveMatch[1], body);
      return result.error
        ? sendError(res, result.status, result.error)
        : sendJson(res, result.status, result.data);
    }

    return sendError(res, 404, "Route not found");
  } catch (err) {
    return sendError(res, 500, err.message || "Internal server error");
  }
});

server.listen(PORT, () => {
  console.log(`SOLACE API server listening on http://localhost:${PORT}`);
});
