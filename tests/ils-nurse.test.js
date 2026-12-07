/* Test des ILS-Quiz „Empathisch reagieren mit NURSE“ (docs/ils-nurse.html) in Handygröße (360 px).
 * Aufruf (im Repository-Ordner):  node tests/ils-nurse.test.js
 * Prüft: Startfrage, „Zu schnell“-Hinweis, Herzen und Tipp, Pause nach dem letzten Herz (auch nach Neuladen),
 * vollständigen Durchlauf, Musterlösung mit PDF-Link, „schon geschafft“ beim erneuten Öffnen,
 * zufällige Reihenfolge, kein waagerechtes Scrollen, keine Anfragen an fremde Server. */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
let fehler = 0;
function pruefe(bed, text) { console.log((bed ? '✓ ' : '✗ ') + text); if (!bed) fehler++; }

function webserver() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(DOCS, p);
      if (!f.startsWith(DOCS) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPEN[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}

// Zeiten für den Test verkürzen (die echte Seite bleibt unverändert)
async function schnell(page, pauseSek) {
  await page.evaluate((p) => {
    ILS.lesezeit = { grundMs: 0, jeZeichenMs: 0, hoechstensMs: 0 };
    ILS.sperreNachFehlerSekunden = 0;
    ILS.pauseNachHerzenSekunden = p;
  }, pauseSek);
}

// Text des richtigen bzw. eines falschen Knopfs auf der aktuellen Karte
async function knopfText(page, richtig) {
  return page.evaluate((richtig) => {
    const id = document.querySelector('.karte').getAttribute('data-karte');
    const k = ILS.karten.find(x => x.id === id);
    if (k.art === 'nurse') {
      const b = ILS.nurseKnoepfe.find(x => richtig ? x.wert === k.richtig : x.wert !== k.richtig);
      return b.text;
    }
    return k.optionen.find(o => richtig ? o.richtig : !o.richtig).text;
  }, richtig);
}
async function tippe(page, richtig) {
  const t = await knopfText(page, true);
  const knoepfe = page.locator('.karte .antwort:not([disabled])');
  const n = await knoepfe.count();
  for (let i = 0; i < n; i++) {
    const b = knoepfe.nth(i);
    const passt = (await b.textContent()).trim() === t;
    if (passt === richtig) { await b.click(); return; }
  }
  throw new Error('Knopf nicht gefunden: ' + t);
}

(async () => {
  const server = await webserver();
  const basis = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const fremd = [];
  page.on('request', r => { if (!r.url().startsWith(basis)) fremd.push(r.url()); });
  const jsFehler = [];
  page.on('pageerror', e => jsFehler.push(e.message));

  await page.goto(basis + 'ils-nurse.html');
  const anzahl = await page.evaluate(() => ILS.karten.length);

  // Startfrage
  pruefe(await page.locator('#start-ja').isVisible(), 'Startfrage mit „Ja – Quiz starten“');
  await page.click('#start-nein');
  pruefe(await page.locator('.noch-nicht').isVisible(), '„Noch nicht“ zeigt den Hinweis, zuerst die Aufgaben zu lösen');
  await page.click('#start-ja');
  pruefe(await page.locator('.situation').isVisible(), 'Situation (Herr Novak) wird vor dem Quiz gezeigt');
  await page.click('#los');
  pruefe(await page.locator('.karte').count() === 1, 'eine Karte auf einmal');
  pruefe((await page.locator('.herzen-reihe').textContent()).split('❤️').length - 1 === 3, '3 Herzen zu Beginn');
  pruefe((await page.locator('.herz-text').textContent()).includes('Karte 1 von ' + anzahl), 'Anzeige „Karte 1 von ' + anzahl + '“');

  // Zu schnell
  await tippe(page, false);
  pruefe(await page.locator('.lese-hinweis').isVisible(), '„Zu schnell!“-Hinweis bei sofortigem Tippen');
  pruefe((await page.locator('.herzen-reihe').textContent()).split('❤️').length - 1 === 3, 'zu schnelles Tippen kostet kein Herz');

  // falsch → Herz weg + Tipp, dann richtig → Erklärung + Weiter
  await schnell(page, 1);
  await page.waitForTimeout(5100); // Lesezeit der ersten Karte (höchstens 5 s) abwarten
  await tippe(page, false);
  pruefe((await page.locator('.herzen-reihe').textContent()).split('❤️').length - 1 === 2, 'falsche Antwort kostet ein Herz');
  pruefe((await page.locator('.rueckmeldung.falsch').textContent()).includes('Tipp:'), 'Tipp nach falscher Antwort (ohne Lösung)');
  await tippe(page, true);
  pruefe(await page.locator('.rueckmeldung.richtig').isVisible(), 'Erklärung nach richtiger Antwort');
  await page.click('#weiter');
  pruefe((await page.locator('.herz-text').textContent()).includes('Karte 2 von'), 'Weiter → Karte 2');

  // alle Herzen weg → Pause, auch nach Neuladen
  await page.evaluate(() => { ILS.pauseNachHerzenSekunden = 8; });
  await tippe(page, false);
  await tippe(page, false);
  await page.waitForSelector('#neu-starten', { timeout: 6000 });
  pruefe(await page.locator('#neu-starten').isDisabled(), 'nach dem letzten Herz: Pause vor dem Neustart');
  await page.evaluate(() => localStorage.setItem('ils-nurse-geschafft-pause-bis', String(Date.now() + 1500)));
  await page.reload();
  pruefe(await page.locator('#neu-starten').isVisible(), 'Neuladen kürzt die Pause nicht ab');
  await page.waitForFunction(() => !document.querySelector('#neu-starten').disabled, null, { timeout: 5000 });
  await schnell(page, 1);
  await page.click('#neu-starten');
  pruefe((await page.locator('.herzen-reihe').textContent()).split('❤️').length - 1 === 3, 'Neustart mit 3 Herzen');

  // vollständiger Durchlauf
  const reihenfolge = [];
  for (let i = 0; i < anzahl; i++) {
    reihenfolge.push(await page.locator('.karte').getAttribute('data-karte'));
    await tippe(page, true);
    await page.click('#weiter');
  }
  pruefe(new Set(reihenfolge).size === anzahl, 'jede Karte kommt genau einmal');
  pruefe(await page.locator('.geschafft').isVisible(), '„Geschafft!“ nach der letzten Karte');
  await page.click('#zur-loesung');
  const pdf = await page.locator('.pdf-knopf').first().getAttribute('href');
  pruefe(/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/.test(pdf), 'PDF-Knopf verlinkt die Musterlösung in Drive');
  pruefe(await page.locator('.loesung-tabelle').count() === 2, 'Musterlösung mit Tabellen zu Aufgabe 1 und 2');
  pruefe((await page.locator('.loesung').textContent()).includes('So prüfen Sie Ihre Antwort'), 'Bewertungssatz zu 3.1');
  const breit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  pruefe(breit, 'kein waagerechtes Scrollen in der Musterlösung (360 px)');
  await page.screenshot({ path: '/tmp/ils-loesung.png', fullPage: true });

  // erneut öffnen → schon geschafft
  await page.reload();
  pruefe((await page.locator('.start-box h2').textContent()).includes('schon geschafft'), 'beim erneuten Öffnen: „schon geschafft“ mit Weg zur Lösung');

  // zufällige Reihenfolge
  const anfaenge = new Set();
  for (let v = 0; v < 6; v++) {
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.click('#start-ja'); await page.click('#los');
    anfaenge.add(await page.locator('.karte').getAttribute('data-karte'));
  }
  pruefe(anfaenge.size > 1, 'Reihenfolge ist zufällig (' + anfaenge.size + ' verschiedene erste Karten in 6 Starts)');

  pruefe(fremd.length === 0, 'keine Anfragen an fremde Server' + (fremd.length ? ': ' + fremd.join(', ') : ''));
  pruefe(jsFehler.length === 0, 'keine JavaScript-Fehler' + (jsFehler.length ? ': ' + jsFehler.join(' | ') : ''));

  await browser.close();
  server.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen` : '\nAlle Prüfungen bestanden');
  process.exit(fehler ? 1 : 0);
})();
