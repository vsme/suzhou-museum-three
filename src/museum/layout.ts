/**
 * Common coordinate system: the published 750 × 750 px first-floor plan.
 * +X east, +Z south, +Y up. Centre of the octagonal lobby is the origin.
 * The metre scale is inferred from the published graphic scale, not a survey.
 */
export type XY = readonly [number, number];
export type Rect = readonly [left:number,top:number,right:number,bottom:number];
/** Latest user overhead image is the courtyard's plan reference (1200 × 799 pixels). */
export const photoPoint=(x:number,y:number):XY=>[366+(x-590)*.4,490+(y-628)*.4];
export const photoRect=(a:number,b:number,c:number,d:number):Rect=>[...photoPoint(a,b),...photoPoint(c,d)];
const northShore:XY[]=[[344,145],[374,134],[410,130],[450,145],[500,143],[557,153],[620,150],[677,154],[730,160],[779,160]].map(([x,y])=>photoPoint(x,y));
const bridgeHead=photoPoint(739,355),bridgeApproach=photoPoint(470,246);
const bridgeLength=Math.hypot(bridgeHead[0]-bridgeApproach[0],bridgeHead[1]-bridgeApproach[1]);
const bridgeDX=(bridgeHead[0]-bridgeApproach[0])/bridgeLength,bridgeDZ=(bridgeHead[1]-bridgeApproach[1])/bridgeLength;
export const landingPoint=(u:number,v:number):XY=>[bridgeHead[0]+bridgeDX*u-bridgeDZ*v,bridgeHead[1]+bridgeDZ*u+bridgeDX*v];
// Red-line correction: one turn onto the straight east-west-plan edge; no outer spur.
const terraceTurnStart=landingPoint(-12,18);
const terraceTurnX=photoPoint(752,432)[0];
const terraceTurn:XY=[terraceTurnX,terraceTurnStart[1]+(terraceTurnX-terraceTurnStart[0])*bridgeDZ/bridgeDX];
const eastWaterEdge:XY[]=[photoPoint(781,248),photoPoint(744,250),landingPoint(-12,-24),landingPoint(-12,18),terraceTurn,photoPoint(752,432),photoPoint(752,494),photoPoint(824,494),photoPoint(824,601)];
const observationCentre=photoPoint(471,315),observationRadius=11.3;
export const plan = {
  source:'docs/references/courtyard-overhead-final.jpg',
  origin:[366,490] as XY,
  metersPerPixel:.2,
  bounds:[126,70,580,637] as Rect,
  forecourt:[299,516,433,619] as Rect,
  northShore,
  eastWaterEdge,
  eastWaterSteps:eastWaterEdge,
  pond:[...northShore,...eastWaterEdge,[400,477],[387,459],[382,459],[382,449],[350,449],[350,459],[346,459],[331,478],photoPoint(419,600),photoPoint(419,515),photoPoint(274,515),photoPoint(274,456),photoPoint(264,456),photoPoint(264,244),photoPoint(349,244),photoPoint(349,218),photoPoint(350,203)] as XY[],
  eastTerrace:[photoPoint(846,246),photoPoint(846,494),...eastWaterEdge.slice(0,-1).reverse()] as XY[],
  // Built condition: user-supplied aerial + ground photographs override the old design plan.
  backWall:[photoPoint(340,-10),photoPoint(340,70),photoPoint(555,65),photoPoint(555,100),photoPoint(790,84),photoPoint(802,246)] as XY[],
  backWallHeights:[3.6,3.6,4.3,5.2,6.1],
  bridge:[photoPoint(340,218),photoPoint(470,218),bridgeApproach,bridgeHead] as XY[],
  bridgeSpur:[bridgeApproach,[observationCentre[0],observationCentre[1]-observationRadius*Math.cos(Math.PI/8)]] as XY[],
  pavilionBridge:[photoPoint(253,391),photoPoint(280,391)] as XY[],
  bridgeIsland:Array.from({length:8},(_,i):XY=>[observationCentre[0]+observationRadius*Math.cos(Math.PI/8+i*Math.PI/4),observationCentre[1]+observationRadius*Math.sin(Math.PI/8+i*Math.PI/4)]),
  entryGate:{center:[366,621.5] as XY,width:11.8,depth:7.4,columns:[[340,622],[392,622],[340,609],[392,609]] as XY[]},
  gazebo:photoPoint(326,387),
  rockBand:[258,334,420,346] as Rect,
};
export const px=(x:number)=> (x-plan.origin[0])*plan.metersPerPixel;
export const pz=(z:number)=> (z-plan.origin[1])*plan.metersPerPixel;
export const pt=(p:XY):[number,number]=>[px(p[0]),pz(p[1])];
export const rect=(r:Rect)=>({x:px((r[0]+r[2])/2),z:pz((r[1]+r[3])/2),w:(r[2]-r[0])*.2,d:(r[3]-r[1])*.2});
export interface GalleryRing {id:string;name:string;outer:Rect;inner:Rect;height:number;rise:number;glassInner:boolean;}
export const galleryRings:GalleryRing[]=[
 {id:'west-north',name:'西北展厅与内庭',outer:[128,214,266,327],inner:[172,256,226,317],height:4.6,rise:2.15,glassInner:true},
 {id:'west-south',name:'西南展区',outer:[128,516,283,635],inner:[172,528,239,600],height:4.6,rise:2.5,glassInner:true},
];
export interface Wing {id:string;box:Rect;height:number;rise:number;roof:'gable-x'|'gable-z'|'flat'|'glass';windows?:boolean;corridor?:boolean;hexWindows?:boolean;}
export const wings:Wing[]=[
 {id:'east-centre',box:photoRect(828,495,1199,591),height:7.1,rise:1.8,roof:'gable-x',hexWindows:true},
 {id:'east-back-gallery',box:photoRect(1050,270,1199,494),height:5.2,rise:2.35,roof:'gable-z'},
 {id:'east-north-return',box:photoRect(802,84,883,246),height:4.2,rise:1.6,roof:'gable-z'},
 {id:'east-garden-west-glass',box:photoRect(846,276,886,494),height:3.8,rise:1.35,roof:'glass',windows:true},
 {id:'east-garden-north-glass',box:photoRect(886,276,1050,303),height:3.8,rise:1.35,roof:'glass',windows:true},
 {id:'east-garden-middle-glass',box:photoRect(886,373,1050,409),height:3.8,rise:1.35,roof:'glass',windows:true},
 {id:'east-garden-south-glass',box:photoRect(886,476,1050,494),height:3.8,rise:1.35,roof:'glass',windows:true},
 {id:'north-service-a',box:[128,71,185,140],height:4.2,rise:1.25,roof:'gable-z'},
 {id:'north-service-b',box:[128,142,281,183],height:4.1,rise:.6,roof:'flat'},
 {id:'north-service-c',box:[128,184,282,212],height:3.9,rise:.4,roof:'flat'},
 {id:'west-court-link',box:[128,328,173,385],height:4.2,rise:1.8,roof:'gable-z'},
 {id:'west-gallery-link',box:[129,385,232,407],height:3.8,rise:1.2,roof:'glass',windows:true},
 {id:'west-middle-wing',box:[128,408,173,460],height:4.5,rise:2,roof:'gable-z'},
 {id:'west-stair',box:[128,464,174,516],height:4.8,rise:1.5,roof:'glass',windows:true},
 // Three distinct roof levels, confirmed by the museum's GAC photo 42 and site aerials.
 {id:'west-axis-high',box:[230.25,478,255,503],height:7.2,rise:1.25,roof:'glass',corridor:true},
 {id:'west-axis-middle',box:[255,478,294,503],height:6.4,rise:1.25,roof:'glass',corridor:true,hexWindows:true},
 {id:'west-axis-low',box:[294,478,332.5,503],height:5.6,rise:1.25,roof:'glass',corridor:true},
 {id:'east-axis-low',box:[399.5,478,425,503],height:5.6,rise:1.25,roof:'glass',corridor:true},
 {id:'east-axis-high',box:[425,478,460.4,503],height:6.3,rise:1.25,roof:'glass',corridor:true},
 {id:'forecourt-west-walk',box:[282,504,298,615],height:3.3,rise:1.15,roof:'gable-z',windows:true},
 {id:'entry-west',box:[282,616,340,635],height:3.4,rise:1.4,roof:'gable-x'},
 {id:'entry-east',box:[392,616,451,635],height:3.4,rise:1.4,roof:'gable-x'},
];
export const towers=[
 {id:'main-hall',name:'中央八角大厅',center:[366,490] as XY,width:13.4,depth:13.4,baseHeight:5.2,topHeight:16.0,orientation:Math.PI/4,entry:true},
 {id:'west-north-tower',name:'西侧北八角展厅',center:[202,435] as XY,width:11.3,depth:11.3,baseHeight:6.1,topHeight:16.0,orientation:0,entry:false},
 {id:'west-south-tower',name:'西侧南八角展厅',center:[202,552] as XY,width:11.3,depth:11.3,baseHeight:6.1,topHeight:16.0,orientation:0,entry:false},
];
export type PlantSpecies='pine'|'osmanthus'|'cypress'|'bamboo'|'canopy';
export interface TreeSpec{point:XY;species:PlantSpecies;height:number;spread:number;seed:number;name?:string;base?:number;lean?:number;}
/** Photo-registered individual plants. Species names beyond the visible form are inferred. */
export const trees:TreeSpec[]=[
 {name:'前庭八角石台矮松',point:[315,546],species:'pine',height:3.3,spread:5.0,seed:22,base:.24,lean:.28},
 {name:'前庭东南常绿树',point:[424,600],species:'osmanthus',height:5.4,spread:6.2,seed:64},
 {name:'西南岸平台常绿树',point:photoPoint(367,557),species:'osmanthus',height:4.8,spread:5.4,seed:53,base:.24},
 {name:'东桥头高柏形树',point:photoPoint(794,326),species:'cypress',height:9.7,spread:3.8,seed:39,base:.22},
 {name:'东桥头临水修剪松',point:photoPoint(757,284),species:'pine',height:4.2,spread:4.8,seed:311,base:.22,lean:-.6},
 {name:'东桥头宽冠常绿树',point:photoPoint(792,456),species:'osmanthus',height:4.9,spread:5.8,seed:508,base:.22},
 {name:'西北内庭竹林北丛',point:[192,278],species:'bamboo',height:7.7,spread:4.0,seed:677},
 {name:'西北内庭竹林南丛',point:[218,299],species:'bamboo',height:8.4,spread:4.0,seed:679},
 {name:'水亭后竹林北丛',point:[234,346],species:'bamboo',height:8.7,spread:4.1,seed:827},
 {name:'水亭后竹林南丛',point:[234,371],species:'bamboo',height:8.0,spread:3.8,seed:829},
 {name:'西南内庭竹丛',point:[202,579],species:'bamboo',height:6.8,spread:4.8,seed:642},
 {name:'紫藤庭院西南枝叶',point:[510,512],species:'canopy',height:2.8,spread:3.8,seed:903,base:.18},
 {name:'紫藤庭院东北枝叶',point:[536,493],species:'canopy',height:2.9,spread:3.6,seed:907,base:.18},
 {name:'东部内庭灌木',point:[540,583],species:'osmanthus',height:1.1,spread:2.3,seed:512},
 {name:'东南内庭常绿小树',point:[550,576],species:'bamboo',height:7.2,spread:4.2,seed:518},
];
// Irregular adjacent garden canopy seen in the aerial; individual botanical IDs are unknown.
export const contextTrees:TreeSpec[]=[
 {point:[284,266],species:'canopy',height:10.2,spread:8.5,seed:801},
 {point:[314,250],species:'canopy',height:11.4,spread:10.1,seed:802},
 {point:[348,262],species:'canopy',height:10.0,spread:8.2,seed:803},
 {point:[378,247],species:'canopy',height:12.0,spread:9.6,seed:804},
 {point:[411,265],species:'canopy',height:9.5,spread:8.8,seed:805},
 {point:[439,245],species:'canopy',height:10.7,spread:9.2,seed:806},
 {point:[108,242],species:'canopy',height:7.5,spread:6.4,seed:701},
 {point:[103,293],species:'canopy',height:8.8,spread:7.0,seed:702},
 {point:[109,340],species:'canopy',height:8.0,spread:6.0,seed:703},
 {point:[108,412],species:'canopy',height:9.0,spread:6.8,seed:704},
 {point:[101,477],species:'canopy',height:7.4,spread:5.8,seed:705},
 {point:[111,536],species:'canopy',height:9.2,spread:7.0,seed:706},
 {point:[116,600],species:'canopy',height:7.5,spread:6.1,seed:707},
];
export const museumViews=[
 {id:'overview',name:'建筑总览',subtitle:'入口 · 大厅 · 主庭院 · 东西展区',position:[114,106,149] as [number,number,number],target:[-2,0,-18] as [number,number,number]},
 {id:'entry',name:'入口前庭',subtitle:'东北街入口与中央大厅中轴',position:[12,7,55] as [number,number,number],target:[0,4.2,24] as [number,number,number]},
 {id:'water',name:'主庭院',subtitle:'片石假山、八角亭与折桥',position:[25,15,-4] as [number,number,number],target:[-12,3,-23] as [number,number,number]},
 {id:'hall',name:'八角大厅',subtitle:'几何折面、菱形高窗与玻璃天窗',position:[20,17,23] as [number,number,number],target:[0,7,0] as [number,number,number]},
 {id:'west',name:'西部展区',subtitle:'双八角展厅与环形庭院',position:[-73,45,38] as [number,number,number],target:[-32,6,-10] as [number,number,number]},
 {id:'east',name:'东侧桥头',subtitle:'桥头入口、错落山墙与现场植栽',position:[-20,6,-17] as [number,number,number],target:[22,3.8,-17] as [number,number,number]},
 {id:'east-front',name:'东部前院建筑',subtitle:'入口右侧房屋、三窗一门、独立天井与方形玻璃顶',position:[-22,48,53] as [number,number,number],target:[36,2,10] as [number,number,number]},
 {id:'plan',name:'参考图俯视',subtitle:'以用户最新航拍校对后墙、庭院、折桥及东侧围合',position:[-4,145,17] as [number,number,number],target:[-4,0,-20.01] as [number,number,number]},
];
export type ViewId=typeof museumViews[number]['id'];
