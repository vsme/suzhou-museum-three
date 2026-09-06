import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MuseumVisual as V } from '../config/VisualConfig';
import { museumViews } from './layout';
export class CameraController{
 readonly orbit:OrbitControls;
 private flight:{from:T.Vector3;to:T.Vector3;fromTarget:T.Vector3;toTarget:T.Vector3;start:number;duration:number}|null=null;
 onManual:()=>void=()=>{};
 constructor(readonly camera:T.PerspectiveCamera,canvas:HTMLCanvasElement){
  this.orbit=new OrbitControls(camera,canvas);this.orbit.enableDamping=true;this.orbit.dampingFactor=V.camera.damping;this.orbit.minDistance=V.camera.minDistance;this.orbit.maxDistance=V.camera.maxDistance;this.orbit.maxPolarAngle=V.camera.maxPolarAngle;this.orbit.minPolarAngle=.002;this.orbit.screenSpacePanning=false;this.orbit.zoomSpeed=.7;this.orbit.rotateSpeed=.45;this.orbit.target.fromArray(museumViews[0].target);camera.position.fromArray(museumViews[0].position);
  this.orbit.addEventListener('start',()=>{this.cancel();this.onManual();});
 }
 fly(position:readonly number[],target:readonly number[],duration:number=V.camera.transition){
  this.orbit.enabled=false;this.flight={from:this.camera.position.clone(),to:new T.Vector3().fromArray(position),fromTarget:this.orbit.target.clone(),toTarget:new T.Vector3().fromArray(target),start:performance.now(),duration:(matchMedia('(prefers-reduced-motion: reduce)').matches?.25:duration)*1000};
 }
 cancel(){this.flight=null;this.orbit.enabled=true;}
 view(id:string){const view=museumViews.find(v=>v.id===id);if(!view)return false;this.fly(view.position,view.target);return true;}
 update(){if(this.flight){const f=this.flight,t=Math.min(1,(performance.now()-f.start)/f.duration),k=t*t*t*(t*(t*6-15)+10);this.camera.position.lerpVectors(f.from,f.to,k);this.orbit.target.lerpVectors(f.fromTarget,f.toTarget,k);if(t===1)this.cancel();}this.orbit.update();
  const target=this.orbit.target,clamped=target.clone().clamp(new T.Vector3(-65,0,-90),new T.Vector3(60,15,45));const delta=clamped.sub(target);this.camera.position.add(delta);target.add(delta);if(this.camera.position.y<1)this.camera.position.y=1;
 }
 zoom(factor:number){const delta=this.camera.position.clone().sub(this.orbit.target).multiplyScalar(factor).clampLength(V.camera.minDistance,V.camera.maxDistance);this.fly(this.orbit.target.clone().add(delta).toArray(),this.orbit.target.toArray(),.6);}
 dispose(){this.orbit.dispose();}
}
