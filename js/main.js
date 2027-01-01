// PŘÍBOJ – hlavní smyčka, kamera, události
import * as THREE from 'three';
import*as C from'./core.js?v=1';import*as Wv from'./wave.js?v=1';import{water,skyDome,envMap,Wake,WX}from'./water.js?v=1';import{spray,Fx,puffT}from'./spray.js?v=1';import{Post}from'./post.js?v=1';import{coast,land}from'./coast.js?v=1';import{loadMan,Player,lit}from'./surfer.js?v=1';import{Game,SIZE,HEAT,f1}from'./game.js?v=1';import{$,toast,controls}from'./ui.js?v=1';import{Sound}from'./sound.js?v=1';
const{V,VP,TOUCH,LITE,clamp,lerp,damp,wrapA,sstep,store,U,W,TOD}=C,TEST=/[?&]test/.test(location.search),S=Wv.S;
const prog=(p,t)=>{$('lb').style.transform=`scaleX(${p})`;if(t)$('lt').textContent=t},nap=()=>new Promise(r=>setTimeout(r,15));
(async()=>{try{
prog(.03,'Voskuji prkno');const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST});ren.toneMapping=THREE.NoToneMapping;ren.outputColorSpace=THREE.LinearSRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.setPixelRatio(1);ren.info.autoReset=false;
const cam=new THREE.PerspectiveCamera(62,1,.1,6000),post=new Post(ren),snd=new Sound,scene=new THREE.Scene;
[WX.uFo.value,WX.uRi.value,puffT.value,WX.uDn.value,WX.uDv.value,WX.uBu.value]=await Promise.all([C.load.tex('pena.jpg'),C.load.tex('cer.jpg'),C.load.tex('chomac.png',false,0),C.load.tex('dno.jpg'),C.load.tex('dno_v.jpg'),C.load.tex('bub.jpg')]);prog(.25,'Čekám na vítr od pevniny');
const skies={};await Promise.all(Object.keys(TOD).map(async k=>skies[k]=await C.load.tex(TOD[k].sky,false,1,2)));prog(.4,'Přichází set');
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-1.6;c.right=c.top=1.6;c.near=1;c.far=14;sun.shadow.bias=-.0012;sun.shadow.normalBias=.012}scene.add(sun,sun.target);
let tod='';const mats=[];const setTod=k=>{if(k==tod)return;tod=k;const t=TOD[k];C.setU(t);U.uSkyT.value=skies[k];Wv.bakeLight(t.sun);Wv.push();sun.color.setRGB(...t.sc);const o=W.env;W.env=envMap(ren);scene.traverse(q=>{const m=q.material;if(m&&m.isMeshStandardMaterial){m.envMap=W.env;m.needsUpdate=!o}});o?.dispose()};
setTod(store.get('tod','den'));await nap();
const sea=water(scene);skyDome(scene);const mist=spray(scene),fx=new Fx(scene),wake=new Wake(scene);await loadMan();prog(.6,'Zvedám hory');await nap();const P=new Player(scene);const shore=await coast(scene);prog(.9,'Poslední kontrola prkna');
const K={},I={pad:0};let camM=store.get('cam',0),shake=0,tt=0,flash=0,under=0,cIn=0;const cp=V(-6,3,-6),ct=V(),fw=V(),tmp=V(),F={};
// ---- kvalita ----
let q=store.get('q','high'),scale=1,avg=16,qt=0,since=0,up=0,capS=1;const resize=()=>{C.viewport();const mp=q=='ultra'?4.2e6:LITE?8e5:1.5e6,pr=Math.min(devicePixelRatio||1,q=='ultra'?2:1.5,Math.sqrt(mp/(VP.w*VP.h)))*scale,a=Math.round(VP.w*pr),b=Math.round(VP.h*pr);ren.setSize(a,b,false);post.size(a,b);cam.aspect=VP.w/VP.h;cam.updateProjectionMatrix()};addEventListener('resize',resize);
// ---- události ----
let stT=0,G;const burst=(p,n,v,s=1)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,e=Math.random();fx.add(p.x+(Math.random()-.5)*s,p.y+Math.random()*.3,p.z+(Math.random()-.5)*s,v.x+Math.cos(a)*3.2*e*s,v.y+1+Math.random()*4.5*s,v.z+Math.sin(a)*3.2*e*s,i%4?.02+Math.random()*.025:.14+.2*Math.random(),i%4?0:.9,.5+Math.random()*.8,i%4?1.5:.5,!(i%4))}};
const WHY={ret:'Zavalil vás ret vlny',strop:'Narazil jste do stropu tuby',pena:'Dohnala vás bílá voda',dopad:'Nepovedený dopad'};
const ev=(k,x)=>{switch(k){
  case'trick':if(x>2.4)snd.shot('cheer',clamp(x*.05,.1,.35));snd.beep(620+x*60,.16,.06);break;
  case'pop':snd.shot('strik',.4,.8);break;
  case'launch':snd.shot('strik',.7,1.1);burst(P.p,26,V(P.v3.x*.5,P.v3.y*.3,0),.7);break;
  case'land':if(x.air>.25){snd.shot('splash',clamp(.25+x.air*.3,0,.9),1.15);burst(P.p,22,V(P.v3.x*.45,1,-1),.9);shake=Math.max(shake,.25+x.air*.2)}G.on(k,x);break;
  case'wipe':toast(WHY[x]||'Pád','low');snd.shot('splash',1,.9);snd.shot('rana',.9);burst(P.p,60,V(P.v3.x*.3,1.5,-2),1.6);shake=.9;G.on(k,x);break;
  case'tubeEnd':if(x>1.4){snd.shot('rana',.6,1.2);for(let i=0;i<26;i++)fx.add(P.p.x-3-Math.random()*3,P.p.y+.4+Math.random()*1.2,P.p.z+(Math.random()-.5)*1.5,P.vx*.9+5+Math.random()*7,.5+Math.random()*1.5,(Math.random()-.5)*2-1,.3+Math.random()*.4,1.6,.8+Math.random()*.7,.4,1)}G.on(k,x);break;
  case'card':card();break;default:G.on(k,x)}};
