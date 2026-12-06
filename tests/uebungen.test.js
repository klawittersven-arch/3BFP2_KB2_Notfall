/* Automatischer Test aller Übungen in Handygröße und der Lehrerseiten (Playwright, Chromium).
 * Aufruf (im Repository-Ordner):  node tests/uebungen.test.js
 * Teil A: Übungen ohne Fortschrittsanzeige (serverAdresse leer) – Tipp, Zusammenfassung,
 *         Durchklicken, Zurücksetzen, kein waagerechtes Scrollen, keine fremden Anfragen.
 * Teil B: mit Fortschrittsanzeige – Namenseingabe mit Klassenwahl, Senden des Fortschritts (nachgebildeter Server).
 * Teil C: Lehrerseiten je Klasse – Anzeige der Namen und Zahlen, Besprechen, Entfernen, Leeren.
 * Teil D: Schutz gegen Durchklicken – Sperre nach Fehler, Neustart bei zu schnellen Fehlern, ↺ auf der Lehrerseite.
 * Teil E: ab3a ohne Belohnungsspiel; dann die Spiel-Technik (im Test zu ab3a dazugeschaltet) – Freischaltung, Spiel,
 *         Bestleistung auf der Lehrerseite neben dem Namen.
 * In Teil A–C sind Sperre und Neustart ausgeschaltet (sonst würden die schnellen Testklicks sie auslösen). */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const SERVER = 'https://fortschritt.test';
const IDS = ['ab1a', 'ab1b', 'ab2a', 'ab2c', 'ab2d', 'ab3a', 'kb2ab02', 'kb2ab03', 'kb2ab04', 'kb2ab05', 'kb2ab06', 'kb2ab07', 'kb2ab08', 'kb2ab09'];

