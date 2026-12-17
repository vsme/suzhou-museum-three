import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {OrbitControls} from './OrbitControls.js'
import {Reflector} from './Reflector.js'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.15,570)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.02
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const control=new OrbitControls(camera,renderer.domElement)
control.enableDamping=true;control.minDistance=1;control.maxDistance=203;control.maxPolarAngle=Math.PI*.495
const sun=new T.DirectionalLight(0xffecd3,2.35)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-65,right:65,top:60,bottom:-60,near:1,far:260})
sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.00019;sun.shadow.normalBias=.025
const fill=new T.HemisphereLight(0xe2efff,0xffefdb,1.48)
scene.add(sun,fill)
scene.background=new T.Color(0xdbe3e4);scene.fog=new T.Fog(0xdbe3e4,65,195)
const views=[
 ['水榭',[9,2.5,-15.3],[-19,4.5,-18.95],40],
 ['全馆',[-68,66,81],[-3,0,-5],38],
 ['主厅北面',[-.4,2.25,-30.4],[0,5.92,0],39],
 ['片石假山',[-.5,1.99,-8.98],[-6,3.3,-30],57],
 ['东翼天井',[-6,39,48],[26,2,-1],34],
 ['西翼展厅',[-72,39,36],[-32,4,-6],46],
 ['南入口',[0,1.76,41.38],[0,3.31,26.91],48],
 ['东北街',[-31,1.74,36.3],[4,2.85,33],48],
 ['水巷',[-41,1.95,61.08],[23,3.2,60.71],41],
 ['街区',[-84,76,96],[-1,1,-6],42],
 ['总平面',[0,156,-11.98],[0,0,-12],42],
 ['西廊三级顶',[-8.64,21.8,-18.81],[-16.44,4.75,-1.2],36],
 ['北侧俯瞰',[23.7,41,-49],[-5.4,3.06,-3.21],39],
 ['八角大厅',[-17,21.3,21],[0,5.67,0],39],
 ['前庭折檐',[8.31,1.88,21.69],[0,6.24,2.56],48],
 ['西厅双塔',[-59,24,25],[-32.55,7.42,0],38],
 ['西厅折角',[-48.8,19.1,26.1],[-32.55,9.56,10.9],34],
 ['西厅临水',[4,1.84,-11.25],[-32.55,6.66,-11.25],34]]
