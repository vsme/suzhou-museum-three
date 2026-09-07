import { MuseumVisual as V } from '../config/VisualConfig';

export type QualityMode = 'auto' | 'high' | 'low';
export const qualityProfiles = [
 {name:'高品质',pixelRatio:V.render.pixelRatio,ao:true,aoScale:.85,samples:4,shadowSize:4096,reflectionSize:1024,reflectionInterval:2,transmissionScale:1},
 {name:'均衡',pixelRatio:1.25,ao:true,aoScale:.5,samples:2,shadowSize:2048,reflectionSize:512,reflectionInterval:3,transmissionScale:.5},
 {name:'流畅',pixelRatio:1,ao:false,aoScale:.5,samples:0,shadowSize:1024,reflectionSize:256,reflectionInterval:4,transmissionScale:.5},
] as const;

/** Consecutive slow windows exclude isolated stalls. Only downgrade automatically
 * to avoid repeated quality changes on devices near a performance threshold. */
export class AdaptiveQuality {
 mode:QualityMode='auto';
 level=1;
 private slowWindows=0;
 private sampleAfter=Infinity;
 reset(now:number){this.slowWindows=0;this.sampleAfter=now+4000;}
 setMode(mode:QualityMode,now:number){
  this.mode=mode;this.level=mode==='high'?0:mode==='low'?2:1;this.reset(now);
 }
 observe(fps:number,now:number){
  if(this.mode!=='auto'||now<this.sampleAfter||this.level===2)return false;
  this.slowWindows=fps<40?this.slowWindows+1:0;
  if(this.slowWindows<2)return false;
  this.level++;this.reset(now);return true;
 }
}
