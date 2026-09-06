import * as T from 'three';
import {wall,quad,bar,polygon,polygonWithHoles,asymmetricGable,gable,type P2,type Opening} from './geometry';
import type {MuseumMaterials} from './materials';
/** Full front-right building group, restored from the user's complete south aerial. */
export function buildEastForecourt(root:T.Group,m:MuseumMaterials){
 const x0=19.04,x1=63,z0=-2.96,z1=29.4,h=4.5;
 const outer:P2[]=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 // The cropped overhead ends at the SECOND long hall: the wisteria garden
 // lies between that hall and the missing front long hall. Do not merge the two courts.
 const garden:P2[]=[[24,-2.96],[37,-2.96],[37,7.8],[24,7.8]];
 const gardenRoofOpening:P2[]=[[19.105,-2.96],[40.8,-2.96],[40.8,7.8],[19.105,7.8]];
 const court:P2[]=[[33,16.5],[39,16.5],[39,20.3],[33,20.3]];
 const skylight:P2[]=[[43.2,16.1],[48.8,16.1],[48.8,21.7],[43.2,21.7]];
 polygonWithHoles(root,m.roof,outer,[gardenRoofOpening,court,skylight],h);
 polygonWithHoles(root,m.paving,outer,[garden,court],.18);
 for(const opening of [garden,court])polygon(root,m.gravel,opening,.12);
 for(let i=0;i<4;i++){
  const a=outer[i],b=outer[(i+1)%4];let holes:Opening[]=[];
  if(i===3){
   const midpoint=(z0+z1)/2;
   holes=[...[10.0,13.8,17.6].map(z=>({kind:'window' as const,x:midpoint-z,w:2.5,h:2.4,y:1.5})),{kind:'door',x:midpoint-23.2,w:3.0,h:3,y:1.5}];
  }
  wall(root,m,a,b,h-.18,holes,.18);
  bar(root,m.granite,[a[0],h,a[1]],[b[0],h,b[1]],.14,.18);
 }
 // Separate glazed edges around the rear wisteria court and the front small light court.
 for(const opening of [garden,court])for(let i=0;i<4;i++){
  const a=opening[i],b=opening[(i+1)%4],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  wall(root,m,b,a,h-.18,[{kind:'window',w:length-.8,h:3.25,y:2}],.18);
  const centre=new T.Vector2((opening[0][0]+opening[2][0])/2,(opening[0][1]+opening[2][1])/2),inward=(p:P2):P2=>[p[0]+(centre.x-p[0])*.23,p[1]+(centre.y-p[1])*.23];
  const c=inward(b),d=inward(a);
  quad(root,m.glass,[a[0],h+.015,a[1]],[b[0],h+.015,b[1]],[c[0],h-.65,c[1]],[d[0],h-.65,d[1]]);
  for(let j=0;j<Math.ceil(length);j++){
   const t=j/Math.ceil(length);bar(root,m.frame,[a[0]+(b[0]-a[0])*t,h+.015,a[1]+(b[1]-a[1])*t],[d[0]+(c[0]-d[0])*t,h-.65,d[1]+(c[1]-d[1])*t],.055,.075);
  }
 }
 // The specifically marked long hall stands BETWEEN the large garden and the small court.
 const longHall=new T.Group();longHall.name='Restored long hall between two courtyards';
 const lx0=19.04,lx1=48.72,lz0=7.8,lz1=15.48,le=7.28;
 const lc:P2[]=[[lx0,lz0],[lx1,lz0],[lx1,lz1],[lx0,lz1]];
 for(let i=0;i<4;i++){
  const holes:Opening[]=i===3?[{kind:'hexagon',w:1.55,h:1.5,y:5.55-h}]:i===0?[-7,7].map(x=>({kind:'hexagon' as const,x,w:1.55,h:1.5,y:5.55-h})):[];
  wall(longHall,m,lc[i],lc[(i+1)%4],le-h,holes,h);
 }
  const mirroredRoof=new T.Group();mirroredRoof.rotation.y=Math.PI;
 asymmetricGable(mirroredRoof,m,0,0,lx1-lx0,lz1-lz0,le,1.8);
 mirroredRoof.position.set((lx0+lx1)/2,0,(lz0+lz1)/2);longHall.add(mirroredRoof);
 root.add(longHall);
 // T-shaped glazing: north-south spine between the matching halls, branch to the main hall.
 const sx=19.105,rx=21.5525,ex=24,zn=-2.96,zs=7.8,j0=-2.625,j1=2.825,jc=.1,low=5.23,high=6.48;
 const roofQuad=(a:number[],b:number[],c:number[],d:number[])=>quad(root,m.glass,a as [number,number,number],b as [number,number,number],c as [number,number,number],d as [number,number,number]);
 roofQuad([rx,high,zn],[ex,low,zn],[ex,low,zs],[rx,high,zs]);
 for(const [a,b] of [[zn,j0],[j1,zs]])roofQuad([sx,low,a],[rx,high,a],[rx,high,b],[sx,low,b]);
 const peak=[rx,high,jc],north=[sx,low,j0],west=[sx,high,jc],south=[sx,low,j1];
 for(const [a,b] of [[[rx,high,j0],north],[north,west],[west,south],[south,[rx,high,j1]]])roofQuad(a,b,peak,peak);
 for(const z of [zn,j0,j1,zs])bar(root,m.frame,[sx,low,z],[rx,high,z],.08,.1);
 for(let z=zn;z<zs;z+=.85)bar(root,m.frame,[rx,high,z],[ex,low,z],.065,.09);
 for(const a of [north,south,west])bar(root,m.frame,a as [number,number,number],peak as [number,number,number],.09,.12);
 bar(root,m.frame,[rx,high,zn],[rx,high,zs],.1,.13);
 // East-side glazed corridor, distinct from the open court and from the T-shaped roof.
 gable(root,m,38.9,(zn+zs)/2,3.8,zs-zn,4.5,.85,'z',true);
 for(const x of [37,40.8])wall(root,m,[x,zn],[x,zs],4.32,[{kind:'window',w:zs-zn-.7,h:3.4,y:2}],.18);

 // Open trellis makes the rear garden legible as a different space from the small light court.
 for(const x of [28,35])for(const z of [.1,5.1])bar(root,m.frame,[x,.18,z],[x,3.05,z],.07,.07);
 for(let x=28;x<=35;x+=.65)bar(root,m.frame,[x,3.05,.1],[x,3.05,5.1],.035,.045);
 for(let z=.1;z<=5.1;z+=.65)bar(root,m.frame,[28,3.08,z],[35,3.08,z],.035,.045);
 // Two front rooms stand above the low connecting roof; their walls join it at one level.
 for(const [a,b] of [[23,41],[46,63]]){
  const n=22,s=29.4,eave=5.35,rise=1.7;
  const corners:P2[]=[[a,n],[b,n],[b,s],[a,s]];
  for(let i=0;i<4;i++)wall(root,m,corners[i],corners[(i+1)%4],eave-h,i===2?[{kind:'window',w:b-a-.7,h:.34,y:.46}]:[],h);
  asymmetricGable(root,m,(a+b)/2,(n+s)/2,b-a,s-n,eave,rise);
 }
 // Square hip-glazed skylight, seated on the centre of the low roof.
 const cx=46,cz=18.9,half=2.8,inner=.9,eave=h+.12,top=6.15;
 const clerestory=new T.MeshPhysicalMaterial({name:'east-skylight-clerestory',color:'#729993',roughness:.18,transmission:.45,thickness:.08,ior:1.45,side:T.DoubleSide});
 const light=new T.Group();light.position.set(cx,0,cz);
 for(let side=0;side<4;side++){
  const q=new T.Group();q.rotation.y=side*Math.PI/2;
  quad(q,side===1?m.roof:m.glass,[-half,eave,-half],[half,eave,-half],[inner,top,-inner],[-inner,top,-inner]);
  bar(q,m.frame,[-half,eave,-half],[half,eave,-half],.12,.15);
  bar(q,m.frame,[-half,eave,-half],[-inner,top,-inner],.09,.12);
  for(let j=1;j<(side===1?1:8);j++){const t=j/8;bar(q,m.frame,[-half+half*2*t,eave,-half],[-inner+inner*2*t,top,-inner],.06,.08);}
  quad(q,clerestory,[-inner,top,-inner],[inner,top,-inner],[inner,top+.95,-inner],[-inner,top+.95,-inner]);
  bar(q,m.frame,[-inner,top,-inner],[-inner,top+.95,-inner],.10,.12);
  bar(q,m.frame,[-inner,top,-inner],[inner,top,-inner],.10,.12);
  bar(q,m.frame,[-inner,top+.95,-inner],[inner,top+.95,-inner],.09,.12);light.add(q);
 }
 for(let i=0;i<4;i++){
  const a=([[ -inner,-inner],[inner,-inner],[inner,inner],[-inner,inner]] as P2[])[i],b=([[ -inner,-inner],[inner,-inner],[inner,inner],[-inner,inner]] as P2[])[(i+1)%4];
  quad(light,m.glass,[a[0],top+.95,a[1]],[b[0],top+.95,b[1]],[0,top+1.45,0],[0,top+1.45,0]);
  bar(light,m.frame,[a[0],top+.95,a[1]],[0,top+1.45,0],.075,.1);
 }
 root.add(light);
}
