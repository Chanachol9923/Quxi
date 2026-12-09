# Typography — fonts and text styling that don't look generated

Type is the fastest AI tell after copy. The tell is rarely the font itself. It's that **nobody chose it**: Inter because it's the most common UI font in training data, and when told "not Inter", the next default (Instrument Serif + Geist, Fraunces, Space Grotesk). Lists of "approved pairings" make it worse: once a tool recommends the same pairing to everyone, that pairing becomes the next tell (designers already call Instrument Serif lazy for this reason). So this file gives a **process**, not a font to copy.

## 1. Fonts that currently read as "unchosen"

Avoid these **unless the brand already uses them or you can state a reason specific to this product** (write it in a comment):

| Role | Current defaults |
| --- | --- |
| UI sans | Inter, Geist, Roboto, Open Sans, Poppins, Montserrat, DM Sans, Plus Jakarta Sans, Manrope, Outfit, Sora, Lato |
| "Techy" sans/mono | Space Grotesk, JetBrains Mono / Geist Mono used as decoration |
| "Tasteful" serif | Instrument Serif, Playfair Display, Fraunces, Cormorant, EB Garamond as a display face |
| Thai | Kanit or Prompt for everything (including body text), Noto Sans Thai by default |

The list will drift as models change. The principle won't: **if it's the first font that comes to mind, it's probably everyone's first font.**

## 2. How to choose (do this every time)

1. **Start from the product's world, not from font lists.** What does this thing look like physically, and where is it used? A ledger → a font with tabular, slightly mechanical numerals. A sports hall → condensed, signage-like (DIN-style). A café in an old shophouse → shop-sign lettering for one display moment and a plain, warm text face. A dev tool → a precise grotesk with good code/number forms.
2. **Write 4–5 candidates** that fit that world, from different sources (system fonts, Google Fonts, the brand's own, foundry fonts if licensed). Reject any on the list above unless justified.
3. **Test candidates on real content, not "Aa"**: the actual headline, a price, a date, a long Thai paragraph, the button labels, at mobile size.
4. **Pick one family that does most of the work.** Add a second only for a clear job (display vs text, or Thai vs Latin). Two families is usually the maximum.
5. **Write down why** in a comment next to the font stack ("DIN-like condensed: matches court signage, fits 7 day buttons on a phone"). If you can't write a reason, you haven't chosen.
6. **System fonts are a legitimate choice** for app-like products (`-apple-system, "Segoe UI Variable", system-ui`): native feel, fast, excellent numerals. Choose them on purpose, not by default, and give them character through weight, size and spacing.

## 3. Text styling tells (layout and type patterns models repeat)

| Tell | Instead |
| --- | --- |
| **Eyebrow label above every heading**: tiny UPPERCASE, wide tracking, accent color ("FEATURES", "HOW IT WORKS") | Let the heading say it. Use an eyebrow at most once, and only for real context (a category, a date) |
| **One word in the headline styled differently**: italic serif, gradient or accent color ("Build *faster*") | One style for the whole headline; emphasis comes from the words |
| **Gradient text** | Solid ink |
| **Giant centered hero** (72–96px, tight tracking, 2 lines, centered, `text-wrap: balance`) on every page | Size from content. Left-aligned for anything users read. Large type only where there's one thing to say |
| **Stat row** ("10x faster · 99.9% uptime · 24/7 support") with huge numbers | Real numbers in sentences where they matter, with a source |
| **Numbered section markers** ("01 / 02 / 03") on a page that isn't a sequence | Numbers only for real steps |
| **Mono used as decoration** (labels, tags, eyebrows in a mono font to look "technical") | Mono only for code, IDs and aligned numbers |
| **Everything weight 600**, or every heading the same size | A real scale: 2–3 sizes, 2 weights, contrast between levels |
| **Low-contrast gray body text** (gray-500 on white) to look "refined" | Body ≥ 4.5:1; use size and weight for hierarchy, not paleness |
| **Title Case Headings** and **bold** mid-sentence | Sentence case; bold almost never |
| **Pill badge above the hero** ("✨ New: AI-powered …") | Remove, or put real news in a plain line |
| **Emoji as icons or bullets** | Real icons drawn for the product, or none |

## 4. Text that's set well (what makes type look designed)

- A scale with a ratio (≈1.2–1.333) and only the sizes you use. Body 16–18px on the web, 17px+ for reading.
- Line length 45–75 characters for Latin (`max-width: 60–70ch`). Thai lines can run a bit longer in characters.
- Line height: Latin body 1.45–1.6, display 1.05–1.2. Tighten tracking slightly on large Latin display text (−0.01 to −0.03em), never on body text.
- `font-variant-numeric: tabular-nums` for prices, times, tables and anything that updates.
- Real punctuation: ’ “ ” … – (en dash for ranges: 19:00–20:00), non-breaking spaces in glued terms.
- Optical details: `text-wrap: pretty` for paragraphs (avoids orphans), `balance` only for short headings, hanging punctuation where supported.
- Load fonts responsibly: 2–4 files total, `font-display: swap`, and a fallback with matching metrics (`size-adjust`) so the layout doesn't jump.

## 5. Thai typography

- **Looped (มีหัว) vs loopless (ไม่มีหัว):** reading studies found looped Thai is read faster in continuous text and Thai readers prefer it for longer reading, especially older readers; younger readers did relatively better with loopless (Punsongserm et al.; small but significant effects). Standard practice in Thai typography: **loopless for headings and UI labels, looped for body text**, like print.
- Kanit and Prompt are loopless display-leaning faces. Fine for a headline, tiring as body text. Looped text faces on Google Fonts include Sarabun, Noto Sans Thai Looped, IBM Plex Sans Thai Looped, and serifs such as Taviraj, Trirong and Pridi. Other loopless options with their own character: Anuphan, Bai Jamjuree, Chakra Petch (square, technical), Mitr (rounded). Same rule as Latin: choose from the product's world, and justify.
- **Line height:** Thai stacks vowels and tone marks above and below, so body text needs 1.6–1.8. Headings need at least ~1.3, or marks clip and lines collide. **Never use negative letter-spacing on Thai**, and don't `text-transform: uppercase` (no effect, but it signals a Latin-first template).
- **Size:** many Thai fonts have a small x-height. Thai body text often needs 1–2px more than Latin to read the same. Avoid legacy "TH … PSK" fonts on the web: they render tiny and need oversized font sizes.
- **Mixing Thai and Latin:** list the Latin font first and the Thai font second (`font-family: "Latin Face", "Thai Face", system-ui`) so each script uses its own design, and match their weights and visual sizes. Check numerals and ฿ in the font you actually render.
- Set `lang="th"` so browsers break lines between Thai words correctly. Never insert manual spaces to force breaks.
- Use Arabic digits in UI, ฿ before the amount (฿1,250), and short Thai dates (9 ธ.ค.) or full dates for formal content.

## 6. Check

- `quxi_audit.js` reports `default-font` (heading or body font is on the list above), `eyebrow-labels` (three or more tiny uppercase tracked labels), `accent-word` (a differently styled word inside a heading), `thai-line-height` and `thai-tracking`. Each is a question: "was this chosen, and why?"
- Squint test: blur the screenshot. If the page could be any startup's, type isn't doing its job. One typographic decision should be recognizably *this product's* (a numeral style, a sign-like display face, a distinctive weight contrast).
