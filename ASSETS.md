# Studio 8501 · Materialien und Modelle

Die mitgelieferten Dateien stammen aus folgenden Quellen. Alle Anpassungen erfolgen zur Laufzeit. Die Namen der Urheber bezeichnen die jeweilige Arbeit am Asset und keine Beteiligung am Spiel.

- [GlamVelvetSofa](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/GlamVelvetSofa) – © 2021 Wayfair, LLC, Eric Chadwick. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aus glTF-Binary übernommen, im Spiel skaliert, gedreht und beige eingefärbt.
- [DiffuseTransmissionPlant](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/DiffuseTransmissionPlant) – Original von Rico Cilliers 2021, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Materialien und Animation von Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aus glTF-Binary übernommen. Im Spiel werden nur Pflanze, Erde und Topf verwendet, skaliert und ohne Animation.
- [SheenCloth](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenCloth/glTF) – Microsoft 2020, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). technicalFabricSmall_normal_256.png und technicalFabricSmall_orm_256.png als normal.png und orm.png. Gewebenormale und Rauheit auf Kleidung, Teppich und Vorhängen.
- [Three.js examples/textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures) – hardwood2_diffuse.jpg, hardwood2_bump.jpg und hardwood2_roughness.jpg als diffuse.jpg, bump.jpg und roughness.jpg. Quelle wie im Three.js-Beispiel webgl_lights_physical. [Repository-Lizenz MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE), siehe THREE-LICENSE.txt. Farbton und Wiederholung wurden angepasst. Die ursprüngliche Aufnahmetechnik ist nicht dokumentiert.
- Three.js und Add-ons (GLTFLoader, RectAreaLightUniformsLib, RoundedBoxGeometry) unter MIT. Der vollständige Lizenztext liegt in THREE-LICENSE.txt.

## Julian · Version 4

[MakeHuman Community, Datenverzeichnis](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Die Quelldateien weisen die Freigabe im Dateikopf oder Lizenzfeld aus.

- 3dobjs/base.obj – HM08, Data Collection AB, Joel Palmius und Jonas Hauquier.
- targets/macrodetails/caucasian-male-young.target – männliche Gesichts- und Körperform, ursprünglich Manuel Bastioni.
- rigs/default.mhskel und rigs/default_weights.mhw – Standardskelett und Gewichtung, MakeHuman Community.

Die für das Spiel benötigten Ausschnitte sind in assets/julian.json enthalten. Zum erneuten Erzeugen mit Python und NumPy die vier Quellen mit ihren Dateinamen unter makehuman-data/ ablegen und im Projektverzeichnis `python tools/makehuman.py` ausführen. Der Konverter kombiniert Grundform und Morph, skaliert auf Meter, richtet die Blickrichtung aus, trianguliert sichtbare Hautflächen und reduziert die Gewichte auf vier Einflüsse pro Vertex. Für den normalen Build ist dieser Schritt nicht erforderlich.

Augen, Bart, Kopfhaare, Bewegungssteuerung und Griffpose stammen aus dem Projekt. Die Hauttextur ab Version 7 ist unten separat ausgewiesen.

## Motion Capture · Version 5

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

- Carnegie Mellon University Graphics Lab Motion Capture Database, Person 07, Sequenz 01. [BVH-Konvertierung von Bruce Hahne, Datei 07_01.bvh](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/007/07_01.bvh). Laut [Nutzungsbedingungen](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt) weltweit frei für Forschung und kommerzielle Projekte. Die Konvertierung hat keine weiteren Nutzungseinschränkungen.
- Das Spiel enthält einen abgeleiteten Schrittzyklus in assets/walk.json. Zur Reproduktion nach npm ci den Befehl `node tools/walk.mjs /Pfad/zu/07_01.bvh` ausführen. Die Auswertung nutzt Three.js BVHLoader unter MIT. Das Skript berechnet Gelenkpositionen, entfernt die Drift und speichert 65 Abtastungen mit je 13 Bewegungskanälen.
- Das Spiel interpoliert die Bewegung nach Gehstrecke. Fußwinkel, Schrittlänge und die Hände am Kamerarig sind an das Modell angepasst. Der aufgenommene Gang stammt nicht vom porträtierten Filmemacher.

## Kleidung ab Version 6

[MakeHuman-Datensammlung, Stand 8cf9645](https://github.com/s20220526/makehuman-assets/tree/8cf9645b975a98eea056b140df11a1d278da0d10/base/clothes/), Data Collection AB, Joel Palmius und Jonas Hauquier, 2020. Die OBJ- und MHClO-Dateien von male_casualsuit01 und shoes05 sind im jeweiligen Dateikopf unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) freigegeben. Keine Originaltexturen übernommen.

Für die Neuerzeugung von assets/outfit.json die vier Dateien neben base.obj, caucasian-male-young.target, default.mhskel und default_weights.mhw in einen Ordner legen. Im Projektordner mit NumPy und SciPy `python tools/outfit.py PFAD_ZUM_ORDNER` ausführen. Der Konverter passt die Geometrie an, überträgt die Knochengewichte und berechnet die Schattierung. Der normale Build nutzt direkt die enthaltene JSON-Datei.

Kamerarig, Netzstuhl und Ofen sind eigene Modellierungen in studio.js.

## Haut ab Version 7

[Infinite, 3D Head Scan by Lee Perry-Smith](https://github.com/mrdoob/three.js/tree/r180/examples/models/gltf/LeePerrySmith), basierend auf www.triplegangers.com, [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/). Aus dem Three.js-Beispiel stammt Map-COL.jpg, unverändert als assets/skin.jpg gespeichert. Siehe assets/LeePerrySmith_License.txt. Eigene UV-Projektion auf die MakeHuman-Geometrie, Farbkorrektur und Relief im Material. Die Hände verwenden einen Ausschnitt der Halspartie. Das Scanmodell selbst ist nicht enthalten.

## Kopf und Haare ab Version 8

Die eigenen Formänderungen in anatomy.js verformen das MakeHuman-Gesicht in der Bindepose. groom.js erzeugt Kopfhaar, Dutt, Vollbart und Schnurrbart mit eigenen Leitkurven und eingefärbten Geometriestreifen. Die Vorlage des Nutzers dient zur visuellen Orientierung. Die Haut nutzt weiterhin die oben genannte Textur von Lee Perry-Smith.

## Blender-Studie Studio 8501

Die Szene nutzt Sofa, Pflanze, Gewebe und Holz aus den oben angegebenen Quellen mit den dort genannten Änderungen. Die Blender-Fassung speichert diese Anpassungen im Projekt. Die Lichtsetzung, der Schriftzug, die Frontlinse, die Rändelung, das Wandboard samt Archiv, der Kopfhörer, der Couchtisch mit Fotobänden und die Stehleuchte sind eigene Arbeiten. Die Figur und Hauttextur sind in der Raumstudie nicht enthalten. Die PNGs entstanden mit Blender Cycles und [Intel Open Image Denoise 2.3.3](https://www.openimagedenoise.org/). Die Programme sind nicht Teil des Pakets.
