/* ==========================================================================
   ILS „Empathisch reagieren mit NURSE“ (KB II, 3BFP2/2) – alle Texte
   ==========================================================================
   Seite: ils-nurse.html (QR-Code auf dem ILS-Arbeitsblatt, qr/qr_ils-nurse.png)
   Anonym: keine Namenseingabe, nichts wird an einen Server gesendet.

   Ablauf: Startfrage → Quiz (Karten in zufälliger Reihenfolge, Herzen) → Musterlösung + PDF.
   Texte hier ändern; ils-nurse.js bitte nur für die Technik anfassen.
   - pdfAdresse: Link zur Musterlösung (PDF) im Drive-Ordner
     „Unterrichtsinhalte (Nicht löschen! QR Code Link!)“ – Freigabe „Jeder mit dem Link“.
   - herzen: so viele Fehler sind frei; ist das letzte Herz weg, beginnt das Quiz neu.
   - NURSE-Karten: richtig = 'N', 'U', 'R', 'S', 'E' oder 'X' (Stolperfalle).
   - Wahl-Karten: optionen mit richtig: true; tipp = Rückmeldung für genau diese falsche Wahl.
   ========================================================================== */

var ILS = {
  kopfzeile: 'KB II · Selbstlernauftrag (ILS) · 3BFP2/2',
  titel: 'Empathisch reagieren mit NURSE',
  speicherSchluessel: 'ils-nurse-geschafft',

  pdfAdresse: 'https://drive.google.com/file/d/15JGlnLgf7lKV_OE46uatXB-T_l82kewK/view',

  herzen: 3,
  pauseNachHerzenSekunden: 10,
  sperreNachFehlerSekunden: 4,
  // „Zu schnell“: Wer früher tippt, als man die Karte lesen kann, bekommt einen Hinweis (zählt nicht als Fehler).
  lesezeit: { grundMs: 1200, jeZeichenMs: 22, hoechstensMs: 5000 },

  start: {
    frage: 'Haben Sie die Aufgaben 1–3 auf dem Arbeitsblatt schon <strong>schriftlich</strong> gelöst?',
    ja: 'Ja – Quiz starten',
    nein: 'Noch nicht',
    neinText: 'Lösen Sie zuerst die Aufgaben 1–3 auf dem Papier. Quiz und Musterlösung helfen Ihnen nur, wenn Sie vorher selbst nachgedacht haben. Scannen Sie den QR-Code danach noch einmal.',
    regeln: [
      'Zuerst kommt ein kurzes Quiz mit 12 Karten. Danach sehen Sie die Musterlösung.',
      'Sie haben <strong>3 Herzen</strong> ❤️❤️❤️. Jede falsche Antwort kostet ein Herz. Sind alle Herzen weg, beginnt das Quiz neu.',
      'Lesen Sie jede Karte genau. Wer zu schnell tippt, bekommt einen Hinweis.'
    ],
    schonGeschafft: 'Sie haben das Quiz schon geschafft.',
    zurLoesung: 'Zur Musterlösung',
    nochmal: 'Quiz noch einmal machen'
  },

  // Kurze Situation für die NURSE-Karten (wird beim Quizstart gezeigt)
  situation: 'Herr Novak (84) lebt im Pflegeheim. Heute Morgen ist er beim Frühstück plötzlich zusammengebrochen. Der Notarzt hat ihn ins Krankenhaus gebracht. Am Nachmittag kommt sein Sohn auf den Wohnbereich. Er ist aufgeregt und sagt:',
  sohnSagt: '„Mein Vater war gestern noch ganz fit! Warum hat mich niemand früher angerufen?“',

  nurseKnoepfe: [
    { wert: 'N', text: 'N – Gefühl benennen' },
    { wert: 'U', text: 'U – Verständnis zeigen' },
    { wert: 'R', text: 'R – Anerkennung zeigen' },
    { wert: 'S', text: 'S – Unterstützung anbieten' },
    { wert: 'E', text: 'E – genauer nachfragen' },
    { wert: 'X', text: '✗ Stolperfalle' }
  ],

  karten: [
    /* ---------- NURSE oder Stolperfalle? ---------- */
    {
      id: 'n1', art: 'nurse', richtig: 'N',
      text: '„Ich merke, dass Sie sehr erschrocken sind – und vielleicht auch ärgerlich auf uns.“',
      erklaerung: '<strong>N – Naming.</strong> Das Gefühl wird ausgesprochen – vorsichtig, als Vermutung („Ich merke …“, „vielleicht“).',
      tipp: 'Achten Sie auf den Satzanfang „Ich merke, dass …“. Was wird hier ausgesprochen?'
    },
    {
      id: 'n2', art: 'nurse', richtig: 'U',
      text: '„Dass Sie sich das fragen, kann ich gut verstehen. Sie wollten für Ihren Vater da sein.“',
      erklaerung: '<strong>U – Understanding.</strong> Die Pflegefachperson zeigt: Ihre Frage und Ihr Gefühl sind nachvollziehbar.',
      tipp: 'Hier wird kein Gefühl benannt und keine Hilfe angeboten. Was zeigt der Satz „… kann ich gut verstehen“?'
    },
    {
      id: 'n3', art: 'nurse', richtig: 'R',
      text: '„Sie haben alles stehen lassen und sind sofort hergekommen. Man merkt, wie wichtig Ihnen Ihr Vater ist.“',
      erklaerung: '<strong>R – Respecting.</strong> Die Pflegefachperson würdigt, was der Sohn für seinen Vater tut.',
      tipp: 'Was wird hier gewürdigt? Denken Sie an den Satzanfang „Man merkt, wie sehr Sie …“.'
    },
    {
      id: 'n4', art: 'nurse', richtig: 'S',
      text: '„Wenn Sie möchten, rufen wir jetzt zusammen im Krankenhaus an. Ich bleibe bei Ihnen.“',
      erklaerung: '<strong>S – Supporting.</strong> Konkrete Hilfe wird angeboten – der Sohn ist nicht allein.',
      tipp: 'Was bietet die Pflegefachperson hier an?'
    },
    {
      id: 'n5', art: 'nurse', richtig: 'E',
      text: '„Was macht Ihnen im Moment am meisten zu schaffen?“',
      erklaerung: '<strong>E – Exploring.</strong> Eine offene Frage: Der Sohn kann erzählen, was ihn gerade beschäftigt.',
      tipp: 'Das ist eine Frage. Welches Element fragt offen nach?'
    },
    {
      id: 'n6', art: 'nurse', richtig: 'X',
      text: '„Bei uns läuft alles nach Vorschrift. Wir rufen die Angehörigen immer an, sobald wir Zeit haben.“',
      erklaerung: '<strong>Stolperfalle: sich rechtfertigen.</strong> Die Pflegefachperson verteidigt das Team und geht nicht auf das Gefühl ein. Der Sohn fühlt sich nicht ernst genommen.',
      tipp: 'Geht diese Antwort auf das Gefühl des Sohnes ein – oder verteidigt sie das Team?'
    },
    {
      id: 'n7', art: 'nurse', richtig: 'X',
      text: '„Machen Sie sich nicht so viele Gedanken. Ihr Vater ist ja jetzt im Krankenhaus gut versorgt.“',
      erklaerung: '<strong>Stolperfalle: beschwichtigen.</strong> Das Problem wird kleingeredet. So fühlt sich der Sohn nicht ernst genommen.',
      tipp: 'Wird das Gefühl hier ernst genommen – oder kleingeredet?'
    },
    {
      id: 'n8', art: 'nurse', richtig: 'X',
      text: '„Das liegt am Nachtdienst. Die Kollegin hätte Sie früher anrufen müssen.“',
      erklaerung: '<strong>Stolperfalle: die Schuld anderen geben.</strong> Die Kollegin wird bloßgestellt. Fehler klärt man im Team und mit der Leitung – nicht nebenbei im Gespräch mit Angehörigen.',
      tipp: 'Über wen wird hier gesprochen? Hilft das dem Sohn?'
    },

    /* ---------- Welches Gefühl steckt dahinter? ---------- */
    {
      id: 'g1', art: 'wahl', ueberschrift: 'Welches Gefühl steckt dahinter?',
      vorspann: 'Die Ehefrau von Herrn Novak sagt am Telefon:',
      text: '„Ich muss ins Krankenhaus, der Hund muss raus, und meine Tochter geht nicht ans Telefon. Ich weiß nicht, was ich zuerst machen soll.“',
      optionen: [
        { text: 'Überforderung', richtig: true },
        { text: 'Ärger', tipp: 'Sie schimpft nicht. Sie hat sehr viele Dinge gleichzeitig zu tun. Wie fühlt man sich dann?' },
        { text: 'Schuldgefühle', tipp: 'Sie macht sich keine Vorwürfe. Sie hat sehr viele Dinge gleichzeitig zu tun. Wie fühlt man sich dann?' },
        { text: 'Trauer', tipp: 'Sie hat sehr viele Dinge gleichzeitig zu tun. Wie fühlt man sich dann?' }
      ],
      erklaerung: '<strong>Überforderung:</strong> Ihr wird alles zu viel. Naming dazu: „Ich merke, dass Ihnen gerade alles zu viel ist.“'
    },
    {
      id: 'g2', art: 'wahl', ueberschrift: 'Welches Gefühl steckt dahinter?',
      vorspann: 'Der Sohn fragt leise:',
      text: '„Muss mein Vater jetzt sterben? Ich habe solches Herzklopfen.“',
      optionen: [
        { text: 'Angst', richtig: true },
        { text: 'Ärger', tipp: 'Er ist nicht wütend. Er denkt an das Schlimmste, was passieren kann. Welches Gefühl passt?' },
        { text: 'Schuldgefühle', tipp: 'Er gibt sich keine Schuld. Er denkt an das Schlimmste, was passieren kann. Welches Gefühl passt?' },
        { text: 'Überforderung', tipp: 'Er denkt an das Schlimmste, was passieren kann. Welches Gefühl passt?' }
      ],
      erklaerung: '<strong>Angst:</strong> Er hat Angst um das Leben seines Vaters. Naming dazu: „Kann es sein, dass Sie große Angst um Ihren Vater haben?“'
    },

    /* ---------- Welche Naming-Antwort ist am besten? ---------- */
    {
      id: 'b1', art: 'wahl', ueberschrift: 'Welche Naming-Antwort ist am besten?',
      vorspann: 'Der Sohn sagt:',
      text: '„Ich wohne nur zehn Minuten entfernt. Warum war ich heute Morgen nicht hier?“',
      optionen: [
        { text: '„Es klingt, als ob Sie sich große Vorwürfe machen.“', richtig: true },
        { text: '„Sie fühlen sich schuldig, das sieht man sofort.“', tipp: 'Das ist eine Behauptung („das sieht man sofort“). Naming spricht das Gefühl vorsichtig aus – als Vermutung.' },
        { text: '„Sie müssen sich keine Vorwürfe machen.“', tipp: 'Hier wird dem Gefühl widersprochen. Das ist Beschwichtigen – der Sohn fühlt sich nicht ernst genommen.' },
        { text: '„Das hätte niemand verhindern können.“', tipp: 'Das ist Beschwichtigen – und Spekulieren: Das weiß niemand sicher.' }
      ],
      erklaerung: 'Das Gefühl wird <strong>vorsichtig als Vermutung</strong> ausgesprochen („Es klingt, als ob …“). Nicht behaupten und nicht widersprechen.'
    },
    {
      id: 'b2', art: 'wahl', ueberschrift: 'Welche Naming-Antwort ist am besten?',
      vorspann: 'Die Ehefrau sagt auf dem Wohnbereich:',
      text: '„Seit zwei Stunden sitze ich hier, und keiner sagt mir etwas!“',
      optionen: [
        { text: '„Kann es sein, dass Sie sich ärgern, weil Sie so lange warten mussten?“', richtig: true },
        { text: '„Jetzt seien Sie doch nicht so wütend.“', tipp: 'Hier wird das Gefühl kleingeredet. Das ist Beschwichtigen.' },
        { text: '„Sie sind wütend auf uns!“', tipp: 'Das ist eine Behauptung. Naming spricht das Gefühl vorsichtig aus – als Vermutung.' },
        { text: '„Ich weiß genau, wie Sie sich fühlen.“', tipp: 'Das ist eine Stolperfalle: Niemand weiß genau, wie sich ein anderer Mensch fühlt.' }
      ],
      erklaerung: 'Das Gefühl (Ärger) wird <strong>vorsichtig als Frage</strong> ausgesprochen. „Ich weiß genau, wie Sie sich fühlen“ stimmt nie – das kann niemand wissen.'
    }
  ],

  geschafft: {
    titel: 'Geschafft! 🎉',
    text: 'Sie haben alle Karten gelöst. Jetzt kommt die Musterlösung zum Arbeitsblatt.',
    knopf: 'Zur Musterlösung'
  },

  /* ---------- Musterlösung (dieselben Inhalte stehen im PDF) ---------- */
  loesung: {
    titel: 'Musterlösung',
    hinweis: 'Vergleichen Sie Ihre Antworten mit der Musterlösung. <strong>Verbessern Sie sie mit einer anderen Farbe.</strong> Andere Formulierungen sind auch richtig, wenn sie passen.',
    pdfKnopf: '📄 Musterlösung als PDF',
    html: [
      '<h3>Aufgabe 1: NURSE oder Stolperfalle?</h3>',
      '<table class="loesung-tabelle tab-a1"><colgroup><col style="width:5%"><col style="width:45%"><col style="width:11%"><col style="width:39%"></colgroup><thead><tr><th></th><th>Antwort</th><th>Element / ✗</th><th>Begründung bei ✗</th></tr></thead><tbody>',
      '<tr><td>a</td><td>„Kann es sein, dass Sie gerade sehr wütend und verzweifelt sind?“</td><td><strong>N</strong></td><td></td></tr>',
      '<tr><td>b</td><td>„Wir haben alles richtig gemacht. Der Notarzt war nach zehn Minuten da.“</td><td><strong>✗</strong></td><td>Rechtfertigung: verteidigt das Team und geht nicht auf das Gefühl ein. Die Tochter fühlt sich nicht ernst genommen, der Streit kann größer werden.</td></tr>',
      '<tr><td>c</td><td>„Erzählen Sie mir ruhig: Was geht Ihnen gerade am meisten durch den Kopf?“</td><td><strong>E</strong></td><td></td></tr>',
      '<tr><td>d</td><td>„Die Schülerin hat das mit dem Bein leider nicht weitergegeben.“</td><td><strong>✗</strong></td><td>Schuld zuweisen: stellt eine Kollegin bloß und vermutet eine Ursache. Fehler werden im Team und mit der Leitung geklärt, nicht nebenbei.</td></tr>',
      '<tr><td>e</td><td>„An Ihrer Stelle würde ich mir diese Frage auch stellen. Sie hatten sich auf uns verlassen.“</td><td><strong>U</strong></td><td></td></tr>',
      '<tr><td>f</td><td>„Obwohl Sie kaum geschlafen haben, sind Sie heute sofort gekommen. Sie kümmern sich wirklich gut um Ihre Mutter.“</td><td><strong>R</strong></td><td></td></tr>',
      '<tr><td>g</td><td>„Sollen wir zusammen im Krankenhaus anrufen? Ich kann heute auch noch ein Gespräch mit der Wohnbereichsleitung für Sie vereinbaren.“</td><td><strong>S</strong></td><td></td></tr>',
      '</tbody></table>',
      '<p class="loesung-notiz">Die Frage der Tochter ist berechtigt (im Leitfall wurde die Schwellung an der Wade nicht weitergegeben). Professionell heißt hier: das Gefühl ernst nehmen, nicht verteidigen, niemanden beschuldigen und ein Gespräch mit der Leitung anbieten (Antwort g).</p>',

      '<h3>Aufgabe 2: Welches Gefühl steckt dahinter?</h3>',
      '<table class="loesung-tabelle tab-a2"><colgroup><col style="width:40%"><col style="width:22%"><col style="width:38%"></colgroup><thead><tr><th>Aussage der Tochter</th><th>Gefühl</th><th>Naming: Ihre Antwort (z. B.)</th></tr></thead><tbody>',
      '<tr><td>1 „Ich hätte gestern früh noch anrufen sollen. Dann hätte ich vielleicht gemerkt, dass etwas nicht stimmt.“</td><td>Schuldgefühle (auch: Trauer)</td><td>„Ich merke, dass Sie sich große Vorwürfe machen.“ / „Es klingt, als ob Sie sich die Schuld geben.“</td></tr>',
      '<tr><td>2 „Im Krankenhaus sagt mir auch keiner, was los ist!“</td><td>Ärger, Wut, Hilflosigkeit, Unsicherheit</td><td>„Ich merke, dass es Sie ärgert, dass Sie noch nichts Genaues wissen.“ / „Sie wirken sehr hilflos.“</td></tr>',
      '<tr><td>3 „Wird sie wieder gesund? Und was ist, wenn nicht?“</td><td>Angst, Sorge, Unsicherheit</td><td>„Ich merke, dass Sie große Angst um Ihre Mutter haben.“</td></tr>',
      '</tbody></table>',
      '<p class="loesung-notiz">Mehrere Gefühle sind möglich. Naming vorsichtig als Vermutung formulieren („Ich merke …“, „Kann es sein, dass …?“), nicht als Behauptung („Sie sind wütend!“). Nicht widersprechen („Sie müssen sich keine Vorwürfe machen“) – das wäre Beschwichtigen.</p>',

      '<h3>Aufgabe 3: Frau Kern ruft an</h3>',
      '<h4>3.1 Zwei empathische Antworten nach NURSE – z. B. (zwei davon):</h4>',
      '<ul class="loesung-liste">',
      '<li><strong>Naming:</strong> „Ich höre, dass Sie sich große Vorwürfe machen – und dass Sie auch wütend auf uns sind.“</li>',
      '<li><strong>Understanding:</strong> „Ich kann gut verstehen, dass Sie das sehr mitnimmt. Sie haben alles direkt miterlebt.“</li>',
      '<li><strong>Respecting:</strong> „Sie sind bei Ihrem Vater geblieben und haben sich gleichzeitig um Ben gekümmert. Das war sehr viel auf einmal.“</li>',
      '<li><strong>Supporting:</strong> „Wir lassen Sie damit nicht allein. Wenn Sie möchten, vereinbare ich ein Gespräch mit der Wohnbereichsleitung.“</li>',
      '<li><strong>Exploring:</strong> „Was macht Ihnen im Moment am meisten Sorgen – Ihr Vater oder Ben?“</li>',
      '</ul>',
      '<p class="loesung-pruefen"><strong>So prüfen Sie Ihre Antwort:</strong> Eine Antwort ist richtig, wenn sie zum Element passt und Sie das Element richtig benennen. Rechtfertigungen (z. B. „Wir haben alles richtig gemacht“), Beschwichtigungen (z. B. „Machen Sie sich keine Vorwürfe“) und Schuldzuweisungen zählen nicht.</p>',
      '<h4>3.2 „Wie geht es ihm denn jetzt?“ – z. B.:</h4>',
      '<p>„Das kann ich Ihnen leider nicht genau sagen. Die Ärztinnen und Ärzte auf der Station wissen das. Ich gebe Ihnen die Telefonnummer – haben Sie etwas zum Schreiben?“</p>',
      '<p><strong>Regel:</strong> Ehrlich bleiben und nicht spekulieren, weil Vermutungen und falsche Hoffnung später das Vertrauen zerstören. Auskünfte über den Zustand gibt die Ärztin oder der Arzt. Ebenfalls richtig: Wichtiges aufschreiben, weil man im Stress viel vergisst.</p>'
    ].join('')
  }
};
