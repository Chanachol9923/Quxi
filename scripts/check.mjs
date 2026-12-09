#!/usr/bin/env node
// Quxi check: screenshot a page at desktop + mobile with true device emulation and run quxi_audit.js on each.
// Needs Node >= 22 (built-in WebSocket) and Chrome or Edge. No npm installs.
//
//   node check.mjs <url-or-html-path> <out_dir> [--name page] [--sizes 1440x900,390x844] [--reduced-motion]
//
// Writes <out_dir>/<name>-<w>x<h>.png and <name>-<w>x<h>.audit.json, prints a summary.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? (args.splice(i, 1), true) : false; };
const name = opt('--name', 'page');
const sizes = opt('--sizes', '1440x900,390x844').split(',').map((s) => s.split('x').map(Number));
const reduced = flag('--reduced-motion');
const [target, outDir] = args;
if (!target || !outDir) { console.error('usage: node check.mjs <url-or-path> <out_dir> [--name n] [--sizes WxH,...] [--reduced-motion]'); process.exit(1); }
const url = /^(https?|file):/.test(target) ? target : pathToFileURL(resolve(target)).href;
mkdirSync(outDir, { recursive: true });
const audit = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'quxi_audit.js'), 'utf8');

const candidates = [process.env.QUXI_BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'].filter(Boolean);
const exe = candidates.find((c) => existsSync(c));
if (!exe) { console.error('No Chrome/Edge found; set QUXI_BROWSER.'); process.exit(1); }

const profile = mkdtempSync(join(tmpdir(), 'quxi-'));
const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank']);
const wsUrl = await new Promise((ok, bad) => {
  let buf = ''; const t = setTimeout(() => bad(new Error('browser did not start')), 20000);
  proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
});
const ws = new WebSocket(wsUrl);
await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
let id = 0; const pending = new Map(); const waiters = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { const { ok, bad } = pending.get(msg.id); pending.delete(msg.id); msg.error ? bad(new Error(msg.error.message)) : ok(msg.result); }
  else if (msg.method) for (const w of [...waiters]) if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.ok(msg.params); }
});
const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { const i = ++id; pending.set(i, { ok, bad }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const once = (method, ms = 15000) => new Promise((ok) => { const w = { method, ok }; waiters.push(w); setTimeout(() => ok(null), ms); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, s);
  if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
  for (const [w, h] of sizes) {
    const mobile = w < 768;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile }, s);
    await send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }, s);
    await send('Emulation.setUserAgentOverride', { userAgent: mobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
      : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' }, s);
    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url }, s);
    await loaded; await sleep(1200);
    const shot = await send('Page.captureScreenshot', { format: 'png' }, s);
    const base = join(outDir, `${name}-${w}x${h}`);
    writeFileSync(base + '.png', Buffer.from(shot.data, 'base64'));
    const overflow = await send('Runtime.evaluate', { expression: 'document.documentElement.scrollWidth - innerWidth', returnByValue: true }, s);
    const r = await send('Runtime.evaluate', { expression: audit, returnByValue: true }, s);
    const report = r.result.value || { error: r.exceptionDetails?.text };
    if (overflow.result.value > 1) { report.issues.unshift({ level: 'error', rule: 'h-overflow', msg: `Page is ${overflow.result.value}px wider than the viewport (horizontal scroll)` }); report.counts.error++; }
    writeFileSync(base + '.audit.json', JSON.stringify(report, null, 2));
    results.push({ size: `${w}x${h}`, png: resolve(base + '.png'), counts: report.counts, top: report.issues.filter((i) => i.level !== 'info').slice(0, 8).map((i) => `${i.level}: ${i.rule} — ${i.msg}${i.el ? ' @ ' + i.el : ''}`) });
  }
} finally {
  try { await send('Browser.close'); } catch {}
  ws.close(); setTimeout(() => { try { proc.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 500);
}
console.log(JSON.stringify(results, null, 2));
