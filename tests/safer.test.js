/* Test des Dialog-Spiels „Das SAFER-Gespräch“ (safer.html) und seiner Lehrerseite (Playwright, Chromium, Handygröße).
 * Aufruf (im Repository-Ordner):  node tests/safer.test.js
 * Teil A: Gesprächsbaum (ohne Browser): jede Szene erreichbar, jeder Weg endet, alle drei Enden möglich.
 * Teil B: ohne Fortschrittsanzeige – Einleitung, Herzen (Start 1, höchstens 3), Treppe, drei Enden mit Rückblick,
 *         eingeschobene Szenen („Wer sind Sie?“, Störung im Flur), Abbruch mit 15 s Pause (auch nach Neuladen), kein Querscrollen.
 * Teil C: mit Fortschrittsanzeige – Name und Klasse, Meldungen an den nachgebildeten Server, Lehrerseite (✓ 🏁, Stufe, ↺,
 *         „kosteten oft Vertrauen“, Besprechen mit den Antworten der Szene). */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const SERVER = 'https://fortschritt.test';

function webserver() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(DOCS, p);
      if (!f.startsWith(DOCS) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      let inhalt = fs.readFileSync(f);
      if (p === '/einstellungen.js') inhalt = Buffer.from(String(inhalt).replace(/serverAdresse: '[^']*'/, `serverAdresse: '${global.TESTSERVER || ''}'`));
      res.writeHead(200, { 'Content-Type': TYPEN[path.extname(f)] || 'application/octet-stream' });
      res.end(inhalt);
    }).listen(0, () => ok(s));
  });
}
const fortschrittsServer = require('./server-nachbau');

