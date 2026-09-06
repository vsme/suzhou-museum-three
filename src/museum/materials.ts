import * as T from 'three';
import { MuseumVisual as V } from '../config/VisualConfig';
export type MaterialName='wall'|'granite'|'roof'|'paving'|'stone'|'pebble'|'gravel'|'glass'|'frame'|'wood'|'soil'|'cutStone';
export function createMuseumMaterials(){
 const p=V.palette,m=V.materials;
 const mats={
  wall:new T.MeshStandardMaterial({color:p.wall,roughness:m.wallRoughness,side:T.DoubleSide}),
  granite:new T.MeshStandardMaterial({color:p.granite,roughness:m.stoneRoughness}),
  roof:new T.MeshStandardMaterial({color:p.roof,roughness:m.roofRoughness,side:T.DoubleSide}),
  paving:new T.MeshStandardMaterial({color:p.paving,roughness:.8}),
  stone:new T.MeshStandardMaterial({color:p.stone,roughness:.92}),
  cutStone:new T.MeshStandardMaterial({color:'#a2a79d',roughness:.94}),
  pebble:new T.MeshStandardMaterial({color:p.pebble,roughness:1}),
  gravel:new T.MeshStandardMaterial({color:p.gravel,roughness:1}),
  glass:new T.MeshPhysicalMaterial({color:'#d0dedf',roughness:.09,metalness:0,transmission:.88,thickness:.035,ior:1.45,side:T.DoubleSide,envMapIntensity:1.15}),
  frame:new T.MeshStandardMaterial({color:p.frame,roughness:.43,metalness:.25}),
  wood:new T.MeshStandardMaterial({color:p.wood,roughness:.72}),
  soil:new T.MeshStandardMaterial({color:p.soil,roughness:1}),
 };
 for(const [name,material] of Object.entries(mats)){material.name=name;if(name!=='glass')surface(material,name as MaterialName);}
 return mats;
}
export type MuseumMaterials=ReturnType<typeof createMuseumMaterials>;
function surface(material:T.MeshStandardMaterial,kind:MaterialName){
 material.onBeforeCompile=s=>{
  s.uniforms.uGrain={value:V.materials.grain};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWorldSurface; varying vec2 vMaterialUV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWorldSurface=(modelMatrix*vec4(position,1.0)).xyz; vMaterialUV=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWorldSurface; varying vec2 vMaterialUV; uniform float uGrain;
   float hashS(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   float noiseS(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hashS(i),hashS(i+vec3(1,0,0)),f.x),mix(hashS(i+vec3(0,1,0)),hashS(i+vec3(1,1,0)),f.x),f.y),mix(mix(hashS(i+vec3(0,0,1)),hashS(i+vec3(1,0,1)),f.x),mix(hashS(i+vec3(0,1,1)),hashS(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
   float nearFactor=1.-smoothstep(60.,180.,length(vViewPosition));
   float grain=noiseS(vWorldSurface*9.0)*.4+noiseS(vWorldSurface*1.7)*.6;
   diffuseColor.rgb*=1.+(grain-.5)*uGrain*nearFactor;
   ${kind==='roof'?`vec2 grid=vec2(vMaterialUV.x+vMaterialUV.y,vMaterialUV.y-vMaterialUV.x)/.42;vec2 edges=abs(fract(grid-.5)-.5)/max(fwidth(grid),vec2(.001));float join=1.-clamp(min(edges.x,edges.y),0.,1.);diffuseColor.rgb*=1.-join*.19*nearFactor;`:''}
   ${kind==='paving'?`vec2 grid=vWorldSurface.xz/vec2(1.2,.8);grid.x+=mod(floor(grid.y),2.)*.5;vec2 edges=abs(fract(grid-.5)-.5)/max(fwidth(grid),vec2(.001));float join=1.-clamp(min(edges.x,edges.y),0.,1.);float tile=hashS(vec3(floor(grid),0.));diffuseColor.rgb*=(.97+tile*.06)*(1.-join*.18*nearFactor);`:''}
   ${(kind==='stone'||kind==='cutStone')?`float strata=noiseS(vec3(vWorldSurface.x*.8+vWorldSurface.y*2.5,vWorldSurface.y*6.,vWorldSurface.z*.8));diffuseColor.rgb*=mix(vec3(.65,.63,.53),vec3(1.1,1.07,1.02),smoothstep(.24,.75,strata));`:''}
   ${kind==='wall'?`diffuseColor.rgb*=1.-(1.-smoothstep(.4,1.6,vWorldSurface.y))*.025;`:''}
  `);
 };
 material.customProgramCacheKey=()=>`museum-natural-${kind}`;
}

/** CC0 mineral scan; the roof pattern is authored from the museum's diamond stone courses. */
export async function applyMuseumTextures(m:MuseumMaterials,renderer:T.WebGLRenderer){
 const loader=new T.TextureLoader();
 const [normal,color]=await Promise.all([loader.loadAsync('/textures/granite-normal.jpg'),loader.loadAsync('/textures/granite-color.jpg')]);
 for(const t of [normal,color]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.435,.435);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
 color.colorSpace=T.SRGBColorSpace;
 for(const name of ['granite','roof','stone'] as const){m[name].normalMap=normal;m[name].normalScale.setScalar(name==='stone'?.32:.14);m[name].needsUpdate=true;}
 // The sliced courtyard stones are pale mineral faces, not polished dark granite.
 m.stone.color.set('#a6a596');color.dispose();
}
