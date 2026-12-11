/* Test zu w7.html (Auswahl), w7feedback.html („Welche Regel ist verletzt?“) und w7dialog.html (Spiel „Das leere Bett“).
 * Aufruf (im Repository-Ordner):  node tests/w7.test.js
 * Prüft: Auswahlseite, Sperre und Freischaltung, alle Enden des Spiels, Abbruch, Vorschau, Zufallsreihenfolge, Auswahl je Karte, Tipp, Abschluss,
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
  global.INHALTE = I; eval(fs.readFileSync(path.join(DOCS, 'w7dialog-inhalte.js'), 'utf8'));
  const U = I.w7feedback, D = I.w7dialog, KN = {}; D.knoten.forEach(n => { KN[n.nr] = n; });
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

  // Inhalt: nur die 6 Regeln für „Feedback geben“; keine, eine oder mehrere verletzt
  const REGELN = U.knoepfe.map(b => b.kuerzel).join('');
  pruefe(U.knoepfe.length === 6 && REGELN === 'PKBVIW' && U.keine.kuerzel === 'O', '6 Regeln und „alle eingehalten“');
  pruefe(U.karten.length === 12 && !JSON.stringify(U.karten).includes('Feedback annehmen'), '12 Karten, nur „Feedback geben“');
  for (const k of U.karten) {
    pruefe(k.richtig === 'O' || [...REGELN].filter(x => k.richtig.includes(x)).join('') === k.richtig, `Karte ${k.nummer}: Lösung in der Reihenfolge der Knöpfe`);
    pruefe(Array.isArray(k.erklaerung) && k.tipp, `Karte ${k.nummer}: Erklärung und Tipp`);
    // Signalwörter passen zur Lösung (siehe Kommentar in inhalte.js)
    pruefe(/(hätte man|man )/.test(k.text) === k.richtig.includes('I'), `Karte ${k.nummer}: „man“`);
    pruefe(/Du bist/.test(k.text) === k.richtig.includes('V'), `Karte ${k.nummer}: „Du bist“`);
    pruefe(/(musst du|Sag so)/.test(k.text) === k.richtig.includes('W'), `Karte ${k.nummer}: Befehl`);
    pruefe(/(schlecht|furchtbar|langweilig)/.test(k.text) === k.richtig.includes('B'), `Karte ${k.nummer}: Note`);
    pruefe(/[Ii]rgendetwas/.test(k.text) === k.richtig.includes('K'), `Karte ${k.nummer}: ungenau`);
    pruefe(/^„Mir hat/.test(k.text) === !k.richtig.includes('P'), `Karte ${k.nummer}: positiver Anfang`);
    pruefe(/(Kannst du .*\?“$|Beim nächsten Mal könntest du|Ich fände es gut, wenn)/.test(k.text) === !k.richtig.includes('W'), `Karte ${k.nummer}: Wunsch oder Bitte`);
    pruefe(!/wünsche mir/.test(k.text), `Karte ${k.nummer}: kein „Ich wünsche mir“ mehr`);
    pruefe(/(^|[ „])(ich|mir|mich) /i.test(k.text), `Karte ${k.nummer}: „ich“ oder „mir“ kommt vor`);
  }
  const zahl = n => U.karten.filter(k => (k.richtig === 'O' ? 0 : k.richtig.length) === n).length;
  pruefe(zahl(0) === 3 && zahl(1) === 4 && zahl(2) === 3 && zahl(3) === 2, '3 Karten ohne Fehler, 4 mit einem, 3 mit zwei, 2 mit drei');
  pruefe([...REGELN].every(x => U.karten.filter(k => k.richtig.includes(x)).length >= 2), 'jede Regel wird mindestens zweimal verletzt');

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
    pruefe((await page.textContent('#w7-schloss')) === '🔒' && !(await page.content()).includes('Noch ein Rollenspiel'), 'Spiel ist anfangs gesperrt, Rollenspiel ist weg');
    await bild(page, 'w7');
    await page.click('#w7-spiel'); await page.waitForSelector('#sf-gesperrt');
    pruefe(!(await page.$('#sf-start')) && await breit(page), 'Spielseite gesperrt, kein Start-Knopf');
    await bild(page, 'w7dialog_gesperrt');
    await page.click('#sf-gesperrt .knopf');
    await page.waitForSelector('.karte'); pruefe(page.url().endsWith('w7feedback.html'), 'Übung öffnet');
    const folge = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('kb2-notfall-w7feedback-folge')));
    const f1 = await folge();
    pruefe(await page.locator('.karte').count() === 12 && f1.length === 12, '12 Karten');
    pruefe((await page.locator('.karte .nummer').allInnerTexts()).join() === '1,2,3,4,5,6,7,8,9,10,11,12', 'Nummern 1–12 von oben nach unten');
    await page.reload(); pruefe((await folge()).join() === f1.join(), 'Reihenfolge bleibt nach dem Neuladen');
    pruefe(await breit(page), 'kein waagerechtes Scrollen');
    const karte = pos => page.locator('.karte').nth(pos);
    const herzenJetzt = () => page.locator('.herz:not(.herz-weg)').count();
    pruefe(U.herzen === 6 && await herzenJetzt() === 6, 'Start mit 6 Herzen');
    const knopf = (pos, ku) => karte(pos).locator(`[data-kuerzel="${ku}"]`);
    const pruefen = pos => karte(pos).locator('.pruefen');
    const loese = async (pos, folge) => { for (const x of folge) if (await knopf(pos, x).getAttribute('aria-pressed') !== 'true') await knopf(pos, x).click(); await pruefen(pos).click(); };
    pruefe(await karte(0).locator('.antwort').count() === 7 && await pruefen(0).isDisabled(), '6 Regeln und „alle eingehalten“, Prüfen erst nach einer Auswahl');
    await bild(page, 'w7feedback');
    await knopf(0, 'P').click(); await knopf(0, 'W').click();
    pruefe(await karte(0).locator('.ist-gewaehlt').count() === 2, 'zwei Regeln gewählt');
    await knopf(0, 'O').click(); pruefe(await karte(0).locator('.ist-gewaehlt').count() === 1, '„alle eingehalten“ schließt die Regeln aus');
    await knopf(0, 'K').click(); pruefe(await knopf(0, 'O').getAttribute('aria-pressed') === 'false', 'eine Regel schließt „alle eingehalten“ aus');
    await knopf(0, 'K').click(); pruefe(await pruefen(0).isDisabled(), 'abwählen geht');
    // Karte mit zwei Fehlern: nur einer gefunden
    const p5 = f1.indexOf(4); await knopf(p5, 'B').click(); await pruefen(p5).click();
    let t = await karte(p5).locator('.rueckmeldung').innerText();
    pruefe(t.includes('1 richtig gefunden') && t.includes('1 fehlt noch') && !t.includes('zu viel') && t.includes('Tipp'), 'Zwischenstand: 1 gefunden, 1 fehlt noch');
    pruefe(await pruefen(p5).isDisabled(), 'dieselbe Auswahl kann man nicht noch einmal prüfen');
    await karte(p5).scrollIntoViewIfNeeded(); await bild(page, 'w7feedback_tipp');
    pruefe(await herzenJetzt() === 5, 'ein Fehler kostet ein Herz');
    await page.reload(); await page.waitForSelector('.karte');
    pruefe(await herzenJetzt() === 5, 'Herzen bleiben nach dem Neuladen');
    pruefe(await knopf(p5, 'B').getAttribute('aria-pressed') === 'true', 'Auswahl bleibt nach dem Neuladen');
    await knopf(p5, 'W').click(); await knopf(p5, 'K').click(); await pruefen(p5).click();
    pruefe((await karte(p5).locator('.rueckmeldung').innerText()).includes('1 zu viel'), 'Zwischenstand: 1 zu viel');
    await knopf(p5, 'K').click(); await pruefen(p5).click();
    pruefe(await karte(p5).locator('.ist-richtig').count() === 2 && (await karte(p5).innerText()).includes('Besser:'), 'zwei Regeln richtig, Erklärung mit „Besser“');
    await karte(p5).scrollIntoViewIfNeeded(); await bild(page, 'w7feedback_richtig');
    for (let p = 0; p < 12; p++) if (p !== p5) await loese(p, U.karten[f1[p]].richtig);
    pruefe((await page.textContent('#fortschritt-text')).includes('12 von 12'), '12 von 12');
    pruefe((await page.locator('#merksatz-bereich').innerText()).includes('Das Wichtigste in Kürze'), 'Abschluss');
    await page.waitForTimeout(700); await bild(page, 'w7feedback_fertig');
    pruefe(await page.isVisible('#frei-start'), 'nach der Übung: Knopf „Zum Spiel“');
    await page.goto(basis + 'w7.html');
    pruefe((await page.textContent('#w7-schloss')) === '🔓' && await page.isVisible('#w7-haken'), 'Auswahlseite: Spiel ist offen');
    await bild(page, 'w7_offen');
    await page.click('#w7-spiel'); await page.waitForSelector('#sf-start');

    // ---------- Dialog-Spiel „Das leere Bett“ ----------
    const herzen = () => page.$$eval('.sf-herz:not(.sf-herz-leer)', l => l.length);
    const spiele = async weg => { for (const w of weg) {
      const nr = Number(w.slice(0, -1)), k = w.slice(-1);
      const t = await page.textContent('.sf-szene'); const soll = KN[nr].text.replace(/\*\*/g, '');
      pruefe(t.includes(soll.slice(0, 30)), `Szene ${nr} erwartet`);
      pruefe(!/SPIKES|NURSE|Setting|Naming|Perception/.test(await page.innerText('body')), `Szene ${nr}: keine Fachbegriffe im Gespräch`);
      await page.click(`.sf-antwort[data-k="${k}"]`);
      if (await page.$('#sf-weiter')) await page.click('#sf-weiter');
    } };
    pruefe((await page.textContent('h1')) === 'Das leere Bett' && await breit(page), 'Spiel: Titel');
    await bild(page, 'w7dialog_start', true);
    await page.click('#sf-start');
    pruefe(await herzen() === 1 && !(await page.$('.sf-treppe')), 'Start mit 1 Herz, keine Leiste mit Fachbegriffen');
    await bild(page, 'w7dialog_szene', true);
    await page.click('.sf-antwort[data-k="A"]'); pruefe(await herzen() === 2, '+1 Herz'); await bild(page, 'w7dialog_reaktion', true); await page.click('#sf-weiter');
    await spiele(['3A', '5A', '6A', '8A', '9A', '10A', '12A']);
    pruefe((await page.textContent('.weiter-titel')).includes('begleiten') && (await page.textContent('.sf-enden')).includes('1 von 3'), 'gutes Ende „besuch“');
    pruefe(await page.$$eval('.sf-pruef .sf-da', l => l.length) === 10, 'Prüfliste: 6 SPIKES-Schritte und 4 NURSE-Elemente');
    pruefe(await breit(page), 'Ende: kein waagerechtes Scrollen'); await bild(page, 'w7dialog_ende', true);
    await page.click('#sf-nochmal'); await spiele(['1A', '3A', '5A', '6A', '8A', '9D', '11E', '13A']);
    pruefe((await page.textContent('.weiter-titel')).includes('Familie'), 'gutes Ende „familie“');
    await page.click('#sf-nochmal'); await spiele(['1C', '2C', '4A', '14A', '5C', '6C', '7A', '8A', '9A', '10A', '12A']);
    pruefe((await page.textContent('.sf-offen-titel')).includes('gefehlt') && await page.$$eval('.sf-pruef .sf-fehlt', l => l.length) === 2, 'Invitation fehlt: kein gutes Ende trotz Herzen');
    pruefe((await page.textContent('.sf-enden')).includes('3 von 3'), 'alle drei Enden gefunden'); await bild(page, 'w7dialog_offen', true);
    await page.click('#sf-nochmal'); await spiele(['1A', '3A', '5A', '6A', '8C', '9D', '11A', '12A']);
    pruefe(!!(await page.$('.sf-offen')), 'nur 2 NURSE-Elemente: kein gutes Ende');
    await page.click('#sf-nochmal'); await page.click('.sf-antwort[data-k="B"]');
    pruefe(await page.isVisible('.sf-kollaps') && await page.isDisabled('#sf-neu'), 'grober Fehler am Anfang: Abbruch mit Pause'); await bild(page, 'w7dialog_abbruch', true);
    await page.goto(basis + 'w7feedback.html'); await page.waitForSelector('.karte');

    let anders = false; for (let v = 0; v < 4 && !anders; v++) { await page.click('#noch-einmal'); anders = (await folge()).join() !== f1.join(); }
    pruefe(anders, '„Noch einmal üben“ mischt neu');
    pruefe(!fehler.length, 'keine Fehler: ' + fehler.join(' | '));
    await ctx.close();
  }
  // ---------- Herzen: 6 Fehler → Pause und Neustart, das Spiel bleibt zu ----------
  {
    const ctx = await browser.newContext(handy); await vorbereiten(ctx, '');
    const page = await ctx.newPage();
    await page.goto(basis + 'w7feedback.html'); await page.waitForSelector('.karte');
    const folge = async () => page.evaluate(() => JSON.parse(sessionStorage.getItem('kb2-notfall-w7feedback-folge')));
    const f = await folge();
    const tippe = async (pos, wahl) => { const k = page.locator('.karte').nth(pos); for (const x of wahl) await k.locator(`[data-kuerzel="${x}"]`).click(); await k.locator('.pruefen').click(); };
    await tippe(0, U.karten[f[0]].richtig);
    for (let p = 1; p <= 5; p++) await tippe(p, 'PKBVIW');   // alle 6 Regeln ist nie richtig
    pruefe(await page.locator('.herz:not(.herz-weg)').count() === 1 && (await page.textContent('#fortschritt-text')).includes('1 von 12'), '5 Fehler: noch 1 Herz, Fortschritt bleibt');
    await page.locator('.karte').nth(5).scrollIntoViewIfNeeded(); await bild(page, 'w7feedback_einherz');
    await tippe(6, 'PKBVIW');
    pruefe((await page.textContent('#zu-schnell')).includes('Keine Herzen mehr') && (await page.textContent('#fortschritt-text')).includes('0 von 12'), '6. Fehler: Übung beginnt von vorn');
    pruefe(await page.locator('.herz:not(.herz-weg)').count() === 6 && await page.locator('.karte .antwort').first().isDisabled() && await page.locator('.ist-gewaehlt').count() === 0, 'wieder 6 Herzen, während der Pause gesperrt, nichts gewählt');
    await page.waitForTimeout(300); await bild(page, 'w7feedback_pause');
    await page.goto(basis + 'w7dialog.html'); pruefe(await page.isVisible('#sf-gesperrt'), 'ohne gelöste Übung bleibt das Spiel zu');
    await page.evaluate(() => localStorage.setItem('kb2-notfall-w7feedback-pause', JSON.stringify(Date.now() - 1)));
    await page.goto(basis + 'w7feedback.html'); await page.waitForSelector('.karte');
    pruefe(!(await page.locator('.karte .antwort').first().isDisabled()), 'nach der Pause geht es weiter');
    const g = await folge();
    for (let p = 0; p < 12; p++) if (p < 5) await tippe(p, 'PKBVIW');
    for (let p = 0; p < 12; p++) { const k = page.locator('.karte').nth(p), r = U.karten[g[p]].richtig;
      for (const x of 'PKBVIWO') if ((await k.locator(`[data-kuerzel="${x}"]`).getAttribute('aria-pressed') === 'true') !== r.includes(x)) await k.locator(`[data-kuerzel="${x}"]`).click();
      await k.locator('.pruefen').click(); }
    pruefe(await page.isVisible('#frei-start'), 'mit 5 Fehlern und einem Herz geschafft: Spiel öffnet sich, keine weitere Hürde');
    await ctx.close();
  }
  // ---------- Gesprächsbaum: alle Wege ----------
  {
    const gilt = (c, m) => !c || c.split('&').every(t => { t = t.trim(); return t[0] === '!' ? !m[t.slice(1)] : !!m[t]; });
    const enden = {}, szenen = new Set(); let kurz = 99;
    (function lauf(nr, h, m, bes, er, nu, tiefe) {
      if (tiefe > 14) throw new Error('zu lang: Szene ' + nr);
      szenen.add(nr);
      for (const a of KN[nr].antworten) {
        const h2 = a.wert > 0 ? Math.min(D.herzenMax, h + 1) : h + a.wert;
        if (h2 <= 0) continue;
        const m2 = Object.assign({}, m); (a.merke || []).forEach(x => { m2[x] = true; });
        const er2 = new Set([...er, ...(a.erreicht || [])]), nu2 = new Set([...nu, ...(a.nurse || [])]);
        m2.bereit = D.schritte.every(x => er2.has(x)) && nu2.size >= D.nurseNoetig;
        const f = Array.isArray(a.folge) ? a.folge.find(x => gilt(x.wenn, m2)).nach : a.folge;
        if (typeof f === 'string') { const e = f.slice(5); enden[e] = (enden[e] || 0) + 1; if (D.enden[e].gut) { kurz = Math.min(kurz, tiefe); if (!m2.bereit) enden.falschgut = 1; } continue; }
        const ein = (KN[f].vorher || []).find(x => gilt(x.wenn, m2) && !bes.includes(x.knoten)), z = ein ? ein.knoten : f;
        lauf(z, h2, m2, bes.concat(z), er2, nu2, tiefe + 1);
      }
    })(D.start, D.herzenStart, {}, [D.start], new Set(), new Set(), 1);
    pruefe(szenen.size === D.knoten.length, 'jede Szene ist erreichbar');
    pruefe(enden.besuch > 0 && enden.familie > 0 && enden.offen > 0 && !enden.falschgut, 'alle Enden erreichbar, gutes Ende nur mit SPIKES und 3× NURSE');
    pruefe(kurz === 8, 'kürzester guter Weg: 8 Szenen (' + kurz + ')');
    for (const n of D.knoten) for (const x of [n].concat(n.antworten)) if (x.bild) pruefe(fs.existsSync(path.join(DOCS, D.bilder, x.bild + '.jpg')), `Bild ${x.bild} gibt es`);
  }

  // ---------- Vorschau für Lehrkräfte, Anmeldung und Beamer-Anzeige ----------
  {
    const srv = await fortschrittsServer();
    const ctx = await browser.newContext(handy); await vorbereiten(ctx, SERVER); await ctx.route(SERVER + '/**', r => srv.route(r));
    const page = await ctx.newPage(); const fehler = []; page.on('pageerror', e => fehler.push(String(e)));
    await page.goto(basis + 'w7dialog.html?vorschau=1');
    await page.click('#sf-start'); await page.click('.sf-antwort[data-k="A"]');
    pruefe(await page.isVisible('.sf-vorschau') && srv.posts.length === 0, 'Vorschau: ohne Name, nichts wird gesendet');
    await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
    await page.evaluate(() => localStorage.setItem('kb2-notfall-spiel-frei', JSON.stringify({ w7feedback: Date.now() })));
    await page.goto(basis + 'w7dialog.html');
    await page.fill('#name-feld', 'Lena'); await page.check('input[name=klasse][value=k2]'); await page.click('#name-form button[type=submit]');
    await page.click('#sf-start');
    for (const k of ['A', 'A', 'A', 'B', 'A', 'A', 'A', 'A', 'A']) { await page.click(`.sf-antwort[data-k="${k}"]`); await page.click('#sf-weiter'); }
    await page.waitForTimeout(300);
    const p = srv.posts[srv.posts.length - 1];
    pruefe(p && p.raum === 'k2-kb2w7' && p.uebung === 'w7dialog' && p.geloest === 6 && p.gesamt === 6 && p.falsch.includes('6-B'), 'Meldung: Raum k2-kb2w7, 6/6, Fehler 6-B');
    const jetzt = Date.now();
    srv.setze('k2-kb2w7', 'Anna', { w7feedback: { geloest: 12, gesamt: 12, erster: 11, neu: 0, falsch: [], t: jetzt - 9e4, fertig: jetzt - 9e4 }, w7dialog: { geloest: 3, gesamt: 6, erster: 0, neu: 1, falsch: ['6-B'], t: jetzt } });
    srv.setze('k2-kb2w7', 'Murat', { w7feedback: { geloest: 12, gesamt: 12, erster: 9, neu: 0, falsch: ['5-B', '9-PK'], t: jetzt - 6e4, fertig: jetzt - 6e4 } });
    const l = await browser.newPage({ viewport: { width: 1280, height: 800 } }); l.on('pageerror', e => fehler.push(String(e)));
    await l.route('**/einstellungen.js', async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace(/serverAdresse: '[^']*'/, `serverAdresse: '${SERVER}'`) }); });
    await l.route(SERVER + '/**', r => srv.route(r));
    await l.goto(basis + 'lehrer-3bfp2-2-kb2w7.html'); await l.waitForSelector('.l-pille');
    const titel = await l.$$eval('.l-karte h2', x => x.map(e => e.textContent));
    pruefe(titel.length === 2 && titel[1] === 'Das leere Bett', 'Beamer: beide Aufgaben auf einer Seite');
    const listen = await l.$$eval('.l-karte', x => x.map(k => [...k.querySelectorAll('.l-pille')].map(e => e.textContent)));
    pruefe(listen[0].some(t => t.includes('Anna') && t.includes('🏆')) && listen[0].some(t => t.includes('Murat') && t.includes('🥇')), 'Beamer: Medaillen der Regel-Übung');
    pruefe(listen[1].some(t => t.includes('Lena') && t.includes('🏆')) && listen[1].some(t => t.includes('Anna') && t.includes('Stufe 3/6')), 'Beamer: eigene Medaillen im Spiel, Anna Stufe 3/6');
    pruefe((await l.textContent('.l-fuss')).includes('Das leere Bett'), 'Beamer: Legende für das Spiel');
    await bild(l, 'lehrer_w7', true);
    await l.click('.l-oft-knopf[data-uebung="w7feedback"]'); const bt = await l.$$eval('.l-b-antwort', x => x.map(e => e.textContent));
    pruefe(bt.length === 7 && bt[2].includes('bewertet') && bt[2].includes('1×'), 'Besprechen: 7 Antworten, gewählte Regel gezählt');
    await l.click('#l-b-auf'); pruefe(await l.$$eval('.l-b-loesung', x => x.length) === 2 && (await l.textContent('.l-b-erklaerung')).includes('Besser'), 'Besprechen: zwei Regeln als Lösung');
    await bild(l, 'lehrer_w7_besprechen');
    pruefe(!fehler.length, 'keine Fehler: ' + fehler.join(' | '));
    await ctx.close();
  }
  console.log(`${ok} Prüfungen bestanden, ${nok} fehlgeschlagen`);
  await browser.close(); s.close(); process.exit(nok ? 1 : 0);
})();
