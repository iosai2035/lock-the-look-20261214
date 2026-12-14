// Lock the Character, Lock the Look — make.fun entry
// Strategy: draft three complete, dense formulas (each <=1000 chars, each
// anchored on a different original character), validate the hard gate and
// brief coverage, score them in the judge's criterion order
// (consistency > sound/lip-sync > visual polish > reusability/clarity),
// then deterministically emit the winner. Consistency is treated as
// discipline, not luck: a frozen reference sheet, a verbatim identity
// block, adapter conditioning on every generation, keyframe-first shots,
// one permanent voice rendered before animation, and a checkable QC pass.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

interface Candidate { name: string; text: string; }

const CANDIDATES: Candidate[] = [
  {
    name: "Milo the robot barista",
    text: `Milo, one-eyed robot barista
1 SHEET: 9 refs—front (even light), 3/4, profile, full-body, grin/shock/sleepy, warm/cold light; freeze 1 canonical.
2 IDENTITY (verbatim): 'Milo, cream robot, one teal eye, bent antenna, rust bowtie, mint apron, stubby arms, 3-head build, cel shade.'
3 SHOT: identity+action+place/time+camera+light+style. NEGATIVE: extra limbs, face/outfit change, text.
4 CONTINUITY: shot list first; keyframe→approve→image-to-video; >4s mid keyframe; ≥2 takes; last frame=next first. Log seed/prompt; adapter/FaceID always, LoRA 15–30 imgs/series.
5 VOICE: 1 TTS voice ID (stability .74, similarity .88)+reference line. Voice first, 155wpm, no stretch; 100ms head, 3–8s phrases; lip-sync dry voice, joins on plosives. Stems split; −14 LUFS.
6 QC: deflicker→color-match→24fps interp.→upscale last; export 1080p24 H.264 high bitrate; phone check.
FIX: drift→sheet+adapter up, shorten; outfit→restate+negative; lips→redo <8s phrase; flicker→deflicker; voice→match reference.`,
  },
  {
    name: "Pip the fox-eared courier",
    text: `Pip, fox-eared courier girl
1 SHEET: 7 refs—front, 3/4, profile, full-body, laugh/angry/tired, dusk/noon light; freeze 1 canonical.
2 IDENTITY (verbatim): 'Pip, 12yo, copper bob, tall fox ears, freckles, green scarf, mustard satchel, teal coat, red boots, watercolor anime.'
3 SHOT: identity+action+place/time+camera+light+style. NEGATIVE: ear/hair change, extra fingers, new costume, text.
4 CONTINUITY: shot list first; keyframe→approve→animate; >4s mid keyframe; ≥2 takes; last frame=next first. Log seed/prompt; adapter always, LoRA 15–30 imgs/series.
5 VOICE: 1 TTS voice (stability .72, similarity .90)+reference line. Voice first, 160wpm, no stretch; 3–8s phrases, 100ms head; lip-sync dry voice, music after. Ambience/music/SFX stems; −14 LUFS.
6 QC: deflicker→color-match→24fps interp.→upscale last; export 1080p24 H.264 high bitrate; phone check.
FIX: drift→adapter up, shorten; wardrobe→repeat identity+negative; lips→re-sync phrase; flicker→deflicker; voice→match reference.`,
  },
  {
    name: "Wren the lighthouse kid",
    text: `Wren, lighthouse keeper kid
1 SHEET: 8 refs—front, 3/4, side, full-body, joy/fear/calm, lamp/daylight; freeze 1 canonical.
2 IDENTITY (verbatim): 'Wren, 10yo, dark curls, gap tooth, yellow oilskin coat, striped scarf, brass lantern, navy trousers, storybook gouache.'
3 SHOT: identity+action+place/time+camera+light+style. NEGATIVE: coat change, extra limbs, face morph, captions.
4 CONTINUITY: shot list first; keyframe→approve→image-to-video; >4s mid keyframe; ≥2 takes; last frame=next first, match-cut on lantern glow. Log seed/settings; adapter always, LoRA 20 imgs/episodes.
5 VOICE: 1 TTS voice (stability .76, similarity .87)+reference line. Voice first, 150wpm, no stretch; 100ms head, 3–8s phrases; lip-sync dry dialogue. Sea/music/SFX stems; −14 LUFS.
6 QC: deflicker→color-match→24fps interp.→upscale last; export 1080p24 H.264 or 9:16; phone check.
FIX: drift→re-attach sheet; outfit→negative prompt; lips→shorter phrases; flicker→lower motion; voice→redo vs reference.`,
  },
];

