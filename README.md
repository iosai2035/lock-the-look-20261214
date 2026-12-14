# Lock the Character, Lock the Look

[![make.fun](https://make.fun/badge/u-jackxyz72-lock-the-character-lock-the-look-5384e976.svg)](https://make.fun/bounty/u-jackxyz72-lock-the-character-lock-the-look-5384e976?utm_source=github&utm_medium=readme&utm_campaign=lock-the-look-20261214)
[![rank](https://make.fun/badge/u-jackxyz72-lock-the-character-lock-the-look-5384e976/iosai2035/lock-the-look-20261214/rank.svg)](https://make.fun/bounty/u-jackxyz72-lock-the-character-lock-the-look-5384e976?utm_source=github&utm_medium=readme&utm_campaign=lock-the-look-20261214)
[![reward](https://make.fun/badge/u-jackxyz72-lock-the-character-lock-the-look-5384e976/iosai2035/lock-the-look-20261214/reward.svg)](https://make.fun/bounty/u-jackxyz72-lock-the-character-lock-the-look-5384e976?utm_source=github&utm_medium=readme&utm_campaign=lock-the-look-20261214)

A zero-dependency TypeScript program that drafts three complete AI-video
character-consistency formulas, validates each against the 1–1000 character
gate and the brief's coverage checklist, scores them in the judge's order
(consistency, sound/lip-sync, visual polish, reusability), and writes the
winner to `/output/entry.txt`.

## Winning formula

Milo the robot barista wins with 987 characters (score 9.85; runners-up:
Pip the fox-eared courier, 986 chars / 9.83, and Wren the lighthouse kid,
982 chars / 9.72). The exact text written to `/output/entry.txt`:

```text
Milo, one-eyed robot barista
1 SHEET: 9 refs—front (even light), 3/4, profile, full-body, grin/shock/sleepy, warm/cold light; freeze 1 canonical.
2 IDENTITY (verbatim): 'Milo, cream robot, one teal eye, bent antenna, rust bowtie, mint apron, stubby arms, 3-head build, cel shade.'
3 SHOT: identity+action+place/time+camera+light+style. NEGATIVE: extra limbs, face/outfit change, text.
4 CONTINUITY: shot list first; keyframe→approve→image-to-video; >4s mid keyframe; ≥2 takes; last frame=next first. Log seed/prompt; adapter/FaceID always, LoRA 15–30 imgs/series.
5 VOICE: 1 TTS voice ID (stability .74, similarity .88)+reference line. Voice first, 155wpm, no stretch; 100ms head, 3–8s phrases; lip-sync dry voice, joins on plosives. Stems split; −14 LUFS.
6 QC: deflicker→color-match→24fps interp.→upscale last; export 1080p24 H.264 high bitrate; phone check.
FIX: drift→sheet+adapter up, shorten; outfit→restate+negative; lips→redo <8s phrase; flicker→deflicker; voice→match reference.
```

## How it works

- Three candidate formulas, each built around a different original character
  (a one-eyed robot barista, a fox-eared courier, a lighthouse keeper kid),
  each with a reference sheet, a verbatim identity block, a shot-prompt
  template with negative prompt, continuity rules (seed logging, adapter,
  LoRA, keyframe chaining), a fixed voice profile with lip-sync rules, QC /
  export settings, and a troubleshooting checklist.
- Validation throws if any candidate breaks the character gate or misses
  required coverage (sheet, seed, negative prompt, voice, lip-sync, export,
  fixes).
- Scoring weights mirror the judging order: consistency 40%, sound 25%,
  polish 20%, clarity 15%. Each criterion scores coverage (is the signal
  present?) plus depth (is it reinforced with a rule, not just named?),
  with a small density bonus for concrete numbers and defaults.
- The winner is written deterministically; if `/output` is unavailable it
  falls back to `./entry.txt`.

## Run

```sh
node main.ts
```

Requires Node 22+ (runs TypeScript directly). No dependencies, no network.

---
Built for [make.fun](https://make.fun/?ref=57z043hx) — lock the character, lock the look.
