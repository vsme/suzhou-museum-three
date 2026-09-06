import * as T from 'three';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
/** Glass is not an opaque wall in the AO depth buffer. Keep the colour pass unchanged. */
export class MuseumAOPass extends GTAOPass {
 override render(renderer:T.WebGLRenderer,write:T.WebGLRenderTarget,read:T.WebGLRenderTarget,delta:number,mask:boolean){
  const hidden:T.Object3D[]=[];
  this.scene.traverse(o=>{
   if(!(o instanceof T.Mesh)||!o.visible)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   if(mats.every(m=>m.name==='glass'||m.name==='water'||m.name.startsWith('botanical-leaf'))){hidden.push(o);o.visible=false;}
  });
  try{super.render(renderer,write,read,delta,mask);}finally{for(const o of hidden)o.visible=true;}
 }
}
