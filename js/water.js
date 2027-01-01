// Hladina: jedna síť od pláže přes vlnu až po obzor
import * as THREE from 'three';import{U,SKY,LITE,V}from'./core.js?v=7';import*as Wv from'./wave.js?v=7';
const{GLSL,TIP}=Wv;
export const WX={uSh:{value:new THREE.Vector4(0,-99,0,0)},uShD:{value:new THREE.Vector4(1,0,.9,.3)},uFo:{value:null},uRi:{value:null},uDn:{value:null},uDv:{value:null},uBu:{value:null},uWake:{value:1}};
export function water(scene){
  // tři podrobnosti sítě: vlna u kamery, sousední a vzdálené; sloupce mají všechny stejné, aby mezi nimi nebyla škvíra
  const nx=LITE?170:300,mk=(nt,ex)=>{const T=[];for(let i=ex;i>0;i--)T.push(-i/ex);for(let i=0;i<=nt;i++)T.push(i/nt);for(let i=1;i<=ex;i++)T.push(1+i/ex);
  const g=new THREE.BufferGeometry,P=new Float32Array((nx+1)*T.length*3),I=new Uint32Array(nx*(T.length-1)*6);let k=0;for(let i=0;i<=nx;i++)for(const t of T){P[k++]=i/nx*2-1;P[k++]=t;P[k++]=0}k=0;const n=T.length;for(let i=0;i<nx;i++)for(let j=0;j<n-1;j++){const a=i*n+j;I.set([a,a+1,a+n,a+1,a+n+1,a+n],k);k+=6}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));return g},GE=LITE?[mk(84,20),mk(42,8),mk(26,5)]:[mk(132,40),mk(63,16),mk(32,7)],uCx={value:0};
  const MK=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...Wv.mkU(),...WX,uCx},defines:LITE?{LITE:1}:{},vertexShader:`uniform float uCx,uT;uniform sampler2D uFo,uRi;${GLSL}
   varying vec3 vP,vN,vT,vX;varying vec4 vA,vB;varying vec2 vL;
   float chop(vec2 q,float d){float T=uT,h=0.;h+=.050*sin(dot(q,vec2(.52,.78))-T*1.9);h+=.036*sin(dot(q,vec2(-.92,1.05))-T*2.5+1.3);h+=.026*sin(dot(q,vec2(1.75,.62))-T*2.9+2.1);
    float k=1.-smoothstep(14.,55.,d);if(k>0.){vec2 w=q+vec2(h*3.,h*2.);h+=k*(.019*sin(dot(w,vec2(-1.3,2.6))-T*3.6)+.014*sin(dot(w,vec2(3.5,1.5))-T*4.2+.7)+.010*sin(dot(w,vec2(2.4,-4.4))-T*4.9)+.030*(textureLod(uRi,q*.085+vec2(T*.02,-T*.013),2.).b-.5)+.016*(textureLod(uRi,q.yx*.23+vec2(-T*.03,T*.02),1.5).b-.5));}return h;}
   vec3 pos(float x,float t,out vec4 a,out float p,out float h){float tc=clamp(t,0.,1.);a=wv(x,tc,p,h);vec3 r=vec3(x,a.y,a.x);if(t<0.||t>1.){float u=t<0.?-t:t-1.,sp=(t<0.?uWz.y:uWz.z)-r.z,k=min(1.,48./abs(sp));r.z+=sp*(k*u+(1.-k)*u*u*u*u);}
    // neklid bílé vody a třásně na hraně rtu
    float f=smoothstep(.74,.95,p)*smoothstep(.30,.46,tc)*(1.-smoothstep(.60,.80,tc))*(1.-.5*smoothstep(25.,90.,abs(x-uCx)));if(f>0.){vec2 q=vec2(x,a.z+uT*1.6)*.33;float lo=max(0.,log2(abs(x-uCx)*.12+.2)),n1=textureLod(uFo,q*.28,5.+lo).b-.5,n2=textureLod(uFo,q*.8+.3,4.6+lo).b-.5;float n3=textureLod(uRi,q*.55+uT*.05,3.+lo).b-.5,n4=textureLod(uFo,q*1.9+vec2(.1,-uT*.12),3.4+lo).g-.5;r.y+=f*h*(n1*.34+n2*.42+n3*.30+n4*.26);r.z-=f*h*(n1*.42+n2*.5+n3*.32+n4*.28);}
    float e=smoothstep(.40,.50,p)*(1.-smoothstep(.72,.8,p))*smoothstep(.055,.0,abs(tc-${TIP.toFixed(4)}));if(e>0.){float n=textureLod(uFo,vec2(x*.11,uT*.05),1.).r-.5,n2=textureLod(uFo,vec2(x*.47,uT*.09+.4),0.).g-.5;r.y-=e*h*(n*.16+n2*.10);r.z-=e*h*n*.10;}
    {float d=length(vec2(x-uCx,r.z)),far=1.-smoothstep(60.,260.,d),st=smoothstep(.10,.36,tc)*(1.-smoothstep(.66,.98,tc));float lb=t<0.||t>1.?r.z:mix(a.z,r.z,smoothstep(.62,.95,t));if(far>0.){float c=chop(vec2(x,lb),d)*far*mix(1.25,.30,st)*(t<0.?1.:mix(1.,.0,smoothstep(.45,.60,tc)*(1.-smoothstep(.62,.72,tc))));r.y+=c;r.z-=c*st*.8;}}
    return r;}
   void main(){float u=position.x,t=position.y;float x=uCx+${(LITE?6.6:5.4).toFixed(1)}*sinh(6.75*u);vec4 a,b;float p,h,q,w;vec3 r=pos(x,t,a,p,h);float e=.0065,d=.18+abs(x-uCx)*.01;
    vec3 x1=pos(x+d,t,b,q,w),x0=pos(x-d,t,b,q,w),t1=pos(x,min(t+e,t<0.?0.:t>1.?2.:1.),b,q,w),t0=pos(x,max(t-e,t<0.?-1.:t>1.?1.:0.),b,q,w);vec3 tx=normalize(x1-x0),tt=t1-t0;tt=length(tt)>1e-5?normalize(tt):vec3(0.,0.,1.);
    vP=r;vX=tx;vT=tt;vN=normalize(cross(tt,tx));float tc=clamp(t,0.,1.);vec4 lv=textureLod(uWB,wuv(p,tc),0.);vA=vec4(p,t,a.w,h);vB=vec4(lv.r,lv.g,sof(x),0.);
    float arc=a.z;if(t<0.)arc=r.z;float bk=r.z+.35*h*(1.-smoothstep(.75,1.,t));arc=mix(arc,bk,smoothstep(${TIP.toFixed(3)},${(TIP+.13).toFixed(3)},t));vL=vec2(x,arc);gl_Position=projectionMatrix*viewMatrix*vec4(r,1.);}`,
  fragmentShader:`precision highp float;${SKY}uniform vec3 uScat,uAbs,uThin,uReef;uniform sampler2D uFo,uRi,uDn,uDv,uBu;uniform vec4 uW,uWz,uSh,uShD;
   varying vec3 vP,vN,vT,vX;varying vec4 vA,vB;varying vec2 vL;
   // hloubka dna v místě (x, z na zemi): mělčiny, průlivy a laguna u pláže
   float deep(vec2 g,float z){float m=texture2D(uFo,g*.0032+.13,2.).b*.65+texture2D(uFo,g*.0011,1.).b*.35;float d=mix(.9,3.6,smoothstep(.36,.68,m));d=mix(d,2.2+2.*m,smoothstep(-35.,-110.,z));d=mix(d,.25,smoothstep(-165.,-212.,z));return d+smoothstep(35.,150.,z)*10.+.3;}
   // krajka pěny: pomalu se přelévá mezi dvěma stavy, takže se trhá a rozpouští
   float fld(vec2 q,float l){vec2 w=(textureLod(uRi,q*.035+uT*.006,max(l,5.)).xy-.5)*1.1;vec2 a=q*.145+w*.20;float k=.5+.5*sin(uT*.55+textureLod(uFo,q*.03,l).b*14.);float x=mix(textureLod(uFo,a+uT*.004,l).r,textureLod(uFo,a*1.07+vec2(.37,.61)-uT*.005,l).r,k);return x*.62+textureLod(uFo,a*2.9+.21,l+.5).r*.27+textureLod(uFo,a*7.3,l+.5).g*.11;}
   void main(){float p=vA.x,t=vA.y,s=vB.z;vec3 wp=vP,vd=wp-cameraPosition;float dist=length(vd);vd/=dist;vec3 N=vN/max(length(vN),.001);if(!gl_FrontFacing){N=-N;}
    float face=smoothstep(.02,.35,abs(vT.y));vec2 q=vL;float far=smoothstep(30.,420.,dist),nr=1.-smoothstep(5.,46.,dist);
    // roztřepená hrana rtu: voda se trhá na kapky
    float tipD=abs(t-${TIP.toFixed(3)});float lipz=smoothstep(.43,.52,p)*(1.-smoothstep(.70,.78,p));if(lipz>0.&&tipD<.034){float n=texture2D(uFo,vec2(q.x*.95,q.y*.62)).r*.45+texture2D(uFo,vec2(q.x*3.1,q.y*1.9)).r*.35+texture2D(uFo,vec2(q.x*.21,.3)).b*.20;if(n<(1.-tipD/.034)*.78*lipz-.03)discard;}
    // --- drobné vlnky: čtyři velikosti, poryvy větru je místy zvednou ---
    const vec2 st=vec2(1.);float gust=smoothstep(.34,.66,texture2D(uFo,q*.011+uT*.004,1.).b);
    vec3 r1=texture2D(uRi,q*.095*st+vec2(uT*.012,uT*.024)).rgb,r2=texture2D(uRi,q.yx*.037+vec2(-uT*.007,uT*.009)).rgb,r3=texture2D(uRi,q*.33*st+vec2(-uT*.034,uT*.05)).rgb,r4=texture2D(uRi,q.yx*1.05*st.yx+vec2(uT*.07,-uT*.06)).rgb;
    vec2 d=(r1.xy-.5)*.85*(1.-far*.5)+(r2.yx-.5)*.50+(r3.xy-.5)*(.85+.70*gust)*(1.-smoothstep(25.,220.,dist)*.8)+(r4.yx-.5)*(.60+.80*gust)*(1.-smoothstep(8.,60.,dist));float calm=mix(.60,.27,face);if(t<0.||t>1.)calm=mix(.60,.60,smoothstep(10.,200.,abs(wp.z)));
    vec3 G=N;N=normalize(N-(vX*d.x+vT*d.y)*calm);float nv=dot(N,-vd);if(nv<.02)N=normalize(N-vd*(.02-nv));nv=max(dot(N,-vd),.02);
    float vis=vB.x,sv=vB.y;{vec2 o=wp.xz-uSh.xz;float u=dot(o,uShD.xy),w=dot(o,vec2(-uShD.y,uShD.x));float dSh=exp(-pow(u/uShD.z,2.)-pow(w/uShD.w,2.))*uSh.w*step(wp.y,uSh.y+1.);sv*=1.-dSh*.8;vis*=1.-dSh*.35;}
    vec3 L=uSun;float F=.02+.98*pow(1.-nv,5.);F=mix(F,min(F,.55),far);
    // --- skrz hladinu až na dno ---
    vec3 rf=refract(vd,N,.75);rf=normalize(mix(refract(vd,G,.75),rf,mix(.30,.07,smoothstep(3.,45.,dist))));vec2 g0=wp.xz;float D=deep(g0,wp.z),dn=max(-rf.y,.001);float path=rf.y<-.05?min((wp.y+D)/dn,60.):60.;
    float th=vA.z*(.55+1.1/max(.25,abs(dot(G,vd))));
    vec3 scl=uAmb*(.35+.65*vis)*.62+uSC*(.10+.30*sv);vec3 sct=uScat*mix(vec3(1.),vec3(.55,.62,.95),smoothstep(60.,240.,wp.z));sct=mix(sct,sct*vec3(1.2,1.25,1.05),smoothstep(-90.,-170.,wp.z));
    vec3 body;
    if(path<34.){// paprsek klesá ke dnu a hledá, do čeho narazí (korály mají výšku)
     float ml=max(0.,log2(dist*.17/max(nv,.10))*.8-1.2);vec2 uv0=(g0+rf.xz/dn*(wp.y+D-.95))/18.,dv=rf.xz/dn*.95/18.;float hh=1.,k=0.;
     #ifdef LITE
     for(int i=0;i<3;i++){float b=textureLod(uDv,uv0+dv*k,ml).r;k=mix(k,1.-b,.75);}
     #else
     if(dist<70.){float b=0.,pk=0.,pb=0.;for(int i=0;i<9;i++){b=textureLod(uDv,uv0+dv*k,ml).r;if(1.-k<=b)break;pk=k;pb=1.-k-b;k+=.111;}float e=b-(1.-k);k=mix(k,pk,clamp(e/max(e+pb,.001),0.,1.));}else k=.72;
     #endif
     vec2 uvD=uv0+dv*k;float dz=D-.95+.95*k;path=min((wp.y+dz)/dn,60.);vec3 bt=textureLod(uDn,uvD,ml).rgb;bt=pow(bt,vec3(2.2))*uReef*2.15;bt*=mix(vec3(1.),vec3(1.25,1.2,1.1),smoothstep(-120.,-200.,wp.z));
     // tančící světlo na dně
     vec2 cq=uvD*18.+L.xz*.4;float cw=min(textureLod(uFo,cq*.115+vec2(uT*.013,uT*.009),ml*.6).r,textureLod(uFo,cq*.14+vec2(-uT*.011,uT*.014)+.5,ml*.6).r);float ca=.55+2.1*pow(smoothstep(.42,.98,cw),1.6)*exp(-dz*.16);
     vec3 tr=exp(-(path+dz*.8)*uAbs*.78);body=bt*tr*(uAmb*.46*vis+uSC*.30*ca*max(.12,sv)*L.y*1.25)+sct*scl*(1.-exp(-path*vec3(.42,.20,.165)));}
    else body=sct*scl*(1.-exp(-path*vec3(.5,.34,.30)));
    // světlo prosvítající tenkou částí vlny
    float back=.28+.72*pow(clamp(dot(vd,L)*.55+.5,0.,1.),2.2);float thin=exp(-th*.85);float up=clamp(t*1.7,0.,1.)*(1.-smoothstep(.62,.80,t))*smoothstep(.05,.30,p);
    body+=uThin*uSC*(thin*.34+exp(-th*.28)*.085)*back*up*(.55+.45*max(sv,1.-sv*.2))*(.86+.5*(r3.b-.5)+.4*(r1.b-.5));body+=uThin*uAmb*thin*.16*up;
    // hřebínky malých vlnek prosvítají
    body+=uThin*uSC*.030*smoothstep(.55,.95,r1.b*.6+r3.b*.4)*back*(1.-up)*(1.-far)*max(.2,sv);
    // --- odraz ---
    vec3 R=reflect(vd,N);float ry=R.y;R.y=abs(R.y)+.01;R=normalize(R);float lod=1.+far*3.;vec3 rc=sky(R,lod);float occ=smoothstep(-.25,.3,ry)*mix(1.,vis,.92);rc=mix(sct*scl*2.4+uThin*uSC*.018*up,rc,occ);
    vec3 Hv=normalize(L-vd);float nh=max(dot(N,Hv),0.),ro=mix(.0028,.02,far);float sp=ro/(pow(nh*nh*(ro-1.)+1.,2.)*3.14159);vec3 col=mix(body,rc,F);col+=uSC*min(sp,90.)*.045*(.1+F*3.)*sv*max(dot(N,L),0.)*uDisc;
    // --- pěna: kolik jí tu je ---
    float big=texture2D(uFo,q*.017+.2,1.).b,cov=0.,L0=uW.z;
    float fr=(1.-smoothstep(.0,.62,t))*(t<0.?exp(t*9.):1.);cov+=fr*mix(.0,.36,smoothstep(.42,.66,big))*(1.-smoothstep(4.,22.,s)*.6);
    float lpF=smoothstep(.40,.60,p)*(1.-smoothstep(.72,.9,p))*(1.-smoothstep(.0,.16,tipD));if(lpF>0.){float n=textureLod(uFo,q*vec2(.9,.55),max(0.,log2(dist*.12))).r*.6+textureLod(uFo,q*vec2(3.3,2.1),max(0.,log2(dist*.4))).r*.4;cov+=lpF*.50*(.15+1.45*n*n)+smoothstep(.42,.55,p)*(1.-smoothstep(.72,.9,p))*(1.-smoothstep(.0,.030,tipD))*.55*(.25+1.2*n);}
    cov+=smoothstep(.26,.42,p)*(1.-smoothstep(.0,.045,abs(t-${(TIP+.02).toFixed(3)})))*.30;
    float ww=smoothstep(.74,.90,p)*smoothstep(.20,.34,t)*(1.-smoothstep(.50,.70,t)*(.52+.3*smoothstep(-6.,-26.,s))-smoothstep(.72,1.,t)*.18);cov+=ww*1.15;
    float ft=smoothstep(.80,.97,p)*(1.-smoothstep(.20,.36,t))*(t<0.?exp(t*6.):1.);cov+=ft*.44;
    cov+=smoothstep(.62,.95,p)*smoothstep(.64,.74,t)*(t>1.?exp(-(t-1.)*5.):1.)*(.46-.2*smoothstep(-8.,-40.,s));
    cov+=smoothstep(.57,.60,p)*(1.-smoothstep(.78,.84,p))*(1.-smoothstep(.0,.13,abs(t-.235)))*.75;
    float sh=smoothstep(-150.,-205.,wp.z);if(sh>0.){float ph=wp.z*.085+uT*.42+vn(vec2(wp.x*.012,1.))*4.+vn(vec2(wp.x*.05,3.))*1.2;float fp=fract(ph);cov+=sh*(smoothstep(.40,.86,fp)*(1.-smoothstep(.88,1.,fp))*.85+.10);}
    cov+=(1.-far)*gust*smoothstep(.72,.95,r1.b*.55+r2.b*.45)*.34*(1.-face);// zčeřené špičky vlnek
    cov=clamp(cov,0.,1.2);
    if(cov>.02){float fl=max(0.,log2(dist*.16));vec2 fq=q;float h0=fld(fq,fl),lo=1.-cov;if(lpF>0.)h0=mix(h0,fld(q*2.3+.4,fl+1.),min(1.,lpF*2.5)*.7);
     float T0=clamp((h0-lo)/.42,0.,1.);// tloušťka vrstvy 0..1
     float e=.05+dist*.004;float hx=clamp((fld(fq+vec2(e,0.),fl)-lo)/.42,0.,1.),hy=clamp((fld(fq+vec2(0.,e),fl)-lo)/.42,0.,1.);
     vec2 bq=fq*1.55+(r3.xy-.5)*.05;vec3 b1=texture2D(uBu,bq).rgb,b2=texture2D(uBu,bq*3.1+.3).rgb;float bn=nr*(1.-ww*.45);
     vec2 raw=vec2(fld(fq*1.9+vec2(e*1.6,0.),fl)-fld(fq*1.9,fl),fld(fq*1.9+vec2(0.,e*1.6),fl)-fld(fq*1.9,fl));vec2 rel=vec2(hx-T0,hy-T0)/e*.13+raw/e*.28*ww+(b1.xy-.5)*-.55*bn+(b2.xy-.5)*-.35*bn;vec3 fN=normalize(G-vX*rel.x-vT*rel.y);
     float crev=mix(1.,smoothstep(-.02,.30,T0-.5*(hx+hy)+.14),.75)*mix(.74,1.,smoothstep(.15,.85,T0));if(ww>.05)crev*=mix(1.,smoothstep(.30,.74,fld(fq*1.9,fl))*.62+.42,ww);// stín v prohlubních
     // bublinová síťka: na okrajích jen řídké bublinky, uvnitř hustá pěna
     float ring=b1.b*.6+b2.b*.4;float a=smoothstep(.0,.46,T0-(.16-.24*ring)*nr);a*=mix(.55,1.,smoothstep(.05,.55,T0));a*=mix(1.,.30+.70*smoothstep(.15,1.,T0*.7+.3*b2.b),min(1.,lpF*2.));
     float milk=smoothstep(lo-.36,lo+.10,textureLod(uFo,fq*.145,fl+2.2).r*.6+.2)*step(.05,cov);// mléčné bubliny pod hladinou
     col=mix(col,(sct*2.6+uThin*.055)*scl*1.25+uAmb*.03,milk*.42*(1.-a));
     float nl=dot(fN,L),wr=max((nl+.35)/1.35,0.);float ss=pow(clamp(dot(vd,L)*.5+.5,0.,1.),3.);
     vec3 alb=mix(vec3(.70,.84,.86),vec3(.95,.965,.97),smoothstep(.1,.7,T0));
     vec3 fc=alb*(uAmb*(.22+.78*vis)*(.50+.26*fN.y)*crev+uSC*(wr*.235*sv*mix(.72,1.,crev)+.045*sv+ss*.16*(1.-T0*.55)*mix(.45,1.,sv)));
     fc+=ww*alb*uSC*vec3(.55,.92,1.15)*(.060+.05*ss)*(1.-sv);fc*=vec3(.93,1.,1.05);fc+=(1.-ww)*(1.-vis)*alb*(uScat*uSC*.55+uThin*uSC*.05*smoothstep(.1,.5,t)*(1.-smoothstep(.6,.7,t)));
     fc*=mix(1.,.80+.40*b1.b*.6+.16*b2.b,bn*.8);fc+=uSC*pow(max(dot(reflect(vd,fN),L),0.),60.)*.20*sv*bn;
     fc=mix(fc,fc*vec3(.78,.93,.97)+sct*scl*.5,(1.-T0)*.62);fc*=.84;
     col=mix(col,fc,clamp(a,0.,1.)*.97);}
    if(!(col.r+col.g+col.b<300.))col=vec3(.7,.75,.8)*uAmb;gl_FragColor=vec4(aer(col,wp),1.);}`});
  const O=[],fr=new THREE.Frustum,M4=new THREE.Matrix4,bx=new THREE.Box3;
  return{O,lod:0,upd(cam){uCx.value=cam.position.x;const cz=cam.position.z,W=Wv.waves;fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));while(O.length<W.length){const o=new THREE.Mesh(GE[2],MK());o.frustumCulled=false;scene.add(o);O.push(o)}
    O.forEach((o,i)=>{const w=W[i];o.visible=!!w;if(!w)return;const d=cz<w.zA?w.zA-cz:cz>w.zB?cz-w.zB:0;bx.min.set(cam.position.x-2600,-3,w.zA);bx.max.set(cam.position.x+2600,w.H*1.4,w.zB);o.visible=fr.intersectsBox(bx);o.geometry=GE[Math.min(2,(d<7?0:d<60?1:2)+this.lod)];o.renderOrder=1+d*1e-4;Wv.setU(o.material.uniforms,w)})}}}
