import * as T from 'three';
import {px,pz} from './layout';
import {stoneWallZ,northWaterZ,beachHeight} from './shore';
import type {MuseumMaterials} from './materials';
/** Individually sized cut-stone silhouettes, in staggered rear, middle and foreground layers. */
export function buildStoneGarden(root:T.Group,m:MuseumMaterials){
 const outlines=[
  [[-.55,0],[-.48,.30],[-.32,.42],[-.14,.86],[.02,1],[.13,.88],[.27,.66],[.48,.22],[.55,0]],
  [[-.52,0],[-.47,.26],[-.35,.73],[-.24,.92],[-.03,1],[.20,.96],[.40,.81],[.48,.42],[.51,0]],
  [[-.56,0],[-.43,.54],[-.16,.72],[.02,1],[.15,.90],[.35,.39],[.49,.30],[.56,0]],
  [[-.59,0],[-.49,.40],[-.25,.81],[.10,1],[.38,.86],[.57,.35],[.60,0]],
 ];
 // x in plan pixels; depth fraction across the gravel bank; height/width/thickness in metres.
 const stones=[
  [289,.18,.85,2.0,.30,0],[309,.20,1.25,2.1,.35,2],[328,.20,1.70,2.4,.40,0],[337,.24,1.1,1.7,.25,2],
  [356,.19,1.65,2.5,.35,0],[377,.23,2.25,2.25,.48,2],[394,.20,2.8,2.25,.55,1],[436,.18,3.75,2.65,.70,1],
  [294,.47,1.25,2.6,.60,2],[316,.45,.90,2.5,.45,0],[335,.50,1.20,2.1,.45,3],[355,.49,1.90,2.7,.60,2],
  [369,.49,1.2,2.25,.40,0],[388,.46,1.65,2.65,.68,1],[409,.50,2.65,2.25,.80,1],[426,.43,1.65,1.65,.60,2],
  [287,.76,.48,2.7,.70,3],[305,.80,.78,3.2,.95,3],[325,.75,.52,2.6,.55,3],[343,.80,.92,2.2,.75,1],
  [365,.78,.58,3.0,.75,3],[382,.79,.72,2.5,.65,3],[399,.76,1.05,2.1,.80,1],[417,.80,.68,2.4,.70,3],
 ];
 stones.forEach(([x,t,h,w,depth,profile],i)=>{
  const shape=new T.Shape();outlines[profile].forEach(([a,b],j)=>j?shape.lineTo(a*w,b*h):shape.moveTo(a*w,b*h));shape.closePath();
  const group=new T.Group();group.name=`Stonescape ${i+1} ${t<.3?'rear':t<.6?'middle':'foreground'}`;
  const bodyGeo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),positions=bodyGeo.getAttribute('position'),keep:number[]=[];
  for(let v=0;v<positions.count;v+=3)if(![0,1,2].every(j=>Math.abs(positions.getZ(v+j)-depth)<1e-5))keep.push(v,v+1,v+2);
  const shell=new T.BufferGeometry();for(const name of ['position','normal','uv']){const attribute=bodyGeo.getAttribute(name),values:number[]=[];for(const v of keep)for(let k=0;k<attribute.itemSize;k++)values.push(attribute.array[v*attribute.itemSize+k]);shell.setAttribute(name,new T.Float32BufferAttribute(values,attribute.itemSize));}
  bodyGeo.dispose();const body=new T.Mesh(shell,m.stone);body.castShadow=true;body.receiveShadow=true;group.add(body);
  const face=new T.Mesh(new T.ShapeGeometry(shape),m.cutStone);face.position.z=depth;face.castShadow=true;face.receiveShadow=true;group.add(face);
  group.rotation.y=[-.12,.07,-.04,.11,.02][i%5];
  const rear=stoneWallZ(x),shore=northWaterZ(x),z=rear+(shore-rear)*t;
  // Leave clear gravel behind every stone, including beside the wall return.
  const wall=Math.max(stoneWallZ(x-w*2.75),stoneWallZ(x+w*2.75));
  const minClear=wall+(.55+.6*w*Math.abs(Math.sin(group.rotation.y)))/.2;
  const placedZ=Math.max(z,minClear);
  group.position.set(px(x),beachHeight(x,placedZ)-.05,pz(placedZ));root.add(group);
 });
}