G=new Game(P,ev);
// ---- kamera ----
const seaY=(x,z)=>{// povrch vody zepředu (pod rtem), ne jeho horní strana
  Wv.at(x,0,F);if(z<=F.z)return 0;let pz=F.z,py=F.y;for(let i=1;i<=40;i++){Wv.at(x,i/40*.47,F);if(F.z>=z){const f=(z-pz)/(F.z-pz||1);return py+(F.y-py)*f}pz=F.z;py=F.y}return Wv.topAt(x,z,F).y};
const camera=dt=>{shake=Math.max(0,shake-dt*1.6);const p=P.p,H=S.H,sp=Math.abs(P.u||0);
  if(G.mode=='menu'){const a=tt*.07;cam.fov=VP.w/VP.h<1?66:46;const x=S.xb+H*(3.6+.8*Math.sin(a));cp.set(x+9,1.5+.5*Math.sin(tt*.23),-H*4.4);cp.y=Math.max(cp.y,seaY(cp.x,cp.z)+.8);cam.position.copy(cp);ct.set(x-H*(VP.w<VP.h?2.2:1.0),H*.62,-H*.2);cam.lookAt(ct);return}
  if(P.st=='fall'){under=0;const b=P.p;ct.lerp(b,1-Math.exp(-dt*4));tmp.set(b.x+1.5,0,b.z-7.5-H*.5);tmp.y=Math.max(b.y+1.8,seaY(tmp.x,tmp.z)+1.3);cam.position.lerp(tmp,1-Math.exp(-dt*2.2));cam.position.y=Math.max(cam.position.y,seaY(cam.position.x,cam.position.z)+.5);cam.lookAt(ct);cam.fov=damp(cam.fov,56,2,dt);shk();return}
  const tub=P.inT,air=P.st=='air';cIn=damp(cIn,tub>.5?1:0,tub>.5?2.6:5,dt);
  if(camM==2&&G.mode!='wait'){const M=P.tilt.matrixWorld;P.tilt.updateWorldMatrix(true,false);cam.position.set(.02,1.52-.34*P.po.cr,.34).applyMatrix4(M);tmp.set(-.35,1.0-.3*P.po.cr,5).applyMatrix4(M);cam.up.copy(P.n).lerp(V(0,1,0),.55).normalize();ct.lerp(tmp,1-Math.exp(-dt*18));cam.lookAt(ct);cam.up.set(0,1,0);cam.fov=damp(cam.fov,82,4,dt);return}
  if(camM==1&&G.mode!='wait'){tmp.set(p.x+4.5+sp*.18,0,Math.min(p.z-6.4-H*.5,-H*2.7));tmp.y=Math.max(1.1+H*.18,seaY(tmp.x,tmp.z)+.8);cam.position.x=damp(cam.position.x,tmp.x,7,dt);cam.position.y=damp(cam.position.y,tmp.y,3,dt);cam.position.z=damp(cam.position.z,tmp.z,3,dt);ct.set(damp(ct.x,p.x-.4,12,dt),damp(ct.y,p.y+.7+H*.08,7,dt),damp(ct.z,p.z,7,dt));cam.lookAt(ct);cam.fov=damp(cam.fov,50,3,dt);shk();return}
  // za jezdcem: venku před rtem, v tubě uvnitř
  const back=5.0+sp*.10+H*.16,x=p.x-back;Wv.at(x,Wv.TIP,F);const tz=F.z,pp=F.p,tipIn=sstep(.44,.54,pp);let oz=p.z-1.9-H*.18;oz=Math.min(oz,lerp(1e3,tz-1.5,tipIn>0?1:0)*1);if(tipIn<=0)oz=p.z-1.9-H*.18;const oy=Math.max(p.y+1.35+H*.07,seaY(x,oz)+1.15);
  const xi=p.x-3.5;Wv.at(xi,.345,F);const fz=F.z,fy=F.y;Wv.at(xi,Wv.TIP,F);const iz=lerp(F.z,fz,.50),iy=seaY(xi,iz)+Math.min(1.25,H*.34);
  tmp.set(lerp(x,xi,cIn),lerp(oy,iy,cIn),lerp(oz,iz,cIn));cam.position.x=damp(cam.position.x,tmp.x,16,dt);cam.position.y=damp(cam.position.y,tmp.y,5,dt);cam.position.z=damp(cam.position.z,tmp.z,5,dt);const fl=seaY(cam.position.x,cam.position.z)+.38;if(cam.position.y<fl)cam.position.y=fl;
  ct.set(p.x+3.4,damp(ct.y,lerp(p.y+.85,p.y+.75,cIn)+(air?.3:0),8,dt),damp(ct.z,lerp(p.z+.35,p.z+.1,cIn),8,dt));cam.lookAt(ct);cam.rotateZ((P.lean||0)*-.07);cam.fov=damp(cam.fov,60+sp*.75+cIn*9,3,dt);shk()};
