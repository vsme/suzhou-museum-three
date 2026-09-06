import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MuseumMaterials } from './materials';
export type V3=readonly [number,number,number];
export type P2=readonly [number,number];
export function box(root:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;
}
export function bar(root:T.Object3D,mat:T.Material,a:V3,b:V3,width=.13,depth=width){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
 const mesh=new T.Mesh(new T.BoxGeometry(width,delta.length(),depth),mat);
 mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;root.add(mesh);return mesh;
}
export function quad(root:T.Object3D,mat:T.Material,a:V3,b:V3,c:V3,d:V3){
 const ab=new T.Vector3(...a).distanceTo(new T.Vector3(...b)),ad=new T.Vector3(...a).distanceTo(new T.Vector3(...d));
 const geo=new T.BufferGeometry();const triangle=c.every((v,i)=>v===d[i]);geo.setAttribute('position',new T.Float32BufferAttribute(triangle?[...a,...b,...d]:[...a,...b,...d,...b,...c,...d],3));geo.setAttribute('uv',new T.Float32BufferAttribute(triangle?[0,0,ab,0,0,ad]:[0,0,ab,0,0,ad,ab,0,ab,ad,0,ad],2));geo.computeVertexNormals();const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;
}
export function polygon(root:T.Object3D,mat:T.Material,points:P2[],y:number){
 const shape=new T.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[1]):shape.moveTo(p[0],-p[1]));shape.closePath();const geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);const mesh=new T.Mesh(geo,mat);mesh.position.y=y;mesh.receiveShadow=true;root.add(mesh);return mesh;
}
/** Continuous site paving with an actual opening for the pond and submerged beach. */
export function polygonWithHole(root:T.Object3D,mat:T.Material,outline:P2[],hole:P2[],y:number){
 return polygonWithHoles(root,mat,outline,[hole],y);
}
export function polygonWithHoles(root:T.Object3D,mat:T.Material,outline:P2[],holes:P2[][],y:number){
 const shape=new T.Shape();outline.forEach((p,i)=>i?shape.lineTo(p[0],-p[1]):shape.moveTo(p[0],-p[1]));shape.closePath();
 for(const hole of holes){const cut=new T.Path();hole.forEach((p,i)=>i?cut.lineTo(p[0],-p[1]):cut.moveTo(p[0],-p[1]));cut.closePath();shape.holes.push(cut);}
 const geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);const mesh=new T.Mesh(geo,mat);mesh.position.y=y;mesh.receiveShadow=true;root.add(mesh);return mesh;
}
export function extrudePolygon(root:T.Object3D,mat:T.Material,points:P2[],base:number,height:number){
 const shape=new T.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],-p[1]):shape.moveTo(p[0],-p[1]));shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});geo.rotateX(-Math.PI/2);const mesh=new T.Mesh(geo,mat);mesh.position.y=base;mesh.receiveShadow=true;mesh.castShadow=true;root.add(mesh);return mesh;
}
export interface Opening{kind:'diamond'|'hexagon'|'triangle'|'door'|'window';x?:number;y?:number;w:number;h:number;}
/** Actual holes through the plaster wall, with granite reveals and recessed glass. */
export function wall(root:T.Object3D,m:MuseumMaterials,a:P2,b:P2,height:number,openings:Opening[]=[],base=0,trim=true,endHeight=height){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 // Plaster stops inside the stone end reveals. Coincident plaster/stone side faces
 // at ±length/2 previously produced visible Z-fighting when orbiting the model.
 const plasterHalf=length/2-(trim?.02:0);
 const shape=new T.Shape();shape.moveTo(-plasterHalf,0);shape.lineTo(plasterHalf,0);shape.lineTo(plasterHalf,endHeight);shape.lineTo(-plasterHalf,height);shape.closePath();
 const group=new T.Group();
 for(const opening of openings){
  const x=opening.x??0,y=opening.y??height*.52,w=opening.w,h=opening.h;let pts:P2[];
  if(opening.kind==='triangle')pts=[[x-w/2,y-h/2],[x,y+h/2],[x+w/2,y-h/2]];
  else if(opening.kind==='diamond')pts=[[x,y+h/2],[x+w/2,y],[x,y-h/2],[x-w/2,y]];
  else if(opening.kind==='hexagon')pts=[[x,y+h/2],[x+w/2,y+h*.25],[x+w/2,y-h*.25],[x,y-h/2],[x-w/2,y-h*.25],[x-w/2,y+h*.25]];
  else pts=[[x-w/2,y-h/2],[x-w/2,y+h/2],[x+w/2,y+h/2],[x+w/2,y-h/2]];
  const hole=new T.Path();pts.forEach((p,i)=>i?hole.lineTo(p[0],p[1]):hole.moveTo(p[0],p[1]));hole.closePath();shape.holes.push(hole);
  const glassShape=new T.Shape();pts.forEach((p,i)=>i?glassShape.lineTo(p[0],p[1]):glassShape.moveTo(p[0],p[1]));glassShape.closePath();const glass=new T.Mesh(new T.ShapeGeometry(glassShape),m.glass);glass.position.z=.06;group.add(glass);
  for(let i=0;i<pts.length;i++){const p=pts[i],n=pts[(i+1)%pts.length];bar(group,m.frame,[p[0],p[1],.17],[n[0],n[1],.17],opening.kind==='door'?.11:.13,.24);}
  if(opening.kind==='door'||opening.kind==='window'){
   for(let xx=x-w/2+1.2;xx<x+w/2;xx+=1.2)bar(group,m.frame,[xx,y-h/2,.17],[xx,y+h/2,.17],.055,.08);
   if(h>2.5)bar(group,m.frame,[x-w/2,y+h*.13,.17],[x+w/2,y+h*.13,.17],.07,.1);
  }
 }
 const geo=new T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false});const body=new T.Mesh(geo,m.wall);body.castShadow=true;body.receiveShadow=true;group.add(body);
 if(trim){box(group,m.granite,0,height<4?.1:.3,.16,Math.max(.02,length-.28),height<4?.2:.6,.36);if(Math.abs(height-endHeight)<1e-8)box(group,m.granite,0,height,.16,length+.1,.22,.4);else bar(group,m.granite,[-length/2,height,.16],[length/2,endHeight,.16],.22,.4);for(const side of [-1,1]){const top=side<0?height:endHeight;box(group,m.granite,side*(length/2-.04),top/2,.16,.20,top,.40);}}
 group.position.set((a[0]+b[0])/2,base,(a[1]+b[1])/2);group.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);root.add(group);return group;
}
/** A watertight sloping roof; roof seams use metric UVs. */
export function gable(root:T.Object3D,m:MuseumMaterials,x:number,z:number,w:number,d:number,y:number,rise:number,axis:'x'|'z'='x',glass=false){
 const group=new T.Group();if(axis==='z'){[w,d]=[d,w];group.rotation.y=Math.PI/2;}const mat=glass?m.glass:m.roof;
 for(const side of [-1,1]){
  quad(group,mat,[-w/2,y,side*d/2],[w/2,y,side*d/2],[w/2,y+rise,0],[-w/2,y+rise,0]);
  bar(group,m.granite,[-w/2,y,side*d/2],[w/2,y,side*d/2],.17,.23);
  if(glass){
   for(let xx=-w/2;xx<=w/2+.01;xx+=1.15)bar(group,m.frame,[xx,y,side*d/2],[xx,y+rise,0],.07,.1);
   const slats=Math.ceil(d/.3);for(let j=1;j<slats;j++){const t=j/slats,z=side*d/2*(1-t),yy=y+rise*t-.12;bar(group,m.wood,[-w/2,yy,z],[w/2,yy,z],.043,.06);}
  }
 }
 for(const side of [-1,1]){
  const v=[side*w/2,y,-d/2,side*w/2,y,d/2,side*w/2,y+rise,0];const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,d,0,d/2,rise],2));geo.computeVertexNormals();group.add(new T.Mesh(geo,glass?m.glass:m.wall));
  bar(group,m.granite,[side*w/2,y,-d/2],[side*w/2,y+rise,0],.2,.2);bar(group,m.granite,[side*w/2,y,d/2],[side*w/2,y+rise,0],.2,.2);
 }
 bar(group,m.granite,[-w/2,y+rise,0],[w/2,y+rise,0],.16,.2);group.position.set(x,0,z);root.add(group);return group;
}
/** Unequal roof planes with a raised, projecting north pitch and a glazed ridge slot. */
export function asymmetricGable(root:T.Object3D,m:MuseumMaterials,x:number,z:number,w:number,d:number,y:number,rise:number){
 const g=new T.Group(),ridge=-d*.16,lowRidge=ridge+.27,high=y+rise,low=high-.48;
 quad(g,m.roof,[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,high,ridge],[-w/2,high,ridge]);
 quad(g,m.roof,[-w/2,low,lowRidge],[w/2,low,lowRidge],[w/2,y,d/2],[-w/2,y,d/2]);
 quad(g,m.glass,[-w/2,high,ridge],[w/2,high,ridge],[w/2,low,lowRidge],[-w/2,low,lowRidge]);
 for(const zz of [-d/2,d/2])bar(g,m.granite,[-w/2,y,zz],[w/2,y,zz],.16,.2);
 bar(g,m.granite,[-w/2,high,ridge],[w/2,high,ridge],.16,.2);
 bar(g,m.frame,[-w/2,low,lowRidge],[w/2,low,lowRidge],.10,.13);
 for(const xx of [-w/2,w/2]){
  quad(g,m.wall,[xx,y,-d/2],[xx,y,ridge],[xx,high,ridge],[xx,high,ridge]);
  quad(g,m.wall,[xx,y,ridge],[xx,y,d/2],[xx,low,lowRidge],[xx,high,ridge]);
  bar(g,m.granite,[xx,y,-d/2],[xx,high,ridge],.17,.2);
  bar(g,m.granite,[xx,low,lowRidge],[xx,y,d/2],.17,.2);
  bar(g,m.frame,[xx,high,ridge],[xx,low,lowRidge],.10,.13);
 }
 g.position.set(x,0,z);root.add(g);
}
export function batch(root:T.Object3D){
 root.updateMatrixWorld(true);const groups=new Map<T.Material,T.BufferGeometry[]>();
 root.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material)){
  let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();g.normalizeNormals();if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  for(const name of Object.keys(g.attributes))if(!['position','normal','uv'].includes(name))g.deleteAttribute(name);
  if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material)!.push(g);
 }});
 const output=new T.Group();output.name=root.name;output.userData={...root.userData};
 for(const [mat,geos] of groups){const geo=mergeGeometries(geos);if(geo){const mesh=new T.Mesh(geo,mat);mesh.name=`${root.name}-${mat.name}`;mesh.castShadow=mat.name!=='glass';mesh.receiveShadow=true;output.add(mesh);}geos.forEach(g=>g.dispose());}return output;
}
