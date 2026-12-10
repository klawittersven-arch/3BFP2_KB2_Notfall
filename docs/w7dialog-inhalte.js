/* ==========================================================================
   INHALTE – „Das leere Bett“ (Dialog-Spiel zum AB „Ein schwieriges Telefonat üben“, Kasten „Für die Schnellen“)
   Seite: w7dialog.html · Lehrerseiten: lehrer-3bfp2-1-kb2w7.html, lehrer-3bfp2-2-kb2w7.html (raum 'kb2w7')
   Spielregeln und Ablauf stehen in safer.js (gleiche Technik wie „Das SAFER-Gespräch“).
   ==========================================================================

   Alle Texte des Spiels stehen hier. Aufbau wie in safer-inhalte.js, dazu kommen:
     schritte   – die sechs SPIKES-Schritte. 'S1' = Setting, 'S2' = Strategy and Summary (beide heißen S).
     nurse      – bei einer Antwort: welche NURSE-Elemente darin stecken (N, U, R, S, E)
     nurseNoetig – so viele verschiedene NURSE-Elemente braucht ein gutes Ende
     Merker 'bereit' – setzt das Spiel selbst: alle SPIKES-Schritte geschafft UND genug NURSE-Elemente.
   Während des Gesprächs stehen KEINE Fachbegriffe auf dem Bildschirm, sie kommen erst im Rückblick.
   Beim Ändern: richtige und falsche Antworten etwa gleich lang halten, sonst verrät die Länge die Lösung.
   ========================================================================== */

