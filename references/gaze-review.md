# Gaze review

A screenshot review that predicts how a first-time visitor's eyes move. It catches hierarchy problems that code review can't: a decorative image that steals the first look, a primary button that blends in, a wall of equal-weight cards.

`scripts/gaze_review.py` sends a screenshot plus the screen's job to a vision model (VLM Run Orion, OpenAI-compatible API, `VLMRUN_API_KEY`) and returns JSON. Without a key, look at the screenshot yourself and answer the same questions honestly — pretend you have never seen the page.

## Questions
1. **First fixation** — what does the eye land on first, and why (size, contrast, faces, motion, isolation)?
2. **Scan path** — the next 4–6 fixations in order.
3. **Primary action** — given the job, which element is it, at which fixation is it found (1 = first), and is it visually the strongest interactive element?
4. **Competitors** — elements that pull attention away from the job (decoration, secondary buttons styled as primary, badges, animation, imagery).
5. **Clarity in 5 seconds** — after 5 s, could the visitor say what this is and what to do? (yes/partly/no + why)
6. **Clutter** — 1 (calm) to 5 (overloaded), with the main cause.
7. **Slop tells** — any patterns from `anti-slop.md`.
8. **Fixes** — the 3 highest-impact changes, most important first.

## Pass criteria
- Primary action found within the first 3 fixations on desktop and mobile.
- First fixation is on the job's core message or the primary action, not decoration.
- 5-second clarity = yes. Clutter ≤ 2.
- No more than one element styled as primary in view.
- **Form and selection screens**: the fields/choices *are* the first step, so judge "first field or choice within 3 fixations, and the submit button is the strongest interactive element" rather than "button within 3". Pass the job as the user's next step ("enter name and phone, then book").

Orion notes from testing: fixation counts vary by ±1 between runs (it sometimes counts a label and its field as two fixations), so run borderline screens twice and go by the majority. Its `slop_tells` also flag copy clichés and layout templates — useful prompts, not verdicts. It can misread locale-specific symbols (it read Thai ฿ as Bitcoin ₿) and suggest wrong "fixes" — check every suggestion against the real audience. It does not catch rendering bugs (misaligned baselines, leftover colors, lines crossing text): always look at the screenshot yourself too.

Model predictions are a heuristic, not real eye tracking. Treat consistent findings across desktop + mobile, or across two runs, as signal; treat one-off oddities with skepticism.
