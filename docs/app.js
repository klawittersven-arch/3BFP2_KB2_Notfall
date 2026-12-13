/* Programmlogik der Übungen (Zuordnen mit sofortiger Rückmeldung).
 * Gleiche Technik wie in 3BFP2-kb1-notfall/docs/tb2/app.js (dort nur andere Speicher-Schlüssel) – Änderungen in beiden halten.
 * Alle Texte stehen in inhalte.js – hier muss für Textänderungen nichts angepasst werden. */
(function () {
  'use strict';

  var A = INHALTE.allgemein;
  var E = window.EINSTELLUNGEN || {};
  var id = document.body.getAttribute('data-uebung');
  var U = INHALTE[id];
  // Speicher je Übung ('kb2-notfall-…'); Name, Klasse und Geräte-Kennung nutzen auch die KB-I-Übungen
  // (gleiche Adresse klawittersven-arch.github.io) – wer sich dort angemeldet hat, muss nichts neu eingeben.
  var PRAEFIX = 'kb2-notfall-';
  var GEMEINSAM = PRAEFIX;
  var SPEICHER = PRAEFIX + id;
  var GELOEST = PRAEFIX + 'geloest';
  var NAME = GEMEINSAM + 'name';
  var KLASSE = GEMEINSAM + 'klasse';
  var GERAET = GEMEINSAM + 'geraet';
  var SERVER = String(E.serverAdresse || '').replace(/\/+$/, '');
  var KLASSEN = E.klassen || [];
  // Gegen Durchklicken (Werte in einstellungen.js)
  var SPERRE_MS = 1000 * (typeof E.sperreNachFehlerSekunden === 'number' ? Math.max(0, E.sperreNachFehlerSekunden) : 5);
  var ZS = E.zuSchnell || { fehler: 3, sekunden: 10 };
  var ZS_ANZAHL = typeof ZS.fehler === 'number' ? ZS.fehler : 3;
  var ZS_MS = 1000 * (typeof ZS.sekunden === 'number' ? ZS.sekunden : 10);
  var NEUSTARTS = PRAEFIX + id + '-neustarts';
  var FEHLERZEITEN = SPEICHER + '-fehlerzeiten';
  // Pause nach dem letzten Herz (einstellungen.js „herzenPauseSekunden“); steht im localStorage,
  // damit Neuladen oder ein neuer Tab die Pause nicht abkürzt
  var PAUSE_MS = 1000 * (typeof E.herzenPauseSekunden === 'number' ? Math.max(0, E.herzenPauseSekunden) : 15);
  var PAUSE = SPEICHER + '-pause';

  // ---------- Hilfsfunktionen ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(s) { // **fett** → <strong>, *kursiv* → <em>
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  }
  function ersetze(s, w) {
    return s.replace(/\{(\w)\}/g, function (m, k) { return w[k] !== undefined ? w[k] : m; });
  }
  function richtigeListe(k) { return Array.isArray(k.richtig) ? k.richtig : [k.richtig]; }
  function erklaerungFuer(k, kuerzel) {
    if (k.erklaerung && typeof k.erklaerung === 'object') return k.erklaerung[kuerzel] || '';
    return k.erklaerung || '';
  }
  function lade(schluessel, art) {
    try { var s = (art || window.sessionStorage).getItem(schluessel); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function speichere(schluessel, wert, art) {
    try { (art || window.sessionStorage).setItem(schluessel, JSON.stringify(wert)); } catch (e) { /* ohne Speicher geht es auch */ }
  }
  function lokal() { try { return window.localStorage; } catch (e) { return null; } }
  function klasseName(kuerzel) {
    var k = KLASSEN.filter(function (x) { return x.kuerzel === kuerzel; })[0];
    return k ? k.name : null;
  }

  // ---------- Fortschrittsanzeige ----------
  // Name, Klasse, Anmeldung und Senden übernimmt anmeldung.js (gleiche Datei wie in den KB-I-Apps).
  function gespeichert(schluessel) {
    var l = lokal();
    try { return l ? l.getItem(schluessel) : null; } catch (e) { return null; }
  }
  var anmeldung = null;
  function sende() { if (anmeldung) anmeldung.sende(); }
  function stand() {
    return {
      uebung: id, geloest: anzahlGeloest(), gesamt: U.karten.length, erster: anzahlErsterVersuch(), neu: neustarts,
      // je Karte die zuerst gewählte falsche Antwort, z. B. "2-D" (für die Besprechung am Beamer)
      falsch: zustand.map(function (z, i) {
        return z.falsch.length ? U.karten[i].nummer + '-' + z.falsch[0] : '';
      }).filter(function (x) { return x; })
    };
  }

  // ---------- Mehrfachauswahl („mehrfach: true“): mehrere Knöpfe wählen, dann „Prüfen“ ----------
  // Eine Antwort ist dann eine Buchstabenfolge in der Reihenfolge der Knöpfe, z. B. 'BW' (Kürzel haben genau 1 Buchstaben);
  // U.keine = der Knopf „nichts davon“ (z. B. 'O'), er lässt sich nicht mit den anderen kombinieren.
  var MEHRFACH = !!U.mehrfach;
  // Spiel-Darstellungen (optional): 'tresor' (nur mit mehrfach: Schlösser „fehlt“ wählen, Tür auf = alles erfüllt)
  // und 'weiche' (Einzelwahl: an welcher Weiche des Prüfschemas hält der Zug?). Texte: U.tresor bzw. U.weiche in inhalte.js
  var TRESOR = MEHRFACH && U.darstellung === 'tresor';
  var WEICHE = !MEHRFACH && U.darstellung === 'weiche' && U.weiche;
  if (TRESOR) document.body.classList.add('spiel-tresor');
  if (WEICHE) document.body.classList.add('spiel-weiche');
  function folgeVon(wahl) {
    if (wahl.indexOf(U.keine.kuerzel) >= 0) return U.keine.kuerzel;
    return U.knoepfe.map(function (b) { return b.kuerzel; }).filter(function (x) { return wahl.indexOf(x) >= 0; }).join('');
  }
  // Was stimmt an der letzten falschen Auswahl? → { da, fehlt, zuviel }
  function vergleiche(gewaehlt, richtig) {
    var g = gewaehlt === U.keine.kuerzel ? [] : gewaehlt.split(''), r = richtig === U.keine.kuerzel ? [] : richtig.split('');
    var da = g.filter(function (x) { return r.indexOf(x) >= 0; }).length;
    return { da: da, fehlt: r.length - da, zuviel: g.length - da };
  }

  // ---------- Zustand ----------
  function leererZustand() {
    return U.karten.map(function () { return { geloest: false, falsch: [], gewaehlt: null, wahl: [] }; });
  }
  var zustand = lade(SPEICHER);
  if (!zustand || zustand.length !== U.karten.length || (MEHRFACH && zustand.some(function (z) { return !z.wahl; }))) zustand = leererZustand();
  var fehlerZeiten = lade(FEHLERZEITEN) || [];
  var neustarts = Math.min(99, Math.max(0, Number(gespeichert(NEUSTARTS)) || 0));
  // Herzen (optional, „herzen: 3“ in inhalte.js): jeder Fehler kostet ein Herz; das letzte Herz → sofort von vorn
  var HERZEN = Math.max(0, Number(U.herzen) || 0);
  var HERZ_SPEICHER = SPEICHER + '-herzen';
  var herzen = HERZEN;
  if (HERZEN) { var hz = lade(HERZ_SPEICHER); if (typeof hz === 'number' && hz > 0 && hz <= HERZEN) herzen = hz; }
  // Serie (optional, „serie: true“): wie viele Karten nacheinander beim ersten Versuch richtig gelöst wurden
  var SERIE_SPEICHER = SPEICHER + '-serie';
  var serie = U.serie ? (Number(lade(SERIE_SPEICHER)) || 0) : 0;
  function gesperrt(z) { return !z.geloest && z.sperreBis && Date.now() < z.sperreBis; }
  function pauseRest() { // Millisekunden bis zum Ende der Pause, 0 = keine Pause
    var bis = Number(lade(PAUSE, lokal())) || 0, rest = bis - Date.now();
    return rest > 0 ? Math.min(rest, PAUSE_MS) : 0;
  }
  function pauseSekunden() { return Math.ceil(pauseRest() / 1000); }

  // ---------- Seite aufbauen ----------
  document.title = U.titel + ' – ' + A.kopfzeile;
  document.getElementById('kopfzeile').textContent = A.kopfzeile + ' · ' + U.ab;
  document.getElementById('titel').textContent = U.titel;
  document.getElementById('anweisung').innerHTML = fmt(U.anweisung);
  document.getElementById('noch-einmal').textContent = A.nochEinmal;
  var nameBereich = document.getElementById('name-bereich');
  var zuSchnellEl = document.createElement('div');
  zuSchnellEl.id = 'zu-schnell';
  zuSchnellEl.className = 'zu-schnell';
  zuSchnellEl.setAttribute('role', 'alert');
  zuSchnellEl.hidden = true;
  document.getElementById('uebung-teil').insertBefore(zuSchnellEl, document.getElementById('anweisung'));
  var herzLeiste = null;
  if (HERZEN) {
    herzLeiste = document.createElement('div');
    herzLeiste.className = 'herz-leiste';
    document.getElementById('uebung-teil').insertBefore(herzLeiste, zuSchnellEl);
    if (MEHRFACH || WEICHE) { // hohe Karten: beim Scrollen bleibt nur die schmale Herzreihe stehen (unter dem Fortschritt), der Text steht darunter
      herzLeiste.classList.add('herz-leiste-schmal');
      var herzRegel = document.createElement('p');
      herzRegel.className = 'herz-regel';
      herzRegel.textContent = ersetze(A.herzenText, { s: Math.round(PAUSE_MS / 1000) });
      document.getElementById('uebung-teil').insertBefore(herzRegel, zuSchnellEl);
    }
  }
  function zeichneHerzen(wackeln) {
    if (!herzLeiste) return;
    var h = '';
    for (var x = 0; x < HERZEN; x++) h += '<span class="herz' + (x < herzen ? '' : ' herz-weg') + '">' + (x < herzen ? '❤️' : '🤍') + '</span>';
    herzLeiste.innerHTML = '<span class="herzen-reihe" role="img" aria-label="' + herzen + ' von ' + HERZEN + ' Herzen">' + h + '</span>' +
      (MEHRFACH || WEICHE ? '' : '<span class="herz-text">' + esc(ersetze(A.herzenText, { s: Math.round(PAUSE_MS / 1000) })) + '</span>');
    if (wackeln) { herzLeiste.classList.remove('wackeln'); void herzLeiste.offsetWidth; herzLeiste.classList.add('wackeln'); }
  }
  zeichneHerzen(false);
  var serieEl = null;
  if (U.serie) {
    serieEl = document.createElement('span');
    serieEl.className = 'serie';
    serieEl.setAttribute('aria-live', 'polite');
    document.querySelector('.fortschritt').appendChild(serieEl);
  }
  function zeichneSerie(neu) {
    if (!serieEl) return;
    serieEl.textContent = serie >= 2 ? ersetze(U.serieText || '🔥 {x} in Folge', { x: serie }) : '';
    serieEl.classList.toggle('serie-an', serie >= 2);
    if (neu && serie >= 2) { serieEl.classList.remove('serie-puls'); void serieEl.offsetWidth; serieEl.classList.add('serie-puls'); }
  }
  zeichneSerie(false);
  var nameZeile = document.getElementById('name-zeile');
  var uebungTeil = document.getElementById('uebung-teil');

  if (U.vorspann) {
    var v = document.createElement('p');
    v.className = 'vorspann';
    v.innerHTML = fmt(U.vorspann);
    document.getElementById('hilfe-platz').appendChild(v);
  }
  if (U.hilfe) {
    var d = document.createElement('details');
    d.className = 'hilfe';
    d.innerHTML = '<summary>' + esc(U.hilfe.titel) + '</summary><ul>' +
      U.hilfe.punkte.map(function (p) { return '<li>' + fmt(p) + '</li>'; }).join('') + '</ul>';
    document.getElementById('hilfe-platz').appendChild(d);
  }

  // Lange Beschriftungen: Knöpfe auf schmalen Handys untereinander statt nebeneinander
  var laengste = Math.max.apply(null, U.knoepfe.map(function (b) { return b.text.length; }));
  var lang = (U.knoepfe.length >= 3 && laengste > 6) || laengste > 16;
  // Vier Knöpfe mit mittellangen Beschriftungen: auf dem Handy 2 × 2 statt untereinander
  var zweiMalZwei = U.knoepfe.length === 4 && laengste <= 16;

  var kartenBox = document.getElementById('karten');
  var kartenEl = [];

  // Optional: „zufaellig: true“ – die Karten stehen auf jedem Handy in anderer Reihenfolge (nach Neustart neu gemischt).
  // Auf dem Handy zählt die Nummer dann nur die Position; gemeldet wird weiter k.nummer.
  var FOLGE = SPEICHER + '-folge';
  function mische() {
    var f = U.karten.map(function (_, i) { return i; });
    for (var i = f.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = f[i]; f[i] = f[j]; f[j] = t; }
    speichere(FOLGE, f);
    return f;
  }
  function ordne(neu) {
    if (!U.zufaellig) return;
    var f = neu ? null : lade(FOLGE);
    if (!f || f.length !== U.karten.length) f = mische();
    f.forEach(function (i, pos) {
      kartenEl[i].querySelector('.nummer').textContent = pos + 1;
      kartenEl[i].querySelector('.knoepfe').setAttribute('aria-label', 'Antwort zu Karte ' + (pos + 1));
      kartenBox.appendChild(kartenEl[i]);
    });
  }

  // Weichenspiel: Gleis mit den Weichen des Prüfschemas und dem Ziel
  function gleisHtml() {
    var W = U.weiche;
    return '<div class="gleis" aria-hidden="true"><span class="zug">🚂</span><ol class="gleis-stationen">' +
      W.weichen.map(function (w, n) {
        return '<li class="station" data-kuerzel="' + esc(w.kuerzel) + '"><span class="station-punkt">' + (n + 1) + '</span>' +
          '<span class="station-text">' + esc(w.text) + '</span></li>';
      }).join('') +
      '<li class="station station-ziel" data-kuerzel="' + esc(W.ziel.kuerzel) + '"><span class="station-punkt">🏁</span>' +
      '<span class="station-text">' + esc(W.ziel.text) + '</span></li></ol></div>';
  }
  // kurzes Wackeln (Tresor-Alarm, Zug entgleist)
  function wackle(el, klasse) {
    el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse);
    setTimeout(function () { el.classList.remove(klasse); }, 700);
  }

  U.karten.forEach(function (k, i) {
    var el = document.createElement('section');
    el.className = 'karte' + (TRESOR ? ' karte-tresor' : '') + (WEICHE ? ' karte-weiche' : '');
    el.setAttribute('aria-labelledby', 'k' + i + '-text');
    var knoepfe = (MEHRFACH ? U.knoepfe.concat([U.keine]) : U.knoepfe).map(function (b) {
      return '<button type="button" class="antwort' + (MEHRFACH && b === U.keine ? ' antwort-keine' : '') + '" data-kuerzel="' + esc(b.kuerzel) + '"' + (MEHRFACH ? ' aria-pressed="false"' : '') + '>' +
        '<span class="symbol" aria-hidden="true"></span><span class="beschriftung">' + esc(b.text) + '</span></button>';
    }).join('');
    el.innerHTML =
      (TRESOR ? '<p class="tresor-tuer" aria-hidden="true"><span class="tresor-symbol">🔐</span></p>' : '') +
      '<p class="karte-text" id="k' + i + '-text"><span class="nummer">' + esc(k.nummer) + '</span>' + fmt(k.text) + '</p>' +
      (WEICHE ? gleisHtml() : '') +
      '<div class="knoepfe ' + (MEHRFACH ? 'knoepfe-mehrfach' : 'knoepfe-' + U.knoepfe.length + (zweiMalZwei ? ' knoepfe-2x2' : (lang ? ' knoepfe-lang' : ''))) + '" role="group" aria-label="Antwort zu Karte ' + esc(k.nummer) + '">' + knoepfe + '</div>' +
      (MEHRFACH ? '<button type="button" class="knopf pruefen">' + esc(U.pruefen) + '</button>' : '') +
      '<div class="rueckmeldung" role="status" aria-live="polite"></div>';
    kartenBox.appendChild(el);
    kartenEl.push(el);
    Array.prototype.forEach.call(el.querySelectorAll('.antwort'), function (btn) {
      btn.addEventListener('click', function () {
        if (MEHRFACH) waehle(i, btn.getAttribute('data-kuerzel')); else antworte(i, btn.getAttribute('data-kuerzel'));
      });
    });
    if (MEHRFACH) el.querySelector('.pruefen').addEventListener('click', function () { antworte(i, folgeVon(zustand[i].wahl)); });
  });

  // ---------- Antworten ----------
  // Mehrfachauswahl: Knopf an- oder abwählen („nichts davon“ und die anderen Knöpfe schließen sich aus)
  function waehle(i, kuerzel) {
    var z = zustand[i], keine = U.keine.kuerzel;
    if (z.geloest || gesperrt(z) || pauseRest()) return;
    if (z.wahl.indexOf(kuerzel) >= 0) z.wahl = z.wahl.filter(function (x) { return x !== kuerzel; });
    else z.wahl = kuerzel === keine ? [keine] : z.wahl.filter(function (x) { return x !== keine; }).concat([kuerzel]);
    speichere(SPEICHER, zustand);
    zeichneKarte(i, true);
  }

  function antworte(i, kuerzel) {
    var z = zustand[i];
    if (!kuerzel || z.geloest || z.falsch.indexOf(kuerzel) >= 0 || gesperrt(z) || pauseRest()) return;
    if (richtigeListe(U.karten[i]).indexOf(kuerzel) >= 0) {
      z.geloest = true;
      z.gewaehlt = kuerzel;
      z.sperreBis = 0;
      if (U.serie) { serie = z.falsch.length ? 0 : serie + 1; speichere(SERIE_SPEICHER, serie); zeichneSerie(true); }
    } else {
      z.falsch.push(kuerzel);
      if (U.serie) { serie = 0; speichere(SERIE_SPEICHER, serie); zeichneSerie(false); }
      if (TRESOR) wackle(kartenEl[i], 'tresor-alarm');
      if (WEICHE) wackle(kartenEl[i], 'zug-entgleist');
      if (SPERRE_MS) z.sperreBis = Date.now() + SPERRE_MS;
      if (zuSchnell()) return;
      if (HERZEN) {
        herzen = Math.max(0, herzen - 1);
        speichere(HERZ_SPEICHER, herzen);
        if (herzen <= 0) {
          if (PAUSE_MS) speichere(PAUSE, Date.now() + PAUSE_MS, lokal());
          neuStart(A.herzenWegTitel, ersetze(A.herzenWegText, { x: HERZEN }));
          return;
        }
        zeichneHerzen(true);
      }
    }
    speichere(SPEICHER, zustand);
    if (zustand[i].geloest) document.getElementById('zu-schnell').hidden = true;
    zeichneKarte(i, true);
    aktualisiere(true);
    sende();
  }

  // Zu viele falsche Antworten in kurzer Zeit: Übung beginnt von vorn (die Lehrerseite zeigt ↺)
  function zuSchnell() {
    if (!ZS_ANZAHL) return false;
    var jetzt = Date.now();
    fehlerZeiten = fehlerZeiten.filter(function (t) { return jetzt - t < ZS_MS; });
    fehlerZeiten.push(jetzt);
    speichere(FEHLERZEITEN, fehlerZeiten);
    if (fehlerZeiten.length < ZS_ANZAHL) return false;
    fehlerZeiten = [];
    speichere(FEHLERZEITEN, fehlerZeiten);
    neuStart(A.zuSchnellTitel, A.zuSchnellText);
    return true;
  }

  // Neustart nach zu schnellen Fehlern oder ohne Herzen: zählt für die Lehrerseite (↺) und zeigt den Hinweis oben
  function neuStart(titel, text) {
    neustarts = Math.min(99, neustarts + 1);
    var l = lokal();
    try { if (l) l.setItem(NEUSTARTS, String(neustarts)); } catch (e) { /* egal */ }
    zuruecksetzen();
    zeigeHinweis(titel, text);
  }
  function zeigeHinweis(titel, text) {
    var h = document.getElementById('zu-schnell');
    h.innerHTML = '<h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p>' +
      (pauseRest() ? '<p class="pause" id="pause-text" role="status">' + esc(ersetze(A.herzenPauseText, { s: pauseSekunden() })) + '</p>' : '');
    h.hidden = false;
  }
  // Pause läuft: Countdown im Hinweis; danach Karten wieder freigeben
  var pauseLief = pauseRest() > 0;
  function pausePruefen() {
    var p = document.getElementById('pause-text');
    if (pauseRest()) {
      pauseLief = true;
      if (p) p.textContent = ersetze(A.herzenPauseText, { s: pauseSekunden() });
    } else if (pauseLief) {
      pauseLief = false;
      if (p) { p.textContent = A.herzenPauseVorbei; p.className = 'pause pause-vorbei'; }
      kartenEl.forEach(function (el, i) { zeichneKarte(i, false); });
    }
  }

  // Gesperrte Karten: Countdown anzeigen und nach Ablauf wieder freigeben
  setInterval(function () {
    pausePruefen();
    zustand.forEach(function (z, i) {
      if (!z.sperreBis || z.geloest) return;
      if (Date.now() >= z.sperreBis) { z.sperreBis = 0; speichere(SPEICHER, zustand); }
      zeichneKarte(i, false);
    });
  }, 500);

  function zeichneMehrfach(i) {
    var k = U.karten[i], z = zustand[i], el = kartenEl[i], zu = z.geloest || gesperrt(z) || !!pauseRest();
    var rm = el.querySelector('.rueckmeldung'), pruefen = el.querySelector('.pruefen');
    var letzte = z.falsch[z.falsch.length - 1];
    var jetzt = folgeVon(z.wahl);
    Array.prototype.forEach.call(el.querySelectorAll('.antwort'), function (btn) {
      var an = z.wahl.indexOf(btn.getAttribute('data-kuerzel')) >= 0;
      btn.classList.toggle('ist-gewaehlt', an && !z.geloest);
      btn.classList.toggle('ist-richtig', an && z.geloest);
      btn.setAttribute('aria-pressed', an ? 'true' : 'false');
      btn.disabled = zu;
      var keineKnopf = btn.getAttribute('data-kuerzel') === U.keine.kuerzel;
      btn.querySelector('.symbol').textContent = TRESOR ? (keineKnopf ? (an ? '✓' : '🚪') : (an ? '🔒' : '🔓')) : (an ? '✓' : '');
    });
    if (TRESOR) {
      var offen = z.geloest && k.richtig === U.keine.kuerzel;
      el.classList.toggle('tresor-offen', offen);
      el.classList.toggle('tresor-zu', z.geloest && !offen);
      el.querySelector('.tresor-symbol').textContent = z.geloest ? (offen ? '🔓' : '🔒') : '🔐';
    }
    pruefen.hidden = z.geloest;
    pruefen.disabled = zu || !jetzt || z.falsch.indexOf(jetzt) >= 0;   // dieselbe falsche Auswahl nicht noch einmal prüfen
    el.classList.toggle('karte-richtig', z.geloest);
    el.classList.toggle('karte-tipp', !z.geloest && z.falsch.length > 0);
    if (z.geloest) {
      rm.className = 'rueckmeldung richtig';
      rm.innerHTML = '<p class="rm-kopf"><span aria-hidden="true">✓</span> ' +
        (TRESOR ? fmt(k.richtig === U.keine.kuerzel ? U.tresor.offen : U.tresor.zu) : esc(A.richtigText)) + '</p>' +
        k.erklaerung.map(function (t) { return '<p>' + fmt(t) + '</p>'; }).join('');
    } else if (letzte) {
      var v = vergleiche(letzte, k.richtig), T = U.zwischenstand;
      var zeilen = [v.da ? ersetze(T.da, { x: v.da }) : '', v.fehlt ? ersetze(T.fehlt, { x: v.fehlt }) : '', v.zuviel ? ersetze(T.zuviel, { x: v.zuviel }) : ''].filter(Boolean);
      rm.className = 'rueckmeldung falsch';
      rm.innerHTML = '<p class="rm-kopf"><span aria-hidden="true">✗</span> ' + (TRESOR ? fmt(U.tresor.alarm) + ' ' : '') + esc(A.falschText) + '</p>' +
        '<p class="zwischenstand">' + zeilen.map(esc).join(' · ') + '</p><p><strong>' + esc(A.tippVorwort) + '</strong> ' + fmt(k.tipp) + '</p>' +
        (gesperrt(z) ? '<p class="sperre">' + esc(ersetze(A.sperreText, { x: Math.ceil((z.sperreBis - Date.now()) / 1000) })) + '</p>' : '');
    } else {
      rm.className = 'rueckmeldung';
      rm.innerHTML = '';
    }
  }

  function zeichneKarte(i, frisch) {
    if (MEHRFACH) { zeichneMehrfach(i); return; }
    var k = U.karten[i], z = zustand[i], el = kartenEl[i];
    var rm = el.querySelector('.rueckmeldung');
    Array.prototype.forEach.call(el.querySelectorAll('.antwort'), function (btn) {
      var ku = btn.getAttribute('data-kuerzel');
      var sym = btn.querySelector('.symbol');
      btn.classList.remove('ist-richtig', 'ist-falsch');
      btn.disabled = false;
      sym.textContent = '';
      if (z.falsch.indexOf(ku) >= 0) { btn.classList.add('ist-falsch'); btn.disabled = true; sym.textContent = '✗'; }
      if (gesperrt(z) || pauseRest()) btn.disabled = true;
      if (z.geloest) {
        btn.disabled = true;
        if (ku === z.gewaehlt) { btn.classList.add('ist-richtig'); sym.textContent = '✓'; }
      }
    });
    el.classList.toggle('karte-richtig', z.geloest);
    el.classList.toggle('karte-tipp', !z.geloest && z.falsch.length > 0);
    if (WEICHE) zeichneGleis(el, z);
    if (z.geloest) {
      rm.className = 'rueckmeldung richtig';
      rm.innerHTML = '<p class="rm-kopf"><span aria-hidden="true">✓</span> ' + (WEICHE ? weicheKopf(z.gewaehlt) : esc(A.richtigText)) + '</p><p>' + fmt(erklaerungFuer(k, z.gewaehlt)) + '</p>';
    } else if (z.falsch.length) {
      rm.className = 'rueckmeldung falsch';
      rm.innerHTML = '<p class="rm-kopf"><span aria-hidden="true">✗</span> ' + esc(A.falschText) + '</p><p><strong>' + esc(A.tippVorwort) + '</strong> ' + fmt(k.tipp) + '</p>' +
        (gesperrt(z) ? '<p class="sperre">' + esc(ersetze(A.sperreText, { x: Math.ceil((z.sperreBis - Date.now()) / 1000) })) + '</p>' : '');
    } else {
      rm.className = 'rueckmeldung';
      rm.innerHTML = '';
    }
  }

  // Weichenspiel: nach dem Lösen fährt der Zug bis zur richtigen Weiche (oder bis zum Ziel)
  function haltIndex(kuerzel) {
    var W = U.weiche, n = W.weichen.map(function (w) { return w.kuerzel; }).indexOf(kuerzel);
    return n >= 0 ? n : W.weichen.length;          // Ziel = hinter der letzten Weiche
  }
  function zeichneGleis(el, z) {
    var W = U.weiche, halt = z.geloest ? haltIndex(z.gewaehlt) : -1;
    var gleis = el.querySelector('.gleis');
    gleis.style.setProperty('--halt', String(z.geloest ? halt : -1));
    gleis.classList.toggle('gleis-fertig', z.geloest);
    Array.prototype.forEach.call(el.querySelectorAll('.station'), function (st, n) {
      st.classList.toggle('station-ok', z.geloest && n < halt);
      st.classList.toggle('station-stopp', z.geloest && n === halt && n < W.weichen.length);
      st.classList.toggle('station-erreicht', z.geloest && n === halt && n === W.weichen.length);
      st.classList.toggle('station-aus', z.geloest && n > halt);
    });
  }
  function weicheKopf(kuerzel) {
    var W = U.weiche, n = haltIndex(kuerzel);
    return fmt(n >= W.weichen.length ? W.texte.ziel : ersetze(W.texte.halt, { x: n + 1 }));
  }

  function anzahlGeloest() { return zustand.filter(function (z) { return z.geloest; }).length; }
  function anzahlErsterVersuch() {
    return zustand.filter(function (z) { return z.geloest && z.falsch.length === 0; }).length;
  }

  function aktualisiere(frisch) {
    var n = U.karten.length, g = anzahlGeloest();
    document.getElementById('fortschritt-text').textContent = ersetze(A.fortschritt, { x: g, y: n });
    document.getElementById('fortschritt-balken').style.width = (100 * g / n) + '%';
    var bereich = document.getElementById('merksatz-bereich');
    if (g < n) { bereich.hidden = true; bereich.innerHTML = ''; return; }

    var erster = anzahlErsterVersuch();
    var mind = U.mindestens || 0;
    bereich.hidden = false;
    if (erster < mind) {
      bereich.className = 'durchklicken';
      bereich.innerHTML = '<h2>' + esc(A.durchklickenTitel) + '</h2><p>' +
        esc(ersetze(A.durchklickenText, { x: erster, y: n, z: mind })) + '</p>' +
        '<button type="button" class="knopf" id="neu-start">' + esc(A.durchklickenKnopf) + '</button>';
      document.getElementById('neu-start').addEventListener('click', zuruecksetzen);
    } else {
      bereich.className = 'abschluss';
      bereich.innerHTML =
        '<div class="weiter" role="status"><p class="weiter-titel"><span aria-hidden="true">✓</span> ' + esc(ersetze(A.fertigTitel, { x: U.titel.split(':')[0] })) + '</p>' +
        (U.danach ? '<p class="weiter-text">' + fmt(U.danach) + '</p>' : '') + '</div>' +
        '<div class="merksatz"><h2><span aria-hidden="true">📝</span> ' + esc(A.merksatzUeberschrift) + '</h2>' +
        '<p class="merksatz-text">' + fmt(U.merksatz) + '</p>' +
        '<p class="erster-versuch">' + esc(ersetze(A.ersterVersuch, { x: erster, y: n })) + '</p></div>' +
        // Belohnung: Minispiel (nur nach ehrlichem Lösen; Bestleistung erscheint auf der Lehrerseite)
        (U.belohnungsspiel ? '<div class="belohnung"><p>' + esc(A.spielText) + '</p>' +
          '<a class="knopf" id="spiel-start" href="spiel.html?ab=' + encodeURIComponent(id) + '">' + esc(A.spielKnopf) + '</a></div>' : '') +
        // schaltet eine andere Seite frei (z. B. das Dialog-Spiel w7dialog.html)
        (U.schaltetFrei ? '<div class="belohnung"><p>' + fmt(U.schaltetFrei.text) + '</p>' +
          '<a class="knopf" id="frei-start" href="' + esc(U.schaltetFrei.ziel) + '">' + esc(U.schaltetFrei.knopf) + '</a></div>' : '');
      var l = lokal();
      if (l) {
        var geloest = lade(GELOEST, l) || {};
        geloest[id] = Date.now();
        speichere(GELOEST, geloest, l);
        if (U.belohnungsspiel || U.schaltetFrei) { // schaltet spiel.html?ab=… für 12 Stunden frei („Noch einmal üben“ nimmt das nicht zurück)
          var frei = lade(PRAEFIX + 'spiel-frei', l) || {};
          frei[id] = Date.now();
          speichere(PRAEFIX + 'spiel-frei', frei, l);
        }
      }
    }
    if (frisch) {
      setTimeout(function () {
        try { bereich.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { bereich.scrollIntoView(); }
      }, 150);
    }
  }

  function zuruecksetzen() {
    if (!pauseRest()) document.getElementById('zu-schnell').hidden = true;
    zustand = leererZustand();
    speichere(SPEICHER, zustand);
    if (U.serie) { serie = 0; speichere(SERIE_SPEICHER, serie); zeichneSerie(false); }
    herzen = HERZEN;
    if (HERZEN) speichere(HERZ_SPEICHER, herzen);
    zeichneHerzen(false);
    ordne(true);
    var l = lokal();
    if (l) {
      var geloest = lade(GELOEST, l) || {};
      delete geloest[id];
      speichere(GELOEST, geloest, l);
    }
    kartenEl.forEach(function (el, i) { zeichneKarte(i, false); });
    aktualisiere(false);
    sende();
    window.scrollTo(0, 0);
  }

  document.getElementById('noch-einmal').addEventListener('click', zuruecksetzen);

  ordne(false);
  kartenEl.forEach(function (el, i) { zeichneKarte(i, false); });
  aktualisiere(false);
  if (herzLeiste && (MEHRFACH || WEICHE)) { // Herzreihe genau unter die stehende Fortschrittszeile setzen
    var setzeHerzen = function () { var f = document.querySelector('.fortschritt'); herzLeiste.style.top = (f.offsetHeight || 46) + 2 + 'px'; };
    setzeHerzen();
    window.addEventListener('resize', setzeHerzen);
    window.addEventListener('load', setzeHerzen);
    document.addEventListener('click', setzeHerzen);
  }
  // Seite während der Pause neu geladen: Hinweis mit Countdown wieder zeigen
  if (HERZEN && pauseRest()) zeigeHinweis(A.herzenWegTitel, ersetze(A.herzenWegText, { x: HERZEN }));

  // ---------- Namenseingabe mit Klassenwahl (anmeldung.js) ----------
  // Name, Klasse, Geräte-Kennung und „bestätigt“ teilen sich KB I und KB II (gleicher Server, gleiche Adresse).
  anmeldung = KB1Anmeldung({
    server: SERVER, raum: U.raum, texte: A, sperrwoerter: E.sperrwoerter, klassen: KLASSEN,
    schluessel: { name: NAME, geraet: GERAET, klasse: KLASSE, bestaetigt: GEMEINSAM + 'bestaetigt' },
    bereich: nameBereich, zeile: nameZeile, uebung: uebungTeil, stand: stand
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* egal */ });
  }
})();
