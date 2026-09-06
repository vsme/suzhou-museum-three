import * as T from 'three';
import {buildMuseum} from '../src/museum/buildMuseum';
const scene=buildMuseum(),seen=new Map<string,{name:string,material:string,centre:number[]}>(),duplicates=new Map<string,number>();
scene.traverse(o=>{if(!(o instanceof T.Mesh))return;const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i+=3){const vertices=[0,1,2].map(j=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]);const key=vertices.map(v=>v.map(n=>Math.round(n*1e5)).join(',')).sort().join(';');const previous=seen.get(key),material=(o.material as T.Material).name;if(previous){const pair=[previous.name,o.name].sort().join(' / ');duplicates.set(pair,(duplicates.get(pair)??0)+1);}else seen.set(key,{name:o.name,material,centre:[0,1,2].map(k=>vertices.reduce((s,v)=>s+v[k],0)/3)});}});
console.log([...duplicates.entries()].sort((a,b)=>b[1]-a[1]).slice(0,24));
