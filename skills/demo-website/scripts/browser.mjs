// Startet Chromium über Playwright, auch wenn Paket oder Browser nicht dort liegen, wo Playwright sie erwartet.
// Für shots.mjs und für eigene Ablauf-Tests:  import { launchBrowser } from '<skill>/scripts/browser.mjs';
//                                            const browser = await launchBrowser();
// Playwright wird gesucht: per import, ab dem aktuellen Ordner, in PLAYWRIGHT_DIR (Ordner mit node_modules/playwright
// oder das Paket selbst), global (npm root -g). Passt die installierte Browser-Version nicht zur Playwright-Version,
// nimmt es den neuesten vorhandenen Chromium aus dem ms-playwright-Ordner (oder den Pfad aus BEX). Nie etwas herunterladen.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const dir = process.env.PLAYWRIGHT_DIR, tries = [[process.cwd(), 'playwright']];
  if (dir) tries.push([dir, 'playwright'], [dir, path.resolve(dir)]);
  try { const { execSync } = await import('node:child_process'); tries.push([execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), 'playwright']); } catch {}
  for (const [base, id] of tries) { try { return createRequire(path.join(base, 'noop.js'))(id); } catch {} }
  console.error('Playwright nicht gefunden. Aus einem Ordner mit node_modules/playwright starten, PLAYWRIGHT_DIR=<ordner> setzen\noder installieren: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

// Alle vorhandenen Chromium-Programme, neueste Version zuerst; Headless-Shell vor dem vollen Chromium
export function findChromium() {
  if (process.env.BEX) return [process.env.BEX];
  const home = process.env.HOME || process.env.USERPROFILE || '';
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
    path.join(home, '.cache', 'ms-playwright'), path.join(home, 'Library', 'Caches', 'ms-playwright')].filter(Boolean);
  const names = ['chrome-headless-shell.exe', 'chrome-headless-shell', 'headless_shell', 'chrome.exe', 'chrome',
    path.join('Chromium.app', 'Contents', 'MacOS', 'Chromium'), path.join('Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing')];
  const found = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    const dirs = fs.readdirSync(root).filter(n => /^chromium(_headless_shell)?-\d+$/.test(n))
      .sort((a, b) => (+b.split('-').pop() - +a.split('-').pop()) || (a.includes('headless') ? -1 : 1));
    for (const d of dirs) for (const sub of fs.readdirSync(path.join(root, d)))
      for (const f of names) { const e = path.join(root, d, sub, f); if (fs.existsSync(e)) found.push(e); }
  }
  return found;
}

export async function launchBrowser(options = {}) {
  const { chromium } = await loadPlaywright();
  let first;
  try { return await chromium.launch(options); } catch (e) { first = e; }
  for (const executablePath of findChromium()) {
    try { return await chromium.launch({ ...options, executablePath }); } catch {}
  }
  console.error('Kein passender Chromium gefunden. Einmal ausführen: npx playwright install chromium (oder BEX=<pfad zu chrome> setzen).');
  throw first;
}
