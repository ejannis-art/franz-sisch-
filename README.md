# Salut! – Französisch-Trainer 🇫🇷

Eine responsive Lernwebsite zum Üben von Französisch auf dem Niveau der 8. Klasse Gymnasium (Bayern), orientiert an **Découvertes 3**.

## Funktionen

- Wechsel zwischen Vokabel- und Grammatiktraining
- Unité-Auswahl (Unité 1 ist mit den bereitgestellten Buchseiten befüllt)
- Lernkarten in beide Übersetzungsrichtungen
- Multiple-Choice-Vokabelquiz
- Grammatikaufgaben mit direkter Rückmeldung
- Probe-Tests mit Lückentexten, automatischer Auswertung und Lösungshinweisen
- Merkkasten zu Verb + Infinitiv mit **de**, **à** und ohne Präposition sowie zur Verneinung
- Responsive Darstellung für Tablet, Smartphone und Desktop

## Lokal starten

Es werden keine Pakete oder Build-Schritte benötigt. Einfach die Datei index.html im Browser öffnen. Alternativ einen lokalen Webserver starten:

```bash
python -m http.server 8000
```

Danach http://localhost:8000 öffnen.

## Mit GitHub Pages veröffentlichen

1. Im Repository **Settings → Pages** öffnen.
2. Unter **Build and deployment** die Quelle **Deploy from a branch** wählen.
3. Branch **main**, Ordner **/(root)** auswählen und speichern.
4. Nach dem Deployment ist die Website über die angezeigte GitHub-Pages-Adresse erreichbar.

## Lerninhalte ergänzen

Die Vokabeln und Grammatikaufgaben stehen in der Datei data.js unter window.FRENCH_DATA.units. Für weitere Unités kann dort ein weiterer Eintrag ergänzt werden. Unité 2 und 3 sind bewusst noch nicht mit erfundenen Buchinhalten gefüllt.

## Hinweis

Dieses private Lernprojekt ist nicht mit dem Klett Verlag verbunden. Die Lerninhalte wurden anhand der vom Nutzer bereitgestellten Buchseiten für den persönlichen Lerngebrauch zusammengestellt.