INHALTE.w7dialog = {
  art: 'dialog',
  raum: 'kb2w7',
  ab: 'Ein schwieriges Gespräch führen',
  titel: 'Das leere Bett',
  person: 'Herr Hartmann',
  bilder: 'bilder/w7/',
  vorladen: ['bett', 'freundlich', 'erschrocken', 'traurig', 'wuetend', 'verschlossen', 'ruhiger', 'besuch'],
  schritte: ['S1', 'P', 'I', 'K', 'E', 'S2'],
  gesamt: 6,            // sechs SPIKES-Schritte (für die Beamer-Ansicht), 6 = gutes Ende
  mindestens: 0,
  nurseNoetig: 3,
  leisteOhneTreppe: true,
  herzenStart: 1,
  herzenMax: 3,
  start: 1,

  // Erst diese Übung lösen (alle Karten, genug beim ersten Versuch richtig), dann 12 Stunden lang frei.
  // Lehrkräfte können ohne Übung und ohne Namen hineinschauen: w7dialog.html?vorschau=1
  freischaltung: {
    uebung: 'w7feedback',
    titel: 'Das Spiel ist noch gesperrt',
    text: 'Lösen Sie zuerst die Übung **„Welche Regel ist verletzt?“**. Danach öffnet sich das Spiel.',
    knopf: 'Zur Übung',
    ziel: 'w7feedback.html'
  },

  einleitung: {
    titel: 'Ein Nachmittag auf der Inneren Station',
    bild: 'bett',
    text: 'Klaus Hartmann (68) liegt seit fünf Tagen mit einer Lungenentzündung im Krankenhaus. Gestern ging es ihm besser.\n\nHeute um 14 Uhr lag er plötzlich bewusstlos im Bett. Sein Herz hat nicht mehr geschlagen. Das Team hat ihn wiederbelebt. Jetzt liegt er auf der **Intensivstation**. Niemand weiß, ob er wieder gesund wird.\n\nUm 15 Uhr kommt sein Sohn Tobias Hartmann (35) zu Besuch. Er weiß noch nichts. Sie sind Pflegefachperson auf der Station. Die Ärztin hat Sie gebeten, zuerst mit ihm zu sprechen. Um 16 Uhr kommt die Ärztin dazu.'
  },
  anweisung: 'Führen Sie das Gespräch mit Tobias Hartmann. Denken Sie an **SPIKES** und **NURSE**, sonst scheitert das Gespräch.',
  regeln: [
    'Tippen Sie an, was Sie sagen oder tun. Es gibt **mehrere Wege** und **drei Enden**.',
    'Beobachten Sie Herrn Hartmann genau: Sein Gesicht zeigt, ob Ihre Antwort hilft.',
    '❤️ = Vertrauen. Sie starten mit **1 Herz** (höchstens 3). Ein grober Fehler kostet ein Herz.',
    'Ohne Herz bricht Herr Hartmann das Gespräch ab. Nach 15 Sekunden können Sie neu beginnen.',
    'Ein **gutes Ende** gibt es nur, wenn Sie alle Schritte von SPIKES beachten und mindestens **3 Elemente von NURSE** benutzen.'
  ],
  kuerzel: { S1: 'S', S2: 'S' },
  stufen: {
    S1: 'Setting – ruhiger Ort, Zeit, sich vorstellen',
    P: 'Perception – fragen, was die Person schon weiß',
    I: 'Invitation – fragen, ob sie es jetzt hören möchte',
    K: 'Knowledge – die Nachricht klar und einfach sagen',
    E: 'Emotions – Gefühle wahrnehmen und darauf eingehen',
    S2: 'Strategy and Summary – zusammenfassen, wie es weitergeht'
  },
  nurse: {
    N: 'Naming – das Gefühl benennen',
    U: 'Understanding – Verständnis zeigen',
    R: 'Respecting – Respekt und Anerkennung zeigen',
    S: 'Supporting – Unterstützung anbieten',
    E: 'Exploring – offen nachfragen'
  },

  knoten: [
    /* ---------------- Setting ---------------- */
    {
      nr: 1, stufe: 'S1', bild: 'bett',
      text: 'Tobias Hartmann steht mit einer Sporttasche im Zimmer 12. Das Bett ist leer. Im Nachbarbett liegt ein Patient und schaut zu. **„Hallo! Wo ist denn mein Vater? Ist er bei einer Untersuchung?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 3, merke: ['raum'], erreicht: ['S1'], bild: 'freundlich',
          text: '„Guten Tag, Herr Hartmann. Ich bin Pflegefachperson auf dieser Station. Ich möchte in Ruhe mit Ihnen sprechen. Kommen Sie bitte mit?“',
          rm: 'Er schaut Sie fragend an und geht mit. Im Besprechungsraum schließen Sie die Tür. Sie setzen sich beide hin.',
          warum: 'Sie stellen sich vor und sorgen für einen ruhigen Ort, bevor Sie die Nachricht sagen.' },
        { k: 'B', wert: -1, folge: 3,
          text: '„Guten Tag, Herr Hartmann. Ihr Vater liegt seit einer Stunde auf der Intensivstation. Wir mussten ihn heute leider wiederbeleben.“',
          rm: 'Die Tasche fällt auf den Boden. **„Was? Wiederbeleben?!“** Der Patient im Nachbarbett hört alles mit.',
          warum: 'Die Nachricht kommt ohne Vorwarnung, im Stehen und vor einer fremden Person. Das ist ein Schock und verletzt die Schweigepflicht.' },
        { k: 'C', wert: 0, folge: 2,
          text: '„Guten Tag. Bleiben Sie bitte einen Moment hier stehen. Ich schaue schnell, ob jemand Zeit hat und mit Ihnen sprechen kann.“',
          rm: 'Sie gehen hinaus. Herr Hartmann bleibt allein neben dem leeren Bett stehen.',
          warum: 'Er bleibt mit seiner Unsicherheit allein. Besser gleich selbst für Ruhe und Zeit sorgen.' }
      ]
    },
    {
      nr: 2, stufe: 'S1', bild: 'erschrocken',
      text: 'Als Sie zurückkommen, steht Herr Hartmann im Flur. Ein Telefon klingelt, Besucher gehen vorbei. **„Der Mann im Nachbarbett sagt, hier war ein Notfall. War das mein Vater?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 4, merke: ['raum'], erreicht: ['S1'], bild: 'erschrocken',
          text: '„Es geht um Ihren Vater, ja. Hier im Flur ist es zu laut. Kommen Sie, wir setzen uns in den Raum nebenan.“',
          rm: 'Herr Hartmann geht schnell mit. Sie schließen die Tür und setzen sich zu ihm. Sein Blick bleibt auf Ihnen.',
          warum: 'Sie antworten ehrlich und sorgen dann für einen ruhigen Ort.' },
        { k: 'B', wert: -1, folge: 4,
          text: '„Der Patient hätte Ihnen das nicht sagen dürfen. Über Notfälle sprechen wir grundsätzlich nicht hier im Flur.“',
          rm: '**„Dann sagen SIE es mir doch endlich!“** Herr Hartmann wird laut. Zwei Besucher bleiben stehen.',
          warum: 'Sie sprechen über Regeln, aber nicht über seine Angst. Er fühlt sich abgewiesen.' },
        { k: 'C', wert: 0, folge: 4,
          text: '„Ja, es geht um Ihren Vater. Bleiben Sie bitte ruhig, dann erkläre ich Ihnen hier kurz, was los ist.“',
          rm: 'Herr Hartmann lehnt sich an die Wand. Neben ihm fährt jemand ein Bett vorbei.',
          warum: 'Sie sind ehrlich, aber Sie bleiben im lauten Flur stehen. Für eine schlimme Nachricht braucht es einen ruhigen Ort.' }
      ]
    },

    /* ---------------- Perception ---------------- */
    {
      nr: 3, stufe: 'P', bild: 'freundlich',
      text: 'Herr Hartmann hält seine Tasche fest. **„Gestern ging es ihm doch schon besser. Er wollte am Freitag nach Hause.“** Er versucht zu lächeln.',
      antworten: [
        { k: 'A', wert: 1, folge: 5, erreicht: ['P'], bild: 'erschrocken',
          text: '„Was haben Sie heute schon gehört? Hat Sie jemand aus dem Krankenhaus angerufen?“',
          rm: '**„Nein … doch. Ich habe zwei Anrufe auf dem Handy. Ich war bei der Arbeit. Ich dachte, es geht um die Entlassung.“** Sein Lächeln verschwindet.',
          warum: 'Sie fragen zuerst, was er schon weiß. Jetzt wissen Sie: Er ahnt noch nichts.' },
        { k: 'B', wert: -1, folge: 4,
          text: '„Wir haben Sie heute zweimal angerufen. Haben Sie denn Ihr Handy bei der Arbeit nicht an?“',
          rm: 'Er wird rot. **„Ich war auf der Baustelle! Was soll denn das jetzt?“** Er rückt von Ihnen weg.',
          warum: 'Das klingt wie ein Vorwurf. Er muss sich verteidigen, bevor er überhaupt etwas weiß.' },
        { k: 'C', wert: 0, folge: 4,
          text: '„Ja, gestern ging es ihm wirklich noch besser. Leider ist es heute anders gekommen, als wir dachten.“',
          rm: 'Er schaut Sie lange an. **„Anders? Was heißt das?“**',
          warum: 'Sie machen ihm Angst, ohne zu wissen, was er schon weiß. Besser zuerst fragen.' }
      ]
    },
    {
      nr: 4, stufe: 'P', bild: 'erschrocken',
      zusatz: [{ wenn: '!raum', text: 'Sie stehen im Flur. ' }],
      text: 'Herr Hartmann lässt Sie nicht aus den Augen. **„Sie schauen so ernst. Was ist denn los?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 5, erreicht: ['P'], bild: 'erschrocken',
          text: '„Ich erkläre es Ihnen. Damit ich richtig anfange: Was wissen Sie schon über den heutigen Tag?“',
          rm: '**„Nichts Genaues. Ich habe nur zwei Anrufe auf dem Handy.“** Er hält das Handy fest in der Hand.',
          warum: 'Sie holen die Frage nach: Was weiß er schon? So können Sie an der richtigen Stelle beginnen.' },
        { k: 'B', wert: -1, folge: 5,
          text: '„Machen Sie sich bitte keine Sorgen. Ihr Vater ist bei uns in guten Händen, das wird schon wieder.“',
          rm: '**„Wenn ich mir keine Sorgen machen soll, warum ist dann das Bett leer?“** Er glaubt Ihnen nicht.',
          warum: 'Sie beschwichtigen und versprechen etwas, das niemand weiß. Das kostet Vertrauen.' },
        { k: 'C', wert: 0, folge: 5,
          text: '„Es ist heute leider etwas passiert. Ich muss mit Ihnen über Ihren Vater sprechen.“',
          rm: 'Herr Hartmann hält die Luft an. Sie wissen noch nicht, was er schon gehört hat.',
          warum: 'Die Vorwarnung ist gut. Aber Sie haben nicht gefragt, was er schon weiß.' }
      ]
    },

    /* ---------------- Invitation ---------------- */
    {
      nr: 5, stufe: 'I', bild: 'erschrocken',
      vorher: [{ wenn: '!raum', knoten: 14 }],
      text: 'Herr Hartmann schaut Ihnen direkt in die Augen. **„Es ist etwas Schlimmes, oder?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 6, erreicht: ['I'], bild: 'erschrocken',
          text: '„Ja, es ist eine ernste Nachricht. Möchten Sie, dass ich es Ihnen jetzt erzähle, oder soll jemand dabei sein?“',
          rm: 'Er atmet tief ein. **„Nein. Sagen Sie es mir. Jetzt.“** Er stellt die Tasche auf den Boden.',
          warum: 'Sie warnen ihn vor und fragen, ob er es jetzt hören möchte. So entscheidet er selbst mit.' },
        { k: 'B', wert: -1, folge: 6,
          text: '„Sie müssen jetzt ganz stark sein, Herr Hartmann. Ihre Familie braucht Sie, reißen Sie sich bitte zusammen.“',
          rm: 'Er wird blass. **„Was soll denn das heißen?!“** Seine Hände zittern.',
          warum: 'Sie verbieten ihm seine Gefühle, bevor er die Nachricht kennt. Das macht nur Angst.' },
        { k: 'C', wert: 0, folge: 6,
          text: '„Ja, leider. Ich habe mir die Uhrzeiten aufgeschrieben, dann kann ich Ihnen alles der Reihe nach erklären.“',
          rm: 'Sie suchen nach Ihrem Zettel. Herr Hartmann wartet und knetet seine Hände.',
          warum: 'Sie beginnen einfach. Er wurde nicht gefragt, ob er es jetzt hören möchte und ob jemand dabei sein soll.' }
      ]
    },

    /* ---------------- Knowledge ---------------- */
    {
      nr: 6, stufe: 'K', bild: 'erschrocken',
      text: 'Es ist ganz still. Herr Hartmann wartet. Jetzt sagen Sie ihm die Nachricht.',
      antworten: [
        { k: 'A', wert: 1, folge: 8, erreicht: ['K'], bild: 'erschrocken',
          text: '„Ihr Vater lag heute bewusstlos im Bett. Sein Herz hat nicht mehr geschlagen. Wir haben ihn wiederbelebt. Er lebt und liegt auf der Intensivstation.“',
          rm: 'Herr Hartmann sagt nichts. Er starrt Sie an und hält die Hände an den Kopf.',
          warum: 'Kurze Sätze, einfache Wörter, nichts verschwiegen. So kann er die Nachricht verstehen.' },
        { k: 'B', wert: -1, folge: 7,
          text: '„Ihr Vater hatte einen Herz-Kreislauf-Stillstand. Nach der Reanimation hatten wir einen ROSC, jetzt ist er intubiert und beatmet auf der ITS.“',
          rm: '**„Ich verstehe kein Wort! Lebt er oder ist er tot?“** Er springt auf.',
          warum: 'Zu viele Fachwörter. Er versteht das Wichtigste nicht: Sein Vater lebt.' },
        { k: 'C', wert: 0, folge: 7,
          text: '„Ihrem Vater geht es heute leider nicht so gut wie gestern. Wir mussten ihn deshalb auf eine andere Station verlegen.“',
          rm: '**„Verlegt? Na gut, das ist ja nicht so schlimm. Oder?“** Er sieht Sie unsicher an.',
          warum: 'Das ist zu harmlos. Er versteht nicht, wie ernst es ist, und fühlt sich später getäuscht.' }
      ]
    },
    {
      nr: 7, stufe: 'K', bild: 'wuetend',
      text: 'Herr Hartmann schüttelt den Kopf. **„Sagen Sie mir bitte einfach, was passiert ist!“**',
      antworten: [
        { k: 'A', wert: 1, folge: 8, erreicht: ['K'], bild: 'erschrocken',
          text: '„Entschuldigung, ich sage es klarer: Das Herz Ihres Vaters ist stehen geblieben. Wir haben ihn wiederbelebt. Er lebt.“',
          rm: '**„Er lebt …“**, sagt er leise. Dann wird er ganz still.',
          warum: 'Sie entschuldigen sich und sagen es noch einmal mit einfachen Worten.' },
        { k: 'B', wert: -1, folge: 8,
          text: '„Das habe ich Ihnen doch gerade erklärt. Hören Sie mir bitte genau zu, dann verstehen Sie es auch.“',
          rm: '**„Reden Sie nicht so mit mir!“** Herr Hartmann ballt die Faust.',
          warum: 'Sie geben ihm die Schuld. Wenn jemand die Nachricht nicht versteht, müssen Sie es einfacher sagen.' },
        { k: 'C', wert: 0, folge: 8,
          text: '„Genaueres erklärt Ihnen nachher die Ärztin. Ich schreibe Ihnen solange die Nummer der Intensivstation auf.“',
          rm: 'Er nimmt den Zettel und liest. **„Intensivstation?!“** Seine Hand zittert.',
          warum: 'Er erfährt die Nachricht von einem Zettel. Was Sie wissen, sollen Sie ihm selbst sagen.' }
      ]
    },

    /* ---------------- Emotions ---------------- */
    {
      nr: 8, stufe: 'E', bild: 'traurig',
      text: 'Herr Hartmann schaut auf den Boden. Er sagt nichts. Eine lange Zeit ist es still.',
      antworten: [
        { k: 'A', wert: 1, folge: 9, erreicht: ['E'], nurse: ['N'], bild: 'traurig',
          text: 'Sie warten und sagen nichts. Erst nach einer Weile sagen Sie leise: „Ich sehe, dass Sie sehr erschrocken sind.“',
          rm: 'Er nickt. Jetzt kommen die Tränen. Er muss sich nicht verstecken.',
          warum: 'Sie halten die Pause aus. Dann benennen Sie vorsichtig sein Gefühl.' },
        { k: 'B', wert: -1, folge: 9,
          text: '„Kopf hoch, Herr Hartmann! Ihr Vater ist ein Kämpfer. Er hat schon die Lungenentzündung fast geschafft, das schafft er auch.“',
          rm: '**„Sie kennen meinen Vater doch gar nicht.“** Er dreht den Kopf weg.',
          warum: 'Schneller Trost hilft nicht. Sie lassen keinen Platz für sein Gefühl.' },
        { k: 'C', wert: 0, folge: 9,
          text: '„Auf der Intensivstation dürfen immer nur zwei Personen zu Besuch kommen. Bitte klingeln Sie dort an der Tür.“',
          rm: 'Er schaut kurz hoch. Es sieht so aus, als hätte er Sie nicht gehört.',
          warum: 'Im Schreck kann er keine neuen Informationen aufnehmen. Zuerst braucht er Zeit.' }
      ]
    },
    {
      nr: 9, stufe: 'E', bild: 'traurig',
      text: 'Herr Hartmann wischt sich über die Augen. **„Sie haben mich zweimal angerufen. Und ich bin nicht drangegangen. Was bin ich nur für ein Sohn?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 10, erreicht: ['E'], nurse: ['U'], bild: 'ruhiger',
          text: '„Ich kann gut verstehen, dass Sie sich jetzt Vorwürfe machen. So geht es vielen Angehörigen nach einer solchen Nachricht.“',
          rm: 'Er atmet aus. **„Wirklich?“** Seine Schultern werden lockerer.',
          warum: 'Sie zeigen Verständnis. Er merkt: Mein Gefühl ist normal.' },
        { k: 'D', wert: 1, folge: 11, erreicht: ['E'], nurse: ['R'], bild: 'ruhiger',
          text: '„Sie kommen jeden Tag nach der Arbeit zu ihm. Ich sehe, wie viel Sie für Ihren Vater tun.“',
          rm: 'Er schaut auf die Sporttasche. **„Ich habe ihm seine Fußballzeitung mitgebracht.“** Er lächelt ein bisschen.',
          warum: 'Sie erkennen an, was er für seinen Vater tut. Das stärkt ihn.' },
        { k: 'B', wert: -1, folge: 10,
          text: '„Das bringt jetzt nichts mehr, Herr Hartmann. Sie können es nicht ändern, schauen Sie lieber nach vorne.“',
          rm: '**„Sie haben leicht reden.“** Er verschränkt die Arme.',
          warum: 'Sie wollen das Gefühl schnell wegschieben. Er fühlt sich nicht ernst genommen.' },
        { k: 'C', wert: 0, folge: 10,
          text: '„Bei der Arbeit geht doch fast niemand ans Telefon. Da brauchen Sie sich wirklich nichts zu denken.“',
          rm: '**„Doch, ich denke mir aber etwas.“** Er schaut wieder auf den Boden.',
          warum: 'Gut gemeint, aber Sie reden sein Schuldgefühl weg, statt darauf einzugehen.' }
      ]
    },
    {
      nr: 10, stufe: 'E', bild: 'wuetend',
      text: 'Plötzlich steht Herr Hartmann auf. **„Er war doch hier im Krankenhaus! Warum hat das niemand früher gemerkt?!“**',
      antworten: [
        { k: 'A', wert: 1, folge: 12, erreicht: ['E'], nurse: ['N', 'R'], bild: 'ruhiger',
          text: '„Ich merke, wie wütend Sie sind. Sie setzen sich sehr für Ihren Vater ein. Ihre Frage ist wichtig, stellen Sie sie auch der Ärztin.“',
          rm: 'Er bleibt stehen. Dann setzt er sich wieder. **„Ich habe einfach Angst um ihn.“**',
          warum: 'Sie benennen die Wut und erkennen seinen Einsatz an. Hinter der Wut steckt Angst.' },
        { k: 'B', wert: -1, folge: 12,
          text: '„Moment! Wir haben hier alles richtig gemacht. Das steht alles genau in der Akte, das können Sie gerne nachlesen.“',
          rm: '**„Ihre Akte interessiert mich nicht!“** Er schlägt mit der Hand auf den Tisch.',
          warum: 'Sie rechtfertigen sich. Er hört nur: Meine Angst ist hier egal.' },
        { k: 'C', wert: -1, folge: 12,
          text: '„Bitte beruhigen Sie sich und setzen Sie sich wieder hin. Wenn Sie so laut sind, kann ich nicht mit Ihnen reden.“',
          rm: '**„Ich soll mich BERUHIGEN?!“** Er wird noch lauter.',
          warum: '„Beruhigen Sie sich“ macht die Wut größer. Besser das Gefühl benennen.' },
        { k: 'D', wert: 0, folge: 12,
          text: '„Dazu kann ich Ihnen leider nichts sagen. Für solche Fragen ist bei uns nur die Ärztin zuständig.“',
          rm: 'Er setzt sich wieder hin, aber sein Gesicht bleibt hart.',
          warum: 'Die Ärztin ist für die Ursache zuständig, das stimmt. Aber auf seine Wut gehen Sie nicht ein.' }
      ]
    },
    {
      nr: 11, stufe: 'E', bild: 'traurig',
      text: 'Das Lächeln verschwindet wieder. Herr Hartmann fragt ganz leise: **„Muss er jetzt sterben?“**',
      antworten: [
        { k: 'A', wert: 1, folge: 12, erreicht: ['E'], nurse: ['S'], bild: 'ruhiger',
          text: '„Das weiß ich leider nicht. Um 16 Uhr spricht die Ärztin mit Ihnen. Bis dahin lasse ich Sie nicht allein.“',
          rm: 'Er nickt langsam. **„Danke, dass Sie ehrlich sind.“**',
          warum: 'Sie bleiben ehrlich und bieten Unterstützung an. Über die Aussichten spricht die Ärztin.' },
        { k: 'E', wert: 1, folge: 13, erreicht: ['E'], nurse: ['E'], merke: ['mutter'], bild: 'traurig',
          text: '„Das kann im Moment leider niemand sagen. Was macht Ihnen gerade am meisten Angst?“',
          rm: 'Er überlegt. **„Meine Mutter … Sie ist allein zu Hause. Sie weiß noch gar nichts.“**',
          warum: 'Sie bleiben ehrlich und fragen offen nach. So erfahren Sie, was ihn wirklich belastet.' },
        { k: 'B', wert: -1, folge: 12,
          text: '„Nein, nein! Auf der Intensivstation arbeiten die Besten. Ihr Vater wird bestimmt wieder ganz gesund.“',
          rm: '**„Können Sie mir das versprechen?“** Sie schweigen. Er schaut weg.',
          warum: 'Das ist ein falsches Versprechen. Niemand weiß, ob der Vater wieder gesund wird.' },
        { k: 'C', wert: 0, folge: 12,
          text: '„Solche Fragen darf ich als Pflegefachperson nicht beantworten. Da müssen Sie bis 16 Uhr warten.“',
          rm: '**„Noch eine ganze Stunde …“** Er sinkt auf dem Stuhl zusammen.',
          warum: 'Die Grenze stimmt, aber Sie lassen ihn mit seiner Angst allein.' }
      ]
    },

    /* ---------------- Strategy and Summary ---------------- */
    {
      nr: 12, stufe: 'S2', bild: 'ruhiger',
      text: 'Herr Hartmann holt tief Luft. **„Und was passiert jetzt?“**',
      antworten: [
        { k: 'A', wert: 1, folge: [{ wenn: 'bereit', nach: 'ende:besuch' }, { nach: 'ende:offen' }], erreicht: ['S2'], nurse: ['S'], bild: 'ruhiger',
          text: '„Ich fasse kurz zusammen: Ihr Vater lebt und liegt auf der Intensivstation. Ich bringe Sie jetzt hin. Um 16 Uhr kommt die Ärztin zu Ihnen.“',
          rm: 'Er nimmt seine Tasche. Sie geben ihm noch die Telefonnummer der Station.',
          warum: 'Sie fassen zusammen, nennen den nächsten Schritt und begleiten ihn.' },
        { k: 'B', wert: 0, folge: 'ende:offen',
          text: '„Die Intensivstation ist im dritten Stock, gleich rechts neben dem Aufzug. Ich wünsche Ihnen und Ihrem Vater alles Gute!“',
          rm: 'Er bedankt sich und geht allein zum Aufzug.',
          warum: 'Freundlich, aber ohne Zusammenfassung und ohne Begleitung. Er weiß nicht, wann er mit wem sprechen kann.' },
        { k: 'C', wert: -1, folge: 'ende:offen',
          text: '„Jetzt müssen Sie erst einmal abwarten. Ich muss leider weiter, die anderen Patienten brauchen mich auch.“',
          rm: 'Die Tür fällt zu. Herr Hartmann sitzt allein im Raum.',
          warum: 'Das Gespräch endet plötzlich. Er ist allein und weiß nicht, wie es weitergeht.' }
      ]
    },
    {
      nr: 13, stufe: 'S2', bild: 'traurig',
      text: '**„Sie hat selbst ein schwaches Herz. Wie soll ich ihr das nur sagen?“** Herr Hartmann dreht das Handy in seiner Hand.',
      antworten: [
        { k: 'A', wert: 1, folge: [{ wenn: 'bereit', nach: 'ende:familie' }, { nach: 'ende:offen' }], erreicht: ['S2'], nurse: ['S'], bild: 'ruhiger',
          text: '„Das planen wir zusammen. Zuerst bringe ich Sie zu Ihrem Vater. Um 16 Uhr kommt die Ärztin. Wer könnte danach bei Ihrer Mutter sein?“',
          rm: '**„Meine Schwester. Die wohnt gleich nebenan.“** Er atmet auf und schreibt ihr eine Nachricht.',
          warum: 'Sie nennen klare nächste Schritte und suchen mit ihm nach Unterstützung.' },
        { k: 'B', wert: -1, folge: 'ende:offen',
          text: '„Dann sagen Sie es ihr lieber gar nicht. Die Aufregung ist für Ihre Mutter mit ihrem Herzen viel zu gefährlich.“',
          rm: '**„Ich soll meine Mutter anlügen?“** Er steckt das Handy weg.',
          warum: 'Ein schneller Ratschlag, der die Familie belastet. Die Mutter hat ein Recht auf die Wahrheit.' },
        { k: 'C', wert: 0, folge: 'ende:offen',
          text: '„Sie finden bestimmt die richtigen Worte. Sie kennen Ihre Mutter ja viel besser als ich. Alles Gute für Sie!“',
          rm: 'Er nickt, aber er sieht nicht überzeugt aus.',
          warum: 'Nett gemeint, aber Sie lassen ihn mit der Aufgabe allein. Es fehlen die nächsten Schritte.' }
      ]
    },
    {
      nr: 14, stufe: 'S1', bild: 'erschrocken',
      text: 'Im Flur schiebt ein Kollege ein Bett vorbei. Zwei Besucher bleiben stehen und hören zu. **„Können wir bitte woanders reden?“**, fragt Herr Hartmann.',
      antworten: [
        { k: 'A', wert: 1, folge: 5, merke: ['raum'], erreicht: ['S1'], bild: 'erschrocken',
          text: '„Natürlich, Entschuldigung. Hier ist ein freier Raum. Ich bin Pflegefachperson auf dieser Station und habe jetzt Zeit für Sie.“',
          rm: 'Sie schließen die Tür. Herr Hartmann setzt sich. Endlich ist es ruhig.',
          warum: 'Sie holen nach, was am Anfang gefehlt hat: ein ruhiger Ort, Zeit und Ihre Vorstellung.' },
        { k: 'B', wert: -1, folge: 5,
          text: '„Es dauert wirklich nicht lange. Die Räume sind gerade alle belegt, und ich habe auch nur fünf Minuten Zeit.“',
          rm: '**„Fünf Minuten?“** Er schaut zu den Besuchern und spricht nicht weiter.',
          warum: 'Eine schlimme Nachricht braucht Zeit und einen geschützten Ort. Er fühlt sich wie eine Störung.' },
        { k: 'C', wert: 0, folge: 5,
          text: '„Wir gehen ein Stück zur Seite, hier ans Fenster. Ich spreche leise, dann hört uns niemand zu.“',
          rm: 'Sie stehen jetzt am Fenster. Im Flur klingelt schon wieder ein Telefon.',
          warum: 'Etwas besser, aber es bleibt laut und öffentlich. Er kann sich nicht setzen.' }
      ]
    }
  ],

  enden: {
    besuch: {
      titel: 'Sie begleiten den Sohn zu seinem Vater',
      bild: 'besuch',
      text: 'Sie gehen zusammen auf die Intensivstation. Tobias Hartmann setzt sich ans Bett und nimmt die Hand seines Vaters. Um 16 Uhr kommt die Ärztin. Später sagt er zu Ihnen: **„Danke, dass Sie sich Zeit genommen haben.“**',
      gut: true
    },
    familie: {
      titel: 'Die Familie ist nicht allein',
      bild: 'besuch',
      text: 'Sie bringen Tobias Hartmann zu seinem Vater. Seine Schwester fährt zur Mutter und bleibt bei ihr. Am Abend sind alle drei da. Er sagt zu Ihnen: **„Ich wusste gar nicht, wo ich anfangen soll. Sie haben mir geholfen.“**',
      gut: true
    },
    offen: {
      titel: 'Es hat etwas gefehlt',
      bild: 'verschlossen',
      text: 'Tobias Hartmann sitzt allein vor der Intensivstation. Er hat noch viele Fragen. Später sagt er zu der Ärztin: **„Ich weiß gar nicht richtig, was los ist. Niemand hat mir das in Ruhe erklärt.“**',
      hinweis: 'Schauen Sie in der Liste nach, welcher Schritt gefehlt hat. Dann versuchen Sie es noch einmal.',
      gut: false
    },
    abbruch: {
      titel: 'Herr Hartmann bricht das Gespräch ab',
      bild: 'verschlossen',
      text: '**„Es reicht. Ich suche mir jemanden, der mir richtig hilft.“** Er nimmt seine Tasche und geht.'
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
    treppe: 'SPIKES',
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
    pruefTitel: 'Ihr Gespräch mit SPIKES',
    nurseTitel: 'Ihre NURSE-Elemente',
    nurseText: '{x} von 5 benutzt – für ein gutes Ende brauchen Sie mindestens {y}.',
    zurueckKnopf: '← Zurück zur Auswahl',
    vorschau: 'Vorschau für Lehrkräfte: ohne Namen, es wird nichts gesendet.'
  }
};

// Für die Beamer-Ansicht (lehrer.js): jede Szene wie eine „Karte“ mit ihren Antworten
INHALTE.w7dialog.karten = INHALTE.w7dialog.knoten.map(function (n) {
  return {
    nummer: n.nr,
    text: n.text,
    antworten: n.antworten.map(function (a) { return { kuerzel: a.k, text: a.text, wert: a.wert, warum: a.warum }; })
  };
});