const shk=()=>{if(shake>.01){const s=shake*shake*.22;cam.position.x+=Math.sin(tt*57)*s;cam.position.y+=Math.sin(tt*71+1)*s;cam.position.z+=Math.sin(tt*63+2)*s}};
// ---- vstup a nabídky ----
const show=(...a)=>{for(const i of['menu','pauseD','res','hud','autD'])$(i).hidden=!a.includes(i)};
const begin=(kind,o)=>{snd.init();if(kind=='zavod')setTod(HEAT[o?.heat||0].tod);else setTod(store.get('tod','den'));G.start(kind,o);show('hud');resetCam();fx.l=[]};
const resetCam=()=>{wp.length=0;ct.copy(P.p);cam.position.set(P.p.x-7,P.p.y+2.5,P.p.z-5);cIn=0;under=0;resize()};
const again=()=>{G.next();show('hud');resetCam();fx.l=[]};
const pause=v=>{if(v&&['run','wait','ride','fall'].includes(G.mode)){G.pm=G.mode;G.mode='pause';show('hud','pauseD');snd.mute(1);for(const k in K)K[k]=0}else if(!v&&G.mode=='pause'){G.mode=G.pm;show('hud');snd.mute(0)}};
const menu=()=>{G.mode='menu';setTod(store.get('tod','den'));snd.mute(0);S.H=3.1;P.reset(S.xb+40);P.p.y=-50;show('menu');const b=G.best;$('b1s').textContent=b.zavod?['','Vítěz','2. místo','3. místo','4. místo'][b.zavod]:'3 kola';$('rec').textContent=b.vlna?`Nejlepší vlna ${f1(b.vlna)}${b.tuba?`, nejdelší tuba ${f1(b.tuba)} s`:''}`:'';resize()};
const card=()=>{const r=$('rl');r.innerHTML='';const row=(a,b,c)=>{const d=document.createElement('div');if(c)d.className=c;const x=document.createElement('span'),y=document.createElement('b');x.textContent=a;y.textContent=b;d.append(x,y);r.append(d)};$('rm').textContent=f1(G.last,2);$('rt').textContent=G.rec&&G.last>.5?'Nejlepší vlna v historii':G.why;
  const g={};for(const[n,v]of G.log)g[n]=(g[n]||0)+v;if(G.kind=='zavod'){const T=G.table();$('rs').textContent=`${G.cfg.n}, vlna ${G.n} ze 3`;T.forEach((t,i)=>row(`${i+1}. ${t.n}`,f1(t.v,2),t.me?'me':''));const end=G.n>=3,pos=T.findIndex(t=>t.me)+1;G.pos=pos;const B=$('again');if(!end)B.textContent='Další vlna';else if(pos<=2&&G.heat<2)B.textContent='Postupujete: '+HEAT[G.heat+1].n;else{B.textContent='Závodit znovu';$('rt').textContent=G.heat==2?['','Vyhrál jste celý závod!','Druhé místo, stříbro','Třetí místo, bronz','Čtvrté místo'][pos]:'Tentokrát nepostupujete';if(G.heat==2){const b=G.best;if(!b.zavod||pos<b.zavod){b.zavod=pos;store.set('best',b)}}}if(end&&pos<=2)snd.shot('cheer',.8)}
  else{$('rs').textContent=SIZE[G.size].n+' vlna';Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,6).forEach(([a,b])=>row(a,f1(b)));if(!G.log.length)row('Bez triku','0');$('again').textContent='Další vlna'}
  setTimeout(()=>{if(G.mode=='card'){show('hud','res');$('again').focus()}},P.st=='fall'?200:900)};
