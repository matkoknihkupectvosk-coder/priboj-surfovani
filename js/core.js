// Společný základ: rozměry obrazu, matematika, společné uniformy, obloha
import * as THREE from 'three';
export const TOUCH=/[?&]mobil/.test(location.search)||(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0);
export const store={get(k,d){try{const v=localStorage['priboj_'+k];return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage['priboj_'+k]=JSON.stringify(v)}catch{}}};
export const LITE=TOUCH||store.get('q','high')=='low';
export const VP={w:innerWidth,h:innerHeight,rot:false,want:false};
export function viewport(){const a=innerWidth,b=innerHeight,r=VP.rot=VP.want&&b>a,B=document.body,S=document.documentElement.style;VP.w=r?b:a;VP.h=r?a:b;
  B.style.cssText=r?`position:fixed;left:0;top:0;width:${b}px;height:${a}px;transform-origin:0 0;transform:translateX(${a}px) rotate(90deg)`:'';
  S.setProperty('--vw',VP.w/100+'px');S.setProperty('--vh',VP.h/100+'px');for(const[c,v]of[['w700',VP.w<=700],['h520',VP.h<=520],['h760',VP.h<=800],['rot',r]])B.classList.toggle(c,v)}
export const vxy=e=>VP.rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// denní doby: směr slunce (k moři za vlnou), barvy, voda
const dir=(az,el)=>{az*=Math.PI/180;el*=Math.PI/180;return V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))};
export const TOD={
  den:{n:'Poledne',sky:'obl_den.jpg',u:.595,sun:dir(38,46),sc:[5.6,5.1,4.3],gain:1.15,amb:[.62,.78,1.0],scat:[.006,.090,.140],abs:[.48,.105,.056],thin:[.07,.86,.70],reef:[.62,.60,.44],haze:[.56,.70,.88],ex:1.12,disc:1},
  vecer:{n:'Západ slunce',sky:'obl_vecer.jpg',u:.604,sun:dir(28,9),sc:[6.6,3.5,1.55],gain:.52,amb:[.62,.56,.66],scat:[.016,.062,.078],abs:[.34,.10,.10],thin:[.75,.72,.22],reef:[.5,.42,.3],haze:[.86,.60,.44],ex:1.12,disc:1},
  boure:{n:'Před bouřkou',sky:'obl_boure.jpg',u:.582,sun:dir(30,30),sc:[1.5,1.5,1.5],gain:.60,amb:[.62,.72,.80],scat:[.012,.062,.074],abs:[.36,.10,.09],thin:[.14,.55,.46],reef:[.34,.36,.3],haze:[.52,.60,.66],ex:1.25,disc:0}};
const T=v=>new THREE.Vector3(...v);
export const U={uT:{value:0},uSun:{value:V(0,1,0)},uSC:{value:V()},uAmb:{value:V()},uScat:{value:V()},uAbs:{value:V()},uThin:{value:V()},uReef:{value:V()},uHaze:{value:V()},uSkyT:{value:null},uSkyQ:{value:new THREE.Vector4()},uDisc:{value:1}};
export function setU(t){U.uSun.value.copy(t.sun);U.uSC.value.set(...t.sc);for(const[a,b]of[['uAmb','amb'],['uScat','scat'],['uAbs','abs'],['uThin','thin'],['uReef','reef'],['uHaze','haze']])U[a].value.set(...t[b]);U.uSkyQ.value.set(t.u,t.gain,1024/552,0);U.uDisc.value=t.disc}
export const SKY=`uniform vec3 uSun,uSC,uAmb,uHaze;uniform sampler2D uSkyT;uniform vec4 uSkyQ;uniform float uT,uDisc;
vec3 sky(vec3 d,float lod){float a=(atan(d.x,-d.z)-atan(uSun.x,-uSun.z))/6.2831853,v=acos(clamp(max(d.y,.004),0.,1.))/3.14159265*uSkyQ.z;vec3 c=textureLod(uSkyT,vec2(uSkyQ.x+a,v),lod).rgb;c=pow(c,vec3(2.2));c=min(c/(1.-min(c,vec3(.94))),vec3(7.));return c*uSkyQ.y;}
vec3 aer(vec3 c,vec3 wp){vec3 r=wp-cameraPosition;float d=length(r);vec3 v=r/d;float k=max(0.,d-60.);vec3 e=exp(-k*vec3(.00030,.00040,.00056));float s=max(dot(v,uSun),0.);return c*e+(uHaze*(.55+.45*s*s)+uSC*.05*pow(s,10.)*uDisc)*(1.-e);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}`;
export const W={env:null,tod:'den'};
export const load={async img(n){for(let i=0;;i++)try{const r=await fetch('./data/'+n+'?v=2');if(!r.ok)throw Error(n);const b=await r.blob();if(self.createImageBitmap)try{return await createImageBitmap(b)}catch{}const m=new Image;m.src=URL.createObjectURL(b);await m.decode();return m}catch(e){if(i>5)throw e;await new Promise(r=>setTimeout(r,500))}},
  async tex(n,srgb,rep=1,ani=8){const t=new THREE.Texture(await load.img(n));t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=LITE?Math.min(4,ani):ani;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t},
  async bin(n){let s;for(let i=0;;i++)try{const r=await fetch('./data/'+n+'?v=2');if(!r.ok)throw Error(n);s=await r.text();break}catch(e){if(i>5)throw e;await new Promise(r=>setTimeout(r,500))}const a=atob(s.trim()),o=new Uint8Array(a.length);for(let i=0;i<a.length;i++)o[i]=a.charCodeAt(i);const n0=new Uint32Array(o.buffer,0,1)[0];return[JSON.parse(new TextDecoder().decode(o.subarray(4,4+n0))),o.buffer,4+n0]}};
