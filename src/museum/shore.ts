import {plan} from './layout';
export function stoneWallZ(x:number){
 const points=plan.backWall;
 for(let i=2;i<points.length;i++){const a=points[i-1],b=points[i];if(b[0]-a[0]>.001&&x<b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}
 return points[points.length-2][1];
}
export function northWaterZ(x:number){
 const points=plan.northShore;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}
 return points[points.length-1][1];
}
export function beachHeight(x:number,z:number){
 const back=stoneWallZ(x),shore=northWaterZ(x);
 return z<=shore?.18-.095*Math.max(0,(z-back)/(shore-back)):.085-.305*Math.min(1,(z-shore)/8);
}
