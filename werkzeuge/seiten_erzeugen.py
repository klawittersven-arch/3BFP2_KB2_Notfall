"""Erzeugt die Übungsseiten docs/ab1a.html … docs/ab2c.html und die Lehrerseiten (je Klasse und AB) aus Vorlagen,
dazu die Beamer-Seiten der Fall-Einführung „Zeitlupe“ (lehrer-3bfp2-1-fall.html, lehrer-3bfp2-2-fall.html).
Aufruf: python3 werkzeuge/seiten_erzeugen.py   (nur nötig, wenn eine Übung dazukommt)
Die Dialog-Spiele safer.html (raum ab4) und w7dialog.html (raum kb2w7) haben eigene Seiten und werden hier nicht erzeugt –
nur ihre Lehrerseiten."""
from pathlib import Path

DOCS = Path(__file__).resolve().parent.parent / "docs"
IDS = ["ab1a", "ab1b", "ab2a", "ab2c", "ab3a", "kb2ab02", "kb2ab03", "kb2ab04", "kb2ab05", "kb2ab06", "kb2ab07", "kb2ab08", "kb2ab09", "w7feedback", "w5tresor", "w5weiche"]
ABS = {"ab1": "KB II – Menschen im Notfall", "ab2": "KB II – Psychologische Erste Hilfe",
       "ab3": "KB II – Informationen geben in Krisen",
       "ab4": "KB II – Krisenintervention nach dem SAFER-Modell",
       "kb2w1": "KB II", "kb2w2": "KB II", "kb2w3": "KB II", "kb2w4": "KB II", "kb2w5": "KB II – Notfalleinwilligung", "kb2w7": "KB II"}
# zusätzliche Inhalte-Dateien je Raum (z. B. das Dialog-Spiel „Das SAFER-Gespräch“ in raum ab4)
EXTRA = {"ab4": ["safer-inhalte.js"], "kb2w7": ["w7dialog-inhalte.js"]}
KLASSEN = {"k1": ("3BFP2/1", "3bfp2-1"), "k2": ("3BFP2/2", "3bfp2-2")}

VORLAGE = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#25434B">
<meta name="referrer" content="no-referrer">
<title>KB II – Notfallsituationen</title>
<link rel="stylesheet" href="style.css">
</head>
<body data-uebung="{id}">
<header class="kopf">
  <p class="kopfzeile" id="kopfzeile"></p>
  <h1 id="titel"></h1>
</header>
<div class="fortschritt" role="status">
  <span id="fortschritt-text"></span>
  <span class="fortschritt-spur" aria-hidden="true"><span class="fortschritt-balken" id="fortschritt-balken"></span></span>
</div>
<main class="inhalt">
  <div id="name-bereich" class="name-bereich" hidden></div>
  <div id="uebung-teil">
    <p class="name-zeile" id="name-zeile" hidden></p>
    <p class="anweisung" id="anweisung"></p>
    <div id="hilfe-platz"></div>
    <div id="karten"></div>
    <div id="merksatz-bereich" hidden></div>
    <button type="button" class="knopf knopf-zweit" id="noch-einmal"></button>
  </div>
</main>
<noscript><p class="inhalt">Bitte aktivieren Sie JavaScript, um die Übung zu bearbeiten.</p></noscript>
<script src="einstellungen.js"></script>
<script src="inhalte.js"></script>
<script src="anmeldung.js"></script>
<script src="app.js"></script>
</body>
</html>
"""

LEHRER = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>{titel} · Fortschritt</title>
<link rel="stylesheet" href="lehrer.css">
</head>
<body data-raum="{raum}">
<header class="l-kopf">
  <h1>{titel}</h1>
  <p id="l-status" class="l-status" role="status"></p>
</header>
<main id="l-inhalt" class="l-inhalt"></main>
<footer class="l-fuss" id="l-fuss"></footer>
<script src="einstellungen.js"></script>
<script src="inhalte.js"></script>
{extra}<script src="lehrer.js"></script>
</body>
</html>
"""

FALL_LEHRER = """<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>{titel} · KB II – Reanimation und nicht nur ich war hilflos</title>
<link rel="stylesheet" href="lehrer.css">
<link rel="stylesheet" href="lehrer-fall.css">
</head>
<body data-raum="{raum}">
<header class="l-kopf">
  <h1>{titel} · KB II – Reanimation und nicht nur ich war hilflos</h1>
  <p id="l-status" class="l-status" role="status"></p>
</header>
<main id="z-buehne" class="z-buehne"></main>
<footer class="l-fuss" id="l-fuss"></footer>
<nav class="z-steuer" id="z-steuer" aria-label="Steuerung"></nav>
<script src="einstellungen.js"></script>
<script src="fall-inhalte.js"></script>
<script src="lehrer-fall.js"></script>
</body>
</html>
"""

for i in IDS:
    (DOCS / f"{i}.html").write_text(VORLAGE.replace("{id}", i), encoding="utf-8")
lehrerseiten = []
for kk, (kname, kdatei) in KLASSEN.items():
    for ab, titel in ABS.items():
        datei = f"lehrer-{kdatei}-{ab}.html"
        extra = "".join(f'<script src="{d}"></script>\n' for d in EXTRA.get(ab, []))
        (DOCS / datei).write_text(LEHRER.replace("{raum}", f"{kk}-{ab}").replace("{titel}", f"{kname} · {titel}").replace("{extra}", extra), encoding="utf-8")
        lehrerseiten.append(datei)
for kk, (kname, kdatei) in KLASSEN.items():
    datei = f"lehrer-{kdatei}-fall.html"
    (DOCS / datei).write_text(FALL_LEHRER.replace("{raum}", f"{kk}-fall").replace("{titel}", kname), encoding="utf-8")
    lehrerseiten.append(datei)
print("ok:", ", ".join(IDS), "+ Lehrerseiten", ", ".join(lehrerseiten))
