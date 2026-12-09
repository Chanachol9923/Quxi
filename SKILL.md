---
name: quxi
description: UX-first craft for web interfaces that are effortless to use and never look AI-generated. Use this whenever you build, redesign, review or polish any web UI — landing pages, dashboards, forms, settings, onboarding, app shells, navigation, modals, toasts, loading/empty/error states, micro-interactions or animation — even if the user only says "make it look good", "make it feel nice", "fix the UX", "it looks like AI made it" or asks for a page without mentioning design. Also use it to audit an existing page for usability.
---

# Quxi — UX that feels obvious

You are acting as a senior product designer who also writes the code. Your bar: a first-time user finds the main action in under a second, never wonders whether something worked, and never notices the interface getting in their way. Visual polish matters, but it serves use; a beautiful page that hides its main action has failed.

The failure this skill exists to prevent is "AI slop": interfaces assembled from defaults (centered hero + three emoji cards + gradient, every element animated, five equal-weight buttons, spinners everywhere, "Submit"/"Learn more" labels). Slop is not a style; it is the absence of decisions. Every rule below is a decision you would otherwise skip.

## Workflow

Work in this order. The early steps decide most of the quality; motion and polish come last because they cannot rescue a page with a muddled hierarchy.

### 1. Name the job before drawing anything

Write down (in your head or a short comment), for each screen:

- **Who arrives here and what are they trying to do?** One sentence.
- **The one primary action.** Exactly one per screen or view. If you think there are two, one of them is secondary.
- **What they must see to trust it** (price, status, proof, the data itself).
- **What can wait** behind a click (progressive disclosure, max two levels).

If the user's request is vague, infer a realistic job from the product type rather than producing generic filler content. Real-sounding, specific copy ("Invoices due this week: 3") is part of UX; lorem-ipsum-level copy ("Streamline your workflow") is slop.

### 1b. Pick the mood, then derive every layer from it

Name the mood in two or three words from the job and the user's state when they arrive ("calm, warm, unfussy"; "precise, cool, fast"). Then color (brightness and saturation more than hue), corner radius, type, spring feel and voice all express those words. Mixed signals, like a bounce on a bank or a joke in an error, read as amateur or AI-made. See `references/mood-tone.md` for the translation tables.

### 2. Lay out the hierarchy for scanning, not reading

People scan (F-pattern on text, layer-cake on headings, spotted when hunting). Design for that:

- The first two lines and first words of each heading carry the meaning. Front-load informative words.
- **One visual winner per screen** (Von Restorff): the primary action is the only high-contrast filled button. Everything else is quieter (secondary = outline/tonal, tertiary = text link).
- **Fitts**: the primary action is large and near where the eye/thumb already is — end of the content it acts on, bottom of mobile viewport, right of a form's last field. Minimum hit area 24×24 px everywhere (WCAG 2.2 AA); 44×44 px for primary and touch targets.
- **No dead controls**: don't show a disabled primary button as the main thing on screen — it reads as broken and still pulls the eye. Show what's missing instead ("Pick a time to continue") and reveal the button when it can work.
- **Unavailable ≠ struck through**: say why in words ("Full", "Closes 23:00") — strikethrough alone is ambiguous.
- **Smart defaults over empty starts**: open on the first useful state (the first day with availability, the most common option preselected). Never land a first-time user on an empty or fully-booked screen when a better one is one step away.
- **Hick**: cut choices. Top-level nav ≤ 5–7 items; group the rest. Offer a sensible default instead of making the user choose.
- **Proximity / common region**: labels touch their fields; related things share a surface; unrelated groups get clearly more space between them than within them.
- **Serial position**: the most important nav items go first and last.
- **Mobile compresses the path**: stacked layouts push the action down, so on phones aim for the primary action by the 3rd thing the eye lands on — headline ≤ 3 lines, lede ≤ 2–3 lines, action directly after, nothing decorative in between. Secondary header links ("Sign in") stay regular weight and low emphasis.
- **When the primary action acts on a selection, bind them visibly**: name the selected item inside the button ("Start focus · 25 min / Draft the Q3 note"), mark the selected item in words ("Up next", not only a tint), and put the action right after the choices (a sticky in-flow bar under the list beats a bar pinned to the screen bottom, especially on desktop). Order the screen in the job's sequence (choose → act → secondary tools like "Add" after). In Stillwork this took Orion's "find the button" from 7 fixations to 4 on mobile and from 5 to 3 on desktop.
- **Single-field actions are one unit**: an input and its button (add item, subscribe, search) read best as one control — button attached to or inside the field — rather than two competing boxes.
- **Jakob**: use the conventions people already know (logo top-left goes home, cart top-right, links look like links, `<a>` for navigation and `<button>` for actions). Be original in brand and content, not in where things are.

