/* ==========================================================================
   INHALTE – „Das SAFER-Gespräch“ (Dialog-Spiel zum AB „Krisenintervention nach dem SAFER-Modell“, Teil 2)
   Seite: safer.html · Lehrerseiten: lehrer-3bfp2-1-ab4.html, lehrer-3bfp2-2-ab4.html (raum 'ab4')
   ==========================================================================

   Alle Texte des Spiels stehen hier. Ändern wie in inhalte.js: nur zwischen den Hochkommas ' … ',
   deutsche Anführungszeichen „ … “ sind erlaubt, **fett** und *kursiv* funktionieren.

   Aufbau
     knoten   – die Szenen. Jede Szene hat eine Nummer (nr), den SAFER-Schritt (stufe, nur für den Rückblick),
                ein Bild (bild: aufgewuehlt | traurig | verschlossen | ruhiger) und einen Text.
                zusatz  – Text, der nur unter einer Bedingung davor steht ({ wenn: 'merker', text: '…' })
                vorher  – Szene, die vorher eingeschoben wird, wenn die Bedingung stimmt (nur einmal je Durchgang)
     antworten – je Szene 3–4 Antworten (die Reihenfolge wird gemischt). Kürzel A, B, C, D.
                wert    +1 = hilfreich nach SAFER (ein Herz dazu, höchstens 3)
                         0 = vertretbar, führt aber auf einen anderen Weg
                        -1 = grober Fehler (ein Herz weg; ohne Herz bricht Herr Brandt das Gespräch ab)
                rm      – was man danach in der Szene beobachtet (kein „richtig/falsch“)
                warum   – Erklärung für den Rückblick am Ende
                folge   – Nummer der nächsten Szene oder 'ende:stabil' | 'ende:weiter' | 'ende:offen';
                          auch mit Bedingung: [{ wenn: 'merker', nach: … }, { nach: … }] (die erste passende gilt)
                merke   – Merker, die gesetzt werden (z. B. 'vorgestellt')
                erreicht – SAFER-Schritte, die damit geschafft sind (Treppe oben füllt sich)
                bild    – (optional) Bild für die Reaktion
     Bedingungen: 'merker' oder '!merker', mehrere mit & verbunden, z. B. '!ruhigerRaum'.
   ========================================================================== */

