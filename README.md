# SAM Händlerportal (historischer Prototyp)

React-/JavaScript-Frontend für Händlerdaten, Stempelkarten und Statistiken mit einer lokalen Express-/MySQL-API. Die Anwendung stammt aus 2023 und ist ein Entwicklungsprototyp.

## Sicherheitsstatus

Die zuvor hartcodierten Datenbank-Zugangsdaten und PayPal-Client-Secrets wurden aus dem aktuellen Quellstand entfernt. **Bereits veröffentlichte Werte bleiben in der Git-Historie und müssen beim Anbieter deaktiviert beziehungsweise ersetzt werden.** Diese Änderung rotiert keine Zugangsdaten und schreibt die Historie nicht um.

**PayPal-Checkout ist deaktiviert.** Der Browser fordert keine OAuth-Tokens mehr an, enthält kein PayPal-Client-Secret und startet keine Zahlungen. Die frühere Route `POST /api/updateabo/` antwortet immer mit HTTP 503 und ändert keine Daten. Eine spätere Integration benötigt serverseitige Secretverwaltung, verifizierte Firebase-ID-Tokens, Händlerzuordnung, unabhängige Prüfung von Plan und Subscription beim Anbieter sowie verifizierte Webhooks. Eine Client-Angabe allein darf kein Abo aktivieren oder ein fremdes Abo kündigen.

Die übrigen historischen Datenendpunkte benötigen weiterhin Authentifizierung, Objektberechtigungen und weitere Absicherung. Der lokale Server bindet deshalb ausschließlich an `127.0.0.1`. **Nicht öffentlich hosten oder per Reverse-Proxy freigeben**, bevor diese Punkte behoben sind. Auch bestehende Dependency-Auditbefunde bleiben gesondert zu bearbeiten.

## Architektur und Funktionen

- `sam-web/src/`: React 18, React Router, Firebase-Anmeldung, Händler-/Stempelkartenoberflächen, Chart.js-Statistiken.
- `sam-web/api/index.js`: Express-Endpunkte für eine bestehende MySQL-Datenbank.
- `sam-web/api/database.js`: verpflichtende Datenbankkonfiguration aus Server-Umgebungsvariablen; kein Default-Passwort und kein automatischer Fallback auf alte Daten.
- `sam-web/src/mydatabase.js`: Kompatibilitätsentrypoint für den lokalen Server; enthält keine zweite Datenbankkonfiguration.

Aktuelle eigene Screenshots und ein vollständiges Datenbankschema zur Neuinstallation fehlen. Das Projekt kann deshalb nicht als vollständig vorkonfigurierte Demo mit Datenbank geklont werden.

## Lokal starten

Benötigt werden Node.js 20.6 oder neuer und npm. Die validierten Befehle verwenden Node.js 24. Die alte QR-Reader-Abhängigkeit hat veraltete React-Peer-Anforderungen; bis zu ihrer gesonderten Ablösung ist die Installationsoption unten erforderlich.

```powershell
cd sam-web
npm.cmd ci --legacy-peer-deps --ignore-scripts
Copy-Item .env.example .env
```

In `.env` ausschließlich Werte für eine eigene Entwicklungsumgebung eintragen. Die Beispieldatei enthält absichtlich keine verwendbaren Zugangsdaten. Die Anwendung zeigt ohne vollständige öffentliche Firebase-Konfiguration einen Einrichtungshinweis und initialisiert keinen Firebase-Client.

`REACT_APP_FIREBASE_*` sind öffentliche Firebase-Webkonfigurationswerte. Alle `REACT_APP_*`-Werte landen im Browserbundle. **Dort gehören keine Datenbank-Passwörter, Service-Account-Schlüssel, OAuth-Client-Secrets oder privaten Tokens hinein.** Firebase-Regeln und API-Key-Restriktionen im eigenen Projekt separat konfigurieren.

Die optionale Adresssuche verwendet `OPENCAGE_API_KEY` ausschließlich im lokalen Server. Ohne eigenen Server-Key liefert sie HTTP 503 und sendet keine Provideranfrage. Der frühere OpenCage-Key im Browsercode wurde entfernt; auch dieser veröffentlichte Wert darf nicht wiederverwendet werden. Die Suchroute ist nur für die lokale Entwicklung vorgesehen und benötigt vor öffentlicher Freigabe Authentifizierung und ein Rate-Limit.

Für das Frontend:

```powershell
npm.cmd start
```

Für die API in einem zweiten Terminal, nach Konfiguration einer eigenen bestehenden MySQL-Entwicklungsdatenbank:

```powershell
npm.cmd run start:api
```

Die API verweigert den Start, wenn erforderliche Serverwerte fehlen. Das Frontend verwendet weiterhin die historische lokale API-Adresse `http://localhost:3001`. Die API bietet keinen vollständigen produktionsfähigen Berechtigungsschutz.

## Prüfen und bauen

```powershell
npm.cmd run test:api
npm.cmd test -- --watchAll=false --runInBand
npm.cmd run build
```

Die API-Sicherheitstests verwenden eine simulierte Datenbank und einen kurzlebigen Loopbackserver. Sie prüfen fehlende Konfiguration, Portvalidierung und die gesperrte Aboänderung. React-Tests prüfen den Einrichtungshinweis und deaktivierte Zahlungen. Keine realen Datenbank-, Firebase- oder PayPal-Zugangsdaten werden für diese Tests benötigt.

Der Build hat weiterhin bekannte Lint-/Accessibility-Warnungen in älteren Komponenten. Erfolgreiche Kompilierung beweist keinen funktionierenden Gesamtfluss mit Datenbank oder externen Diensten. Nach Code- und Dependencyänderungen `npm.cmd audit` erneut prüfen; keine ungeprüften Major-Updates durchführen.
