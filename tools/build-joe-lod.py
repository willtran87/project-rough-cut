"""Build a distant real-mesh LOD; preserve the original close-up GLB untouched."""
import bpy, pathlib, json
root = pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root / 'web/assets/models/joe-pixel-rig.glb'))
before = after = 0
for obj in list(bpy.context.scene.objects):
    if obj.type != 'MESH':
        continue
    before += sum(len(p.vertices)-2 for p in obj.data.polygons)
    if len(obj.data.polygons) > 120:
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        vg = None
        mat_names = [m.name if m else '' for m in obj.data.materials]
        if any(n in ('Face', 'Hair', 'Skin', 'Collar') for n in mat_names):
            # Preserve facial features, eyelids, lips, hair silhouette, collar and hands
            # in the shared rider/LOD mesh while simplifying broad cloth surfaces.
            vg = obj.vertex_groups.new(name='_LodCollapse')
            weights_by_mat = {'Face': .28, 'Hair': .40, 'Skin': .42, 'Collar': .45, 'Leather': .55, 'Rubber': .60, 'Seam': .60, 'Sweater': .68, 'Trousers': .75}
            vert_w = [1.0] * len(obj.data.vertices)
            for poly in obj.data.polygons:
                mname = mat_names[poly.material_index] if poly.material_index < len(mat_names) else ''
                w = weights_by_mat.get(mname, 1.0)
                for vi in poly.vertices:
                    if w < vert_w[vi]:
                        vert_w[vi] = w
            for vi, w in enumerate(vert_w):
                vg.add([vi], w, 'REPLACE')
        dec = obj.modifiers.new('Distant silhouette', 'DECIMATE')
        dec.ratio = .28 if vg is not None else (.16 if 'face' not in obj.name.lower() else .30)
        if vg is not None:
            dec.vertex_group = '_LodCollapse'
        dec.use_collapse_triangulate = True
        while obj.modifiers.find(dec.name) > 0:
            bpy.ops.object.modifier_move_up(modifier=dec.name)
        bpy.ops.object.modifier_apply(modifier=dec.name)
        leftover = obj.vertex_groups.get('_LodCollapse')
        if leftover is not None:
            obj.vertex_groups.remove(leftover)
        obj.select_set(False)
    after += sum(len(p.vertices)-2 for p in obj.data.polygons)
# Runtime reuses the original materials and textures. Keep material slots for
# primitive/name matching, but do not package and decode the same images twice.
for material in bpy.data.materials:
    if material.node_tree:
        for node in list(material.node_tree.nodes):
            if node.type == 'TEX_IMAGE':
                material.node_tree.nodes.remove(node)
bpy.ops.export_scene.gltf(filepath=str(root / 'web/assets/models/joe-pixel-rig-lod.glb'), export_format='GLB', export_animations=True, export_skins=True)
report={'originalTriangles':before,'lodTriangles':after,'ratio':after/before,'source':'joe-pixel-rig.glb','output':'joe-pixel-rig-lod.glb','purpose':'Distance LOD only; original mesh, materials and animations remain available nearby.'}
out_dir = root / 'output/gameplay-intelligence'
out_dir.mkdir(parents=True, exist_ok=True)
(out_dir / 'joe-lod.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report))
