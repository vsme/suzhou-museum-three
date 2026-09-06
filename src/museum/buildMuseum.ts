import * as T from 'three';
import {buildStoneGarden} from './StoneGarden';
import {buildEastCourt} from './EastCourt';
import {buildEastForecourt} from './EastForecourt';
import { galleryRings,wings,towers,plan,px,pz,pt,rect,photoPoint,type GalleryRing,type Wing } from './layout';
import { createMuseumMaterials,type MuseumMaterials } from './materials';
import { box,bar,quad,wall,gable,asymmetricGable,polygon,extrudePolygon,batch,type P2 } from './geometry';
const Y=.18;
function rectanglePoints(x:number,z:number,w:number,d:number):P2[]{return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];}
function makeWing(root:T.Group,m:MuseumMaterials,data:Wing){
 if(data.id==='entry-west'||data.id==='entry-east'){
  const footprint=(data.id==='entry-west'?[[282,616],[340,616],[340,622],[322,637],[282,637]]:[[392,616],[451,616],[451,637],[411,637],[392,622]]) as P2[];
  const points=footprint.map(pt),h=data.height;
  polygon(root,m.paving,points,Y);
  for(let i=0;i<points.length;i++)wall(root,m,points[i],points[(i+1)%points.length],h,[],Y);
  const roofPoints=footprint.map(([x,z],i)=>new T.Vector3(px(x),h+Y+(i<2?1.1:0),pz(z)));
  for(let i=0;i<points.length;i++){
   const next=(i+1)%points.length,a=points[i],b=points[next],ra=roofPoints[i],rb=roofPoints[next];
   if(ra.y>h+Y+.01||rb.y>h+Y+.01){quad(root,m.wall,[a[0],h+Y,a[1]],[b[0],h+Y,b[1]],rb.toArray() as [number,number,number],ra.toArray() as [number,number,number]);bar(root,m.granite,ra.toArray() as [number,number,number],rb.toArray() as [number,number,number],.16,.22);}
  }
  for(let i=1;i<roofPoints.length-1;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...roofPoints[0].toArray(),...roofPoints[i].toArray(),...roofPoints[i+1].toArray()],3));g.setAttribute('uv',new T.Float32BufferAttribute([points[0][0],points[0][1],points[i][0],points[i][1],points[i+1][0],points[i+1][1]],2));g.computeVertexNormals();root.add(new T.Mesh(g,m.roof));}
  return;
 }
 if(data.id.startsWith('west-axis-')){makeWestPassage(root,m,data);return;}
 const r=rect(data.box),h=data.height;const points=rectanglePoints(r.x,r.z,r.w,r.d);
 polygon(root,m.paving,points,Y);
 for(let i=0;i<4;i++){
  const a=points[i],b=points[(i+1)%4],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(data.corridor&&(i===1||i===3))continue;
  wall(root,m,a,b,h,data.id==='east-front-annexe'?(i===2?[...([975,1050,1125].map(photoX=>({kind:'window' as const,x:r.x-px(photoPoint(photoX,0)[0]),w:2.4,h:2.25,y:1.55}))),{kind:'door' as const,x:r.x-px(photoPoint(1230,0)[0]),w:3.0,h:2.9,y:1.45}]:[]):data.id.startsWith('forecourt-')?(len>8?[-.32,0,.32].map(t=>({kind:'door' as const,x:len*t,w:1.9,h:2.6,y:1.45})):[]):data.hexWindows?[{kind:'hexagon',w:1.45,h:1.9,y:2.65}]:data.windows&&len>3?[{kind:'window',w:len-.9,h:h-1,y:h/2+.1}]:[],Y);
 }
 if(data.id==='east-centre')asymmetricGable(root,m,r.x,r.z,r.w,r.d,h+Y,data.rise);
 else if(data.roof==='flat')box(root,m.roof,r.x,h+Y+.1,r.z,r.w+.2,.25,r.d+.2);
 else gable(root,m,r.x,r.z,r.w+.45,r.d+.45,h+Y-(data.roof==='glass'?data.rise:0),data.rise,data.roof==='gable-z'?'z':data.roof==='glass'&&r.d>r.w?'z':'x',data.roof==='glass');
}
/** Three stepped wall/roof bays; each interior follows its own exterior level. */
function makeWestPassage(root:T.Group,m:MuseumMaterials,data:Wing){
 const r=rect(data.box),h=data.height,half=r.d/2,roofEave=h+Y-data.rise;
 polygon(root,m.paving,rectanglePoints(r.x,r.z,r.w,r.d),Y);
 for(const sign of [-1,1]){
  wall(root,m,[r.x-r.w/2,r.z+sign*half],[r.x+r.w/2,r.z+sign*half],h,
   data.hexWindows?[{kind:'hexagon',x:px(275)-r.x,w:1.55,h:2.0,y:2.4}]:[],Y);
  quad(root,m.glass,[r.x-r.w/2,roofEave,r.z+sign*half],[r.x+r.w/2,roofEave,r.z+sign*half],[r.x+r.w/2,roofEave+data.rise,r.z],[r.x-r.w/2,roofEave+data.rise,r.z]);
  for(let x=r.x-r.w/2;x<=r.x+r.w/2+.01;x+=1.1)bar(root,m.frame,[x,roofEave,r.z+sign*half],[x,roofEave+data.rise,r.z],.075,.1);
  for(let j=1;j<14;j++){const t=j/14;bar(root,m.wood,[r.x-r.w/2,roofEave+data.rise*t-.12,r.z+sign*half*(1-t)],[r.x+r.w/2,roofEave+data.rise*t-.12,r.z+sign*half*(1-t)],.05,.07);}
 }
 bar(root,m.frame,[r.x-r.w/2,roofEave+data.rise,r.z],[r.x+r.w/2,roofEave+data.rise,r.z],.12,.16);
 // Only the strip above the neighbouring roof closes the step: the passage stays open below.
 const neighbour=wings.find(w=>w.id.startsWith('west-axis-')&&w.box[0]===data.box[2]);
 if(neighbour){const x=r.x+r.w/2,lower=neighbour.height;
  for(const sign of [-1,1])quad(root,m.wall,[x,lower+Y-data.rise,r.z+sign*half],[x,lower+Y,r.z],[x,roofEave+data.rise,r.z],[x,roofEave,r.z+sign*half]);
 }
}
/** Four triangular canopy planes: a level ridge and upturned rear corners. */
function hallCanopy(root:T.Group,m:MuseumMaterials,c:number,r:number){
 const w=c+.22;
 const frontPeak:[number,number,number]=[0,6.55,r+3.5],rearValley:[number,number,number]=[0,6.55,r+.12];
 for(const sign of [-1,1]){
  const front:[number,number,number]=[sign*w,4.65,r+3.5],rear:[number,number,number]=[sign*w,6.2,r+.12];
  // The fold is rear-centre to front corner, exactly as traced on the night photograph.
  for(const [a,b,c] of [[frontPeak,front,rearValley],[rearValley,front,rear]]){
   quad(root,m.glass,a,b,c,c);
   for(let j=1;j<15;j++){const t=j/15;
    const p=a.map((v,i)=>v+(b[i]-v)*t) as [number,number,number];
    const q=a.map((v,i)=>v+(c[i]-v)*t) as [number,number,number];p[1]-=.10;q[1]-=.10;
    bar(root,m.wood,p,q,.05,.065);
   }
  }
  for(const [a,b] of [[front,frontPeak],[front,rear],[rear,rearValley]])bar(root,m.granite,a,b,.18,.25);
  bar(root,m.frame,rearValley,front,.12,.16);
 }
 bar(root,m.frame,frontPeak,rearValley,.13,.18);
}
function makeRing(root:T.Group,m:MuseumMaterials,data:GalleryRing){
 const out=rect(data.outer),inner=rect(data.inner),h=data.height;
 const outer=rectanglePoints(out.x,out.z,out.w,out.d),inside=rectanglePoints(inner.x,inner.z,inner.w,inner.d);
 for(let i=0;i<4;i++){
  const next=(i+1)%4,a=outer[i],b=outer[next],c=inside[next],d=inside[i];
  const len=Math.hypot(d[0]-c[0],d[1]-c[1]);
  wall(root,m,a,b,h,[{kind:'window',w:Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])-.8),h:.65,y:h-.65},...(data.id==='east-centre'&&i===3?[{kind:'door' as const,x:-3.5,w:2.3,h:2.8,y:1.6}]:[])],Y);
  wall(root,m,c,d,h,[{kind:'window',w:Math.max(1,len-.7),h:Math.max(2,h-1.2),y:h/2}],Y);
  polygon(root,m.paving,[a,b,c,d],Y);
  const ridgeA:P2=[a[0]+(d[0]-a[0])*.83,a[1]+(d[1]-a[1])*.83],ridgeB:P2=[b[0]+(c[0]-b[0])*.83,b[1]+(c[1]-b[1])*.83];
  quad(root,m.roof,[a[0],h+Y,a[1]],[b[0],h+Y,b[1]],[ridgeB[0],h+Y+data.rise,ridgeB[1]],[ridgeA[0],h+Y+data.rise,ridgeA[1]]);
  quad(root,data.glassInner?m.glass:m.roof,[ridgeA[0],h+Y+data.rise,ridgeA[1]],[ridgeB[0],h+Y+data.rise,ridgeB[1]],[c[0],h+Y,c[1]],[d[0],h+Y,d[1]]);
  bar(root,m.granite,[ridgeA[0],h+Y+data.rise,ridgeA[1]],[ridgeB[0],h+Y+data.rise,ridgeB[1]],.18,.18);
  if(data.glassInner){const n=Math.ceil(len/1.1);for(let j=0;j<n;j++){const t=j/n;bar(root,m.frame,[ridgeA[0]+(ridgeB[0]-ridgeA[0])*t,h+Y+data.rise,ridgeA[1]+(ridgeB[1]-ridgeA[1])*t],[d[0]+(c[0]-d[0])*t,h+Y,d[1]+(c[1]-d[1])*t],.07,.09);}}
 }
 polygon(root,m.gravel,inside,.1);
}
/** Square west hall bodies with raised central bays and quadrilateral corner roofs. */
function makeWestTower(root:T.Group,m:MuseumMaterials,data:typeof towers[number]){
 const g=new T.Group(),r=data.width/2,c=r*.43,low=9.2,high=10.7,lantern=12.8,innerRoof=11.3,cornerLow=2*low-innerRoof;
 const ring=rectanglePoints(0,0,c*2,c*2);
 for(let side=0;side<4;side++){
  const part=new T.Group();part.rotation.y=side*Math.PI/2;
  wall(part,m,[-c,r],[c,r],high,[{kind:'window',w:1.9,h:2.4,y:1.45}],Y);
  bar(part,m.granite,[-c,3.8,r],[c,3.8,r],.19,.28);
  bar(part,m.granite,[-c,high-1.5,r],[c,high-1.5,r],.19,.28);
  bar(part,m.granite,[0,3.8,r],[0,high,r],.16,.28);
  quad(part,m.roof,[-c,high,r],[c,high,r],[c,lantern,c],[-c,lantern,c]);
  for(const sign of [-1,1]){
   quad(part,m.wall,[sign*c,low,r],[sign*c,high,r],[sign*c,lantern,c],[sign*c,11.3,c]);
   bar(part,m.granite,[sign*c,high,r],[sign*c,lantern,c],.2,.26);
   bar(part,m.granite,[sign*c,low,r],[sign*c,11.3,c],.2,.26);
  }
  // Single extruded sloping walls keep upper and lower plaster on exactly the same plane.
  wall(part,m,[c,r],[r,r],low-Y,[],Y,true,cornerLow-Y);
  wall(part,m,[r,r],[r,c],cornerLow-Y,[],Y,true,low-Y);
  quad(part,m.roof,[c,low,r],[r,cornerLow,r],[r,low,c],[c,innerRoof,c]);
  g.add(part);
 }
 for(let i=0;i<4;i++){
  const a=ring[i],b=ring[(i+1)%4];wall(g,m,a,b,3.2,[{kind:'diamond',w:.82,h:.82,y:1.75}],lantern);
  quad(g,m.glass,[a[0],13.4,a[1]],[b[0],13.4,b[1]],[0,15.2,0],[0,15.2,0]);bar(g,m.frame,[a[0],13.4,a[1]],[0,15.2,0],.085,.09);
 }
 polygon(g,m.paving,[[-r,-r],[r,-r],[r,r],[-r,r]],Y);
 g.position.set(px(data.center[0]),0,pz(data.center[1]));root.add(g);
}
/** Raised connecting volume between the west halls, visible in museum photographs 30/35. */
function westHallLink(root:T.Group,m:MuseumMaterials){
 const r=5.65,c=r*.43,z0=pz(435)+r,z1=pz(552)-r,x=px(202),shoulder=9.2,eave=2*shoulder-11.3,top=10.7;
 for(const sign of [-1,1]){
  const outer=x+sign*r,inner=x+sign*c;
  wall(root,m,[outer,z0],[outer,z1],eave-Y,[],Y);
  // Both ends share the exact full edge of the adjacent planar diamond roofs.
  quad(root,m.roof,[outer,eave,z0],[outer,eave,z1],[inner,shoulder,z1],[inner,shoulder,z0]);
  wall(root,m,[inner,z0],[inner,z1],top-shoulder,[],shoulder);
 }
 gable(root,m,x,(z0+z1)/2,c*2,z1-z0,top-.60,.60,'z',true);
}
/** Main hall: four tall portals, four lower diagonal walls, and interlocking square/diamond roofs. */
function makeTower(root:T.Group,m:MuseumMaterials,data:typeof towers[number]){
 if(!data.entry){makeWestTower(root,m,data);return;}
 const g=new T.Group(),r=data.width/2,c=r*.43,low=6.2,high=9.65,shoulder=11.05,lantern=12.8,half=2.55,rho=half*Math.SQRT2;
 for(let side=0;side<4;side++){
  const q=new T.Group();q.rotation.y=side*Math.PI/2;
  wall(q,m,[-c,r],[c,r],high,[{kind:'door',w:c*2-.45,h:5.45,y:2.93},{kind:'triangle',w:c*2-.45,h:2.1,y:6.72}],Y);
  wall(q,m,[c,r],[r,c],low,[{kind:'hexagon',w:1.18,h:1.65,y:2.8}],Y);
  quad(q,m.roof,[-c,high,r],[c,high,r],[c,shoulder,c],[-c,shoulder,c]);
  for(const sign of [-1,1]){
   quad(q,m.wall,[sign*c,low,r],[sign*c,high,r],[sign*c,shoulder,c],[sign*c,9.15,c]);
   bar(q,m.granite,[sign*c,high,r],[sign*c,shoulder,c],.2,.26);
   bar(q,m.granite,[sign*c,low,r],[sign*c,9.15,c],.2,.26);
  }
  quad(q,m.glass,[c,low,r],[r,low,c],[c,9.15,c],[c,9.15,c]);
  bar(q,m.frame,[c,low,r],[c,9.15,c],.13,.14);bar(q,m.frame,[r,low,c],[c,9.15,c],.13,.14);
  quad(q,m.glass,[-c,shoulder,c],[c,shoulder,c],[0,lantern,rho],[0,lantern,rho]);
  bar(q,m.frame,[-c,shoulder,c],[0,lantern,rho],.14,.17);bar(q,m.frame,[c,shoulder,c],[0,lantern,rho],.14,.17);
  bar(q,m.frame,[0,shoulder,c],[0,lantern,rho],.08,.1);
  quad(q,m.roof,[c,shoulder,c],[rho,lantern,0],[0,lantern,rho],[0,lantern,rho]);
  if(side===0)hallCanopy(q,m,c,r);
  g.add(q);
 }
 const upper:P2[]=[[0,-rho],[rho,0],[0,rho],[-rho,0]];
 for(let i=0;i<4;i++){
  const a=upper[i],b=upper[(i+1)%4];wall(g,m,a,b,3.2,[{kind:'diamond',w:.85,h:.85,y:1.85}],lantern);
  quad(g,m.glass,[a[0],13.55,a[1]],[b[0],13.55,b[1]],[0,15.1,0],[0,15.1,0]);
  bar(g,m.frame,[a[0],13.55,a[1]],[0,15.1,0],.1,.12);
 }
 polygon(g,m.paving,[[-c,-r],[c,-r],[r,-c],[r,c],[c,r],[-c,r],[-r,c],[-r,-c]],Y);
 g.position.set(px(data.center[0]),0,pz(data.center[1]));root.add(g);
}

