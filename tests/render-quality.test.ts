import assert from 'node:assert/strict';
import {test} from 'node:test';
import {AdaptiveQuality} from '../src/museum/RenderQuality';

test('ignores loading, warm-up and isolated slow windows',()=>{
 const q=new AdaptiveQuality();
 assert.equal(q.observe(10,10000),false);
 q.reset(10000);
 assert.equal(q.observe(10,13000),false);
 assert.equal(q.observe(10,14500),false);
 assert.equal(q.observe(60,16000),false);
 assert.equal(q.observe(10,17500),false);
 assert.equal(q.level,1);
 assert.equal(q.observe(10,19000),true);
 assert.equal(q.level,2);
 assert.equal(q.observe(10,25000),false);
});
test('manual choices persist and returning to auto restarts evaluation',()=>{
 const q=new AdaptiveQuality();
 q.setMode('high',0);
 for(let now=5000;now<20000;now+=1500)assert.equal(q.observe(10,now),false);
 assert.equal(q.level,0);
 q.setMode('low',20000);assert.equal(q.level,2);
 q.setMode('auto',21000);assert.equal(q.level,1);
 assert.equal(q.observe(10,24000),false);
 assert.equal(q.observe(10,26000),false);
 assert.equal(q.observe(10,27500),true);
});
test('visibility and resize resets discard stale slow samples',()=>{
 const q=new AdaptiveQuality();q.reset(0);
 assert.equal(q.observe(10,5000),false);
 q.reset(6000);
 assert.equal(q.observe(10,8000),false);
 assert.equal(q.observe(10,11000),false);
 assert.equal(q.level,1);
});

test('upgrades after ten consecutive smooth windows and respects the highest tier',()=>{
 const q=new AdaptiveQuality();q.reset(0);
 for(let i=0;i<9;i++)assert.equal(q.observe(60,5000+i*1500),false);
 assert.equal(q.observe(60,18500),true);assert.equal(q.level,0);
 for(let i=0;i<50;i++)assert.equal(q.observe(144,24000+i*1500),false);
 assert.equal(q.level,0);
});
test('middle frame rates break the upgrade streak without downgrading',()=>{
 const q=new AdaptiveQuality();q.reset(0);
 for(let i=0;i<9;i++)q.observe(60,5000+i*1500);
 assert.equal(q.observe(50,18500),false);
 for(let i=0;i<9;i++)assert.equal(q.observe(60,20000+i*1500),false);
 assert.equal(q.level,1);
 assert.equal(q.observe(60,33500),true);
});
test('failed upgrade rolls back quickly and waits a minute before retrying',()=>{
 const q=new AdaptiveQuality();q.reset(0);
 for(let i=0;i<10;i++)q.observe(60,5000+i*1500);
 assert.equal(q.level,0);
 assert.equal(q.observe(20,20000),false); // Warm-up after upgrading.
 assert.equal(q.observe(20,23000),false);
 assert.equal(q.observe(20,24500),true);assert.equal(q.level,1);
 q.reset(25000); // Renderer resize must preserve the upgrade cooldown.
 for(let now=30000;now<84500;now+=1500)assert.equal(q.observe(60,now),false);
 assert.equal(q.level,1);
 assert.equal(q.observe(60,84500),true);assert.equal(q.level,0);
});
test('can climb from the lowest tier with a cooldown between upgrades',()=>{
 const q=new AdaptiveQuality();q.reset(0);
 q.observe(20,5000);q.observe(20,6500);assert.equal(q.level,2);
 for(let i=0;i<9;i++)assert.equal(q.observe(60,53000+i*1500),false);
 assert.equal(q.observe(60,66500),true);assert.equal(q.level,1);
 for(let now=71000;now<96500;now+=1500)assert.equal(q.observe(60,now),false);
 assert.equal(q.observe(60,96500),true);assert.equal(q.level,0);
});
test('manual low quality never upgrades and resetting discards smooth history',()=>{
 const q=new AdaptiveQuality();q.setMode('low',0);
 for(let i=0;i<100;i++)assert.equal(q.observe(60,5000+i*1500),false);
 assert.equal(q.level,2);
 q.setMode('auto',200000);
 for(let i=0;i<9;i++)q.observe(60,205000+i*1500);
 q.reset(220000);
 assert.equal(q.observe(60,223000),false);
 for(let i=0;i<9;i++)assert.equal(q.observe(60,225000+i*1500),false);
 assert.equal(q.observe(60,238500),true);
});
