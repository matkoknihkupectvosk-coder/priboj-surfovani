// Tvar lámající se vlny. Řez vlnou je křivka (z,y), která se mění podle fáze p: hrb -> strmá stěna -> přepadající ret -> tuba -> bílá voda.
// Stejná tabulka slouží jízdě (procesor) i kreslení (grafická karta).
import * as THREE from 'three';import{clamp,lerp,sstep}from'./core.js?v=3';
const g=z=>Math.exp(-((z/(z<0?1.6:2.3))**2)),k0=[-7,-5.6,-4.4,-3.5,-2.8,-2.25,-1.8,-1.42,-1.08,-.78,-.52,-.3,-.12,.05,.25,.5,.85,1.35,2.1,3.2,4.8,7];
const mk=(p,z,y)=>({p,z,y});
const K3=[[-7,-5.4,-4.1,-3.2,-2.5,-1.9,-1.35,-.80,-.42,-.25,-.30,-.62,-1.25,-2.02,-1.74,-1.05,-.15,.75,1.8,3.1,4.8,7],[0,-.01,-.05,-.09,-.11,-.10,-.06,.05,.24,.50,.76,.93,.84,-.02,.62,1.0,1.07,.86,.5,.2,.04,0]];
const KEY=[mk(0,k0,k0.map(z=>g(z)-.03*Math.exp(-((z+3.4)**2)))),
mk(.32,[-7,-5.4,-4,-3.05,-2.4,-1.9,-1.5,-1.15,-.86,-.62,-.44,-.31,-.22,-.16,.02,.28,.65,1.2,2.0,3.2,4.8,7],[0,-.01,-.03,-.06,-.07,-.05,0,.08,.19,.33,.50,.69,.88,1.02,1.05,1.0,.87,.66,.40,.16,.04,0]),
mk(.46,[-7,-5.4,-4,-3.0,-2.3,-1.75,-1.28,-.88,-.58,-.38,-.29,-.32,-.50,-.90,-.60,-.15,.4,1.05,1.95,3.2,4.8,7],[0,-.01,-.04,-.08,-.10,-.09,-.04,.05,.19,.38,.58,.78,.93,.94,1.05,1.07,.95,.71,.42,.17,.04,0]),
mk(.53,[-7,-5.4,-4.05,-3.1,-2.4,-1.83,-1.32,-.84,-.50,-.31,-.28,-.44,-.86,-1.55,-1.18,-.60,.1,.9,1.88,3.15,4.8,7],[0,-.01,-.045,-.085,-.105,-.095,-.05,.05,.215,.44,.68,.87,.95,.60,.94,1.06,1.03,.79,.46,.185,.04,0]),
mk(.60,...K3),mk(.72,K3[0],K3[1].map((y,i)=>i>8?y*.95:y)),
mk(.86,[-7,-5.4,-4.2,-3.4,-2.8,-2.4,-2.15,-1.95,-1.66,-1.45,-1.5,-1.75,-2.1,-2.35,-2.3,-1.8,-.9,.2,1.5,3,4.8,7],[0,-.01,-.03,-.06,-.07,-.04,0,.05,.12,.3,.48,.5,.34,.05,.46,.82,.9,.74,.45,.18,.03,0]),
mk(1,[-7,-5.6,-4.6,-3.9,-3.45,-3.15,-2.95,-2.82,-2.74,-2.7,-2.68,-2.67,-2.66,-2.65,-2.58,-2.3,-1.6,-.4,1.2,3,4.8,7],[0,0,0,0,0,.02,.05,.1,.16,.23,.30,.37,.43,.48,.55,.62,.64,.5,.28,.1,.03,0])];
export const NP=96,NT=127,TIP=13/21;
const Z=new Float32Array(NP*NT),Y=new Float32Array(NP*NT),A=new Float32Array(NP*NT),H2=new Float32Array(NP*NT);
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
for(let j=0;j<NP;j++){const p=j/(NP-1);let i=0;while(i<KEY.length-2&&p>KEY[i+1].p)i++;const a=KEY[i],b=KEY[i+1],f=clamp((p-a.p)/(b.p-a.p),0,1),z=a.z.map((v,k)=>lerp(v,b.z[k],f)),y=a.y.map((v,k)=>lerp(v,b.y[k],f));let arc=0;
  for(let k=0;k<NT;k++){const t=k/(NT-1)*21,q=Math.min(20,Math.floor(t)),h=t-q,at=(r,n)=>r[clamp(n,0,21)],o=j*NT+k;Z[o]=cr(at(z,q-1),at(z,q),at(z,q+1),at(z,q+2),h);Y[o]=cr(at(y,q-1),at(y,q),at(y,q+1),at(y,q+2),h);if(k){const u=k/(NT-1),m=1+1.15*sstep(.20,.42,u)*(1-sstep(.66,.80,u))*(.35+.65*sstep(.1,.45,p));arc+=Math.hypot(Z[o]-Z[o-1],Y[o]-Y[o-1])/m}// voda se při stoupání po stěně zrychlí a natáhne
   A[o]=arc}
  const tp=Math.round(TIP*(NT-1));for(let k=0;k<NT;k++){const o=j*NT+k;let d=9;const[a0,a1]=k<=tp?[Math.min(NT-1,2*tp-k),NT]:[0,Math.max(1,2*tp-k)];for(let m=a0;m<a1;m++)d=Math.min(d,Math.hypot(Z[j*NT+m]-Z[o],Y[j*NT+m]-Y[o]));H2[o]=d}}
