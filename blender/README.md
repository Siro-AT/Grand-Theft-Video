# Studio 8501 · Blender-Studie

Öffne **Studio8501.blend** in Blender 4.3.2 oder neuer. Die eingebetteten Bilder erlauben das Arbeiten ohne Netzwerk. Die Datei startet in der Kameraansicht mit vereinfachter Materialanzeige. Für das fertige Bild F12 drücken. Für eine andere Ansicht in der Sammlung „01 Kameras“ eine Kamera auswählen und mit Strg + Nummernblock 0 aktivieren.

| Datei | Kamera | Brennweite |
| --- | --- | --- |
| View0.png | Eingang | 16 mm |
| View1.png | Schnitt | 25 mm |
| View2.png | Optik | 45 mm |
| View3.png | Lounge | 25 mm |

Maßstab 1 Blender-Einheit = 1 m. Der Raum misst 8 × 7 m bei 3,2 m Höhe. Die Szene ist eine Interpretation der Beschreibung. Für den Vergleich mit dem spielbaren Prototyp wurde der Grundriss beibehalten. Die PNGs sind Cycles-Renderings der Umgebung ohne Julian und Spieloberfläche. Das Spiel bleibt separat als Version 8 verfügbar.

## Austausch

Studio8501.glb ist der statische Export für die weitere Arbeit mit anderen 3D-Werkzeugen. Im Unreal Editor kann die Datei über den glTF-Import für Szenen eingelesen werden. Danach zuerst die Raumbreite von 800 cm prüfen. Lichtstärken, Schrift, Bildschirmmaterialien, Normalen, transparente Flächen und Kameras im Zielsystem kontrollieren. Für die Spielfassung Kollisionskörper, Interaktionen und Spielfigur einrichten. Die Cycles-Lichtberechnung ist nicht im GLB enthalten. Flächenlichter und prozedurale Materialknoten werden über glTF nur eingeschränkt übertragen. Der Rückimport wurde in Blender geprüft. In der Cloud gab es keinen Unreal Editor.

## Nachbauen

Die Datei layout.glb ist die Ausgangsgeometrie des Browserprojekts vor dem Blender-Umbau. Sie ist für den Neuaufbau enthalten. Wer die Browsergeometrie selbst ändern will, startet im Spielprojekt nach npm ci den Befehl npm run dev und öffnet /blender/export.html auf der lokalen Vite-Adresse. Dort layout.glb herunterladen und im Ordner blender ablegen.

Die folgenden Befehle im übergeordneten Projektordner erzeugen die Szene und den Export neu und überschreiben gleichnamige Dateien. Eigene Änderungen an der Blender-Datei vorher separat sichern.

```sh
VIEWS=0123 PCT=80 SPP=18 OIDN=/pfad/zu/oidnDenoise blender -b -t 4 --python-exit-code 1 --python blender/studio.py
blender -b blender/Studio8501.blend -t 4 --python-exit-code 1 --python blender/transfer.py
```

Der externe Filter [Open Image Denoise 2.3.3](https://github.com/RenderKit/oidn/releases/tag/v2.3.3) verarbeitet die lineare Farbausgabe, die Albedo und die Normalen. Ohne OIDN-Variable werden die PNGs direkt aus Blender ohne Filter geschrieben. Der gespeicherte Blender-Stand nutzt 128 Samples bei 1440 × 810. Für die mitgelieferten Bilder wurden 18 Samples bei 1152 × 648 und der externe Filter verwendet. Bei einer offiziellen Blender-Installation mit integriertem Denoiser lässt sich die Rauschreduzierung für eigene Renderings direkt in den Rendereigenschaften aktivieren.

Die Quellen und Lizenzhinweise stehen in ASSETS.md und THREE-LICENSE.txt und zusätzlich im Texteditor der Blender-Datei.
