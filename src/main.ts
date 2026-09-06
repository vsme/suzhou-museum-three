import './museum/viewer.css';
import { MuseumEngine } from './museum/MuseumEngine';
import { ViewerUI } from './museum/ViewerUI';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML='<main id="museum-scene"></main><div id="museum-ui"></div>';
let engine:MuseumEngine|undefined,ui:ViewerUI|undefined;
try{engine=new MuseumEngine(document.querySelector('#museum-scene')!);ui=new ViewerUI(document.querySelector('#museum-ui')!,engine);}catch(error){console.error(error);app.innerHTML='<div style="padding:12vh 10vw;font-family:sans-serif"><h1>暂时无法显示三维建筑</h1><p>请使用支持 WebGL 2 的浏览器并开启硬件加速。</p><button onclick="location.reload()">重新载入</button></div>';}
if(import.meta.hot)import.meta.hot.dispose(()=>{ui?.dispose();engine?.dispose();});
