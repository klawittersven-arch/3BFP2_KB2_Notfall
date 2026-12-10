/* Dialog-Spiele wie ein Point-and-Click-Adventure: „Das SAFER-Gespräch“ (safer.html) und „Das leere Bett“ (w7dialog.html).
 * Welches Spiel läuft, steht in <body data-uebung="…">; die Texte kommen aus safer-inhalte.js bzw. w7dialog-inhalte.js.
 * Ablauf: Einleitung mit Regeln → Szenen mit je 3–4 Antworten (gemischt) → Reaktion von Herrn Brandt → nächste Szene …
 *         → eines von drei Enden (stabil | weiter | offen) mit Rückblick – oder Abbruch, wenn kein Herz mehr da ist.
 * Herzen = Vertrauen: Start mit U.herzenStart, höchstens U.herzenMax; +1 bei hilfreichen Antworten, −1 bei groben Fehlern.
 * Ohne Herz (streng): Abbruch, Neustart erst nach einer Pause (einstellungen.js „herzenPauseSekunden“, Standard 15 s).
 * Optionen (nur „Das leere Bett“): schritte, nurse/nurseNoetig (Prüfliste im Rückblick, Merker 'bereit' für ein gutes Ende),
 *   leisteOhneTreppe, vorladen, freischaltung (erst nach einer anderen Übung), Vorschau für Lehrkräfte (?vorschau=1).
 * Name, Klasse und Fortschrittsanzeige wie in app.js (anmeldung.js, gleicher Server).
 * Fortschritt für den Beamer: geloest = erreichte SAFER-Stufen (0–5, 5 = gutes Ende), gesamt = 5,
 * erster = gefundene Enden (0–3), neu = Abbrüche, falsch = gewählte Antworten, die ein Herz gekostet haben („Szene-Kürzel“). */
