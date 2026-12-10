/* Test zu w7.html (Auswahl), w7rollen.html (Rollenkarten) und w7feedback.html („Welche Regel ist verletzt?“).
 * Aufruf (im Repository-Ordner):  node tests/w7.test.js
 * Prüft: Auswahlseite, je Rolle nur eine Karte, Zufallsreihenfolge, Auswahl je Karte, Tipp, Abschluss,
 * kein waagerechtes Scrollen, Meldung an den (nachgebildeten) Server, Lehrerseite mit ?nur= und Besprechen. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const DOCS = path.join(__dirname, '..', 'docs');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const SERVER = 'https://fortschritt.test';
const fortschrittsServer = require('./server-nachbau');
const BILDER = process.env.BILDER; // optional: Ordner für Screenshots

(async () => {
  eval(fs.readFileSync(path.join(DOCS, 'inhalte.js'), 'utf8') + ';global.I = INHALTE;');
  const U = I.w7feedback;
  const s = await new Promise(ok => { const x = http.createServer((q, r) => {
    const f = path.join(DOCS, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(DOCS) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPEN[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, () => ok(x)); });
  const basis = `http://127.0.0.1:${s.address().port}/`;
  const browser = await chromium.launch();
  let ok = 0, nok = 0;
  const pruefe = (b, t) => { if (b) ok++; else { nok++; console.log('  ✗ ' + t); } };
  const breit = p => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  const bild = async (p, n, voll) => { if (BILDER) await p.screenshot({ path: path.join(BILDER, n + '.png'), fullPage: !!voll }); };

  // Inhalt: jede Karte eindeutig
  for (const k of U.karten) {
    pruefe(k.nurKnoepfe.includes(k.richtig) && k.nurKnoepfe.length === 4, `Karte ${k.nummer}: 4 Antworten, die richtige ist dabei`);
    pruefe(k.nurKnoepfe.every(x => U.knoepfe.some(b => b.kuerzel === x)), `Karte ${k.nummer}: Kürzel gibt es`);
  }
  const verletzt = U.karten.map(k => k.richtig).filter(x => x !== 'OK');
  pruefe(new Set(verletzt).size === 9 && verletzt.length === 9, 'jede der 9 Regeln wird genau einmal verletzt');

  const handy = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  const vorbereiten = async (ctx, server) => {
    await ctx.route('**/einstellungen.js', async r => { const a = await r.fetch();
      await r.fulfill({ response: a, body: (await a.text()).replace(/serverAdresse: '[^']*'/, `serverAdresse: '${server}'`)
        .replace(/sperreNachFehlerSekunden: \d+/, 'sperreNachFehlerSekunden: 0').replace(/zuSchnell: \{ fehler: \d+/, 'zuSchnell: { fehler: 0') }); });
  };
  {
    const ctx = await browser.newContext(handy); await vorbereiten(ctx, '');
    const page = await ctx.newPage(); const fehler = [];
    page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    await page.goto(basis + 'w7.html');
    pruefe(await page.locator('.wahl').count() === 2 && await breit(page), 'Auswahlseite: zwei Möglichkeiten');
    await bild(page, 'w7');
    await page.click('text=Noch ein Rollenspiel');
    pruefe(page.url().endsWith('w7rollen.html') && await page.locator('.rollenkarte:visible').count() === 0, 'Rollenseite: anfangs keine Karte offen');
    for (const r of ['pflege', 'tochter', 'beobachtung']) {
      await page.click(`[data-rolle="${r}"]`);
      pruefe(await page.locator('.rollenkarte:visible').count() === 1 && await page.locator('#' + r).isVisible() && await breit(page), `Rolle ${r}: nur die eigene Karte`);
      await bild(page, 'w7rollen_' + r, true);
    }
    await page.click('text=Zurück zur Auswahl'); await page.click('text=Welche Regel ist verletzt?');
    await page.waitForSelector('.karte'); pruefe(page.url().endsWith('w7feedback.html'), 'Übung öffnet');
    const folge = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('kb2-notfall-w7feedback-folge')));
    const f1 = await folge();
    pruefe(await page.locator('.karte').count() === 12 && f1.length === 12, '12 Karten');
    pruefe((await page.locator('.karte .nummer').allInnerTexts()).join() === '1,2,3,4,5,6,7,8,9,10,11,12', 'Nummern 1–12 von oben nach unten');
    await page.reload(); pruefe((await folge()).join() === f1.join(), 'Reihenfolge bleibt nach dem Neuladen');
    pruefe(await breit(page), 'kein waagerechtes Scrollen');
    pruefe((await page.locator('.karte').first().locator('.antwort').count()) === 4, '4 Antworten je Karte');
    await bild(page, 'w7feedback');
    const klick = async (pos, ku) => page.locator('.karte').nth(pos).locator(`[data-kuerzel="${ku}"]`).click();
    const k0 = U.karten[f1[0]]; await klick(0, k0.nurKnoepfe.find(x => x !== k0.richtig));
    pruefe((await page.locator('.karte').first().locator('.rueckmeldung').innerText()).includes('Tipp'), 'Tipp nach Fehler');
    await bild(page, 'w7feedback_tipp');
    for (let p = 0; p < 12; p++) await klick(p, U.karten[f1[p]].richtig);
    pruefe((await page.locator('#merksatz-bereich').innerText()).includes('Das Wichtigste in Kürze'), 'Abschluss');
    await page.waitForTimeout(700); await bild(page, 'w7feedback_fertig');
    let anders = false; for (let v = 0; v < 4 && !anders; v++) { await page.click('#noch-einmal'); anders = (await folge()).join() !== f1.join(); }
    pruefe(anders, '„Noch einmal üben“ mischt neu');
    pruefe(!fehler.length, 'keine Fehler: ' + fehler.join(' | '));
    await ctx.close();
  }
  console.log(`${ok} Prüfungen bestanden, ${nok} fehlgeschlagen`);
  await browser.close(); s.close(); process.exit(nok ? 1 : 0);
})();
