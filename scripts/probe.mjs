#!/usr/bin/env node
// Quxi motion check: load a page, then for each step click a selector (or run JS) inside QuxiProbe and report smoothness.
// Needs Node >= 22 and Chrome or Edge.
//
//   --shot <file.png> saves a screenshot after the steps; --report "<js expression>" prints its value after the steps (for functional checks)
//   node probe.mjs <url-or-html-path> <out_dir> --steps "click:.slot[data-hour='18'] ; click:#bar-btn ; js:document.querySelector('x').focus()" [--sizes 390x844] [--wait 900]
//
// Writes <out_dir>/probe.json and prints a verdict per step.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? (args.splice(i, 1), true) : false; };
const name = opt('--name', 'probe');
const stepsArg = opt('--steps', '');
const wait = +opt('--wait', '900');
const sizes = opt('--sizes', '390x844').split(',').map((s) => s.split('x').map(Number));
const reduced = flag('--reduced-motion');
const [target, outDir] = args;
if (!target || !outDir) { console.error('usage: node check.mjs <url-or-path> <out_dir> [--name n] [--sizes WxH,...] [--reduced-motion]'); process.exit(1); }
const url = /^(https?|file):/.test(target) ? target : pathToFileURL(resolve(target)).href;
mkdirSync(outDir, { recursive: true });
const probeSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'motion_probe.js'), 'utf8');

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
  const [w, h] = sizes[0]; const mobile = w < 768;
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile }, s);
  const loaded = once('Page.loadEventFired'); await send('Page.navigate', { url }, s); await loaded; await sleep(1200);
  await send('Runtime.evaluate', { expression: probeSrc }, s);
  for (const step of stepsArg.split(/\s;\s*(?=(?:click|js):)/).map((x) => x.trim()).filter(Boolean)) {
    const [kind, ...rest] = step.split(':'); const arg = rest.join(':');
    const action = kind === 'click' ? `document.querySelector(${JSON.stringify(arg)}).click()` : arg;
    const expr = `(async () => { const el = ${kind === 'click' ? `document.querySelector(${JSON.stringify(arg)})` : 'null'}; if (${kind === 'click'} && !el) return { error: 'not found: ' + ${JSON.stringify(arg)} }; QuxiProbe.start(el); ${action}; return await QuxiProbe.stop(${wait}); })()`;
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s);
    const rep = r.result.value || { error: r.exceptionDetails?.exception?.description || 'eval failed' };
    results.push({ step, ...rep });
  }
  const shot = opt('--shot', '');
  if (shot) { await sleep(600); const { data } = await send('Page.captureScreenshot', { format: 'png' }, s); writeFileSync(join(outDir, shot), Buffer.from(data, 'base64')); console.log('SHOT ' + join(outDir, shot)); }
  const reportExpr = opt('--report', '');
  if (reportExpr) { const r = await send('Runtime.evaluate', { expression: `(async () => (${reportExpr}))()`, awaitPromise: true, returnByValue: true }, s); console.log('REPORT ' + JSON.stringify(r.result.value ?? r.exceptionDetails?.exception?.description)); }
} finally {
  try { await send('Browser.close'); } catch {}
  ws.close(); setTimeout(() => { try { proc.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 500);
}
writeFileSync(join(outDir, name + '.json'), JSON.stringify(results, null, 2));
for (const r of results) console.log(`${r.verdict || 'ERROR'}  ${r.step}  | dropped=${r.droppedFrames} removed=${r.nodesRemoved} anims=${r.animations?.length}${r.error ? ' | ' + r.error : ''}${(r.flags || []).map((f) => '\n    - ' + f.rule + ': ' + f.msg).join('')}`);