// einstellungen.js für die Tests anpassen: Serveradresse und (optional) Schutz gegen Durchklicken ausschalten
function einstellungen(text, server, schutz) {
  text = text.replace(/serverAdresse: '[^']*'/, `serverAdresse: '${server}'`);
  if (!schutz) {
    text = text.replace(/sperreNachFehlerSekunden: \d+/, 'sperreNachFehlerSekunden: 0')
      .replace(/zuSchnell: \{ fehler: \d+/, 'zuSchnell: { fehler: 0');
  }
  return text;
}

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

// Nachgebildeter Server mit der echten Worker-Logik
const fortschrittsServer = require('./server-nachbau');

(async () => {
  global.window = {};
  eval(fs.readFileSync(path.join(DOCS, 'inhalte.js'), 'utf8') + ';global.I = INHALTE;');
  const s = await webserver();
  const basis = `http://127.0.0.1:${s.address().port}/`;
  const browser = await chromium.launch();
  let ok = 0, nok = 0;
  const pruefe = (bed, text) => { if (bed) ok++; else { nok++; console.log('  ✗ ' + text); } };

  function beobachte(page, fehler, erlaubt) {
    page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    page.on('pageerror', e => fehler.push(String(e)));
    page.on('request', r => { if (!r.url().startsWith(basis) && !(erlaubt && r.url().startsWith(erlaubt))) fehler.push('fremde Anfrage: ' + r.url()); });
  }

  /* ---------------- Teil A: Übungen ohne Fortschrittsanzeige ---------------- */
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    // Teil A prüft die Übungen ohne Server – die eingetragene Adresse wird hier geleert.
    await ctx.route('**/einstellungen.js', async route => {
      const antwort = await route.fetch();
      const text = einstellungen(await antwort.text(), '', false);
      await route.fulfill({ response: antwort, body: text });
    });
    const page = await ctx.newPage();
    const fehler = [];
    beobachte(page, fehler);
    for (const id of IDS) {
      const U = I[id];
      await page.goto(basis + id + '.html');
      await page.evaluate(() => sessionStorage.clear());
      await page.reload();
      pruefe(await page.locator('#name-bereich').isHidden(), `${id}: ohne Server keine Namenseingabe`);
      const karten = page.locator('.karte');
      pruefe(await karten.count() === U.karten.length, `${id}: Anzahl Karten`);
      pruefe(!(await page.locator('#merksatz-bereich').isVisible()), `${id}: Zusammenfassung anfangs verborgen`);
      pruefe(!(await page.content()).includes(U.merksatz.slice(0, 40)), `${id}: Zusammenfassung steht nicht vorab im Text`);
      pruefe(!(await page.locator('.karte-text').first().innerText()).includes('*'), `${id}: keine Sternchen im Kartentext (fett/kursiv umgesetzt)`);
      const bereich = page.locator('#merksatz-bereich');

      const k0 = U.karten[0];
      const falsch0 = U.knoepfe.map(b => b.kuerzel).find(k => ![].concat(k0.richtig).includes(k));
      await karten.nth(0).locator(`button[data-kuerzel="${falsch0}"]`).click();
      pruefe((await karten.nth(0).locator('.rueckmeldung').innerText()).includes('Tipp'), `${id}: Tipp nach falscher Antwort`);

      for (let i = 0; i < U.karten.length; i++) {
        const r = [].concat(U.karten[i].richtig)[0];
        await karten.nth(i).locator(`button[data-kuerzel="${r}"]`).click();
      }
      pruefe(await bereich.isVisible(), `${id}: Zusammenfassung sichtbar`);
      pruefe((await bereich.innerText()).includes('Das Wichtigste in Kürze'), `${id}: Zusammenfassung erscheint (bei 1 Fehler)`);
      pruefe((await bereich.innerText()).includes(U.danach.replace(/\*\*/g, '').slice(0, 25)), `${id}: Hinweis, wie es weitergeht`);
      const nr = U.titel.split(':')[0];
      pruefe(await page.locator('.weiter').first().isVisible() && (await page.locator('.weiter').innerText()).includes(nr + ' abgeschlossen!'), `${id}: Kasten „${nr} abgeschlossen!“ steht oben`);
      const vorMerksatz = await page.evaluate(() => { const w = document.querySelector('.weiter'), m = document.querySelector('.abschluss .merksatz'); return !!(w && m && (w.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      pruefe(vorMerksatz, `${id}: Weiter-Hinweis steht vor der Zusammenfassung`);

      // Zweite richtige Antwort (wo vorhanden) wird ebenfalls akzeptiert
      const mehrfach = U.karten.findIndex(k => Array.isArray(k.richtig) && k.richtig.length > 1);
      if (mehrfach >= 0) {
        await page.click('#noch-einmal');
        const zweite = U.karten[mehrfach].richtig[1];
        await karten.nth(mehrfach).locator(`button[data-kuerzel="${zweite}"]`).click();
        pruefe(await karten.nth(mehrfach).locator('.ist-richtig').count() === 1 &&
          (await karten.nth(mehrfach).locator('.rueckmeldung').innerText()).includes(U.karten[mehrfach].erklaerung[zweite].replace(/\*\*/g, '').slice(0, 20)),
          `${id}: zweite richtige Antwort bei Karte ${U.karten[mehrfach].nummer} mit eigener Erklärung`);
        for (let i = 0; i < U.karten.length; i++) {
          if (i === mehrfach) continue;
          await karten.nth(i).locator(`button[data-kuerzel="${[].concat(U.karten[i].richtig)[0]}"]`).click();
        }
      }
      await page.reload();
      pruefe((await page.locator('#fortschritt-text').innerText()).startsWith(`${U.karten.length} von`), `${id}: Stand nach Neuladen erhalten`);
      await page.click('#noch-einmal');
      pruefe((await page.locator('#fortschritt-text').innerText()).startsWith('0 von'), `${id}: Zurücksetzen`);

      if (U.herzen) {
        // Übung mit Herzen: der letzte Fehler startet neu – Karten bleiben 15 s gesperrt (auch nach Neuladen)
        pruefe((await page.locator('.herz-leiste .herz:not(.herz-weg)').count()) === U.herzen && /15 Sekunden Pause/.test(await page.locator('.herz-leiste').innerText()),
          `${id}: ${U.herzen} Herzen, Hinweis auf 15 Sekunden Pause`);
        let fehlerZahl = 0;
        for (let i = 0; i < U.karten.length && fehlerZahl < U.herzen; i++) {
          const falsch = U.knoepfe.map(x => x.kuerzel).find(b => ![].concat(U.karten[i].richtig).includes(b));
          await karten.nth(i).locator(`button[data-kuerzel="${falsch}"]`).click();
          fehlerZahl++;
        }
        const hinweisText = await page.locator('#zu-schnell').innerText();
        pruefe(/Keine Herzen mehr/.test(hinweisText) && /in 1[45] Sekunden neu beginnen/.test(hinweisText) &&
          await karten.nth(0).locator('button[data-kuerzel]').first().isDisabled() && (await page.locator('#fortschritt-text').innerText()).startsWith('0 von'),
          `${id}: ${U.herzen}. Fehler → von vorn, Karten 15 s gesperrt (Countdown)`);
        await page.reload();
        pruefe(await karten.nth(0).locator('button[data-kuerzel]').first().isDisabled() && /Keine Herzen mehr/.test(await page.locator('#zu-schnell').innerText()),
          `${id}: Neuladen kürzt die Pause nicht ab`);
      } else {
      for (let i = 0; i < U.karten.length; i++) {
        const richtige = [].concat(U.karten[i].richtig);
        for (const b of U.knoepfe.map(x => x.kuerzel)) {
          if (richtige.includes(b)) continue;
          const btn = karten.nth(i).locator(`button[data-kuerzel="${b}"]`);
          if (await btn.isEnabled()) await btn.click();
        }
        await karten.nth(i).locator(`button[data-kuerzel="${richtige[0]}"]`).click();
      }
      pruefe((await bereich.innerText()).includes('nicht einfach durchklicken'), `${id}: Durchklicken erkannt`);
      }
      pruefe(await page.locator('a[href]').count() === 0, `${id}: keine Links zu anderen Seiten`);
      const breit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      pruefe(breit, `${id}: kein waagerechtes Scrollen bei 360 px`);
      const ueberlapp = await page.evaluate(() => {
        const b = [...document.querySelectorAll('.karte')[0].querySelectorAll('.antwort')].map(x => x.getBoundingClientRect());
        for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
          const a = b[i], c = b[j];
          if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) return true;
        }
        return false;
      });
      pruefe(!ueberlapp, `${id}: Antwortknöpfe überlappen nicht`);
      await page.screenshot({ path: path.join(__dirname, `handy-${id}.png`), fullPage: false });
      await page.click('#noch-einmal');
    }
    await page.goto(basis + 'index.html');
    pruefe(await page.locator('a[href]').count() === 0, 'Startseite: keine Links zu den Übungen');
    pruefe((await page.locator('main').innerText()).includes('QR-Code'), 'Startseite: Hinweis auf den QR-Code');
    await page.goto(basis + 'lehrer-3bfp2-2-ab1.html');
    pruefe((await page.locator('#l-inhalt').innerText()).includes('Noch nicht eingerichtet'), 'Lehrerseite ohne Server: Hinweis zur Einrichtung');
    pruefe(fehler.length === 0, 'Teil A: keine Konsolenfehler / fremden Anfragen: ' + fehler.join(' | '));
    await ctx.close();
  }

  /* ---------------- Teil B: Namenseingabe mit Klassenwahl und Fortschritt senden ---------------- */
  const fs1 = await fortschrittsServer();
  async function kontextMitServer(optionen, schutz) {
    const ctx = await browser.newContext(optionen);
    await ctx.route('**/einstellungen.js', async route => {
      const antwort = await route.fetch();
      const text = einstellungen(await antwort.text(), SERVER + '/', !!schutz);
      await route.fulfill({ response: antwort, body: text });
    });
    await ctx.route(SERVER + '/**', r => fs1.route(r));
    return ctx;
  }
  async function anmelden(p, n, klasse) {
    await p.fill('#name-feld', n);
    if (klasse) await p.check(`input[name=klasse][value=${klasse}]`);
    await p.click('#name-form button[type=submit]');
    await p.waitForTimeout(150);   // Anmeldung wartet auf die Antwort des Servers
  }
  {
    const ctx = await kontextMitServer({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const fehler = [];
    beobachte(page, fehler, SERVER);
    await page.goto(basis + 'ab1a.html');
    pruefe(await page.locator('#name-bereich').isVisible(), 'B: Namenseingabe erscheint');
    pruefe(await page.locator('#uebung-teil').isHidden(), 'B: Karten erst nach dem Namen');
    pruefe(await page.locator('input[name=klasse]').count() === 2, 'B: zwei Klassen zur Auswahl');
    await page.screenshot({ path: path.join(__dirname, 'handy-name.png') });
    for (const falscherName of ['L', 'L K.', 'Arsch K.', '<b>x</b> K.', 'Lena 2']) {
      await anmelden(page, falscherName, 'k2');
      pruefe(await page.locator('#name-fehler').isVisible() && await page.locator('#uebung-teil').isHidden(), `B: ungültiger Name abgelehnt: ${falscherName}`);
    }
    await page.goto(basis + 'ab1a.html');
    await anmelden(page, 'Lena Kraus', null);
    pruefe((await page.locator('#name-fehler').innerText()).includes('Klasse') && await page.locator('#uebung-teil').isHidden(), 'B: ohne Klasse abgelehnt');
    await anmelden(page, '  lena   kraus ', 'k2');
    pruefe(await page.locator('#uebung-teil').isVisible(), 'B: Karten nach gültigem Namen sichtbar');
    pruefe((await page.locator('#name-zeile').innerText()).includes('Lena K. · 3BFP2/2'), 'B: Anzeige „Lena K. · 3BFP2/2“');
    await page.waitForTimeout(200);
    pruefe(fs1.posts.length >= 1 && fs1.posts[fs1.posts.length - 1].name === 'Lena K.' && fs1.posts[fs1.posts.length - 1].raum === 'k2-ab1' && fs1.posts[fs1.posts.length - 1].geloest === 0, 'B: Anmeldung wird an Raum k2-ab1 gesendet (0 gelöst)');
    const U = I.ab1a;
    const karten = page.locator('.karte');
    const falsch0 = U.knoepfe.map(b => b.kuerzel).find(k => ![].concat(U.karten[1].richtig).includes(k));
    await karten.nth(1).locator(`button[data-kuerzel="${falsch0}"]`).click();
    for (let i = 0; i < 6; i++) await karten.nth(i).locator(`button[data-kuerzel="${[].concat(U.karten[i].richtig)[0]}"]`).click();
    await page.waitForTimeout(200);
    const letzter = fs1.posts[fs1.posts.length - 1];
    pruefe(letzter.geloest === 6 && letzter.raum === 'k2-ab1' && letzter.uebung === 'ab1a' && letzter.gesamt === U.karten.length, 'B: Fortschritt 6/12 gesendet');
    pruefe(JSON.stringify(letzter.falsch) === JSON.stringify(['2-' + falsch0]) && letzter.erster === 5, 'B: Fehler beim ersten Versuch (Karte 2, gewählte Antwort) gesendet: ' + JSON.stringify(letzter.falsch));
    pruefe(/^[a-f0-9]{32}$/.test(letzter.geraet), 'B: zufällige Geräte-Kennung');
    // Andere Übung: kein erneutes Fragen nach dem Namen
    await page.goto(basis + 'ab2c.html');
    pruefe(await page.locator('#name-bereich').isHidden() && (await page.locator('#name-zeile').innerText()).includes('Lena K.'), 'B: Name und Klasse bleiben gespeichert');
    for (let i = 0; i < I.ab2c.karten.length; i++) {
      await page.locator('.karte').nth(i).locator(`button[data-kuerzel="${[].concat(I.ab2c.karten[i].richtig)[0]}"]`).click();
    }
    await page.waitForTimeout(200);
    const ab2 = fs1.posts[fs1.posts.length - 1];
    pruefe(ab2.raum === 'k2-ab2' && ab2.uebung === 'ab2c' && ab2.geloest === I.ab2c.karten.length && ab2.erster === I.ab2c.karten.length, 'B: AB 2 an eigenen Raum gesendet: ' + JSON.stringify(ab2));
    // Name und Klasse ändern
    await page.goto(basis + 'ab1b.html');
    await page.click('#name-aendern');
    pruefe(await page.locator('#name-bereich').isVisible() && await page.locator('input[name=klasse][value=k2]').isChecked(), 'B: Ändern zeigt die bisherige Klasse');
    await anmelden(page, 'Anna-Lena K.', 'k1');
    pruefe((await page.locator('#name-zeile').innerText()).includes('Anna-Lena K. · 3BFP2/1'), 'B: geänderter Name und Klasse');
    for (let i = 0; i < I.ab1b.karten.length; i++) await page.locator('.karte').nth(i).locator(`button[data-kuerzel="${[].concat(I.ab1b.karten[i].richtig)[0]}"]`).click();
    await page.waitForTimeout(200);
    pruefe(fs1.posts[fs1.posts.length - 1].geloest === I.ab1b.karten.length && fs1.posts[fs1.posts.length - 1].raum === 'k1-ab1', 'B: fertige Übung an neue Klasse gesendet');
    const breit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    pruefe(breit, 'B: kein waagerechtes Scrollen');
    pruefe(fehler.length === 0, 'Teil B: keine Konsolenfehler / fremden Anfragen: ' + fehler.join(' | '));
    await ctx.close();

    // Weitere Schüler der 3BFP2/2 (für die Lehreransicht)
    const n0 = I.ab1a.karten.length;
    const namen = [['Tim B.', n0, []], ['Mia S.', 3, [1, 2]], ['Jonas W.', n0, [1, 2, 3, 4, 5, 6]]];
    for (const [n, anzahl, falsch] of namen) {
      const c = await kontextMitServer({ viewport: { width: 360, height: 740 } });
      const p = await c.newPage();
      await p.goto(basis + 'ab1a.html');
      await anmelden(p, n, 'k2');
      for (let i = 0; i < anzahl; i++) {
        const k = p.locator('.karte').nth(i);
        if (falsch.includes(I.ab1a.karten[i].nummer)) {
          const f = I.ab1a.knoepfe.map(b => b.kuerzel).find(x => ![].concat(I.ab1a.karten[i].richtig).includes(x));
          await k.locator(`button[data-kuerzel="${f}"]`).click();
        }
        await k.locator(`button[data-kuerzel="${[].concat(I.ab1a.karten[i].richtig)[0]}"]`).click();
      }
      await p.waitForTimeout(150);
      await c.close();
    }
    // Lena K. ist inzwischen in 3BFP2/1 – ihr alter Eintrag in k2-ab1 bleibt (wie im echten Betrieb bis zum Leeren).
  }

  /* ---------------- Teil B2: Vorname reicht, Rückfrage bei gleichem Namen, ein Eintrag je Name ---------------- */
  {
    const handy = async () => { const c = await kontextMitServer({ viewport: { width: 360, height: 740 } }); const p = await c.newPage(); await p.goto(basis + 'ab2a.html'); return { c, p }; };
    const a1 = await handy();
    await anmelden(a1.p, 'ben', 'k1');
    pruefe(await a1.p.locator('#uebung-teil').isVisible() && (await a1.p.locator('#name-zeile').innerText()).includes('Ben · 3BFP2/1'), 'B2: nur Vorname „Ben“ angenommen (mit Klasse)');
    const a2 = await handy();
    await anmelden(a2.p, 'Ben', 'k1');
    pruefe((await a2.p.locator('#name-bereich').innerText()).includes('gibt es hier schon'), 'B2: zweiter „Ben“ in derselben Klasse → Rückfrage');
    await a2.p.locator('.konflikt-ja').click(); await a2.p.waitForTimeout(150);
    pruefe(await a2.p.locator('#uebung-teil').isVisible() && fs1.personen('k1-ab2').filter(x => x.name === 'Ben').length === 1, 'B2: „Ja, das bin ich“ → ein Eintrag');
    const a3 = await handy();
    await anmelden(a3.p, 'Ben', 'k2');
    pruefe(await a3.p.locator('#uebung-teil').isVisible(), 'B2: gleicher Name in der anderen Klasse → keine Rückfrage');
    for (const h of [a1, a2, a3]) await h.c.close();
  }

  /* ---------------- Teil C: Lehrerseiten ---------------- */
  {
    const ctx = await kontextMitServer({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    const fehler = [];
    beobachte(page, fehler, SERVER);
    page.on('dialog', d => d.accept());
    await page.goto(basis + 'lehrer-3bfp2-2-ab1.html');
    await page.waitForSelector('.l-karte[data-uebung="ab1a"]');
    pruefe((await page.locator('h1').innerText()).includes('3BFP2/2') && (await page.locator('h1').innerText()).includes('KB II – Menschen im Notfall') && !/Woche|TB 2|AB 1/.test(await page.locator('h1').innerText()), 'C: Überschrift mit Klasse, KB und Titel (ohne Woche/AB-Nummer)');
    pruefe(await page.locator('#l-feld').count() === 0, 'C: kein Kennwort nötig');
    pruefe(await page.locator('.l-karte').count() === 2, 'C: zwei Übungen für AB 1');
    const a = page.locator('.l-karte[data-uebung="ab1a"]');
    const zahl = await a.locator('.l-zahl').innerText();
    pruefe(/^2 von 4 fertig · 2 dabei/.test(zahl), 'C: „2 von 4 fertig · 2 dabei“ bei ab1a: ' + zahl);
    const pillen = await a.locator('.l-pille').allInnerTexts();
    pruefe(pillen.length === 4 && pillen.join(' ').includes('Mia S.') && pillen.join(' ').includes('3/12'), 'C: alle Namen mit Fortschritt: ' + pillen.join(' | '));
    pruefe(pillen.some(p => p.includes('Tim B.') && p.includes('✓ 12/12')) && pillen.some(p => p.includes('Jonas W.') && p.includes('⚠ 6/12')), 'C: fertig mit Zahl der beim ersten Versuch richtigen Karten: ' + pillen.join(' | '));
    pruefe(await a.locator('.l-klick').count() === 1, 'C: Durchklicken (Jonas W.) wird markiert');
    const oft = await a.locator('.l-oft li').allInnerTexts();
    pruefe(oft.length === 3 && oft[0].startsWith('Karte 2 · 3×'), 'C: häufigster Fehler Karte 2: ' + oft.join(' | '));
    await a.locator('.l-oft-knopf').first().click();
    const ansicht = page.locator('.l-besprechen');
    pruefe(await ansicht.isVisible(), 'C: Besprechen-Ansicht öffnet sich');
    pruefe((await ansicht.locator('.l-b-aussage').innerText()).includes('verstand nicht'), 'C: Besprechen zeigt Karte 2');
    const gew = ansicht.locator('.l-b-gewaehlt');
    pruefe(await gew.count() >= 1 && (await gew.first().innerText()).includes('zuerst gewählt'), 'C: gewählte falsche Antwort mit Anzahl');
    pruefe(await ansicht.locator('.l-b-erklaerung').isHidden(), 'C: Erklärung vor dem Auflösen verborgen');
    pruefe(!(await ansicht.innerText()).includes('Lena') && !(await ansicht.innerText()).includes('Mia'), 'C: Besprechen ohne Namen');
    await page.screenshot({ path: path.join(__dirname, 'lehrer-besprechen.png') });
    await page.click('#l-b-auf');
    pruefe(await ansicht.locator('.l-b-erklaerung').isVisible() && await page.locator('.l-aufgeloest .l-b-loesung').count() === 1, 'C: Auflösen zeigt Lösung und Erklärung');
    await page.keyboard.press('Escape');
    pruefe(await page.locator('.l-besprechen').count() === 0, 'C: Besprechen schließen mit Esc');
    pruefe((await page.locator('#l-status').innerText()).includes('4 angemeldet'), 'C: Statuszeile');
    await page.screenshot({ path: path.join(__dirname, 'lehrer-ab1.png') });
    // Aktualisierung ohne Neuladen
    fs1.setze('k2-ab1', 'Paul F.', { ab1a: { geloest: 12, gesamt: 12, erster: 12, falsch: [], t: Date.now() } });
    await page.waitForTimeout(5600);
    pruefe(/^3 von 5 fertig/.test(await a.locator('.l-zahl').innerText()), 'C: Anzeige aktualisiert sich selbst');
    await a.locator('.l-pille', { hasText: 'Paul F.' }).locator('.l-weg').click({ force: true });
    await page.waitForTimeout(400);
    pruefe(!(await a.locator('.l-pille').allInnerTexts()).join(' ').includes('Paul F.'), 'C: Name entfernt');
    // Andere Klasse: eigene Seite, eigene Namen
    await page.goto(basis + 'lehrer-3bfp2-1-ab1.html');
    await page.waitForSelector('.l-karte');
    const k1 = (await page.locator('#l-inhalt').innerText());
    pruefe(k1.includes('Anna-Lena K.') && !k1.includes('Mia S.') && !k1.includes('Tim B.'), 'C: 3BFP2/1 sieht nur ihre eigenen Namen');
    // Raum ab2: zwei Übungen zum AB „Psychologische Erste Hilfe“ + eine zum AB „Basisregeln“ (ab2d)
    await page.goto(basis + 'lehrer-3bfp2-2-ab2.html');
    await page.waitForSelector('.l-karte[data-uebung="ab2c"]');
    pruefe(await page.locator('.l-karte').count() === 3 && await page.locator('.l-karte[data-uebung="ab2d"]').count() === 1, 'C: drei Übungen im Raum ab2 (inkl. ab2d)');
    const c2 = page.locator('.l-karte[data-uebung="ab2c"]');
    pruefe((await c2.innerText()).includes('Übung 2: Antwort-Check') && (await c2.innerText()).includes('Lena K.'), 'C: AB 2 zeigt „Übung 2: Antwort-Check“ mit Namen');
    pruefe(!(await page.locator('#l-inhalt').innerText()).includes('Selbstkontrolle'), 'C: keine Selbstkontrolle auf der Lehrerseite');
    await page.screenshot({ path: path.join(__dirname, 'lehrer-ab2.png') });
    // Leeren
    await page.goto(basis + 'lehrer-3bfp2-2-ab1.html');
    await page.waitForSelector('.l-pille');
    await page.click('#l-leeren');
    await page.waitForTimeout(400);
    pruefe(await page.locator('.l-pille').count() === 0, 'C: Liste geleert');
    pruefe(fs1.personen('k1-ab1').length === 1, 'C: Leeren betrifft nur die eigene Klasse');
    const breit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    pruefe(breit, 'C: kein waagerechtes Scrollen');
    pruefe(fehler.length === 0, 'Teil C: keine Konsolenfehler / fremden Anfragen: ' + fehler.join(' | '));
    await ctx.close();
  }

  /* ---------------- Teil D: Schutz gegen Durchklicken ---------------- */
  {
    const ctx = await kontextMitServer({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, true);
    const page = await ctx.newPage();
    const fehler = [];
    beobachte(page, fehler, SERVER);
    await page.goto(basis + 'ab1b.html');
    await anmelden(page, 'Ben D.', 'k2');
    const U = I.ab1b;
    const karten = page.locator('.karte');
    const falschK = i => U.knoepfe.map(b => b.kuerzel).find(k => ![].concat(U.karten[i].richtig).includes(k));
    const richtigK = i => [].concat(U.karten[i].richtig)[0];
    // Sperre nach einer falschen Antwort
    await karten.nth(0).locator(`button[data-kuerzel="${falschK(0)}"]`).click();
    const r0 = karten.nth(0).locator(`button[data-kuerzel="${richtigK(0)}"]`);
    pruefe(await r0.isDisabled(), 'D: nach falscher Antwort sind die Knöpfe gesperrt');
    pruefe((await karten.nth(0).locator('.sperre').innerText()).includes('weiter in'), 'D: Countdown „weiter in … s“ sichtbar');
    await page.screenshot({ path: path.join(__dirname, 'handy-sperre.png') });
    await page.waitForTimeout(5400);
    pruefe(await r0.isEnabled() && await karten.nth(0).locator('.sperre').count() === 0, 'D: nach 5 s wieder freigegeben');
    // Zwei weitere schnelle Fehler (insgesamt 3 in 10 s) → Neustart
    await karten.nth(1).locator(`button[data-kuerzel="${falschK(1)}"]`).click();
    await karten.nth(2).locator(`button[data-kuerzel="${falschK(2)}"]`).click();
    await page.waitForTimeout(300);
    pruefe(await page.locator('#zu-schnell').isVisible() && (await page.locator('#zu-schnell').innerText()).includes('Zu schnell'), 'D: Hinweis „Zu schnell geklickt!“');
    pruefe((await page.locator('#fortschritt-text').innerText()).startsWith('0 von') && await page.locator('.ist-falsch').count() === 0, 'D: Übung beginnt von vorn');
    await page.screenshot({ path: path.join(__dirname, 'handy-zu-schnell.png') });
    const letzter = fs1.posts[fs1.posts.length - 1];
    pruefe(letzter.neu === 1 && letzter.geloest === 0 && letzter.name === 'Ben D.', 'D: Neustart wird gesendet (neu = 1)');
    // Eine richtige Antwort blendet den Hinweis aus; der Zähler bleibt
    await karten.nth(0).locator(`button[data-kuerzel="${richtigK(0)}"]`).click();
    pruefe(await page.locator('#zu-schnell').isHidden(), 'D: Hinweis verschwindet nach richtiger Antwort');
    await page.reload();
    await karten.nth(1).locator(`button[data-kuerzel="${richtigK(1)}"]`).click();
    await page.waitForTimeout(200);
    pruefe(fs1.posts[fs1.posts.length - 1].neu === 1, 'D: Zähler bleibt nach Neuladen erhalten');
    // Ein einzelner Fehler mit Pause löst keinen Neustart aus
    await karten.nth(2).locator(`button[data-kuerzel="${falschK(2)}"]`).click();
    pruefe(await page.locator('#zu-schnell').isHidden() && (await page.locator('#fortschritt-text').innerText()).startsWith('2 von'), 'D: einzelner Fehler → kein Neustart');
    pruefe(fehler.length === 0, 'Teil D: keine Konsolenfehler: ' + fehler.join(' | '));
    await ctx.close();
    // Lehrerseite zeigt ↺
    const c2 = await kontextMitServer({ viewport: { width: 1280, height: 720 } });
    const p2 = await c2.newPage();
    await p2.goto(basis + 'lehrer-3bfp2-2-ab1.html');
    await p2.waitForSelector('.l-karte[data-uebung="ab1b"] .l-pille');
    const ben = p2.locator('.l-karte[data-uebung="ab1b"] .l-pille', { hasText: 'Ben D.' });
    pruefe((await ben.innerText()).includes('↺') && (await ben.getAttribute('title')).includes('neu gestartet'), 'D: Lehrerseite zeigt ↺ beim Namen: ' + (await ben.innerText()) + ' / ' + (await ben.getAttribute('title')));
    await p2.screenshot({ path: path.join(__dirname, 'lehrer-neustart.png') });
    await c2.close();
  }

  /* ---------------- Teil E: Belohnungsspiel (ab3a: ausgeschaltet; Technik im Test dazugeschaltet) ---------------- */
  {
    const U = I.ab3a;
    // Im Test wird das Spiel zu ab3a dazugeschaltet, damit die Spiel-Technik geprüft bleibt.
    async function kontextMitSpiel(optionen) {
      const ctx = await kontextMitServer(Object.assign({ serviceWorkers: 'block' }, optionen));
      await ctx.route('**/inhalte.js', async route => {
        const antwort = await route.fetch();
        const text = (await antwort.text()) + '\nINHALTE.ab3a.belohnungsspiel = true;\n';
        await route.fulfill({ response: antwort, body: text });
      });
      return ctx;
    }
    const loesen = async (page, mitFehler) => {
      const karten = page.locator('.karte');
      for (let i = 0; i < U.karten.length; i++) {
        const richtige = [].concat(U.karten[i].richtig);
        if (mitFehler) {
          for (const b of U.knoepfe.map(x => x.kuerzel)) {
            if (richtige.includes(b)) continue;
            const btn = karten.nth(i).locator(`button[data-kuerzel="${b}"]`);
            if (await btn.isEnabled()) await btn.click();
          }
        }
        await karten.nth(i).locator(`button[data-kuerzel="${richtige[0]}"]`).click();
      }
    };
    // Echte Einstellung: ab3a ohne Belohnungsspiel
    pruefe(U.belohnungsspiel !== true, 'E: ab3a hat kein Belohnungsspiel (inhalte.js)');
    const c0 = await kontextMitServer({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const p0 = await c0.newPage();
    const f0 = [];
    beobachte(p0, f0, SERVER);
    await p0.goto(basis + 'ab3a.html');
    await anmelden(p0, 'Olaf O.', 'k2');
    await loesen(p0, false);
    pruefe((await p0.locator('#merksatz-bereich').innerText()).includes('Wichtigste') && await p0.locator('.belohnung').count() === 0 &&
      await p0.locator('#spiel-start').count() === 0, 'E: ab3a gelöst → Merksatz, aber kein Spiel-Knopf');
    await p0.goto(basis + 'spiel.html?ab=ab3a');
    pruefe(await p0.locator('#knopf-los').count() === 0 && (await p0.locator('#panel').innerText()).includes('QR-Code'), 'E: spiel.html?ab=ab3a → kein Spiel');
    await p0.goto(basis + 'lehrer-3bfp2-2-ab3.html');
    await p0.waitForSelector('.l-karte');
    pruefe(!(await p0.locator('#l-fuss').innerText()).includes('Belohnungsspiel'), 'E: Lehrerseite ab3 ohne Hinweis auf das Spiel');
    pruefe(f0.length === 0, 'Teil E (ohne Spiel): keine Konsolenfehler: ' + f0.join(' | '));
    fs1.loesche('k2-ab3', 'Olaf O.');
    await c0.close();

    const ctx = await kontextMitSpiel({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const fehler = [];
    beobachte(page, fehler, SERVER);
    // Ohne gelöste Übung: gesperrt
    await page.goto(basis + 'spiel.html?ab=ab3a');
    pruefe((await page.locator('#panel').innerText()).includes('Lösen Sie zuerst die Übung „Hilfreich oder ungünstig?“') &&
      await page.locator('#knopf-los').count() === 0, 'E: Spiel ohne gelöste Übung gesperrt');
    pruefe(await page.locator('#panel a.knopf[href="ab3a.html"]').count() === 1, 'E: gesperrt → Knopf „Zur Übung“');
    await page.goto(basis + 'spiel.html?ab=ab1a');
    pruefe((await page.locator('#panel').innerText()).includes('QR-Code'), 'E: Übung ohne Belohnungsspiel → kein Spiel');
    // Übung lösen (ehrlich) → Belohnung
    await page.goto(basis + 'ab3a.html');
    await anmelden(page, 'Ela Engel', 'k2');
    await loesen(page, false);
    const bel = page.locator('.belohnung');
    pruefe(await bel.isVisible() && (await bel.innerText()).includes('Notfall-Run!'), 'E: nach dem Lösen erscheint die Belohnung');
    pruefe(await page.locator('#spiel-start').getAttribute('href') === 'spiel.html?ab=ab3a', 'E: Knopf führt zu spiel.html?ab=ab3a');
    const reihenfolge = await page.evaluate(() => { const m = document.querySelector('.abschluss .merksatz'), b = document.querySelector('.belohnung'); return !!(m && b && (m.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)); });
    pruefe(reihenfolge, 'E: Belohnung steht unter „Das Wichtigste in Kürze“');
    await page.waitForTimeout(800);
    await page.evaluate(() => document.querySelector('.belohnung').scrollIntoView({ block: 'end' }));
    await page.screenshot({ path: path.join(__dirname, 'handy-ab3a-belohnung.png') });
    await page.click('#spiel-start');
    await page.waitForSelector('#knopf-los');
    pruefe((await page.locator('#panel').innerText()).includes('Ela E. · 3BFP2/2'), 'E: Startbildschirm zeigt Name und Klasse aus der Übung');
    pruefe((await page.locator('#spiel-status').innerText()).includes('Beamer'), 'E: Hinweis, dass die Bestleistung auf dem Beamer erscheint');
    await page.screenshot({ path: path.join(__dirname, 'handy-spiel-start.png') });
    // Ein Lauf ohne Eingaben endet am ersten Hindernis
    await page.click('#knopf-los');
    pruefe(await page.locator('#steuerung').isVisible(), 'E: Lauf startet, Steuerknöpfe sichtbar');
    pruefe(fs1.spielPosts.length === 0, 'E: vor dem ersten Lauf wird nichts gesendet');
    await page.waitForFunction(() => window.PflegeSprint.zustand().bildschirm === 'ende', null, { timeout: 30000 });
    const punkte = await page.evaluate(() => window.PflegeSprint.diag.letztePunkte);
    pruefe(punkte > 0 && (await page.locator('#ergebnis-punkte').innerText()).includes(String(punkte)), 'E: Game over mit Punkten: ' + punkte);
    pruefe((await page.locator('.wusstest').innerText()).includes('Schon gewusst?'), 'E: „Schon gewusst?“ mit einer Regel');
    await page.waitForTimeout(400);
    const sp = fs1.spielPosts[fs1.spielPosts.length - 1];
    pruefe(sp && sp.punkte === punkte && sp.raum === 'k2-ab3' && /^[a-f0-9]{32}$/.test(sp.geraet) && Object.keys(sp).length === 3,
      'E: nur Raum, Geräte-Kennung und Bestleistung gesendet: ' + JSON.stringify(sp));
    pruefe((await page.locator('#spiel-status').innerText()).includes('steht auf dem Beamer'), 'E: Status „steht auf dem Beamer“');
    await page.screenshot({ path: path.join(__dirname, 'handy-spiel-ende.png') });
    // „Noch einmal üben“ nimmt die Freischaltung nicht zurück
    await page.goto(basis + 'ab3a.html');
    await page.click('#noch-einmal');
    await page.goto(basis + 'spiel.html?ab=ab3a');
    pruefe(await page.locator('#knopf-los').count() === 1 && (await page.locator('#panel').innerText()).includes('Ihre Bestleistung: ' + punkte), 'E: nach „Noch einmal üben“ weiter spielbar, Bestleistung bleibt');
    const breit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    pruefe(breit, 'E: Spiel ohne waagerechtes Scrollen');
    pruefe(fehler.length === 0, 'Teil E (Handy): keine Konsolenfehler / fremden Anfragen: ' + fehler.join(' | '));
    await ctx.close();

    // Durchgeklickt → keine Belohnung, Spiel bleibt gesperrt
    const c3 = await kontextMitSpiel({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const p3 = await c3.newPage();
    await p3.goto(basis + 'ab3a.html');
    await anmelden(p3, 'Max M.', 'k2');
    await loesen(p3, true);
    // ab3a hat Herzen: Wer durchklickt, verliert alle Herzen (oder klickt zu schnell) und beginnt von vorn – ohne Belohnung
    const t3 = await p3.locator('body').innerText();
    const neu3 = Number(await p3.evaluate(() => localStorage.getItem('kb2-notfall-ab3a-neustarts')) || 0);
    pruefe(neu3 > 0 && !t3.includes('10 von 10 richtig') && await p3.locator('.belohnung').count() === 0,
      'E: durchgeklickt → Übung beginnt von vorn (' + neu3 + '× neu gestartet), keine Belohnung');
    await p3.goto(basis + 'spiel.html?ab=ab3a');
    pruefe(await p3.locator('#knopf-los').count() === 0, 'E: durchgeklickt → Spiel gesperrt');
    await c3.close();

    // Lehrerseite: Bestleistung neben dem Namen, 🏆 bei der höchsten
    const ela = fs1.L.stand(fs1.raeume['k2-ab3'], Date.now()).eintraege.find(p => p.name === 'Ela E.');
    pruefe(ela && ela.spiel === punkte, 'E: Bestleistung beim Namen gespeichert');
    fs1.setze('k2-ab3', 'Tom T.', { ab3a: { geloest: 10, gesamt: 10, erster: 9, neu: 0, falsch: ['4-OK'], t: Date.now() } }, { spiel: { punkte: punkte + 500, t: Date.now() } });
    const c4 = await kontextMitSpiel({ viewport: { width: 1280, height: 720 } });
    const p4 = await c4.newPage();
    const f4 = [];
    beobachte(p4, f4, SERVER);
    await p4.goto(basis + 'lehrer-3bfp2-2-ab3.html');
    await p4.waitForSelector('.l-karte[data-uebung="ab3a"] .l-pille');
    const elaPille = p4.locator('.l-pille', { hasText: 'Ela E.' });
    const tomPille = p4.locator('.l-pille', { hasText: 'Tom T.' });
    pruefe((await elaPille.locator('.l-spiel').innerText()).includes('🎮 ' + punkte.toLocaleString('de-DE')), 'E: Lehrerseite zeigt 🎮 + Bestleistung bei Ela E.: ' + await elaPille.innerText());
    pruefe((await tomPille.locator('.l-spiel').innerText()).includes('🏆'), 'E: höchste Bestleistung mit 🏆');
    pruefe(await p4.locator('.l-pille', { hasText: 'Max M.' }).locator('.l-spiel').count() === 0, 'E: ohne Spiel keine Punktzahl');
    pruefe((await tomPille.getAttribute('title')).includes('höchste der Klasse'), 'E: Erklärung beim Darüberfahren');
    pruefe((await p4.locator('#l-fuss').innerText()).includes('Belohnungsspiel'), 'E: Fußzeile erklärt 🎮 und 🏆');
    await p4.screenshot({ path: path.join(__dirname, 'lehrer-ab3-spiel.png') });
    await p4.goto(basis + 'lehrer-3bfp2-2-ab1.html');
    await p4.waitForSelector('.l-karte');
    pruefe(!(await p4.locator('#l-fuss').innerText()).includes('Belohnungsspiel'), 'E: AB ohne Spiel – kein Hinweis auf das Spiel');
    pruefe(f4.length === 0, 'Teil E (Lehrerseite): keine Konsolenfehler: ' + f4.join(' | '));
    await c4.close();

    // Name nicht (mehr) auf der Liste (z. B. nach „Liste leeren“) → Hinweis statt Fehler
    const c5 = await kontextMitSpiel({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    const p5 = await c5.newPage();
    await p5.goto(basis + 'ab3a.html');
    await anmelden(p5, 'Ida I.', 'k2');
    await loesen(p5, false);
    fs1.loesche('k2-ab3', 'Ida I.');
    await p5.click('#spiel-start');
    await p5.click('#knopf-los');
    await p5.waitForFunction(() => window.PflegeSprint.zustand().bildschirm === 'ende', null, { timeout: 30000 });
    await p5.waitForTimeout(400);
    pruefe((await p5.locator('#spiel-status').innerText()).includes('nicht auf der Liste'), 'E: nicht auf der Liste → Hinweis „Übung noch einmal öffnen“');
    await c5.close();
  }

  await browser.close();
  s.close();
  console.log(`${ok} Prüfungen bestanden, ${nok} fehlgeschlagen`);
  process.exit(nok ? 1 : 0);
})();
