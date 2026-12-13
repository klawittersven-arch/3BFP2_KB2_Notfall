/* ==========================================================================
   INHALTE – KB II · Notfallsituationen (3BFP2, Themenblock 2)
   Woche 1: AB 1 „Menschen im Notfall“ und AB 2 „Psychologische Erste Hilfe“
   Woche 4: AB „Informationen geben in Krisen“ (raum 'ab3')
   TB 2 neu ab KW 49, Woche 1: „Psychosoziale Unterstützung im Notfall“ und „Gesprächshemmer im Notfall vermeiden“ (raum 'kb2w1')
   Telefonat mit Frau Keller, Rollenspiel mit Feedback: „Welche Regel ist verletzt?“ (raum 'kb2w7')
   Woche 5 Notfalleinwilligung: „Der Tresor mit drei Schlössern“ und „Was wäre, wenn …?“ (raum 'kb2w5')
   ==========================================================================

   In dieser Datei stehen ALLE Texte der Übungen.
   Sie können die Texte hier ändern, ohne etwas vom Programm zu verstehen
   (auf GitHub: Datei öffnen → Stift „Edit this file“ → ändern → „Commit changes“;
   nach 1–2 Minuten ist die Änderung online).

   So ändern Sie einen Text sicher:
   - Ändern Sie nur, was ZWISCHEN den einfachen Hochkommas ' … ' steht.
   - Die Hochkommas selbst, die Kommas am Zeilenende und die Klammern
     { } [ ] müssen stehen bleiben.
   - Deutsche Anführungszeichen „ … “ dürfen Sie im Text frei verwenden.
     Ein einfaches Hochkomma (') im Text müssen Sie als \' schreiben.
   - **fett** funktioniert in Karten, Erklärungen, Tipps und Merksätzen.

   Aufbau einer Übung:
     ab          – Titel des Arbeitsblatts (erscheint in der Kopfzeile; bewusst ohne „AB 1“/„AB 2“)
     raum        – zu welchem Arbeitsblatt bzw. welcher Woche die Übung gehört ('ab1', 'ab2', 'ab3', 'kb2w1' …);
                   danach richtet sich die Lehrerseite für den Beamer.
     titel       – Überschrift der Übung (genau wie auf dem Arbeitsblatt)
     anweisung   – Arbeitsanweisung über den Karten
     vorspann    – (optional) grauer Kasten unter der Anweisung
     knoepfe     – die Antwortknöpfe: kuerzel (intern, nur GROSSBUCHSTABEN, höchstens 6)
                   und text (auf dem Knopf)
     hilfe       – (optional) aufklappbarer Hilfe-Kasten: titel + punkte
     mindestens  – so viele Karten müssen beim ERSTEN Versuch richtig sein,
                   sonst gibt es statt des Merksatzes „Nicht einfach durchklicken!“
     zufaellig   – (optional) true = Karten auf jedem Handy in anderer Reihenfolge
     mehrfach    – (optional) true = mehrere Knöpfe wählen, dann „Prüfen“ (Beispiel und Regeln: w7feedback)
     karten      – die Aussagen (siehe unten)
     merksatz    – erscheint erst, wenn alle Karten gelöst sind („Das Wichtigste in Kürze“)
     danach      – Hinweis nach dem Lösen unter „Übung 1 abgeschlossen!“: welche Aufgabe auf dem
                   Arbeitsblatt jetzt dran ist

   Aufbau einer Karte:
     nummer      – die Nummer auf der Karte
     text        – die Aussage
     richtig     – Kürzel der richtigen Antwort, z. B. 'K'
                   (mehrere richtige Antworten: ['SICH', 'BER'])
     erklaerung  – erscheint, wenn richtig geantwortet wurde
                   (bei mehreren richtigen Antworten auch je Antwort: { SICH: '…', BER: '…' })
                   (bei „mehrfach“: Liste mit Absätzen)
     tipp        – erscheint nach einer falschen Antwort (die Lösung wird nie verraten)

   ========================================================================== */

