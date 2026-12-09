# UX laws as design decisions

Laws are only useful when they change a decision. Each entry: the principle → what you actually do.

## Attention & perception
- **Selective attention / banner blindness** — people ignore things that look like ads or decoration. → Never style key info as a banner; put it in the content flow, near what it relates to.
- **Von Restorff (isolation)** — the different one gets noticed. → One primary action per view gets the distinct style; status that needs attention gets a distinct shape + text, not just color.
- **F / layer-cake / spotted scanning** — eyes sweep the top, then down the left edge; they read headings and hunt for numbers and links. → Front-load headings and first words; bold key terms; descriptive link text; numbers where the scan lands.
- **Serial position** — first and last items are remembered. → Most important nav items first and last; put the key point first in lists.
- **Aesthetic-usability** — attractive UIs are perceived as easier and forgiven more. → Polish builds trust, but test that it actually works; don't let looks hide problems.
- **Prägnanz** — people read ambiguous shapes as the simplest form. → Simple, recognizable icons and shapes; label icons.

## Grouping (Gestalt)
- **Proximity** → spacing within a group < spacing between groups (e.g. 8 px vs 24–32 px). Labels touch their inputs.
- **Common region** → use a shared surface/border to group only when spacing isn't enough.
- **Similarity** → things that behave the same look the same; things that differ (links vs text, destructive vs normal) look different.
- **Uniform connectedness** → steppers, timelines, connected toggles show relationships.

## Decisions & memory
- **Hick's law** — more and more complex choices → slower decisions. → Cut options; recommend a default; group the rest; progressive disclosure for advanced settings (max 2 levels).
- **Choice overload** → 3 plans not 6; "Most popular" marked; comparison only on what differs.
- **Miller / working memory / chunking** — ~4–7 chunks. → Chunk long numbers (`1234 5678`), group form fields, never make people remember something from a previous screen (show it).
- **Recognition over recall** → visible options, recent items, autocomplete, examples in placeholders.
- **Tesler (conservation of complexity)** → the system absorbs complexity: auto-detect, smart defaults, parse free-form input.
- **Postel** → accept messy input (spaces, dashes, case), output clean data.
- **Occam / Pareto** → build the simplest design that serves the 20% of features used 80% of the time; demote the rest.

## Effort & motion of the hand
- **Fitts's law** — time ∝ distance / size. → Big, close targets for frequent and primary actions; put actions next to the thing they act on; screen edges and corners are easy on desktop; bottom of the screen is easy on phones; ≥ 24 px minimum hit area, ≥ 44 px for touch/primary.
- **Doherty threshold** — under 400 ms keeps people in flow. → Respond instantly, do the work in the background, optimistic updates.
- **Response-time limits (Nielsen)** — 0.1 s feels instant; 1 s keeps flow; 10 s keeps attention. → see the loading table in SKILL.md.

## Motivation & memory of the experience
- **Goal-gradient** — effort rises near the goal. → Show progress ("Step 2 of 3", "80% complete"); start progress bars with some credit.
- **Zeigarnik** — unfinished tasks stick in mind. → Checklists, "continue where you left off", saved drafts.
- **Peak-end** — experiences are judged by the peak and the end. → Make the success moment and the ending great; soften the worst moment (errors).
- **Paradox of the active user** — nobody reads instructions. → Teach in context, empty states that show how, no up-front tutorials.
- **Jakob's law** — users expect your site to work like others. → Conventional placement and behavior; innovate in content.
- **Flow** → don't interrupt with modals/pop-ups for things that can be inline.

## Nielsen's 10 heuristics — as a review checklist
1. Status is always visible (loading, saved, where am I).
2. Words and order match the user's world.
3. Exits everywhere: cancel, back, undo.
4. Consistent internally and with conventions.
5. Prevent errors (constraints, defaults, confirmations for costly actions).
6. Recognition over recall.
7. Shortcuts for experts that novices don't need to see.
8. Nothing irrelevant competes with what matters.
9. Errors: plain language, precise cause, a fix.
10. Help is contextual and task-focused.

## Error messages
- Next to the cause, high-visibility (icon + text + color), never color or motion alone.
- Severity-matched: inline for fields; toast/banner for minor system issues; modal only for blocking errors.
- Don't validate on blur prematurely; validate on submit, then live while the user fixes it. Exception: password rules shown live.
- Say what happened and how to fix it; no codes, no blame words ("invalid", "illegal"), no jokes.
- Keep the user's input; offer one-click fixes ("Did you mean gmail.com?").

## Empty states
An empty state is an onboarding moment: one sentence on what will be here, one primary action to make it non-empty, optionally a sample/template. Never just "No data".

## Progressive disclosure
Primary options visible; secondary behind one clear, well-labeled control; max two levels. Frequently needed options are never hidden. Wizards only when steps are independent.

## Target size (WCAG 2.2)
- AA: 24×24 CSS px minimum, or enough spacing that a 24 px circle around each target doesn't overlap another. Inline text links are exempt.
- AAA / best practice: 44×44 px for primary and touch targets.
- Expand small visuals with padding or an invisible `::before` hit area instead of enlarging the icon.