let dirty=true,tween,trees=[],water,canal,stream
function view(index,jump=false){
 const [title,a,b,f]=views[index]
 $('footer').textContent=String(index+1).padStart(2,'0')+'　'+title
 document.querySelectorAll('nav button').forEach((btn,i)=>btn.classList.toggle('active',i===index))
 const selected=document.querySelector('nav .active')
 if(selected)selected.scrollIntoView({block:'nearest',inline:'nearest',behavior:jump?'instant':'smooth'})
 const delta=camera.position.distanceTo(new T.Vector3(...a))
 tween={lift:jump?0:Math.min(30,delta*.58),ts:performance.now()-(jump?2000:0),a:new T.Vector3(...a),b:new T.Vector3(...b),f,eye:camera.position.clone(),target:control.target.clone(),lens:camera.fov}
 dirty=true
}
views.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{history.replaceState(null,'','#'+(i+1));view(i)};$('nav').append(b)})
control.addEventListener('start',()=>tween=null)
control.addEventListener('change',()=>dirty=true)
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.zoom=Math.min(1,Math.pow(camera.aspect/1.4,.69));camera.updateProjectionMatrix();dirty=true}
onresize=resize;resize()
let phase=0
function daylight(){
 let [x,y,z,c,label]=[[58,72,44,0xffecd3,'午后'],[-67,48,43,0xffdfb3,'晨光'],[16,112,7,0xfff9f0,'正午']][phase]
 sun.position.set(x,y,z);sun.color.setHex(c);$('#light').textContent=label;dirty=renderer.shadowMap.needsUpdate=true
}
daylight()
$('#light').onclick=()=>{phase=(phase+1)%3;daylight()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>$('#full').textContent=document.fullscreenElement?'退出':'全屏'
$('#green').onclick=()=>{for(const o of trees)o.visible=!o.visible;$('#green').textContent=trees[0]?.visible?'隐藏植被':'显示植被';dirty=renderer.shadowMap.needsUpdate=true}
new GLTFLoader().load(new URL('./Museum.glb',import.meta.url).href,g=>{
 g.scene.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material,n=m.name
  o.castShadow=o.receiveShadow=true
  if(/叶色|老树皮|竹节|树冠|林下地被/.test(n))trees.push(o)
  if(n.startsWith('河汊')){
   stream=o;m.color.setHex(0x49635c);m.metalness=.09
   canal=new Reflector(new T.PlaneGeometry(396.8,9.72),{textureWidth:960,textureHeight:640,color:0x83968b,clipBias:.001,multisample:0})
   canal.rotation.x=-Math.PI/2;canal.position.set(17.5,-.19,60.88)
   canal.material.fragmentShader=canal.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );','vec4 q=vUv;q.y+=.0018*q.w*sin(q.x*3.0+q.y*15.)*cos(q.y*21.0);vec4 base=texture2DProj(tDiffuse,q);base.rgb=mix(base.rgb,vec3(.071,.125,.106),.44);')
   scene.add(canal)
  }
  if(n.startsWith('树冠')){
   m.roughness=.98
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 foliagePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n foliagePoint=position;')
    shader.fragmentShader='varying vec3 foliagePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float speckle=fract(sin(dot(floor((foliagePoint.xy+foliagePoint.z*.51)*8.0),vec2(53.24,87.31)))*812.53);
      diffuseColor.rgb*=0.82+speckle*.36;`)
   }
  }
  if(n.startsWith('水面')){
   o.visible=false
   water=new Reflector(new T.PlaneGeometry(44.98,37.3),{textureWidth:1024,textureHeight:768,color:0x889791,clipBias:.001,multisample:0})
   water.rotation.x=-Math.PI/2;water.position.set(-4.24,0,-20.96)
   water.material.fragmentShader=water.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );','vec4 uvw=vUv; uvw.y+=.0015*uvw.w*sin(uvw.x*5.4+sin(uvw.y*9.5))*cos(uvw.y*43.); vec4 base=texture2DProj(tDiffuse,uvw);base.rgb=mix(base.rgb,vec3(.041,.103,.083),.51);')
   scene.add(water)
  }
  if(n.includes('玻璃')){m.transmission=0;m.transparent=true;m.opacity=n.includes('浅青')?.45:.8;m.depthWrite=false;m.metalness=.12;o.castShadow=false}
 })
 scene.add(g.scene);dirty=renderer.shadowMap.needsUpdate=true;$('#load').remove()
},e=>{if(e.total)$('#load').textContent='正在载入庭院　'+Math.round(e.loaded/e.total*100)+'%'},()=>$('#load').textContent='载入失败，请刷新')
const start=Number(location.hash.slice(1))||14
view(T.MathUtils.clamp(start-1,0,views.length-1),true)
addEventListener('hashchange',()=>view(T.MathUtils.clamp((Number(location.hash.slice(1))||14)-1,0,views.length-1)))
renderer.setAnimationLoop(now=>{
 if(tween){
  const t=T.MathUtils.clamp((now-tween.ts)/1680,0,1),k=t*t*(3-2*t)
  camera.position.lerpVectors(tween.eye,tween.a,k);control.target.lerpVectors(tween.target,tween.b,k)
  camera.position.y+=tween.lift*4*k*(1-k);camera.fov=T.MathUtils.lerp(tween.lens,tween.f,k);camera.updateProjectionMatrix();dirty=true
  if(t===1)tween=null
 }
 control.update()
 if(dirty){
  const d=camera.position.distanceTo(control.target)
  scene.fog.near=Math.max(46,d*.94);scene.fog.far=scene.fog.near+138
  if(canal && water){
    const byRiver=camera.position.z>48 && camera.position.y<24
    water.visible=!byRiver;canal.visible=byRiver
    canal.position.y=byRiver?-.19:-.22
   }
   renderer.render(scene,camera);dirty=false}
})
