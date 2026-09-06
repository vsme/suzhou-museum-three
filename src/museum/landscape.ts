import * as T from 'three';
import { MuseumVisual as V } from '../config/VisualConfig';
import { trees,contextTrees,pt,px,pz,plan,type TreeSpec,type PlantSpecies } from './layout';
import { createMuseumMaterials } from './materials';
import { box,bar,batch,polygon,quad } from './geometry';
import {stoneWallZ,northWaterZ,beachHeight} from './shore';
import { seededRandom } from './random';
function leafGeometry(kind:PlantSpecies){
 const width=kind==='pine'?.009:kind==='bamboo'?.022:kind==='cypress'?.042:.065;
 const length=kind==='pine'?.16:kind==='bamboo'?.24:kind==='cypress'?.18:.19;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-length/2,-width,0,0,0,.019,0,width,0,0,0,0,length/2],3));g.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);g.computeVertexNormals();return g;
}
/** Individual plant silhouettes are authored from site photographs; randomness only breaks repetition. */
function createTree(spec:TreeSpec){
 const random=seededRandom(spec.seed),root=new T.Group(),branches=new T.Group(),h=spec.height,w=spec.spread;
 const pine=spec.species==='pine',bamboo=spec.species==='bamboo',cypress=spec.species==='cypress';
 const trunkMat=new T.MeshStandardMaterial({color:bamboo?'#849153':pine?'#75695a':'#756e60',roughness:.96});trunkMat.name='botanical-trunk';
 const leafMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,envMapIntensity:.55,side:T.DoubleSide});leafMat.name=`botanical-leaf-${spec.species}`;
 const records:{p:T.Vector3;s:number;rotation:T.Euler;color:T.Color}[]=[];
 const palette=pine?['#304c33','#3e5735','#4e633d']:cypress?['#2f493e','#385343','#48634c']:bamboo?['#476333','#637a3b','#76904b']:['#35582c','#456936','#56753a','#627d3f'];
 const colors=palette.map(c=>new T.Color(c));
 function stem(a:T.Vector3,b:T.Vector3,ra:number,rb:number){
  const d=b.clone().sub(a),mesh=new T.Mesh(new T.CylinderGeometry(rb,ra,d.length(),9),trunkMat);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());mesh.castShadow=true;branches.add(mesh);
 }
 function leavesAt(center:T.Vector3,r:number,count:number,flatten=1,scale=1){
  for(let i=0;i<count;i++){
   const theta=random()*Math.PI*2,u=random()*2-1,rr=Math.cbrt(random())*r;
   const p=center.clone().add(new T.Vector3(Math.sqrt(1-u*u)*Math.cos(theta)*rr,u*rr*flatten,Math.sqrt(1-u*u)*Math.sin(theta)*rr));
   records.push({p,s:(.75+random()*.65)*scale,rotation:new T.Euler((random()-.5)*1.6,random()*Math.PI*2,(random()-.5)*1.4),color:colors[Math.floor(random()*colors.length)]});
  }
 }
 if(bamboo){
  const count=Math.round(w*11);
  for(let i=0;i<count;i++){
   const angle=random()*6.283,r=Math.sqrt(random())*w*.47,base=new T.Vector3(Math.cos(angle)*r,0,Math.sin(angle)*r),height=h*(.70+random()*.3),lean=new T.Vector3((random()-.5)*.65,height,(random()-.5)*.65);
   stem(base,base.clone().add(lean),.027+random()*.015,.012);
   for(let yy=.45;yy<height;yy+=.48){const pos=base.clone().addScaledVector(lean,yy/height);const ring=new T.Mesh(new T.CylinderGeometry(.043,.043,.022,7),trunkMat);ring.position.copy(pos);branches.add(ring);}
   for(let j=0;j<6;j++){
    const t=.66+j*.053,a=random()*6.283,start=base.clone().addScaledVector(lean,t),end=start.clone().add(new T.Vector3(Math.cos(a)*.7,.12,Math.sin(a)*.7));stem(start,end,.012,.0025);leavesAt(end,.48,52,.32,.95);
   }
  }
 }else if(pine){
  // Crooked trunk and deliberately pruned horizontal foliage pads, not a conical tree.
  const lean=spec.lean??.35;
  const trunk=[new T.Vector3(),new T.Vector3(-.12,h*.24,.08),new T.Vector3(lean*.55,h*.48,-.07),new T.Vector3(lean,h*.72,.05),new T.Vector3(lean*.8,h*.92,0)];
  for(let i=0;i<trunk.length-1;i++)stem(trunk[i],trunk[i+1],.19-i*.037,.155-i*.037);
  for(let i=0;i<9;i++){
   const t=i/8,angle=i*2.31+.25,start=new T.Vector3(lean*(.3+t*.6),h*(.30+t*.52),0);
   const radius=w*(.39-t*.22),end=new T.Vector3(start.x+Math.cos(angle)*radius,h*(.43+t*.47),Math.sin(angle)*radius);
   const bend=start.clone().lerp(end,.55);bend.y-=.15;stem(start,bend,.08-t*.04,.043-t*.02);stem(bend,end,.043-t*.02,.014);
   for(let j=0;j<4;j++){
    const a=angle+(j-1.5)*.65,tip=end.clone().add(new T.Vector3(Math.cos(a)*w*.12,(random()-.5)*.15,Math.sin(a)*w*.12));stem(end,tip,.015,.004);leavesAt(tip,w*(.13-t*.025),520,.20,1.15);
   }
  }
 }else if(cypress){
  const tip=new T.Vector3(.12,h,0);stem(new T.Vector3(),tip,.20,.022);
  // Narrow upright habit with uneven pointed branch sprays, as at the east landing.
  for(let i=0;i<32;i++){
   const t=.18+i/32*.76,a=i*2.399,extent=w*.43*Math.pow(1-t,.65),start=new T.Vector3(0,h*t,0);
   const end=new T.Vector3(Math.cos(a)*extent,h*t+extent*.4,Math.sin(a)*extent);stem(start,end,.065*(1-t)+.007,.008);
   leavesAt(end,Math.max(.12,extent*.63),820,1.65,.94);
   if(i%2===0)leavesAt(start,extent*.75,320,1.5,.95);
  }
  leavesAt(tip.clone().multiplyScalar(.95),.18,220,2.1,.8);
 }else{
  // Osmanthus-like multi-stem, broad flattened crown; distant unidentified crowns stay irregular.
  const background=spec.species==='canopy',baseHeight=h*(background?.36:.38),n=background?18:15;
  for(let k=0;k<3;k++){
   const a=k*2.1,elbow=new T.Vector3(Math.cos(a)*.20,baseHeight*.6,Math.sin(a)*.20);
   stem(new T.Vector3((k-1)*.075,0,0),elbow,Math.max(.035,h*.024),Math.max(.02,h*.015));
   stem(elbow,new T.Vector3(Math.cos(a)*w*.13,h*.55,Math.sin(a)*w*.13),Math.max(.02,h*.016),Math.max(.012,h*.008));
  }
  for(let i=0;i<n;i++){
   const a=i*2.399,radius=w*(.19+random()*.12),start=new T.Vector3(Math.cos(a)*w*.06,h*.40,Math.sin(a)*w*.06);
   const end=new T.Vector3(Math.cos(a)*radius,h*((background?.70:.63)+random()*.17),Math.sin(a)*radius);
   const middle=start.clone().lerp(end,.5);middle.y-=.12;stem(start,middle,Math.max(.012,h*.012),Math.max(.006,h*.007));stem(middle,end,Math.max(.006,h*.007),.005);
   leavesAt(end,w*.24,background?680:880,background?.72:.65,h<2?.7:1.0);
  }
 }
 const leaves=new T.InstancedMesh(leafGeometry(spec.species),leafMat,records.length),dummy=new T.Object3D();
 records.forEach((r,i)=>{dummy.position.copy(r.p);dummy.scale.setScalar(r.s);dummy.rotation.copy(r.rotation);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,r.color);});leaves.castShadow=true;leaves.receiveShadow=true;leaves.instanceMatrix.needsUpdate=true;
 root.add(batch(branches),leaves);const [x,z]=pt(spec.point);root.position.set(x,spec.base??.18,z);root.name=spec.name??`${spec.species}-${spec.seed}`;return root;
}
/** Keep individual plants in source exports; collapse only the runtime draw batches. */
function batchPlants(group:T.Group){
 group.updateMatrixWorld(true);
 const branches=new T.Group(),trunks=new Map<string,T.Material>();
 const species=new Map<string,{geometry:T.BufferGeometry;material:T.Material;items:{matrix:T.Matrix4;color:T.Color}[]}>();
 group.traverse(o=>{
  if(o instanceof T.InstancedMesh){
   const key=Array.from(o.geometry.attributes.position.array).join(',');
   let entry=species.get(key);if(!entry){entry={geometry:o.geometry.clone(),material:o.material as T.Material,items:[]};species.set(key,entry);}
   for(let i=0;i<o.count;i++){const matrix=new T.Matrix4(),color=new T.Color();o.getMatrixAt(i,matrix);o.getColorAt(i,color);entry.items.push({matrix:matrix.premultiply(o.matrixWorld),color});}
  }else if(o instanceof T.Mesh){
   const mat=o.material as T.MeshStandardMaterial,key=mat.color.getHexString();if(!trunks.has(key))trunks.set(key,mat);
   const mesh=new T.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld),trunks.get(key));branches.add(mesh);
  }
 });
 group.clear();group.add(batch(branches));
 branches.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});
 for(const [key,entry] of species){
  const mesh=new T.InstancedMesh(entry.geometry,entry.material,entry.items.length);mesh.name=`Batched foliage ${key.length}`;
  entry.items.forEach((item,i)=>{mesh.setMatrixAt(i,item.matrix);mesh.setColorAt(i,item.color);});mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
}
export function createLandscape(optimize=false){
 const group=new T.Group();group.name='Botanical landscaping';
 for(const spec of trees)group.add(createTree(spec));
 for(const spec of contextTrees)group.add(createTree(spec));
 if(optimize)batchPlants(group);
 const m=createMuseumMaterials(),details=new T.Group();details.name='Courtyard ground detail';
 // A loose mineral bank slopes continuously from the wall to the submerged pond floor.
 const random=seededRandom(2006),count=9000,pebbles=new T.InstancedMesh(new T.SphereGeometry(1,5,3),m.pebble,count),dummy=new T.Object3D();
 pebbles.name='Loose gravel from wall into water';
 for(let i=0;i<count;i++){
  const x=plan.northShore[0][0]+random()*(plan.northShore.at(-1)![0]-plan.northShore[0][0]),back=stoneWallZ(x),z=back+random()*(northWaterZ(x)+8-back),r=.045+random()*.045;
  dummy.position.set(px(x),beachHeight(x,z)+r*.3,pz(z));dummy.scale.set(r,r*.56,r*.8);dummy.rotation.set(random(),random(),random());dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix);
 }pebbles.receiveShadow=true;group.add(pebbles);
 const turn=plan.backWall[2][0],stations=[...plan.northShore.map(p=>p[0]),turn-.1,turn+.1].sort((a,b)=>a-b);
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i];
  const cross=(x:number)=>{const back=stoneWallZ(x),shore=northWaterZ(x);return [back,back+(shore-back)*.6,shore,shore+8].map(z=>[px(x),beachHeight(x,z),pz(z)] as [number,number,number]);};
  const aa=cross(a),bb=cross(b);
  for(let j=0;j<3;j++)quad(details,m.pebble,aa[j],bb[j],bb[j+1],aa[j+1]);
 }
 // Pond lilies, clustered on the west margin, without an artificial uniform grid.
 const padMat=new T.MeshStandardMaterial({color:V.palette.leaves[1],roughness:.74,side:T.DoubleSide});
 const pads=new T.InstancedMesh(new T.CircleGeometry(.14,12,0,Math.PI*1.88),padMat,170);
 for(let i=0;i<170;i++){dummy.position.set(px(249+random()*18),.11,pz(407+random()*24));dummy.rotation.set(-Math.PI/2,0,random()*Math.PI*2);dummy.scale.setScalar(.5+random());dummy.updateMatrix();pads.setMatrixAt(i,dummy.matrix);}group.add(pads);
 // The observation platform is a raised stone deck authored with the bridges in Blender.
 const pondWorld=plan.pond.map(pt);polygon(details,m.pebble,pondWorld,-.225);
 // Small path lights are visible in the published entrance courtyard photographs.
 for(const x of [-8.5,9.5])for(const z of [12,24]){box(details,m.granite,x,.4,z,.38,.8,.38);box(details,m.glass,x,.61,z+.2,.27,.2,.02);}
 // Bench edges in the court.
 for(const x of [-11.4,11.4]){bar(details,m.granite,[x,.42,14],[x,.42,20],.45,.18);box(details,m.granite,x,.2,15,.3,.4,.4);box(details,m.granite,x,.2,19,.3,.4,.4);}
 group.add(batch(details));return group;
}
