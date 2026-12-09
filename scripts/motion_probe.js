// Quxi motion probe — measures whether an interaction animates smoothly.
// Paste/inject into the page, then:
//   QuxiProbe.start();  <do the interaction: el.click(), etc.>  const report = await QuxiProbe.stop(900);
// Report: dropped frames, DOM nodes replaced, every animation that ran (properties, duration, easing) and flags:
//   replaced-node   — the element you interacted with (or an animating one) was thrown away and rebuilt → its transition can't run
//   replay          — a big container replayed an entrance animation for a small interaction (flicker)
//   layout-prop     — width/height/top/left/margin/padding animated (jank; use transform/opacity/clip-path)
//   ease-in / weak-ease / long — curve or duration problems
//   dropped-frames  — frames slower than ~2× the display refresh during the interaction
(() => {
  const LAYOUT = /^(width|height|top|left|right|bottom|margin.*|padding.*|inset.*|font-size|border-width)$/;
  let mo, raf, frames, removed, added, addedEls, seen, t0, target;
  const label = (el) => !el || !el.tagName ? String(el) : el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const collect = () => { for (const a of document.getAnimations()) if (!seen.has(a)) seen.set(a, performance.now() - t0); };
  window.QuxiProbe = {
    start(el) {
      frames = []; removed = []; added = 0; addedEls = []; seen = new Map(); t0 = performance.now(); target = el || null;
      mo = new MutationObserver((ms) => { for (const m of ms) { added += m.addedNodes.length; for (const n of m.addedNodes) if (n.nodeType === 1) addedEls.push(n); for (const n of m.removedNodes) if (n.nodeType === 1) removed.push(n); } collect(); });
      mo.observe(document.documentElement, { subtree: true, childList: true });
      let last = performance.now();
      const tick = (now) => { frames.push(now - last); last = now; collect(); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      addEventListener('pointerdown', (e) => { target = target || e.target; }, { once: true, capture: true });
      addEventListener('click', (e) => { target = target || e.target; }, { once: true, capture: true });
    },
    async stop(ms = 800) {
      await new Promise((r) => setTimeout(r, ms));
      cancelAnimationFrame(raf); mo.disconnect(); collect();
      const sorted = [...frames].sort((a, b) => a - b); const base = sorted[Math.floor(sorted.length / 2)] || 16.7;
      const dropped = frames.filter((f) => f > base * 1.9).length;
      const anims = [...seen.entries()].map(([a, at]) => {
        const kf = a.effect?.getKeyframes?.() || []; const timing = a.effect?.getTiming?.() || {};
        const props = a.transitionProperty ? [a.transitionProperty] : [...new Set(kf.flatMap((k) => Object.keys(k).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p))))];
        const easing = a.transitionProperty ? timing.easing : (kf.find((k) => k.easing && k.easing !== 'linear')?.easing || timing.easing);
        return { el: label(a.effect?.target), pseudo: a.effect?.pseudoElement || undefined, kind: a.constructor.name.replace('Animation', '').toLowerCase() || 'waapi', name: a.animationName || undefined, props, duration: Math.round(+timing.duration || 0), easing, startedAt: Math.round(at), iterations: timing.iterations, size: a.effect?.target?.getElementsByTagName?.('*').length || 0 };
      });
      const flags = [];
      const tgt = target && (target.closest?.('button, a, [role=button], label, input') || target);
      const twin = (el) => { const key = (n) => n.tagName + '|' + (n.getAttribute?.('aria-label') || '') + '|' + (n.textContent || '').trim().slice(0, 80); const k = key(el); return addedEls.some((a) => a.isConnected && (key(a) === k || [...a.querySelectorAll(el.tagName)].some((d) => key(d) === k))); };
      // flag only when an equivalent element came back (a re-render) — a real delete is fine
      if (tgt && !tgt.isConnected && twin(tgt)) flags.push({ rule: 'replaced-node', msg: `The element you interacted with (${label(tgt)}) was removed and rebuilt — its transition can't play. Update attributes/classes on the existing node instead of re-rendering it.` });
      const animatedGone = removed.filter((n) => getComputedStyle(n).transitionDuration && n.matches?.('button, a, [role=button], .slot, .card, li'));
      if (removed.length > 5 && !flags.length) flags.push({ rule: 'replaced-node', msg: `${removed.length} elements were removed and re-added during the interaction — if this was a small state change, patch the DOM instead of re-rendering.` });
      for (const a of anims) {
        if (a.pseudo && /view-transition/.test(a.pseudo)) { if (a.duration > 900) flags.push({ rule: 'long', msg: `View transition ${a.pseudo} runs ${a.duration} ms.` }); continue; } // VT pseudo-elements animate size by design
        if (a.kind === 'cssanimation' && a.size > 20 && a.startedAt < 200) flags.push({ rule: 'replay', msg: `${a.el} (${a.size} descendants) replayed "${a.name || a.props.join(',')}" — a whole container re-entering for a small change reads as a flicker.` });
        if (a.props.some((p) => LAYOUT.test(p.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())))) flags.push({ rule: 'layout-prop', msg: `${a.el} animates ${a.props.join(', ')} — use transform/opacity/clip-path (or a View Transition / FLIP for size changes).` });
        if (/^ease-in$|cubic-bezier\(0\.4, 0, 1, 1\)/.test(a.easing || '')) flags.push({ rule: 'ease-in', msg: `${a.el} uses ease-in — it starts slow exactly when the user is watching.` });
        if (a.iterations !== Infinity && /^(ease|ease-out|ease-in-out)$/.test(a.easing || '') && a.duration >= 200) flags.push({ rule: 'weak-ease', msg: `${a.el} uses the built-in "${a.easing}" — use a spring token (linear(…)) for a natural, Apple-like settle.` });
        if (a.duration > 600 && a.iterations !== Infinity && !/linear/.test(a.easing || '') && !/spin|rotate/.test(a.name || '')) flags.push({ rule: 'long', msg: `${a.el} runs ${a.duration} ms — UI motion should feel done in ~300 ms (springs may settle longer).` });
      }
      if (dropped > Math.max(3, frames.length * 0.05)) flags.push({ rule: 'dropped-frames', msg: `${dropped} slow frames (>${Math.round(base * 1.9)} ms) during the interaction — check for layout-prop animation, big blur/backdrop-filter areas, or heavy JS on click.` });
      return { frames: frames.length, medianFrameMs: +base.toFixed(1), droppedFrames: dropped, nodesRemoved: removed.length, nodesAdded: added, animations: anims, flags, verdict: flags.length ? 'janky' : 'smooth' };
    },
  };
  return 'QuxiProbe ready';
})();
