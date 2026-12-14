BOULE 2026–2027 – Erweiterungspaket (Test-/Einrichtungsversion)
==============================================================

WICHTIG
-------
Dieses Paket ist eine technische Grundlage, keine bereits fertig eingerichtete
Live-Verwaltung. Die bisherige Website bleibt unverändert, bis du diese Version
bewusst veröffentlichst. Vor dem produktiven Einsatz muss die Einrichtung
vollständig abgeschlossen und getestet sein.

Enthalten
---------
- public/: bisherige App-Dateien und Daten aus dem hochgeladenen Prototyp
- worker.js: API für öffentliche Daten und geschützte Admin-Speicherung
- migrations/0001_init.sql: D1-Datenbanktabelle
- wrangler.toml: Cloudflare-Konfiguration mit Platzhaltern
- Cloudflare Access schützt die Admin-Routen; kein Passwort ist im Code hinterlegt.

Voraussetzungen
---------------
Node.js/npm und Wrangler. Die Einrichtung ist am Computer deutlich einfacher
als auf einem iPhone/iPad.

Einrichtung (nicht direkt aus dem ZIP im Browser hochladen)
-----------------------------------------------------------
1. Cloudflare Dashboard > Workers & Pages > D1 SQL Database > Create database.
   Name: boule-app. Kopiere die erzeugte Database ID.
2. Ersetze in wrangler.toml HIER_D1_DATABASE_ID_EINTRAGEN durch diese ID.
3. Lege in Cloudflare Zero Trust / Access eine Self-hosted Application an,
   die mindestens /api/admin/* schützt. Erlaube ausschließlich
   micha3l.gr3ll@gmail.com und verwende One-time PIN per E-Mail.
   Für die Admin-Seite selbst kannst du zusätzlich /admin* schützen.
4. Trage in wrangler.toml ACCESS_TEAM_DOMAIN (z.B. teamname.cloudflareaccess.com)
   und ACCESS_AUD (Audience Tag der Access-Anwendung) ein.
5. Lokal im Projektordner:
      npm install
      npx wrangler d1 migrations apply boule-app --remote
      npx wrangler deploy
6. Erst nach erfolgreichem Test die Worker-Domain/Custom Domains für
   boule-lehe-spaden.de und www.boule-lehe-spaden.de zuordnen.

Sicherheits-/Funktionshinweise
------------------------------
- Der Worker prüft die Cloudflare-Access-JWT-Signatur und Audience, nicht nur
  einen frei manipulierbaren E-Mail-Header.
- Der einzige zugelassene Admin ist zunächst micha3l.gr3ll@gmail.com.
- Die zweite Admin-Adresse ist absichtlich noch nicht freigeschaltet.
- Der erste GET /api/data initialisiert die D1-Zeile aus public/data.json.
- Admin-Speichern ersetzt den gesamten JSON-Datenbestand. Vor Änderungen
  daher eine Sicherung exportieren.
- Das Admin-Formular ist ein JSON-Editor als sichere erste technische Stufe,
  noch keine komfortable Tabellenmaske für einzelne Punktwerte.
- Termine, Gewinner, Mitteilungen und Ergebnisse sind im bisherigen Datensatz
  enthalten; Mitteilungen haben derzeit noch keine Datenstruktur im Quell-JSON.
- PWA-Service Worker/Cache muss nach Veröffentlichung ggf. aktualisiert werden.
- Vor Livegang testen: öffentlicher GET, nicht angemeldeter Admin (401),
  zugelassener Admin (200), Speichern, Ranglisten-Neuberechnung.
