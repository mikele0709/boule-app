# Boule-Web-App – Prototyp

Dies ist ein erster, mobil optimierter Web-App-Prototyp mit den Daten aus:
`Boule 2026-2027_App – Kopie.xlsm`

## Enthalten
- Einzelergebnisse als Rangliste mit Datumsspalten und Summe
- Mannschaftsergebnisse als separate Rangliste
- Terminübersicht aus den Datumsüberschriften
- Clubmeister-Chronik aus „Galerie der Clubmeister“
- Statistik: durchschnittliche Punkte je Teilnahme (nur Einzel)
- PWA-Grundgerüst für „Zum Startbildschirm hinzufügen“

## Wichtige Hinweise
- Die Quelldatei enthält ein Blatt namens **„Boule 2025-2026“**. Die dortigen Datumsüberschriften reichen vom **07.10.2026 bis 29.09.2027**. Deshalb zeigt dieser Prototyp die Saison als **2026–2027** an, ohne die Quelldatei umzubenennen.
- Die alte Spielzeiten werden nicht in die Ergebnisansichten übernommen. Die Clubmeister-Chronik wird separat angezeigt, weil sie als gewünschte Gewinnerliste enthalten ist.
- „x“ wird als Nichtteilnahme behandelt und nicht in den Punktedurchschnitt eingerechnet. Numerische Werte einschließlich 0 zählen als Teilnahme.
- Dies ist ein **Frontend-Prototyp**. Die beiden Administratorzugänge, sichere Anmeldung, Bearbeiten/Speichern von Daten, Cloud-Synchronisierung und Veröffentlichung auf einer Domain benötigen noch einen Server und eine Datenbank. Die Admin-Funktion ist daher noch nicht aktiv.
- Die Termine wurden aus den Datumsspalten der Excel-Datei abgeleitet. Uhrzeiten und Veranstaltungsorte sind in diesen Tabellenzellen nicht hinterlegt.

## Lokal testen
Für PWA-Funktionen muss die App über HTTPS oder einen lokalen Webserver geöffnet werden. Im Ordner kann z. B. `python -m http.server 8000` ausgeführt werden und anschließend `http://localhost:8000` geöffnet werden.

## Veröffentlichung
Den gesamten Ordnerinhalt auf einen HTTPS-Webserver hochladen. Für echte Administratorrechte und Datenaktualisierung muss vor dem produktiven Einsatz ein Backend ergänzt werden.
