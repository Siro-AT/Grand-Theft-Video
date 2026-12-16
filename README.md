# Grand Theft Video · Studio 8501

Ein kleines 3D-Spiel über einen Filmemacher in Lieboch. Ein Auftrag, zwei Takes. Alle Daten bleiben im Browser.

## Spielen

Die eigenständige Datei **Studio8501.html** in einem aktuellen Desktop-Browser mit WebGL 2 und aktiver Grafikbeschleunigung öffnen. Falls der Browser lokale Dateien sperrt, im Projekt mit Node.js 22 oder 24 und npm starten.

```sh
npm ci
npm run dev
```

Die im Terminal angezeigte Adresse öffnen (standardmäßig http://localhost:3000). Für die Produktionsversion `npm run build` und dann `npm run preview` ausführen. Beim Build entsteht auch `dist/Studio8501.html` mit eingebettetem JavaScript, CSS und Lizenztext.

## Steuerung

| Eingabe | Aktion |
| --- | --- |
| Klick ins Spiel | Start und Maus einfangen |
| WASD | Relativ zur Blickrichtung gehen |
| V halten | Porträtansicht beim Erkunden. Mit der Maus um Julian schwenken. |
| Maus | Umsehen, im Sucher schwenken. Ohne Maussperre ziehen oder Pfeiltasten nutzen |
| E | Am Schnittplatz das Briefing lesen, danach das Rig vom Nebentisch holen |
| Eingabe | Bestätigen, nach Fehler erneut versuchen oder nach Abschluss neu starten |
| C | Sucher öffnen oder senken |
| Q / X oder Mausrad | Aus- bzw. einzoomen (18–200 mm) |
| F | Vor der Aufnahme einmal auf das Objektiv ausrichten |
| R | Aufnahme starten, nochmals drücken zum Stoppen |
| P / Escape | Pause und Mausfreigabe. Pause bricht laufende Aufnahmen ab |

**Tipp** – Vom Eingang links am Rig vorbei zur Lücke zwischen Stuhl und Rig gehen. Nach dem Aufnehmen des Rigs rechts zum Tisch schauen. Im Sucher zeigt der Prozentwert die projizierte Höhe des Objektivs. Für die Halbtotale rund 11–29 %, für das Detail 38–79 % anstreben. Die Bildränder frei halten. Wenn die Softbox stört, die Position wechseln. Erst bei grünem Hinweis R drücken, mindestens vier Sekunden stillhalten und mit R stoppen.

## Umsetzung und Grenzen

- Ein zusammenhängendes 8 × 7 m großes Studio. Grundriss und Einrichtung sind eine freie Interpretation der Beschreibung. Die Tür hat einen kurzen begehbaren Vorraum. Es gibt keine Außenwelt.
- Julian nutzt das MakeHuman-Skelett mit 163 Knochen. Kopf, Hals und Hände werden per Skinning verformt. Hemd, Jeans und Schuhe sind ebenfalls an das Skelett gebunden. Die Materialien kombinieren berechnete Faltenschattierung mit Gewebenormalen. Der Gang kombiniert Motion Capture aus der CMU-Datenbank mit zweigliedriger IK auf ebenem Boden. Die Finger haben eine vorbereitete Griffpose. Die Figur ist eine stilisierte Annäherung an das Porträt.
- Die Brennweite steuert den vertikalen Bildwinkel bei 24 mm Sensorhöhe. 24 projizierte Randpunkte liefern den Bildausschnitt. Fünf Sichtstrahlen prüfen Verdeckung. Bewegung, Positionsänderungen im Bild und Dauer fließen in die Wertung ein. Das Spiel zeigt das Schlussbild jedes akzeptierten Takes beim Abschluss. Die Standbilder bleiben nur bis zum Neustart im Speicher. Keine Videoaufzeichnung, Audioausgabe oder Speicherung des Spielfortschritts.
- Tiefenbasierte Umgebungsverdeckung und Farbkorrektur im Renderdurchlauf. Dynamische Schatten beim Erkunden, statische Schatten im Sucher, vereinfachte Kollisionskörper. An Engstellen rückt die Kamera vor und blendet Julian bei Bedarf aus. Am besten im Querformat mit Hardwarebeschleunigung spielen.

## Quellen

Externe Modelle, Texturen, Lizenzen und Änderungen sind in [ASSETS.md](ASSETS.md) aufgeführt. Die übrigen Modelle und Grafiken entstehen im Spielcode. Julians Porträt diente als Referenz und ist nicht im Spiel enthalten. Die PNGs in screenshots/ sind Browseraufnahmen.

[Three.js r180](https://github.com/mrdoob/three.js/tree/r180) einschließlich RoundedBoxGeometry unter MIT, siehe THREE-LICENSE.txt. [Vite](https://github.com/vitejs/vite) unter MIT dient als Entwicklungs- und Build-Werkzeug. Versionen in package-lock.json. Die Lizenz der Bibliothek gilt ausschließlich für ihre Bestandteile.

## Bewegungsprüfung

Nach `npm ci` prüft `node tools/check-gait.mjs` die Gelenkwinkel über den Schleifenübergang, den Bodenkontakt und die Hubhöhe beider Sohlen am ebenen Studioboden. Die Prüfung umfasst 650 Abtastungen pro Bein. Sie prüft die Pose rechnerisch und erfasst keine Überschneidungen von Kleidung oder Requisiten.

Für die seitliche Bewegungsstudie wurde Julian bei feststehender Testkamera über 50 Simulationsschritte von jeweils 50 ms aufgenommen. Die Wiedergabe mit 20 Bildern pro Sekunde zeigt das Bewegungstempo. Sie ist kein Bildratentest der Cloud-Maschine.

## Porträt in Version 8

Im freien Raum V halten und die Maus seitlich bewegen. Das dreht die Ansicht um Julian. Beim Loslassen folgt die Kamera wieder der normalen Spielansicht. Die Haarsträhnen sind fest am Kopf verankert. Die Vergleichsbilder im Ordner screenshots/ mit den Präfixen Vorher und Nachher wurden in Chromium über eine fest positionierte Testkamera aus der 3D-Szene gerendert.

## Version 9 · Spiel mit Blender-Studio

Das Spiel lädt die vollständige Umgebung aus `blender/Studio8501.glb`. Im Browser sind Licht, Schatten, Reflexionen und Raumverdeckung für WebGL eingerichtet. Die offline berechneten Cycles-Bilder sind im Spiel keine Hintergrundbilder. Die Kameras aus Blender bleiben in der Arbeitsdatei. Beim Spielen werden ausschließlich die Third-Person-Kamera und der Sucher verwendet.

Die Arbeitsdatei und der Weg zum Re-Export sind in [blender/README.md](blender/README.md) beschrieben. Beim Ändern der Szene die Objektnamen Rig, Cine 85, Fokusring, Fokusring.001, Frontlinse, Couchtisch und Opalglas beibehalten. `room.js` verbindet sie mit den Spielmechaniken. Die meisten Kollisionsflächen und Interaktionspunkte sind auf den Grundriss abgestimmt und müssen bei einem Umbau mit angepasst werden. `studio.js` und `materials.js` dienen noch dem optionalen Export des früheren Grundrisses.

Für einen lokalen Test der Einzeldatei im entpackten Ordner `python -m http.server 8080 --bind 127.0.0.1` ausführen und http://127.0.0.1:8080/Studio8501.html aufrufen. Ein Desktop mit aktivierter Hardwarebeschleunigung wird empfohlen.

Der optionale Integrationstest benötigt Python mit Playwright und Chromium sowie den laufenden Vite-Entwicklungsserver. Im Projektordner `python tools/check-studio.py` ausführen. GTV_URL setzt die Serveradresse, CHROMIUM den Pfad zur ausführbaren Datei. Der Test ersetzt den automatischen Bildtakt im Testbrowser durch 20-ms-Schritte, nutzt die Spielsteuerung und rendert ausgewählte Ansichten. Die Dauer der Takes wird weiterhin in Echtzeit gemessen. Die Aufnahmen werden im Ordner screenshots/v9 abgelegt.