function gazebo(root:T.Group,m:MuseumMaterials){
 const [x,z]=pt(plan.gazebo),g=new T.Group();
 g.name='Octagonal pavilion with square upper lantern';
 const radius=4.15,c=radius*Math.cos(Math.PI/8),k=radius*Math.sin(Math.PI/8);
 const ring:P2[]=[[-k,-c],[k,-c],[c,-k],[c,k],[k,c],[-k,c],[-c,k],[-c,-k]];
 // One solid stone plinth: one top surface, eight side faces, no coincident cap.
 const baseTop=.78,baseBottom=-.38;
 polygon(g,m.paving,ring,baseTop);
 const plinth=new T.MeshStandardMaterial({name:'pavilion-grey-stone-base',color:'#8d8b83',roughness:.86});
 for(let i=0;i<8;i++){
  const a=ring[i],b=ring[(i+1)%8];
  quad(g,plinth,[a[0],baseTop,a[1]],[b[0],baseTop,b[1]],[b[0],baseBottom,b[1]],[a[0],baseBottom,a[1]]);
 }

 // The lower roof is an octagonal hip meeting a square throat; the upper roof is square.
 const roofGlass=new T.MeshPhysicalMaterial({name:'pavilion-warm-roof-glass',color:'#d9c8a4',roughness:.24,metalness:0,transmission:.38,thickness:.06,ior:1.45,side:T.DoubleSide});
 const lowerEave=3.05,shoulder=4.75,throat=1.65,eaveC=4.75,eaveK=eaveC*Math.tan(Math.PI/8);
 const mix=(a:readonly number[],b:readonly number[],t:number):[number,number,number]=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 for(let side=0;side<4;side++){
  const q=new T.Group();q.rotation.y=side*Math.PI/2;
  const a:[number,number,number]=[-eaveK,lowerEave,-eaveC],b:[number,number,number]=[eaveK,lowerEave,-eaveC],d:[number,number,number]=[-throat,shoulder,-throat],e:[number,number,number]=[throat,shoulder,-throat],corner:[number,number,number]=[eaveC,lowerEave,-eaveK];
  quad(q,roofGlass,a,b,e,d);quad(q,roofGlass,b,corner,e,e);
  bar(q,m.frame,a,b,.11,.14);bar(q,m.frame,b,corner,.11,.14);bar(q,m.frame,a,d,.08,.1);bar(q,m.frame,b,e,.08,.1);bar(q,m.frame,d,e,.08,.1);
  for(let i=1;i<5;i++)bar(q,m.frame,mix(a,b,i/5),mix(d,e,i/5),.045,.06);
  for(let i=1;i<4;i++){
   const t=i/4;bar(q,m.frame,mix(a,d,t),mix(b,e,t),.045,.06);bar(q,m.frame,mix(b,e,t),mix(corner,e,t),.045,.06);
  }
  bar(q,m.frame,mix(b,corner,.5),e,.045,.06);
  // Open clerestory and its four tall corner supports.
  bar(q,m.frame,[throat,baseTop,-throat],[throat,5.22,-throat],.13,.13);
  bar(q,m.frame,[-throat,5.12,-throat],[throat,5.12,-throat],.1,.12);
  const upper=2.7,upperK=1.85,upperEave=5.2,peak:[number,number,number]=[0,6.55,0];
  const ua:[number,number,number]=[-upperK,upperEave,-upper],ub:[number,number,number]=[upperK,upperEave,-upper],uc:[number,number,number]=[upper,upperEave,-upperK];
  quad(q,m.glass,ua,ub,peak,peak);quad(q,m.glass,ub,uc,peak,peak);bar(q,m.frame,ua,ub,.11,.14);bar(q,m.frame,ub,uc,.11,.14);bar(q,m.frame,ua,peak,.08,.1);bar(q,m.frame,ub,peak,.08,.1);
  for(let i=1;i<4;i++)bar(q,m.frame,mix(ua,ub,i/4),peak,.045,.06);
  bar(q,m.frame,mix(ua,peak,.46),mix(ub,peak,.46),.045,.06);
  g.add(q);
 }
 for(let i=0;i<8;i++){
  const a=ring[i],b=ring[(i+1)%8];
  bar(g,m.frame,[a[0]*.94,baseTop,a[1]*.94],[a[0]*.94,lowerEave,a[1]*.94],.115,.115);
  if(i!==6){
   bar(g,m.frame,[a[0]*.94,1.62,a[1]*.94],[b[0]*.94,1.62,b[1]*.94],.1,.12);
   bar(g,m.frame,[a[0]*.94,1.14,a[1]*.94],[b[0]*.94,1.14,b[1]*.94],.07,.08);
  }
 }
 bar(g,m.frame,[0,6.55,0],[0,7.0,0],.065,.065);
 const finial=new T.Mesh(new T.SphereGeometry(.10,12,8),m.frame);finial.position.set(0,6.88,0);g.add(finial);
 g.position.set(x,0,z);root.add(g);
}
function gardensAndBoundary(root:T.Group,m:MuseumMaterials){
 const pond=plan.pond.map(pt);
 // Shore coping, including the octagonal lobby's north terrace.
 for(let i=plan.northShore.length-1;i<pond.length;i++){if(i>=plan.northShore.length&&i<plan.northShore.length+plan.eastWaterEdge.length-1)continue;const a=pond[i],b=pond[(i+1)%pond.length];bar(root,m.granite,[a[0],.1,a[1]],[b[0],.1,b[1]],.25,.32);}
 for(let i=1;i<plan.backWall.length;i++)wall(root,m,pt(plan.backWall[i-1]),pt(plan.backWall[i]),plan.backWallHeights[i-1],[],0,false);
 for(let i=1;i<plan.backWall.length;i++){const a=pt(plan.backWall[i-1]),b=pt(plan.backWall[i]),h=plan.backWallHeights[i-1];bar(root,m.roof,[a[0],h,a[1]],[b[0],h,b[1]],.22,.65);}
 // Right and left perimeter walls follow the first-floor outline.
 for(const path of [ [[126,70],[126,637],[282,637]], [[451,637],[614,637],[614,340]] ] as const){for(let i=1;i<path.length;i++)wall(root,m,pt(path[i-1]),pt(path[i]),3.2,[],0);}
 // Bridge decks, rails and piers are authored in Blender; see build-details.py.
 // Small shore landings called out in the site aerial: hall corner and west tree terrace.
 for(const outline of [ [[350,449],[382,449],[382,459],[350,459]], [photoPoint(274,515),photoPoint(419,515),photoPoint(419,605),photoPoint(274,605)] ] as P2[][])extrudePolygon(root,m.paving,outline.map(pt),.06,.18);
 // North-facing landing directly outside the central hall, as marked in the frontal photograph.
 for(const x of [351,357,363,369,375,381])bar(root,m.frame,[px(x),.24,pz(449.5)],[px(x),1.04,pz(449.5)],.035,.045);
 bar(root,m.frame,[px(350.5),1.04,pz(449.5)],[px(381.5),1.04,pz(449.5)],.045,.05);
 // Low octagonal pine planter, visible in the built entrance courtyard (museum GAC photo 30).
 const planter=Array.from({length:8},(_,i):P2=>[px(315)+Math.cos(Math.PI/8+i*Math.PI/4)*2.05,pz(546)+Math.sin(Math.PI/8+i*Math.PI/4)*2.05]);
 for(let i=0;i<8;i++){const a=planter[i],b=planter[(i+1)%8];bar(root,m.granite,[a[0],.27,a[1]],[b[0],.27,b[1]],.48,.26);}
 polygon(root,m.soil,planter,.24);
 // Front courtyard: central axis paving with pale mineral gravel beds.
 const fore=rect(plan.forecourt);box(root,m.gravel,fore.x,0,fore.z,fore.w,.08,fore.d);
 box(root,m.paving,0,.075,fore.z,6.4,.15,fore.d+.8);
 box(root,m.paving,fore.x,.078,pz(577),fore.w,.15,3.2);
 // Double-eave entrance gate is authored as a separate Blender component.

}
export function buildMuseum(){
 const m=createMuseumMaterials(),root=new T.Group();root.name='Suzhou Museum — built-photo reconstruction';
 const add=(name:string,build:(g:T.Group)=>void)=>{const group=new T.Group();group.name=name;build(group);root.add(batch(group));};
 for(const data of galleryRings)add(data.id,g=>makeRing(g,m,data));
 for(const data of wings)add(data.id,g=>makeWing(g,m,data));
 for(const data of towers)add(data.id,g=>makeTower(g,m,data));
 add('east-garden-court',g=>buildEastCourt(g,m));
 add('east-forecourt-building-complex',g=>buildEastForecourt(g,m));
 add('west-hall-raised-link',g=>westHallLink(g,m));
 add('layered-stone-garden',g=>buildStoneGarden(g,m));
 add('water-pavilion',g=>gazebo(g,m));add('courtyards-boundaries-and-stone-bridge',g=>gardensAndBoundary(g,m));
 root.userData={source:'Built photographs take priority: user aerials 2026-09-06; Suzhou Museum Google Arts & Culture photographs. Old published plan used only as a coordinate reference.',scale:'Reference scale inferred; not survey-grade',units:'meters',coordinateSystem:'X east, Y up, Z south',authorship:'Independent reconstruction; photos are reference only'};
 return root;
}
