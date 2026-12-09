# Mood & tone — make every layer say the same thing

A product feels "designed" when color, shape, type, motion and words all express **one** mood. AI slop mixes them: a playful bounce on a bank, corporate copy on a kids' app, neon on a meditation tool. Pick the mood first, then derive every layer from it.

## 1. Pick the mood from the job, not from taste

Ask three questions about the product and its moment of use:

| Axis | Low end | High end | Read it from |
| --- | --- | --- | --- |
| **Energy** | calm, quiet | lively, exciting | Is the user relaxed, stressed or excited when they arrive? Money and health need calm, games and social can be lively. |
| **Warmth** | cool, precise, impersonal | warm, human, personal | Is it a tool or a relationship? |
| **Formality** | casual, playful | formal, serious | What's at stake if something goes wrong? |

Then name it in two or three words ("calm, warm, unfussy" for a neighborhood café; "precise, cool, fast" for a dev tool; "calm, formal, reassuring" for insurance). Write the words in a comment at the top of the page. Every choice below should be checked against them.

## 2. Translate the mood into each layer

### Color: brightness and saturation, more than hue

- Emotional response to color depends mostly on **brightness** (more → more pleasant) and **saturation** (more → more arousing). Hue matters less (Valdez & Mehrabian, 1994; Wilms & Oberfeld, 2018).
- **Calm**: brighter, low-saturation surfaces, with saturation saved for the one accent. **Lively**: more saturated color, more of it, higher contrast between areas.
- Color meaning is learned and contextual: red is "danger" on a form, "festive/lucky" in Thai and Chinese contexts, "sale" in retail (color-in-context theory; Elliot & Maier, 2014). Check what the colors mean to *this* audience, and never let color alone carry meaning.
- Derive the palette from the product's world (its materials, place, objects): enamel cups and shophouse tiles for a Thai café, paper and rubber stamps for invoices, chalk and court lines for a sports hall. That's what stops it looking like a template.

### Shape

| Mood | Radius & form |
| --- | --- |
| Friendly, calm, consumer | Generous radius (14–28 px), curved shapes, soft layered shadows (curved shapes are preferred; Bar & Neta, 2006) |
| Precise, professional | Small radius (4–8 px), hairline borders instead of shadows, a strict grid |
| Editorial, luxury | Near-square corners, lots of space, rules and type instead of boxes |
| Playful | Mixed sizes, chunky outlines, one shape motif repeated (stickers, blobs) |

Keep one radius family: outer radius = inner radius + padding.

### Type

- Humanist and rounded sans (SF, Segoe UI Variable, Nunito) read warm. Geometric and grotesk sans read neutral or technical. High-contrast serifs read editorial or luxurious. Monospace reads technical.
- Calm = fewer sizes, regular weights, generous line height. Lively = bigger contrast between sizes, heavier display weights.
- Use the platform font (`-apple-system, "Segoe UI Variable", system-ui`) when the job is an app-like, "feels native" mood. It's fast, familiar and renders numbers well.

### Motion: the mood's body language

| Mood | Spring (duration / bounce) | Notes |
| --- | --- | --- |
| Calm, trustworthy | 0.45–0.6 s / 0 | Never bounce. Fades and slides, no scale pops. |
| Precise, fast | 0.25–0.35 s / 0 | Snappy, minimal travel, often no motion at all for frequent actions |
| Warm, friendly | 0.35–0.5 s / 0–0.15 | A little snap on toggles, one bouncy moment at success |
| Playful, energetic | 0.4–0.6 s / 0.2–0.35 | Squash and stretch, overshoot, stagger. Still gated by frequency. |
| Luxurious, editorial | 0.6–0.9 s / 0 | Slow, long distances, mask reveals, nothing quick |

Generate the curve with `scripts/spring.py --duration D --bounce B`. Bounce only appears where the user applied force (a fling, a drop) or at a rare celebratory moment, whatever the mood.

### Words (voice and tone)

- **Voice** is constant (who the product is). **Tone** shifts with the moment: lighter on success, plain and calm on errors, serious around money and data loss.
- Calm/formal: complete sentences, no exclamation marks, explain consequences. Warm: second person, contractions, local detail ("Say your code at the counter"). Precise: terse, numbers first, no adjectives. Playful: short, a joke at most once per screen, never in errors.
- Never be cute in an error, a payment or a deletion.

## 3. Check coherence

Squint at the screenshot and read the copy aloud, then ask:

- Would the color, the corners, the font, the motion and the words each, on their own, suggest the same two or three mood words?
- Is anything off-voice? A bounce on a bank, a joke in an error, neon in a calm product, a serif headline on a dev tool.
- Does the success moment feel like the mood at its best (warm → a friendly tick and the person's name; precise → the result and the next action, instantly)?
