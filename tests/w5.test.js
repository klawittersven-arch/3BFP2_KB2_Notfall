// Schnelltest der Woche-5-Spiele (Tresor, Weiche) ohne Server
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const DOCS = path.join(__dirname, '..', 'docs');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
(async () => {
  global.window = {};
  eval(fs.readFileSync(path.join(DOCS, 'inhalte.js'), 'utf8') + ';global.I = INHALTE;');
  const s = await new Promise(ok => { const sv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(DOCS, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPEN[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(0, () => ok(sv)); });
  const basis = `http://127.0.0.1:${s.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await ctx.route('**/einstellungen.js', async route => { const a = await route.fetch(); let t = await a.text(); t = t.replace(/serverAdresse: '[^']*'/, "serverAdresse: ''").replace(/sperreNachFehlerSekunden: \d+/, 'sperreNachFehlerSekunden: 0').replace(/zuSchnell: \{ fehler: \d+/, 'zuSchnell: { fehler: 0'); await route.fulfill({ response: a, body: t }); });
  const page = await ctx.newPage();
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  let ok = 0, nok = 0; const pruefe = (b, t) => { if (b) ok++; else { nok++; console.log('  ✗ ' + t); } };
  // ---- Tresor ----
  await page.goto(basis + 'w5tresor.html'); await page.evaluate(() => sessionStorage.clear()); await page.reload();
  const U = I.w5tresor;
  await page.screenshot({ path: '/tmp/app_tresor_start.png', fullPage: false });
  // erste Karte (in DOM-Reihenfolge nach Mischen) – falsch antworten, dann richtig
  const karten = page.locator('.karte');
  pruefe(await karten.count() === U.karten.length, 'Tresor: Kartenzahl');
  for (let n = 0; n < U.karten.length; n++) {
    const el = karten.nth(n);
    const text = await el.locator('.karte-text').innerText();
    const k = U.karten.find(x => text.includes(x.text.slice(0, 30)));
    if (n === 0) { // absichtlich falsch: 'O' wenn nicht O, sonst F
      const falsch = k.richtig === 'O' ? 'F' : 'O';
      await el.locator(`.antwort[data-kuerzel="${falsch}"]`).click(); await el.locator('.pruefen').click();
      pruefe((await el.locator('.rueckmeldung').innerText()).includes('Alarm'), 'Tresor: Alarm bei falsch');
      await page.waitForTimeout(150);
      await page.screenshot({ path: '/tmp/app_tresor_alarm.png' });
      await el.locator(`.antwort[data-kuerzel="${falsch}"]`).click(); // abwählen
    }
    for (const c of k.richtig.split('')) await el.locator(`.antwort[data-kuerzel="${c}"]`).click();
    await el.locator('.pruefen').click();
    const rm = await el.locator('.rueckmeldung').innerText();
    pruefe(rm.includes(k.richtig === 'O' ? 'Tresor offen' : 'Richtig erkannt'), 'Tresor: Rückmeldung Karte ' + k.nummer);
    if (n === 1) { await el.scrollIntoViewIfNeeded(); await page.screenshot({ path: '/tmp/app_tresor_geloest.png' }); }
  }
  pruefe(await page.locator('.merksatz').isVisible(), 'Tresor: Merksatz sichtbar');
  pruefe((await page.locator('.serie').innerText()).includes('in Folge'), 'Tresor: Serie angezeigt');
  // ---- Weiche ----
  await page.goto(basis + 'w5weiche.html'); await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); }); await page.reload();
  const W = I.w5weiche; const kw = page.locator('.karte');
  await page.screenshot({ path: '/tmp/app_weiche_start.png' });
  for (let n = 0; n < W.karten.length; n++) {
    const el = kw.nth(n);
    const text = await el.locator('.karte-text').innerText();
    const k = W.karten.find(x => text.includes(x.text.slice(0, 40)));
    if (n === 0) { const falsch = k.richtig === 'JA' ? 'UNAUF' : 'JA'; await el.locator(`.antwort[data-kuerzel="${falsch}"]`).click(); pruefe((await el.locator('.rueckmeldung').innerText()).includes('Tipp'), 'Weiche: Tipp bei falsch'); }
    await el.locator(`.antwort[data-kuerzel="${k.richtig}"]`).click();
    await page.waitForTimeout(1300);
    const rm = await el.locator('.rueckmeldung').innerText();
    pruefe(rm.includes(k.richtig === 'JA' ? 'Freie Fahrt' : 'hält an Weiche'), 'Weiche: Rückmeldung Karte ' + k.nummer);
    const halt = await el.locator('.gleis').evaluate(g => getComputedStyle(g).getPropertyValue('--halt').trim());
    pruefe(halt === String(k.richtig === 'JA' ? 3 : ['UNAUF','EINHOL','WILLE'].indexOf(k.richtig)), 'Weiche: Zugposition Karte ' + k.nummer + ' = ' + halt);
    if (n < 2) { await el.scrollIntoViewIfNeeded(); await page.screenshot({ path: `/tmp/app_weiche_geloest${n}.png` }); }
  }
  pruefe(await page.locator('.merksatz').isVisible(), 'Weiche: Merksatz sichtbar');
  const breit = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  pruefe(!breit, 'kein waagerechtes Scrollen');
  pruefe(fehler.length === 0, 'keine JS-Fehler: ' + fehler.join(' | '));
  console.log(`ok ${ok}, fehlgeschlagen ${nok}`);
  await browser.close(); s.close();
})();
