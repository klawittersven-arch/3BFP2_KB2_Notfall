/* ILS „Empathisch reagieren mit NURSE“ – Technik (Texte in ils-nurse-inhalte.js)
 * Anonym: Es wird nichts an einen Server gesendet. Im Browser gespeichert werden nur
 * „Quiz geschafft“ und das Ende einer Herzen-Pause (localStorage, falls verfügbar). */
(function () {
  'use strict';

  var A = document.getElementById('ansicht');
  var PAUSE_SCHLUESSEL = ILS.speicherSchluessel + '-pause-bis';

  document.getElementById('kopfzeile').textContent = ILS.kopfzeile;
  document.getElementById('titel').textContent = ILS.titel;

  // ---------- kleine Hilfen ----------
  function lies(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function schreib(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ohne Speicher geht es auch */ } }
  function loesch(k) { try { window.localStorage.removeItem(k); } catch (e) { /* egal */ } }

  function el(tag, klasse, html) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function mischen(liste) {
    var a = liste.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function leeren() { A.innerHTML = ''; window.scrollTo(0, 0); }
  function textLaenge(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent.length; }

  // ---------- Zustand ----------
  var z = { reihe: [], pos: 0, herzen: ILS.herzen, timer: null };

  // ---------- Start ----------
  function zeigeStart() {
    leeren();
    var pauseBis = Number(lies(PAUSE_SCHLUESSEL) || 0);
    if (pauseBis > Date.now()) { zeigeHerzenPause(); return; }

    if (lies(ILS.speicherSchluessel) === 'ja') {
      var g = el('section', 'start-box');
      g.appendChild(el('h2', '', ILS.start.schonGeschafft));
      var k = el('div', 'start-knoepfe');
      var zurL = el('button', 'knopf', ILS.start.zurLoesung); zurL.type = 'button'; zurL.onclick = zeigeLoesung;
      var neu = el('button', 'knopf knopf-zweit', ILS.start.nochmal); neu.type = 'button'; neu.onclick = zeigeSituation;
      k.appendChild(zurL); k.appendChild(neu); g.appendChild(k);
      A.appendChild(g);
      return;
    }

    var box = el('section', 'start-box');
    box.appendChild(el('h2', '', 'Bevor es losgeht'));
    box.appendChild(el('p', '', ILS.start.frage));
    var kn = el('div', 'start-knoepfe');
    var ja = el('button', 'knopf', ILS.start.ja); ja.type = 'button'; ja.id = 'start-ja'; ja.onclick = zeigeSituation;
    var nein = el('button', 'knopf knopf-zweit', ILS.start.nein); nein.type = 'button'; nein.id = 'start-nein';
    nein.onclick = function () {
      if (!box.querySelector('.noch-nicht')) box.appendChild(el('p', 'noch-nicht', ILS.start.neinText));
    };
    kn.appendChild(ja); kn.appendChild(nein); box.appendChild(kn);
    A.appendChild(box);

    var r = el('ul', 'regeln');
    ILS.start.regeln.forEach(function (t) { r.appendChild(el('li', '', t)); });
    A.appendChild(r);
  }

  // ---------- Situation, dann Quiz ----------
  function zeigeSituation() {
    leeren();
    var s = el('section', 'situation');
    s.appendChild(el('p', '', ILS.situation));
    s.appendChild(el('p', 'zitat', ILS.sohnSagt));
    A.appendChild(s);
    A.appendChild(el('p', 'anweisung', 'Auf den nächsten Karten lesen Sie Antworten an den Sohn und Aussagen seiner Familie.'));
    var los = el('button', 'knopf weiter-knopf', 'Los geht’s'); los.type = 'button'; los.id = 'los';
    los.onclick = starteQuiz;
    A.appendChild(los);
  }

  function starteQuiz() {
    z.reihe = mischen(ILS.karten.map(function (_, i) { return i; }));
    z.pos = 0;
    z.herzen = ILS.herzen;
    zeigeKarte();
  }

  function herzLeiste() {
    var l = el('div', 'herz-leiste');
    var h = '';
    for (var i = 0; i < ILS.herzen; i++) h += i < z.herzen ? '❤️' : '<span class="herz-weg">🤍</span>';
    l.appendChild(el('span', 'herzen-reihe', h));
    l.appendChild(el('span', 'herz-text', 'Karte ' + (z.pos + 1) + ' von ' + z.reihe.length));
    var spur = el('span', 'fortschritt-spur');
    var balken = el('span', 'fortschritt-balken');
    balken.style.width = Math.round(z.pos / z.reihe.length * 100) + '%';
    spur.appendChild(balken); l.appendChild(spur);
    return l;
  }

  function zeigeKarte() {
    leeren();
    var k = ILS.karten[z.reihe[z.pos]];
    var leiste = herzLeiste();
    A.appendChild(leiste);

    var karte = el('article', 'karte');
    karte.setAttribute('data-karte', k.id);
    var optionen, lesbar;

    if (k.art === 'nurse') {
      karte.appendChild(el('p', 'karten-art', 'NURSE oder Stolperfalle?'));
      karte.appendChild(el('p', 'vorspann', 'Der Sohn: ' + ILS.sohnSagt + '<br>Eine Pflegefachperson antwortet:'));
      karte.appendChild(el('p', 'karte-text', k.text));
      optionen = ILS.nurseKnoepfe.map(function (b) { return { text: b.text, richtig: b.wert === k.richtig, tipp: k.tipp }; });
      lesbar = textLaenge(k.text);
    } else {
      karte.appendChild(el('p', 'karten-art', k.ueberschrift));
      karte.appendChild(el('p', 'vorspann', k.vorspann));
      karte.appendChild(el('p', 'karte-text', k.text));
      optionen = mischen(k.optionen);
      lesbar = textLaenge(k.text) + optionen.reduce(function (s, o) { return s + (o.text.length > 20 ? o.text.length : 0); }, 0);
    }

    var lang = optionen.some(function (o) { return o.text.length > 26; });
    var gitter = el('div', 'knoepfe ' + (k.art === 'nurse' ? 'knoepfe-lang knoepfe-6' : (lang ? 'knoepfe-1' : '')));
    var rm = el('div', 'rueckmeldung');
    var leseHinweis = null;
    var mindestMs = Math.min(ILS.lesezeit.hoechstensMs, ILS.lesezeit.grundMs + lesbar * ILS.lesezeit.jeZeichenMs);
    var gezeigtUm = Date.now();
    var gesperrtBis = 0;
    var fertig = false;
    var knoepfe = [];

    optionen.forEach(function (o) {
      var b = el('button', 'antwort');
      b.type = 'button';
      b.textContent = o.text;
      b.onclick = function () { antwort(o, b); };
      knoepfe.push(b);
      gitter.appendChild(b);
    });

    function antwort(o, b) {
      if (fertig || b.disabled) return;
      var jetzt = Date.now();
      if (jetzt < gesperrtBis) return;
      if (jetzt - gezeigtUm < mindestMs) {
        if (!leseHinweis) { leseHinweis = el('p', 'lese-hinweis', '⏳ Zu schnell! Lesen Sie zuerst die ganze Karte in Ruhe.'); karte.insertBefore(leseHinweis, rm); }
        return;
      }
      if (leseHinweis) { leseHinweis.remove(); leseHinweis = null; }

      if (o.richtig) {
        fertig = true;
        b.classList.add('ist-richtig');
        b.innerHTML = '<span class="symbol" aria-hidden="true">✓</span> ' + b.innerHTML;
        karte.classList.remove('karte-tipp');
        karte.classList.add('karte-richtig');
        knoepfe.forEach(function (x) { x.disabled = true; });
        rm.className = 'rueckmeldung richtig';
        rm.innerHTML = '<p class="rm-kopf">✓ Richtig!</p><p>' + k.erklaerung + '</p>';
        var letzte = z.pos === z.reihe.length - 1;
        var w = el('button', 'knopf weiter-knopf', letzte ? 'Fertig' : 'Weiter');
        w.type = 'button'; w.id = 'weiter';
        w.onclick = function () {
          if (letzte) { zeigeGeschafft(); } else { z.pos++; zeigeKarte(); }
        };
        karte.appendChild(w);
        w.focus({ preventScroll: true });
        w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      // falsch
      z.herzen--;
      b.classList.add('ist-falsch');
      b.disabled = true;
      karte.classList.add('karte-tipp');
      var alleWeg = z.herzen <= 0;
      rm.className = 'rueckmeldung falsch';
      rm.innerHTML = '<p class="rm-kopf">✗ Leider nicht richtig – ' + (alleWeg ? 'das war Ihr letztes Herz.' : 'ein Herz weniger.') + '</p>' +
        '<p><strong>Tipp:</strong> ' + (o.tipp || k.tipp || '') + '</p>';
      var neu = herzLeiste();
      leiste.replaceWith(neu); leiste = neu;
      leiste.classList.add('wackeln');

      if (alleWeg) {
        fertig = true;
        knoepfe.forEach(function (x) { x.disabled = true; });
        schreib(PAUSE_SCHLUESSEL, String(Date.now() + ILS.pauseNachHerzenSekunden * 1000));
        z.timer = setTimeout(zeigeHerzenPause, 3500);
        return;
      }

      var sek = ILS.sperreNachFehlerSekunden;
      if (sek > 0) {
        gesperrtBis = Date.now() + sek * 1000;
        var sp = el('p', 'sperre', 'Lesen Sie den Tipp – weiter in ' + sek + ' s');
        rm.appendChild(sp);
        var iv = setInterval(function () {
          var rest = Math.ceil((gesperrtBis - Date.now()) / 1000);
          if (rest <= 0) { clearInterval(iv); sp.remove(); } else { sp.textContent = 'Lesen Sie den Tipp – weiter in ' + rest + ' s'; }
        }, 250);
      }
    }

    karte.appendChild(gitter);
    karte.appendChild(rm);
    A.appendChild(karte);
  }

  // ---------- Alle Herzen weg ----------
  function zeigeHerzenPause() {
    leeren();
    var bis = Number(lies(PAUSE_SCHLUESSEL) || 0) || (Date.now() + ILS.pauseNachHerzenSekunden * 1000);
    var box = el('section', 'herzen-pause');
    box.appendChild(el('h2', '', '💔 Alle Herzen sind weg'));
    box.appendChild(el('p', '', 'Kein Problem! Lesen Sie den Infokasten „Das NURSE-Modell“ auf dem Arbeitsblatt noch einmal. Dann starten Sie neu – die Karten kommen in einer neuen Reihenfolge.'));
    var b = el('button', 'knopf', ''); b.type = 'button'; b.id = 'neu-starten';
    box.appendChild(b);
    A.appendChild(box);
    function stellen() {
      var rest = Math.ceil((bis - Date.now()) / 1000);
      if (rest > 0) { b.disabled = true; b.textContent = 'Neu starten in ' + rest + ' s'; return true; }
      b.disabled = false; b.textContent = 'Quiz neu starten';
      return false;
    }
    if (stellen()) {
      var iv = setInterval(function () { if (!stellen()) clearInterval(iv); }, 250);
    }
    b.onclick = function () { loesch(PAUSE_SCHLUESSEL); starteQuiz(); };
  }

  // ---------- Geschafft ----------
  function zeigeGeschafft() {
    schreib(ILS.speicherSchluessel, 'ja');
    leeren();
    var g = el('section', 'geschafft');
    g.appendChild(el('h2', '', ILS.geschafft.titel));
    g.appendChild(el('p', '', ILS.geschafft.text));
    var b = el('button', 'knopf', ILS.geschafft.knopf); b.type = 'button'; b.id = 'zur-loesung';
    b.onclick = zeigeLoesung;
    g.appendChild(b);
    A.appendChild(g);
  }

  // ---------- Musterlösung ----------
  function pdfKnopf() {
    var a = el('a', 'knopf pdf-knopf', ILS.loesung.pdfKnopf);
    a.href = ILS.pdfAdresse; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  function zeigeLoesung() {
    leeren();
    var s = el('section', 'loesung');
    s.appendChild(el('h2', '', ILS.loesung.titel));
    s.appendChild(el('p', 'loesung-hinweis', ILS.loesung.hinweis));
    s.appendChild(pdfKnopf());
    s.appendChild(el('div', 'loesung-inhalt', ILS.loesung.html));
    var unten = pdfKnopf(); unten.style.marginTop = '20px';
    s.appendChild(unten);
    var nochmal = el('button', 'link-knopf', ILS.start.nochmal); nochmal.type = 'button';
    nochmal.onclick = zeigeSituation;
    var f = el('p', 'fuss'); f.appendChild(nochmal); s.appendChild(f);
    A.appendChild(s);
  }

  zeigeStart();
})();
