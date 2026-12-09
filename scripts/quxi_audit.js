// Quxi UX audit — paste into a page (console, page.evaluate, or a browser tool's JS runner).
// Returns { viewport, counts, issues: [{level, rule, msg, el}] }. Levels: error > warn > info.
// Heuristic: it flags likely problems; judge each warn in context.
(() => {
  const issues = [];
  const add = (level, rule, msg, el) => issues.push({ level, rule, msg, el: el ? describe(el) : undefined });
  const describe = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    if (cls.length) s += '.' + cls.join('.');
    const t = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return t ? `${s} "${t}"` : s;
  };
  const vw = innerWidth, vh = innerHeight, mobile = vw < 768;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05;
  };
  const inViewport = (el) => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0 && r.left < vw && r.right > 0; };

  // ---- color helpers
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const pageBg = bgOf(document.body);

  // ---- document basics
  if (!document.documentElement.lang) add('warn', 'lang', '<html> has no lang attribute');
  if (!document.title.trim()) add('warn', 'title', 'Empty <title>');
  const vp = document.querySelector('meta[name=viewport]');
  if (!vp) add('error', 'viewport', 'No viewport meta tag');
  else if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vp.content)) add('error', 'zoom-disabled', 'Viewport disables zoom');
  const h1s = [...document.querySelectorAll('h1')].filter(visible);
  if (h1s.length !== 1) add('warn', 'h1', `Expected exactly one visible <h1>, found ${h1s.length}`);
  let last = 0;
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { const l = +h.tagName[1]; if (last && l > last + 1) add('warn', 'heading-skip', `Heading jumps h${last}→h${l}`, h); last = l; }
  if (!document.querySelector('a[href^="#"][class*=skip], a[href="#main"], a[href="#content"]')) add('info', 'skip-link', 'No "Skip to content" link found');
  if (!document.querySelector('main, [role=main]')) add('warn', 'landmark', 'No <main> landmark');

  // ---- interactive elements
  const interactive = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=link], [tabindex]:not([tabindex="-1"])')].filter(visible);
  const name = (el) => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.innerText) || el.innerText || el.value || el.title || [...el.querySelectorAll('img[alt],svg title')].map((i) => i.alt || i.textContent).join(' ') || '').trim();
  const generic = /^(submit|ok|click here|here|learn more|read more|more|continue|go|button)$/i;
  let small = 0;
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    const inlineLink = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li,td,dd,figcaption');
    const isField = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/checkbox|radio/.test(el.type);
    const viaLabel = [...(el.labels || [])].some((l) => { const b = l.getBoundingClientRect(); return b.width >= 24 && b.height >= 24; });
    if (!inlineLink && !viaLabel && (r.width < 24 || r.height < 24)) { if (small++ < 12) add('error', 'target-size', `Hit area ${Math.round(r.width)}×${Math.round(r.height)} px < 24 px`, el); }
    else if (!inlineLink && !isField && mobile && (r.width < 44 || r.height < 44) && el.matches('button, [role=button], nav a, [role=tab]')) add('warn', 'touch-target', `Touch target ${Math.round(r.width)}×${Math.round(r.height)} px < 44 px`, el);
    if (el.matches('button, a[href], [role=button], [role=tab]') && !name(el)) add('error', 'no-name', 'Interactive element has no accessible name', el);
    if (el.matches('button, [role=button]') && generic.test((el.innerText || '').trim())) add('warn', 'generic-label', `Vague label "${el.innerText.trim()}" — say what happens`, el);
    if (el.tagName === 'A' && /^(#|javascript:)/.test(el.getAttribute('href') || '') && (el.getAttribute('href') || '').length <= 1) add('warn', 'fake-link', 'Link with href="#" — use <button> for actions', el);
  }
  if (small > 12) add('error', 'target-size', `…and ${small - 12} more targets under 24 px`);

  // Clickable non-interactive elements
  for (const el of document.querySelectorAll('div[onclick], span[onclick], li[onclick]')) if (!el.getAttribute('role')) add('warn', 'div-button', 'Clickable element is not a button/link (no keyboard access)', el);

  // ---- forms
  for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]), select, textarea')) {
    if (!visible(el)) continue;
    const labelled = el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    if (!labelled) add('error', el.placeholder ? 'placeholder-as-label' : 'no-label', el.placeholder ? 'Placeholder used as the only label' : 'Form control without a label', el);
    const t = el.type;
    if (['email', 'tel', 'password', 'text'].includes(t) && !el.getAttribute('autocomplete') && /mail|phone|tel|name|pass|address|zip|postal|city|card/i.test((el.name || '') + (el.id || '') + t)) add('warn', 'autocomplete', 'Missing autocomplete attribute', el);
    if (mobile && parseFloat(getComputedStyle(el).fontSize) < 16 && !/checkbox|radio|range|color/.test(t)) add('warn', 'ios-zoom', 'Input font-size < 16 px zooms on iOS', el);
  }

  // ---- images
  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) add('error', 'img-alt', 'Image without alt', img);
    if (!img.getAttribute('width') && !img.getAttribute('height') && !getComputedStyle(img).aspectRatio.match(/\d/)) add('warn', 'img-dimensions', 'Image without width/height (layout shift)', img);
  }

  // ---- competing primary actions in first viewport
  const filled = interactive.filter((el) => el.matches('button, a, [role=button]') && !el.matches('[aria-pressed], [aria-selected], [aria-current], [aria-disabled="true"], :disabled') && inViewport(el)).filter((el) => {
    const c = parse(getComputedStyle(el).backgroundColor); return c && c.a > 0.5 && contrast(c, pageBg) >= 3;
  });
  const sizes = filled.map((el) => el.getBoundingClientRect()).filter((r) => r.width >= 60);
  if (sizes.length > 1) add('warn', 'competing-primary', `${sizes.length} high-contrast filled buttons in the first viewport — usually only one should win: ${filled.slice(0, 4).map(describe).join(' | ')}`);
  if (sizes.length === 0) add('info', 'no-primary', 'No high-contrast filled button in the first viewport — is the primary action obvious?');

  // ---- nav size
  for (const nav of document.querySelectorAll('nav')) { const n = [...nav.querySelectorAll('a, button')].filter(visible).length; if (n > 8) add('warn', 'nav-size', `Navigation shows ${n} items (Hick's law: aim ≤ 7)`, nav); }

  // ---- text contrast (sample)
  let low = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim().length > 2 ? 1 : 2 });
  const seen = new Set();
  while (walker.nextNode() && low < 8) {
    const el = walker.currentNode.parentElement; if (!el || seen.has(el) || !visible(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg) continue;
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
    const ratio = contrast(fg, bgOf(el)) * (fg.a < 1 ? fg.a : 1);
    if (ratio < need) { low++; add('warn', 'contrast', `Text contrast ≈${ratio.toFixed(2)}:1 < ${need}:1 (background estimated)`, el); }
  }


  // ---- cramped rows: text items in a flex/grid row that touch each other (e.g. label + amount)
  let cramped = 0;
  for (const box of document.querySelectorAll('body *')) {
    if (cramped >= 6) break;
    const cs = getComputedStyle(box);
    if (!/flex|grid/.test(cs.display) || !visible(box) || box.closest('[aria-hidden="true"]')) continue;
    const kids = [...box.children].filter((k) => visible(k) && k.innerText?.trim());
    for (let i = 1; i < kids.length; i++) {
      const tr = (k) => { const rg = document.createRange(); rg.selectNodeContents(k); return rg.getBoundingClientRect(); }; // measure the ink, not the box
      const a = tr(kids[i - 1]), b = tr(kids[i]);
      const sameLine = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      if (sameLine && b.left >= a.left && b.left - a.right < 6) { cramped++; add('warn', 'cramped', `Items nearly touch (${Math.round(b.left - a.right)} px gap) — add gap / allow wrapping`, box); break; }
    }
  }
  // ---- user-agent margins left on layout elements
  for (const el of document.querySelectorAll('figure, blockquote, dl, menu')) { const m = parseFloat(getComputedStyle(el).marginLeft); if (visible(el) && m >= 30) add('warn', 'ua-margin', `<${el.tagName.toLowerCase()}> keeps the browser's default ${m}px side margin`, el); }

  // ---- copy details
  const text = document.body.innerText;
  if (/\w\.\.\.(\s|$)/.test(text)) add('info', 'ellipsis', 'Three dots "..." found — use the ellipsis character "…"');

  // ---- motion: computed styles
  let allCount = 0, longCount = 0, easeIn = 0;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    const durs = cs.transitionDuration.split(',').map((d) => parseFloat(d) * (d.includes('ms') ? 1 : 1000));
    if (durs.some((d) => d > 0)) {
      // a global reduced-motion reset (`* { transition-duration: 1ms }`) makes untouched elements report `all` — ignore ≤1ms
      if (durs.some((d) => d > 1) && cs.transitionProperty.split(',').some((p) => p.trim() === 'all') && allCount++ < 5) add('error', 'transition-all', 'transition: all — list the properties you animate', el);
      // springs (linear() easings) settle long after they look finished — judge only bézier/keyword curves
      const tf = cs.transitionTimingFunction.split(/,(?![^(]*\))/);
      if (durs.some((d, i) => d > 500 && !/^\s*linear\(/.test(tf[i % tf.length] || '')) && longCount++ < 5) add('warn', 'long-transition', `Transition ${Math.max(...durs)} ms > 500 ms`, el);
      if (/(^|,\s*)ease-in(\s|,|$)|cubic-bezier\(0\.4,\s*0,\s*1,\s*1\)/.test(cs.transitionTimingFunction) && easeIn++ < 5) add('warn', 'ease-in', 'ease-in on UI motion — use a strong ease-out', el);
    }
  }

  // ---- motion: stylesheet rules
  let hasMotion = false, hasReduced = false, hasFocusVisible = false, killsOutline = false;
  let gradientText = false, gradients = 0;
  const walk = (rules, media) => { for (const r of rules) {
    if (r.media && r.cssRules) { if (/prefers-reduced-motion/.test(r.media.mediaText)) hasReduced = true; walk(r.cssRules, r.media.mediaText); continue; }
    if (!r.selectorText && r.cssRules) { walk(r.cssRules, media); continue; } // @supports, @layer, @keyframes…
    if (r.cssRules?.length) walk(r.cssRules, media); // CSS nesting
    const t = (r.style ? r.style.cssText : r.cssText) || '';
    if (/background-clip:\s*text|gradient\([^;]*\)[^;]*\btext\b/.test(t)) gradientText = true;
    if (/gradient\(/.test(t)) gradients++;
    if (/(transition|animation)\s*:/.test(t) && !/:\s*none/.test(t)) hasMotion = true;
    if (/scale\(0\)/.test(t)) add('warn', 'scale-zero', `scale(0) in "${r.selectorText}" — start from 0.95 + opacity 0`);
    if (/:hover/.test(r.selectorText || '') && /transform/.test(t) && !/hover:\s*hover/.test(media || '')) add('info', 'hover-ungated', `Hover motion not gated by (hover:hover) in "${r.selectorText}"`);
    if (/:focus-visible/.test(r.selectorText || '')) hasFocusVisible = true;
    if (/outline:\s*(none|0)/.test(t) && /:focus(?!-)/.test(r.selectorText || '')) killsOutline = true;
  } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) { add('info', 'css-cors', `Could not read stylesheet ${s.href}`); } }
  if (hasMotion && !hasReduced) add('error', 'reduced-motion', 'Transitions/animations exist but no prefers-reduced-motion rule');
  if (killsOutline && !hasFocusVisible) add('error', 'focus-ring', 'Focus outline removed without a :focus-visible replacement');
  if (!hasFocusVisible) add('info', 'focus-visible', 'No :focus-visible styles found — check keyboard focus is clearly visible');
  if (gradientText) add('warn', 'slop-gradient-text', 'Gradient-filled text (background-clip: text) — a common AI-template tell');
  if (gradients > 3) add('info', 'slop-gradients', `${gradients} gradient rules — make sure each one has a job`);
  if (easeIn > 5) add('warn', 'ease-in', `…and ${easeIn - 5} more elements with ease-in`);

  const order = { error: 0, warn: 1, info: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level]);
  const counts = issues.reduce((c, i) => (c[i.level]++, c), { error: 0, warn: 0, info: 0 });
  // ---- typography tells (see references/typography.md)
  {
    const DEFAULT = /^(inter|geist|roboto|open sans|poppins|montserrat|dm sans|plus jakarta sans|manrope|outfit|sora|lato|space grotesk|instrument serif|playfair display|fraunces|cormorant|eb garamond|kanit|prompt|noto sans thai)$/i;
    const first = (el) => el && getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/["']/g, '');
    const h = document.querySelector('h1, h2'), b = document.querySelector('main p, p, li') || document.body;
    const used = [...new Set([first(h), first(b)].filter(Boolean))].filter((f) => DEFAULT.test(f));
    if (used.length) add('warn', 'default-font', `Default "AI" font: ${used.join(', ')} — keep only if chosen for a reason specific to this product (write it in a comment), see references/typography.md`);
    const eyebrows = [...document.querySelectorAll('body *')].filter((el) => {
      if (!visible(el) || el.children.length > 1) return false; const cs = getComputedStyle(el);
      return cs.textTransform === 'uppercase' && parseFloat(cs.letterSpacing) >= parseFloat(cs.fontSize) * 0.06 && parseFloat(cs.fontSize) <= 14 && (el.textContent || '').trim().length > 2;
    });
    if (eyebrows.length >= 3) add('warn', 'eyebrow-labels', `${eyebrows.length} tiny uppercase tracked labels — an AI-template habit; let headings speak, keep at most one`, eyebrows[0]);
    for (const hd of document.querySelectorAll('h1, h2')) {
      const fam = getComputedStyle(hd).fontFamily, col = getComputedStyle(hd).color;
      const odd = [...hd.querySelectorAll('em, i, span, strong')].find((x) => { const c = getComputedStyle(x); return c.fontFamily !== fam || c.backgroundClip === 'text' || c.webkitBackgroundClip === 'text' || (c.color !== col && x.textContent.trim().split(/\s+/).length <= 3); });
      if (odd) { add('warn', 'accent-word', `Heading has a differently styled word ("${odd.textContent.trim().slice(0, 24)}") — classic AI hero pattern`, hd); break; }
    }
    let thaiLH = 0, thaiTr = 0;
    for (const el of document.querySelectorAll('p, li, h1, h2, h3, label, span, a, button')) {
      if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && /[\u0E00-\u0E7F]/.test(n.textContent))) continue;
      const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), lh = cs.lineHeight === 'normal' ? fs * 1.4 : parseFloat(cs.lineHeight);
      const multiline = el.getBoundingClientRect().height > lh * 1.5;
      if (multiline && lh / fs < (/^H\d$/.test(el.tagName) ? 1.3 : 1.55) && thaiLH++ < 3) add('warn', 'thai-line-height', `Thai text line-height ${(lh / fs).toFixed(2)} — tone marks need ≥1.6 for body, ≥1.3 for headings`, el);
      if (parseFloat(cs.letterSpacing) < 0 && thaiTr++ < 3) add('warn', 'thai-tracking', 'Negative letter-spacing on Thai text — never tighten Thai', el);
    }
  }
  // ---- AI-sounding copy: score clusters of tells, never a single word (see references/copy.md)
  {
    const t = (document.body.innerText || '').replace(/\s+/g, ' ');
    const words = Math.max(1, t.split(' ').length);
    const EN = /\b(delve[sd]?|delving|elevate[sd]?|unlock(?:s|ed)? (?:your|the)|unleash|empower(?:s|ing)?|supercharge|revolutioni[sz]e|seamless(?:ly)?|effortless(?:ly)?|cutting-edge|next-generation|best-in-class|world-class|leverag(?:e|ing)|utili[sz]e|harness|tapestry|testament|beacon|realm|vibrant|nestled|pivotal|game-?changer|all-in-one|look no further|fast-paced world|to the next level|it'?s (?:important|worth) (?:to note|noting)|whether you'?re)\b/gi;
    const TH = /(ยกระดับ|ปลดล็อก|พลิกโฉม|ครบวงจร|ไร้รอยต่อ|เหนือระดับ|ที่สุดแห่ง|มิติใหม่แห่ง|ตอบโจทย์ทุก|ในยุคดิจิทัล|ได้ทำการ|ทำการ(?:บันทึก|ชำระ|สมัคร|ลงทะเบียน|ยืนยัน|ส่ง)|ไม่ใช่แค่)/g;
    const hits = [...new Set([...(t.match(EN) || []), ...(t.match(TH) || [])].map((x) => x.toLowerCase()))];
    const notJust = (t.match(/\b(?:not just|not only)\b[^.]{0,80}\b(?:but|it'?s)\b/gi) || []).length;
    const rq = (t.match(/\b(?:Ready to|Want to|Looking for|Tired of)\b[^?.]{0,60}\?/g) || []).length;
    const dashes = (t.match(/—/g) || []).length, manyDashes = dashes > Math.max(3, words / 150);
    const bangs = (t.match(/!/g) || []).length;
    const parts = [...hits.slice(0, 8).map((h) => `"${h}"`)];
    if (notJust) parts.push(`"not just… but" ×${notJust}`);
    if (rq) parts.push(`rhetorical CTA ×${rq}`);
    if (manyDashes) parts.push(`${dashes} em dashes`);
    if (bangs > 2) parts.push(`${bangs} "!"`);
    const score = hits.length + notJust + rq + (manyDashes ? 1 : 0) + (bangs > 2 ? 1 : 0);
    if (score >= 2) add('warn', 'ai-copy', `Copy reads machine-written (${score} tells): ${parts.join(', ')} — rewrite with specifics (references/copy.md)`);
    else if (score === 1) add('info', 'ai-copy', `One copy tell: ${parts.join(', ')} — fine alone, check it's specific`);
  }
  return { viewport: `${vw}×${vh}`, counts, issues };
})();
