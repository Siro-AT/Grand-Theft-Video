"""Optional external OIDN for Blender builds lacking the built-in denoiser."""

import bpy, numpy as np, subprocess, tempfile
from pathlib import Path


def render(s, executable):
    with tempfile.TemporaryDirectory() as tmp:
        s.use_nodes = True
        s.view_layers[0].cycles.denoising_store_passes = True
        nodes = s.node_tree.nodes
        layer = next(n for n in nodes if n.type == "R_LAYERS")
        out = nodes.new("CompositorNodeOutputFile")
        out.base_path = tmp
        out.format.file_format = "OPEN_EXR"
        out.format.color_mode = "RGB"
        out.file_slots.clear()
        names = {"hdr": "Image", "alb": "Denoising Albedo", "nrm": "Denoising Normal"}
        for key, name in names.items():
            out.file_slots.new(key)
            s.node_tree.links.new(layer.outputs[name], out.inputs[key])
        bpy.ops.render.render()
        cmd = [executable, "--threads", "4"]
        for key in names:
            img = bpy.data.images.load(str(Path(tmp) / (key + "0001.exr")))
            img.colorspace_settings.name = "Non-Color"
            w, h = img.size
            data = np.empty(w * h * 4, dtype=np.float32)
            img.pixels.foreach_get(data)
            path = str(Path(tmp) / (key + ".pfm"))
            cmd.extend(["--" + key, path])
            with open(path, "wb") as f:
                f.write(f"PF\n{w} {h}\n-1.0\n".encode())
                data.reshape(-1, 4)[:, :3].tofile(f)
            bpy.data.images.remove(img)
        dest = str(Path(tmp) / "out.pfm")
        subprocess.run(cmd + ["-o", dest], check=True)
        with open(dest, "rb") as f:
            for _ in range(3):
                f.readline()
            rgba = np.ones((h * w, 4), dtype=np.float32)
            rgba[:, :3] = np.fromfile(f, dtype="<f4").reshape(-1, 3)
        result = bpy.data.images.new(
            "Cycles OIDN", width=w, height=h, float_buffer=True
        )
        result.pixels.foreach_set(rgba.ravel())
        result.save_render(s.render.filepath, scene=s)
        bpy.data.images.remove(result)
        nodes.remove(out)
