"""Blender-authored gate and two separate bridges, traced against published references.
Geometry is authored here, then exported to the web; it is not a render-only copy.
"""
import bpy,bmesh,math,json,pathlib,hashlib
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[1]
D=json.loads((ROOT/'assets/details-layout.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
def p(x,y):return ((x-D['origin'][0])*D['metersPerPixel'],-(y-D['origin'][1])*D['metersPerPixel'])
def mat(name,color,rough=.65,metal=0,glass=False):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 if glass:b.inputs['Transmission Weight'].default_value=.88;b.inputs['IOR'].default_value=1.45
 return m
stone=mat('granite',(.075,.075,.078));steel=mat('gate-steel',(.22,.24,.25),.33,.65);glass=mat('glass',(.73,.8,.81),.09,glass=True);wood=mat('wood',(.22,.15,.075));bridgeStone=mat('bridge-stone',(.34,.34,.31),.83)
def collection(name):
 c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
G=collection('01 Entrance — double glass eaves, transverse ridge')
B=collection('02 North zigzag bridge — separate from pavilion')
P=collection('03 Pavilion approach — west shore only')
def link(obj,c):
 for old in list(obj.users_collection):old.objects.unlink(obj)
 c.objects.link(obj)
def mesh(name,verts,faces,material,c,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);c.objects.link(ob);ob.data.materials.append(material)
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 if bevel:
  mod=ob.modifiers.new('Physical edge chamfer','BEVEL');mod.width=bevel;mod.segments=3;mod.limit_method='ANGLE'
 return ob
def box(name,loc,size,material,c,bevel=.008):
 x,y,z=loc;w,d,h=[v/2 for v in size]
 return mesh(name,[(x+i*w,y+j*d,z+k*h) for k in [-1,1] for j in [-1,1] for i in [-1,1]],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],material,c,bevel)
def beam(name,a,b,width,depth,material,c):
 start,end=Vector(a),Vector(b);ob=box(name,(0,0,0),(width,depth,(end-start).length),material,c,.005);ob.location=(start+end)/2;ob.rotation_euler=(end-start).to_track_quat('Z','Y').to_euler();return ob
def panel(name,points,material,c,thickness=.014):
 ob=mesh(name,points,[tuple(range(len(points)))],material,c)
 solid=ob.modifiers.new('Laminated pane thickness','SOLIDIFY');solid.thickness=thickness;solid.offset=0
 bevel=ob.modifiers.new('Pane edge','BEVEL');bevel.width=.0015;bevel.segments=2
 return ob
cx,cy=p(*D['gate']['center']);half=D['gate']['width']/2;depth=D['gate']['depth']/2
# All ridges run east-west, parallel to Dongbei Street, as in PEI entrance photograph.
for sign in [-1,1]:
 # Lower broad glazed slope, then a raised clerestory slot, then the upper roof.
 for tier,(outer,inner,z0,z1) in enumerate([(depth,1.18,4.45,5.92),(1.58,0,6.53,7.28)]):
  ys=[cy+sign*outer,cy+sign*inner]
  for i in range(9):
   x0=cx-half+i*(half*2/9);x1=cx-half+(i+1)*(half*2/9)
   panel(f'Glass tier {tier+1} side {sign} bay {i+1}',[(x0+.035,ys[0],z0),(x1-.035,ys[0],z0),(x1-.035,ys[1],z1),(x0+.035,ys[1],z1)],glass,G)
   # The warm underside is a sun-control screen with visible gaps.
   if tier==0:
    for j in range(12):
     t=(j+.5)/12;yy=ys[0]+(ys[1]-ys[0])*t;zz=z0+(z1-z0)*t-.13
     beam(f'Underside blade {sign}-{i}-{j}',(x0+.06,yy,zz),(x1-.06,yy,zz),.042,.08,wood,G)
  for i in range(10):
   xx=cx-half+i*(half*2/9)
   beam(f'Rafter tier {tier+1} side {sign} {i}',(xx,ys[0],z0-.015),(xx,ys[1],z1-.015),.075,.115,steel,G)
  for yy,zz in ([(ys[0],z0)] if inner==0 and sign==1 else [(ys[0],z0),(ys[1],z1)]):beam(f'Eave fascia tier {tier+1} side {sign}',(cx-half-.1,yy,zz),(cx+half+.1,yy,zz),.13,.14,steel,G)
 # Raised open structural slot separates the two eaves; no false solid roof infill.
 for i in range(10):
  xx=cx-half+i*(half*2/9);beam(f'Clerestory upright {sign} {i}',(xx,cy+sign*1.18,5.92),(xx,cy+sign*1.18,6.65),.075,.085,steel,G)
# Four structural piers are registered individually to the gate walls, not the roof corners.
columns=[p(*q) for q in D['gate']['columns']]
for i,(xx,yy) in enumerate(columns):
 box(f'Main gate pier {i+1}',(xx,yy,2.28),(.62,.80,4.56),stone,G,.012)
 box(f'Pier shoe {i+1}',(xx,yy,.10),(.72,.90,.20),stone,G,.012)
for i,j in [(0,1),(2,3)]:
 a,b=columns[i],columns[j];beam('Portal bearing beam',(a[0],a[1],4.34),(b[0],b[1],4.34),.34,.48,stone,G)
for sign in [-1,1]:
 for yy in [cy-1.1,cy+1.1]:beam('Upper roof steel support',(cx+sign*4.8,yy,4.35),(cx+sign*4.8,yy,6.58),.14,.14,steel,G)
# Site photograph shows an open street portal; retain clear passage under the canopy.
for sign in [-1,1]:
 for i in range(1,8):
  xx=cx-half+i*(half*2/9)
  beam('Exposed canopy diagonal',(xx,cy+sign*2.6,4.38),(xx,cy+sign*1.18,5.89),.09,.12,steel,G)
# A mitered polyline gives one continuous deck and rails, without coplanar segment overlaps.
def offset(points,d):
 out=[]
 for i,a in enumerate(points):
  if i==0:v=Vector(points[1])-Vector(a);v.normalize();n=Vector((-v.y,v.x));out.append(Vector(a)+n*d)
  elif i==len(points)-1:v=Vector(a)-Vector(points[i-1]);v.normalize();n=Vector((-v.y,v.x));out.append(Vector(a)+n*d)
  else:
   v1=Vector(a)-Vector(points[i-1]);v2=Vector(points[i+1])-Vector(a);v1.normalize();v2.normalize();n1=Vector((-v1.y,v1.x));n2=Vector((-v2.y,v2.x));bis=n1+n2;den=bis.dot(n1);out.append(Vector(a)+bis*(d/den))
 return out
def strip(name,points,width,z0,z1,material,c):
 outline=offset(points,width/2)+list(reversed(offset(points,-width/2)));n=len(outline)
 verts=[(a.x,a.y,z) for z in [z0,z1] for a in outline];faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
 faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(name,verts,faces,material,c,.015)
def clip_path(points,start,end):
 result=[];travel=0
 for a,b in zip(points[:-1],points[1:]):
  a,b=Vector(a),Vector(b);length=(b-a).length
  lo=max(start,travel);hi=min(end,travel+length)
  if hi>lo:
   aa=a+(b-a)*((lo-travel)/length);bb=a+(b-a)*((hi-travel)/length)
   if not result or (result[-1]-aa).length>.001:result.append(aa)
   result.append(bb)
  travel+=length
 return result

def bridge(name,data,c):
 points=[p(*a) for a in data];strip(name+' monolithic mitered deck',points,1.36,.35,.61,bridgeStone,c)
 for sign in [-1,1]:
  rail=offset(points,sign*.61)
  # Open the south-side rail where the platform spur branches off the main walkway.
  total=sum((b-a).length for a,b in zip(rail[:-1],rail[1:]))
  junction=sum((b-a).length for a,b in zip(rail[:2],rail[1:3]))
  parts=[rail] if name!='Built long-span bridge' or sign==1 else [clip_path(rail,0,junction-.9),clip_path(rail,junction+.9,total)]
  for part in parts:
   if len(part)>1:strip(name+' top rail',part,.16,.92,1.06,bridgeStone,c)
  seen=set()
  for a,b in zip(rail[:-1],rail[1:]):
   delta=b-a;steps=max(1,math.ceil(delta.length/1.7))
   for j in range(steps+1):
    q=a+delta*j/steps;key=(round(q.x,3),round(q.y,3))
    if name=='Built long-span bridge' and sign==-1 and (q-Vector(points[2])).length<1.0:continue
    if key in seen:continue
    seen.add(key);box(name+' baluster',(q.x,q.y,.815),(.16,.16,.41),bridgeStone,c,.01)
 for a,b in zip(points[:-1],points[1:]):
  a,b=Vector(a),Vector(b);length=(b-a).length
  for j in range(max(1,math.ceil(length/3))):
   q=a+(b-a)*(j+.5)/max(1,math.ceil(length/3));box(name+' foundation pier',(q.x,q.y,-.08),(.5,.8,.86),bridgeStone,c,.015)
bridge('Built long-span bridge',D['bridge'],B)
bridge('Observation spur',D['bridgeSpur'],B)
outline=[p(*a) for a in D['bridgeIsland']];n=len(outline)
verts=[(x,y,z) for z in [.30,.61] for x,y in outline]
faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
mesh('Octagonal observation platform',verts,faces,bridgeStone,B,.02)
center=Vector((sum(x for x,y in outline)/n,sum(y for x,y in outline)/n))
box('Observation platform pier',(center.x,center.y,-.08),(1.6,1.6,.76),bridgeStone,B)

bridge('Pavilion approach',D['pavilionBridge'],P)
# Readable camera setups for direct reference checks.
for name,loc,target,lens,ortho in [('Gate front',(cx,cy-20,3.0),(cx,cy,3.7),40,0),('Gate elevated',(cx+15,cy-16,13),(cx,cy,3),38,0),('Bridge plan',(-10,30,50),(-10,30,0),50,42)]:
 d=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();d.lens=lens
 if ortho:d.type='ORTHO';d.ortho_scale=ortho
 if name=='Gate front':scene.camera=o
sun=bpy.data.lights.new('Reference daylight','SUN');sun.energy=2.8;sun.angle=.05;o=bpy.data.objects.new('Reference daylight',sun);scene.collection.objects.link(o);o.rotation_euler=(.6,-.45,-.6)
world=bpy.data.worlds.new('Reference environment');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs['Color'].default_value=(.6,.7,.8,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.5
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.render.resolution_x=1400;scene.render.resolution_y=950;scene.render.resolution_percentage=100
scene['Sources']='User supplied site aerials 2026-09-06 03.41.18 and 03.43.54, entrance 03.43.21-2. Site photographs override older design drawings. Dimensions inferred.'
scene['Workflow']='Authored and chamfered in Blender; the same evaluated geometry is exported to the web.'
# glTF export applies chamfer and pane-thickness modifiers. Exclude diagnostic cameras/lights.
for o in scene.objects:o.select_set(o.type=='MESH')
path=ROOT/'public/models/museum-gate-bridges.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/museum-gate-bridges.blend'))
(ROOT/'src/museum/detailsVersion.ts').write_text("// Generated by Blender build-details.py\nexport const detailsVersion='"+hashlib.sha256(path.read_bytes()).hexdigest()[:12]+"';\n")
print('BLENDER DETAILS EXPORTED',flush=True)
