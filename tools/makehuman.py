"""Rebuild the exposed skin mesh from MakeHuman Community's CC0 data."""
import json
from pathlib import Path

import numpy as np

source = Path("makehuman-data")
groups = {}
vertices = []
for line in (source / "base.obj").read_text().splitlines():
    if line.startswith("v "):
        vertices.append(list(map(float, line.split()[1:])))
    elif line.startswith("g "):
        group = groups.setdefault(line.split()[1], [])
    elif line.startswith("f "):
        group.append([int(token.split("/")[0]) - 1 for token in line.split()[1:]])

v = np.array(vertices)
for line in (source / "caucasian-male-young.target").read_text().splitlines():
    if line.strip() and not line.startswith("#"):
        i, *delta = line.split()
        v[int(i)] += np.array(delta, float)

# Scale around the soles. Shoes and tied hair add height in the game.
body = np.unique(groups["body"])
v[:, 1] -= v[body, 1].min()
v *= 1.805 / v[body, 1].max()
rig = json.loads((source / "default.mhskel").read_text())
mapping = json.loads((source / "default_weights.mhw").read_text())
assert rig["license"] == mapping["license"] == "CC0"
names = list(rig["bones"])
bones = []
turn = [-1, 1, -1]
for name, bone in rig["bones"].items():
    position = v[rig["joints"][bone["head"]]].mean(0)
    bones.append([name, bone["parent"], *(position * turn).round(6)])

weights = [[] for _ in v]
for name, rows in mapping["weights"].items():
    for index, value in rows:
        weights[index].append((value, names.index(name)))

# Keep skin above the collar and beyond the cuffs. The rest is clothed.
pos, ids, tri, skin, factors = [], {}, [], [], []
for face in groups["body"]:
    x, y, z = v[face].mean(0)
    if not (y > 1.548 or (abs(x) > .472 and y < 1.17 and z > .16)):
        continue
    for i in face:
        if i in ids:
            continue
        ids[i] = len(ids)
        pos.extend((v[i] * turn).round(6))
        pairs = sorted(weights[i], reverse=True)[:4]
        assert pairs and pairs[0][0] > 0
        # The renderer normalizes the retained influences on import.
        for value, bone in pairs + [(0, 0)] * (4 - len(pairs)):
            skin.append(bone)
            factors.append(value)
    a, b, c, d = map(ids.get, face)
    tri.extend([a, b, c, a, c, d])

model = dict(bones=bones, pos=pos, tri=tri, skin=skin, factors=factors)
Path("assets/julian.json").write_text(json.dumps(model, separators=(",", ":")))
