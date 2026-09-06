import assert from 'node:assert/strict';
import * as T from 'three';
import {buildMuseum} from '../src/museum/buildMuseum';
import {wings} from '../src/museum/layout';
const model=buildMuseum();
for(const wing of wings.filter(w=>w.roof==='glass')){
 const group=model.getObjectByName(wing.id)!;
 const glass=group.children.find(o=>o instanceof T.Mesh&&(o.material as T.Material).name==='glass') as T.Mesh;
 assert(glass,wing.id);
 glass.geometry.computeBoundingBox();
 assert(Math.abs(glass.geometry.boundingBox!.max.y-(wing.height+.18))<1e-5,wing.id+' glass ridge');
}
const link=model.getObjectByName('west-hall-raised-link')!;
const glass=link.children.find(o=>o instanceof T.Mesh&&(o.material as T.Material).name==='glass') as T.Mesh;
glass.geometry.computeBoundingBox();assert(Math.abs(glass.geometry.boundingBox!.max.y-10.7)<1e-5);
const hall=model.getObjectByName('main-hall')!;
const hg=hall.children.find(o=>o instanceof T.Mesh&&(o.material as T.Material).name==='glass') as T.Mesh;
hg.geometry.computeBoundingBox();assert(hg.geometry.boundingBox!.min.z>=-7.05);assert(hg.geometry.boundingBox!.max.z>10);
console.log('Verified all glass-wing ridges and west raised link match wall tops; canopy glass exists on south only.');
