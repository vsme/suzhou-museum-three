import bpy,math,pathlib,sys
from mathutils import Vector
R=pathlib.Path(__file__).resolve().parents[1];bpy.ops.wm.open_mainfile(filepath=str(R/'assets/suzhou-museum-photography.blend'));s=bpy.context.scene
next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND').inputs['Strength'].default_value=.055
sun=bpy.data.objects['Warm afternoon side light'];sun.data.energy=3.2;sun.data.color=(1,.82,.62);sun.rotation_euler=Vector((-.7,.25,-.65)).to_track_quat('-Z','Y').to_euler();sun.data.angle=math.radians(2.5)
for m in bpy.data.materials:
 if not m.node_tree:continue
 p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not p:continue
 name=m.name.split('.')[0];N=m.node_tree.nodes;L=m.node_tree.links
 if name=='wall':
  tex=N.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=.8;tex.inputs['Detail'].default_value=3;coord=N.new('ShaderNodeTexCoord');L.new(coord.outputs['Object'],tex.inputs['Vector']);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.69,.68,.65,1);r.color_ramp.elements[1].color=(.79,.78,.75,1);L.new(tex.outputs['Fac'],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
 if name in ['bridge-stone','pavilion-grey-stone-base']:
  p.inputs['Base Color'].default_value=(.42,.43,.405,1);p.inputs['Roughness'].default_value=.68
  tex=N.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=95;bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.006;L.new(tex.outputs['Fac'],bump.inputs['Height']);L.new(bump.outputs[0],p.inputs['Normal'])
 if name=='water':
  for n in N:
   if n.type=='BUMP':n.inputs['Distance'].default_value=.012
cam=bpy.data.objects['Photo pavilion'];s.camera=cam;cam.location=Vector((11,29,3.1));target=Vector((-24,15,3.1));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=36;cam.data.shift_y=.08
cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(target-cam.location).length;cam.data.dof.aperture_fstop=11
s.view_settings.exposure=.65;s.view_settings.look='AgX - Medium High Contrast'
final='--final' in sys.argv;s.render.resolution_x=3200 if final else 1200;s.render.resolution_y=2200 if final else 825;s.cycles.samples=384 if final else 40;s.cycles.adaptive_threshold=.008 if final else .035
s.render.filepath=str(R/('assets/suzhou-museum-afternoon.png' if final else 'assets/photo-draft-afternoon.png'))
if final:
 s.render.image_settings.color_depth='16';bpy.ops.wm.save_as_mainfile(filepath=str(R/'assets/suzhou-museum-photography-final.blend'))
bpy.ops.render.render(write_still=True)
print('PHOTO COMPLETE',s.render.filepath,flush=True)