INHALTE.safer = {
  art: 'dialog',
  raum: 'ab4',
  ab: 'Krisenintervention nach dem SAFER-Modell',
  titel: 'Das SAFER-Gespräch',
  person: 'Herr Brandt',
  bilder: 'bilder/safer/',
  gesamt: 5,            // fünf Stufen S A F E R (für die Beamer-Ansicht)
  mindestens: 0,
  herzenStart: 1,       // so viele Herzen am Anfang
  herzenMax: 3,         // mehr Herzen gibt es nicht
  start: 1,             // erste Szene

  einleitung: {
    titel: 'Sonntagnachmittag im Pflegeheim',
    bild: 'aufgewuehlt',
    text: 'Herr Brandt (71) besucht jeden Sonntag seine Frau im Pflegeheim. Sie hat nach einem Schlaganfall eine **Schluckstörung**. Heute hat er ihr ein Stück Streuselkuchen mitgebracht. Frau Brandt hat sich verschluckt und keine Luft mehr bekommen. Das Team hat ihr geholfen, der Notarzt hat sie ins Krankenhaus gebracht. Sie atmet wieder und wird dort überwacht.\n\nEine halbe Stunde später sehen Sie Herrn Brandt im Flur. Sie sind Pflegefachperson in diesem Wohnbereich und haben jetzt Zeit für ihn.'
  },
  anweisung: 'Wenden Sie die fünf Schritte des SAFER-Modells auf ein Gespräch an. Sie entscheiden, was Sie sagen und tun – und sehen, wie Herr Brandt reagiert.',
  regeln: [
    'Tippen Sie an, was Sie sagen oder tun. Es gibt **mehrere Wege** durch das Gespräch und **mehrere Enden**.',
    'Beobachten Sie Herrn Brandt genau: Sein Verhalten zeigt Ihnen, ob Ihre Antwort hilft.',
    '❤️ = Vertrauen. Sie starten mit **1 Herz**. Hilfreiche Antworten bringen ein Herz (höchstens 3). Ein grober Fehler kostet ein Herz.',
    'Ohne Herz bricht Herr Brandt das Gespräch ab. Dann beginnen Sie von vorn – nach 15 Sekunden Pause.',
    'Am Ende sehen Sie im **Rückblick**, was geholfen hat und warum.'
  ],
  stufen: {
    S: 'Stabilisierung',
    A: 'Anerkennen der Krise',
    F: 'Fördern des Verstehens',
    E: 'Ermutigung zur Bewältigung',
    R: 'Rückkehr zur Selbstständigkeit oder Weitervermittlung'
  },

  knoten: [
    /* ---------------- S – Stabilisierung ---------------- */
    {
      nr: 1, stufe: 'S', bild: 'aufgewuehlt',
      text: 'Herr Brandt sitzt im Flur auf einem Stuhl neben dem Aufzug. Er hat die Jacke halb an, seine Hände zittern. Zwei Bewohnerinnen bleiben stehen und schauen neugierig. Er murmelt: **„Ich hab ihr den Kuchen gegeben. Ich.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 3, merke: ['vorgestellt', 'ruhigerRaum'], erreicht: ['S'], bild: 'ruhiger',
          text: 'Sie gehen neben ihm in die Hocke: „Herr Brandt, ich bin Pflegefachperson hier im Wohnbereich. Ich habe jetzt Zeit für Sie. Kommen Sie, wir gehen in den ruhigen Raum nebenan.“',
          rm: 'Herr Brandt sieht Sie kurz an. Dann nickt er und steht langsam auf. Im kleinen Raum lässt er sich auf das Sofa sinken.',
          warum: 'Sie stellen sich vor, sagen, dass Sie Zeit haben, und bringen ihn weg von den Zuschauern an einen ruhigen Ort.' },
        { k: 'B', wert: -1, folge: 3,
          text: '„Herr Brandt, Ihre Frau ist im Krankenhaus in den besten Händen. Fahren Sie ruhig nach Hause und ruhen Sie sich aus.“',
          rm: 'Herr Brandt schüttelt heftig den Kopf. **„Nach Hause? Ich soll jetzt einfach nach Hause?“** Seine Stimme wird laut. Er dreht sich von Ihnen weg.',
          warum: 'Sie vertrösten ihn und schicken ihn weg. Er bleibt mit seinem Schock allein – das Gegenteil von Stabilisierung.' },
        { k: 'C', wert: 0, folge: 2,
          text: '„Was ist denn genau passiert, Herr Brandt? Erzählen Sie mal von Anfang an.“',
          rm: 'Herr Brandt beginnt hastig zu erzählen. Seine Worte überschlagen sich. Die beiden Bewohnerinnen kommen näher und hören zu. Er bricht mitten im Satz ab und starrt sie an.',
          warum: 'Erzählen lassen ist wichtig (A) – aber erst, wenn die Lage ruhig ist. Im Flur vor Zuschauern fehlt die Stabilisierung.' }
      ]
    },
    {
      nr: 2, stufe: 'S', bild: 'aufgewuehlt',
      text: 'Eine Bewohnerin fragt laut: **„Ist die Frau Brandt jetzt tot?“** Herr Brandt zuckt zusammen und presst die Hände vor das Gesicht.',
      antworten: [
        { k: 'A', wert: 1, folge: 3, merke: ['ruhigerRaum'], erreicht: ['S'], bild: 'ruhiger',
          text: 'Sie stellen sich zwischen Herrn Brandt und die Bewohnerinnen. Zu ihm sagen Sie: „Kommen Sie, wir gehen in einen ruhigen Raum. Ich bleibe bei Ihnen.“',
          rm: 'Herr Brandt lässt sich von Ihnen am Arm führen. Im kleinen Raum atmet er tief durch.',
          warum: 'Sie schirmen ihn vor den Zuschauern ab und bringen ihn an einen ruhigen Ort – so verringern Sie die Reize.' },
        { k: 'B', wert: -1, folge: 3,
          text: '„Nein, nein, Frau Brandt lebt. Sie hat sich nur verschluckt, das passiert hier öfter.“',
          rm: 'Herr Brandt nimmt die Hände vom Gesicht. **„Nur verschluckt? Sie war ganz blau im Gesicht!“** Er steht auf und geht Richtung Aufzug.',
          warum: 'Sie verharmlosen das Erlebnis („nur“, „passiert öfter“) – und sprechen vor anderen über seine Frau. Er fühlt sich nicht ernst genommen.' },
        { k: 'C', wert: 0, folge: 3,
          text: 'Sie sagen zu den Bewohnerinnen: „Bitte gehen Sie weiter. Hier gibt es nichts zu sehen.“',
          rm: 'Die Bewohnerinnen gehen beleidigt weiter. Herr Brandt sitzt noch immer im Flur, die Jacke halb an. Er nimmt langsam die Hände vom Gesicht.',
          warum: 'Die Zuschauer sind weg – aber Herr Brandt sitzt weiter im unruhigen Flur. Ein ruhiger Raum schirmt besser ab.' }
      ]
    },
    {
      nr: 3, stufe: 'S', bild: 'aufgewuehlt',
      zusatz: [{ wenn: '!ruhigerRaum', text: 'Sie setzen sich im Flur neben Herrn Brandt. ' }],
      text: 'Herr Brandt atmet schnell und knetet seine Mütze. Sein Mund ist trocken, er räuspert sich immer wieder. **„Ich muss doch zu ihr. Ich muss doch ins Krankenhaus.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 4, merke: ['anrufen'], erreicht: ['S'], bild: 'ruhiger',
          text: 'Sie reichen ihm ein Glas Wasser: „Trinken Sie erst einmal einen Schluck. Danach rufen wir gemeinsam im Krankenhaus an.“',
          rm: 'Herr Brandt trinkt das Glas in kleinen Schlucken leer. Sein Atem wird langsamer. Er legt die Mütze neben sich.',
          warum: 'Grundbedürfnisse (etwas trinken, sitzen) und ein klarer nächster Schritt geben Sicherheit. Der Druck, sofort loszufahren, wird kleiner.' },
        { k: 'B', wert: -1, folge: 4,
          text: '„Jetzt beruhigen Sie sich erst mal, Herr Brandt. Aufregen bringt jetzt gar nichts.“',
          rm: 'Herr Brandt sieht Sie scharf an. **„Beruhigen? Sie haben leicht reden.“** Er knetet die Mütze noch fester.',
          warum: '„Beruhigen Sie sich“ ist ein Befehl und wertet seine Gefühle ab. Stabilisieren heißt: Ruhe schaffen, nicht Ruhe befehlen.' },
        { k: 'C', wert: 0, folge: 4,
          text: '„Ins Krankenhaus können Sie heute sowieso nicht mehr. Die Besuchszeit ist vorbei.“',
          rm: 'Herr Brandt sackt in sich zusammen. **„Dann sitze ich hier und weiß nichts.“**',
          warum: 'Die Information stimmt vielleicht – aber sie nimmt ihm Hoffnung, ohne etwas anzubieten. Besser: Grundbedürfnisse und ein nächster Schritt.' }
      ]
    },

    /* ---------------- A – Anerkennen der Krise ---------------- */
    {
      nr: 4, stufe: 'A', bild: 'traurig',
      text: 'Herr Brandt schaut auf seine Hände. **„Sie hat so gestrahlt, als ich den Kuchen ausgepackt habe. Und dann …“** Er stockt.',
      antworten: [
        { k: 'A', wert: 1, folge: 6,
          text: 'Sie nicken und warten. Nach einer Weile fragen Sie leise: „Und dann …?“',
          rm: 'Herr Brandt erzählt: wie seine Frau gehustet hat, wie ihr Gesicht blau wurde, wie er um Hilfe gerufen hat. Sie hören zu, ohne ihn zu unterbrechen. Als er fertig ist, laufen ihm Tränen über das Gesicht.',
          warum: 'Sie lassen ihn erzählen und halten die Pause aus. So kann er das Erlebnis in Worte fassen.' },
        { k: 'B', wert: -1, folge: 5,
          text: '„Was für ein Kuchen war das genau? Und wie viel hat sie davon gegessen?“',
          rm: 'Herr Brandt blinzelt verwirrt. **„Streusel … ein Stück … ist das jetzt wichtig?“** Er verschränkt die Arme.',
          warum: 'Sie fragen nach Einzelheiten wie bei einem Verhör. Er fühlt sich ausgefragt statt gehört.' },
        { k: 'C', wert: 0, folge: 5,
          text: '„Ich weiß schon, was passiert ist. Die Kollegin hat es mir erzählt.“',
          rm: 'Herr Brandt nickt langsam. **„Dann wissen Sie es ja.“** Er schweigt.',
          warum: 'Sie nehmen ihm das Erzählen ab. Für ihn ist es aber wichtig, das Erlebnis selbst in Worte zu fassen.' }
      ]
    },
    {
      nr: 5, stufe: 'A', bild: 'traurig',
      text: 'Herr Brandt sitzt still da. Nach einer Weile sagt er leise: **„Ich kriege ihr Gesicht nicht aus dem Kopf.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 6,
          text: '„Wie war das für Sie, als es passiert ist?“',
          rm: 'Herr Brandt beginnt zu erzählen: der Husten, das blaue Gesicht, sein Rufen um Hilfe. Sie hören zu, ohne ihn zu unterbrechen. Am Ende laufen ihm Tränen über das Gesicht.',
          warum: 'Mit einer offenen Frage laden Sie ihn ein, sein Erleben zu erzählen.' },
        { k: 'B', wert: -1, folge: 6,
          text: '„Ich weiß genau, wie Sie sich fühlen. Mein Vater hat sich auch mal schlimm verschluckt.“',
          rm: 'Herr Brandt schaut kurz hoch, dann wieder auf seine Hände. **„Aha.“** Er sagt nichts mehr.',
          warum: 'Sie erzählen von sich. Damit dreht sich das Gespräch um Sie – und nicht mehr um ihn.' },
        { k: 'C', wert: -1, folge: 6,
          text: '„Versuchen Sie, nicht mehr daran zu denken. Denken Sie an etwas Schönes.“',
          rm: '**„Wie soll das gehen?“** Herr Brandt schüttelt den Kopf und starrt auf den Boden.',
          warum: 'Sie wollen das Gefühl wegschieben. Gefühle anerkennen heißt: Sie dürfen da sein.' }
      ]
    },
    {
      nr: 6, stufe: 'A', bild: 'traurig',
      text: 'Herr Brandt weint. Er sucht in seiner Jacke nach einem Taschentuch und findet keins. **„Entschuldigung … ich heule hier rum wie ein kleiner Junge.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 8, erreicht: ['A'], bild: 'ruhiger',
          text: 'Sie reichen ihm ein Taschentuch: „Sie müssen sich nicht entschuldigen. Sie haben heute etwas sehr Schlimmes erlebt.“',
          rm: 'Herr Brandt putzt sich die Nase. Seine Schultern sinken. Zum ersten Mal sieht er Sie direkt an.',
          warum: 'Sie erkennen seine Gefühle an und geben ihnen Raum. Weinen ist hier erlaubt.' },
        { k: 'B', wert: -1, folge: 8,
          text: '„Jetzt nicht weinen, Herr Brandt. Ihrer Frau geht es ja schon wieder besser.“',
          rm: 'Herr Brandt wischt sich hastig über die Augen und setzt sich steif auf. **„Schon gut.“** Sein Gesicht ist jetzt verschlossen.',
          warum: 'Sie verbieten ihm seine Gefühle und vertrösten ihn. Er zieht sich zurück.' },
        { k: 'C', wert: 0, folge: 8,
          text: 'Sie stehen auf: „Moment, ich hole Ihnen schnell Taschentücher aus dem Dienstzimmer.“',
          rm: 'Als Sie zurückkommen, steht Herr Brandt am Fenster. Er hat sich die Augen am Ärmel abgewischt. **„Geht schon wieder“**, sagt er.',
          warum: 'Gut gemeint – aber Sie lassen ihn im schwersten Moment allein. Besser: dableiben (Taschentücher in der Kitteltasche).' }
      ]
    },
    {
      nr: 7, stufe: 'S', bild: 'verschlossen',
      text: 'Herr Brandt sieht Sie fragend an. **„Entschuldigung – wer sind Sie eigentlich? Ich kenne Sie gar nicht.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 8, merke: ['vorgestellt'], bild: 'ruhiger',
          text: '„Entschuldigung, das hätte ich gleich sagen sollen. Ich bin Pflegefachperson hier im Wohnbereich. Ich bleibe bei Ihnen, solange Sie mich brauchen.“',
          rm: '**„Gut“**, sagt Herr Brandt leise. **„Gut.“** Er lehnt sich zurück.',
          warum: 'Sich vorstellen schafft Vertrauen (S) – am besten gleich am Anfang des Gesprächs.' },
        { k: 'B', wert: -1, folge: 8,
          text: '„Das ist doch jetzt egal. Hauptsache, jemand ist bei Ihnen.“',
          rm: 'Herr Brandt runzelt die Stirn. **„Egal ist mir das nicht.“** Er rückt ein Stück von Ihnen weg.',
          warum: 'Er will wissen, mit wem er spricht. Wer sich nicht vorstellt, bleibt fremd.' },
        { k: 'C', wert: 0, folge: 8, merke: ['vorgestellt'],
          text: 'Sie zeigen auf Ihr Namensschild.',
          rm: 'Herr Brandt kneift die Augen zusammen. **„Ohne Lesebrille kann ich das nicht lesen.“** Sie sagen ihm Ihren Namen.',
          warum: 'Ein Namensschild ersetzt nicht das persönliche Vorstellen – erst recht nicht bei jemandem im Schock.' }
      ]
    },

    /* ---------------- F – Fördern des Verstehens ---------------- */
    {
      nr: 8, stufe: 'F', bild: 'aufgewuehlt',
      vorher: [{ wenn: '!vorgestellt', knoten: 7 }],
      text: 'Herr Brandt ballt die Faust auf dem Knie. **„Ich hätte es wissen müssen. Sie darf doch nur weiche Sachen essen. Ich bin schuld.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 11, bild: 'ruhiger',
          text: '„Viele Angehörige machen sich nach so einem Erlebnis Vorwürfe. Das ist eine normale Reaktion. Sie wollten Ihrer Frau eine Freude machen.“',
          rm: 'Herr Brandt sieht überrascht auf. **„Normal? … Ja. Sie hat sich so gefreut.“** Seine Faust öffnet sich.',
          warum: 'Sie erklären Schuldgefühle als normale Reaktion und sehen seine gute Absicht. Das entlastet.' },
        { k: 'B', wert: -1, folge: 9,
          text: '„Bei einer Schluckstörung ist Streuselkuchen tatsächlich gefährlich. Fragen Sie nächstes Mal bitte vorher die Pflege.“',
          rm: 'Herr Brandt zuckt zusammen, als hätte ihn jemand geschlagen. **„Also bin ich schuld.“** Er starrt auf den Boden.',
          warum: 'Fachlich richtig – aber jetzt eine Belehrung. Sie bestätigen seine Schuldgefühle, statt ihn zu entlasten. Die Aufklärung hat später Zeit.' },
        { k: 'C', wert: 0, folge: 9,
          text: '„Das ist doch nicht Ihre Schuld. So etwas kann jedem passieren.“',
          rm: '**„Doch“**, sagt Herr Brandt. **„Sie waren ja nicht dabei.“** Er schüttelt den Kopf.',
          warum: 'Gut gemeint, aber zu schnell: Sie widersprechen seinem Gefühl. Besser: Schuldgefühle als normale Reaktion erklären.' }
      ]
    },
    {
      nr: 9, stufe: 'F', bild: 'aufgewuehlt',
      text: 'Herr Brandt hält seine Hände hoch. **„Und jetzt zittere ich die ganze Zeit. So kenne ich mich gar nicht.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 11, bild: 'ruhiger',
          text: '„Das Zittern ist eine normale Reaktion Ihres Körpers auf ein schlimmes Erlebnis. Das wird mit der Zeit weniger.“',
          rm: 'Herr Brandt betrachtet seine Hände. **„Normal … gut zu wissen.“** Er atmet hörbar aus.',
          warum: 'Sie erklären seine Reaktion als normal. Das nimmt ihm die Angst, „nicht mehr zu funktionieren“.' },
        { k: 'B', wert: -1, folge: 11,
          text: '„Damit sollten Sie mal zum Arzt gehen. Vielleicht ist das etwas Neurologisches.“',
          rm: 'Herr Brandt wird blass. **„Etwas Neurologisches? Jetzt auch noch das?“** Seine Hände zittern stärker.',
          warum: 'Sie machen aus einer normalen Stressreaktion eine Krankheit. Das macht ihm zusätzlich Angst.' },
        { k: 'C', wert: 0, folge: 11,
          text: '„Hier, nehmen Sie noch einen Schluck Wasser.“',
          rm: 'Herr Brandt trinkt einen Schluck. Dann schaut er wieder auf seine zitternden Hände.',
          warum: 'Wasser hilft beim Stabilisieren – aber auf seine Sorge wegen des Zitterns gehen Sie nicht ein.' }
      ]
    },
    {
      nr: 10, stufe: 'S', bild: 'aufgewuehlt',
      text: 'Im Flur fährt ein Kollege mit einem klappernden Wäschewagen vorbei. Eine Bewohnerin ruft nach Herrn Brandt. Er fährt hoch, sein Atem wird wieder schneller. **„Ich halte das hier nicht aus.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 11, merke: ['ruhigerRaum'], bild: 'ruhiger',
          text: '„Kommen Sie, wir gehen in den ruhigen Raum nebenan. Da sind wir ungestört.“',
          rm: 'Im kleinen Raum schließen Sie die Tür. Herr Brandt setzt sich. Sein Atem wird langsamer.',
          warum: 'Ein Schritt zurück zu S: Wird die Person wieder aufgewühlt, sorgen Sie zuerst wieder für Ruhe.' },
        { k: 'B', wert: -1, folge: 11,
          text: '„Hören Sie einfach nicht hin, Herr Brandt. Wir sind gleich fertig.“',
          rm: 'Herr Brandt rutscht auf die Stuhlkante. **„Gleich fertig? Ach so.“** Er greift nach seiner Mütze.',
          warum: 'Die Reize bleiben – und Sie drängen auf ein schnelles Ende. Er fühlt sich abgefertigt.' },
        { k: 'C', wert: 0, folge: 11,
          text: 'Sie rufen in den Flur: „Bitte etwas leiser!“',
          rm: 'Der Wagen ist weg. Aber die Bewohnerin ruft weiter. Herr Brandt sitzt angespannt auf der Stuhlkante.',
          warum: 'Sie verringern die Reize nur kurz. Ein ruhiger Ort hilft mehr.' }
      ]
    },
    {
      nr: 11, stufe: 'F', bild: 'aufgewuehlt',
      vorher: [{ wenn: '!ruhigerRaum', knoten: 10 }],
      zusatz: [{ wenn: 'anrufen', text: 'Sie hatten Herrn Brandt versprochen, gemeinsam im Krankenhaus anzurufen. ' }],
      text: 'Herr Brandt fragt leise: **„Wird sie wieder gesund? Oder stirbt sie jetzt?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 12, erreicht: ['F'], bild: 'ruhiger',
          text: '„Was ich weiß: Sie atmet wieder und wird im Krankenhaus überwacht. Mehr weiß ich noch nicht. Wollen wir jetzt zusammen auf der Station anrufen?“',
          rm: 'Herr Brandt nickt. Sie wählen die Nummer und geben ihm den Hörer. Nach dem Telefonat sagt er: **„Sie schläft. Morgen darf ich zu ihr.“** Er wirkt ruhiger.',
          warum: 'Sie geben ehrliche Informationen, die Ordnung schaffen: Was ist passiert, was passiert jetzt? Keine falschen Versprechen.' },
        { k: 'B', wert: -1, folge: 12,
          text: '„Keine Sorge, Herr Brandt. Das wird ganz bestimmt wieder. Ihre Frau ist eine Kämpferin.“',
          rm: 'Herr Brandt sieht Sie misstrauisch an. **„Woher wollen Sie das wissen?“** Er lehnt sich von Ihnen weg.',
          warum: 'Ein falsches Versprechen: Sie wissen es nicht – und er merkt das. Das kostet Vertrauen.' },
        { k: 'C', wert: 0, folge: 12,
          text: '„Dazu darf ich Ihnen leider nichts sagen. Da müssen Sie die Ärzte fragen.“',
          rm: 'Herr Brandt seufzt. **„Die Ärzte … die erreiche ich doch heute nicht mehr.“** Er sinkt auf dem Stuhl zusammen.',
          warum: 'Sie geben die Frage nur weiter. Besser: sagen, was Sie wissen, und einen nächsten Schritt anbieten (zusammen anrufen).' }
      ]
    },

    /* ---------------- E – Ermutigung zur Bewältigung ---------------- */
    {
      nr: 12, stufe: 'E', bild: 'ruhiger',
      text: 'Herr Brandt sitzt jetzt ruhiger da. Er dreht seinen Ehering hin und her. **„Und was mache ich jetzt? Heute Abend, allein in der Wohnung …“**',
      antworten: [
        { k: 'A', wert: 1, folge: 13, merke: ['ressourcen'],
          text: '„Was hat Ihnen früher geholfen, wenn es schwer war?“',
          rm: 'Herr Brandt überlegt. **„Meine Tochter … mit der kann ich reden. Und mein Garten. Da bin ich immer hin, wenn mir alles zu viel war.“** Er lächelt ein wenig.',
          warum: 'Sie fragen nach seinen Ressourcen. So findet er selbst, was ihm Kraft gibt.' },
        { k: 'D', wert: 1, folge: 14, bild: 'traurig',
          text: '„Allein in der Wohnung … Wie geht es Ihnen eigentlich, seit Ihre Frau hier im Heim wohnt?“',
          rm: 'Herr Brandt schweigt lange. Dann schaut er aus dem Fenster und beginnt zu reden.',
          warum: 'Mit einer offenen Frage nach seinem Alltag geben Sie ihm die Chance, auch über eine Belastung zu sprechen, die schon länger da ist.' },
        { k: 'B', wert: -1, folge: 13,
          text: '„Trinken Sie heute Abend einfach einen Schnaps. Dann können Sie besser schlafen.“',
          rm: 'Herr Brandt sieht Sie erstaunt an. **„Das sagt mir die Pflege?“** Er schüttelt den Kopf und wirkt enttäuscht.',
          warum: 'Alkohol ist keine Bewältigungsstrategie. Sie geben einen schädlichen Rat, statt nach seinen Kraftquellen zu fragen.' },
        { k: 'C', wert: 0, folge: 13,
          text: '„Sie sollten heute Abend unbedingt Ihre Tochter anrufen und morgen in Ruhe Ihre Frau besuchen.“',
          rm: 'Herr Brandt nickt höflich. **„Ja … mal sehen.“** Er wirkt nicht überzeugt.',
          warum: 'Ein Ratschlag von außen. Besser: fragen, was ihm selbst hilft – dann passt der Plan zu ihm.' }
      ]
    },
    {
      nr: 13, stufe: 'E', bild: 'ruhiger',
      zusatz: [{ wenn: '!ressourcen', text: 'Herr Brandt holt sein Handy aus der Tasche und schaut darauf. ' }],
      text: '**„Meine Tochter wohnt nur zehn Minuten entfernt“**, sagt Herr Brandt. **„Aber ich will ihr keine Umstände machen. Sie hat genug mit den Kindern zu tun.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 15, erreicht: ['E'],
          text: '„Was meinen Sie: Würde Ihre Tochter heute wissen wollen, was passiert ist?“',
          rm: 'Herr Brandt denkt nach. **„Ja … die würde schimpfen, wenn ich es ihr nicht sage.“** Er schreibt ihr eine Nachricht.',
          warum: 'Sie ermutigen ihn, selbst den nächsten Schritt zu planen, und stärken seine Ressource (die Tochter).' },
        { k: 'B', wert: -1, folge: 15,
          text: '„Na, dann müssen Sie das heute Abend eben allein schaffen.“',
          rm: 'Herr Brandt sinkt in sich zusammen. **„Ja. Wie immer.“** Er schaut zur Tür.',
          warum: 'Sie lassen ihn mit der Belastung allein, statt mit ihm Unterstützung zu planen.' },
        { k: 'C', wert: 0, folge: 15,
          text: '„Soll ich Ihre Tochter für Sie anrufen?“',
          rm: 'Herr Brandt zögert. **„Nein … das mache ich lieber selbst. Später.“** Er steckt das Handy wieder ein.',
          warum: 'Gut gemeint – aber Sie nehmen ihm das Handeln ab. Ziel ist, dass er wieder selbst handelt.' }
      ]
    },
    {
      nr: 14, stufe: 'E', bild: 'traurig',
      text: '**„Seit sie im Heim ist, ist es so still zu Hause“**, sagt Herr Brandt. **„Abends trinke ich meistens ein paar Bier, sonst schlafe ich gar nicht. Heute brauche ich wohl mehr.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 16, merke: ['alkohol'],
          text: '„Danke, dass Sie mir das so offen sagen. Das klingt, als wäre es schon länger schwer für Sie.“',
          rm: 'Herr Brandt nickt langsam. **„Seit einem halben Jahr. Ich habe noch mit niemandem darüber geredet.“** Er sieht Sie an, als warte er, was Sie jetzt sagen.',
          warum: 'Sie nehmen seinen Hinweis ernst, ohne zu werten. So erfahren Sie, dass die Belastung schon länger besteht – wichtig für R.' },
        { k: 'B', wert: -1, folge: 15, merke: ['alkoholIgnoriert'],
          text: '„Ein, zwei Bier am Abend sind doch ganz normal. Gönnen Sie sich das heute ruhig.“',
          rm: 'Herr Brandt zuckt mit den Schultern. **„Na dann.“** Für ihn ist das Thema erledigt.',
          warum: 'Sie verharmlosen ein Warnzeichen. Alkohol, um schlafen zu können, ist ein Grund zur Weitervermittlung (Informationstext 2).' },
        { k: 'C', wert: -1, folge: 15, merke: ['alkoholIgnoriert'],
          text: '„Herr Brandt, Alkohol ist keine Lösung. Damit schaden Sie sich nur.“',
          rm: 'Herr Brandt verschränkt die Arme. **„Ich bin 71. Ich weiß selbst, was mir schadet.“** Er schweigt.',
          warum: 'Eine Belehrung mit erhobenem Zeigefinger. Er fühlt sich bevormundet und macht dicht.' }
      ]
    },

    /* ---------------- R – Rückkehr zur Selbstständigkeit oder Weitervermittlung ---------------- */
    {
      nr: 15, stufe: 'R', bild: 'ruhiger',
      text: 'Herr Brandt steht auf und zieht seine Jacke an. **„So“**, sagt er. **„Dann will ich Sie nicht länger aufhalten.“**',
      antworten: [
        { k: 'A', wert: 1, folge: [{ wenn: 'alkoholIgnoriert', nach: 'ende:offen' }, { nach: 'ende:stabil' }], erreicht: ['R'],
          text: '„Bevor Sie gehen: Wie kommen Sie nach Hause? Und wer ist heute Abend bei Ihnen?“',
          rm: '**„Meine Tochter holt mich ab. Ich schlafe heute bei ihr“**, sagt Herr Brandt. **„Und morgen fahren wir zusammen ins Krankenhaus.“** Er gibt Ihnen die Hand. Sein Griff ist fest.',
          warum: 'Sie prüfen am Ende, ob er wieder handlungsfähig ist: Weg nach Hause, wer ist bei ihm, nächster Schritt.' },
        { k: 'B', wert: 0, folge: 'ende:offen',
          text: '„Gut, Herr Brandt. Alles Gute für Ihre Frau!“',
          rm: 'Herr Brandt nickt Ihnen zu und geht zum Aufzug. Sie gehen zurück an die Arbeit.',
          warum: 'Ein freundlicher Abschied – aber Sie prüfen nicht, ob er allein zurechtkommt (R fehlt).' },
        { k: 'C', wert: -1, folge: 'ende:offen',
          text: '„Ja, gehen Sie ruhig. Ich muss jetzt auch dringend weiter.“',
          rm: 'Herr Brandt hebt kurz die Hand und geht. Sie hören, wie die Aufzugtür schließt.',
          warum: 'Sie beenden das Gespräch wegen Ihrer Arbeit und prüfen nicht, ob er zurechtkommt. Er geht mit dem Gefühl, gestört zu haben.' }
      ]
    },
    {
      nr: 16, stufe: 'R', bild: 'traurig',
      text: 'Herr Brandt reibt sich die Augen. **„Ich schlafe seit Monaten schlecht. Und jetzt noch das heute. Ich weiß nicht, wie ich da allein wieder rauskommen soll.“**',
      antworten: [
        { k: 'A', wert: 1, folge: 'ende:weiter', erreicht: ['E', 'R'], bild: 'ruhiger',
          text: '„Das müssen Sie auch nicht allein schaffen. Sprechen Sie mit Ihrem Hausarzt über den Schlaf und das Trinken – er kann Ihnen helfen. Und für heute Abend: Wer könnte bei Ihnen sein?“',
          rm: 'Herr Brandt nickt. **„Meine Tochter. Und Doktor Wolf kenne ich seit Jahren, den rufe ich morgen an.“** Er schreibt seiner Tochter. Sie geben ihm noch die Nummer der Telefonseelsorge mit.',
          warum: 'Weitervermittlung: Die Belastung besteht seit Monaten, und er trinkt, um zu schlafen. Das gehört in fachliche Hände (Hausarzt). Für den Abend planen Sie mit ihm Unterstützung.' },
        { k: 'B', wert: -1, folge: 'ende:offen',
          text: '„Ach, das wird schon. Wenn Ihre Frau wieder fit ist, schlafen Sie auch wieder besser.“',
          rm: 'Herr Brandt lächelt müde. **„Bestimmt.“** Er nimmt seine Mütze und geht.',
          warum: 'Sie vertrösten ihn, statt die Warnzeichen ernst zu nehmen (Schlafstörungen über Monate, Alkohol).' },
        { k: 'C', wert: 0, folge: 'ende:offen',
          text: '„Da sollten Sie mal eine Therapie machen.“',
          rm: 'Herr Brandt wehrt ab. **„Therapie? Ich bin doch nicht verrückt.“** Er steht auf und zieht seine Jacke an.',
          warum: 'Weitervermitteln ist richtig – aber so kommt es nicht an: ohne Erklärung und ohne einen ersten, leichten Schritt (Hausarzt, Tochter).' }
      ]
    }
  ],

  enden: {
    stabil: {
      titel: 'Herr Brandt ist wieder handlungsfähig',
      bild: 'ruhiger',
      text: 'Zehn Minuten später holt die Tochter Herrn Brandt ab. Er winkt Ihnen von der Tür aus zu. Am nächsten Tag ruft er an: Seine Frau ist wach und fragt nach ihm.',
      gut: true
    },
    weiter: {
      titel: 'Herr Brandt bekommt weitere Hilfe',
      bild: 'ruhiger',
      text: 'Herr Brandt wartet mit Ihnen, bis seine Tochter ihn abholt. Eine Woche später erzählt er Ihnen beim Besuch: Er war beim Hausarzt und hat dort offen über den Schlaf und das Trinken gesprochen. Es ist ein Anfang.',
      gut: true
    },
    offen: {
      titel: 'Zu schnell fertig',
      bild: 'traurig',
      varianten: [
        { wenn: 'alkoholIgnoriert',
          text: 'Herr Brandt schläft heute bei seiner Tochter. Doch eine Woche später sitzt er abends wieder allein in seiner stillen Wohnung, neben ihm mehrere leere Bierflaschen. Über den schlechten Schlaf und das Trinken hat er mit niemandem gesprochen.',
          hinweis: 'Sie haben Herrn Brandt gut stabilisiert – aber das Warnzeichen „Bier, um schlafen zu können“ nicht ernst genommen. Hier wäre Weitervermittlung nötig gewesen (R).' },
        { wenn: 'alkohol',
          text: 'Am Abend sitzt Herr Brandt allein in seiner stillen Wohnung. Der Fernseher läuft, er sieht nicht hin. Neben ihm stehen mehrere leere Bierflaschen. Niemand weiß, wie es ihm geht.',
          hinweis: 'Sie wussten von den Schlafproblemen und dem Alkohol – aber Herr Brandt geht ohne einen Plan und ohne weitere Hilfe (R).' },
        { text: 'Herr Brandt fährt mit dem Bus nach Hause. Am Abend sitzt er allein in seiner stillen Wohnung und sieht immer wieder das blaue Gesicht seiner Frau vor sich. Niemand weiß, wie es ihm geht.',
          hinweis: 'Sie haben viel geschafft – aber am Ende nicht geprüft, ob Herr Brandt zurechtkommt oder weitere Hilfe braucht (R).' }
      ],
      gut: false
    },
    abbruch: {
      titel: 'Herr Brandt bricht das Gespräch ab',
      bild: 'verschlossen',
      text: 'Herr Brandt steht auf. **„Lassen Sie mal. Ich komme schon allein klar.“** Er geht, ohne sich umzudrehen.'
    }
  },

  texte: {
    startKnopf: 'Gespräch beginnen',
    weiterKnopf: 'Weiter',
    sieSagen: 'Sie',
    herzDazu: '+1 ❤️',
    herzWeg: '−1 ❤️',
    herzVoll: '❤️ (schon 3)',
    vertrauen: 'Vertrauen',
    treppe: 'SAFER-Treppe',
    rueckblickTitel: 'Rückblick: Ihr Gesprächsweg',
    rueckblickZeigen: 'Rückblick anzeigen',
    endenText: 'Gefundene Enden: {x} von {y}',
    endenTipp: 'Spielen Sie noch einmal und entscheiden Sie anders – es gibt noch ein anderes Ende.',
    endenAlle: 'Sie haben alle Enden gefunden.',
    nochmalKnopf: 'Noch einmal spielen',
    neuKnopf: 'Gespräch neu beginnen',
    pauseText: 'Lesen Sie den Rückblick. In {s} Sekunden können Sie neu beginnen.',
    pauseVorbei: 'Jetzt können Sie neu beginnen.',
    letzteAntwort: 'Ihre letzte Antwort:',
    merksatzTitel: 'SAFER in fünf Schritten',
    merksatz: 'Die Schritte bauen aufeinander auf. Wird die Person wieder sehr aufgewühlt, gehen Sie einen Schritt zurück – zum Beispiel zur Stabilisierung.'
  }
};

// Für die Beamer-Ansicht (lehrer.js): jede Szene wie eine „Karte“ mit ihren Antworten
INHALTE.safer.karten = INHALTE.safer.knoten.map(function (n) {
  return {
    nummer: n.nr,
    text: n.text,
    antworten: n.antworten.map(function (a) { return { kuerzel: a.k, text: a.text, wert: a.wert, warum: a.warum }; })
  };
});
