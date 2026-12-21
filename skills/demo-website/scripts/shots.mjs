// Screenshots einer Demo-Website im Demo-Modus, für die eigene Prüfung und das Übergabe-Paket.
// Aufruf: node shots.mjs <url ohne ?demo> <ausgabeordner> [seite1,seite2 ...]
// Playwright und Chromium findet browser.mjs (siehe dort). Ohne Fund: npm i -D playwright && npx playwright install chromium
// Seiten werden über data-go-Knöpfe geöffnet; vorher meldet sich, falls nötig, die erste Person der Schnellwahl an.
// Zusätzlich: echt_handy.png = Seite ohne ?demo bei 390x844, so wie sie auf einem echten Telefon aussieht.
import fs from 'node:fs';
import { launchBrowser } from './browser.mjs';
const [url, out = 'shots', list = ''] = process.argv.slice(2);
if (!url) { console.error('node shots.mjs <url> [ordner] [start,karte,...]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const pages = list ? list.split(',') : [];
const b = await launchBrowser();
for (const [dev, vp, dsf] of [['web', { width: 1440, height: 900 }, 2], ['mob', { width: 390, height: 844 }, 3]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: dev === 'mob', locale: 'de-DE' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${url}${url.includes('?') ? '&' : '?'}demo=${dev}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/${dev}_00_einstieg.png` });
  const login = p.locator('[data-login]').first();
  if (await login.count()) { await login.click(); await p.waitForTimeout(700); }
  for (const [i, pg] of pages.entries()) {
    const btn = p.locator(`[data-go="${pg}"]`).first();
    if (!(await btn.count())) { console.log(`${dev}: kein Knopf für ${pg}`); continue; }
    await btn.evaluate(el => el.click());
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${dev}_${String(i + 1).padStart(2, '0')}_${pg}.png` });
  }
  console.log(dev, errs.length ? 'FEHLER: ' + errs.join(' | ') : 'ohne Konsolenfehler');
  await ctx.close();
}
{ // Echtes Handy: ohne Demo-Parameter muss die App den Bildschirm füllen, ohne Hülle und ohne winzige Geräte
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'de-DE' });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/echt_handy.png` });
  const bar = await p.evaluate(() => { const e = document.querySelector('.bar'); return !!e && getComputedStyle(e).display !== 'none'; });
  const tiny = await p.evaluate(() => [...document.querySelectorAll('.device')].some(d => d.offsetParent && d.getBoundingClientRect().width < innerWidth * 0.9));
  console.log('echtes Handy', bar || tiny ? 'PROBLEM: Hülle sichtbar oder App nicht im Vollbild' : 'App im Vollbild');
  const hw = await p.evaluate(() => { const h = window.DEMO && window.DEMO.hinweis; return !h || document.body.innerText.includes(h); });
  if (!hw) console.log('echtes Handy PROBLEM: der Hinweis aus DEMO.hinweis ist am Handy nicht zu sehen');
  await ctx.close();
}
await b.close();
