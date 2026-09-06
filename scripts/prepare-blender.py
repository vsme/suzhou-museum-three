"""Build the editable Cycles scene from the exact web geometry; no remote files required."""
import bpy, bmesh, math, pathlib, sys
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'assets/museum-render-source.glb'))
bpy.ops.import_scene.gltf(filepath=str(ROOT/'public/models/museum-gate-bridges.glb'))
scene=bpy.context.scene
# Imported glTF is Y-up; Blender importer converts to Z-up: (x,-z,y).
def pos(v):return Vector((v[0],-v[2],v[1]))
# Retain readable assembly names. Small bevels on hard architectural edges catch real light.
for obj in list(scene.objects):
 if obj.type!='MESH':continue
 if any(m and m.name.split('.')[0] in ['wall','granite','frame','paving'] for m in obj.data.materials):
  mesh=bmesh.new();mesh.from_mesh(obj.data);bmesh.ops.remove_doubles(mesh,verts=list(mesh.verts),dist=.0001);mesh.to_mesh(obj.data);mesh.free()
  mod=obj.modifiers.new('Architectural edge radius 12mm','BEVEL');mod.width=.012;mod.segments=2;mod.limit_method='ANGLE';mod.angle_limit=.6
for mat in bpy.data.materials:
 if not mat.use_nodes:continue
 n=mat.node_tree.nodes;l=mat.node_tree.links
 bsdf=next((x for x in n if x.type=='BSDF_PRINCIPLED'),None)
 if not bsdf:continue
 name=mat.name.split('.')[0]
 if name.startswith('botanical-leaf'):
  plant=name.removeprefix('botanical-leaf-')
  colors={'pine':(.045,.085,.035,1),'cypress':(.035,.075,.048,1),'osmanthus':(.055,.13,.035,1),'bamboo':(.10,.18,.045,1),'canopy':(.08,.15,.045,1)}
  bsdf.inputs['Base Color'].default_value=colors.get(plant,(.075,.16,.032,1))
  bsdf.inputs['Roughness'].default_value=.83
  bsdf.inputs['Subsurface Weight'].default_value=.08
 if name in ['glass','water']:
  bsdf.inputs['Base Color'].default_value=(.83,.9,.92,1) if name=='glass' else (.19,.3,.2,1)
  bsdf.inputs['Alpha'].default_value=1
  bsdf.inputs['Metallic'].default_value=0
  bsdf.inputs['Transmission Weight'].default_value=.97 if name=='glass' else .72
  bsdf.inputs['IOR'].default_value=1.45 if name=='glass' else 1.333
  bsdf.inputs['Roughness'].default_value=.065 if name=='glass' else .14
 if name in ['wall','granite','roof','paving','stone','pebble','gravel','botanical-trunk','water']:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=65 if name=='wall' else 12 if name=='water' else 9
  tex.inputs['Detail'].default_value=4;tex.inputs['Roughness'].default_value=.72
  coord=n.new('ShaderNodeTexCoord');l.new(coord.outputs['Object'],tex.inputs['Vector'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12 if name=='wall' else .34;bump.inputs['Distance'].default_value=.008 if name=='wall' else .07 if name=='water' else .045
  l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
 if name=='roof':
  # Actual diamond granite courses from the museum's official detail photograph.
  uv=n.new('ShaderNodeTexCoord');mapping=n.new('ShaderNodeMapping');mapping.inputs['Rotation'].default_value[2]=math.pi/4;mapping.inputs['Scale'].default_value=(2.4,2.4,2.4);l.new(uv.outputs['UV'],mapping.inputs['Vector'])
  brick=n.new('ShaderNodeTexBrick');brick.offset=0;brick.inputs['Scale'].default_value=1;brick.inputs['Brick Width'].default_value=1;brick.inputs['Row Height'].default_value=1;brick.inputs['Mortar Size'].default_value=.013
  brick.inputs['Color1'].default_value=(.12,.12,.115,1);brick.inputs['Color2'].default_value=(.17,.165,.155,1);brick.inputs['Mortar'].default_value=(.038,.04,.037,1)
  l.new(mapping.outputs['Vector'],brick.inputs['Vector']);l.new(brick.outputs['Color'],bsdf.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.013;l.new(brick.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
 if name in ['granite','stone']:
  image=n.new('ShaderNodeTexImage');image.image=bpy.data.images.load(str(ROOT/'public/textures/granite-color.jpg'),check_existing=True);image.projection='BOX';image.projection_blend=.2
  coord=n.new('ShaderNodeTexCoord');l.new(coord.outputs['Object'],image.inputs['Vector'])
  if name=='stone':bsdf.inputs['Base Color'].default_value=(.38,.37,.30,1)
# All asset instances and material colours are retained by the glTF importer.
world=bpy.data.worlds.new('Natural outdoor light');world.use_nodes=True;scene.world=world
n=world.node_tree.nodes;l=world.node_tree.links
tex=n.new('ShaderNodeTexEnvironment');tex.image=bpy.data.images.load(str(ROOT/'public/environment/green_point_park_1k.hdr'))
sky=n.new('ShaderNodeTexSky');sky.sky_type='MULTIPLE_SCATTERING';sky.sun_elevation=.7;sky.sun_rotation=2.4;sky.sun_disc=False
lightpath=n.new('ShaderNodeLightPath');mix=n.new('ShaderNodeMixRGB');l.new(lightpath.outputs['Is Camera Ray'],mix.inputs[0]);l.new(tex.outputs['Color'],mix.inputs[1]);l.new(sky.outputs['Color'],mix.inputs[2]);l.new(mix.outputs[0],n.get('Background').inputs['Color']);n.get('Background').inputs['Strength'].default_value=.6
sun_data=bpy.data.lights.new('Late morning sunlight','SUN');sun_data.energy=2.3;sun_data.angle=math.radians(3)
sun=bpy.data.objects.new('Late morning sunlight',sun_data);scene.collection.objects.link(sun);sun.rotation_euler=pos((60,-100,-68)).to_track_quat('-Z','Y').to_euler()
def camera(name,location,target,lens=42):
 d=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=pos(location);o.rotation_euler=(pos(target)-o.location).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.clip_end=2000;return o
scene.camera=camera('01 Courtyard photograph',(-8,2.3,24),(0,7.5,0),25)
camera('02 Water court',(22,3.2,-8),(-17,5,-22),32)
camera('05 East bridge landing',(-20,6,-17),(22,3.8,-17),32)
camera('04 Site photo courtyard',(12,4,-38),(-12,5,-1),27)
camera('06 Latest overhead',(-4,145,17),(-4,0,-20),42)
camera('07 East forecourt photo audit',(-22,48,53),(36,2,10),42)
camera('03 Architectural overview',(104,91,119),(-2,2,-19),45)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True;scene.cycles.max_bounces=8;scene.cycles.transparent_max_bounces=12
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=True
 scene.cycles.device='GPU'
except Exception as e:print('Using CPU:',e)
scene.render.resolution_x=1600;scene.render.resolution_y=1100;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(ROOT/'assets/museum-cycles-courtyard.png')
scene.view_settings.view_transform='AgX'
scene['Reference']='docs/references/BUILT-PHOTO-AUDIT.md; site photographs override older design drawings. Geometry dimensions inferred, not measured.'
# Open the review copy at the water-facing wall so the new platform and stepped passage are visible.
review='--review' in sys.argv
if review:
 viewcam=bpy.data.objects.get('06 Latest overhead')
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    space=area.spaces.active;space.shading.type='SOLID';space.shading.color_type='MATERIAL';space.overlay.show_overlays=False
    space.region_3d.view_perspective='PERSP';space.region_3d.view_rotation=viewcam.rotation_euler.to_quaternion()
    space.region_3d.view_distance=(viewcam.location-pos((-4,0,-20))).length;space.region_3d.view_location=pos((-4,0,-20))
    space.clip_end=2000
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/('assets/suzhou-museum-review.blend' if review else 'assets/suzhou-museum.blend')))
print('EDITABLE SCENE SAVED',flush=True)
if '--render' in sys.argv:bpy.ops.render.render(write_still=True)
