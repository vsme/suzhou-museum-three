import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { MuseumAOPass } from './MuseumAOPass';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { MuseumVisual as V } from '../config/VisualConfig';
import { createMuseumMaterials,applyMuseumTextures,type MaterialName } from './materials';
import { createLandscape } from './landscape';
import { CameraController } from './CameraController';
import { Pond } from './Pond';
import { detailsVersion } from './detailsVersion';
import { museumAssetVersion } from './assetVersion';
import { box,batch,polygonWithHole } from './geometry';
import {plan,pt} from './layout';
import {AdaptiveQuality,qualityProfiles,type QualityMode} from './RenderQuality';
export class MuseumEngine{
 readonly scene=new T.Scene();
 private atmosphere=new Sky();
 readonly camera=new T.PerspectiveCamera(V.camera.fov,1,.15,1000);
 readonly renderer:T.WebGLRenderer;
 readonly cameraController:CameraController;
 readonly pond=new Pond();
 readonly vegetation:T.Group;
 readonly ready:Promise<void>;
 private quality=new AdaptiveQuality();
 private assetsReady=false;
 private composer:EffectComposer;
 private ao:MuseumAOPass;
 readonly sun=new T.DirectionalLight(V.lighting.sunColor,V.lighting.sunIntensity);
 readonly sky=new T.HemisphereLight(V.lighting.skyColor,V.lighting.groundColor,V.lighting.skyIntensity);
 onFrame:()=>void=()=>{};onStats:(data:{fps:number;calls:number;triangles:number;dpr:number;quality:string})=>void=()=>{};
 private environment:T.WebGLRenderTarget|undefined;
 private samples=0;private sampleTime=performance.now();private lastTime=performance.now();private elapsed=0;private disposed=false;
 constructor(private container:HTMLElement){
  this.renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,V.render.pixelRatio));this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=V.lighting.exposure;
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;
  this.scene.background=new T.Color(V.palette.background);this.scene.fog=new T.Fog(V.palette.background,280,700);
  container.append(this.renderer.domElement);this.renderer.domElement.setAttribute('aria-label','苏州博物馆三维场景，拖动旋转、滚轮缩放、右键平移');this.renderer.domElement.tabIndex=0;
  this.renderer.info.autoReset=false;
  this.composer=new EffectComposer(this.renderer,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}));
  this.composer.addPass(new RenderPass(this.scene,this.camera));
  this.ao=new MuseumAOPass(this.scene,this.camera);this.ao.blendIntensity=V.render.aoIntensity;this.ao.updateGtaoMaterial({radius:V.render.aoRadius,thickness:1.2,distanceExponent:1.4,samples:16});this.ao.updatePdMaterial({radius:3,samples:8});this.composer.addPass(this.ao);this.composer.addPass(new OutputPass());
  this.cameraController=new CameraController(this.camera,this.renderer.domElement);
  const environmentReady=new HDRLoader().loadAsync('/environment/green_point_park_1k.hdr').then(texture=>{
   const pmrem=new T.PMREMGenerator(this.renderer);this.environment=pmrem.fromEquirectangular(texture);
   this.scene.environment=this.environment.texture;this.scene.environmentIntensity=V.lighting.environmentIntensity;
   texture.dispose();pmrem.dispose();
  });
  this.sun.position.fromArray(V.lighting.sunPosition);this.sun.target.position.set(-3,0,-20);this.sun.castShadow=true;this.sun.shadow.mapSize.setScalar(V.lighting.shadowMapSize);
  Object.assign(this.sun.shadow.camera,{left:-88,right:88,top:88,bottom:-88,near:.5,far:270});this.sun.shadow.bias=V.lighting.shadowBias;this.sun.shadow.normalBias=V.lighting.shadowNormalBias;this.sun.shadow.intensity=V.lighting.shadowIntensity;
  this.scene.add(this.sun,this.sun.target,this.sky);
  this.atmosphere.scale.setScalar(900);const skyUniforms=this.atmosphere.material.uniforms;skyUniforms.turbidity.value=5;skyUniforms.rayleigh.value=1.25;skyUniforms.mieCoefficient.value=.003;skyUniforms.mieDirectionalG.value=.78;skyUniforms.sunPosition.value.copy(this.sun.position).normalize();this.scene.add(this.atmosphere);
  const m=createMuseumMaterials();
  box(this.scene,new T.MeshStandardMaterial({color:V.palette.ground,roughness:1}),-3,-.5,-23,900,.5,900);
  polygonWithHole(this.scene,m.paving,[[-54.5,-92.5],[65,-92.5],[65,40.5],[-54.5,40.5]],plan.pond.map(pt),-.02);
  this.vegetation=createLandscape(true);this.scene.add(this.vegetation,this.pond.root);
  const modelReady=new GLTFLoader().loadAsync(`/models/suzhou-museum-detailed.glb?v=${museumAssetVersion}`).then(gltf=>{gltf.scene.traverse(o=>{if(o instanceof T.Mesh){o.receiveShadow=true;if(!Array.isArray(o.material)){const name=o.material.name as MaterialName;o.castShadow=name!=='glass';if(m[name])o.material=m[name];}}});this.scene.add(gltf.scene);this.renderer.shadowMap.needsUpdate=true;});
  const detailsReady=new GLTFLoader().loadAsync(`/models/museum-gate-bridges.glb?v=${detailsVersion}`).then(gltf=>{
   gltf.scene.name='Blender-authored entrance and bridges';
   gltf.scene.traverse(o=>{if(o instanceof T.Mesh){o.receiveShadow=true;const name=Array.isArray(o.material)?'':o.material.name as MaterialName;o.castShadow=name!=='glass';if(name&&m[name])o.material=m[name];}});
   const optimized=batch(gltf.scene);this.scene.add(optimized);gltf.scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});this.renderer.shadowMap.needsUpdate=true;
  });
  this.ready=Promise.all([modelReady,detailsReady,environmentReady,applyMuseumTextures(m,this.renderer)]).then(()=>{this.assetsReady=true;this.quality.reset(performance.now());});
  this.applyQuality();window.addEventListener('resize',this.resize);document.addEventListener('visibilitychange',this.visibility);this.renderer.setAnimationLoop(this.animate);
  this.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.renderer.setAnimationLoop(null);container.dispatchEvent(new CustomEvent('render-error',{detail:'图形上下文暂时丢失，请刷新恢复。'}));});
 }
 private resize=()=>{
  const w=Math.max(1,this.container.clientWidth),h=Math.max(1,this.container.clientHeight);
  const profile=qualityProfiles[this.quality.level];
  // Bound the total pixel count as well as DPR on large/4K displays.
  const budget=this.quality.level===0?8000000:this.quality.level===1?3000000:2000000;
  const dpr=Math.min(devicePixelRatio,profile.pixelRatio,Math.sqrt(budget/(w*h)));
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
  this.renderer.setPixelRatio(dpr);this.renderer.setSize(w,h);
  this.composer.setPixelRatio(dpr);this.composer.setSize(w,h);
  this.ao.setSize(Math.ceil(w*dpr*profile.aoScale),Math.ceil(h*dpr*profile.aoScale));
  this.quality.reset(performance.now());
 };
 private visibility=()=>{this.lastTime=performance.now();this.sampleTime=this.lastTime;this.samples=0;this.quality.reset(this.lastTime);this.renderer.setAnimationLoop(document.hidden?null:this.animate);};
 private animate=()=>{
  if(this.disposed)return;
  const now=performance.now();this.elapsed+=Math.min((now-this.lastTime)/1000,.05);this.lastTime=now;
  this.renderer.info.reset();this.cameraController.update();this.pond.update(this.elapsed,this.renderer,this.scene,this.camera);this.onFrame();this.composer.render();this.samples++;
  if(now-this.sampleTime>1500){
   const fps=this.samples*1000/(now-this.sampleTime);
   this.onStats({fps,calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,dpr:this.renderer.getPixelRatio(),quality:(this.quality.mode==='auto'?'自动 · ':'')+qualityProfiles[this.quality.level].name});
   if(this.assetsReady&&this.quality.observe(fps,now))this.applyQuality();
   this.samples=0;this.sampleTime=now;
  }
 };
 private applyQuality(){
  const profile=qualityProfiles[this.quality.level];
  this.ao.enabled=profile.ao;
  for(const target of [this.composer.renderTarget1,this.composer.renderTarget2]){
   if(target.samples!==profile.samples){target.dispose();target.samples=profile.samples;}
  }
  this.renderer.transmissionResolutionScale=profile.transmissionScale;
  if(this.sun.shadow.mapSize.x!==profile.shadowSize){
   this.sun.shadow.map?.dispose();this.sun.shadow.map=null;
   this.sun.shadow.mapSize.setScalar(profile.shadowSize);
  }
  this.renderer.shadowMap.needsUpdate=true;
  this.pond.setQuality(profile.reflectionSize,profile.reflectionInterval,profile.samples);
  this.resize();
 }
 setSun(azimuth:number,elevation:number){const a=azimuth*Math.PI/180,e=elevation*Math.PI/180;this.sun.position.set(Math.sin(a)*120*Math.cos(e),120*Math.sin(e),Math.cos(a)*120*Math.cos(e)-20);this.atmosphere.material.uniforms.sunPosition.value.copy(this.sun.position).normalize();this.renderer.shadowMap.needsUpdate=true;}
 resetSun(){this.sun.position.fromArray(V.lighting.sunPosition);this.atmosphere.material.uniforms.sunPosition.value.copy(this.sun.position).normalize();this.renderer.shadowMap.needsUpdate=true;}
 setExposure(exposure:number){this.renderer.toneMappingExposure=exposure;}
 setQuality(mode:QualityMode){this.quality.setMode(mode,performance.now());this.applyQuality();}
 setVegetation(show:boolean){this.vegetation.visible=show;this.renderer.shadowMap.needsUpdate=true;}
 renderStill(){this.pond.update(this.elapsed,this.renderer,this.scene,this.camera,true);this.composer.render();return this.renderer.domElement;}
 dispose(){this.disposed=true;this.renderer.setAnimationLoop(null);this.cameraController.dispose();this.pond.dispose();this.ao.dispose();this.composer.dispose();this.environment?.dispose();window.removeEventListener('resize',this.resize);document.removeEventListener('visibilitychange',this.visibility);this.scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});this.renderer.dispose();this.renderer.domElement.remove();}
}
