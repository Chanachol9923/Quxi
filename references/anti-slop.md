# Tells of AI-generated UI — and what to do instead

These patterns aren't wrong in themselves; they're the defaults a model reaches for when it hasn't made a decision. Seeing several together is what makes a page read as machine-made.

| Tell | Why it reads as slop | Instead |
| --- | --- | --- |
| Purple→blue gradient hero, glassmorphism on everything | The single most common default | A palette derived from the product's world; one accent; texture/photography/illustration that's specific |
| Inter/system font everywhere at one weight | No typographic voice | A deliberate pairing or one family used with real contrast (size, weight, case, spacing) |
| Swapping Inter for the next default (Instrument Serif + Geist, Fraunces, Space Grotesk, Kanit everywhere) | Still unchosen | Pick from the product's world and write the reason; see `typography.md` |
| Eyebrow labels over every heading, one accent word in the headline, gradient text | Template hero | One style per heading; let the words carry emphasis |
| Hype copy ("elevate", "seamless", "ยกระดับ", "ครบวงจร"), "not just X, but Y", rhetorical CTA | Machine voice | Specific facts in plain words; see `copy.md` |
| Centered hero + three equal feature cards with emoji/icon tops | Template layout with no hierarchy | Lead with the product actually working (screenshot, live demo, real numbers); vary the rhythm; one feature can be big |
| Tiny uppercase tracked "eyebrow" above every heading | Decoration standing in for structure | Use it once, if at all |
| One word in the headline colored with the gradient | Fake emphasis | Emphasis through wording, or none |
| Vague copy: "Unlock your potential", "Seamless", "Revolutionize" | Says nothing → user can't decide | Concrete: who it's for, what it does, a number, a real example |
| Every section fades/slides up on scroll | Motion without purpose, delays reading | Content is just there; animate one hero moment at most |
| Five buttons of equal weight; "Get started" + "Learn more" everywhere | No primary action | One primary per view; secondary visually quieter; specific labels |
| Cards inside cards inside cards; borders + shadows + background on everything | Boxing instead of spacing | Whitespace and alignment; cards only for separable objects |
| Fake testimonials/logos/stats ("10,000+ happy users") | Unearned trust, often false | Real proof or none; never invent facts |
| Spinners for everything, "Loading..." text | No thought about the wait | The loading table: nothing / pressed state / skeleton / progress |
| Dark mode by default with neon accents | Default "techy" look | Choose the mode from the context of use |
| Identical rounded-2xl radius and shadow on every element | No material hierarchy | Radius and elevation encode importance; nested radii concentric |
| Icon + heading + paragraph grid of 6–9 "features" | List of features, not benefits; nothing scannable | 3 benefits max with proof, rest in a compact list |
| Footer with 20 links and a newsletter signup on every page | Filler | Only what this audience needs |
| Placeholder-as-label inputs, gray-on-gray text | Looks clean, fails use | Visible labels, ≥ 4.5:1 contrast |
| The "tasteful AI" look: cream/paper background, editorial serif headline, one muted green/terracotta accent, pill buttons, floating pill tab bar | The second-generation default — what models produce when told to avoid the first one; vision reviewers already flag it | Derive palette/type from the product's real world and brand; make one choice a template wouldn't (a typeface with character, a distinctive layout move, real imagery) |
| Accent color on the CTA *and* the active tab/badges | The CTA loses its isolation | Accent = primary action only; "you are here" uses ink/weight/indicator |
| Bold, high-contrast "Sign in" next to the main CTA | Splits click intent | Regular weight, lower emphasis |

## Quick self-test
Cover the logo: could this page belong to any other product? If yes, it lacks specific content and decisions. Squint: is exactly one thing obviously the most important? If not, fix the hierarchy before anything else.
