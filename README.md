# Quxi

A Claude skill for building web interfaces that are effortless to use, move like native apps, and don't look (or read) like AI made them.

Quxi makes Claude work like a product designer who also writes the code. It decides what matters before drawing anything, designs every state rather than only the happy path, writes plain and specific copy, chooses type on purpose, and adds motion last, with real spring physics. It then checks the result: screenshots, an automated audit, a smoothness probe and impatient-user interaction tests.

## What it covers

| Area | What Quxi does |
| --- | --- |
| **Hierarchy** | One job and one primary action per screen. Applies Fitts, Hick, Von Restorff and Jakob's law as concrete layout decisions. No dead controls; smart defaults instead of empty starts. |
| **States** | Empty, loading (picked by expected wait), error, success and the "oops" paths: duplicates, double submits, back mid-flow, undo. |
| **Mood** | Picks two or three mood words, then derives color, radius, type, spring feel and voice from them. |
| **Copy** | Flags AI tells in English and Thai, such as "elevate" or "ยกระดับ", "not just X but Y" and rule-of-three padding. Microcopy patterns and say-it-out-loud tests. |
| **Typography** | Treats "unchosen" default fonts as a tell (Inter, Geist, Instrument Serif…). Gives a process for choosing type, and covers Thai typography: looped vs loopless faces, line height, mixing scripts. |
| **Motion** | A frequency gate decides whether to animate at all. Spring easings come from CSS `linear()`, and View Transitions are used instead of re-renders. Gesture physics: 1:1 tracking, velocity hand-off, projection, rubber banding. |
| **Navigation** | Ten modern navigation patterns adapted for the web, and when each one is wrong. |
| **Psychology** | First impressions, aesthetic-usability, perceived waiting, goal gradient, peak-end and cognitive load, each turned into a design decision. |

## Install

Claude Code (all projects):

```bash
git clone https://github.com/Chanachol9923/Quxi.git ~/.claude/skills/quxi
```

For claude.ai, zip this folder and upload it as a custom skill.

## Use

Ask for any web UI and the skill loads on its own. To be sure it loads, start the request with `/quxi`:

```
/quxi Build a small dashboard for an online shop owner who checks it every morning:
yesterday's sales and which orders must ship today. Mood: calm, clear, quick to read. Test it too.
```

The request works best when it says who will use the page, what they are trying to do, the mood, and "test it too" if you want the full verification pass.

## Files

```
SKILL.md                  workflow and core rules (loaded when the skill triggers)
references/
  motion.md               motion gate, spring tokens, why motion stutters, gesture physics, interaction catalog
  copy.md                 writing that doesn't sound AI-made (English + Thai)
  typography.md           choosing fonts, text-styling tells, Thai typography
  mood-tone.md            mood → color, shape, type, motion, voice
  psychology.md           research behind first impressions, waiting, motivation, peak-end
  ux-laws.md              UX laws and heuristics as design decisions
  navigation.md           navigation patterns for the web
  anti-slop.md            tells of AI-generated UI and what to do instead
  gaze-review.md          how to judge a screenshot for attention and findability
scripts/
  check.mjs               screenshots at 1440×900 and 390×844 and runs the audit (Node 22+, Chrome/Edge, no installs)
  quxi_audit.js           in-page audit: hit targets, overflow, contrast, motion, a11y, AI copy and font tells
  motion_probe.js         in-page smoothness probe (replaced nodes, replays, layout animation, dropped frames)
  probe.mjs               headless CLI: run interaction steps, probe smoothness, report state, take screenshots
  spring.py               generate a CSS linear() spring from duration and bounce
  gaze_review.py          optional: gaze prediction via VLM Run (needs VLMRUN_API_KEY; only when asked)
```

Claude reads the reference files only when a task needs them. Scripts run without being loaded into context, so a typical use costs about 5–20k tokens of skill content.

## Verify a page yourself

```bash
node scripts/check.mjs path/to/page.html out/ --name page
node scripts/check.mjs path/to/page.html out/ --name page --reduced-motion
node scripts/probe.mjs path/to/page.html out/ --steps "click:#start ; click:.row button"
```

Each audit finding is a question to answer, not a verdict. Fix every `error` and judge each `warn`.

## Sources

Research the rules draw on:

- Nielsen Norman Group on response times, scanning and heuristics
- WCAG 2.2
- Apple WWDC18 "Designing Fluid Interfaces" and WWDC23 "Animate with springs"
- Material 3 motion
- Lindgaard et al. (50 ms first impressions)
- Tractinsky (aesthetic-usability)
- Maister (waiting)
- Kivetz (goal gradient)
- Kahneman (peak-end)
- Wikipedia's "Signs of AI writing"
- Kobak et al. 2024 (LLM excess vocabulary)
- GOV.UK and Mailchimp style guides
- Thai looped/loopless reading studies (Punsongserm et al.)

Some specifics are marked in the files as unverified or as practitioner opinion rather than measured research: the rubber-band constant, and which fonts count as overused.

## License

MIT. See [LICENSE](LICENSE).