$('again').onclick=()=>{if(G.kind=='zavod'&&G.n>=3)begin('zavod',{heat:G.pos<=2&&G.heat<2?G.heat+1:0});else again()};$('r2').onclick=menu;$('b1').onclick=()=>begin('zavod',{heat:0});$('b2').onclick=()=>begin('volno');$('p1').onclick=()=>pause(false);$('p2').onclick=()=>{pause(false);G.n--;again()};$('p3').onclick=menu;
const sel=(id,v,f)=>{const e=$(id);e.value=v;e.onchange=()=>f(e.value)};sel('sz',G.size=store.get('sz',1),v=>{G.size=+v;store.set('sz',+v)});sel('td',store.get('tod','den'),v=>{store.set('tod',v);setTod(v)});sel('q',q,v=>{const o=q;q=v;store.set('q',v);if(o!=v)location.reload()});sel('mus',snd.mu,v=>snd.music(+v));addEventListener('pointerdown',()=>snd.init(),{once:true});
$('aub').onclick=async()=>{show('menu','autD');try{$('aut').textContent=await(await fetch('./AUTORI.txt')).text()}catch{}};$('aux').onclick=()=>show('menu');
const cams=()=>{camM=(camM+1)%3;store.set('cam',camM);toast(['Kamera za surfařem','Pohled z vody','Očima surfaře'][camM],'low')};let fpsOn=0;
addEventListener('keydown',e=>{if(e.target.tagName=='SELECT')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&G.mode!='menu'&&e.target.tagName!='BUTTON')e.preventDefault();if(e.repeat)return;K[e.code]=1;if(e.code=='Escape'||e.code=='KeyP')pause(G.mode!='pause');if(e.code=='KeyC'&&G.mode!='menu')cams();if(e.code=='KeyF')ui.big();if(e.code=='KeyL'){fpsOn=!fpsOn;$('fps').hidden=!fpsOn}if(e.code=='KeyR'&&['wait','ride','fall'].includes(G.mode)){G.n--;again()}});addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
const ui=controls({K,I,pause,resize,cam:cams});
// ---- brázda ----
const wp=[];let wT=0;const trail=dt=>{const on=P.st=='ride'&&G.mode!='menu';if(on&&(wT-=dt)<0){wT=.045;const o=Wv.at(P.x-.5*Math.cos(P.ph),clamp(P.t,0,1),{});wp.push({x:P.x-.5*Math.cos(P.ph),q:o.a-S.flow,s:.35+.65*P.sq,t:0,d:(wp.length?wp[wp.length-1].d:0)+.045*Math.abs(P.u)});if(wp.length>wake.N)wp.shift()}
  for(const w of wp)w.t+=dt;while(wp.length&&wp[0].t>4.2)wp.shift();const n=wp.length,A=wake.P,c=wake.C;let lx=0,ly=0,lz=0;for(let i=0;i<n;i++){const w=wp[n-1-i],t=Wv.byArc(w.x,w.q+S.flow);Wv.frame(w.x,Math.min(t,1),F);const x=w.x,y=F.y+F.n.y*.03,z=F.z+F.n.z*.03;if(i==0){lx=P.p.x;ly=P.p.y;lz=P.p.z}tmp.set(lx-x,ly-y,lz-z);tmp.cross(F.n).normalize();const wd=.16+Math.sqrt(w.t)*.62*w.s,al=(t>.56?0:1)*w.s*Math.exp(-w.t*.75)*(1-sstep(3,4.2,w.t))*Math.min(1,i*.5+.3);for(let k=-1;k<2;k++){const o=(i*3+k+1)*3;A[o]=x+tmp.x*wd*k;A[o+1]=y+tmp.y*wd*k;A[o+2]=z+tmp.z*wd*k;const u=(i*3+k+1)*2;c[u]=w.d;c[u+1]=al}lx=x;ly=y;lz=z}
  wake.g.setDrawRange(0,Math.max(0,(n-1)*12));wake.g.attributes.position.needsUpdate=wake.g.attributes.c.needsUpdate=true;wake.o.visible=n>2;wake.m.uniforms.uLi.value.copy(lit.uLi.value)};
