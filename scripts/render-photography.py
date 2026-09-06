"""Architectural photography lighting pass on the latest, unchanged museum geometry."""
import bpy, math, pathlib, sys
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/suzhou-museum.blend'))
s=bpy.context.scene
print('MATERIALS',[(m.name,len(m.node_tree.nodes) if m.node_tree else 0) for m in bpy.data.materials],flush=True)
def pos(p): return Vector((p[0],-p[2],p[1]))
def bsdf(m):return next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
def clear_input(m,p,name):
 for l in list(p.inputs[name].links):m.node_tree.links.remove(l)
def noise(m,scale,detail=3):
 n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
 t=m.node_tree.nodes.new('ShaderNodeTexCoord');m.node_tree.links.new(t.outputs['Object'],n.inputs['Vector']);return n
for m in bpy.data.materials:
 if not m.node_tree:continue
 p=bsdf(m)
 if not p:continue
 name=m.name.split('.')[0];N=m.node_tree.nodes;L=m.node_tree.links
 if name in ['wall','granite','stone','paving','gravel','cutStone']:
  clear_input(m,p,'Normal');tex=noise(m,95 if name=='wall' else 32)
  bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.003 if name=='wall' else .014
  L.new(tex.outputs['Fac'],bump.inputs['Height']);L.new(bump.outputs['Normal'],p.inputs['Normal'])
  p.inputs['Roughness'].default_value=.78 if name=='wall' else .62
  if name=='wall':p.inputs['Base Color'].default_value=(.77,.755,.715,1)
  if name=='granite':
   image=next((n for n in N if n.type=='TEX_IMAGE'),None)
   if image:
    mix=N.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=(.29,.31,.32,1);L.new(image.outputs['Color'],mix.inputs[1]);L.new(mix.outputs[0],p.inputs['Base Color'])
  if name=='paving':
   coord=N.new('ShaderNodeTexCoord');sep=N.new('ShaderNodeSeparateXYZ');com=N.new('ShaderNodeCombineXYZ');L.new(coord.outputs['Object'],sep.inputs[0]);L.new(sep.outputs['X'],com.inputs['X']);L.new(sep.outputs['Y'],com.inputs['Y'])
   brick=N.new('ShaderNodeTexBrick');brick.inputs['Scale'].default_value=1;brick.inputs['Brick Width'].default_value=1.2;brick.inputs['Row Height'].default_value=.6;brick.inputs['Mortar Size'].default_value=.003
   brick.inputs['Color1'].default_value=(.42,.415,.38,1);brick.inputs['Color2'].default_value=(.53,.51,.455,1);brick.inputs['Mortar'].default_value=(.21,.21,.2,1);L.new(com.outputs[0],brick.inputs['Vector']);L.new(brick.outputs['Color'],p.inputs['Base Color'])
 if name=='water':
  clear_input(m,p,'Normal');p.inputs['Base Color'].default_value=(.16,.23,.19,1);p.inputs['Transmission Weight'].default_value=.82;p.inputs['Roughness'].default_value=.055;p.inputs['IOR'].default_value=1.333
  tex=noise(m,2.6,2);mapping=N.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1,3,.6)
  coord=N.new('ShaderNodeTexCoord');L.new(coord.outputs['Object'],mapping.inputs[0]);L.new(mapping.outputs[0],tex.inputs['Vector']);bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.18;bump.inputs['Distance'].default_value=.022;L.new(tex.outputs['Fac'],bump.inputs['Height']);L.new(bump.outputs['Normal'],p.inputs['Normal'])
 if name=='glass':p.inputs['Roughness'].default_value=.035;p.inputs['Base Color'].default_value=(.94,.97,.96,1)
 if name.startswith('botanical-leaf'):
  p.inputs['Roughness'].default_value=.58;p.inputs['Subsurface Weight'].default_value=.1
  tex=noise(m,2.8);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.014,.032,.006,1);r.color_ramp.elements[1].color=(.12,.23,.035,1);L.new(tex.outputs['Fac'],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
 if name=='botanical-trunk':
  tex=noise(m,14);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.065,.042,.024,1);r.color_ramp.elements[1].color=(.24,.18,.105,1);L.new(tex.outputs['Fac'],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
# Sunless physical sky plus a single warm afternoon sun, so shadow direction is coherent.
w=s.world;w.node_tree.nodes.clear();N=w.node_tree.nodes;L=w.node_tree.links
out=N.new('ShaderNodeOutputWorld');bg=N.new('ShaderNodeBackground');sky=N.new('ShaderNodeTexSky');sky.sky_type='MULTIPLE_SCATTERING';sky.sun_elevation=math.radians(28);sky.sun_rotation=math.radians(230);sky.sun_disc=False;sky.altitude=.1;sky.air_density=1.1;bg.inputs['Strength'].default_value=.28;L.new(sky.outputs[0],bg.inputs[0]);L.new(bg.outputs[0],out.inputs[0])
for o in list(s.objects):
 if o.type=='LIGHT':bpy.data.objects.remove(o,do_unlink=True)
d=bpy.data.lights.new('Warm afternoon side light','SUN');d.energy=2.1;d.angle=math.radians(1.8);d.color=(1,.88,.72)
o=bpy.data.objects.new(d.name,d);s.collection.objects.link(o);o.rotation_euler=pos((-.65,-.53,.55)).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.use_denoising=True;s.cycles.max_bounces=12;s.cycles.transmission_bounces=8;s.cycles.transparent_max_bounces=16;s.cycles.sample_clamp_indirect=3
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=d.type=='METAL'
 s.cycles.device='GPU' if any(d.type=='METAL' for d in prefs.devices) else 'CPU'
except: s.cycles.device='CPU'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.2
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.color_depth='16';s.render.resolution_percentage=100
shots=[('water-garden',(15,3.6,-8),(-22,4.6,-24),30),('pavilion',(11,3,-29),(-24,5,-15),35)]
for label,location,target,lens in shots:
 d=bpy.data.cameras.new('Photo '+label);o=bpy.data.objects.new(d.name,d);s.collection.objects.link(o);o.location=pos(location);o.rotation_euler=(pos(target)-o.location).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.clip_end=1000;s.camera=o
 s.render.resolution_x=1100;s.render.resolution_y=750;s.cycles.samples=32;s.render.filepath=str(ROOT/('assets/photo-draft-'+label+'.png'))
 bpy.ops.render.render(write_still=True);print('DRAFT DONE',label,flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/suzhou-museum-photography.blend'))
