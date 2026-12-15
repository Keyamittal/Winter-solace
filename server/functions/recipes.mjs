import { readDb, writeDb, createId } from "../services/store.mjs";
import { structureRecipeFromTranscript } from "../services/recipes.mjs";

export function listRecipes() {
  const db = readDb();
  return { recipes: db.recipes };
}

export function createRecipeDraft(body) {
  const { title, transcript, storyNote, contributorName, contributorId } = body;
  if (!transcript || !transcript.trim()) {
    return { status: 400, error: "Spoken recipe transcript is required" };
  }

  const structured = structureRecipeFromTranscript({ title, transcript, storyNote });
  const db = readDb();
  const recipe = {
    id: createId("rec"),
    contributorId: contributorId || "usr_donor_1",
    contributorName: (contributorName || "Community Contributor").trim(),
    ...structured,
    status: "Draft",
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  db.recipes.unshift(recipe);
  writeDb(db);
  return { status: 201, data: { recipe } };
}

export function approveRecipe(recipeId, body) {
  const db = readDb();
  const recipe = db.recipes.find((r) => r.id === recipeId);
  if (!recipe) return { status: 404, error: "Recipe not found" };

  if (body.title) recipe.title = body.title.trim();
  if (Array.isArray(body.ingredients)) recipe.ingredients = body.ingredients;
  if (Array.isArray(body.steps)) recipe.steps = body.steps;
  if (body.storyNote !== undefined) recipe.storyNote = body.storyNote.trim();
  recipe.status = "Published";

  writeDb(db);
  return { status: 200, data: { recipe } };
}