// ---- krok ----
let hudT=0;const tick=dt=>{tt+=dt;if(G.mode!='pause'){S.T+=dt;const fl=5.6*Math.sqrt(S.H/3);S.flow+=fl*dt}U.uT.value=S.T;
  const run=G.mode=='ride'||G.mode=='wait'||G.mode=='fall';I.gas=run&&(K.KeyW||K.ArrowUp)?1:0;I.br=run&&(K.KeyS||K.ArrowDown)?1:0;I.st=run?clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+I.pad,-1,1):0;I.jump=run&&K.Space?1:0;
  const n=Math.max(1,Math.ceil(dt/(1/90)));for(let i=0;i<n;i++){const d=dt/n;G.tick(d);if(G.mode=='ride'||G.mode=='fall'||G.mode=='card'&&P.st!='ride')P.step(d,I,ev);else if(G.mode=='card'){P.step(d,{st:0,gas:1,br:0,jump:0},()=>{})}else if(G.mode=='wait'){P.st='lie';P.t=damp(P.t,.335,1.2,d);P.place()}}
  if(G.mode=='wait'&&I.jump&&!P.jl)G.pop();P.jl=I.jump;if(G.mode=='fall'){G.ft+=dt;if(G.ft>2.9)G.finish('Spadl jste z prkna',1)}
  P.pad=1;if(G.mode!='menu')P.pose(dt,tt);
  // stříkance od hrany
  const sp=Math.abs(P.u||0);if(P.st=='ride'&&G.mode!='menu'){const sq=P.sq,r=(sp>3?.5+sq*4.2:0)*dt*60*(LITE?.5:1);const sd=Math.sign(P.yr||P.steer||1),c=Math.cos(P.ph),s=Math.sin(P.ph);Wv.frame(P.x,clamp(P.t,0,1),F);fw.copy(F.tx).multiplyScalar(c).addScaledVector(F.tt,s);tmp.copy(F.tx).multiplyScalar(-s).addScaledVector(F.tt,c).multiplyScalar(-sd);for(let i=0;i<r;i++){if(Math.random()>r-i)break;const b=.55+Math.random()*.35,e=Math.random(),pf=Math.random()<.18+sq*.15;fx.add(P.p.x-fw.x*b+tmp.x*.2,P.p.y-fw.y*b+tmp.y*.2+.05,P.p.z-fw.z*b+tmp.z*.2,fw.x*sp*.42+tmp.x*(1.5+sq*5.5)*e+(Math.random()-.5),fw.y*sp*.3+F.n.y*(1+sq*3.6*e)+tmp.y*sq*3*e,fw.z*sp*.3+tmp.z*(1.5+sq*5.5)*e+F.n.z*(1+sq*2.5),pf?.035+sq*.05:.010+Math.random()*.018,pf?.35+sq*.55:0,pf?.45+Math.random()*.4:.35+Math.random()*.5,pf?.03+sq*.13:1.4,pf)}
    if(sq>.55&&sp>5&&(stT-=dt)<0){stT=.42;snd.shot('strik',clamp(sq*.55,.2,.8),.85+Math.random()*.3)}}
  fx.li=lit.uLi.value.x;fx.upd(dt);trail(dt);
  // světlo v místě jezdce
  const o=Wv.at(P.p.x,P.st=='air'||P.st=='fall'||G.mode=='menu'?1:clamp(P.t,0,1),F),L=lit.uLi.value;L.x=damp(L.x,P.st=='air'?1:.35+.65*o.v,6,dt);L.y=damp(L.y,P.st=='air'?1:clamp(o.u+(P.t>.4?.25:0),.10,1),8,dt);const th=U.uThin.value,sc=U.uSC.value,kk=.055*P.inT+.012*(1-L.y);lit.uThinL.value.set(th.x*sc.x*kk,th.y*sc.y*kk,th.z*sc.z*kk);
  camera(dt);if(G.mode=='fall'||P.st=='fall'){const y=P.p.y-Wv.topAt(P.p.x,P.p.z,F).y;}const wy=seaY(cam.position.x,cam.position.z);under=damp(under,cam.position.y<wy?1:0,20,dt);
  const t=TOD[tod];post.fin.uniforms.ex.value=damp(post.fin.uniforms.ex.value,t.ex*(1+.45*cIn*(camM==1?0:1)),2.5,dt);
  const sh=WX.uSh.value,g=P.st=='air'?Wv.topAt(P.p.x,P.p.z,F):null;if(G.mode=='menu'||P.st=='fall')sh.w=0;else{const h=g?Math.max(0,P.p.y-g.y):.4,sn=t.sun;sh.set(P.p.x-sn.x/Math.max(.25,sn.y)*h,g?g.y:P.p.y,P.p.z-sn.z/Math.max(.25,sn.y)*h,.75/(1+h*.5))}{const a=new THREE.Vector3(0,0,1).applyQuaternion(P.root.quaternion),l=Math.hypot(a.x,a.z)||1;WX.uShD.value.set(a.x/l,a.z/l,1.0,.38)}
  sun.target.position.copy(P.p).addScaledVector(P.n,.7);sun.position.copy(sun.target.position).addScaledVector(t.sun,7);
  sea.cx(cam.position.x+4);mist.upd(cam.position.x,t.disc?1:1.6);shore.upd(cam.position.x,S.T);Wv.push();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  snd.upd({H:S.H,s:G.mode=='menu'?2:P.s||0,tube:P.inT*(G.mode=='ride'?1:0),spd:sp,sq:P.sq||0,ride:P.st=='ride'&&G.mode=='ride'?1:0,under:P.st=='fall'?sstep(.15,.5,P.fall)*sstep(2.6,1.9,P.fall):0,menu:G.mode=='menu'?1:0,storm:tod=='boure'});
  $('dive').style.opacity=P.st=='fall'&&G.mode!='menu'?(.55*sstep(.2,.6,P.fall)*sstep(2.7,1.8,P.fall)).toFixed(2):0;
  if((hudT-=dt)<0&&G.mode!='menu'){hudT=.06;$('sc').textContent=f1(G.score);$('sp').textContent=P.st=='fall'?0:Math.round(sp*3.1);$('wn').textContent=G.kind=='zavod'?`${G.cfg.n}, vlna ${G.n} ze 3`:`Vlna ${G.n}`;const w=G.mode=='wait';$('popb').hidden=!w;if(w)$('popm').style.left=clamp(G.wt/4.9*100,0,100)+'%';const tb=$('tub');tb.hidden=!(P.inT>.5&&G.mode=='ride');if(!tb.hidden)$('tubt').textContent=f1(P.tube)+' s'}};
