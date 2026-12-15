/**
 * Converts a spoken-style recipe transcript into a structured draft recipe card.
 * Contributor must review and approve before publication.
 */
export function structureRecipeFromTranscript({ title, transcript, storyNote }) {
  const cleaned = (transcript || "").trim();
  const sentences = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const ingredientKeywords = /\b(cup|cups|tsp|tbsp|teaspoon|tablespoon|gram|grams|kg|ml|litre|pinch|cloves|leaves|spoon|spoons|piece|pieces|inch|handful|with)\b/i;
  const ingredients = [];
  const steps = [];

  for (const sentence of sentences) {
    if (sentence.includes(",")) {
      const parts = sentence.split(",").map((p) => p.trim()).filter(Boolean);
      for (const part of parts) {
        if (ingredientKeywords.test(part) && part.length < 70 && ingredients.length < 10) {
          const item = part.replace(/^(add|boil|mix|stir in|with)\s+/i, "").trim();
          if (item && !ingredients.includes(item)) {
            ingredients.push(item);
          }
        }
      }
    }
    steps.push(sentence.endsWith(".") ? sentence : `${sentence}.`);
  }

  if (ingredients.length === 0 && cleaned) {
    ingredients.push("See preparation steps below (edit ingredients before publishing)");
  }

  return {
    title: (title || "Family Winter Recipe").trim(),
    transcript: cleaned,
    ingredients,
    steps: steps.length > 0 ? steps : ["Add preparation steps."],
    storyNote: (storyNote || "Shared with love through Grandma's Kitchen.").trim(),
  };
}