// viditelnost oblohy a slunce v řezu
const SV=new Float32Array(NP*NT),SU=new Float32Array(NP*NT);
export const tx={a:null,b:null};
const half=THREE.DataUtils.toHalfFloat;
export function bakeLight(sun){const el=Math.atan2(sun.y,Math.hypot(sun.z,sun.x*.6))*1;const hit=(j,z,y,dz,dy,k)=>{for(let m=0;m<NT-1;m+=2){if(Math.abs(m-k)<5)continue;const a=j*NT+m,b=j*NT+Math.min(NT-1,m+2),x1=Z[a]-z,y1=Y[a]-y,x2=Z[b]-z,y2=Y[b]-y,c1=x1*dy-y1*dz,c2=x2*dy-y2*dz;if(c1*c2<0){const f=c1/(c1-c2),s=(x1+(x2-x1)*f)*dz+(y1+(y2-y1)*f)*dy;if(s>.02)return 1}}return 0};
  for(let j=0;j<NP;j++)for(let k=0;k<NT;k++){const o=j*NT+k,a=j*NT+Math.max(0,k-1),b=j*NT+Math.min(NT-1,k+1);let tz=Z[b]-Z[a],ty=Y[b]-Y[a],l=Math.hypot(tz,ty)||1;const nz=-ty/l,ny=tz/l,z=Z[o]+nz*.015,y=Y[o]+ny*.015;let s=0,n=0;for(let i=0;i<13;i++){const an=-1.35+i*.225,dz=nz*Math.cos(an)-ny*Math.sin(an),dy=ny*Math.cos(an)+nz*Math.sin(an),w=Math.cos(an);n+=w;if(dy>.02&&!hit(j,z,y,dz,dy,k))s+=w}SV[o]=s/n;
    let u=0;for(const d of[-.10,-.03,.04,.11]){const e=Math.max(.06,el+d),dz=Math.cos(e),dy=Math.sin(e);u+=(nz*dz+ny*dy>0&&!hit(j,z,y,dz,dy,k))?.25:0}SU[o]=u;const pw=sstep(.74,.90,j/(NP-1));if(pw>0){SV[o]=lerp(SV[o],.55+.45*Math.max(0,ny),pw);SU[o]=lerp(SU[o],clamp((nz*Math.cos(el)+ny*Math.sin(el)+.25)/.5,0,1),pw)}}
  const a=new Uint16Array(NP*NT*4),b=new Uint16Array(NP*NT*4);for(let o=0;o<NP*NT;o++){a[o*4]=half(Z[o]);a[o*4+1]=half(Y[o]);a[o*4+2]=half(A[o]);a[o*4+3]=half(H2[o]);b[o*4]=half(SV[o]);b[o*4+1]=half(SU[o])}
  const mkT=(t,d)=>{if(t){t.image.data.set(d);t.needsUpdate=true;return t}t=new THREE.DataTexture(d,NT,NP,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};tx.a=mkT(tx.a,a);tx.b=mkT(tx.b,b)}
// stav vlny: xb = místo lámání, H = výška, L = délka tuby (v násobcích H), c = rychlost proudu vody
export const S={xb:0,H:3,L:2.6,c:5.5,vp:8,T:0};
const nz=(x,T)=>.35*Math.sin(x*.9+T*.7)+.25*Math.sin(x*2.3-T*1.1)+.16*Math.sin(x*5.1+T*.5);
export const phase=s=>s>7?lerp(.32,0,sstep(7,26,s)*.6+.4*clamp((s-7)/19,0,1)):s>1.5?lerp(.46,.32,(s-1.5)/5.5):s>-.8?lerp(.60,.46,(s+.8)/2.3):s>-S.L?lerp(.72,.60,(s+S.L)/(S.L-.8)):lerp(1,.72,clamp((s+S.L+1.6)/1.6,0,1));
export const hgt=s=>lerp(.28,1,sstep(36,6,s))*lerp(1,.72,sstep(-S.L-2,-S.L-22,s));
export const bend=s=>s>0?s*s*.0055:0;
const R={};
export function at(x,t,o={}){const s=(x-S.xb)/S.H+nz(x,S.T)*.18*(1-sstep(3,9,Math.abs((x-S.xb)/S.H)))*0,p=phase(s),h=hgt(s)*S.H,fj=p*(NP-1),j=Math.min(NP-2,fj|0),f=fj-j,fk=clamp(t,0,1)*(NT-1),k=Math.min(NT-2,fk|0),g=fk-k,a=j*NT+k,w0=(1-f)*(1-g),w1=(1-f)*g,w2=f*(1-g),w3=f*g,m=(M)=>M[a]*w0+M[a+1]*w1+M[a+NT]*w2+M[a+NT+1]*w3;
  o.z=m(Z)*h+bend(s)*S.H;o.y=m(Y)*h;o.a=m(A)*h;o.p=p;o.s=s;o.h=h;o.v=m(SV);o.u=m(SU);return o}
const P0={},P1={},P2={},P3={};
// souřadný trojhran povrchu: tx podél vlny, tt nahoru po stěně, n ven z vody
export function frame(x,t,o){const e=.006;at(x,t,o);at(x+.25,t,P0);at(x-.25,t,P1);at(x,Math.min(1,t+e),P2);at(x,Math.max(0,t-e),P3);
  let ax=.5,ay=P0.y-P1.y,az=P0.z-P1.z,l=Math.hypot(ax,ay,az);o.tx=o.tx||new THREE.Vector3;o.tt=o.tt||new THREE.Vector3;o.n=o.n||new THREE.Vector3;o.tx.set(ax/l,ay/l,az/l);const by=P2.y-P3.y,bz=P2.z-P3.z,m=Math.hypot(by,bz)||1e-4;o.tt.set(0,by/m,bz/m);o.m=m/(Math.min(1,t+e)-Math.max(0,t-e));// metrů na jednotku t
  o.n.crossVectors(o.tt,o.tx).normalize();return o}
// povrch nad daným z: vrátí t nejvyššího bodu (pro dopad)
export function topAt(x,z,o={}){let b=-1e9,bt=-1;at(x,0,P0);let pz=P0.z,py=P0.y;if(z<=pz)return at(x,0,o),o.t=0,o.y=0,o;for(let i=1;i<=84;i++){const t=i/84;at(x,t,P0);if((pz-z)*(P0.z-z)<=0&&pz!=P0.z){const f=(z-pz)/(P0.z-pz),y=py+(P0.y-py)*f;if(y>b){b=y;bt=t-(1-f)/84}}pz=P0.z;py=P0.y}if(bt<0)return at(x,1,o),o.t=1,o.y=0,o;at(x,bt,o);o.t=bt;return o}
// t podle délky oblouku
export function byArc(x,arc){let lo=0,hi=1;for(let i=0;i<13;i++){const m=(lo+hi)/2;at(x,m,P0);if(P0.a<arc)lo=m;else hi=m}return(lo+hi)/2}
export const WU={uWA:{value:null},uWB:{value:null},uW:{value:new THREE.Vector4()},uW2:{value:new THREE.Vector4()}};
export function push(){WU.uWA.value=tx.a;WU.uWB.value=tx.b;WU.uW.value.set(S.xb,S.H,S.L,S.c);WU.uW2.value.set(S.T,S.flow,S.vp,0)}
S.flow=0;
// totéž pro grafickou kartu
export const GLSL=`uniform sampler2D uWA,uWB;uniform vec4 uW,uW2;
float phase(float s){float L=uW.z;return s>7.?mix(.32,0.,smoothstep(7.,26.,s)*.6+.4*clamp((s-7.)/19.,0.,1.)):s>1.5?mix(.46,.32,(s-1.5)/5.5):s>-.8?mix(.60,.46,(s+.8)/2.3):s>-L?mix(.72,.60,(s+L)/(L-.8)):mix(1.,.72,clamp((s+L+1.6)/1.6,0.,1.));}
float hgt(float s){float L=uW.z;return mix(.28,1.,1.-smoothstep(6.,36.,s))*mix(.72,1.,smoothstep(-L-22.,-L-2.,s));}
vec2 wuv(float p,float t){return vec2((t*${NT-1}.+.5)/${NT}.,(p*${NP-1}.+.5)/${NP}.);}
// vrací z,y,oblouk,tloušťku v metrech
vec4 wv(float x,float t,out float p,out float h){float s=(x-uW.x)/uW.y;p=phase(s);h=hgt(s)*uW.y;vec4 a=textureLod(uWA,wuv(p,t),0.)*h;a.x+=s>0.?s*s*.0055*uW.y:0.;return a;}
`;