const draw=()=>{ren.info.reset();const sp=Math.abs(P.u||0);post.draw(scene,cam,G.mode=='ride'?sstep(9,17,sp)*.30:0)};
resize();P.reset(0);S.xb=0;menu();tick(.016);draw();tick(.016);draw();prog(1);$('load').hidden=true;
if(TEST){window.__g={sea,mist,P,G,K,I,S,Wv,C,V,cam,ren,post,fx,snd,shore,tick,begin,again,ev,setTod,wake,setCam:n=>camM=n,run(s,k={},d=1/30){for(const i in K)K[i]=0;Object.assign(K,k);for(let i=0;i<s/d;i++)tick(d)},draw(){draw();return ren.info.render}};return}
let l=0,fn=0,ft=0;const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.07,(n-l)/1000||.016);const ms=Math.min(60,n-l);l=n;if(document.hidden)return;fn++;if(n-ft>1000){if(fpsOn)$('fps').textContent=Math.round(fn*1000/(n-ft))+' sn./s, rozlišení '+Math.round(scale*100)+' %';fn=0;ft=n}if(G.mode!='pause')tick(dt);draw();
  if(q!='ultra'){avg+=(ms-avg)*.03;qt+=dt;if(qt>(since<2?4:2.5)){qt=0;since++;if(avg>21&&scale>.6){if(since<6&&up)capS=scale*.96;up=0;since=0;scale=Math.max(.6,scale*.9);resize()}else if(avg<18.2&&scale<capS-.01){up=1;since=0;scale=Math.min(capS,scale*1.07);resize()}}}};requestAnimationFrame(loop);
}catch(e){console.error(e);$('lt').textContent='Hru se nepodařilo spustit: '+(e.message||e)}})();