// --- brázda za prknem: pás, který voda unáší vzhůru po stěně ---
export class Wake{constructor(scene){const N=this.N=90,g=this.g=new THREE.BufferGeometry;this.P=new Float32Array(N*9);this.C=new Float32Array(N*6);g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('c',new THREE.BufferAttribute(this.C,2).setUsage(THREE.DynamicDrawUsage));const I=[];for(let i=0;i<N-1;i++)for(const k of[0,1]){const a=i*3+k;I.push(a,a+3,a+1,a+1,a+3,a+4)}g.setIndex(I);this.L=[];
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{...U,uFo:WX.uFo,uBu:WX.uBu,uLi:{value:new THREE.Vector2(1,1)}},vertexShader:'attribute vec2 c;varying vec2 v;varying vec3 w;varying float e;void main(){v=c;w=position;int k=gl_VertexID%3;e=k==1?0.:1.;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;${SKY}uniform sampler2D uFo,uBu;uniform vec2 uLi;varying vec2 v;varying vec3 w;varying float e;void main(){float a=v.y;vec2 uq=vec2(v.x*.30,e*.24+.1);float l=texture2D(uFo,uq).r*.55+texture2D(uFo,uq*3.1).r*.3+texture2D(uFo,uq*7.).g*.15,l2=texture2D(uFo,uq+vec2(.012,.01)).r*.55+texture2D(uFo,(uq+vec2(.012,.01))*3.1).r*.45;float c=a*(1.-e*e*.75)*1.05;float T0=clamp((l-1.+c)/.4,0.,1.),b=texture2D(uBu,vec2(v.x*1.5,e*1.1)).b;float f=smoothstep(0.,.3,T0-(.14-.18*b));if(f*a<.02)discard;float sh=clamp(1.+(l-l2)*2.2,.55,1.35)*(.82+.3*b);gl_FragColor=vec4(aer(mix(vec3(.70,.84,.86),vec3(.95,.965,.97),T0)*(uAmb*(.24+.6*uLi.x)*.72+uSC*.20*uLi.y)*sh,w),f*min(1.,a*2.5)*.94);}`});
    this.m=m;this.o=new THREE.Mesh(g,m);this.o.frustumCulled=false;this.o.renderOrder=3;scene.add(this.o)}}
// --- obloha ---
export function skyDome(scene){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',fragmentShader:`precision highp float;${SKY}varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=sky(v,0.);float s=max(dot(v,uSun),0.);c=mix(c,uHaze*(.55+.45*s*s),exp(-max(v.y,0.)*16.)*.75);c+=uSC*(pow(s,1800.)*14.+pow(s,220.)*.20+pow(s,18.)*.035)*uDisc;gl_FragColor=vec4(c,1.);}`});const o=new THREE.Mesh(new THREE.SphereGeometry(3000,40,24),m);o.frustumCulled=false;o.renderOrder=2;scene.add(o);return o}
// prostředí pro odlesky na surfaři a prkně
export function envMap(ren){const s=new THREE.Scene,m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{...U},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;uniform vec3 uScat;${SKY}varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=v.y>0.?sky(v,2.):uScat*(uAmb+uSC*.35)*1.5+vec3(.03,.08,.08)*uAmb;gl_FragColor=vec4(c,1.);}`});s.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),m));const p=new THREE.PMREMGenerator(ren),r=p.fromScene(s,.01,.1,50);p.dispose();return r.texture}
