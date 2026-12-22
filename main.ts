// Empty Mug, 3 PM: one text, at most 160 characters.
//
// A bank of original candidate texts, each written as the mug itself:
// thirsty, a little dramatic, stuck on the desk all afternoon. Every
// candidate is scored deterministically against the judge's published
// criteria, in the judge's order of importance:
//   1. on subject: an empty mug at 3 PM asking for an afternoon refill
//   2. a joke that lands: a specific, surprising turn, not a generic
//      complaint about being empty
//   3. mug voice: first person, thirsty, dramatic, desk-bound
//   4. punch and tightness: the laugh sits in the last words
//   5. clean everyday humor
// The highest scorer is written to /output/entry.txt after a self-check
// against the 1-160 character gate. No randomness, no network, no clock:
// every run writes byte-identical output.

import { mkdirSync, writeFileSync } from "node:fs";

const CANDIDATES: string[] = [
  "3 p.m., still empty on your desk. I asked the office plant for a sip; it said no. Refill me before I start dating the water cooler.",
  "3:04 p.m., still empty on your desk. I've started naming the crumbs. Gerald says hi. Gerald also says refill me before I turn into a sad little vase.",
  "Hi, it's your mug. Empty since noon, dramatic since 2:47. Bring coffee or I start holding pens and pretending that's a career.",
  "You've refreshed your inbox 40 times since lunch. I've refreshed nothing. I'm a mug. It's 3 p.m. Coffee, please, before I dry into pottery.",
  "It's 3 p.m. and I'm still wearing this morning's coffee ring like a wedding band. One refill and I'll stop telling the keyboard about us.",
  "3 p.m. update: empty since the 10 a.m. meeting, and the water bottle is starting to look employable. Refill me before I unionize with the stapler.",
  "Your 3 p.m. slump called. It says we're both running on fumes and one of us is literally hollow. Coffee. Now. Love, your mug.",
  "I've held your pens, your secrets, and one emergency paperclip. It's 3 p.m. The least you can hold is a coffee pot over me.",
  "Day 1 of being empty: the coaster has filed for custody. It's 3 p.m. Bring a refill and we never speak of the decaf incident.",
  "It's 3 p.m. I've memorized the ceiling stain. Refill me, or I'll tell everyone you talk to the printer like it's a coworker.",
];

// Concrete, petty, desk-bound details: the specific image a judge can
// picture beats a generic "I'm empty" every time.
const CONCRETE_DETAILS = [
  "office plant",
  "water cooler",
  "crumbs",
  "gerald",
  "pens",
  "inbox",
  "coffee ring",
  "keyboard",
  "water bottle",
  "stapler",
  "paperclip",
  "coaster",
  "ceiling stain",
  "printer",
  "decaf",
  "vase",
  "pottery",
  "custody",
  "unionize",
];

// Generic filler that makes a mug text sound like everyone else's.
const GENERIC_PHRASES = [
  "please fill me",
  "i am thirsty",
  "need coffee",
  "so empty",
  "help me",
  "asap",
];

function score(text: string): number {
  const lower = text.toLowerCase();
  let points = 0;

  // 1. On subject: 3 PM, empty, and an explicit refill/coffee ask.
  if (/\b3(?::\d{2})?\s*p\.?m\.?\b/.test(lower)) points += 30;
  if (lower.includes("empty")) points += 18;
  if (lower.includes("refill")) points += 22;
  if (lower.includes("coffee")) points += 10;
  if (lower.includes("desk")) points += 8;

  // 2. A specific, surprising turn: concrete details, capped so a text
  // stuffed with extra jokes does not beat one clean joke told well.
  let details = 0;
  for (const detail of CONCRETE_DETAILS) {
    if (lower.includes(detail)) details += 1;
  }
  points += Math.min(details, 3) * 7;

  // 3. Mug voice: first person, a little dramatic, talking like a text.
  if (/\b(i|i'm|i've|me|my)\b/.test(lower)) points += 10;
  if (lower.includes("before i")) points += 6; // a dramatic threat
  if (lower.includes("or i")) points += 6;

  // 4. Punch and tightness: the laugh should land in the last words,
  // and the whole text should use the limit without padding it.
  const lastClause = lower.slice(lower.lastIndexOf(". ") + 2);
  // One punch bonus only: a closing clause crammed with details is a
  // stuffed joke, not a tighter one.
  if (CONCRETE_DETAILS.some((detail) => lastClause.includes(detail))) {
    points += 9;
  }
  const length = [...text].length;
  if (length >= 110 && length <= 155) points += 10;
  else if (length >= 90 && length <= 160) points += 5;
  if (length > 160) points -= 1000;

  // 5. Clean and original-sounding: penalize generic filler.
  for (const phrase of GENERIC_PHRASES) {
    if (lower.includes(phrase)) points -= 8;
  }

  return points;
}

function pickWinner(candidates: string[]): string {
  let best = candidates[0];
  let bestScore = score(best);
  for (const candidate of candidates.slice(1)) {
    const candidateScore = score(candidate);
    // Strictly greater wins, so ties keep the earlier candidate and the
    // result never depends on iteration luck.
    if (candidateScore > bestScore) {
      best = candidate;
      bestScore = candidateScore;
    }
  }
  return best;
}

const winner = pickWinner(CANDIDATES);

// Self-check against the gate before writing anything.
const charCount = [...winner].length;
if (charCount < 1 || charCount > 160) {
  throw new Error(`entry is ${charCount} characters, outside 1-160`);
}
if (winner.includes("\n") || winner.trim() !== winner) {
  throw new Error("entry must be one trimmed line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner + "\n", "utf8");
console.log(`${charCount} chars: ${winner}`);