var INHALTE = {

  /* ------------------------------------------------------------------------
     Texte, die auf allen Übungsseiten gleich sind
     ------------------------------------------------------------------------ */
  allgemein: {
    kopfzeile: 'KB II – Notfallsituationen',
    merksatzUeberschrift: 'Das Wichtigste in Kürze',
    // {x} und {y} werden automatisch durch Zahlen ersetzt.
    fortschritt: '{x} von {y} richtig',
    ersterVersuch: 'Beim ersten Versuch richtig: {x} von {y}',
    nochEinmal: 'Noch einmal üben',
    richtigText: 'Richtig!',
    falschText: 'Noch nicht richtig – versuchen Sie es noch einmal.',
    tippVorwort: 'Tipp:',
    // {x} = beim ersten Versuch richtig, {y} = Anzahl Karten, {z} = nötige Mindestzahl
    durchklickenTitel: 'Hey, nicht einfach durchklicken!',
    durchklickenText: 'Beim ersten Versuch richtig: {x} von {y} – nötig sind mindestens {z}. Lesen Sie jede Karte genau und überlegen Sie, bevor Sie antworten.',
    durchklickenKnopf: 'Übung neu starten',
    // Sperre nach einer falschen Antwort ({x} = Sekunden)
    sperreText: 'Lesen Sie den Tipp – weiter in {x} s',
    // Neustart, wenn in kurzer Zeit zu viele falsche Antworten kommen
    zuSchnellTitel: 'Zu schnell geklickt!',
    zuSchnellText: 'Sie haben in kurzer Zeit mehrere falsche Antworten gegeben. Lesen Sie jede Karte in Ruhe – die Übung beginnt von vorn.',
    // Herzen (nur bei Übungen mit „herzen: …“): jeder Fehler kostet ein Herz ({x} = Anzahl Herzen, {s} = Sekunden Pause)
    herzenText: 'Jeder Fehler kostet ein Herz. Sind alle weg, beginnt die Übung von vorn – nach {s} Sekunden Pause.',
    herzenWegTitel: 'Keine Herzen mehr!',
    herzenWegText: 'Sie hatten {x} Fehler. Lesen Sie jede Karte genau und überlegen Sie, bevor Sie antworten – die Übung beginnt von vorn.',
    herzenPauseText: 'Pause: Sie können in {s} Sekunden neu beginnen. Lesen Sie die Karten in Ruhe.',
    herzenPauseVorbei: 'Jetzt können Sie neu beginnen.',
    // Überschrift nach dem Lösen ({x} = „Übung 1“ usw. – der Teil des Titels vor dem Doppelpunkt)
    fertigTitel: '{x} abgeschlossen!',

    // Namenseingabe (nur wenn die Fortschrittsanzeige eingerichtet ist, siehe einstellungen.js)
    nameTitel: 'Wer sind Sie?',
    nameText: 'Geben Sie Ihren **Vornamen** und den **ersten Buchstaben Ihres Nachnamens** ein und wählen Sie Ihre **Klasse**. Ihre Lehrkraft sieht auf dem Beamer, wie weit die Klasse ist.',
    nameBeispiel: 'z. B. Lena K.',
    klasseFrage: 'Ihre Klasse:',
    klasseFehler: 'Bitte wählen Sie Ihre Klasse.',
    nameKnopf: 'Los geht’s',
    nameFehler: 'Bitte geben Sie Ihren Vornamen ein (nur Buchstaben) – gern mit dem ersten Buchstaben Ihres Nachnamens, z. B. „Lena K.“',
    nameWarten: 'Einen Moment …',
    // Rückfrage, wenn es den Namen in dieser Übung schon gibt ({x} = vorhandener Name, {v} = Vorname)
    konfliktTitel: 'Gibt es Sie schon?',
    konfliktGleich: 'Den Namen **„{x}“** gibt es hier schon. Sind Sie das – zum Beispiel auf einem anderen Handy oder in einem anderen Browser?',
    konfliktVorname: 'Den Vornamen **{v}** gibt es hier schon: {x}. Sind Sie das?',
    konfliktJa: 'Ja, das bin ich',
    konfliktJaName: 'Ja, ich bin {x}',
    konfliktNein: 'Nein, ich bin jemand anderes',
    nachnameNoetig: 'Dann ergänzen Sie bitte den **ersten Buchstaben Ihres Nachnamens** – z. B. „{v} K.“',
    zweiterBuchstabe: 'Dann ergänzen Sie bitte einen **zweiten Buchstaben** Ihres Nachnamens – z. B. „{v} Ka.“',
    nameDatenschutz: 'Gespeichert werden nur Ihr Name, Ihre Klasse, Ihr Fortschritt und bei welchen Karten der erste Versuch falsch war (die Lehrkraft sieht das nur zusammengefasst für die Klasse). Alles wird nach spätestens 12 Stunden automatisch gelöscht.',
    nameAnzeige: 'Angemeldet als {x} · {y}',
    nameAendern: 'ändern',

    // Belohnung nach dem Lösen (nur bei Übungen mit „belohnungsspiel: true“, nicht nach dem Durchklicken)
    spielText: 'Super gemacht! Zur Belohnung dürfen Sie jetzt „Notfall-Run!“ spielen.',
    spielKnopf: '🎮 Jetzt spielen'
  },

  /* ========================================================================
     AB 1 – Menschen im Notfall
     ======================================================================== */

  ab1a: {
    ab: 'Menschen im Notfall',
    raum: 'ab1',
    titel: 'Übung 1: Körper, Denken oder Gefühl?',
    anweisung: 'So reagieren Menschen in einem Notfall. Ordnen Sie jede Reaktion zu: **Körper**, **Denken** oder **Gefühl**. Sie brauchen die Erklärungen für Aufgabe 3.',
    knoepfe: [
      { kuerzel: 'K', text: 'Körper' },
      { kuerzel: 'D', text: 'Denken' },
      { kuerzel: 'G', text: 'Gefühl' }
    ],
    hilfe: {
      titel: 'Hilfe: Woran erkenne ich die drei Bereiche?',
      punkte: [
        '**Körper:** Was passiert im Körper? (Herz, Atmung, Haut, Muskeln)',
        '**Denken:** Wie arbeitet der Kopf? (Aufmerksamkeit, Verstehen, Erinnern, Entscheiden)',
        '**Gefühl:** Was empfindet die Person? (z. B. Angst, Wut, Schuld)'
      ]
    },
    mindestens: 8,
    karten: [
      { nummer: 1,
        text: 'Das Herz rast und klopft bis zum Hals.',
        richtig: 'K',
        erklaerung: '**Körper:** Der **Sympathikus** schaltet auf Alarm. Stresshormone wie **Adrenalin** steigern Herzfrequenz und Blutdruck – der Körper bereitet sich auf **Kampf oder Flucht** vor.',
        tipp: 'Welches Organ ist hier gemeint?' },
      { nummer: 2,
        text: 'Christin: „Ich verstand nicht, was ich machen sollte.“',
        richtig: 'D',
        erklaerung: '**Denken:** Unter starkem Stress kann der Kopf Informationen schlechter aufnehmen und verarbeiten. Laute oder lange Anweisungen kommen dann nicht mehr an – kurze, klare Anweisungen helfen.',
        tipp: 'Geht es um den Körper, um ein Gefühl – oder darum, wie der Kopf arbeitet?' },
      { nummer: 3,
        text: 'Die Hände zittern, die Knie werden weich.',
        richtig: 'K',
        erklaerung: '**Körper:** Die Stresshormone spannen die Muskeln an und stellen Energie bereit. Zittern und weiche Knie sind typische Zeichen.',
        tipp: 'Welche Körperteile sind betroffen?' },
      { nummer: 4,
        text: 'Christin: „Diese Hilflosigkeit […] war für mich sehr erschreckend.“',
        richtig: 'G',
        erklaerung: '**Gefühl:** Hilflosigkeit und Erschrecken sind Gefühle. Sie sind nach einem Notfall häufig – auch bei erfahrenen Pflegenden.',
        tipp: 'Was empfindet Christin?' },
      { nummer: 5,
        text: 'Die zweite Pflegefachkraft „stand nur herum“.',
        richtig: 'D',
        erklaerung: '**Denken:** **Erstarren** ist eine typische Stressreaktion – der Kopf blockiert, Handeln ist für einen Moment nicht möglich. Das ist keine Faulheit und kein Desinteresse, sondern eine Schutzreaktion des Körpers.',
        tipp: 'Fehlt ihr die Kraft im Körper – oder blockiert etwas im Kopf?' },
      { nummer: 6,
        text: 'Christin: „Obwohl zwei Pflegende sehr schnell kamen, schien mir die Zeit unendlich lang.“',
        richtig: 'D',
        erklaerung: '**Denken:** Unter Stress verändert sich die Wahrnehmung – Sekunden fühlen sich wie Minuten an.',
        tipp: 'Wie nimmt Christin die Zeit wahr?' },
      { nummer: 7,
        text: 'Plötzlich bricht Christin der Schweiß aus.',
        richtig: 'K',
        erklaerung: '**Körper:** Schwitzen gehört zur Alarmreaktion des Sympathikus.',
        tipp: 'Wo zeigt sich das – an der Haut, im Kopf oder in der Stimmung?' },
      { nummer: 8,
        text: 'Tunnelblick: Man sieht nur noch die Patientin und bemerkt nicht, was um einen herum passiert.',
        richtig: 'D',
        erklaerung: '**Denken:** Die Aufmerksamkeit verengt sich auf die Gefahr. Andere Personen, Geräusche oder Anweisungen werden übersehen.',
        tipp: 'Es geht um die Aufmerksamkeit.' },
      { nummer: 9,
        text: 'Angst, etwas falsch zu machen.',
        richtig: 'G',
        erklaerung: '**Gefühl:** Angst ist das häufigste Gefühl im Notfall – bei Betroffenen, Angehörigen und Helfenden.',
        tipp: 'Was empfindet die Person?' },
      { nummer: 10,
        text: 'Hinterher kann sich Christin an manche Minuten nicht mehr erinnern.',
        richtig: 'D',
        erklaerung: '**Denken:** **Gedächtnislücken** sind nach extremem Stress häufig. Das Gehirn speichert in der Akutsituation nur Bruchstücke.',
        tipp: 'Was leistet hier der Kopf nicht?' },
      { nummer: 11,
        text: 'Wut auf die Kollegin, die einfach nur herumstand.',
        richtig: 'G',
        erklaerung: '**Gefühl:** Wut – auf andere oder auf sich selbst – ist eine häufige Reaktion nach einem Notfall.',
        tipp: 'Was empfindet die Person?' },
      { nummer: 12,
        text: 'Christin fragt sich: „Hätte ich etwas merken müssen?“ und fühlt sich schuldig.',
        richtig: 'G',
        erklaerung: '**Gefühl:** Schuldgefühle sind nach Notfällen häufig. Ob es Warnzeichen gab, klärt man später in Ruhe – in einer Nachbesprechung, ohne Vorwürfe.',
        tipp: 'Was empfindet Christin?' }
    ],
    merksatz: 'Im Notfall schaltet der **Sympathikus** auf Alarm: Stresshormone (z. B. **Adrenalin**) bereiten den Körper auf **Kampf oder Flucht** vor. Das zeigt sich im **Körper** (Herzrasen, Zittern, Schwitzen), im **Denken** (Tunnelblick, Erstarren, Gedächtnislücken) und in **Gefühlen** (Angst, Hilflosigkeit, Wut, Schuld). Diese Reaktionen sind **normal** – auch bei erfahrenen Pflegenden.',
    danach: 'Bearbeiten Sie jetzt **Aufgabe 3 „Stressreaktionen erklären“** auf dem Arbeitsblatt!'
  },

  ab1b: {
    ab: 'Menschen im Notfall',
    raum: 'ab1',
    titel: 'Übung 2: Normal – oder ein Warnzeichen?',
    anweisung: 'Wie geht es Pflegenden in den Tagen und Wochen nach einem Notfall? Entscheiden Sie: **normal** (klingt meist von selbst ab) oder **Warnzeichen** (Unterstützung anbieten und weitervermitteln). Sie brauchen die Erklärungen für Aufgabe 4.',
    knoepfe: [
      { kuerzel: 'N', text: 'normal' },
      { kuerzel: 'W', text: 'Warnzeichen' }
    ],
    hilfe: {
      titel: 'Hilfe: Worauf achte ich?',
      punkte: [
        '**Wie lange?** In den ersten Stunden und Tagen sind starke Reaktionen normal.',
        '**Wird es besser?** Normale Reaktionen werden mit der Zeit schwächer.',
        '**Wie stark?** Warnzeichen schränken Alltag, Arbeit oder Schlaf deutlich ein – oder die Person schadet sich selbst (z. B. mit Alkohol).'
      ]
    },
    mindestens: 7,
    karten: [
      { nummer: 1,
        text: 'Am Abend nach dem Notfall zittern Christin noch die Hände.',
        richtig: 'N',
        erklaerung: '**Normal:** Der Körper braucht Zeit, bis die Stresshormone abgebaut sind. Das klingt meist innerhalb von Stunden bis Tagen ab.',
        tipp: 'Wie viel Zeit ist seit dem Notfall vergangen?' },
      { nummer: 2,
        text: 'In der ersten Nacht schläft Christin schlecht und denkt immer wieder an Frau Maler.',
        richtig: 'N',
        erklaerung: '**Normal:** Wiederkehrende Gedanken und schlechter Schlaf in den ersten Tagen sind häufig. Das Gehirn verarbeitet das Erlebte.',
        tipp: 'Achten Sie auf die Zeitangabe.' },
      { nummer: 3,
        text: 'Vier Wochen später träumt Christin noch mehrmals pro Woche von der Reanimation und wacht schweißgebadet auf.',
        richtig: 'W',
        erklaerung: '**Warnzeichen:** Die Beschwerden halten **seit Wochen** an und werden nicht weniger. Christin sollte Unterstützung bekommen (z. B. Praxisanleitung, Schule, Betriebsarzt, psychosoziale Notfallversorgung, Psychotherapie). Ob eine Erkrankung vorliegt, klären Fachleute – nicht wir.',
        tipp: 'Achten Sie auf die Zeitangabe und darauf, ob es besser wird.' },
      { nummer: 4,
        text: 'Zwei Tage nach dem Notfall erzählt Christin ihrer Mitschülerin ausführlich, was passiert ist.',
        richtig: 'N',
        erklaerung: '**Normal – und hilfreich:** Über das Erlebte zu sprechen hilft beim Verarbeiten.',
        tipp: 'Schadet ihr das – oder hilft es ihr?' },
      { nummer: 5,
        text: 'Seit dem Notfall trinkt die Pflegefachkraft jeden Abend Alkohol, um einschlafen zu können.',
        richtig: 'W',
        erklaerung: '**Warnzeichen:** Alkohol oder Medikamente, um mit der Belastung fertigzuwerden, sind ein klares Warnzeichen. Ansprechen und Hilfe vermitteln (z. B. Betriebsarzt, Hausarzt, Beratungsstelle).',
        tipp: 'Womit versucht sie, die Belastung zu bewältigen?' },
      { nummer: 6,
        text: 'Christin meidet seit Wochen das Zimmer, in dem Frau Maler lag, und meldet sich deshalb krank.',
        richtig: 'W',
        erklaerung: '**Warnzeichen:** **Vermeiden** über Wochen und Arbeitsunfähigkeit zeigen, dass die Belastung nicht abnimmt. Weitervermitteln.',
        tipp: 'Kann Christin ihre Arbeit noch machen?' },
      { nummer: 7,
        text: 'Die Pflegefachkraft, die reanimiert hat, ist danach noch eine Stunde lang aufgewühlt und spricht sehr schnell.',
        richtig: 'N',
        erklaerung: '**Normal:** Auch Erfahrene reagieren auf einen Notfall. Die Aufregung lässt nach, wenn der Körper wieder zur Ruhe kommt.',
        tipp: 'Wie lange dauert die Reaktion an?' },
      { nummer: 8,
        text: 'Christin ist am Tag nach dem Notfall unkonzentriert und vergisst Kleinigkeiten.',
        richtig: 'N',
        erklaerung: '**Normal:** Konzentrationsprobleme in den ersten Tagen sind häufig. Hilfreich sind Pausen, klare Aufgaben und eine Ansprechperson.',
        tipp: 'Achten Sie auf die Zeitangabe.' },
      { nummer: 9,
        text: 'Die Kollegin zieht sich seit dem Notfall zurück, meidet die Pausen mit dem Team und trifft keine Freunde mehr. Nach drei Wochen ist es nicht besser.',
        richtig: 'W',
        erklaerung: '**Warnzeichen:** **Rückzug** über Wochen ohne Besserung. Ansprechen, Unterstützung anbieten und weitervermitteln.',
        tipp: 'Wird es mit der Zeit besser?' },
      { nummer: 10,
        text: 'Am Tag nach dem Notfall fragt sich Christin, ob sie etwas übersehen hat, und fühlt sich schuldig.',
        richtig: 'N',
        erklaerung: '**Normal:** Schuldgefühle sind in den ersten Tagen häufig. Ein Gespräch hilft, die Situation einzuordnen. Halten sie über Wochen an und belasten stark, werden sie zum Warnzeichen.',
        tipp: 'Wie viel Zeit ist vergangen?' }
    ],
    merksatz: 'In den **ersten Stunden und Tagen** sind starke Reaktionen **normal** (Zittern, schlechter Schlaf, Grübeln, Konzentrationsprobleme, Schuldgefühle). **Warnzeichen** sind: Beschwerden, die **über Wochen anhalten** oder zunehmen (z. B. Albträume, Wiedererleben), **Vermeiden** und **Rückzug**, **Arbeitsunfähigkeit**, **Alkohol oder Medikamente** zum Bewältigen. Dann: Unterstützung anbieten und **weitervermitteln**. Eine Diagnose (z. B. PTBS) stellen Fachleute.',
    danach: 'Bearbeiten Sie jetzt **Aufgabe 4 „Christin begleiten“** auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     AB 2 – Psychologische Erste Hilfe: Ziele und Wirkprinzipien
     ======================================================================== */

  ab2a: {
    ab: 'Psychologische Erste Hilfe',
    raum: 'ab2',
    titel: 'Übung 1: Welches Wirkprinzip?',
    anweisung: 'Ordnen Sie jede Maßnahme einem der **fünf Wirkprinzipien nach Hobfoll et al.** zu. Manchmal passen zwei – dann ist beides richtig. Sie brauchen die Erklärungen für Aufgabe 1.',
    knoepfe: [
      { kuerzel: 'SICH', text: 'Sicherheit' },
      { kuerzel: 'BER', text: 'Beruhigung' },
      { kuerzel: 'WIRK', text: 'Selbst- und kollektive Wirksamkeit' },
      { kuerzel: 'VERB', text: 'Verbundenheit' },
      { kuerzel: 'HOFF', text: 'Hoffnung' }
    ],
    hilfe: {
      titel: 'Hilfe: die fünf Wirkprinzipien',
      punkte: [
        '**Sicherheit:** Gefahr beseitigen, vor Zuschauern abschirmen, nicht allein lassen',
        '**Beruhigung:** ruhig sprechen, Reize verringern, langsam atmen lassen',
        '**Selbst- und kollektive Wirksamkeit:** kleine, klare Aufgaben geben, eine Wahl lassen – „Ich kann etwas tun.“',
        '**Verbundenheit:** vertraute Menschen einbeziehen, Angehörige informieren',
        '**Hoffnung:** ehrliche, realistische Zuversicht – keine leeren Versprechen'
      ]
    },
    mindestens: 10,
    karten: [
      { nummer: 1,
        text: 'Sie bitten die Mitbewohnerinnen, den Raum zu verlassen, und ziehen den Vorhang zu.',
        richtig: ['SICH', 'BER'],
        erklaerung: {
          SICH: '**Sicherheit:** Abschirmen vor Zuschauern schützt die Würde und schafft einen geschützten Raum. (Beruhigung passt auch: weniger Reize, weniger Unruhe.)',
          BER: '**Beruhigung** passt: weniger Reize, weniger Unruhe. Meist wird Abschirmen der **Sicherheit** zugeordnet – es schützt die Würde.'
        },
        tipp: 'Wovor wird die betroffene Person geschützt?' },
      { nummer: 2,
        text: 'Sie sprechen langsam, leise und in kurzen Sätzen.',
        richtig: 'BER',
        erklaerung: '**Beruhigung:** Eine ruhige Stimme überträgt sich auf das Gegenüber und senkt die Erregung.',
        tipp: 'Was bewirkt eine ruhige Stimme beim Gegenüber?' },
      { nummer: 3,
        text: 'Sie bitten den aufgeregten Ehemann: „Bitte öffnen Sie dem Rettungsdienst die Haustür.“',
        richtig: 'WIRK',
        erklaerung: '**Selbstwirksamkeit:** Eine kleine, klare Aufgabe gibt das Gefühl, etwas tun zu können – das wirkt gegen Hilflosigkeit.',
        tipp: 'Was erlebt der Ehemann, wenn er eine Aufgabe hat?' },
      { nummer: 4,
        text: 'Eine Kollegin ruft die Tochter an, damit sie in die Klinik kommen kann.',
        richtig: 'VERB',
        erklaerung: '**Verbundenheit:** Vertraute Menschen geben Halt. Angehörige informieren und einbeziehen.',
        tipp: 'Wer wird hier zusammengebracht?' },
      { nummer: 5,
        text: '„Der Notarzt ist in fünf Minuten hier.“',
        richtig: ['HOFF', 'SICH'],
        erklaerung: {
          HOFF: '**Hoffnung:** Eine ehrliche, realistische Aussicht („Hilfe ist unterwegs“) gibt Zuversicht. Keine leeren Versprechen wie „Das wird schon wieder“. (Sicherheit passt auch.)',
          SICH: '**Sicherheit** passt: Die Information zeigt, dass Hilfe organisiert ist. Häufig wird sie der **Hoffnung** zugeordnet – sie gibt eine realistische Aussicht.'
        },
        tipp: 'Was gibt dieser Satz der betroffenen Person für die nächsten Minuten?' },
      { nummer: 6,
        text: 'Sie räumen die Glasscherben weg, bevor sich jemand verletzt.',
        richtig: 'SICH',
        erklaerung: '**Sicherheit:** Gefahren beseitigen – für Betroffene und Helfende – kommt zuerst.',
        tipp: 'Was wird hier verhindert?' },
      { nummer: 7,
        text: 'Sie sagen zur erstarrten Kollegin: „Sabine, hol bitte den Notfallkoffer aus dem Dienstzimmer.“',
        richtig: 'WIRK',
        erklaerung: '**Selbst- und kollektive Wirksamkeit:** Eine kurze, klare Aufgabe mit Namen holt die Kollegin aus der Erstarrung. Das Team handelt gemeinsam.',
        tipp: 'Was passiert mit der Kollegin, wenn sie eine klare Aufgabe bekommt?' },
      { nummer: 8,
        text: 'Sie atmen mit der Bewohnerin gemeinsam langsam ein und aus.',
        richtig: 'BER',
        erklaerung: '**Beruhigung:** Langsames Atmen dämpft die Alarmreaktion des Körpers.',
        tipp: 'Was bewirkt langsames Atmen im Körper?' },
      { nummer: 9,
        text: 'Sie sorgen dafür, dass das Kind nach dem Notfall bei seiner Mutter bleiben kann.',
        richtig: 'VERB',
        erklaerung: '**Verbundenheit:** In einer Krise sind vertraute Menschen die wichtigste Stütze – besonders für Kinder.',
        tipp: 'Wer gibt dem Kind Halt?' },
      { nummer: 10,
        text: 'Sie fragen die Bewohnerin: „Möchten Sie sich lieber hinsetzen oder hier stehen bleiben?“',
        richtig: 'WIRK',
        erklaerung: '**Selbstwirksamkeit:** Eine Wahl lassen gibt ein Stück Kontrolle zurück.',
        tipp: 'Wer entscheidet hier?' },
      { nummer: 11,
        text: '„Ich bleibe bei Ihnen.“',
        richtig: ['SICH', 'BER'],
        erklaerung: {
          SICH: '**Sicherheit:** Nicht allein gelassen zu werden gibt Halt. (Beruhigung passt auch.)',
          BER: '**Beruhigung** passt. Meist wird der Satz der **Sicherheit** zugeordnet: Die Person ist nicht allein.'
        },
        tipp: 'Was fürchten Menschen im Notfall oft am meisten?' },
      { nummer: 12,
        text: 'Nach dem Notfall setzt sich das Team zusammen und spricht über das Erlebte.',
        richtig: ['VERB', 'WIRK'],
        erklaerung: {
          VERB: '**Verbundenheit:** Gemeinsam darüber sprechen zeigt: Ich bin damit nicht allein. (Kollektive Wirksamkeit passt auch.)',
          WIRK: '**Kollektive Wirksamkeit** passt: Das Team stärkt sich gemeinsam. Meist wird das Gespräch der **Verbundenheit** zugeordnet.'
        },
        tipp: 'Was erlebt jede und jeder Einzelne in diesem Gespräch?' },
      { nummer: 13,
        text: 'Ein Bewohner ist gestürzt und blutet stark am Unterarm. Sie drücken fest auf die Wunde.',
        richtig: 'SICH',
        erklaerung: '**Sicherheit:** Auch Ihre medizinischen Maßnahmen lassen sich zuordnen – die Blutstillung wendet eine Gefahr ab. Sagen Sie dabei, was Sie tun („Ich drücke auf die Wunde, damit die Blutung aufhört.“). Das beruhigt zusätzlich.',
        tipp: 'Auch medizinische Maßnahmen gehören dazu. Was wird hier abgewendet?' },
      { nummer: 14,
        text: 'Sie versorgen einen gestürzten Bewohner und bitten ihn: „Halten Sie bitte mit Ihrer freien Hand die Kompresse fest.“',
        richtig: 'WIRK',
        erklaerung: '**Selbstwirksamkeit:** Auch der Verletzte selbst kann eine kleine, machbare Aufgabe bekommen. Er erlebt: „Ich kann etwas tun.“ Das gibt ihm ein Stück Kontrolle zurück.',
        tipp: 'Wer wird hier selbst aktiv?' }
    ],
    merksatz: 'Psychologische Erste Hilfe soll **Sicherheit geben, Stress verringern und Kontrolle zurückgeben**. Sie ersetzt keine Therapie. Die fünf Wirkprinzipien nach Hobfoll et al.: **Sicherheit** (Gefahr beseitigen, abschirmen, nicht allein lassen) · **Beruhigung** (ruhig sprechen, Reize verringern) · **Selbst- und kollektive Wirksamkeit** (kleine, klare Aufgaben, eine Wahl lassen) · **Verbundenheit** (vertraute Menschen einbeziehen) · **Hoffnung** (ehrliche, realistische Zuversicht).',
    danach: 'Bearbeiten Sie jetzt **Aufgabe 1 „Was hätte geholfen?“** auf dem Arbeitsblatt!'
  },

  ab2c: {
    ab: 'Psychologische Erste Hilfe',
    raum: 'ab2',
    titel: 'Übung 2: Antwort-Check – was fehlt?',
    anweisung: 'Prüfen Sie diese Antworten: Passt die Antwort zum **Operator** und ist sie **in Ordnung** – oder fehlt etwas?',
    knoepfe: [
      { kuerzel: 'OK', text: '✓ in Ordnung' },
      { kuerzel: 'KNAPP', text: 'nur genannt – zu knapp' },
      { kuerzel: 'BEGR', text: 'Begründung fehlt' },
      { kuerzel: 'FALL', text: 'Fallbezug fehlt' }
    ],
    hilfe: {
      titel: 'Hilfe: Was verlangen die Operatoren?',
      punkte: [
        '**nennen:** aufzählen, ohne Erklärung',
        '**beschreiben:** konkret darstellen – Wer? Was? Wie?',
        '**erklären:** Ursache → Wirkung herleiten',
        '**analysieren:** Ursachen und Zusammenhänge herausarbeiten',
        '**beurteilen:** prüfen und ein begründetes Urteil fällen',
        'Fast immer verlangt: **Bezug zum Fall**'
      ]
    },
    mindestens: 6,
    karten: [
      { nummer: 1,
        text: '**Aufgabe:** „Beschreiben Sie konkret zwei Maßnahmen, mit denen Sie Frau Kern stabilisieren.“ **Antwort:** „Beruhigen. Abschirmen.“',
        richtig: 'KNAPP',
        erklaerung: '**Nur genannt.** „Beschreiben“ verlangt: Wer macht was, wie, mit welchem Ziel? Zum Beispiel: „Ich spreche Frau Kern mit Namen an und sage ruhig: ‚Der Notarzt ist unterwegs.‘ Dann bitte ich sie, die Hand ihres Vaters zu halten.“',
        tipp: 'Wie viele Wörter hat die Antwort – und was verlangt „beschreiben“?' },
      { nummer: 2,
        text: '**Aufgabe:** „Beurteilen Sie, ob Christin Unterstützung braucht.“ **Antwort:** „Ja, Christin braucht Unterstützung.“',
        richtig: 'BEGR',
        erklaerung: '**Begründung fehlt.** „Beurteilen“ heißt: prüfen und das Urteil begründen – z. B.: Christin träumt noch im nächsten Schulblock häufig von dem Tag und wacht kaltschweißig auf. Die Beschwerden halten also an – deshalb …',
        tipp: 'Woran kann die Leserin erkennen, warum das Urteil stimmt?' },
      { nummer: 3,
        text: '**Aufgabe:** „Identifizieren Sie vier Unterstützungsbedarfe der Angehörigen von Frau Maler.“ **Antwort:** „Ehrliche Information, was passiert ist · eine feste Ansprechperson mit Telefonnummer · wissen, in welche Klinik Frau Maler gebracht wurde · jemand, der ihre Sorgen anhört.“',
        richtig: 'OK',
        erklaerung: '**In Ordnung:** vier Bedarfe, passend zum Fall. Bei „identifizieren“ reicht es, die Bedarfe treffend zu benennen.',
        tipp: 'Zählen Sie nach und prüfen Sie, ob alles zum Fall passt.' },
      { nummer: 4,
        text: '**Aufgabe:** „Ordnen Sie zwei Ihrer Maßnahmen jeweils einem Wirkprinzip nach Hobfoll et al. zu.“ **Antwort:** „Sicherheit und Hoffnung.“',
        richtig: 'KNAPP',
        erklaerung: '**Zu knapp:** Nur die Wirkprinzipien sind genannt – die **Maßnahmen** fehlen. Richtig wäre z. B.: „Ich bitte die Zuschauer, den Raum zu verlassen → Sicherheit.“',
        tipp: 'Was soll eigentlich zugeordnet werden?' },
      { nummer: 5,
        text: '**Aufgabe:** „Erklären Sie, warum Christin im Notfall nicht handeln konnte.“ **Antwort:** „Weil Stress im Notfall normal ist.“',
        richtig: ['BEGR', 'KNAPP'],
        erklaerung: {
          BEGR: '**Die Erklärung fehlt.** „Erklären“ heißt: Ursache → Wirkung herleiten. Zum Beispiel: Der plötzliche Notfall löst eine Alarmreaktion aus, der Sympathikus schüttet Stresshormone aus. Der Blick verengt sich und Christin erstarrt.',
          KNAPP: '**Zu knapp** stimmt auch: Es fehlt die Kette Ursache → Wirkung (Notfall → Sympathikus und Stresshormone → Tunnelblick, Erstarren).'
        },
        tipp: 'Wird erklärt, WIE der Stress zum Erstarren führt?' },
      { nummer: 6,
        text: '**Aufgabe:** „Beschreiben Sie eine mögliche emotionale Belastung von Frau Kern.“ **Antwort:** „Angehörige haben im Notfall oft Angst und fühlen sich hilflos.“',
        richtig: 'FALL',
        erklaerung: '**Fallbezug fehlt.** Die Antwort passt auf jeden Notfall. Besser: „Frau Kern hat Todesangst um ihren Vater, der plötzlich keine Luft bekommt – und kann selbst nichts tun.“',
        tipp: 'Kommen Frau Kern und ihre Situation in der Antwort vor?' },
      { nummer: 7,
        text: '**Aufgabe:** „Analysieren Sie das Verhalten der Pflegefachkraft, die während der Reanimation schrie, indem Sie zwei mögliche Ursachen beschreiben.“ **Antwort:** „Sie stand unter starkem Stress: Der Sympathikus schaltet auf Alarm, ihr Blick verengt sich, sie gibt laute, hektische Kommandos. Außerdem musste sie allein handeln, weil die Kollegin erstarrt war und die Schülerinnen unerfahren sind.“',
        richtig: 'OK',
        erklaerung: '**In Ordnung:** zwei Ursachen, beide beschrieben und auf den Fall bezogen.',
        tipp: 'Zählen Sie die Ursachen und prüfen Sie den Fallbezug.' },
      { nummer: 8,
        text: '**Aufgabe:** „Beurteilen Sie die Aussage: ‚Wer im Notfall erstarrt, ist für den Pflegeberuf nicht geeignet.‘“ **Antwort:** „Die Aussage trifft nicht zu. Erstarren ist eine normale Stressreaktion, die auch Erfahrene trifft – im Fall war auch eine examinierte Pflegefachkraft überfordert. Mit Training, klaren Anweisungen und Nachbesprechungen gewinnt man Sicherheit.“',
        richtig: 'OK',
        erklaerung: '**In Ordnung:** klares Urteil, begründet und mit Beleg aus dem Fall.',
        tipp: 'Gibt es ein Urteil, eine Begründung und einen Fallbezug?' }
    ],
    merksatz: '**nennen** = aufzählen · **beschreiben** = konkret darstellen (Wer? Was? Wie?) · **erklären** = Ursache → Wirkung · **analysieren** = Ursachen und Zusammenhänge herausarbeiten · **beurteilen** = prüfen und begründet urteilen. Fast immer verlangt: **Fallbezug**.',
    danach: 'Prüfen Sie mit diesen Regeln jetzt noch einmal Ihre Antworten auf beiden Arbeitsblättern!'
  },

  /* AB „Psychologische Erste Hilfe: Basisregeln“ (alte Planung, Woche 2), Aufgabe 2 – Kasten SMARTPHONE.
     Gleicher Raum wie AB „Psychologische Erste Hilfe“ (ab2), damit beide ABs auf einer Lehrerseite stehen. */
  ab2d: {
    ab: 'Psychologische Erste Hilfe: Basisregeln',
    raum: 'ab2',
    titel: 'Übung: Hilfe oder Gesprächsbremse?',
    anweisung: 'Sätze aus Notfällen: **Hilft** der Satz? Oder welche **Gesprächsbremse** steckt darin?',
    knoepfe: [
      { kuerzel: 'OK', text: 'hilft' },
      { kuerzel: 'BEF', text: 'Befehlen' },
      { kuerzel: 'BAG', text: 'Bagatellisieren' },
      { kuerzel: 'BESCH', text: 'Beschwichtigen' },
      { kuerzel: 'VERM', text: 'Vermutung äußern' }
    ],
    hilfe: {
      titel: 'Hilfe: Gesprächsbremsen und Basisregeln',
      punkte: [
        '**Befehlen:** „Reißen Sie sich zusammen!“ – setzt unter Druck, Gefühle werden „verboten“',
        '**Bagatellisieren:** „Das ist doch nicht schlimm.“ – Not und Angst werden klein gemacht',
        '**Beschwichtigen:** „Alles wird gut!“ – ein leeres Versprechen, niemand weiß das sicher',
        '**Vermutung äußern:** „Das sieht nach … aus!“ – die Person hört mit und bekommt mehr Angst',
        '**Hilft – die Basisregeln:** 1 da sein und sagen, was geschieht · 2 vor Zuschauern abschirmen · 3 vorsichtig Körperkontakt suchen · 4 sprechen und zuhören'
      ]
    },
    mindestens: 8,
    herzen: 4,   // 12 Karten mit je 5 Knöpfen: 3 Fehler sind frei, der 4. startet die Übung neu (nach 15 s Pause)
    karten: [
      { nummer: 1, text: 'Zu Herrn Weber nach dem Unfall an der Säge: „Ich bin Lena von der Pflege. Ich bleibe bei Ihnen. Der Rettungsdienst kommt.“', richtig: 'OK',
        erklaerung: '**Hilft – Basisregel 1:** Sie stellt sich vor, bleibt da und sagt, dass Hilfe kommt. Herr Weber ist nicht allein und weiß, was passiert.',
        tipp: 'Erfährt Herr Weber, wer da ist und was geschieht?' },
      { nummer: 2, text: 'Eine Bewohnerin ist gestürzt und weint. Ein Kollege sagt: „Jetzt reißen Sie sich mal zusammen!“', richtig: 'BEF',
        erklaerung: '**Befehlen:** Das setzt sie unter Druck – ihre Gefühle werden „verboten“. Sie fühlt sich nicht ernst genommen.',
        tipp: 'Klingt der Satz wie eine Bitte oder wie ein Befehl?' },
      { nummer: 3, text: 'Neben dem Bett sagt ein Pfleger zu seiner Kollegin: „Das sieht nach einem Herzinfarkt aus!“', richtig: 'VERM',
        erklaerung: '**Vermutung äußern:** Der Patient hört mit und bekommt noch mehr Angst. Vermutungen zur Diagnose gehören nicht ans Bett.',
        tipp: 'Wer hört diesen Satz mit?' },
      { nummer: 4, text: 'Zu Herrn Weber, der stark blutet: „Alles wird gut, Sie werden sehen.“', richtig: 'BESCH',
        erklaerung: '**Beschwichtigen:** ein leeres Versprechen. Niemand weiß das sicher. Wird es schlimmer, ist das Vertrauen weg.',
        tipp: 'Kann die Pflegende das sicher wissen?' },
      { nummer: 5, text: 'Zu einem Bewohner mit starken Schmerzen: „Das ist doch nicht so schlimm.“', richtig: 'BAG',
        erklaerung: '**Bagatellisieren:** Die Schmerzen werden klein gemacht. Der Bewohner fühlt sich nicht ernst genommen.',
        tipp: 'Werden die Schmerzen ernst genommen?' },
      { nummer: 6, text: 'Im Flur bleiben Leute stehen und schauen. Die Pflegende sagt: „Bitte gehen Sie weiter. Wir brauchen hier Ruhe.“', richtig: 'OK',
        erklaerung: '**Hilft – Basisregel 2:** vor Zuschauern abschirmen – freundlich, aber bestimmt. Neugierige Blicke machen Angst und Scham.',
        tipp: 'Wen schützt die Pflegende hier?' },
      { nummer: 7, text: 'Die Pflegende geht auf Augenhöhe und fragt: „Darf ich Ihre Hand halten?“', richtig: 'OK',
        erklaerung: '**Hilft – Basisregel 3:** vorsichtig Körperkontakt suchen – auf Augenhöhe und vorher fragen.',
        tipp: 'Fragt sie vorher?' },
      { nummer: 8, text: 'Eine Patientin fragt voller Angst: „Muss ich sterben?“ Die Antwort: „Nein, ganz bestimmt nicht!“', richtig: 'BESCH',
        erklaerung: '**Beschwichtigen:** Das ist ein Versprechen, das niemand geben kann. Ehrlich wäre z. B.: „Sie bekommen jetzt Hilfe. Ich bleibe bei Ihnen.“',
        tipp: 'Kann man das wirklich versprechen?' },
      { nummer: 9, text: 'Zu einer Patientin mit Atemnot: „Atmen Sie sofort ruhiger, sonst wird es noch schlimmer!“', richtig: 'BEF',
        erklaerung: '**Befehlen** (mit Drohung): Druck macht Angst – und Angst verstärkt die Atemnot.',
        tipp: 'Bittet die Pflegende – oder befiehlt sie?' },
      { nummer: 10, text: 'Zu einer Bewohnerin, die nach dem Sturz zittert: „Andere haben viel Schlimmeres erlebt.“', richtig: 'BAG',
        erklaerung: '**Bagatellisieren:** Ihre Not wird mit anderen verglichen und klein gemacht.',
        tipp: 'Wird ihre Not ernst genommen?' },
      { nummer: 11, text: 'Im Zimmer ruft eine Kollegin laut: „Vielleicht ist die Hüfte gebrochen!“ Die Bewohnerin hört alles.', richtig: 'VERM',
        erklaerung: '**Vermutung äußern:** Die Bewohnerin hört alles und bekommt Angst. Vermutungen nicht laut am Bett aussprechen.',
        tipp: 'Wer hört mit?' },
      { nummer: 12, text: 'Die Pflegende spricht ruhig und langsam: „Wo tut es weh? Sie können auch nur nicken.“', richtig: 'OK',
        erklaerung: '**Hilft – Basisregel 4:** sprechen und zuhören – ruhig, langsam, in kurzen Sätzen. Nicken ist leichter, wenn das Sprechen schwerfällt.',
        tipp: 'Wie spricht die Pflegende?' }
    ],
    merksatz: '**Gesprächsbremsen im Notfall:** Befehlen · Bagatellisieren · Beschwichtigen (leere Versprechen) · Vermutungen äußern. **Besser – die Basisregeln:** 1 da sein und sagen, was geschieht · 2 vor Zuschauern abschirmen · 3 vorsichtig Körperkontakt suchen · 4 sprechen und zuhören.',
    danach: 'Weiter auf dem Arbeitsblatt: Beurteilen Sie jetzt die Aussage von **Herrn Schulte** (Aufgabe 2a).'
  },

  /* ========================================================================
     Woche 4 · AB „Informationen geben in Krisen“ (raum 'ab3')
     ======================================================================== */

  ab3a: {
    ab: 'Informationen geben in Krisen',
    raum: 'ab3',
    // Belohnungsspiel „Notfall-Run!“ seit 06.12.2026 ausgeschaltet (Wunsch der Lehrkraft).
    // true = wer die Übung löst (nicht durchklickt), darf spielen; Bestleistung auf der Lehrerseite.
    belohnungsspiel: false,
    titel: 'Übung: Hilfreich oder ungünstig?',
    anweisung: 'Das sagen oder tun Pflegende bei Angehörigen in einer Krise. Ist das **hilfreich**? Oder gegen welche **Regel** verstößt es?',
    knoepfe: [
      { kuerzel: 'OK', text: 'hilfreich' },
      { kuerzel: 'VIEL', text: 'zu viel auf einmal' },
      { kuerzel: 'FACH', text: 'Fachbegriffe' },
      { kuerzel: 'SCHW', text: 'Schweigen nicht ausgehalten' },
      { kuerzel: 'FRAGE', text: 'geschlossene Frage' },
      { kuerzel: 'EHRL', text: 'nicht ehrlich' }
    ],
    hilfe: {
      titel: 'Hilfe: die sechs Regeln',
      punkte: [
        '**1 Informationen dosieren:** kleine Einheiten, kurze Sätze, das Wichtigste zuerst',
        '**2 Einfache Sprache:** keine Fachbegriffe, keine Abkürzungen',
        '**3 Schweigen aushalten:** nach einer schweren Information eine Pause machen',
        '**4 Verständnis prüfen:** offen fragen – nicht „Haben Sie das verstanden?“',
        '**5 Ehrlich bleiben:** nichts versprechen, nicht spekulieren',
        '**6 Wiederholen und aufschreiben:** Telefonnummer und Namen aufschreiben'
      ]
    },
    mindestens: 7,
    herzen: 4,   // 10 Karten mit je 6 Knöpfen: 3 Fehler sind frei (= Grenze „mindestens: 7“), der 4. startet die Übung neu (nach 15 s Pause)
    karten: [
      { nummer: 1,
        text: 'Zum Sohn: „Ihr Vater hatte eine Hypoglykämie mit Vigilanzminderung. Wir haben ihm i. v. Glukose gegeben.“',
        richtig: 'FACH',
        erklaerung: '**Fachbegriffe:** „Hypoglykämie“, „Vigilanzminderung“ und „i. v.“ versteht der Sohn wahrscheinlich nicht. Besser: „Ihr Vater hatte sehr wenig Zucker im Blut und war kaum wach. Wir haben ihm Zucker über die Vene gegeben.“',
        tipp: 'Würde jemand ohne Pflegeausbildung jedes Wort verstehen?' },
      { nummer: 2,
        text: 'Zur Tochter: „Ich erzähle Ihnen jetzt Schritt für Schritt, was passiert ist.“',
        richtig: 'OK',
        erklaerung: '**Hilfreich (Regel 1):** Die Pflegekraft kündigt an, dass sie in kleinen Schritten erzählt. So kann sich die Tochter vorbereiten.',
        tipp: 'Verstößt dieser Satz gegen eine Regel – oder hilft er beim Dosieren?' },
      { nummer: 3,
        text: 'Zur Ehefrau: „Ihr Mann wird ganz sicher wieder gesund. Machen Sie sich keine Sorgen.“',
        richtig: 'EHRL',
        erklaerung: '**Nicht ehrlich:** Das ist ein Versprechen, das niemand halten kann. Falsche Hoffnung zerstört später das Vertrauen.',
        tipp: 'Kann die Pflegekraft das wirklich wissen?' },
      { nummer: 4,
        text: 'Die Pflegekraft hat eine schwere Nachricht überbracht. Die Tochter weint leise. Die Pflegekraft sagt sofort: „So, dann besprechen wir noch die Wäsche und die Besuchszeiten.“',
        richtig: 'SCHW',
        erklaerung: '**Schweigen nicht ausgehalten:** Nach einer schweren Nachricht braucht die Tochter Zeit. Besser: ruhig sitzen bleiben, warten – und dann: „Ich bin da. Nehmen Sie sich Zeit.“ Organisatorisches kommt später.',
        tipp: 'Was braucht die Tochter in diesem Moment?' },
      { nummer: 5,
        text: 'Zum Sohn: „Was haben Sie bis jetzt verstanden?“',
        richtig: 'OK',
        erklaerung: '**Hilfreich (Regel 4):** Eine offene Frage. Der Sohn muss in eigenen Worten antworten – so merkt die Pflegekraft, was angekommen ist.',
        tipp: 'Kann man auf diese Frage nur mit „Ja“ oder „Nein“ antworten?' },
      { nummer: 6,
        text: 'Zur Ehefrau: „Er ist gestürzt, die Hüfte ist wohl gebrochen, er wird heute noch operiert, danach kommt er auf die Intensivstation, bringen Sie bitte die Versichertenkarte mit, Besuchszeit ist von 14 bis 18 Uhr …“',
        richtig: 'VIEL',
        erklaerung: '**Zu viel auf einmal:** Im Schock kann die Ehefrau so viele Informationen nicht aufnehmen. Besser: kurze Sätze, das Wichtigste zuerst, dann eine Pause und das Verständnis prüfen.',
        tipp: 'Wie viele Informationen stecken in diesem einen Satz?' },
      { nummer: 7,
        text: 'Zur Tochter: „Das weiß ich leider nicht. Die Ärztin kann Ihnen das heute Nachmittag sagen.“',
        richtig: 'OK',
        erklaerung: '**Hilfreich (Regel 5):** Die Pflegekraft ist ehrlich und sagt, wer die Antwort geben kann. Sie spekuliert nicht.',
        tipp: 'Ist es schlimm, wenn eine Pflegekraft etwas nicht weiß?' },
      { nummer: 8,
        text: 'Zum Sohn: „Haben Sie alles verstanden? Gut, dann können Sie jetzt zu ihm.“',
        richtig: 'FRAGE',
        erklaerung: '**Geschlossene Frage:** Auf „Haben Sie alles verstanden?“ sagen fast alle „Ja“ – auch wenn sie wenig verstanden haben. Besser: „Was ist für Sie jetzt am wichtigsten?“',
        tipp: 'Welche Antwort gibt fast jeder auf diese Frage?' },
      { nummer: 9,
        text: 'Zur Tochter: „Das war bestimmt ein Herzinfarkt. So etwas habe ich schon oft gesehen.“',
        richtig: 'EHRL',
        erklaerung: '**Nicht ehrlich (spekuliert):** Die Pflegekraft vermutet eine Diagnose. Die Diagnose stellt die Ärztin oder der Arzt. Eine falsche Vermutung kann später viel Unruhe und Misstrauen auslösen.',
        tipp: 'Weiß die Pflegekraft das sicher – oder vermutet sie nur?' },
      { nummer: 10,
        text: 'Nach der schweren Nachricht bleibt die Pflegekraft ruhig sitzen und schaut den Ehemann an. Nach einer Weile sagt sie leise: „Ich bin da. Nehmen Sie sich Zeit.“',
        richtig: 'OK',
        erklaerung: '**Hilfreich (Regel 3):** Die Pflegekraft hält das Schweigen aus und bleibt zugewandt. Der Ehemann bekommt Zeit, die Nachricht zu verarbeiten.',
        tipp: 'Was macht die Pflegekraft in der Pause?' }
    ],
    merksatz: 'Informationen geben in Krisen: **dosieren** · **einfache Sprache** · **Schweigen aushalten** · **Verständnis offen prüfen** · **ehrlich bleiben** · **Wichtiges wiederholen und aufschreiben**.',
    danach: 'Prüfen Sie mit diesen Regeln noch einmal Ihre Reihenfolge in Aufgabe 2 auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     TB 2 NEU AB KW 49 · Woche 1 (raum 'kb2w1')
     „Psychosoziale Unterstützung im Notfall“ und „Gesprächshemmer im Notfall vermeiden“
     Beide Übungen sind „Für die Schnellen“ (freiwillig) – das Papier allein bereitet auf die KA vor.
     Begriffe nach Pflegias (Bd. 2, Kap. 1.2.3; Bd. 1, S. 272, Tab. 1).
     ======================================================================== */

  kb2ab02: {
    ab: 'Psychosoziale Unterstützung im Notfall',
    raum: 'kb2w1',
    titel: 'Übung: Hilft das – oder nicht?',
    anweisung: 'Frau Maler um 11 Uhr: Sie hat Luftnot und große Angst. Christin wartet mit ihr auf die Pflegefachkraft. Hilft das, was Christin sagt oder tut?',
    knoepfe: [
      { kuerzel: 'H', text: 'hilft' },
      { kuerzel: 'N', text: 'hilft nicht' }
    ],
    hilfe: {
      titel: 'Hilfe: Was gehört zur psychosozialen Unterstützung?',
      punkte: [
        'sich vorstellen · nicht allein lassen · Zuspruch geben · vor Zuschauern abschirmen',
        'Körperkontakt – **nur wenn gewünscht** · aktiv zuhören · Hilfsangebote machen',
        'Pflegende selbst: tief durchatmen, nicht rennen, sicher auftreten, Hilfe nachfordern'
      ]
    },
    mindestens: 8,
    karten: [
      { nummer: 1, text: '„Frau Maler, ich bin Christin, die Pflegeschülerin. Ich bleibe bei Ihnen.“', richtig: 'H',
        erklaerung: '**Hilft:** Christin **stellt sich vor** und sagt, dass sie Frau Maler **nicht allein lässt**. Das gibt Sicherheit.',
        tipp: 'Weiß Frau Maler jetzt, wer bei ihr ist?' },
      { nummer: 2, text: 'Christin rennt aus dem Zimmer, um selbst die Pflegefachkraft zu suchen. Frau Maler bleibt allein.', richtig: 'N',
        erklaerung: '**Hilft nicht:** Frau Maler darf **nicht allein gelassen** werden. Besser: Klingel oder Notruf nutzen und im Zimmer bleiben.',
        tipp: 'Wie fühlt sich Frau Maler, wenn sie plötzlich allein ist?' },
      { nummer: 3, text: '„Die Pflegefachkraft ist gleich da. Ich sage Ihnen, was wir als Nächstes machen.“', richtig: 'H',
        erklaerung: '**Hilft:** **Zuspruch** – Christin macht Mut und erklärt, was passiert. Information verringert Angst.',
        tipp: 'Macht dieser Satz Mut?' },
      { nummer: 4, text: 'Die Zimmertür steht offen. Besucher bleiben auf dem Flur stehen und schauen. Christin schließt die Tür.', richtig: 'H',
        erklaerung: '**Hilft:** Christin **schirmt vor Zuschauern ab**. Neugierige Blicke sind für Betroffene unangenehm.',
        tipp: 'Möchten Sie in so einer Lage angestarrt werden?' },
      { nummer: 5, text: 'Christin hält Frau Malers Hand fest, obwohl Frau Maler die Hand wegzieht.', richtig: 'N',
        erklaerung: '**Hilft nicht:** Körperkontakt **nur, wenn gewünscht** – und respektvoll. Besser fragen: „Darf ich Ihre Hand halten?“',
        tipp: 'Was zeigt Frau Maler, wenn sie die Hand wegzieht?' },
      { nummer: 6, text: '„Keine Angst, Sie haben gar nichts. Sie sind nur aufgeregt.“', richtig: 'N',
        erklaerung: '**Hilft nicht:** Das ist nicht ehrlich und **spielt die Lage herunter**. Frau Maler hat Warnzeichen. Ehrlicher Zuspruch: „Hilfe ist unterwegs. Ich bleibe bei Ihnen.“',
        tipp: 'Stimmt dieser Satz? Fühlt sich Frau Maler ernst genommen?' },
      { nummer: 7, text: 'Frau Maler sagt: „Ich habe solche Angst.“ Christin: „Sie haben Angst. Ich bin da. Was spüren Sie gerade?“', richtig: 'H',
        erklaerung: '**Hilft:** Christin **hört aktiv zu** – sie wiederholt, was Frau Maler fühlt, und fragt nach.',
        tipp: 'Nimmt Christin die Angst ernst?' },
      { nummer: 8, text: '„Soll ich Ihre Tochter anrufen lassen?“', richtig: 'H',
        erklaerung: '**Hilft:** Ein **Hilfsangebot**. Frau Maler darf selbst entscheiden – das gibt ihr ein Stück Kontrolle zurück.',
        tipp: 'Was bietet Christin hier an?' },
      { nummer: 9, text: 'Christin atmet einmal tief durch, bevor sie ins Zimmer geht. Dann spricht sie ruhig und langsam.', richtig: 'H',
        erklaerung: '**Hilft:** Pflegende **sammeln sich innerlich** und **strahlen Ruhe aus**. Das überträgt sich auf Frau Maler.',
        tipp: 'Wie wirkt eine ruhige Pflegekraft auf eine ängstliche Patientin?' },
      { nummer: 10, text: 'Christin sagt laut und hektisch: „Oh Gott, was mache ich denn jetzt?“', richtig: 'N',
        erklaerung: '**Hilft nicht:** Hektik und Panik übertragen sich. Angst kann die Atemnot sogar verstärken. Besser: durchatmen, **sicher auftreten**, Hilfe holen.',
        tipp: 'Fühlt sich Frau Maler danach sicherer?' }
    ],
    merksatz: '**Psychosoziale Unterstützung im Notfall:** sich **vorstellen** · **nicht allein lassen** · **Zuspruch** geben · vor **Zuschauern abschirmen** · **Körperkontakt nur, wenn gewünscht** · **aktiv zuhören** · **Hilfsangebote** machen. Pflegende selbst: tief **durchatmen**, nicht rennen, **sicher auftreten**, rechtzeitig **Hilfe nachfordern**.',
    danach: 'Prüfen Sie jetzt noch einmal Ihre Abschlussaufgabe auf dem Arbeitsblatt!'
  },

  kb2ab03: {
    ab: 'Gesprächshemmer im Notfall vermeiden',
    raum: 'kb2w1',
    titel: 'Übung: Förderer oder Hemmer?',
    anweisung: 'Christin erzählt am Tag nach dem Notfall von ihren Albträumen. Fördert die Reaktion das Gespräch – oder hemmt sie es? In der Erklärung steht der genaue Begriff.',
    knoepfe: [
      { kuerzel: 'F', text: 'Gesprächsförderer' },
      { kuerzel: 'H', text: 'Gesprächshemmer' }
    ],
    hilfe: {
      titel: 'Hilfe: die Begriffe aus Pflegias',
      punkte: [
        '**Förderer:** Zuhören · Ich-Botschaften senden · Paraphrasieren und Respekt zeigen · Rückfragen · Fokussierung · Feedback',
        '**Hemmer:** Unterbrechen · Du-Botschaften senden · Eigene Erfahrungen und Ratschläge in den Vordergrund stellen · Bewerten statt akzeptieren · Unkonzentriertheit · Herunterspielen'
      ]
    },
    mindestens: 8,
    karten: [
      { nummer: 1, text: '„Ich merke, dass dich das sehr beschäftigt.“', richtig: 'F',
        erklaerung: '**Förderer: Ich-Botschaft senden.** Die Kollegin spricht von sich und von dem, was sie wahrnimmt – ohne Vorwurf.', tipp: 'Spricht die Kollegin von sich oder über Christin?' },
      { nummer: 2, text: '„Ach komm, anderen geht es viel schlechter.“', richtig: 'H',
        erklaerung: '**Hemmer: Herunterspielen.** Christins Belastung wird klein gemacht. Sie fühlt sich nicht ernst genommen.', tipp: 'Wird Christins Gefühl ernst genommen?' },
      { nummer: 3, text: '„Du sagst, du hast seitdem Albträume?“', richtig: 'F',
        erklaerung: '**Förderer: Paraphrasieren und Respekt zeigen** (auch Rückfrage). Die Kollegin wiederholt mit eigenen Worten und zeigt: Ich habe dich verstanden.', tipp: 'Was macht die Kollegin mit dem, was Christin gesagt hat?' },
      { nummer: 4, text: 'Während Christin erzählt, verdreht eine Kollegin die Augen.', richtig: 'H',
        erklaerung: '**Hemmer: Unterbrechen** – hier ohne Worte (nonverbal). Augenverdrehen zeigt Desinteresse und Ablehnung.', tipp: 'Man kann auch ohne Worte unterbrechen.' },
      { nummer: 5, text: '„Was war für dich am schlimmsten?“', richtig: 'F',
        erklaerung: '**Förderer: Rückfragen.** Nachhaken bei wichtigen Aussagen zeigt Interesse und hilft Christin, weiterzuerzählen.', tipp: 'Darf Christin weitererzählen?' },
      { nummer: 6, text: '„Du bist einfach zu empfindlich.“', richtig: 'H',
        erklaerung: '**Hemmer: Du-Botschaft senden** (und **Bewerten statt akzeptieren**). Das klingt nach Vorwurf – Christin wird sich zurückziehen.', tipp: 'Wie fühlt sich Christin nach diesem Satz?' },
      { nummer: 7, text: 'Der Praxisanleiter legt sein Handy weg, setzt sich zu Christin und schaut sie an.', richtig: 'F',
        erklaerung: '**Förderer: Fokussierung.** Er ist ganz bei Christin und ihrer Aussage.', tipp: 'Wo ist seine Aufmerksamkeit?' },
      { nummer: 8, text: '„Ich an deiner Stelle würde einfach nicht mehr daran denken.“', richtig: 'H',
        erklaerung: '**Hemmer: Eigene Erfahrungen und Ratschläge in den Vordergrund stellen.** Lösungen sollen aus der Person selbst kommen, nicht von außen.', tipp: 'Wessen Lösung steht hier im Vordergrund?' },
      { nummer: 9, text: 'Zu Frau Maler um 11 Uhr: „Ich sehe, dass Sie sehr schnell atmen. Ich bleibe bei Ihnen.“', richtig: 'F',
        erklaerung: '**Förderer: Feedback** (wertschätzend rückmelden, was man wahrnimmt) und Ich-Botschaft.', tipp: 'Sagt Christin, was sie wahrnimmt?' },
      { nummer: 10, text: 'Während Christin erzählt, telefoniert die Stationsleitung nebenbei.', richtig: 'H',
        erklaerung: '**Hemmer: Unkonzentriertheit.** Nebenbei andere Dinge erledigen zeigt: Du bist mir nicht wichtig.', tipp: 'Ist die Stationsleitung ganz bei Christin?' }
    ],
    merksatz: '**Gesprächsförderer:** Zuhören · Ich-Botschaften · Paraphrasieren und Respekt zeigen · Rückfragen · Fokussierung · Feedback. **Gesprächshemmer:** Unterbrechen · Du-Botschaften · Eigene Erfahrungen und Ratschläge in den Vordergrund stellen · Bewerten statt akzeptieren · Unkonzentriertheit · Herunterspielen. Nach einem Notfall sind Menschen verletzlich – Hemmer verstärken Angst, Scham und Schuldgefühle.',
    danach: 'Prüfen Sie jetzt noch einmal Ihre Sätze in Aufgabe 2 auf dem Arbeitsblatt: Welche Förderer haben Sie genutzt?'
  },
  /* ========================================================================
     TB 2 neu · Woche 2 · Angehörige im Notfall informieren – Schweigepflicht
     ======================================================================== */
  kb2ab04: {
    ab: 'Angehörige im Notfall informieren – Schweigepflicht',
    raum: 'kb2w2',
    titel: 'Übung: Darf ich das sagen?',
    anweisung: 'Jemand möchte etwas über eine Bewohnerin oder einen Bewohner wissen. Ist die Auskunft **erlaubt** oder **nicht erlaubt**?',
    knoepfe: [
      { kuerzel: 'J', text: 'Auskunft erlaubt' },
      { kuerzel: 'N', text: 'nicht erlaubt' }
    ],
    mindestens: 8,
    karten: [
      { nummer: 1, text: 'Der Notarzt fragt nach den Vorerkrankungen und Medikamenten.', richtig: 'J',
        erklaerung: '**Erlaubt:** Der Notarzt ist an der Behandlung beteiligt und braucht die Informationen.', tipp: 'Ist die Person an der Behandlung beteiligt?' },
      { nummer: 2, text: 'Eine Mitbewohnerin fragt, warum Frau Maler ins Krankenhaus gekommen ist.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Mitbewohner sind nicht beteiligt. Freundlich bleiben, aber nichts sagen und nichts andeuten.', tipp: 'Gilt die Schweigepflicht auch gegenüber Mitbewohnern?' },
      { nummer: 3, text: 'Die Tochter ruft an. In der Dokumentation ist sie als Bevollmächtigte eingetragen. Sie rufen unter der Nummer aus der Akte zurück.', richtig: 'J',
        erklaerung: '**Erlaubt:** Die Bevollmächtigte vertritt die Bewohnerin. Durch den Rückruf wissen Sie sicher, wer am Telefon ist.', tipp: 'Wer vertritt die Bewohnerin?' },
      { nummer: 4, text: 'Der Nachbar eines Bewohners fragt im Garten nach dessen Diagnose.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Nachbarn und Bekannte bekommen keine Auskunft.', tipp: 'Hat der Bewohner zugestimmt?' },
      { nummer: 5, text: 'Eine Kollegin aus einem anderen Wohnbereich fragt in der Pause neugierig nach dem Notfall.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Die Schweigepflicht gilt auch gegenüber Kolleginnen, die nicht an der Pflege beteiligt sind.', tipp: 'Ist die Kollegin an der Pflege beteiligt?' },
      { nummer: 6, text: 'Ein wacher, orientierter Bewohner sagt: „Sie dürfen meiner Frau alles sagen.“ Seine Frau fragt nach.', richtig: 'J',
        erklaerung: '**Erlaubt:** Der Bewohner hat Sie von der Schweigepflicht entbunden. Das wird dokumentiert – am besten schriftlich.', tipp: 'Wer darf von der Schweigepflicht entbinden?' },
      { nummer: 7, text: 'Ein Mann ruft an: „Ich bin der Sohn.“ Er steht nicht in der Dokumentation, die Bewohnerin ist bewusstlos.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Keine Entbindung, und Sie wissen nicht sicher, wer anruft. Auch Kinder brauchen die Zustimmung.', tipp: 'Steht er in der Dokumentation?' },
      { nummer: 8, text: 'Der Ehemann einer Bewohnerin fragt. Eine Zustimmung ist nicht dokumentiert.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Sogar Ehepartner brauchen die Zustimmung. Fragen Sie die Bewohnerin selbst, wenn sie entscheiden kann.', tipp: 'Gilt die Schweigepflicht auch gegenüber dem Ehepartner?' },
      { nummer: 9, text: 'Im Bus erzählen Sie einer Freundin vom Notfall – mit dem Namen der Bewohnerin.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Nicht in der Öffentlichkeit über Bewohner sprechen (Datenschutz, Schweigepflicht).', tipp: 'Wer hört im Bus alles mit?' },
      { nummer: 10, text: 'Eine Bewohnerin ist gestorben. Ihre Freundin fragt nach der Todesursache.', richtig: 'N',
        erklaerung: '**Nicht erlaubt:** Die Schweigepflicht gilt **auch nach dem Tod**.', tipp: 'Endet die Schweigepflicht mit dem Tod?' }
    ],
    merksatz: 'Die **Schweigepflicht** (§ 203 StGB) gilt gegenüber **allen, die nicht beteiligt sind** – auch gegenüber **Angehörigen**, **Ehepartnern**, **Mitbewohnern** und **nicht beteiligten Kolleginnen**, und **auch nach dem Tod**. Auskunft bekommen **Beteiligte** (Notarzt, Klinik), **Bevollmächtigte/Betreuer** und Personen, für die die Person die **Schweigepflicht aufgehoben** hat. Am Telefon im Zweifel **zurückrufen**.',
    danach: 'Prüfen Sie jetzt noch einmal Aufgabe 1 auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     TB 2 neu · Woche 2 · Schlechte Nachrichten überbringen (SPIKES)
     ======================================================================== */
  kb2ab05: {
    ab: 'Schlechte Nachrichten überbringen',
    raum: 'kb2w2',
    titel: 'Übung: Welcher SPIKES-Schritt?',
    anweisung: 'Sätze und Handlungen aus Telefonaten mit Angehörigen. Zu welchem Schritt des **SPIKES-Schemas** gehören sie? (Setting = Rahmen · Perception = Wissensstand · Invitation = Einladung · Knowledge = Wissen · Emotions = Gefühle · Strategy and Summary = Plan und Zusammenfassung)',
    knoepfe: [
      { kuerzel: 'SET', text: 'S – Setting' },
      { kuerzel: 'P', text: 'P – Perception' },
      { kuerzel: 'I', text: 'I – Invitation' },
      { kuerzel: 'K', text: 'K – Knowledge' },
      { kuerzel: 'E', text: 'E – Emotions' },
      { kuerzel: 'STR', text: 'S – Strategy' }
    ],
    mindestens: 7,
    karten: [
      { nummer: 1, text: 'Sie gehen für das Telefonat in einen ruhigen Raum und legen die Akte bereit.', richtig: 'SET',
        erklaerung: '**Setting:** Den Rahmen vorbereiten – ruhig, ungestört, Unterlagen bereit.', tipp: 'Passiert das vor oder während der Nachricht?' },
      { nummer: 2, text: '„Haben Sie gerade einen Moment Zeit zum Sprechen?“', richtig: 'SET',
        erklaerung: '**Setting:** Klären, ob die Person gerade sprechen kann.', tipp: 'Geht es schon um die Nachricht?' },
      { nummer: 3, text: '„Was hat man Ihnen heute schon erzählt?“', richtig: 'P',
        erklaerung: '**Perception:** Erfragen, was die Person schon weiß.', tipp: 'Sie fragen nach dem Wissen der Angehörigen.' },
      { nummer: 4, text: '„Ich muss Ihnen leider etwas Ernstes sagen.“', richtig: 'I',
        erklaerung: '**Invitation:** Vorwarnen – die Person kann sich innerlich vorbereiten.', tipp: 'Kommt die Nachricht schon – oder wird sie angekündigt?' },
      { nummer: 5, text: '„Möchten Sie, dass ich Ihnen alles genau erkläre?“', richtig: 'I',
        erklaerung: '**Invitation:** Klären, wie viel die Person wissen möchte.', tipp: 'Sie fragen nach dem Wunsch, informiert zu werden.' },
      { nummer: 6, text: '„Ihr Vater ist heute Morgen im Bad gestürzt. Er ist jetzt im Krankenhaus.“', richtig: 'K',
        erklaerung: '**Knowledge:** Die Nachricht in kleinen Schritten und mit einfachen Worten.', tipp: 'Hier kommt die eigentliche Information.' },
      { nummer: 7, text: 'Sie machen eine Pause und fragen: „Konnten Sie mir folgen?“', richtig: 'K',
        erklaerung: '**Knowledge:** Pausen machen und prüfen, ob alles verstanden wurde.', tipp: 'Geht es um das Verstehen der Information?' },
      { nummer: 8, text: '„Das ist ein großer Schreck für Sie.“', richtig: 'E',
        erklaerung: '**Emotions:** Das Gefühl wahrnehmen und ansprechen.', tipp: 'Worum geht es: Fakten oder Gefühle?' },
      { nummer: 9, text: 'Die Tochter weint. Sie sagen nichts und warten.', richtig: 'E',
        erklaerung: '**Emotions:** Schweigen und Weinen aushalten.', tipp: 'Was braucht die Tochter gerade?' },
      { nummer: 10, text: '„Ich gebe Ihnen die Nummer der Station und rufe Sie heute Abend noch einmal an.“', richtig: 'STR',
        erklaerung: '**Strategy and Summary:** nächste Schritte, Ansprechperson, Rückruf.', tipp: 'Wie geht es nach dem Gespräch weiter?' }
    ],
    merksatz: '**SPIKES:** **S**etting – Rahmen vorbereiten, vorstellen, Zeit klären · **P**erception – was weiß die Person schon? · **I**nvitation – vorwarnen, wie viel möchte sie wissen? · **K**nowledge – in kleinen Schritten, einfache, eindeutige Worte, Pausen · **E**motions – Gefühle ansprechen, Schweigen aushalten · **S**trategy and Summary – zusammenfassen, nächste Schritte, Rückruf, dokumentieren.',
    danach: 'Prüfen Sie jetzt noch einmal Aufgabe 1 auf dem Arbeitsblatt!'
  },
  /* ========================================================================
     TB 2 neu · Woche 3 · Rollenspiel 1: eine Notfallsituation begleiten
     ======================================================================== */
  kb2ab06: {
    ab: 'Rollenspiel 1: Eine Notfallsituation begleiten',
    raum: 'kb2w3',
    titel: 'Übung: Welche Antwort hilft?',
    anweisung: 'Lesen Sie die Situation und die beiden Antworten. Welche Antwort **unterstützt** die Person besser?',
    knoepfe: [
      { kuerzel: 'A', text: 'Antwort A' },
      { kuerzel: 'B', text: 'Antwort B' }
    ],
    mindestens: 6,
    karten: [
      { nummer: 1, text: 'Herr Brandt liegt nach einem Sturz auf dem Boden: „Ist mein Bein gebrochen?“ **A:** „Ach was, das wird schon wieder.“ **B:** „Das kann ich noch nicht sagen. Der Rettungsdienst kommt gleich und schaut es sich an. Ich bleibe bei Ihnen.“', richtig: 'B',
        erklaerung: '**B:** ehrlich, Zuspruch, nicht allein lassen. A spielt herunter (Gesprächshemmer).', tipp: 'Welche Antwort ist ehrlich?' },
      { nummer: 2, text: 'Frau Hoffmann hat Atemnot: „Lassen Sie mich nicht allein!“ **A:** „Ich bleibe hier bei Ihnen. Darf ich Ihre Hand halten?“ **B:** „Ich hole schnell noch die Decke, bin gleich zurück.“', richtig: 'A',
        erklaerung: '**A:** nicht allein lassen, Körperkontakt anbieten – wenn gewünscht.', tipp: 'Was hat sie sich gewünscht?' },
      { nummer: 3, text: 'Mitbewohner stehen im Flur und schauen zu. **A:** Sie bitten eine Kollegin, die Mitbewohner freundlich in den Aufenthaltsraum zu begleiten. **B:** Sie lassen die Mitbewohner zuschauen, dann wissen sie Bescheid.', richtig: 'A',
        erklaerung: '**A:** vor Zuschauern abschirmen – das schützt die Würde.', tipp: 'Möchten Sie in so einer Lage angestarrt werden?' },
      { nummer: 4, text: 'Frau Klein weint: „War ich schuld? Ich habe ihr den Kuchen gegeben!“ **A:** „Sie machen sich große Vorwürfe. Erzählen Sie mir, was passiert ist.“ **B:** „Jetzt beruhigen Sie sich erst mal.“', richtig: 'A',
        erklaerung: '**A:** Paraphrasieren und aktiv zuhören. B bewertet statt zu akzeptieren.', tipp: 'Welche Antwort nimmt ihre Gefühle ernst?' },
      { nummer: 5, text: 'Ein Bewohner nach einem Sturz, Sie kommen ins Zimmer. **A:** „Was ist denn hier los?“ **B:** „Herr Brandt, ich bin Lea, Pflegeschülerin. Ich helfe Ihnen.“', richtig: 'B',
        erklaerung: '**B:** sich vorstellen – so weiß er, wer bei ihm ist.', tipp: 'Weiß er, wer Sie sind?' },
      { nummer: 6, text: 'Herr Brandt: „Meine Tochter weiß nichts!“ **A:** „Darum kümmern wir uns später.“ **B:** „Wir rufen Ihre Tochter an. Soll ich ihr etwas ausrichten?“', richtig: 'B',
        erklaerung: '**B:** ein Hilfsangebot macht ihm Sorgen leichter.', tipp: 'Welche Antwort ist ein Hilfsangebot?' },
      { nummer: 7, text: 'Frau Hoffmann fragt ängstlich: „Was passiert jetzt mit mir?“ **A:** „Die Ärztin kommt gleich. Sie hört Sie ab und entscheidet, wie es weitergeht.“ **B:** „Das weiß ich auch nicht.“', richtig: 'A',
        erklaerung: '**A:** Zuspruch geben und sagen, was als Nächstes kommt.', tipp: 'Welche Antwort gibt Sicherheit?' },
      { nummer: 8, text: 'Frau Klein zittert und will sofort in die Klinik fahren. **A:** „Fahren Sie lieber gleich los.“ **B:** „Sie sind gerade sehr aufgeregt. Sollen wir jemanden anrufen, der Sie fährt?“', richtig: 'B',
        erklaerung: '**B:** Gefühl ansprechen und ein Hilfsangebot machen – sie ist zu aufgeregt zum Fahren.', tipp: 'Kann sie jetzt sicher Auto fahren?' }
    ],
    merksatz: 'Psychosoziale Unterstützung im Notfall: **sich vorstellen**, **nicht allein lassen**, **Zuspruch geben** und ehrlich informieren, **vor Zuschauern abschirmen**, **Körperkontakt, wenn gewünscht**, **aktiv zuhören**, **Hilfsangebote machen**. Nicht herunterspielen, nicht bewerten.',
    danach: 'Jetzt geht es weiter mit dem Rollenspiel auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     TB 2 neu · Woche 3 · Rollenspiel 2: ein Angehörigengespräch führen – mit Feedback
     ======================================================================== */
  kb2ab07: {
    ab: 'Rollenspiel 2: Ein Angehörigengespräch führen – mit Feedback',
    raum: 'kb2w3',
    titel: 'Übung: Gutes Feedback?',
    anweisung: 'Nach einem Rollenspiel gibt die Beobachterin Feedback. Hält sich das Feedback an die **Regeln**?',
    knoepfe: [
      { kuerzel: 'J', text: 'ja, gutes Feedback' },
      { kuerzel: 'N', text: 'nein, Regel verletzt' }
    ],
    hilfe: {
      titel: 'Hilfe: Die Regeln',
      punkte: [
        'mit dem **Positiven** beginnen',
        '**konkret** und **beschreibend**, nicht bewertend',
        '**Ich-Form**, nicht „man“',
        'auf das **Verhalten**, nicht auf die Person',
        '**nicht zu viel** auf einmal'
      ]
    },
    mindestens: 8,
    karten: [
      { nummer: 1, text: '„Mir hat gefallen, dass du dich zuerst vorgestellt hast.“', richtig: 'J',
        erklaerung: '**Gut:** beginnt positiv, konkret, Ich-Form.', tipp: 'Positiv und konkret?' },
      { nummer: 2, text: '„Das war schlecht.“', richtig: 'N',
        erklaerung: '**Regel verletzt:** nicht konkret, bewertend. Was genau war schlecht?', tipp: 'Weiß die Person, was sie ändern soll?' },
      { nummer: 3, text: '„Du bist einfach ein unsicherer Mensch.“', richtig: 'N',
        erklaerung: '**Regel verletzt:** greift die Person an, nicht das Verhalten.', tipp: 'Geht es um ein Verhalten oder um die ganze Person?' },
      { nummer: 4, text: '„Als die Tochter geweint hat, hast du gleich weitergeredet. Ich hätte mir gewünscht, dass du kurz wartest.“', richtig: 'J',
        erklaerung: '**Gut:** beschreibt konkret, Ich-Form, regt zur Veränderung an.', tipp: 'Beschreibt das ein Verhalten?' },
      { nummer: 5, text: '„Man hätte auch mal nachfragen können, was sie schon weiß.“', richtig: 'N',
        erklaerung: '**Regel verletzt:** „man“ statt Ich-Form. Besser: „Mir ist aufgefallen, dass du nicht gefragt hast, …“', tipp: 'Wer spricht hier?' },
      { nummer: 6, text: '„Mir ist aufgefallen, dass du ruhig und langsam gesprochen hast. Das hat mir gut gefallen.“', richtig: 'J',
        erklaerung: '**Gut:** konkret und positiv.', tipp: 'Ist das konkret?' },
      { nummer: 7, text: '„Erstens zu schnell, zweitens zu leise, drittens keine Pause, viertens kein Blickkontakt, fünftens …“', richtig: 'N',
        erklaerung: '**Regel verletzt:** zu viel auf einmal, kein positiver Anfang.', tipp: 'Kann man sich so viel auf einmal merken?' },
      { nummer: 8, text: '„Ich habe gehört, dass du gesagt hast: ‚Das wird schon wieder.‘ Für mich klang das wie Herunterspielen.“', richtig: 'J',
        erklaerung: '**Gut:** beschreibt genau, was gesagt wurde, und sagt in Ich-Form, wie es wirkte.', tipp: 'Beschreibt sie, was sie gehört hat?' },
      { nummer: 9, text: 'Die Pflegekraft antwortet auf das Feedback: „Ja, aber die Tochter hat doch so viel geredet, da konnte ich nicht …“', richtig: 'N',
        erklaerung: '**Regel verletzt (Feedback annehmen):** nicht rechtfertigen – zuhören und danken.', tipp: 'Wie nimmt man Feedback an?' },
      { nummer: 10, text: 'Die Pflegekraft hört zu und sagt: „Danke, darauf achte ich nächstes Mal.“', richtig: 'J',
        erklaerung: '**Gut:** zuhören, nicht rechtfertigen, sich bedanken.', tipp: 'Rechtfertigt sie sich?' }
    ],
    merksatz: '**Feedback geben:** mit dem **Positiven** beginnen, **konkret** und **beschreibend**, in der **Ich-Form**, auf das **Verhalten** bezogen, **nicht zu viel** auf einmal. **Feedback annehmen:** **zuhören**, ausreden lassen, **nicht rechtfertigen**, **danken**, später nachdenken.',
    danach: 'Jetzt geht es weiter mit dem Rollenspiel auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     Telefonat mit Frau Keller (Rollenspiel SPIKES/NURSE mit Feedback) · raum 'kb2w7'
     Der QR-Code auf dem Arbeitsblatt führt zu w7.html: zuerst diese Übung, danach öffnet sich das Dialog-Spiel w7dialog.html.
     Nur die 6 Regeln für „Feedback geben“ (Nummern wie auf dem Arbeitsblatt). Besonderheiten:
       mehrfach  – die SuS wählen ALLE verletzten Regeln und tippen dann auf „Prüfen“; keine Regel verletzt = Knopf „keine“.
       richtig   – die verletzten Regeln als Buchstaben in der Reihenfolge der Knöpfe, z. B. 'BW'; 'O' = alles eingehalten.
       zufaellig – Karten auf jedem Handy in anderer Reihenfolge.
     Beim Ändern muss jede Karte eindeutig bleiben. Daran halten sich alle Sätze:
       P = der erste Satz nennt nichts Gutes · K = „irgendetwas“, „anders“ · B = Note wie „schlecht“, „furchtbar“, „langweilig“ ·
       V = „Du bist …“ · I = „man“ · W = „Du musst …!“, „Sag …!“
       Sonst gilt: positiver Anfang, genaue Beobachtung, „ich“ oder „mir“ kommt vor, am Ende ein Wunsch oder eine Bitte („Kannst du …?“, „Beim nächsten Mal könntest du …“, „Ich fände es gut, wenn …“).
     ======================================================================== */
  w7feedback: {
    ab: 'Ein schwieriges Telefonat üben',
    raum: 'kb2w7',
    titel: 'Übung: Welche Regel ist verletzt?',
    anweisung: 'Lesen Sie jedes Feedback genau. Wählen Sie **alle** Regeln, die verletzt sind. Es können **eine**, **mehrere** oder **keine** sein. Tippen Sie dann auf **Prüfen**.',
    zufaellig: true,
    mehrfach: true,
    knoepfe: [
      { kuerzel: 'P', text: '1 beginnt nicht positiv' },
      { kuerzel: 'K', text: '2 nicht konkret' },
      { kuerzel: 'B', text: '3 bewertet' },
      { kuerzel: 'V', text: '4 Person statt Verhalten' },
      { kuerzel: 'I', text: '5 „man“ statt „ich“' },
      { kuerzel: 'W', text: '6 Befehl statt Bitte' }
    ],
    keine: { kuerzel: 'O', text: 'Alle 6 Regeln sind eingehalten' },
    pruefen: 'Prüfen',
    zwischenstand: { da: '{x} richtig gefunden', fehlt: '{x} fehlt noch', zuviel: '{x} zu viel' },
    beamerFrage: 'Welche Regeln sind verletzt? An welchen Wörtern erkennen Sie das?',
    hilfe: {
      titel: 'Hilfe: Die 6 Regeln',
      punkte: [
        '**1 Positiv beginnen:** Der erste Satz sagt, was gut war.',
        '**2 Konkret sein:** Was genau haben Sie gehört oder gesehen? Nicht: „irgendetwas“.',
        '**3 Beschreiben, nicht bewerten:** Keine Note wie „schlecht“ oder „furchtbar“.',
        '**4 Verhalten, nicht Person:** Nicht: „Du bist …“',
        '**5 Ich-Form:** „Ich habe gehört …“, „Mir ist aufgefallen …“ Nicht: „man“.',
        '**6 Wunsch oder Bitte, kein Befehl:** „Kannst du …?“ oder „Beim nächsten Mal könntest du …“ Nicht: „Du musst …!“'
      ]
    },
    mindestens: 0,   // keine zweite Hürde: Es zählen nur die Herzen
    herzen: 6,       // 12 Karten mit mehreren Antworten: 5 Fehler sind frei, der 6. startet die Übung neu (nach 15 s Pause)
    karten: [
      { nummer: 1, richtig: 'O',
        text: '„Mir hat gefallen, dass du gefragt hast, ob Frau Keller sitzt. Nach der Nachricht hast du sofort weitergesprochen. Kannst du dort beim nächsten Mal kurz warten?“',
        erklaerung: ['**Alles eingehalten:** positiver Anfang, genaue Beobachtung, Ich-Form und eine Bitte am Ende.'],
        tipp: 'Prüfen Sie der Reihe nach: Anfang, Beobachtung, letzter Satz.' },
      { nummer: 2, richtig: 'P',
        text: '„Nach der Nachricht hast du keine Pause gemacht. Ich habe gemerkt, dass Frau Keller noch etwas sagen wollte. Beim nächsten Mal könntest du dort kurz warten.“',
        erklaerung: ['**1 Positiv beginnen:** Das Feedback fängt sofort mit Kritik an.', '**Besser:** „Mir hat gefallen, dass du ruhig gesprochen hast. Nach der Nachricht …“'],
        tipp: 'Lesen Sie den ersten Satz noch einmal: Ist das Lob oder Kritik?' },
      { nummer: 3, richtig: 'W',
        text: '„Mir hat gefallen, dass du dich mit deinem Namen vorgestellt hast. Bei der Nachricht hast du sehr schnell gesprochen. Nächstes Mal musst du langsamer reden!“',
        erklaerung: ['**6 Wunsch oder Bitte, kein Befehl:** „Du musst …!“ ist ein Befehl.', '**Besser:** „Kannst du beim nächsten Mal langsamer sprechen?“'],
        tipp: 'Wie klingt der letzte Satz?' },
      { nummer: 4, richtig: 'K',
        text: '„Mir hat dein Satz gefallen: ‚Ich merke, dass Sie erschrocken sind.‘ Später hat irgendetwas gefehlt. Beim nächsten Mal könntest du es anders machen.“',
        erklaerung: ['**2 Konkret sein:** „Irgendetwas“ und „anders“ helfen nicht. Was genau hat gefehlt?', '**Besser:** „Am Ende habe ich keine Telefonnummer gehört.“'],
        tipp: 'Weiß die Person jetzt genau, was sie ändern soll?' },
      { nummer: 5, richtig: 'BW',
        text: '„Mir hat gefallen, dass du ruhig angefangen hast. Dein Satz ‚Das wird schon wieder‘ war total schlecht. Sag so etwas nie wieder!“',
        erklaerung: ['**3 Nicht bewerten:** „Total schlecht“ ist eine Note.', '**6 Wunsch oder Bitte, kein Befehl:** „Sag so etwas nie wieder!“ ist ein Befehl.', '**Besser:** „Nach dem Satz ‚Das wird schon wieder‘ wurde Frau Keller lauter. Beim nächsten Mal könntest du dort etwas zu ihrem Gefühl sagen.“'],
        tipp: 'Der Anfang ist gut. Lesen Sie den zweiten und den dritten Satz genau.' },
      { nummer: 6, richtig: 'O',
        text: '„Mir hat gefallen, dass du am Ende alles zusammengefasst hast. Die Telefonnummer habe ich nicht gehört. Kannst du sie beim nächsten Mal nennen?“',
        erklaerung: ['**Alles eingehalten:** positiv begonnen, genau beschrieben, Ich-Form und eine klare Bitte.'],
        tipp: 'Kritik ist erlaubt. Wichtig ist, wie sie gesagt wird.' },
      { nummer: 7, richtig: 'PV',
        text: '„Du hast Frau Keller zweimal unterbrochen. Du bist einfach ein ungeduldiger Mensch. Ich fände es gut, wenn du sie nächstes Mal ausreden lässt.“',
        erklaerung: ['**1 Positiv beginnen:** Der erste Satz ist schon Kritik.', '**4 Verhalten, nicht Person:** „Du bist ein … Mensch“ trifft die ganze Person.', '**Besser:** „Mir hat dein freundlicher Anfang gefallen. Danach hast du Frau Keller zweimal unterbrochen.“'],
        tipp: 'Wie beginnt das Feedback? Und worum geht es im zweiten Satz: um das Gespräch oder um den ganzen Menschen?' },
      { nummer: 8, richtig: 'I',
        text: '„Mir hat gefallen, dass du offen nachgefragt hast. Nach der Nachricht hätte man eine Pause machen sollen. Beim nächsten Mal könntest du dort bis fünf zählen.“',
        erklaerung: ['**5 Ich-Form:** Wer ist „man“?', '**Besser:** „Nach der Nachricht habe ich eine Pause vermisst.“'],
        tipp: 'Wer spricht im zweiten Satz? Suchen Sie das kleine Wort.' },
      { nummer: 9, richtig: 'PKB',
        text: '„Das Gespräch war langweilig. Irgendetwas hat mich die ganze Zeit gestört. Kannst du es beim nächsten Mal anders machen?“',
        erklaerung: ['**1 Positiv beginnen:** Es gibt kein Lob am Anfang.', '**2 Konkret sein:** „Irgendetwas“ und „anders“ sagen nicht, was gemeint ist.', '**3 Nicht bewerten:** „Langweilig“ ist eine Note.', '**Besser:** „Mir hat gefallen, dass du dir Zeit genommen hast. Du hast sehr leise gesprochen. Kannst du beim nächsten Mal lauter sprechen?“'],
        tipp: 'Der letzte Satz ist eine Bitte. Prüfen Sie die Regeln 1 bis 3 einzeln.' },
      { nummer: 10, richtig: 'VI',
        text: '„Mir hat gefallen, dass du Frau Keller mit ihrem Namen angesprochen hast. Am Ende hätte man die Telefonnummer nennen sollen. Du bist einfach vergesslich. Kannst du sie beim nächsten Mal aufschreiben?“',
        erklaerung: ['**4 Verhalten, nicht Person:** „Du bist vergesslich“ trifft die Person.', '**5 Ich-Form:** „Hätte man …“ Wer ist „man“?', '**Besser:** „Am Ende habe ich die Telefonnummer nicht gehört.“'],
        tipp: 'Anfang und Ende sind gut. Lesen Sie die beiden Sätze in der Mitte genau.' },
      { nummer: 11, richtig: 'O',
        text: '„Mir hat dein Satz gefallen: ‚Ich bin noch da.‘ Beim Wort ‚Reanimation‘ hat Frau Keller gefragt: ‚Was heißt das?‘ Beim nächsten Mal könntest du dort ein einfaches Wort sagen.“',
        erklaerung: ['**Alles eingehalten:** Das Feedback nennt genau, was gesagt wurde, und endet mit einem Wunsch.'],
        tipp: 'Wird hier beschrieben, was passiert ist, oder gibt es eine Note?' },
      { nummer: 12, richtig: 'PBW',
        text: '„Dein Anfang war furchtbar. Ich habe nicht gehört, dass du fragst, ob Frau Keller gerade sprechen kann. Das musst du nächstes Mal zuerst fragen!“',
        erklaerung: ['**1 Positiv beginnen:** Das Feedback fängt mit Kritik an.', '**3 Nicht bewerten:** „Furchtbar“ ist eine Note.', '**6 Wunsch oder Bitte, kein Befehl:** „Das musst du …!“ ist ein Befehl.', '**Besser:** „Mir hat deine ruhige Stimme gefallen. … Kannst du das beim nächsten Mal zuerst fragen?“'],
        tipp: 'Der Satz in der Mitte ist in Ordnung. Im ersten Satz stecken zwei Fehler.' }
    ],
    merksatz: '**Feedback geben:** mit etwas **Positivem** beginnen, **konkret** sein, **beschreiben** statt bewerten, über das **Verhalten** sprechen, **Ich-Form**, am Ende ein **Wunsch** oder eine **Bitte**.',
    danach: 'Sehr gut! Sie kennen die Feedbackregeln.',
    // schaltet das Dialog-Spiel „Das leere Bett“ für 12 Stunden frei (w7dialog-inhalte.js, freischaltung)
    schaltetFrei: { ziel: 'w7dialog.html', text: '🔓 Das Spiel **„Das leere Bett“** ist jetzt offen.', knopf: 'Zum Spiel' }
  },

  /* ========================================================================
     BELOHNUNGSSPIEL „Notfall-Run!“ (spiel.html) – Endless Runner aus „Diabetes Run!“, neu gestaltet für Notfallsituationen
     ======================================================================== */

  spiel: {
    titel: 'KBS Notfall-Run!',
    // 'nacht' = Nachtdienst (dunkler Himmel, Mond, Sterne) · 'tag' = bei Tag
    tageszeit: 'nacht',
    logoAlt: 'Logo der Schule',
    // {titel} = Titel der Übung ohne „Übung:“
    gesperrt: 'Das Spiel ist eine Belohnung: Lösen Sie zuerst die Übung „{titel}“.',
    zurUebungKnopf: 'Zur Übung',
    unbekannt: 'Bitte scannen Sie den QR-Code auf Ihrem Arbeitsblatt.',
    zurueckZurUebung: '← Zurück zur Übung',

    los: 'Los geht’s!',
    nochmal: 'Nochmal',
    zurueckZumStart: 'Zum Startbildschirm',
    // {x} wird durch die Punktzahl ersetzt
    bestleistung: 'Ihre Bestleistung: {x}',
    punkte: 'Punkte: {x}',
    neueBestleistung: 'Neue Bestleistung!',
    gameOver: 'Game over',
    pausiert: 'Pause – tippen Sie hier, um weiterzuspielen.',

    steuerungHandy: 'Tippen Sie unten auf „⬆ Springen“ oder „⬇ Ducken“. In der Luft noch einmal springen = Doppelsprung.',
    steuerungTastatur: 'Tastatur: Leertaste oder Pfeil hoch = springen, Pfeil runter = ducken.',
    spielidee: 'Nachtdienst! Die Hohenloher Pflegekraft eilt zu einem Notfall – doch unterwegs liegt einiges im Weg. Notfallkoffer, Defi-Koffer, Leitkegel, Notfallwagen und Schlaglöcher überspringen. Bei Rauch ducken – Rauch steigt nach oben! Und für den Rettungswagen braucht es einen Doppelsprung. Ab 30 Sekunden geht’s erst richtig los!',
    knopfDucken: '⬇ Ducken',
    knopfSpringen: '⬆ Springen',

    // Statuszeile: Bestleistung auf der Lehrerseite (Beamer)
    statusHinweis: '📡 Ihre Bestleistung erscheint auf dem Beamer neben Ihrem Namen.',
    statusGesendet: '📡 Ihre Bestleistung steht auf dem Beamer neben Ihrem Namen.',
    statusWartet: '📡 Ihre Bestleistung wird übertragen, sobald das Internet wieder geht.',
    statusNichtAufListe: '📡 Ihr Name steht gerade nicht auf der Liste der Lehrkraft. Öffnen Sie die Übung noch einmal, dann klappt es.',

    // Nach jedem „Game over“ erscheint zufällig einer dieser Sätze (Wiederholung der sechs Regeln).
    schonGewusstUeberschrift: 'Schon gewusst?',
    schonGewusst: [
      'Im Schock nehmen Menschen nur wenig auf. Viele erinnern sich später nur an den ersten Satz.',
      'Fachwörter verunsichern zusätzlich: „Wiederbelebung“ statt „Reanimation“.',
      'Nach einer schweren Nachricht: Pause machen, zugewandt bleiben – „Ich bin da. Nehmen Sie sich Zeit.“',
      'Auf „Haben Sie das verstanden?“ sagen fast alle „Ja“. Besser: „Was haben Sie verstanden?“',
      'Ehrlich bleiben: „Das weiß ich nicht. Die Ärztin oder der Arzt kann Ihnen das sagen.“',
      'Im Stress vergisst man viel: Telefonnummer und Namen aufschreiben.'
    ]
  },
  kb2ab08: {
    ab: 'Belastung der Helfenden und Supervision',
    raum: 'kb2w4',
    titel: 'Übung: Welche Hilfe passt?',
    anweisung: 'Nach einem Notfall: Welches **Unterstützungsangebot** passt am besten?',
    knoepfe: [
      { kuerzel: 'SF', text: 'Selbstfürsorge' },
      { kuerzel: 'NB', text: 'Nachbesprechung im Team' },
      { kuerzel: 'KB', text: 'kollegiale Beratung' },
      { kuerzel: 'SV', text: 'Supervision' },
      { kuerzel: 'PH', text: 'professionelle Hilfe' }
    ],
    hilfe: {
      titel: 'Hilfe: Die Angebote',
      punkte: [
        '**Selbstfürsorge:** erste Tage – reden, Pausen, schlafen, bewegen',
        '**Nachbesprechung:** bald nach dem Notfall, mit Leitung oder Praxisanleitung, ohne Schuldzuweisung',
        '**Kollegiale Beratung:** Kolleginnen beraten sich gegenseitig nach festen Schritten, ohne Supervisorin',
        '**Supervision:** Supervisorin von außen, regelmäßig, vertraulich',
        '**Professionelle Hilfe:** Ärztin, Psychotherapie – bei Warnzeichen'
      ]
    },
    mindestens: 8,
    karten: [
      { nummer: 1, text: 'Am Abend nach dem Notfall telefoniert Aylin lange mit ihrer besten Freundin und geht früh schlafen.', richtig: 'SF',
        erklaerung: '**Selbstfürsorge:** mit vertrauten Menschen reden und sich ausruhen – das hilft in den ersten Tagen.', tipp: 'Wer hilft hier – Profis oder sie selbst?' },
      { nummer: 2, text: 'Am nächsten Morgen setzt sich die Wohnbereichsleitung mit allen Beteiligten zusammen: Was ist passiert? Wie geht es euch?', richtig: 'NB',
        erklaerung: '**Nachbesprechung im Team:** bald nach dem Notfall, alle Beteiligten, ohne Schuldzuweisung.', tipp: 'Wann findet das statt – und wer ist dabei?' },
      { nummer: 3, text: 'Einmal im Monat kommt Herr Bauer, ein Supervisor von außen, und bespricht mit dem Team belastende Situationen.', richtig: 'SV',
        erklaerung: '**Supervision:** regelmäßig, mit einer Person von außen.', tipp: 'Gehört Herr Bauer zum Team?' },
      { nummer: 4, text: 'Vier Kolleginnen treffen sich. Eine erzählt ihren Fall, die anderen geben nach festen Schritten Ideen – ohne Leitung von außen.', richtig: 'KB',
        erklaerung: '**Kollegiale Beratung (Intervision):** gegenseitig, nach festen Schritten, ohne Supervisor.', tipp: 'Wer leitet das Gespräch?' },
      { nummer: 5, text: 'Tom hat sechs Wochen nach dem Notfall noch jede Nacht Albträume und kann sich kaum konzentrieren.', richtig: 'PH',
        erklaerung: '**Professionelle Hilfe:** Warnzeichen – länger als vier Wochen. Ärztin oder Psychotherapie, ggf. über die Berufsgenossenschaft.', tipp: 'Wie lange dauert es schon?' },
      { nummer: 6, text: 'Nach dem Dienst geht Sara eine Stunde spazieren und kocht danach in Ruhe.', richtig: 'SF',
        erklaerung: '**Selbstfürsorge:** Bewegung und Alltag helfen dem Körper, Stress abzubauen.', tipp: 'Was tut sie für sich selbst?' },
      { nummer: 7, text: 'Ein Pfleger trinkt seit dem Notfall jeden Abend Alkohol, um nicht mehr daran zu denken.', richtig: 'PH',
        erklaerung: '**Professionelle Hilfe:** Alkohol zum Vergessen ist ein Warnzeichen.', tipp: 'Ist das noch normal?' },
      { nummer: 8, text: 'Das Team trifft sich alle zwei Monate mit Frau Dr. Weiß von außen, um über die Zusammenarbeit und schwierige Einsätze zu sprechen.', richtig: 'SV',
        erklaerung: '**Supervision:** regelmäßig, begleitet von außen, vertraulich.', tipp: 'Kommt die Leitung des Gesprächs von außen?' },
      { nummer: 9, text: 'Direkt nach dem Einsatz sprechen die Praxisanleiterin und die beiden Auszubildenden in Ruhe darüber, was gut lief.', richtig: 'NB',
        erklaerung: '**Nachbesprechung:** zeitnah, Ablauf klären, Gefühle aussprechen.', tipp: 'Direkt danach – mit wem?' },
      { nummer: 10, text: 'Drei Auszubildende beraten sich gegenseitig nach festen Schritten zu Christins Fall.', richtig: 'KB',
        erklaerung: '**Kollegiale Beratung:** Gleichrangige beraten sich nach einer festen Struktur.', tipp: 'Sind alle gleichrangig?' }
    ],
    merksatz: 'Nach einem Notfall sind Schlafprobleme, Bilder im Kopf und Schuldgefühle **normal** (akute Belastungsreaktion, meist weniger nach **vier Wochen**). Hilfe: **Selbstfürsorge**, **Nachbesprechung im Team**, **kollegiale Beratung**, **Supervision** (von außen, regelmäßig, vertraulich). **Warnzeichen** (länger als vier Wochen, schlimmer, Alkohol, Rückzug): **professionelle Hilfe**.',
    danach: 'Prüfen Sie jetzt noch einmal Aufgabe 2 auf dem Arbeitsblatt!'
  },
  kb2ab09: {
    ab: 'Wiederholung im Examensstil',
    raum: 'kb2w4',
    titel: 'Übung: Richtig oder falsch?',
    anweisung: 'Zehn Aussagen zur **Kommunikation im Notfall**. Stimmt die Aussage?',
    knoepfe: [
      { kuerzel: 'R', text: 'richtig' },
      { kuerzel: 'F', text: 'falsch' }
    ],
    mindestens: 8,
    karten: [
      { nummer: 1, text: 'Zur psychosozialen Unterstützung gehört, sich der betroffenen Person vorzustellen.', richtig: 'R',
        erklaerung: '**Richtig:** sich vorstellen, nicht allein lassen, Zuspruch, abschirmen, Körperkontakt wenn gewünscht, zuhören, Hilfe anbieten.', tipp: 'Was tun Sie als Erstes, wenn Sie zu einem Menschen im Notfall kommen?' },
      { nummer: 2, text: '„Das wird schon wieder“ beruhigt am besten – auch wenn man es nicht weiß.', richtig: 'F',
        erklaerung: '**Falsch:** Herunterspielen ist ein Gesprächshemmer und unehrlich.', tipp: 'Ist das ehrlich?' },
      { nummer: 3, text: 'Die Nachbarin darf erfahren, wie es dem Patienten geht, wenn sie freundlich fragt.', richtig: 'F',
        erklaerung: '**Falsch:** Schweigepflicht – Auskunft nur an Berechtigte, mit Einwilligung.', tipp: 'Gehört die Nachbarin zu den Berechtigten?' },
      { nummer: 4, text: 'Im SPIKES-Schema steht „P“ für Perception: Man fragt, was die Person schon weiß.', richtig: 'R',
        erklaerung: '**Richtig:** erst erfragen, dann informieren.', tipp: 'Was bedeutet Perception?' },
      { nummer: 5, text: 'Bei schlechten Nachrichten sagt man alles auf einmal, damit es schnell vorbei ist.', richtig: 'F',
        erklaerung: '**Falsch:** in kleinen Schritten informieren, Pausen machen (Knowledge).', tipp: 'Wie viel Information verträgt ein Mensch im Schock?' },
      { nummer: 6, text: 'Ich-Botschaften und Paraphrasieren sind Gesprächsförderer.', richtig: 'R',
        erklaerung: '**Richtig:** z. B. „Ich sehe, dass Sie Angst haben.“ – „Sie machen sich große Sorgen.“', tipp: 'Fördern oder hemmen sie das Gespräch?' },
      { nummer: 7, text: 'Wer nach einem Notfall schlecht schläft, ist krank und braucht sofort eine Therapie.', richtig: 'F',
        erklaerung: '**Falsch:** In den ersten Wochen ist das eine normale akute Belastungsreaktion.', tipp: 'Wie lange ist das normal?' },
      { nummer: 8, text: 'Supervision wird von einer Person von außen geleitet.', richtig: 'R',
        erklaerung: '**Richtig:** externe Supervisorin, regelmäßig, vertraulich.', tipp: 'Wer leitet die Supervision?' },
      { nummer: 9, text: 'Bei der kollegialen Beratung braucht man immer einen Supervisor.', richtig: 'F',
        erklaerung: '**Falsch:** Kollegiale Beratung (Intervision) läuft ohne Supervisor – nach festen Schritten.', tipp: 'Wer berät wen?' },
      { nummer: 10, text: 'Medizinische Fragen der Angehörigen gibt die Pflegekraft an die Ärztin weiter.', richtig: 'R',
        erklaerung: '**Richtig:** Diagnosen und Prognosen erklärt die Ärztin.', tipp: 'Wer darf Diagnosen erklären?' }
    ],
    merksatz: '**Psychosoziale Unterstützung:** vorstellen, nicht allein lassen, Zuspruch, abschirmen, zuhören, Hilfe anbieten. **Gesprächshemmer** vermeiden (Herunterspielen, Bewerten). **Schweigepflicht** auch gegenüber Nachbarn und Mitbewohnern. **SPIKES:** Setting – Perception – Invitation – Knowledge – Emotions – Strategy/Summary. **Nach dem Notfall:** Nachbesprechung, kollegiale Beratung, Supervision.',
    danach: 'Prüfen Sie jetzt noch einmal Ihre Antworten auf dem Arbeitsblatt!'
  },

  /* ========================================================================
     Woche 5 (SW 10) – Notfalleinwilligung (raum 'kb2w5', nur 3BFP2/2 im Einsatz)
     AB „Darf ich das überhaupt? – Die wirksame Einwilligung“ → Spiel „Der Tresor mit drei Schlössern“ (für alle, nur tippen)
     AB „Notfall: Wenn niemand gefragt werden kann“ → Spiel „Was wäre, wenn …?“ (Weichenspiel, für die Schnellen)
     darstellung: 'tresor' / 'weiche' = Spiel-Darstellung in app.js; serie: true = „🔥 3 in Folge“ oben im Fortschritt
     ======================================================================== */

  w5tresor: {
    ab: 'Darf ich das überhaupt? – Die wirksame Einwilligung',
    raum: 'kb2w5',
    titel: 'Spiel: Der Tresor mit drei Schlössern',
    anweisung: 'Jede Entscheidung ist ein Tresor mit drei Schlössern: **einwilligungsfähig**, **aufgeklärt**, **freiwillig**. Nur wenn alle drei erfüllt sind, geht die Tür auf: Dann ist die Entscheidung **wirksam** – auch ein „Nein“. Wählen Sie, welche Schlösser **fehlen**. Fehlt keins, wählen Sie **„Tür auf“**. Tippen Sie dann auf **Tresor prüfen**.',
    darstellung: 'tresor',
    zufaellig: true,
    mehrfach: true,
    serie: true,
    serieText: '🔥 {x} Tresore in Folge',
    knoepfe: [
      { kuerzel: 'F', text: 'Einwilligungsfähigkeit fehlt' },
      { kuerzel: 'A', text: 'Aufklärung fehlt' },
      { kuerzel: 'W', text: 'Freiwilligkeit fehlt' }
    ],
    keine: { kuerzel: 'O', text: 'Alles erfüllt – Tür auf: Die Entscheidung ist wirksam' },
    pruefen: 'Tresor prüfen',
    zwischenstand: { da: '{x} richtig erkannt', fehlt: '{x} fehlt noch', zuviel: '{x} zu viel' },
    tresor: {
      offen: '🔓 **Tresor offen!** Die Entscheidung ist wirksam.',
      zu: '🔒 **Richtig erkannt!** Der Tresor bleibt zu – die Entscheidung ist nicht wirksam.',
      alarm: '🚨 **Alarm!**'
    },
    beamerFrage: 'Welches Schloss fehlt? Woran erkennen Sie das im Text?',
    hilfe: {
      titel: 'Hilfe: die drei Schlösser',
      punkte: [
        '**einwilligungsfähig:** Die Person versteht, worum es geht und was die Folgen sind. Sie kann selbst entscheiden.',
        '**aufgeklärt:** Vorher wurde verständlich erklärt: Was wird gemacht? Warum? Welche Risiken und welche anderen Möglichkeiten gibt es?',
        '**freiwillig:** ohne Druck, ohne Drohung, ohne Täuschung. Die Person kann jederzeit „Nein“ sagen – auch wenn sie vorher „Ja“ gesagt hat.'
      ]
    },
    mindestens: 5,
    karten: [
      { nummer: 1, text: 'Herr Krämer, 84 Jahre, hat eine fortgeschrittene Demenz. Die Pflegekraft erklärt ihm ruhig, warum Blut abgenommen werden soll. Er nickt, schaut dabei aber aus dem Fenster und fragt nach seiner Mutter.', richtig: 'F',
        erklaerung: ['**Einwilligungsfähigkeit fehlt:** Herr Krämer versteht nicht, worum es geht. Das Nicken ist keine wirksame Einwilligung.',
          '**Was jetzt?** Die rechtliche Betreuerin oder den Bevollmächtigten fragen. Eine Maßnahme, die nicht eilt, wartet so lange.'],
        tipp: 'Versteht Herr Krämer, worum es geht? Achten Sie darauf, wonach er fragt.' },
      { nummer: 2, text: 'Frau Lenz soll morgen operiert werden. Die Pflegekraft legt ihr den Aufklärungsbogen hin: „Unterschreiben Sie schon mal. Die Ärztin erklärt Ihnen das morgen früh.“ Frau Lenz unterschreibt.', richtig: 'A',
        erklaerung: ['**Aufklärung fehlt:** Die Aufklärung muss **vorher** kommen. Eine Unterschrift ohne Aufklärung ist keine wirksame Einwilligung.',
          '**Was jetzt?** Erst das Aufklärungsgespräch mit der Ärztin, dann die Unterschrift.'],
        tipp: 'Wann muss Frau Lenz erfahren, was bei der Operation passiert – vor oder nach der Unterschrift?' },
      { nummer: 3, text: 'Herr Ott weiß, wofür das Abführmittel ist. Er möchte es heute nicht nehmen. Eine Kollegin sagt: „Wenn Sie es nicht nehmen, rufen wir Ihre Tochter heute nicht an.“ Herr Ott nimmt es.', richtig: 'W',
        erklaerung: ['**Freiwilligkeit fehlt:** Herr Ott stimmt nur unter Druck zu (Drohung).',
          '**Was jetzt?** Seine Ablehnung respektieren, nach den Gründen fragen, die Ärztin oder den Arzt informieren, dokumentieren. Das Verhalten der Kollegin ansprechen.'],
        tipp: 'Warum nimmt Herr Ott das Mittel am Ende doch?' },
      { nummer: 4, text: 'Frau Haas hat nach der Aufklärung einem Blasenkatheter zugestimmt. Als Sie das Set öffnen, sagt sie: „Nein, ich will das jetzt doch nicht.“', richtig: 'O',
        erklaerung: ['**Tür auf – ihr Nein ist wirksam:** Frau Haas ist einwilligungsfähig, aufgeklärt und entscheidet frei. Eine Einwilligung kann man **jederzeit** zurücknehmen (widerrufen) – ohne Grund und ohne Unterschrift.',
          '**Was jetzt?** Sofort stoppen, nach den Gründen fragen, die Ärztin oder den Arzt informieren, dokumentieren.'],
        tipp: 'Darf man ein „Ja“ zurücknehmen? Prüfen Sie jedes Schloss einzeln.' },
      { nummer: 5, text: 'Herr Demir, 70 Jahre, ist voll orientiert. Am Tag nach seiner Bauch-OP erklärt ihm die Pflegekraft genau, warum Aufstehen vor einer Thrombose schützt. Er sagt: „Ich stehe heute nicht auf. Das ist meine Entscheidung.“', richtig: 'O',
        erklaerung: ['**Tür auf – seine Ablehnung ist wirksam:** Alle drei Schlösser sind erfüllt. Selbstbestimmung gilt auch, wenn Pflegende die Entscheidung unvernünftig finden.',
          '**Was jetzt?** Die Entscheidung respektieren, andere Möglichkeiten anbieten (z. B. Bewegungsübungen im Bett), die Ärztin oder den Arzt informieren, dokumentieren.'],
        tipp: 'Fehlt hier wirklich ein Schloss – oder gefällt Ihnen nur die Entscheidung nicht?' },
      { nummer: 6, text: 'Frau Petrova versteht nur wenig Deutsch. Die Ärztin erklärt die Magenspiegelung schnell auf Deutsch, ohne Dolmetscherin. Frau Petrova nickt und unterschreibt.', richtig: 'A',
        erklaerung: ['**Aufklärung fehlt:** Die Aufklärung muss **verständlich** sein. Frau Petrova konnte die Erklärung nicht verstehen.',
          '**Was jetzt?** Noch einmal aufklären lassen – mit einer Dolmetscherin oder einem Dolmetscher, in einfacher Sprache.'],
        tipp: 'Konnte Frau Petrova verstehen, was die Ärztin erklärt hat?' },
      { nummer: 7, text: 'Frau Weber ist nach der Narkose noch sehr schläfrig und verwirrt. Die Pflegekraft sagt schnell: „Wir legen jetzt einen Katheter, okay?“ Frau Weber murmelt: „Mhm.“', richtig: 'FA',
        erklaerung: ['**Zwei Schlösser fehlen:** Frau Weber ist im Moment nicht einwilligungsfähig (schläfrig, verwirrt). Und sie wurde nicht aufgeklärt – „okay?“ ist keine Erklärung.',
          '**Was jetzt?** Wenn es nicht eilt: warten, bis sie wach und klar ist. Dann aufklären und fragen.'],
        tipp: 'Hier stimmt mehr als ein Schloss nicht. Wie wach ist Frau Weber? Und was wurde ihr erklärt?' },
      { nummer: 8, text: 'Herr Yilmaz, 58 Jahre, soll ab heute Insulin spritzen. Die Pflegefachkraft erklärt in Ruhe, warum, wie es geht und was passieren kann. Er stellt Fragen und sagt dann: „Gut, das machen wir.“', richtig: 'O',
        erklaerung: ['**Tür auf – wirksame Einwilligung:** einwilligungsfähig, verständlich aufgeklärt, freiwillig. So soll es sein.',
          '**Gut zu wissen:** Auch Herr Yilmaz kann sein „Ja“ jederzeit zurücknehmen.'],
        tipp: 'Prüfen Sie jedes Schloss einzeln. Fehlt wirklich etwas?' }
    ],
    merksatz: 'Eine Einwilligung ist nur **wirksam**, wenn die Person **einwilligungsfähig** ist, vorher **verständlich aufgeklärt** wurde und **freiwillig** zustimmt. Sie kann **jederzeit widerrufen** werden. Auch eine wirksame **Ablehnung** wird respektiert, an die Ärztin oder den Arzt weitergegeben und dokumentiert.',
    danach: 'Ergänzen Sie jetzt den **Merksatz** auf Ihrem Arbeitsblatt (Aufgabe 2).'
  },

  w5weiche: {
    ab: 'Notfall: Wenn niemand gefragt werden kann',
    raum: 'kb2w5',
    titel: 'Spiel: Was wäre, wenn …?',
    anweisung: 'Der Zug fährt durch die drei Weichen des Prüfschemas. Nur wenn alle drei grün sind, kommt er ans Ziel: Dann darf das Team **ohne Einwilligung** handeln (mutmaßliche Einwilligung). Lesen Sie jede Situation: **An welcher Weiche hält der Zug?**',
    darstellung: 'weiche',
    zufaellig: true,
    serie: true,
    serieText: '🔥 {x} Fahrten in Folge',
    knoepfe: [
      { kuerzel: 'UNAUF', text: 'Weiche 1: Es eilt nicht.' },
      { kuerzel: 'EINHOL', text: 'Weiche 2: Man kann rechtzeitig fragen.' },
      { kuerzel: 'WILLE', text: 'Weiche 3: Ein Wille dagegen ist bekannt.' },
      { kuerzel: 'JA', text: '🏁 Ziel: Handeln ist erlaubt.' }
    ],
    weiche: {
      weichen: [
        { kuerzel: 'UNAUF', text: 'unaufschiebbar?' },
        { kuerzel: 'EINHOL', text: 'nicht rechtzeitig einholbar?' },
        { kuerzel: 'WILLE', text: 'mutmaßlicher Wille?' }
      ],
      ziel: { kuerzel: 'JA', text: 'zulässig' },
      texte: {
        halt: '🛑 **Richtig!** Der Zug hält an Weiche {x}.',
        ziel: '🏁 **Freie Fahrt!** Alle drei Weichen sind grün.'
      }
    },
    hilfe: {
      titel: 'Hilfe: das Prüfschema',
      punkte: [
        '**Weiche 1 – unaufschiebbar:** Ohne sofortiges Handeln drohen Tod oder schwere Schäden.',
        '**Weiche 2 – nicht rechtzeitig einholbar:** Die Person kann nicht einwilligen, und eine berechtigte Vertretung (Betreuerin, Bevollmächtigter) ist nicht rechtzeitig erreichbar.',
        '**Weiche 3 – mutmaßlicher Wille:** Die Maßnahme passt zu dem, was die Person vermutlich wollen würde. Es ist **kein Wille dagegen bekannt** (z. B. keine passende Patientenverfügung).',
        'Der Zug hält an der **ersten** Weiche, die nicht grün ist.'
      ]
    },
    mindestens: 7,
    herzen: 3,   // 9 Karten mit je 4 Knöpfen: 2 Fehler sind frei (= Grenze „mindestens: 7“), der 3. startet die Übung neu (nach 15 s Pause)
    karten: [
      { nummer: 1, text: 'Was wäre, wenn … alles so war wie im Leitfall? Frau Maler hat beim Mittagessen einen Herz-Kreislauf-Stillstand. Die Angehörigen sind nicht da. Das Team weiß nichts von einer Patientenverfügung.', richtig: 'JA',
        erklaerung: 'Alle drei Weichen sind grün: Ohne Reanimation stirbt Frau Maler in wenigen Minuten (1). Sie ist bewusstlos, die Angehörigen sind nicht rechtzeitig erreichbar (2). Dem Team ist kein Wille dagegen bekannt (3). Die Reanimation war **zulässig**.',
        tipp: 'Prüfen Sie Weiche für Weiche. Was wusste das Team in diesem Moment?' },
      { nummer: 2, text: 'Was wäre, wenn … die Patientenverfügung von Frau Maler in den Überleitungsunterlagen gelegen hätte? Das Team hat sie gelesen. Darin steht: „Keine Wiederbelebung bei Herz-Kreislauf-Stillstand.“ Beim Mittagessen hat sie einen Herz-Kreislauf-Stillstand.', richtig: 'WILLE',
        erklaerung: 'Weiche 1 und 2 sind grün, aber **Weiche 3 ist rot**: Ein Wille dagegen ist bekannt. Dann darf die Reanimation **nicht** mit der mutmaßlichen Einwilligung begründet werden. Ob die Verfügung genau für diese Situation gilt, klärt die Ärztin oder der Arzt (Thema in KB IV).',
        tipp: 'Was weiß das Team jetzt über den Willen von Frau Maler?' },
      { nummer: 3, text: 'Was wäre, wenn … die Tochter von Frau Maler vorher am Telefon gesagt hätte: „Es gibt irgendwo eine Patientenverfügung“ – aber niemand weiß, wo sie ist und was darin steht? Frau Maler hat gerade einen Herz-Kreislauf-Stillstand.', richtig: 'JA',
        erklaerung: '**Freie Fahrt:** Der Inhalt ist nicht bekannt – also ist **kein Wille dagegen bekannt**. Im Zweifel wird das Leben gerettet. Danach klären die Ärztin oder der Arzt und die Angehörigen die Patientenverfügung.',
        tipp: 'Wissen die Pflegenden, was in der Verfügung steht?' },
      { nummer: 4, text: 'Was wäre, wenn … Frau Maler wach und klar gewesen wäre? Sie hat starke Atemnot. Der Notarzt möchte sie ins Krankenhaus bringen. Frau Maler sagt: „Nein, ich will nicht ins Krankenhaus.“', richtig: 'EINHOL',
        erklaerung: '**Weiche 2 ist rot:** Frau Maler kann selbst entscheiden. Dann gilt **ihr** Wille. Eine mutmaßliche Einwilligung gibt es nur, wenn die Person nicht gefragt werden kann. Der Notarzt klärt sie über die Gefahr auf, ihre Entscheidung wird dokumentiert.',
        tipp: 'Kann man Frau Maler selbst fragen?' },
      { nummer: 5, text: 'Herr Kaya ist nach einem Sturz bewusstlos, atmet aber. Er muss sofort ins Krankenhaus. Sein Sohn ist sein Bevollmächtigter und sitzt gerade neben ihm am Bett.', richtig: 'EINHOL',
        erklaerung: '**Weiche 2 ist rot:** Der bevollmächtigte Sohn ist da und kann sofort gefragt werden. Dann entscheidet er für seinen Vater.',
        tipp: 'Wer darf für Herrn Kaya entscheiden – und ist diese Person da?' },
      { nummer: 6, text: 'Frau Becker verschluckt sich beim Essen. Sie kann nicht mehr sprechen und nicht mehr husten, ihre Lippen werden blau. In ihrer Akte steht nichts über ihre Wünsche. Sie beginnen sofort mit Schlägen auf den Rücken.', richtig: 'JA',
        erklaerung: '**Freie Fahrt:** Es droht Ersticken (1). Frau Becker kann nicht antworten, für eine Vertretung ist keine Zeit (2). Ein Wille dagegen ist nicht bekannt (3). Sie dürfen und müssen sofort helfen.',
        tipp: 'Wie viel Zeit bleibt? Und kann Frau Becker antworten?' },
      { nummer: 7, text: 'Herr Wagner schläft nach seiner Narkose noch. Eine Pflegekraft möchte ihm jetzt die Fingernägel schneiden, weil sie zu lang sind.', richtig: 'UNAUF',
        erklaerung: '**Weiche 1 ist rot:** Das eilt nicht. Man wartet, bis Herr Wagner wach ist, und fragt ihn.',
        tipp: 'Passiert etwas Schlimmes, wenn man bis später wartet?' },
      { nummer: 8, text: 'Frau Berg hat einen Herz-Kreislauf-Stillstand. In ihrem Zimmer liegt ihr Notfallbogen. Darin steht, unterschrieben von ihr und ihrem Hausarzt: „Keine Wiederbelebung.“ Das Team kennt den Bogen.', richtig: 'WILLE',
        erklaerung: '**Weiche 3 ist rot:** Der Wille von Frau Berg ist bekannt und spricht gegen die Wiederbelebung. Die mutmaßliche Einwilligung trägt hier nicht. Der Notarzt wird informiert.',
        tipp: 'Was wissen die Pflegenden über den Willen von Frau Berg?' },
      { nummer: 9, text: 'Frau Kraus hat eine Demenz und versteht nicht, worum es geht. Die Zahnärztin möchte ihr bei ihrem Besuch im Heim einen lockeren Zahn ziehen. Die Betreuerin von Frau Kraus ist heute nicht erreichbar, morgen aber schon.', richtig: 'UNAUF',
        erklaerung: '**Weiche 1 ist rot:** Der Zahn kann bis morgen warten. Dann fragt man die Betreuerin.',
        tipp: 'Muss der Zahn heute gezogen werden?' }
    ],
    merksatz: 'Ohne Einwilligung darf nur gehandelt werden, wenn **alle drei** Weichen grün sind: **(1) unaufschiebbar** – **(2) die Einwilligung ist nicht rechtzeitig einholbar** (die Person kann nicht entscheiden, keine Vertretung erreichbar) – **(3) die Maßnahme entspricht dem mutmaßlichen Willen**, und kein Wille dagegen ist bekannt. Entscheidend ist, was das Team **in der Situation wissen konnte**. Alles wird dokumentiert.',
    danach: 'Super! Prüfen Sie jetzt noch einmal Ihre Antworten auf dem Arbeitsblatt.'
  }
};