(function () {
  'use strict';

  var A = INHALTE.allgemein;
  var E = window.EINSTELLUNGEN || {};
  var id = document.body.getAttribute('data-uebung');
  var U = INHALTE[id];
  var T = U.texte;
  var STUFEN = U.schritte || ['S', 'A', 'F', 'E', 'R'];
  var LETZTE = STUFEN[STUFEN.length - 1];   // letzte Stufe zählt für den Beamer erst mit dem guten Ende
  var VORSCHAU = !!U.freischaltung && /[?&]vorschau=1/.test(location.search);
  var START = U.herzenStart || 1;
  var MAX = U.herzenMax || 3;

  var PRAEFIX = 'kb2-notfall-';
  var GEMEINSAM = PRAEFIX;
  var SPEICHER = PRAEFIX + id + '-spiel';   // laufendes Gespräch (sessionStorage)
  var ENDEN = PRAEFIX + id + '-enden';      // gefundene Enden (localStorage)
  var PAUSE = PRAEFIX + id + '-pause';      // Ende der Pause nach einem Abbruch (localStorage)
  var GELOEST = PRAEFIX + 'geloest';
  var NAME = GEMEINSAM + 'name';
  var KLASSE = GEMEINSAM + 'klasse';
  var GERAET = GEMEINSAM + 'geraet';
  var SERVER = VORSCHAU ? '' : String(E.serverAdresse || '').replace(/\/+$/, '');
  var KLASSEN = E.klassen || [];
  var PAUSE_MS = 1000 * (typeof E.herzenPauseSekunden === 'number' ? Math.max(0, E.herzenPauseSekunden) : 15);

  var KN = {};
  U.knoten.forEach(function (n) { KN[n.nr] = n; });
  var ENDNAMEN = Object.keys(U.enden).filter(function (k) { return k !== 'abbruch'; });

  // ---------- Hilfsfunktionen ----------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'); }
  function absaetze(s) { return String(s).split(/\n\s*\n/).map(function (p) { return '<p class="sf-text">' + fmt(p) + '</p>'; }).join(''); }
  function ersetze(s, w) { return String(s).replace(/\{(\w)\}/g, function (m, k) { return w[k] !== undefined ? w[k] : m; }); }
  function lade(schluessel, art) {
    try { var s = (art || window.sessionStorage).getItem(schluessel); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function speichere(schluessel, wert, art) {
    try { (art || window.sessionStorage).setItem(schluessel, JSON.stringify(wert)); } catch (e) { /* ohne Speicher geht es auch */ }
  }
  function lokal() { try { return window.localStorage; } catch (e) { return null; } }
  function mische(liste) {
    var a = liste.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function stufe(s) { return (U.kuerzel || {})[s] || s; }   // Buchstabe einer Stufe (S1 → S)
  function bildUrl(name) { return U.bilder + name + '.jpg'; }
  function vorladen() {
    (U.vorladen || ['aufgewuehlt', 'traurig', 'verschlossen', 'ruhiger']).forEach(function (n) { var b = new Image(); b.src = bildUrl(n); });
  }
  function bild(name, klein) {
    return '<img class="sf-bild' + (klein ? ' sf-bild-klein' : '') + '" src="' + esc(bildUrl(name)) + '" width="520" height="520" alt="">';
  }
  function knopf(text, idName, art) {
    return '<button type="button" class="knopf sf-knopf' + (art ? ' ' + art : '') + '" id="' + idName + '">' + esc(text) + '</button>';
  }
  function nachOben() { try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); } }

  // Bedingung wie 'alkohol' oder '!ruhigerRaum&anrufen'
  function gilt(bed) {
    if (!bed) return true;
    return String(bed).split('&').every(function (t) {
      t = t.trim();
      var nein = t.charAt(0) === '!';
      var wert = !!z.merker[nein ? t.slice(1) : t];
      return nein ? !wert : wert;
    });
  }
  function passend(liste) { return (liste || []).filter(function (x) { return gilt(x.wenn); }); }
  function antwortVon(knoten, k) { return knoten.antworten.filter(function (a) { return a.k === k; })[0]; }

  // ---------- Zustand ----------
  // phase: start | szene | reaktion | ende | abbruch
  function neuerDurchgang(alt) {
    return {
      v: 1, phase: alt ? 'szene' : 'start', knoten: U.start, herzen: START, merker: {}, besucht: [U.start],
      erreicht: {}, nurse: {}, verlauf: [], reihen: {}, ende: null, letzte: null,
      // bleibt über Durchgänge hinweg (für die Beamer-Ansicht)
      beste: alt ? alt.beste : 0, neu: alt ? alt.neu : 0, falsch: alt ? alt.falsch : []
    };
  }
  var z = lade(SPEICHER);
  if (!z || z.v !== 1 || !KN[z.knoten]) z = neuerDurchgang(null);
  function sichern() { speichere(SPEICHER, z); }
  function pauseRest() {
    var bis = Number(lade(PAUSE, lokal())) || 0, rest = bis - Date.now();
    return rest > 0 ? Math.min(rest, PAUSE_MS) : 0;
  }
  function gefundeneEnden() {
    var g = lade(ENDEN, lokal()) || {};
    return ENDNAMEN.filter(function (k) { return g[k]; });
  }
  function merkeEnde(k) {
    var l = lokal();
    if (!l) return;
    var g = lade(ENDEN, l) || {};
    g[k] = Date.now();
    speichere(ENDEN, g, l);
  }
  function anzahlErreicht(mitR) {
    return STUFEN.filter(function (s) { return z.erreicht[s] && (mitR || s !== LETZTE); }).length;
  }

  function nurseListe() { return Object.keys(U.nurse || {}).filter(function (n) { return (z.nurse || {})[n]; }); }

  // ---------- Fortschritt an den Beamer (anmeldung.js) ----------
  var anmeldung = { sende: function () {} };
  function stand() {
    var gut = z.phase === 'ende' && U.enden[z.ende] && U.enden[z.ende].gut;
    return {
      uebung: id,
      geloest: Math.min(STUFEN.length, Math.max(z.beste || 0, gut ? STUFEN.length : anzahlErreicht(false))),
      gesamt: STUFEN.length,
      erster: Math.min(5, gefundeneEnden().length),
      neu: Math.min(99, z.neu || 0),
      falsch: (z.falsch || []).slice(0, 50)
    };
  }
  function sende() { anmeldung.sende(); }

  // ---------- Seite ----------
  document.title = U.titel + ' – ' + A.kopfzeile;
  document.getElementById('kopfzeile').textContent = A.kopfzeile + ' · ' + U.ab;
  document.getElementById('titel').textContent = U.titel;
  var leiste = document.getElementById('sf-leiste');
  var buehne = document.getElementById('sf-buehne');
  var nameBereich = document.getElementById('name-bereich');
  var nameZeile = document.getElementById('name-zeile');
  var uebungTeil = document.getElementById('uebung-teil');
  var pauseUhr = null;

  function zeichneLeiste(wackeln) {
    var sichtbar = z.phase !== 'start';
    leiste.hidden = !sichtbar;
    if (!sichtbar) return;
    var herzen = '';
    for (var i = 0; i < MAX; i++) {
      herzen += '<span class="sf-herz' + (i < z.herzen ? '' : ' sf-herz-leer') + '">' + (i < z.herzen ? '❤️' : '🤍') + '</span>';
    }
    var treppe = STUFEN.map(function (s, i) {
      return '<span class="sf-stufe' + (z.erreicht[s] ? ' sf-stufe-voll' : '') + '" style="--i:' + i + '" title="' + esc(stufe(s) + ' – ' + U.stufen[s]) + '">' + stufe(s) + '</span>';
    }).join('');
    leiste.innerHTML =
      '<span class="sf-vertrauen"><span class="sf-label">' + esc(T.vertrauen) + '</span>' +
      '<span class="sf-herzen' + (wackeln ? ' sf-' + wackeln : '') + '" aria-label="' + z.herzen + ' von ' + MAX + ' Herzen">' + herzen + '</span></span>' + (U.leisteOhneTreppe ? '' :
      '<span class="sf-treppe-box"><span class="sf-label">' + esc(T.treppe) + '</span>' +
      '<span class="sf-treppe" aria-label="' + esc(T.treppe + ': ' + anzahlErreicht(true) + ' von ' + STUFEN.length + ' Stufen') + '">' + treppe + '</span></span>');
  }

  function szenenText(n) {
    var vor = passend(n.zusatz).map(function (x) { return x.text; }).join('');
    return fmt(vor + n.text);
  }

  function rueckblick() {
    if (!z.verlauf.length) return '';
    return '<ol class="sf-rueckblick">' + z.verlauf.map(function (v) {
      var n = KN[v.nr], a = antwortVon(n, v.k);
      var wirkung = a.wert > 0 ? '<span class="sf-wirkung sf-plus">' + esc(T.herzDazu) + '</span>'
        : (a.wert < 0 ? '<span class="sf-wirkung sf-minus">' + esc(T.herzWeg) + '</span>' : '<span class="sf-wirkung sf-null">±0</span>');
      return '<li class="sf-rb-' + (a.wert > 0 ? 'plus' : (a.wert < 0 ? 'minus' : 'null')) + '">' +
        '<span class="sf-rb-stufe" title="' + esc(U.stufen[n.stufe]) + '">' + esc(stufe(n.stufe)) + '</span>' +
        '<div class="sf-rb-inhalt"><p class="sf-rb-sie"><strong>' + esc(T.sieSagen) + ':</strong> ' + fmt(a.text) + ' ' + wirkung + '</p>' +
        '<p class="sf-rb-warum">' + fmt(a.warum) + '</p>' +
        (a.nurse ? '<p class="sf-rb-nurse">' + a.nurse.map(function (x) { return '<span class="sf-chip">NURSE: ' + esc(U.nurse[x].split(' – ')[0]) + '</span>'; }).join(' ') + '</p>' : '') +
        '</div></li>';
    }).join('') + '</ol>';
  }

  function merksatz() {
    return '<div class="merksatz sf-merksatz"><h2>' + esc(T.merksatzTitel) + '</h2><ol class="sf-safer">' +
      STUFEN.map(function (s) { return '<li><span class="sf-b">' + s + '</span> ' + esc(U.stufen[s]) + '</li>'; }).join('') +
      '</ol><p class="merksatz-text">' + fmt(T.merksatz) + '</p></div>';
  }

  // Prüfliste im Rückblick: Welche Schritte sind geschafft, welche fehlen? Welche NURSE-Elemente kamen vor? (nur mit U.nurse)
  function pruefliste() {
    if (!U.nurse) return '';
    function zeile(da, buchstabe, text) {
      return '<li class="' + (da ? 'sf-da' : 'sf-fehlt') + '"><span class="sf-b">' + esc(buchstabe) + '</span> <span class="sf-pr-text">' + esc(text) + '</span>' +
        '<span class="sf-haken" role="img" aria-label="' + (da ? 'geschafft' : 'fehlt') + '">' + (da ? '✓' : '✗') + '</span></li>';
    }
    var n = nurseListe();
    return '<div class="merksatz sf-merksatz sf-pruef"><h2>' + esc(T.pruefTitel) + '</h2><ol class="sf-safer">' +
      STUFEN.map(function (s) { return zeile(!!z.erreicht[s], stufe(s), U.stufen[s]); }).join('') + '</ol>' +
      '<h2>' + esc(T.nurseTitel) + '</h2><ol class="sf-safer">' +
      Object.keys(U.nurse).map(function (x) { return zeile(n.indexOf(x) >= 0, x, U.nurse[x]); }).join('') + '</ol>' +
      '<p class="merksatz-text">' + esc(ersetze(T.nurseText, { x: n.length, y: U.nurseNoetig })) + '</p></div>';
  }

  // Freischaltung: erst nach der angegebenen Übung, dann 12 Stunden lang (den Eintrag schreibt app.js, siehe U.schaltetFrei)
  function freigeschaltet() {
    var f = U.freischaltung;
    if (!f || VORSCHAU) return true;
    var wann = Number((lade(PRAEFIX + 'spiel-frei', lokal()) || {})[f.uebung]) || 0;
    return Date.now() - wann < 12 * 3600 * 1000;
  }
  function zeigeGesperrt() {
    var f = U.freischaltung;
    leiste.hidden = true;
    buehne.innerHTML = '<div class="sf-gesperrt" id="sf-gesperrt"><p class="sf-schloss" aria-hidden="true">🔒</p><h2>' + esc(f.titel) + '</h2><p>' + fmt(f.text) + '</p>' +
      '<a class="knopf" href="' + esc(f.ziel) + '">' + esc(f.knopf) + '</a></div>';
  }

  function endenZeile() {
    var g = gefundeneEnden().length, alle = ENDNAMEN.length;
    return '<p class="sf-enden">🏁 ' + esc(ersetze(T.endenText, { x: g, y: alle })) + '</p>' +
      '<p class="hinweis-klein">' + esc(g >= alle ? T.endenAlle : T.endenTipp) + '</p>';
  }

  function zeichne(wackeln) {
    if (pauseUhr) { clearInterval(pauseUhr); pauseUhr = null; }
    zeichneLeiste(wackeln);
    if (z.phase === 'start') {
      var ein = U.einleitung;
      buehne.innerHTML =
        '<p class="anweisung">' + fmt(U.anweisung) + '</p>' +
        '<h2 class="sf-titel">' + esc(ein.titel) + '</h2>' + bild(ein.bild) + absaetze(ein.text) +
        '<div class="sf-regeln"><h2>So geht es</h2><ul>' + U.regeln.map(function (r) { return '<li>' + fmt(r) + '</li>'; }).join('') + '</ul></div>' +
        knopf(T.startKnopf, 'sf-start');
      document.getElementById('sf-start').addEventListener('click', function () { z.phase = 'szene'; sichern(); zeichne(); nachOben(); });
      vorladen();
    } else if (z.phase === 'szene') {
      var n = KN[z.knoten];
      if (!z.reihen[n.nr]) { z.reihen[n.nr] = mische(n.antworten.map(function (a) { return a.k; })); sichern(); }
      buehne.innerHTML = bild(n.bild, true) +
        '<p class="sf-text sf-szene">' + szenenText(n) + '</p>' +
        '<p class="sf-frage">Was sagen oder tun Sie?</p>' +
        '<div class="sf-antworten" role="group">' + z.reihen[n.nr].map(function (k) {
          var a = antwortVon(n, k);
          return '<button type="button" class="antwort sf-antwort" data-k="' + esc(k) + '"><span class="beschriftung">' + fmt(a.text) + '</span></button>';
        }).join('') + '</div>';
      Array.prototype.forEach.call(buehne.querySelectorAll('.sf-antwort'), function (b) {
        b.addEventListener('click', function () { waehle(b.getAttribute('data-k')); });
      });
    } else if (z.phase === 'reaktion') {
      var kn = KN[z.letzte.nr], a = antwortVon(kn, z.letzte.k);
      var badge = a.wert > 0 ? '<span class="sf-badge sf-plus">' + esc(z.letzte.voll ? T.herzVoll : T.herzDazu) + '</span>'
        : (a.wert < 0 ? '<span class="sf-badge sf-minus">' + esc(T.herzWeg) + '</span>' : '');
      buehne.innerHTML = bild(a.bild || (a.wert < 0 ? 'verschlossen' : kn.bild), true) +
        '<div class="sf-sie"><span class="sf-sie-label">' + esc(T.sieSagen) + ':</span> ' + fmt(a.text) + '</div>' +
        '<div class="sf-reaktion sf-r-' + (a.wert > 0 ? 'plus' : (a.wert < 0 ? 'minus' : 'null')) + '" role="status">' + badge +
        '<p>' + fmt(a.rm) + '</p></div>' + knopf(T.weiterKnopf, 'sf-weiter');
      document.getElementById('sf-weiter').addEventListener('click', weiter);
    } else if (z.phase === 'ende') {
      var en = U.enden[z.ende];
      var v = en.varianten ? passend(en.varianten)[0] : en;
      buehne.innerHTML =
        '<div class="' + (en.gut ? 'weiter' : 'sf-offen') + '" role="status"><p class="' + (en.gut ? 'weiter-titel' : 'sf-offen-titel') + '">' +
        '<span aria-hidden="true">🏁</span> ' + esc(en.titel) + '</p></div>' +
        bild(en.bild) + absaetze(v.text) +
        (v.hinweis ? '<p class="sf-hinweis">' + fmt(v.hinweis) + '</p>' : '') +
        pruefliste() + endenZeile() +
        '<h2 class="sf-titel">' + esc(T.rueckblickTitel) + '</h2>' + rueckblick() +
        (U.nurse ? '' : merksatz()) + knopf(T.nochmalKnopf, 'sf-nochmal', 'knopf-zweit') +
        (T.zurueckKnopf ? '<a class="knopf knopf-zweit sf-zurueck" href="w7.html">' + esc(T.zurueckKnopf) + '</a>' : '');
      document.getElementById('sf-nochmal').addEventListener('click', neuStart);
    } else if (z.phase === 'abbruch') {
      var ab = U.enden.abbruch;
      var l = z.letzte ? antwortVon(KN[z.letzte.nr], z.letzte.k) : null;
      buehne.innerHTML =
        '<div class="sf-kollaps" role="alert"><h2>' + esc(ab.titel) + '</h2>' +
        (l ? '<p class="sf-sie-kurz"><strong>' + esc(T.letzteAntwort) + '</strong> ' + fmt(l.text) + '</p><p>' + fmt(l.rm) + '</p>' : '') +
        '</div>' + bild(ab.bild) + absaetze(ab.text) +
        (l ? '<p class="sf-hinweis"><strong>Warum?</strong> ' + fmt(l.warum) + '</p>' : '') +
        '<details class="sf-details"><summary>' + esc(T.rueckblickZeigen) + '</summary>' + rueckblick() + pruefliste() + '</details>' +
        '<p class="sf-pause" id="sf-pause" role="status"></p>' +
        knopf(T.neuKnopf, 'sf-neu');
      var neu = document.getElementById('sf-neu'), pauseEl = document.getElementById('sf-pause');
      neu.addEventListener('click', function () { if (!pauseRest()) neuStart(); });
      var tick = function () {
        var s = Math.ceil(pauseRest() / 1000);
        if (s > 0) {
          neu.disabled = true;
          neu.textContent = T.neuKnopf + ' (' + s + ' s)';
          pauseEl.textContent = ersetze(T.pauseText, { s: s });
        } else {
          if (pauseUhr) { clearInterval(pauseUhr); pauseUhr = null; }
          neu.disabled = false;
          neu.textContent = T.neuKnopf;
          pauseEl.textContent = T.pauseVorbei;
          pauseEl.className = 'sf-pause sf-pause-vorbei';
        }
      };
      tick();
      if (pauseRest()) pauseUhr = setInterval(tick, 500);
    }
  }

  // ---------- Ablauf ----------
  function waehle(k) {
    if (z.phase !== 'szene') return;
    var n = KN[z.knoten], a = antwortVon(n, k);
    if (!a) return;
    var voll = false, wackeln = '';
    if (a.wert > 0) { voll = z.herzen >= MAX; z.herzen = Math.min(MAX, z.herzen + 1); wackeln = 'dazu'; }
    if (a.wert < 0) {
      z.herzen = Math.max(0, z.herzen - 1);
      wackeln = 'weg';
      var code = n.nr + '-' + a.k;
      if (z.falsch.indexOf(code) < 0 && z.falsch.length < 50) z.falsch.push(code);
    }
    (a.merke || []).forEach(function (m) { z.merker[m] = true; });
    (a.erreicht || []).forEach(function (s) { z.erreicht[s] = true; });
    if (U.nurse) {
      z.nurse = z.nurse || {};
      (a.nurse || []).forEach(function (x) { z.nurse[x] = true; });
      z.merker.bereit = anzahlErreicht(true) === STUFEN.length && nurseListe().length >= (U.nurseNoetig || 0);
    }
    z.verlauf.push({ nr: n.nr, k: a.k });
    z.letzte = { nr: n.nr, k: a.k, voll: voll };
    z.beste = Math.max(z.beste || 0, anzahlErreicht(false));
    if (z.herzen <= 0) {
      z.phase = 'abbruch';
      z.neu = Math.min(99, (z.neu || 0) + 1);
      if (PAUSE_MS) speichere(PAUSE, Date.now() + PAUSE_MS, lokal());
    } else {
      z.phase = 'reaktion';
    }
    sichern();
    zeichne(wackeln);
    sende();
    nachOben();
  }

  function ziel(folge) {
    if (Array.isArray(folge)) {
      var f = passend(folge)[0];
      return f ? f.nach : null;
    }
    return folge;
  }

  function weiter() {
    if (z.phase !== 'reaktion') return;
    var a = antwortVon(KN[z.letzte.nr], z.letzte.k);
    var f = ziel(a.folge);
    if (typeof f === 'string' && f.indexOf('ende:') === 0) {
      z.phase = 'ende';
      z.ende = f.slice(5);
      var en = U.enden[z.ende];
      if (en.gut) {
        STUFEN.forEach(function (s) { z.erreicht[s] = true; });
        z.beste = STUFEN.length;
        merkeGeloest();
      }
      merkeEnde(z.ende);
      sichern();
      zeichne();
      sende();
      nachOben();
      return;
    }
    var nr = Number(f);
    // eingeschobene Szene (z. B. „Wer sind Sie eigentlich?“), höchstens einmal je Durchgang
    var ein = passend(KN[nr].vorher).filter(function (x) { return z.besucht.indexOf(x.knoten) < 0; })[0];
    if (ein) nr = ein.knoten;
    z.knoten = nr;
    if (z.besucht.indexOf(nr) < 0) z.besucht.push(nr);
    z.phase = 'szene';
    sichern();
    zeichne();
    nachOben();
  }

  function neuStart() {
    if (pauseRest()) return;
    z = neuerDurchgang(z);
    sichern();
    zeichne();
    sende();
    nachOben();
  }

  function merkeGeloest() {
    var l = lokal();
    if (!l) return;
    var g = lade(GELOEST, l) || {};
    g[id] = Date.now();
    speichere(GELOEST, g, l);
  }

  if (VORSCHAU) {
    var hinweis = document.createElement('p');
    hinweis.className = 'sf-vorschau';
    hinweis.textContent = T.vorschau;
    buehne.parentNode.insertBefore(hinweis, buehne);
  }
  if (!freigeschaltet()) { zeigeGesperrt(); return; }
  zeichne();

  // ---------- Namenseingabe mit Klassenwahl (anmeldung.js) ----------
  anmeldung = KB1Anmeldung({
    server: SERVER, raum: U.raum, texte: A, sperrwoerter: E.sperrwoerter, klassen: KLASSEN,
    schluessel: { name: NAME, geraet: GERAET, klasse: KLASSE, bestaetigt: GEMEINSAM + 'bestaetigt' },
    bereich: nameBereich, zeile: nameZeile, uebung: uebungTeil, stand: stand
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* egal */ });
  }
})();
