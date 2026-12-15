// A kitchen-table perfume in the shape of La Vie Est Belle's public
// notes: blackcurrant and pear over iris, jasmine and orange
// blossom, on a praline, vanilla, patchouli and tonka base. The
// blend is original and inspired-by, built around a sweet spine
// that carries most of the concentrate instead of whispering.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Ingredient = { name: string; grams: number; layer: string };

const ingredients: Ingredient[] = [
  { name: "praline accord", grams: 3.0, layer: "base" },
  { name: "vanilla absolute", grams: 2.0, layer: "base" },
  { name: "tonka absolute", grams: 1.2, layer: "base" },
  { name: "patchouli oil", grams: 0.8, layer: "base" },
  { name: "iris butter", grams: 0.9, layer: "heart" },
  { name: "jasmine absolute", grams: 0.7, layer: "heart" },
  { name: "orange blossom absolute", grams: 0.5, layer: "heart" },
  { name: "blackcurrant bud absolute", grams: 0.5, layer: "top" },
  { name: "pear accord", grams: 0.4, layer: "top" },
  { name: "perfumer's alcohol", grams: 40.0, layer: "carrier" },
];

const total = ingredients.reduce((sum, item) => sum + item.grams, 0);
const concentrate = ingredients
  .filter((item) => item.layer !== "carrier")
  .reduce((sum, item) => sum + item.grams, 0);
const spine = ingredients
  .filter((item) =>
    ["praline accord", "vanilla absolute", "tonka absolute"].includes(item.name),
  )
  .reduce((sum, item) => sum + item.grams, 0);

// Every amount must be weighable on a 0.1 g kitchen scale, the batch
// must add up to exactly 50.0 g, and the sweet spine must stay the
// majority of the concentrate. A diluted spine is how inspired-by
// recipes turn into scented alcohol with good intentions.
for (const item of ingredients) {
  if (Math.abs(item.grams * 10 - Math.round(item.grams * 10)) > 1e-9) {
    throw new Error(`${item.name} is not weighable to 0.1 g`);
  }
}
if (Math.abs(total - 50.0) > 1e-9) throw new Error(`batch is ${total} g, not 50.0`);
if (Math.abs(concentrate - 10.0) > 1e-9) {
  throw new Error(`concentrate is ${concentrate} g, not 10.0`);
}
if (spine / concentrate < 0.6) throw new Error("spine fell below 60% of concentrate");

const recipe =
  "Kitchen La Vie (50.0 g): praline accord 3.0 g, vanilla absolute 2.0 g, tonka absolute 1.2 g, patchouli oil 0.8 g, iris butter 0.9 g, jasmine absolute 0.7 g, orange blossom absolute 0.5 g, blackcurrant bud absolute 0.5 g, pear accord 0.4 g, perfumer's alcohol 40.0 g. Concentrate 10.0 g; praline-vanilla-tonka spine 6.2 g.\n" +
  "1) Weigh base notes in a jar; stir 1 minute. 2) Add iris, jasmine, orange blossom, then blackcurrant and pear; stir 2 minutes. 3) Add alcohol in three pours, swirling. 4) Seal dark 14 days, shake 10 seconds daily; rest 48 hours, filter through coffee paper into a spray bottle. Too sweet: next batch cut praline 0.5 g, add iris 0.3 g. Cloudy: rest 3 days, refilter; never add water.\n" +
  "Patch test: one drop inside elbow, wait 24 hours; do not wear if red or itchy.";

const GATE = 800;
if (recipe.length < 1 || recipe.length > GATE) {
  throw new Error(`recipe is ${recipe.length} chars, gate is ${GATE}`);
}
// All nine public notes must be named, and the patch test closes it.
for (const note of ["blackcurrant", "pear", "iris", "jasmine", "orange blossom", "praline", "vanilla", "patchouli", "tonka"]) {
  if (!recipe.toLowerCase().includes(note)) throw new Error(`missing note: ${note}`);
}
if (!recipe.endsWith("do not wear if red or itchy.")) {
  throw new Error("patch-test note must close the recipe");
}

// Layer audit, added after reviewing the first draft against the
// public note pyramid: the base must outweigh heart and top
// together, the heart must outweigh the top, and no single note
// outside the spine may rival a spine ingredient. That ordering is
// what makes the dry-down read as praline and vanilla rather than
// as a floral that happened to meet some sugar on the way out.
const layerTotal = (layer: string) =>
  ingredients
    .filter((item) => item.layer === layer)
    .reduce((sum, item) => sum + item.grams, 0);
const base = layerTotal("base");
const heart = layerTotal("heart");
const top = layerTotal("top");
if (!(base > heart + top)) throw new Error(`base ${base} must outweigh heart+top`);
if (!(heart > top)) throw new Error(`heart ${heart} must outweigh top ${top}`);
if (Math.abs(base + heart + top - concentrate) > 1e-9) {
  throw new Error("layers do not sum to the concentrate");
}
for (const item of ingredients) {
  if (item.layer !== "carrier" && item.grams > 3.0) {
    throw new Error(`${item.name} outweighs the praline anchor`);
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", recipe + "\n", "utf8");
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== recipe + "\n") throw new Error("read-back mismatch");
console.log(recipe);
