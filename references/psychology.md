# Psychology — why people feel what they feel in an interface

Research findings turned into design decisions. Each one names its source so you can judge how much weight it carries. Effects from lab studies are real but modest and context-dependent: use them to choose between reasonable options, never to justify manipulating people.

## Contents
1. First impressions (the first 50 ms)
2. Beauty buys patience, not a pass
3. Waiting and perceived speed
4. Motivation through a flow
5. Memory of the experience
6. Load, choice and attention
7. Shape and safety
8. The ethical line

## 1. First impressions (the first 50 ms)

- People form a stable like/dislike of a page within ~50 ms, and it's consistent across viewers (Lindgaard et al., 2006; replicated by Tractinsky et al., 2006).
- The two strongest drivers are **visual complexity** (lower is liked more) and **prototypicality** (looks like what people expect for this kind of site) (Tuch et al., 2012; Reinecke et al., 2013). Complexity registers even at 17 ms, before prototypicality.
- **Decide:** the first screen should be calm (few distinct shapes, colors and type sizes) and recognizably "a booking page", "a shop" or "a dashboard". Express the brand through materials, type and details, not through an unusual layout.

## 2. Beauty buys patience, not a pass

- After use, attractive systems are rated as more usable even when their actual usability is the same (Tractinsky, Katz & Ikar, 2000): the aesthetic-usability effect.
- But *expected* usability judged from looks is not a valid predictor of *experienced* usability (PeerJ CS, 2015).
- **Decide:** polish matters because people forgive small friction in a beautiful product, but it can't hide a broken task. Run the task test (Verification step 5) every time, however good it looks. In user research, beautiful prototypes inflate scores, so test the flow, not the opinion.

## 3. Waiting and perceived speed

What people feel is perceived time, not clock time.

| Finding | Source | Decide |
| --- | --- | --- |
| Unexplained and uncertain waits feel longer; occupied time feels shorter | Maister, "The Psychology of Waiting Lines" (1985) | Always say what's happening and how long it will take ("Sending to the bar… usually 2 s"). Show the skeleton of what's coming. |
| Progress bars that speed up toward the end feel faster than ones that stall near the end; people anchor on the final stretch | Harrison et al., 2007/2010; arXiv 2211.13909 (2022) | Never let a bar sit at 90–99%. If you fake progress, front-load the slow part and finish fast. |
| Backwards-moving ribs and faster pulsation on a bar make the same wait feel shorter | Harrison, Yeo & Hudson, "Faster Progress Bars" (CHI 2010) | For determinate bars, add subtle motion that moves against the direction of progress. |
| Showing the work being done raises perceived value, even when the wait is a bit longer (labour illusion) | Buell & Norton, *Management Science* 2011 | For searches, quotes and matching, show real steps ("Checking 4 courts… found 2 free"). Only show work that is really happening. |
| < 400 ms response keeps people in flow (Doherty threshold); 0.1 s feels instant, 1 s keeps the train of thought, 10 s loses attention | Doherty & Thadani 1982; Nielsen 1993 | Acknowledge every input within 100 ms (pressed state, optimistic update). Past 1 s, show progress. Past 10 s, give an estimate and a way out. |

## 4. Motivation through a flow

- **Goal gradient:** effort accelerates as people near the goal (Kivetz, Urminsky & Zheng, 2006).
- **Endowed progress:** people given a head start persist more and finish more, even when the total work is identical (Nunes & Drèze, 2006).
- **Stuck in the middle:** motivation dips around halfway. Framing progress as "done so far" helps early on, and "left to go" helps after the midpoint (Bonezzi, Brendl & De Angelis, 2011).
- **Decide:** count steps the user has already done ("Account created ✓ — 2 quick steps left"). Keep flows short so people are always near the end. Switch the label from "Step 1 of 3" to "Last step" once they're past halfway. Never add fake steps to create a head start.

## 5. Memory of the experience

- People judge an experience mostly by its most intense moment and its end (peak-end rule; Kahneman et al., 1993; Redelmeier & Kahneman, 1996).
- **Decide:** spend your motion and copy budget on the ending (success screen, confirmation, "you're done"), and on fixing the worst moment (an error, a long wait). A great middle with a flat ending is remembered as flat.
- **Zeigarnik effect:** unfinished tasks stay on the mind. Show what's left ("1 drink in your order") so it can be finished, but don't nag.

## 6. Load, choice and attention

- Working memory holds ~4 chunks (Cowan, 2001; the "7±2" figure is outdated). Group information into ≤ 4 chunks per decision, and show rather than make people remember (recognition over recall).
- Hick: decision time grows with the number of options. Big menus are fine to *scan* for a known item; they are slow when you must *compare*.
- Attention goes to change, contrast and motion first (pre-attentive features). One moving thing on screen is a signal; three is noise. **Stage the focus**: dim or freeze everything except what matters.
- Change blindness: an update that happens with no motion during a cut or reload is often missed. Pulse or highlight what changed.

## 7. Shape and safety

- People prefer curved objects over sharp-angled ones; sharp angles carry a faint threat signal (Bar & Neta, *Psychological Science* 2006).
- **Decide:** curved forms (rounded corners, circular indicators) for friendly, consumer and calm products. Crisper corners for precision tools, where a hint of tension reads as "exact", but avoid aggressive points on things people must touch. Circular loading indicators also produce shorter time estimates than square ones (*Frontiers in Psychology*, 2026).

## 8. The ethical line

The same findings power dark patterns. Quxi uses them only in the user's interest:

- No fake scarcity ("Only 1 left!" when it isn't), fake urgency timers, confirmshaming ("No thanks, I hate saving money"), pre-ticked add-ons, or roach-motel cancellation.
- Labour illusion and endowed progress only with real work and real progress.
- Make leaving as easy as joining. If an effect only works when the user doesn't notice it, don't use it.
