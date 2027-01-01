// Obraz: HDR + vyhlazení, záře světel, barevné ladění letního poledne, rozmazání rychlostí
import * as THREE from 'three';
import{LITE,store}from'./core.js?v=6';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post{constructor(r){this.r=r;this.sc=new THREE.Scene;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);const o={type:THREE.HalfFloatType,format:THREE.RGBFormat,internalFormat:'R11F_G11F_B10F',minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    this.rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:store.get('q','high')=='ultra'?4:0,resolveDepthBuffer:false});this.b=[0,1,2,3,4].map(()=>[new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false})]);
    const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
    this.dn=M(`uniform sampler2D t;uniform vec2 p;uniform float th;varying vec2 v;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 s=min(texture2D(t,v+vec2(x,y)*p).rgb,vec3(24.));c+=s*float((2-abs(x))*(2-abs(y)));}c/=16.;float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th,th*2.6,l):1.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new THREE.Vector2},th:{value:0}});
    this.up=M(`uniform sampler2D t,u;uniform vec2 p;varying vec2 v;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(u,v+vec2(x,y)*p).rgb*float((2-abs(x))*(2-abs(y)));gl_FragColor=vec4(texture2D(t,v).rgb+c/16.*.85,1.);}`,{t:{value:null},u:{value:null},p:{value:new THREE.Vector2}});
    this.fin=M(`uniform sampler2D t,b;uniform vec2 px;uniform float sp,fade,ex;varying vec2 v;
     vec3 tm(vec3 x){x*=ex;const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
     vec3 rc(vec2 p){vec3 c=min(texture2D(t,p).rgb,vec3(40.));return c/(1.+max(c.r,max(c.g,c.b)));}
     // vyhlazení hran podle jasu sousedů
     vec3 aa(vec2 p){const vec3 L=vec3(.3,.59,.11);vec3 m=rc(p);float a=dot(rc(p+vec2(-px.x,-px.y)),L),b=dot(rc(p+vec2(px.x,-px.y)),L),c=dot(rc(p+vec2(-px.x,px.y)),L),d=dot(rc(p+px),L),M=dot(m,L);float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));if(mx-mn<max(.012,mx*.09))return m;
      vec2 e=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=max((a+b+c+d)*.0156,.0078);e=clamp(e/(min(abs(e.x),abs(e.y))+q),-8.,8.)*px;vec3 A=.5*(rc(p+e*(1./3.-.5))+rc(p+e*(2./3.-.5))),B=A*.5+.25*(rc(p-e*.5)+rc(p+e*.5));float l=dot(B,L);return l<mn||l>mx?A:B;}
     float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
     void main(){vec2 d=v-vec2(.5,.52);float r=dot(d,d);
      #ifdef FXAA
      vec3 c=aa(v);c/=max(.02,1.-max(c.r,max(c.g,c.b)));
      #else
      vec3 c=texture2D(t,v).rgb;
      #endif
      #ifdef HQ
      vec3 n=texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb;vec3 lc=c/(1.+c);c=max(vec3(0.),mix(c,c*1.9-n*.225,.24/(1.+max(c.r,c.g))));
      if(sp>.01){float w=sp*smoothstep(.05,.42,r);vec3 a=c;float k=1.;float j=h(v*917.);for(int i=1;i<7;i++){a+=texture2D(t,v-d*w*.13*(float(i)+j-.5)/6.).rgb;k+=1.;}c=a/k;}
      #endif
      c+=texture2D(b,v).rgb*.055;c=tm(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.13);c*=mix(vec3(.985,.99,1.03),vec3(1.025,1.005,.965),smoothstep(.15,.8,l));c*=1.-r*.38;c+=(h(v*731.)-.5)/255.;gl_FragColor=vec4(c*fade,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2},sp:{value:0},fade:{value:1},ex:{value:1.35}});this.fin.defines={...(LITE?{}:{HQ:1}),...(this.rt.samples?{}:{FXAA:1})}}
  size(w,h){this.w=w;this.h=h;this.rt.setSize(w,h);let a=w>>1,b=h>>1;for(const p of this.b){a=Math.max(2,a>>1);b=Math.max(2,b>>1);p[0].setSize(a,b);p[1].setSize(a,b)}this.fin.uniforms.px.value.set(1/w,1/h)}
  pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
  draw(scene,cam,sp=0){const r=this.r;r.setRenderTarget(this.rt);r.render(scene,cam);const ac=r.autoClear;let s=this.rt;const d=this.dn.uniforms;this.b.forEach((p,i)=>{d.t.value=s.texture;d.p.value.set(1/s.width,1/s.height);d.th.value=i?0:2.6;this.pass(this.dn,p[0]);s=p[0]});let u=this.b[4][0];for(let i=3;i>=0;i--){const q=this.up.uniforms;q.t.value=this.b[i][0].texture;q.u.value=u.texture;q.p.value.set(1/u.width,1/u.height);this.pass(this.up,this.b[i][1]);u=this.b[i][1]}
    const f=this.fin.uniforms;f.t.value=this.rt.texture;f.b.value=u.texture;f.sp.value=sp;this.pass(this.fin,null);r.autoClear=ac}}