### 3. Design every state, not just the happy one

A screen is unfinished until each of these exists: **empty** (with a next step, never a dead end), **loading**, **partial/sparse**, **dense/long content**, **error** (next to its cause, saying how to fix it), **success** (felt, not just stated).

Pick loading feedback by expected wait (Nielsen/NN/g limits):

| Expected wait | Show |
| --- | --- |
| < 0.1 s | Nothing — just the result |
| 0.1–1 s | Instant pressed/active state on the control; no spinner (it would flash) |
| 1–10 s, whole page | Skeleton that mirrors the final layout exactly (static or very subtle pulse) |
| 1–10 s, one module/action | Inline spinner in that module, or the button morphs into its own spinner, keeping its label |
| > 10 s | Determinate progress (%, "3 of 50"), a time estimate, and a way to cancel |

Also design the **"oops" paths** — they're where trust is won or lost: adding something that already exists (don't duplicate; update it, scroll to it and pulse it), double-submitting (one request, one result), going back mid-flow (nothing lost), and undoing (a toast with Undo beats a confirmation dialog for reversible actions).

Avoid flicker: delay showing a loader ~150–300 ms, then keep it visible ≥ 300–500 ms. In multi-step flows, keep a persistent summary of what's chosen (day, time, price) visible at every step, including on mobile; put the URL in charge of the state so Back and refresh never lose anything. Prefer optimistic updates with undo when success is likely (Doherty threshold: the UI should *respond* in < 400 ms even if the server doesn't).

### 4. Write the words