(async () => {
  global.INHALTE = {};
  eval(fs.readFileSync(path.join(DOCS, 'safer-inhalte.js'), 'utf8'));
  const U = global.INHALTE.safer;
  const KN = {}; U.knoten.forEach(n => { KN[n.nr] = n; });
  let ok = 0, nok = 0;
  const pruefe = (bed, text) => { if (bed) ok++; else { nok++; console.log('  ✗ ' + text); } };

  // ---------- Teil A: Gesprächsbaum ----------
  console.log('Teil A: Gesprächsbaum');
  const gilt = (b, m) => !b || b.split('&').every(t => { t = t.trim(); const neg = t[0] === '!'; const v = !!m[neg ? t.slice(1) : t]; return neg ? !v : v; });
  const st = { enden: {}, besucht: new Set(), antworten: new Set(), max: 0 };
  (function lauf(nr, h, m, bes, tiefe) {
    if (tiefe > 40) throw new Error('Schleife bei Szene ' + nr);
    st.besucht.add(nr);
    for (const a of KN[nr].antworten) {
      st.antworten.add(nr + '-' + a.k);
      const h2 = a.wert > 0 ? Math.min(U.herzenMax, h + 1) : (a.wert < 0 ? h - 1 : h);
      const m2 = Object.assign({}, m); (a.merke || []).forEach(x => { m2[x] = true; });
      if (h2 <= 0) continue;
      const f = Array.isArray(a.folge) ? (a.folge.find(x => gilt(x.wenn, m2)) || {}).nach : a.folge;
      if (typeof f === 'string') { st.enden[f] = (st.enden[f] || 0) + 1; st.max = Math.max(st.max, tiefe + 1); continue; }
      if (!KN[f]) pruefe(false, `Szene ${nr}${a.k}: Folge ${f} gibt es`);
      const ein = (KN[f].vorher || []).filter(x => gilt(x.wenn, m2) && !bes.includes(x.knoten))[0];
      const ziel = ein ? ein.knoten : f;
      lauf(ziel, h2, m2, bes.concat([ziel]), tiefe + 1);
    }
  })(U.start, U.herzenStart, {}, [U.start], 0);
  pruefe(U.knoten.every(n => st.besucht.has(n.nr)), 'jede Szene erreichbar');
  pruefe(U.knoten.every(n => n.antworten.every(a => st.antworten.has(n.nr + '-' + a.k))), 'jede Antwort wählbar');
  pruefe(['ende:stabil', 'ende:weiter', 'ende:offen'].every(e => st.enden[e] > 0), 'alle drei Enden erreichbar');
  pruefe(st.max <= 16, 'höchstens 16 Entscheidungen bis zum Ende (' + st.max + ')');
  pruefe(U.knoten.every(n => n.antworten.some(a => a.wert > 0) && n.antworten.length >= 3), 'jede Szene: mind. 3 Antworten, eine hilfreiche');

  const s = await webserver();
  const basis = `http://127.0.0.1:${s.address().port}/`;
  const browser = await chromium.launch();

  function beobachte(page, fehler, erlaubt) {
    page.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) fehler.push(m.text()); });
    page.on('response', r => { if (r.status() === 404 && !/favicon\.ico$/.test(r.url())) fehler.push('404: ' + r.url()); });
    page.on('pageerror', e => fehler.push(String(e)));
    page.on('request', r => { if (!r.url().startsWith(basis) && !(erlaubt && r.url().startsWith(erlaubt))) fehler.push('fremde Anfrage: ' + r.url()); });
  }
  const herzen = page => page.$$eval('.sf-herz:not(.sf-herz-leer)', l => l.length);
  const treppe = page => page.$$eval('.sf-stufe-voll', l => l.map(x => x.textContent).join(''));
  async function waehle(page, nr, k) {
    const text = await page.textContent('.sf-szene');
    pruefe(text.includes(KN[nr].text.replace(/\*\*/g, '').slice(0, 25)), `Szene ${nr} wird gezeigt (vor Antwort ${k})`);
    await page.click(`.sf-antwort[data-k="${k}"]`);
  }
  async function weiter(page) { await page.click('#sf-weiter'); }
  async function spiele(page, schritte) { for (const [nr, k] of schritte) { await waehle(page, nr, k); if (await page.$('#sf-weiter')) await weiter(page); } }

  // ---------- Teil B: ohne Fortschrittsanzeige ----------
  console.log('Teil B: Spiel ohne Fortschrittsanzeige');
  global.TESTSERVER = '';
  const kontext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await kontext.newPage();
  const fehler = [];
  beobachte(page, fehler);
  await page.goto(basis + 'safer.html');
  pruefe((await page.textContent('h1')) === 'Das SAFER-Gespräch', 'Titel');
  pruefe(await page.isVisible('#sf-start'), 'Einleitung mit Start-Knopf');
  pruefe((await page.textContent('.sf-regeln')).includes('1 Herz'), 'Regeln nennen 1 Herz');
  await page.screenshot({ path: path.join(__dirname, 'handy-safer-start.png'), fullPage: true });
  await page.click('#sf-start');
  pruefe(await herzen(page) === 1, 'Start mit 1 Herz');
  pruefe((await page.$$('.sf-antwort')).length === 3, 'Szene 1: drei Antworten');
  await page.screenshot({ path: path.join(__dirname, 'handy-safer-szene.png') });
  // Weg 1: stabil
  await waehle(page, 1, 'A');
  pruefe(await page.isVisible('.sf-r-plus'), 'hilfreiche Antwort: grüne Reaktion');
  pruefe(!(await page.textContent('.sf-reaktion')).match(/richtig|falsch/i), 'Reaktion ohne „richtig/falsch“');
  pruefe(await herzen(page) === 2, '+1 Herz');
  pruefe((await treppe(page)) === 'S', 'Treppe: S erreicht');
  await page.screenshot({ path: path.join(__dirname, 'handy-safer-reaktion.png') });
  await weiter(page);
  await spiele(page, [[3, 'A'], [4, 'A']]);
  pruefe(await herzen(page) === 3, 'höchstens 3 Herzen');
  await waehle(page, 6, 'A');
  pruefe((await page.textContent('.sf-badge')).includes('schon 3'), 'bei vollen Herzen: Hinweis „schon 3“');
  await weiter(page);
  pruefe(!(await page.textContent('.sf-szene')).includes('wer sind Sie'), 'vorgestellt: keine Rückfrage „Wer sind Sie?“');
  await spiele(page, [[8, 'B']]);
  pruefe(await herzen(page) === 2, 'grober Fehler: −1 Herz');
  await spiele(page, [[9, 'A'], [11, 'A'], [12, 'A'], [13, 'A'], [15, 'A']]);
  pruefe(await page.isVisible('.weiter'), 'Ende „stabil“ erreicht');
  pruefe((await page.textContent('.sf-enden')).includes('1 von 3'), 'Gefundene Enden: 1 von 3');
  pruefe((await page.$$('.sf-rueckblick li')).length === 10, 'Rückblick mit 10 Entscheidungen');
  pruefe((await page.$$('.sf-rb-minus')).length === 1, 'Rückblick markiert den Fehler');
  pruefe(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'kein waagerechtes Scrollen (Ende)');
  await page.screenshot({ path: path.join(__dirname, 'handy-safer-ende.png'), fullPage: true });
  // Weg 2: Weitervermittlung (Neustart ohne Pause, direkt Szene 1)
  await page.click('#sf-nochmal');
  pruefe(await page.isVisible('.sf-szene') && await herzen(page) === 1, 'Noch einmal: Szene 1 mit 1 Herz');
  await spiele(page, [[1, 'A'], [3, 'A'], [4, 'A'], [6, 'A'], [8, 'A'], [11, 'A'], [12, 'D'], [14, 'A'], [16, 'A']]);
  pruefe((await page.textContent('.weiter-titel')).includes('weitere Hilfe'), 'Ende „Weitervermittlung“');
  pruefe((await page.textContent('.sf-enden')).includes('2 von 3'), 'Gefundene Enden: 2 von 3');
  // Weg 3: Alkohol übergangen → „zu schnell fertig“ mit passendem Hinweis
  await page.click('#sf-nochmal');
  await spiele(page, [[1, 'A'], [3, 'A'], [4, 'A'], [6, 'A'], [8, 'A'], [11, 'A'], [12, 'D'], [14, 'B'], [15, 'A']]);
  pruefe(await page.isVisible('.sf-offen'), 'Ende „zu schnell fertig“');
  pruefe((await page.textContent('.sf-hinweis')).includes('Warnzeichen'), 'Hinweis: Alkohol-Warnzeichen übergangen');
  pruefe((await page.textContent('.sf-enden')).includes('3 von 3'), 'alle Enden gefunden');
  // Weg 4: Flur – eingeschobene Szenen 7 („Wer sind Sie?“) und 10 (Störung)
  await page.click('#sf-nochmal');
  await spiele(page, [[1, 'C'], [2, 'C'], [3, 'A'], [4, 'A'], [6, 'A']]);
  pruefe((await page.textContent('.sf-szene')).includes('wer sind Sie'), 'nicht vorgestellt: Szene „Wer sind Sie?“ eingeschoben');
  await spiele(page, [[7, 'A'], [8, 'A']]);
  pruefe((await page.textContent('.sf-szene')).includes('Wäschewagen'), 'noch im Flur: Störung eingeschoben');
  await spiele(page, [[10, 'A']]);
  pruefe((await page.textContent('.sf-szene')).includes('versprochen'), 'Merker „anrufen“: Zusatz in Szene 11');
  // Weg 5: Abbruch mit Pause (neuer Durchgang von vorn)
  await page.evaluate(() => { sessionStorage.clear(); localStorage.removeItem('kb2-notfall-safer-pause'); });
  await page.reload();
  await page.click('#sf-start');
  await waehle(page, 1, 'B');
  pruefe(await page.isVisible('.sf-kollaps'), '1 Herz + grober Fehler: sofort Abbruch (streng)');
  pruefe((await page.textContent('.sf-kollaps')).includes('Nach Hause?'), 'Abbruch zeigt die Reaktion');
  pruefe(await page.isDisabled('#sf-neu'), 'Neustart gesperrt');
  pruefe(/\(1[45] s\)/.test(await page.textContent('#sf-neu')), 'Countdown 15 s im Knopf');
  await page.screenshot({ path: path.join(__dirname, 'handy-safer-abbruch.png'), fullPage: true });
  await page.reload();
  pruefe(await page.isVisible('.sf-kollaps') && await page.isDisabled('#sf-neu'), 'Neuladen kürzt die Pause nicht ab');
  await page.evaluate(() => localStorage.setItem('kb2-notfall-safer-pause', JSON.stringify(Date.now() - 1)));
  await page.waitForTimeout(700);
  pruefe(!(await page.isDisabled('#sf-neu')), 'nach der Pause: Neustart frei');
  await page.click('#sf-neu');
  pruefe(await page.isVisible('.sf-szene') && await herzen(page) === 1, 'Neustart: Szene 1 mit 1 Herz');
  pruefe(fehler.length === 0, 'keine Fehler in der Konsole: ' + fehler.join(' | '));
  await kontext.close();

  // ---------- Teil C: mit Fortschrittsanzeige und Lehrerseite ----------
  console.log('Teil C: Fortschrittsanzeige und Lehrerseite');
  global.TESTSERVER = SERVER;
  const srv = await fortschrittsServer();
  const k2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await k2.route(SERVER + '/**', r => srv.route(r));
  const p2 = await k2.newPage();
  const f2 = [];
  beobachte(p2, f2, SERVER);
  await p2.goto(basis + 'safer.html');
  pruefe(await p2.isVisible('#name-feld'), 'Namenseingabe');
  await p2.fill('#name-feld', 'Lena');
  await p2.check('input[name=klasse][value=k2]');
  await p2.click('#name-form button[type=submit]');
  await p2.waitForSelector('#sf-start');
  await p2.click('#sf-start');
  await spiele(p2, [[1, 'A'], [3, 'B'], [4, 'A'], [6, 'A'], [8, 'A'], [11, 'A'], [12, 'A'], [13, 'A'], [15, 'A']]);
  await p2.waitForTimeout(300);
  const letzte = srv.posts[srv.posts.length - 1];
  pruefe(letzte && letzte.raum === 'k2-ab4' && letzte.uebung === 'safer', 'Meldung an Raum k2-ab4, Übung safer');
  pruefe(letzte && letzte.geloest === 5 && letzte.gesamt === 5 && letzte.erster === 1, 'gutes Ende: 5/5, 1 Ende gefunden');
  pruefe(letzte && letzte.falsch.includes('3-B'), 'Fehler „3-B“ gemeldet');
  // zweite Person: Abbruch
  srv.setze('k2-ab4', 'Murat K.', { safer: { geloest: 2, gesamt: 5, erster: 0, neu: 1, falsch: ['3-B', '1-B'], t: Date.now() } });
  srv.setze('k2-ab4', 'Anna', { safer: { geloest: 5, gesamt: 5, erster: 2, neu: 0, falsch: [], t: Date.now() - 60000, fertig: Date.now() - 60000 } });
  const l = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await l.route(SERVER + '/**', r => srv.route(r));
  const fl = [];
  beobachte(l, fl, SERVER);
  await l.goto(basis + 'lehrer-3bfp2-2-ab4.html');
  await l.waitForSelector('.l-pille');
  const pillen = await l.$$eval('.l-pille', x => x.map(e => e.textContent));
  pruefe(pillen.some(t => t.includes('Lena') && t.includes('✓ 🏁1')), 'Lehrerseite: Lena ✓ 🏁1');
  pruefe(pillen.some(t => t.includes('Anna') && t.includes('🏆')), 'Lehrerseite: Anna (zuerst fertig) 🏆');
  pruefe(pillen.some(t => t.includes('Murat') && t.includes('Stufe 2/5') && t.includes('↺')), 'Lehrerseite: Murat Stufe 2/5 ↺');
  pruefe((await l.textContent('.l-karte h2')) === 'Das SAFER-Gespräch', 'Lehrerseite: Titel der Übung');
  pruefe((await l.textContent('.l-oft')).includes('Szene 3 · 2×'), 'Lehrerseite: Szene 3 hat 2× Vertrauen gekostet');
  pruefe((await l.textContent('.l-fuss')).includes('Enden gefunden'), 'Lehrerseite: Legende für das Spiel');
  await l.screenshot({ path: path.join(__dirname, 'lehrer-safer.png'), fullPage: true });
  await l.click('.l-oft-knopf');
  const b = await l.textContent('.l-besprechen');
  pruefe(b.includes('Szene 3') && b.includes('Beruhigen Sie sich') === false && b.includes('beruhigen Sie sich erst mal'), 'Besprechen: Antworten der Szene 3');
  pruefe(b.includes('2× gewählt'), 'Besprechen: Anzahl gewählt');
  await l.click('#l-b-auf');
  pruefe((await l.textContent('.l-b-erklaerung')).includes('Grundbedürfnisse'), 'Besprechen: Auflösen zeigt die Erklärung');
  await l.screenshot({ path: path.join(__dirname, 'lehrer-safer-besprechen.png') });
  pruefe(f2.length === 0 && fl.length === 0, 'keine Fehler: ' + f2.concat(fl).join(' | '));

  await browser.close();
  s.close();
  console.log(`\n${ok} Prüfungen bestanden, ${nok} fehlgeschlagen`);
  process.exit(nok ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
