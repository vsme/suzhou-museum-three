import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { MuseumVisual as V } from '../config/VisualConfig';
import { plan,pt } from './layout';
import { polygon } from './geometry';
export class Pond {
 readonly root=new T.Group();
 private mirror:Reflector;
 private frame=0;
 private reflectionInterval:number=V.render.reflectionInterval;
 private uniforms={time:{value:0},reflectionTexel:{value:new T.Vector2(1/V.render.reflectionSize,1/V.render.reflectionSize)},reflectionMap:{value:null as T.Texture|null},reflectionMatrix:{value:new T.Matrix4()},reflectivity:{value:V.materials.waterReflectivity}};
 constructor(){
  const material=new T.MeshPhysicalMaterial({color:V.palette.water,roughness:V.materials.waterRoughness,metalness:.02,transmission:.35,thickness:.6,ior:1.333,attenuationColor:new T.Color('#587469'),attenuationDistance:3,clearcoat:.35,clearcoatRoughness:.19,side:T.DoubleSide});
  material.name='water';
  this.mirror=new Reflector(new T.PlaneGeometry(140,140),{textureWidth:V.render.reflectionSize,textureHeight:V.render.reflectionSize,clipBias:.001,multisample:4});
  this.mirror.rotation.x=-Math.PI/2;this.mirror.position.y=.08;this.mirror.updateMatrixWorld();this.uniforms.reflectionMap.value=this.mirror.getRenderTarget().texture;
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,this.uniforms);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPondWorld; varying vec4 vRefUv; uniform mat4 reflectionMatrix;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPondWorld=(modelMatrix*vec4(position,1.)).xyz;vRefUv=reflectionMatrix*vec4(vPondWorld,1.);');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPondWorld;varying vec4 vRefUv;uniform sampler2D reflectionMap;uniform float reflectivity;uniform float time;uniform vec2 reflectionTexel;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 wave=vec2(sin(vPondWorld.x*2.+time*.35)*cos(vPondWorld.z*1.6-time*.2),sin(vPondWorld.z*2.4+time*.27))*.018;
    normal=normalize(normal+vec3(wave,0.));
   `).replace('#include <opaque_fragment>',`vec2 refUV=vRefUv.xy/vRefUv.w+wave*.022;
    // A small reconstruction filter keeps fine railings and foliage stable in reflections.
    vec2 texel=reflectionTexel;
    vec3 reflected=texture2D(reflectionMap,refUV).rgb*.4;
    reflected+=texture2D(reflectionMap,refUV+texel*vec2(1.,0.)).rgb*.15;
    reflected+=texture2D(reflectionMap,refUV-texel*vec2(1.,0.)).rgb*.15;
    reflected+=texture2D(reflectionMap,refUV+texel*vec2(0.,1.)).rgb*.15;
    reflected+=texture2D(reflectionMap,refUV-texel*vec2(0.,1.)).rgb*.15;
    float fresnel=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
    outgoingLight=mix(outgoingLight,reflected,reflectivity+fresnel*.2);
    #include <opaque_fragment>`);
  };
  polygon(this.root,material,plan.pond.map(pt),.085);this.root.name='Reflective museum pond';
 }
 setQuality(size:number,interval:number,samples:number){
  const target=this.mirror.getRenderTarget();
  if(target.samples!==samples){target.dispose();target.samples=samples;}
  target.setSize(size,size);this.uniforms.reflectionTexel.value.set(1/size,1/size);
  this.reflectionInterval=interval;this.frame=0;
 }
 update(time:number,renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,force=false){
  this.uniforms.time.value=time;if(!this.root.visible||(!force&&this.frame++%this.reflectionInterval!==0))return;
  scene.updateMatrixWorld();camera.updateMatrixWorld();this.root.visible=false;
  this.mirror.onBeforeRender(renderer,scene,camera,this.mirror.geometry,this.mirror.material as T.Material,null!);
  this.root.visible=true;this.uniforms.reflectionMatrix.value.copy((this.mirror.material as T.ShaderMaterial).uniforms.textureMatrix.value).multiply(this.mirror.matrixWorld.clone().invert());
 }
 dispose(){this.mirror.dispose();this.mirror.geometry.dispose();}
}
