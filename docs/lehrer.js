/* Lehrerseite für den Beamer: zeigt live, wie weit eine Klasse mit den Übungen eines Arbeitsblatts ist.
 * Je Klasse und Arbeitsblatt eine eigene Seite, z. B. lehrer-3bfp2-2-ab1.html (ohne Kennwort). */
(function () {
  'use strict';

  var E = window.EINSTELLUNGEN || {};
  var SERVER = String(E.serverAdresse || '').replace(/\/+$/, '');
  var SEKUNDEN = Math.max(2, Number(E.aktualisierenSekunden) || 5);
  var raum = document.body.getAttribute('data-raum');           // z. B. 'k2-ab1'
  var ab = raum.split('-')[1];                                   // z. B. 'ab1'
  var UEBUNGEN = Object.keys(INHALTE).filter(function (k) { return INHALTE[k].raum === ab; });
  // ?nur=ab3a (auch mehrere: ?nur=ab3a,ab3b) → nur diese Übung(en) am Beamer zeigen
  var NUR = (new URLSearchParams(window.location.search).get('nur') || '').split(',')
    .map(function (s) { return s.trim(); }).filter(function (s) { return UEBUNGEN.indexOf(s) >= 0; });
  if (NUR.length) {
    UEBUNGEN = NUR;
    var kopf = document.querySelector('.l-kopf h1');
    if (kopf) kopf.textContent = kopf.textContent.split(' – ')[0] + ' – ' + NUR.map(function (k) { return INHALTE[k].titel; }).join(' · ');
    document.title = (kopf ? kopf.textContent : document.title) + ' · Fortschritt';
  }
  var MEDAILLE = ['🥇', '🥈', '🥉', '👍']; // Platz 1–3 Gold/Silber/Bronze, Platz 4 Daumen hoch, danach keins

  // „Keine Medaille“: Name antippen → ⛔ (z. B. QR-Code zu früh gescannt). Gilt je Übung, bleibt auch, wenn die Person
  // am Handy neu lädt oder neu angelegt wird (gemerkt nach Name, nur in diesem Browser, höchstens 12 Stunden).
  var SPERR_SCHL = 'keine-medaille:' + raum;
  var SPERR_DAUER = 12 * 3600 * 1000;
  function nameSchl(n) { return String(n || '').toLowerCase().replace(/[.\s]+/g, ' ').trim(); }
  function ladeSperren() {
    var s = {};
    try { s = JSON.parse(window.localStorage.getItem(SPERR_SCHL) || '{}') || {}; } catch (e) { s = {}; }
    var jetzt = Date.now();
    Object.keys(s).forEach(function (uid) {
      Object.keys(s[uid] || {}).forEach(function (n) { if (!(jetzt - s[uid][n] < SPERR_DAUER)) delete s[uid][n]; });
    });
    return s;
  }
  function speichereSperren(s) { try { window.localStorage.setItem(SPERR_SCHL, JSON.stringify(s)); } catch (e) { /* ohne Speicher nur bis zum Neuladen */ } }
  var sperren = ladeSperren();
  function gesperrt(uid, name) { return !!(sperren[uid] && sperren[uid][nameSchl(name)]); }
  // Gibt es auf diesem Arbeitsblatt eine Übung mit Belohnungsspiel? Dann steht die Bestleistung neben dem Namen.
  var MIT_SPIEL = UEBUNGEN.some(function (k) { return INHALTE[k].belohnungsspiel; });

  var inhalt = document.getElementById('l-inhalt');
  var status = document.getElementById('l-status');
  var fuss = document.getElementById('l-fuss');
  var letzterStand = null, timer = null;
  var fehlerJeUebung = {}; // uid → [{ nr, anzahl, wahl: {kuerzel: anzahl} }] (für die Besprechung)

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(s) { // **fett** → <strong>, *kursiv* → <em>
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  }
  function kurz(s, n) {
    s = String(s).replace(/\*/g, '');
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }
  function uhrzeit(ms) {
    var d = new Date(ms);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
  }

  // ---------- Server ----------
  function hole() {
    var url = SERVER + '/stand?raum=' + encodeURIComponent(raum);
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('Server antwortet mit ' + r.status);
      return r.json();
    }).then(function (daten) {
      letzterStand = daten;
      zeichne(daten);
      status.textContent = 'Stand ' + uhrzeit(daten.jetzt || Date.now()) + ' · ' + daten.eintraege.length +
        ' angemeldet · aktualisiert alle ' + SEKUNDEN + ' s';
      status.className = 'l-status';
    }).catch(function () {
      status.textContent = 'Keine Verbindung zum Server' + (letzterStand ? ' – angezeigt wird der letzte Stand' : '');
      status.className = 'l-status l-warnung';
    });
  }

  function sende(pfad, daten) {
    return fetch(SERVER + pfad, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(Object.assign({ raum: raum }, daten || {}))
    });
  }

  // ---------- Anzeige ----------
  function zeichne(daten) {
    var leute = daten.eintraege.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'de'); });
    var spitze = MIT_SPIEL ? Math.max.apply(null, [0].concat(leute.map(function (p) { return Number(p.spiel) || 0; }))) : 0;
    inhalt.innerHTML = UEBUNGEN.map(function (uid) {
      var U = INHALTE[uid];
      var DIALOG = U.art === 'dialog';   // Dialog-Spiele: Stufen statt Karten, Enden statt „erster Versuch“
      var n = U.gesamt || U.karten.length;
      var mind = U.mindestens || 0;
      var zeilen = leute.map(function (p) {
        var u = (p.uebungen || {})[uid];
        var g = u ? Math.min(u.geloest, n) : -1;
        return { p: p, u: u, g: g, fertig: g === n, klick: g === n && u.erster < mind, gesperrt: gesperrt(uid, p.name) };
      });
      // Siegeremojis: die ersten fünf, die die Übung ehrlich (✓, nicht ⚠) fertig hatten – nach dem Zeitpunkt „fertig“
      zeilen.filter(function (z) { return z.fertig && !z.klick && !z.gesperrt; })
        .sort(function (a, b) { return ((a.u.fertig || a.u.t || 0) - (b.u.fertig || b.u.t || 0)) || a.p.name.localeCompare(b.p.name, 'de'); })
        .slice(0, MEDAILLE.length).forEach(function (z, i) { z.medaille = MEDAILLE[i]; z.platz = i; });
      var fertig = zeilen.filter(function (z) { return z.fertig; }).length;
      var dabei = zeilen.filter(function (z) { return z.g > 0 && !z.fertig; }).length;
      var gesamt = zeilen.length;
      var offen = gesamt - fertig - dabei;
      zeilen.sort(function (a, b) {
        if (a.fertig !== b.fertig) return a.fertig ? -1 : 1;
        if ((a.platz !== undefined) !== (b.platz !== undefined)) return a.platz !== undefined ? -1 : 1;
        if (a.platz !== undefined) return a.platz - b.platz;
        if (a.g !== b.g) return b.g - a.g;
        return a.p.name.localeCompare(b.p.name, 'de');
      });
      var pillen = zeilen.map(function (z) {
        var anteil = z.g > 0 ? Math.round(100 * z.g / n) : 0;
        var art = z.fertig ? (z.klick ? 'l-pille l-klick' : 'l-pille l-fertig') : (z.g > 0 ? 'l-pille l-dabei' : 'l-pille l-offen');
        var erster = z.u ? Math.min(z.u.erster, n) : 0;
        var neu = z.u && z.u.neu ? z.u.neu : 0;
        // fertig: ✓ bzw. ⚠ mit der Zahl der Karten, die beim ERSTEN Versuch richtig waren; sonst: gelöst/gesamt
        var stand = DIALOG ? (z.fertig ? '✓ 🏁' + erster : (z.g >= 0 ? 'Stufe ' + z.g + '/' + n : '–')) :
          (z.fertig ? (z.klick ? '⚠ ' : '✓ ') + erster + '/' + n : (z.g >= 0 ? z.g + '/' + n : '–'));
        if (neu) stand += ' ↺' + (neu > 1 ? neu : '');
        var punkte = MIT_SPIEL ? Number(z.p.spiel) || 0 : 0;
        var titel = (DIALOG ? (z.fertig ? 'fertig – gutes Ende erreicht, gefundene Enden: ' + erster :
          (z.g >= 0 ? 'dabei – ' + (U.schritte ? 'SPIKES-Schritte' : 'SAFER-Stufen') + ' geschafft: ' + z.g + ' von ' + n : 'noch nicht begonnen')) :
          (z.fertig ? 'fertig – beim ersten Versuch richtig: ' + erster + ' von ' + n :
          (z.g >= 0 ? 'dabei – gelöst: ' + z.g + ' von ' + n : 'noch nicht begonnen'))) +
          (neu ? ' · ' + neu + (DIALOG ? '× Gespräch abgebrochen (keine Herzen mehr)' : (U.herzen ? '× neu gestartet (keine Herzen mehr oder zu schnell geklickt)' : '× wegen zu schneller Fehler neu gestartet')) : '') +
          (punkte ? ' · Bestleistung im Spiel: ' + punkte + (punkte === spitze ? ' (höchste der Klasse)' : '') : '');
        // Bestleistung im Belohnungsspiel (⭐ = höchste der Klasse; kein Pokal, damit es nicht wie Platz 1 aussieht)
        var spielHtml = punkte ? '<span class="l-spiel' + (punkte === spitze ? ' l-spitze' : '') + '">' +
          (punkte === spitze ? '⭐ ' : '🎮 ') + punkte.toLocaleString('de-DE') + '</span>' : '';
        return '<li class="' + art + (neu ? ' l-neu' : '') + '" style="--anteil:' + anteil + '%"' + (titel ? ' title="' + esc(titel) + '"' : '') + '>' +
          (z.medaille ? '<span class="l-medaille" aria-label="Platz ' + (z.platz + 1) + '">' + z.medaille + '</span>' : '') +
          (z.gesperrt ? '<span class="l-medaille" aria-label="keine Medaille">⛔</span>' : '') +
          '<button type="button" class="l-name" data-uebung="' + uid + '" data-name="' + esc(z.p.name) + '" title="' +
          (z.gesperrt ? 'Antippen: Medaille wieder erlauben' : 'Antippen: keine Medaille (z. B. zu früh gescannt)') + '">' + esc(z.p.name) + '</button><span class="l-stand">' + stand + '</span>' + spielHtml +
          '<button type="button" class="l-weg" data-id="' + esc(z.p.id) + '" data-name="' + esc(z.p.name) + '" aria-label="' + esc(z.p.name) + ' entfernen">×</button></li>';
      }).join('');
      // Welche Karten waren beim ersten Versuch am häufigsten falsch – und welche Antwort wurde gewählt?
      var zaehler = {};
      zeilen.forEach(function (z) {
        if (!z.u || !z.u.falsch) return;
        z.u.falsch.forEach(function (x) {
          var teile = String(x).split('-');
          var nr = Number(teile[0]);
          if (!nr) return;
          var e = zaehler[nr] = zaehler[nr] || { nr: nr, anzahl: 0, wahl: {} };
          e.anzahl++;
          if (teile[1]) e.wahl[teile[1]] = (e.wahl[teile[1]] || 0) + 1;
        });
      });
      var liste = Object.keys(zaehler).map(function (nr) { return zaehler[nr]; })
        .sort(function (a, b) { return b.anzahl - a.anzahl || a.nr - b.nr; });
      fehlerJeUebung[uid] = liste;
      var oftHtml = liste.length ? '<h3>' + (DIALOG ? 'Diese Antworten kosteten oft Vertrauen' : 'Oft falsch beim ersten Versuch') +
        ' <span class="l-klein">– antippen zum Besprechen</span></h3><ol class="l-oft">' +
        liste.slice(0, 3).map(function (o, i) {
          var karte = U.karten.filter(function (k) { return k.nummer === o.nr; })[0];
          return '<li><button type="button" class="l-oft-knopf" data-uebung="' + uid + '" data-index="' + i + '">' +
            '<strong>' + (U.zufaellig ? '' : (DIALOG ? 'Szene ' : 'Karte ') + o.nr + ' · ') + o.anzahl + '×</strong> ' + esc(kurz(karte ? karte.text : '', 90)) + '</button></li>';
        }).join('') + '</ol>' : '';
      var proz = function (x) { return gesamt ? (100 * x / gesamt) : 0; };
      return '<section class="l-karte" data-uebung="' + uid + '">' +
        '<h2>' + esc(U.titel) + '</h2>' +
        '<p class="l-zahl"><strong>' + fertig + '</strong> von ' + gesamt + ' fertig' +
        (dabei ? ' <span class="l-dabei-text">· ' + dabei + ' dabei</span>' : '') + '</p>' +
        '<div class="l-balken" role="img" aria-label="' + fertig + ' fertig, ' + dabei + ' dabei, ' + offen + ' noch nicht begonnen">' +
        '<span class="l-b-fertig" style="width:' + proz(fertig) + '%"></span>' +
        '<span class="l-b-dabei" style="width:' + proz(dabei) + '%"></span></div>' +
        (gesamt ? '<ul class="l-pillen">' + pillen + '</ul>' : '<p class="l-leer">Noch niemand angemeldet.</p>') +
        oftHtml + '</section>';
    }).join('');
    Array.prototype.forEach.call(inhalt.querySelectorAll('.l-oft-knopf'), function (b) {
      b.addEventListener('click', function () {
        besprechen(b.getAttribute('data-uebung'), Number(b.getAttribute('data-index')));
      });
    });
    Array.prototype.forEach.call(inhalt.querySelectorAll('.l-name'), function (b) {
      b.addEventListener('click', function () {
        var uid = b.getAttribute('data-uebung'), name = b.getAttribute('data-name'), n = nameSchl(name);
        var schon = gesperrt(uid, name);
        if (!window.confirm(schon ? '„' + name + '“ darf bei „' + INHALTE[uid].titel + '“ wieder eine Medaille bekommen?'
          : '„' + name + '“ bekommt bei „' + INHALTE[uid].titel + '“ keine Medaille (⛔)?')) return;
        sperren = ladeSperren();
        sperren[uid] = sperren[uid] || {};
        if (schon) delete sperren[uid][n]; else sperren[uid][n] = Date.now();
        speichereSperren(sperren);
        if (letzterStand) zeichne(letzterStand);
      });
    });
    Array.prototype.forEach.call(inhalt.querySelectorAll('.l-weg'), function (b) {
      b.addEventListener('click', function () {
        if (!window.confirm('„' + b.getAttribute('data-name') + '“ von der Liste entfernen?')) return;
        sende('/entfernen', { id: b.getAttribute('data-id') }).then(hole, hole);
      });
    });
  }

  // ---------- Besprechen: eine Karte groß auf dem Beamer ----------
  // Zeigt die Aussage und bei den falschen Antworten, wie viele sie zuerst gewählt haben.
  // Die richtige Antwort bleibt verdeckt, bis „Auflösen“ geklickt wird. Keine Namen.
  var ansicht = null;
  function besprechen(uid, index) {
    var liste = (fehlerJeUebung[uid] || []).slice();
    if (!liste.length) return;
    index = Math.max(0, Math.min(index, liste.length - 1));
    var U = INHALTE[uid];
    var o = liste[index];
    var k = U.karten.filter(function (x) { return x.nummer === o.nr; })[0];
    if (!k) return;
    var DIALOG = U.art === 'dialog';
    // Dialog: jede Szene hat eigene Antworten; „richtig“ = alle hilfreichen (wert > 0)
    var knoepfeListe = k.antworten ? k.antworten.map(function (a) { return { kuerzel: a.kuerzel, text: a.text }; })
      : (U.mehrfach ? U.knoepfe.concat([U.keine]) : U.knoepfe);
    var richtige = k.antworten ? k.antworten.filter(function (a) { return a.wert > 0; }).map(function (a) { return a.kuerzel; })
      : (Array.isArray(k.richtig) ? k.richtig : (U.mehrfach ? k.richtig.split('') : [k.richtig]));
    // Mehrfachauswahl: gemeldet wird die ganze Auswahl, z. B. 'BW' → je Regel zählen, wie oft sie dabei war
    var wahl = o.wahl;
    if (U.mehrfach) {
      wahl = {};
      Object.keys(o.wahl).forEach(function (f) { f.split('').forEach(function (x) { wahl[x] = (wahl[x] || 0) + o.wahl[f]; }); });
    }
    if (!ansicht) {
      ansicht = document.createElement('div');
      ansicht.className = 'l-besprechen';
      ansicht.setAttribute('role', 'dialog');
      ansicht.setAttribute('aria-modal', 'true');
      document.body.appendChild(ansicht);
      document.addEventListener('keydown', tasten);
    }
    ansicht.setAttribute('data-uebung', uid);
    ansicht.setAttribute('data-index', index);
    var knoepfe = knoepfeListe.map(function (b) {
      var n = wahl[b.kuerzel] || 0;
      var istRichtig = richtige.indexOf(b.kuerzel) >= 0;
      return '<div class="l-b-antwort' + (istRichtig ? ' l-b-loesung' : '') + (n ? ' l-b-gewaehlt' : '') + '">' +
        '<span class="l-b-text">' + esc(b.text) + '</span>' +
        '<span class="l-b-zahl">' + (n ? n + (DIALOG ? '× gewählt' : '× zuerst gewählt') : '') + '</span></div>';
    }).join('');
    var gewaehlt = knoepfeListe.filter(function (b) { return wahl[b.kuerzel]; });
    var frage = U.mehrfach ? U.beamerFrage : gewaehlt.length === 1 ? 'Was spricht für „' + gewaehlt[0].text + '“ – und was dagegen?' :
      'Was spricht für die gewählten Antworten – und was dagegen?';
    var erklaerung = k.antworten ? k.antworten.filter(function (a) { return a.wert > 0; }).map(function (a) { return a.warum; }).join(' ') :
      Array.isArray(k.erklaerung) ? k.erklaerung.join(' ') : (typeof k.erklaerung === 'object' ? (k.erklaerung[richtige[0]] || '') : (k.erklaerung || ''));
    ansicht.innerHTML = '<div class="l-b-kopf"><span>' + esc(U.titel) + (DIALOG ? ' · Szene ' + o.nr + ' · ' + o.anzahl + '× Vertrauen verloren' :
      ' · Karte ' + o.nr + ' · beim ersten Versuch ' + o.anzahl + '× falsch') + '</span><button type="button" class="l-knopf l-zweit" id="l-b-zu">Schließen</button></div>' +
      '<p class="l-b-aussage">' + fmt(k.text) + '</p>' +
      '<div class="l-b-knoepfe">' + knoepfe + '</div>' +
      '<p class="l-b-frage">' + esc(frage) + '</p>' +
      '<div class="l-b-erklaerung" hidden><strong>✓ Lösung:</strong> ' +
      fmt(erklaerung) + '</div>' +
      '<div class="l-b-leiste">' +
      '<button type="button" class="l-knopf" id="l-b-auf">Auflösen</button>' +
      (index > 0 ? '<button type="button" class="l-knopf l-zweit" id="l-b-zurueck">← Vorherige ' + (DIALOG ? 'Szene' : 'Karte') + '</button>' : '') +
      (index < liste.length - 1 ? '<button type="button" class="l-knopf l-zweit" id="l-b-weiter">Nächste ' + (DIALOG ? 'Szene' : 'Karte') + ' →</button>' : '') +
      '</div>';
    document.getElementById('l-b-zu').addEventListener('click', schliesse);
    document.getElementById('l-b-auf').addEventListener('click', aufloesen);
    var z = document.getElementById('l-b-zurueck'), w = document.getElementById('l-b-weiter');
    if (z) z.addEventListener('click', function () { besprechen(uid, index - 1); });
    if (w) w.addEventListener('click', function () { besprechen(uid, index + 1); });
    document.getElementById('l-b-auf').focus();
  }
  function aufloesen() {
    if (!ansicht || !ansicht.querySelector('.l-b-erklaerung')) return;
    ansicht.classList.add('l-aufgeloest');
    ansicht.querySelector('.l-b-erklaerung').hidden = false;
    ansicht.querySelector('.l-b-frage').hidden = true;
    var b = document.getElementById('l-b-auf');
    if (b) b.hidden = true;
  }
  function schliesse() {
    if (!ansicht) return;
    document.removeEventListener('keydown', tasten);
    ansicht.parentNode.removeChild(ansicht);
    ansicht = null;
  }
  function tasten(ev) {
    if (!ansicht) return;
    var uid = ansicht.getAttribute('data-uebung'), i = Number(ansicht.getAttribute('data-index'));
    if (ev.key === 'Escape') schliesse();
    else if (ev.key === 'ArrowRight' && document.getElementById('l-b-weiter')) besprechen(uid, i + 1);
    else if (ev.key === 'ArrowLeft' && document.getElementById('l-b-zurueck')) besprechen(uid, i - 1);
  }

  var NUR_DIALOG = UEBUNGEN.every(function (k) { return INHALTE[k].art === 'dialog'; });
  // Regel-Übung und Dialog-Spiel auf einer Seite (z. B. raum kb2w7): beide Anzeigen erklären
  var MIT_DIALOG = !NUR_DIALOG && UEBUNGEN.some(function (k) { return INHALTE[k].art === 'dialog'; });
  function zeichneFuss() {
    fuss.innerHTML = '<button type="button" class="l-knopf l-zweit" id="l-leeren">Liste leeren (neue Stunde)</button>' +
      '<p class="l-hinweis">' + (NUR_DIALOG
        ? '✓ 🏁2 = fertig (gutes Ende erreicht), 2 von 3 Enden gefunden · Stufe 3/5 = dabei, bis zum dritten SAFER-Schritt gekommen · ' +
          '↺ = Gespräch abgebrochen (keine Herzen mehr) · 🥇 🥈 🥉 👍 = Platz 1 bis 4 (wer zuerst mit ✓ fertig war) · Name antippen = ⛔ keine Medaille (z. B. zu früh gescannt). '
        : '✓ 9/12 = fertig, 9 von 12 Karten beim ersten Versuch richtig · ⚠ = fertig, aber zu wenige beim ' +
          'ersten Versuch richtig (durchgeklickt?) · 6/12 = dabei · ↺ = neu gestartet (zu schnelle Fehler oder keine Herzen mehr) · 🥇 🥈 🥉 👍 = Platz 1 bis 4 (wer zuerst mit ✓ fertig war) · Name antippen = ⛔ keine Medaille (z. B. zu früh gescannt). ') +
      (MIT_DIALOG ? UEBUNGEN.filter(function (k) { return INHALTE[k].art === 'dialog'; }).map(function (k) {
        var D = INHALTE[k];
        return '<strong>Spiel „' + esc(D.titel) + '“:</strong> ✓ 🏁2 = gutes Ende erreicht, 2 von 3 Enden gefunden · Stufe 3/' + D.gesamt +
          ' = dabei, 3 von ' + D.gesamt + ' Schritten geschafft · ↺ = Gespräch abgebrochen (keine Herzen mehr) · eigene Medaillen für die ersten fünf mit gutem Ende. ';
      }).join('') : '') +
      (MIT_SPIEL ? '🎮 = Bestleistung im Belohnungsspiel „Notfall-Run!“ (⭐ = höchste der Klasse). ' : '') +
      'Namen und Fortschritt werden nach spätestens 12 Stunden automatisch gelöscht.</p>';
    document.getElementById('l-leeren').addEventListener('click', function () {
      if (!window.confirm('Alle Namen und Fortschritte dieser Klasse für dieses Arbeitsblatt löschen?')) return;
      sperren = {};
      speichereSperren(sperren);
      sende('/leeren').then(hole, hole);
    });
  }

  function stoppe() { if (timer) { clearInterval(timer); timer = null; } }
  function starte() {
    stoppe();
    inhalt.innerHTML = '<p class="l-leer">Lade …</p>';
    zeichneFuss();
    hole();
    timer = setInterval(hole, SEKUNDEN * 1000);
  }

  if (!SERVER) {
    inhalt.innerHTML = '<section class="l-karte l-schmal"><h2>Noch nicht eingerichtet</h2>' +
      '<p>Tragen Sie in <code>docs/einstellungen.js</code> bei <code>serverAdresse</code> die Adresse Ihres Cloudflare-Workers ein ' +
      '(siehe README, Abschnitt „Fortschrittsanzeige einrichten“).</p></section>';
    return;
  }
  starte();
})();
