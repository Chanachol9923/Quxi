# Navigation patterns

Navigation is the most-used UI in any product, so it gets the strictest frequency gate: fast, predictable, conventional. Originality goes into content and brand, not into where the menu is (Jakob's law).

## Choosing the shell

| Product | Default shell |
| --- | --- |
| Marketing/content site | Top bar: logo left, ≤ 5–6 links, one primary CTA right; mobile collapses to a menu button + the CTA |
| App, desktop | Left sidebar (collapsible) for 5+ sections, or top tabs for ≤ 5 |
| App, mobile web | Bottom tab bar with 3–5 destinations, labels always visible |
| Docs/long reference | Left nav tree + right "on this page" + search with ⌘K |

Bottom tab bar rules (mobile): 3–5 items, icon **and** label, current tab clearly marked (not by color alone), each item ≥ 44 px tall, respects `env(safe-area-inset-bottom)`, tapping the active tab scrolls its content to top. More than 5 destinations → the 5th is "More", or rethink the IA.

## The ten patterns (web-adapted)

Each: what it is · when it helps · when it hurts · how to build it on the web.

### 1. Shrinks on scroll
Header or bottom bar condenses (e.g. 64 → 48 px, label → icon-only, or hides) when scrolling down, returns when scrolling up. **Helps**: content-heavy, long-scrolling pages on small screens. **Hurts**: short pages; bars that contain the primary action; anything that jumps layout. **Build**: toggle a `data-compact` attribute from scroll direction with a small threshold (~8 px delta) and animate `transform`/`opacity`, not `height` — or reserve the full height and scale the inner content. Never hide the bar while the user is at the very top or near the bottom of the page.

### 2. Floating pill
The tab bar is a rounded capsule floating above content with margin around it. **Helps**: immersive/media apps, visually rich content. **Hurts**: dense apps where it covers content; contrast over busy imagery. **Build**: `position: fixed; inset-inline: 16px; bottom: calc(12px + env(safe-area-inset-bottom)); border-radius: 999px;` height ≥ 56 px so each item's hit area is ≥ 44 px; `backdrop-filter: blur(16px) saturate(1.4)` with a semi-opaque fallback background; add bottom padding to the page equal to the pill's height + margin so content isn't hidden.

### 3. Grows into a menu
A small bar/button expands in place into a larger menu or sheet. **Helps**: hiding secondary options while keeping one entry point (progressive disclosure). **Hurts**: primary destinations — those shouldn't be hidden. **Build**: expand the same element (View Transitions or FLIP, `transform-origin` at the bar), stage the focus with a dim backdrop, trap focus inside, Esc and backdrop-click close it, focus returns to the trigger. Max two levels.

### 4. Swipe between tabs
Horizontal swipe on content changes tabs, with the tab indicator tracking the finger. **Helps**: peer sections of equal weight (feeds, categories) on touch. **Hurts**: content that itself scrolls horizontally (carousels, tables, maps) — gesture conflict; desktop. **Build**: CSS scroll-snap container (`scroll-snap-type: x mandatory`) with one panel per tab; sync the indicator from `scrollLeft` (1:1 while swiping), update the URL/hash per tab. Tabs remain tappable — the swipe is a shortcut, not the only way.

### 5. Animated icons
The tab icon reacts when selected (small bounce, fill, morph). **Helps**: confirming the switch. **Hurts**: if it's slow or loops — tabs are a high-frequency action. **Build**: ≤ 200 ms, one-shot, on selection only (not on every hover); swap outline→filled icons with the blur cross-fade from `motion.md`. No Lottie/JS library needed for this; CSS transforms or SVG stroke animation are enough. Reduced motion: just the fill change.

### 6. Search at the bottom
On mobile, the search field sits near the thumb (above the tab bar or as a tab that opens a bottom-anchored field). **Helps**: search-led products on large phones. **Hurts**: desktop (search belongs top/center there); when the on-screen keyboard would cover results — results must appear above the field. **Build**: sticky bottom field with `env(safe-area-inset-bottom)`; on focus, show results above it and use the `visualViewport` API to keep the field above the keyboard; `type="search"`, `enterkeyhint="search"`, font-size ≥ 16 px.

### 7. Push-over drawer
Opening a side drawer pushes the main content aside rather than covering it. **Helps**: when users need to keep context (filters next to results on tablet/desktop). **Hurts**: small phones (the pushed content becomes an unusable sliver) — use an overlay sheet there. **Build**: translate the main content with `transform` (not `margin`), drawer and content share one duration/curve; on desktop prefer a persistent side panel that reflows content instead of a temporary drawer.

### 8. Hold for shortcuts
Long-press (touch) or right-click/⋯ button (pointer) on a nav item reveals 2–4 quick actions. **Helps**: power users, frequent actions. **Hurts**: if it's the only path to those actions (it's invisible) — every shortcut must also exist in the normal UI. **Build**: ~450–500 ms press threshold (not 1–2 s), cancel if the pointer moves > 10 px, light visual feedback during the hold, menu anchored to the item with `transform-origin` there; `contextmenu` event + a visible ⋯ button for mouse/keyboard users.

### 9. Collapsing title
A large page title condenses into the top bar as the user scrolls. **Helps**: long lists/settings where the big title orients at the top but wastes space later. **Hurts**: short pages. **Build**: `position: sticky` header; drive the transition with a scroll-driven animation (`animation-timeline: scroll()`) or an IntersectionObserver on the large title, animating `transform`/`opacity` only. The small title must appear exactly when the large one leaves.

### 10. Swipe back
Swipe from the left edge to go back. **On the web, don't build this** — mobile browsers already provide edge-swipe back/forward navigation, and a custom full-width version breaks horizontal scrolling, carousels, sliders and pattern #4. Instead, make native back work perfectly: real URLs for every view, `history.pushState` for in-app views, restored scroll position, and a visible back affordance in nested views.

## Conflicts to check

- #4 (swipe tabs) vs carousels/tables inside the content vs the browser's own edge-swipe → pick one horizontal gesture per surface.
- #1 (hide on scroll) vs a bar that contains the primary action → never hide the primary action.
- #2/#6 (floating/bottom elements) vs page content and the keyboard → pad the page, test with the keyboard open.
- #3/#7 menus vs focus: one overlay at a time; Esc closes the top one.

## Must-haves for any navigation

Current location is always visible (active state + page title) · URLs for every view (deep-link tabs, filters, panels) · links are `<a>` so open-in-new-tab works · keyboard reachable with visible focus · a "Skip to content" link · no hover-only menus on touch · back never loses the user's place.
