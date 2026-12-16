"""Export static layout and check Blender readback, without changing authoring materials."""
import bpy as b
from pathlib import Path
D=Path(__file__).resolve().parent
scene=b.context.scene
images=[i for i in b.data.images if i.source=='FILE']
assert all(i.packed_file for i in images)
print("Packed",len(images),"Objects",len(scene.objects),"Cameras",len(b.data.cameras))
assert len(b.data.cameras)==4
for f in ['ASSETS.md','THREE-LICENSE.txt']:
    t=b.data.texts.new(f)
    t.write((D.parent/f).read_text())
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(D/'Studio8501.blend'),compress=True)
# glTF material translation for the imported unlit displays.
for m in b.data.materials:
    if not m.use_nodes or not m.name.startswith(('Display','Lamp')):continue
    nodes=m.node_tree.nodes
    links=m.node_tree.links
    em=nodes.get('Emission')
    tex=nodes.get('Image Texture')
    output=nodes.get('Material Output')
    p=nodes.new('ShaderNodeBsdfPrincipled')
    links.new(p.outputs[0],output.inputs[0])
    if tex:
        for name in ['Base Color','Emission Color']:
            links.new(tex.outputs['Color'],p.inputs[name])
        if m.name.startswith('Display'):
            links.new(tex.outputs['Alpha'],p.inputs['Alpha'])
    else:
        p.inputs['Emission Color'].default_value=em.inputs[0].default_value
    p.inputs['Emission Strength'].default_value=1
b.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    if o.type in ('CURVE','FONT'):o.select_set(True)
b.context.view_layer.objects.active=b.context.selected_objects[0]
b.ops.object.convert(target='MESH')
out=str(D/'Studio8501.glb')
b.ops.export_scene.gltf(filepath=out,export_apply=True,export_format='GLB',export_cameras=True,export_lights=True)
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=out)
print('Readback:',len(b.data.objects),'objects',len(b.data.images),'images',len(b.data.cameras),'cameras')
assert len(b.data.objects)>500 and len(b.data.images)>8 and len(b.data.cameras)==4