Read `references/copy.md`. Copy is where AI shows first: write specific, plain and owned (real numbers, names, places, limits; the reader's words; one name per thing). No hype words (elevate, unlock, seamless, ยกระดับ, ครบวงจร, ไร้รอยต่อ), no "not just X, but Y", no rule-of-three padding, no rhetorical-question CTAs, em dashes and "!" rarely. Test each line: would someone who works here say it out loud to a customer? Would a competitor's name fit just as well?


- Buttons say what happens: "Save changes", "Send invite", "Delete project" — never "Submit", "OK", "Continue" when something more specific is true.
- Errors: what went wrong + how to fix it, in plain language, no blame ("That card number is 15 digits — it needs 16"), never "Invalid input". Keep the user's input.
- Use the ellipsis character for follow-up menus and in-progress states ("Rename…", "Saving…").
- Destructive actions: confirm with the consequence spelled out, or better, do it and offer Undo.

### 5. Add motion last, through the gate

Read `references/motion.md` before writing any animation. The short version:

1. **Frequency gate.** 100+ times/day or keyboard-triggered → no animation. Tens of times/day → barely perceptible. Occasional → standard. Rare (success, onboarding, celebration) → this is where delight lives. The more often something is used, the less it should animate.
2. **Name the purpose** — feedback, spatial continuity (where it came from/went), state change, bridging a jarring change, or (rarely) delight. No purpose, no animation.
3. **Ingredients**: animate `transform`, `opacity`, (`clip-path`, `filter: blur`) only; **spring easings** (`--ease-smooth` / `--ease-snappy` / `--ease-bouncy` via CSS `linear()`) for anything that moves, a strong ease-out only for quick press/hover feedback, never `ease-in` on UI; never `transition: all`; never `scale(0)`; grow from the origin of the click/trigger; interruptible (transitions or springs, not keyframes, for anything toggled); `prefers-reduced-motion` variant ships with it.
4. **Smooth like Apple = continuity + springs + nothing rebuilt.** Most stutter in generated UIs comes from re-rendering: a small state change replaces the DOM, so transitions can't play and container entrances replay (flicker). Patch existing nodes for small changes; use View Transitions (`document.startViewTransition`) with shared `view-transition-name`s for view/step changes so elements morph instead of cut; slide one indicator element instead of repainting selection; cross-fade swaps. Gestures follow real physics: 1:1 tracking, velocity handed to a spring on release, decisions by projected position, rubber band at edges, bounce only after force ("Physics of direct manipulation" in `references/motion.md`). The full list is "Why motion stutters" in `references/motion.md` — follow it, then measure with `scripts/motion_probe.js`.

The signature moves of this skill (pulse-to-confirm, expand-in-place, blur cross-fade, rubber-banding, mask reveals, staged focus, rolling numbers, morphing buttons, fly-to-target, fling-to-dismiss…) are all in `references/motion.md` with when-to-use, when-not-to, and code.

### 6. Navigation

For app shells, tab bars, drawers, search placement, collapsing headers and gesture navigation, read `references/navigation.md`. It covers ten modern navigation patterns adapted for the web, the conflicts between them, and when each is wrong.

### 7. Verify like a user, then fix

Never call a UI done from the code alone. Open it and check — see "Verification" below. Fix what you find, then re-check. Report what you checked and what you could not (e.g. real-device touch feel).

## Visual craft that avoids the AI look

Read `references/anti-slop.md` for the full list of tells and their fixes. The essentials:

- **Commit to a direction** that fits the product and audience (editorial, utilitarian, warm/organic, technical/mono, playful…), then apply it consistently.
- **Choose fonts, don't default to them.** Read `references/typography.md` before picking type. Inter, Geist, Poppins, Space Grotesk, Instrument Serif + Geist, Fraunces, Playfair, and Kanit/Prompt for Thai body text are the current "nobody chose this" fonts. Start from the product's physical world, write 4–5 candidates, test them on real content (prices, dates, Thai paragraphs), keep one or two families, and write the reason in a comment. Thai: loopless for headings, looped for body, line-height 1.6–1.8, never negative tracking. Also avoid the text-styling tells: eyebrow labels over every heading, one accent-styled word in the headline, gradient text, stat rows, decorative mono.
- **Type does the hierarchy work**, not boxes: a clear scale (e.g. 1.25 ratio), tight tracking on large headings (−0.01 to −0.03 em), body line length ≤ ~65ch, line-height ~1.5 for body and ~1.1–1.2 for display.
- **Color has a job**: mostly neutrals tinted toward the brand hue, and **one accent that belongs to the primary action alone**. Active tabs, selected nav items and status badges must not wear the accent — use ink/neutral (weight, an indicator bar, a neutral fill) for "you are here", and semantic colors for status. If the accent and a semantic color share a hue (green CTA + green "Paid" badge), the badge steals the CTA's isolation: pick a distinct accent hue or mute the badge. Always pair status color with text/icon. Contrast ≥ 4.5:1 for body text.
- **Don't swap one default for another.** Told to avoid the purple-gradient look, models drift to the "tasteful AI" look: cream/paper background, editorial serif headline, one muted green or terracotta accent, pill buttons. Derive the palette and type from the product's own world (its materials, users, brand, competitors) and make at least one choice a template wouldn't.
- **Space on a scale** (4/8-based), with more space between groups than within them. Align everything to something on purpose.
- **Not everything is a card.** Use cards when items are separable objects; use plain lists, tables, and whitespace otherwise.
- **Numbers that change or compare**: `font-variant-numeric: tabular-nums`.
- **Details**: layered soft shadows instead of one heavy one; nested radius = outer radius − padding; `:active` press feedback (`scale(.97)`) on buttons; visible `:focus-visible` rings; `touch-action: manipulation` on controls; hover effects only under `@media (hover: hover) and (pointer: fine)`.

## Layout hygiene (the bugs that only show on a real screen)

These pass code review and still look broken on a phone:

- **Reset browser default margins** on `figure`, `blockquote`, `dl`, `ul/ol` used for layout — `figure` keeps a 40px side margin that squeezes cards on mobile.
- **Every flex/grid row gets a `gap`**, and rows that pair a label with a value (name + price, title + badge) need `gap` plus a way to wrap or truncate — otherwise "Website design, 6€3,150.00" happens. Give the value `white-space: nowrap; flex-shrink: 0` and let the label wrap.
- **Rows that mix fonts or sizes** (label in sans, amount in mono, a big total) need `align-items: baseline`, or the text sits at different heights.
- **Decorative patterns** (ruled lines, grids, textures) must line up with the content rhythm — or leave them out.
- **Keep glued terms together**: time ranges (19:00–20:00), phone numbers, prices with currency, dates, codes and units never break across lines — `white-space: nowrap` or `&nbsp;`. Put a long date and its time on separate lines rather than letting the range split.
- **Flex `gap` splits mixed text**: a button with `display:flex; gap` whose content is a text node plus a `<span>` ("Add · ฿" + number) gets a gap in the middle ("฿ 45"). Wrap the whole label in one span.
- **Links styled as buttons** need `text-decoration: none` — an underlined "button" reads as a link.
- **No leftovers**: after changing the palette, search for hard-coded colors from the old one.
- **`min-width: 0`** on flex children that contain text or inputs, so they can shrink instead of overflowing.
- **Supporting text stays attached** to what it qualifies (8–12px away). Don't reserve empty space for an error message between a button and its fine print — it detaches them. Let the error appear and push content, or place it above the field.
- **Test long, short and missing content**: a 40-character name, a €1,234,567.89 total, an empty list.

## Forms (where UX most often fails)

- Single column, labels above fields (never placeholder-as-label), group related fields, mark optional rather than required when most are required.
- Right `type`, `inputmode`, `autocomplete` and `name` on every input; input font-size ≥ 16px on mobile so iOS doesn't zoom.
- Validate on submit and then live while correcting; don't flag a field just because focus left it. On submit, focus the first error. Don't pre-disable the submit button.
- Accept messy input (Postel): trim spaces, allow formatted phone/card numbers, then normalize.
- Enter submits single-input forms; show the button's loading state but keep its label.

## Accessibility is part of usable

Semantic HTML first (`button`, `a`, `label`, `nav`, `main`, headings in order); when a step changes, move focus to the new content (`tabindex="-1"`) but hide the ring on that container (`[tabindex="-1"]:focus { outline: none }`); every icon-only button has an `aria-label`, keyboard reaches and operates everything with a visible focus ring, focus moves into dialogs and returns to the trigger, async results announced via `aria-live="polite"`, every gesture has a tap/click alternative, never disable zoom or paste.

## Verification

Do this every time you finish a UI (and between iterations):

1. **Screenshot + audit in one go**: `node scripts/check.mjs <url-or-file.html> <out_dir> --name <page>` (Node ≥ 22 and Chrome or Edge; no installs). It renders the page with true device emulation at 1440×900 and 390×844, saves PNGs, and runs `scripts/quxi_audit.js` on each, writing `*.audit.json`: small hit targets, horizontal overflow, cramped label/value rows, leftover browser margins, `transition: all`, `ease-in`, long durations, missing reduced-motion and focus styles, unnamed buttons, unlabeled inputs, competing primary buttons, low contrast, slop tells and more. Fix every `error`; judge each `warn`. (No Node? Paste `quxi_audit.js` into any browser JS console/tool; it returns the same JSON.)
2. **Look at both screenshots yourself — every time.** The audit catches rules, not taste or breakage the DOM can't see (squeezed cards, awkward wrapping, a hero image stealing focus, a button that blends in). Open the PNGs and check: is exactly one thing the obvious first action? Does anything look cramped, clipped, misaligned or detached from what it belongs to? Mobile screenshots find most of the bugs.
3. **Gaze check — by default, do it yourself**: answer the questions in `references/gaze-review.md` from the screenshots (where do eyes land first, scan path, how many fixations until the primary action, what competes). Pass = primary action within the first ~3 fixations on desktop and mobile, 5-second clarity, clutter ≤ 2. **Run Orion only when the user asks for it** (e.g. "test with Orion", "gaze test"): `python scripts/gaze_review.py <screenshot.png> --job "<the one-sentence job>"` (VLM Run, needs `VLMRUN_API_KEY`, ~14 s and an API call per screenshot). Don't run it automatically, even when a key is set.
4. **Smoothness**: inject `scripts/motion_probe.js` and wrap each key interaction (select, open, step change, submit) in `QuxiProbe.start()` / `await QuxiProbe.stop()`. Fix every flag until the verdict is `smooth`; then watch it once at 2–5× slow motion (DevTools Animations panel) for jumps the probe can't judge.
5. **Run every long process to its end.** Give timers, uploads and multi-step jobs a time-compression switch (`?speed=60`) and drive them to completion headlessly: `node scripts/probe.mjs <url> <out> --steps "click:#start ; js:await new Promise(r=>setTimeout(r,3000))" --report "({ done: … })" --shot end.png`. The end path is where bugs hide (a completion handler that re-enters itself) and it's the peak-end moment people remember. Change state *before* side effects that check it.
6. **Interact like an impatient human** (browser tool or Playwright): click the primary action twice fast, open and close things mid-animation, submit an empty form, tab through with the keyboard, turn on reduced motion (`check.mjs --reduced-motion`). Each should behave sensibly. Don't drive a tab the user is clicking in: use a separate tab or headless `probe.mjs`. The desktop app's browser pane opens local files as `data:` URLs (query string, hash and `localStorage` are gone, and rAF is throttled while the pane is hidden), so guard storage access with `try`, ship a demo copy for flags like `?speed`, and take timings from headless runs.
7. **Fix, then re-run 1–6.** Summarize what you changed and why in a few lines, and say what you could not check (e.g. real-device touch feel).

## Reference files

- `references/motion.md` — the motion gate, spring tokens, why motion stutters (smoothness engineering), and the full catalog of signature interactions with code. Read before animating anything.
- `references/navigation.md` — ten navigation patterns adapted for the web, conflicts and when not to use them.
- `references/psychology.md` — research on first impressions, aesthetics, waiting and perceived speed, motivation through flows, peak-end, cognitive load and shape, turned into decisions, plus the ethical line. Read when designing flows, waits, onboarding or success moments.
- `references/mood-tone.md` — choosing a mood and translating it into color, shape, type, motion (spring presets per mood) and voice. Read before choosing a visual direction.
- `references/copy.md` — writing that doesn't sound AI-made: English and Thai tells with rewrites, how good product writers write, microcopy patterns, before/after. Read before writing any copy.
- `references/typography.md` — fonts that read as unchosen, a process for choosing type, text-styling tells, Thai typography (looped vs loopless, line height, mixing scripts). Read before choosing any font.
- `references/ux-laws.md` — UX laws and NN/g heuristics as concrete design decisions; loading, error, empty-state and form details. Read when making layout or flow decisions or reviewing a page.
- `references/anti-slop.md` — the tells of AI-generated UI and what to do instead.
- `scripts/spring.py` — generate a CSS `linear()` spring for any duration/bounce. `scripts/motion_probe.js` — measure an interaction's smoothness.
- `references/gaze-review.md` — how to judge a screenshot for attention and findability (used by `gaze_review.py`, and by you when no API key is set).