// Brief coverage the gate demands, checked case-insensitively.
const REQUIRED = ["sheet", "seed", "negative", "voice", "lip-sync", "export", "fix"];

// Weighted keyword evidence per judge criterion, in judge order.
const CRITERIA: { key: string; weight: number; signals: string[] }[] = [
  { key: "consistency", weight: 0.4, signals: ["sheet", "identity", "verbatim", "canonical", "adapter", "lora", "seed", "keyframe", "continuity", "negative"] },
  { key: "sound", weight: 0.25, signals: ["voice", "lip-sync", "tts", "stability", "similarity", "wpm", "stems", "lufs", "reference line"] },
  { key: "polish", weight: 0.2, signals: ["deflicker", "upscale", "24fps", "1080p", "color", "export", "phone"] },
  { key: "clarity", weight: 0.15, signals: ["1 ", "2 ", "3 ", "4 ", "5 ", "6 ", "fix:", "shot list"] },
];

function validate(c: Candidate): void {
  const n = [...c.text].length;
  if (n < 1 || n > 1000) throw new Error(`${c.name}: ${n} chars, outside 1-1000 gate`);
  if (!c.text.trim()) throw new Error(`${c.name}: whitespace only`);
  const low = c.text.toLowerCase();
  for (const term of REQUIRED)
    if (!low.includes(term)) throw new Error(`${c.name}: missing coverage "${term}"`);
}

function score(c: Candidate): { total: number; parts: Record<string, number> } {
  const low = c.text.toLowerCase();
  const parts: Record<string, number> = {};
  let total = 0;
  for (const crit of CRITERIA) {
    // Coverage (is the signal present?) plus depth (is it reinforced?),
    // so a formula that merely name-checks a term scores below one that
    // returns to it with a rule. Each signal counts at most twice.
    let covered = 0, evidence = 0;
    for (const s of crit.signals) {
      const n = Math.min(2, low.split(s).length - 1);
      if (n > 0) covered++;
      evidence += n;
    }
    const raw = 7 * (covered / crit.signals.length)
      + 3 * Math.min(1, evidence / (crit.signals.length * 1.5));
    parts[crit.key] = Math.round(raw * 10) / 10; // 0-10
    total += parts[crit.key] * crit.weight;
  }
  // Density bonus: concrete numbers/defaults beat general advice.
  const numbers = (c.text.match(/\d/g) ?? []).length;
  total += Math.min(0.5, numbers / 200);
  return { total: Math.round(total * 100) / 100, parts };
}

const ranked = CANDIDATES.map((c) => {
  validate(c);
  return { ...c, chars: [...c.text].length, ...score(c) };
}).sort((a, b) => b.total - a.total || a.chars - b.chars);

const winner = ranked[0];
let outPath = "/output/entry.txt";
try {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, winner.text, "utf8");
} catch {
  outPath = "./entry.txt";
  writeFileSync(outPath, winner.text, "utf8");
}

console.log(`Winner: ${winner.name} (${winner.chars} chars, score ${winner.total}) -> ${outPath}`);
console.log("Parts:", JSON.stringify(winner.parts));
for (const r of ranked.slice(1))
  console.log(`Runner-up: ${r.name} (${r.chars} chars, score ${r.total})`);
console.log("---\n" + winner.text);
