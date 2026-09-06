import * as T from 'three';
import {plan,pt,px,pz,rect,landingPoint,photoRect,photoPoint,type Rect} from './layout';
import {wall,quad,bar,asymmetricGable,polygon,extrudePolygon,type Opening,type P2} from './geometry';
import type {MuseumMaterials} from './materials';

/** East garden rooms: built photographs show west-facing gables around an open court. */
export function buildEastCourt(root:T.Group,m:MuseumMaterials){
 const h=5.2,rise=2.35;
 function hall(bounds:Rect,north:boolean){
  const r=rect(bounds),x0=r.x-r.w/2,x1=r.x+r.w/2,z0=r.z-r.d/2,z1=r.z+r.d/2;
  const corners:P2[]=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  polygon(root,m.paving,corners,.18);
  for(let i=0;i<4;i++){
   let holes:Opening[]=[];
   if(i===3)holes=[{kind:'hexagon',w:1.3,h:1.45,y:3.9}];
   if(i===(north?2:0))holes=[{kind:'hexagon',x:-r.w*.23,w:1.2,h:1.45,y:2.8},{kind:'hexagon',x:r.w*.23,w:1.2,h:1.45,y:2.8}];
   wall(root,m,corners[i],corners[(i+1)%4],h,holes,.18);
  }
  asymmetricGable(root,m,r.x,r.z,r.w,r.d,h+.18,rise);

 }
 hall(photoRect(886,303,1030,373),true);hall(photoRect(886,409,1030,476),false);
 // Bridge landing: a west-facing glazed canopy, with a clear door opening behind it.
 const z=pz(photoPoint(800,383)[1]),span=2.6;
 // The bridge sees the broad sloping glass plane, not the triangular end of a gable.
 const front=px(photoPoint(800,383)[0]),back=px(photoPoint(846,383)[0]);
 quad(root,m.glass,[front,3.3,z-span],[front,3.3,z+span],[back,4.75,z+span],[back,4.75,z-span]);
 for(let zz=z-span;zz<=z+span+.01;zz+=1.1)bar(root,m.frame,[front,3.3,zz],[back,4.75,zz],.07,.10);
 for(const xx of [front,back])bar(root,m.frame,[xx,xx===front?3.3:4.75,z-span],[xx,xx===front?3.3:4.75,z+span],.11,.13);
 for(let i=1;i<14;i++){const t=i/14;bar(root,m.wood,[front+(back-front)*t,3.3+1.45*t-.08,z-span+.05],[front+(back-front)*t,3.3+1.45*t-.08,z+span-.05],.025,.04);}
 for(const zz of [z-2.1,z+2.1])bar(root,m.frame,[front+.16,.22,zz],[front+.16,3.35,zz],.11,.14);
 polygon(root,m.paving,plan.eastTerrace.map(pt),.215);
 // Continuous pale stone treads follow every shoreline turn into the pond.
 // Miter adjacent offsets, so neither gaps nor overlapping blocks form at corners.
 const edge=plan.eastWaterSteps.map(pt);
 const normals=edge.slice(1).map((b,i)=>{const a=edge[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return [-dz/len,dx/len] as P2;});
 const offset=(distance:number):P2[]=>edge.map((p,i)=>{
  const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)],den=1+a[0]*b[0]+a[1]*b[1];
  return [p[0]+distance*(a[0]+b[0])/den,p[1]+distance*(a[1]+b[1])/den];
 });
 for(let level=0;level<4;level++){
  const inner=offset(level*.36),outer=offset((level+1)*.36),top=.215-level*.1075,bottom=top-.1075;
  for(let i=0;i<edge.length-1;i++){
   const a=inner[i],b=inner[i+1],c=outer[i+1],d=outer[i];
   quad(root,m.paving,[a[0],top,a[1]],[b[0],top,b[1]],[b[0],bottom,b[1]],[a[0],bottom,a[1]]);
   polygon(root,m.paving,[a,b,c,d],bottom);
  }
 }

 // Bridge landing shares the bridge deck height, with broad steps down toward the entrance.
 const landing=[landingPoint(0,-8),landingPoint(12,-8),landingPoint(12,8),landingPoint(0,8)].map(pt);
 extrudePolygon(root,m.paving,landing,.20,.41);
 for(let i=0;i<3;i++){
  const a=12+i*2.3,b=a+2.3,top=.61-(i+1)*.13;
  extrudePolygon(root,m.paving,[landingPoint(a,-8),landingPoint(b,-8),landingPoint(b,8),landingPoint(a,8)].map(pt),.20,top-.20);
 }

}
