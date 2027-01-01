// PŘÍBOJ – hlavní smyčka, kamera, události
import * as THREE from 'three';
import*as C from'./core.js?v=7';import*as Wv from'./wave.js?v=7';import{water,skyDome,envMap,Wake,WX}from'./water.js?v=7';import{spray,Fx,puffT}from'./spray.js?v=7';import{Post}from'./post.js?v=7';import{coast,land,shoreZ}from'./coast.js?v=7';import{loadMan,Player,lit}from'./surfer.js?v=7';import{Game,SIZE,HEAT,f1}from'./game.js?v=7';import{$,toast,controls}from'./ui.js?v=7';import{Sound}from'./sound.js?v=7';
const{V,VP,TOUCH,LITE,clamp,lerp,damp,wrapA,sstep,store,U,W,TOD}=C,TEST=/[?&]test/.test(location.search),S=Wv.S;
const prog=(p,t)=>{$('lb').style.transform=`scaleX(${p})`;if(t)$('lt').textContent=t},nap=()=>new Promise(r=>setTimeout(r,15));
(async()=>{try{
prog(.03,'Voskuji prkno');const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST});ren.toneMapping=THREE.NoToneMapping;ren.outputColorSpace=THREE.LinearSRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.setPixelRatio(1);ren.info.autoReset=false;
const cam=new THREE.PerspectiveCamera(62,1,.1,6000),post=new Post(ren),snd=new Sound,scene=new THREE.Scene;
[WX.uFo.value,WX.uRi.value,puffT.value,WX.uDn.value,WX.uDv.value,WX.uBu.value]=await Promise.all([C.load.tex('pena.jpg'),C.load.tex('cer.jpg'),C.load.tex('chomac.png',false,0),C.load.tex('dno.jpg'),C.load.tex('dno_v.jpg'),C.load.tex('bub.jpg')]);prog(.25,'Čekám na vítr od pevniny');
const skies={};await Promise.all(Object.keys(TOD).map(async k=>skies[k]=await C.load.tex(TOD[k].sky,false,1,2)));prog(.4,'Přichází set');
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-1.6;c.right=c.top=1.6;c.near=1;c.far=14;sun.shadow.bias=-.0012;sun.shadow.normalBias=.012}scene.add(sun,sun.target);
let tod='';const mats=[];const setTod=k=>{if(k==tod)return;tod=k;const t=TOD[k];C.setU(t);U.uSkyT.value=skies[k];Wv.bakeLight(t.sun);sun.color.setRGB(...t.sc);const o=W.env;W.env=envMap(ren);scene.traverse(q=>{const m=q.material;if(m&&m.isMeshStandardMaterial){m.envMap=W.env;m.needsUpdate=!o}});o?.dispose()};
setTod(store.get('tod','den'));await nap();
const sea=water(scene);skyDome(scene);const mist=spray(scene),fx=new Fx(scene),wake=new Wake(scene);await loadMan();prog(.6,'Zvedám hory');await nap();const P=new Player(scene);P.shore=shoreZ;Wv.sea(3);S.T=100;Wv.update(0);P.reset(0,20);const shore=await coast(scene);prog(.9,'Poslední kontrola prkna');
const K={},I={pad:0};let camM=store.get('cam',0),shake=0,tt=0,flash=0,under=0,cIn=0;const cp=V(-6,3,-6),ct=V(),fw=V(),tmp=V(),F={};
// ---- kvalita ----
let q=store.get('q','high'),scale=1,avg=16,qt=0,since=0,up=0,capS=1;const resize=()=>{C.viewport();const mp=q=='ultra'?4.2e6:LITE?8e5:1.5e6,pr=Math.min(devicePixelRatio||1,q=='ultra'?2:1.5,Math.sqrt(mp/(VP.w*VP.h)))*scale,a=Math.round(VP.w*pr),b=Math.round(VP.h*pr);ren.setSize(a,b,false);post.size(a,b);cam.aspect=VP.w/VP.h;cam.updateProjectionMatrix()};addEventListener('resize',resize);
// ---- události ----
let stT=0,G;const burst=(p,n,v,s=1)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,e=Math.random();fx.add(p.x+(Math.random()-.5)*s,p.y+Math.random()*.3,p.z+(Math.random()-.5)*s,v.x+Math.cos(a)*3.2*e*s,v.y+1+Math.random()*4.5*s,v.z+Math.sin(a)*3.2*e*s,i%4?.02+Math.random()*.025:.08+.12*Math.random(),i%4?0:.5,.4+Math.random()*.6,i%4?1.5:.3,!(i%4))}};
const ev=(k,x)=>{switch(k){
  case'trick':if(x>2.4)snd.shot('cheer',clamp(x*.05,.1,.35));snd.beep(620+x*60,.16,.06);break;
  case'pop':snd.shot('strik',.35,.8);break;
  case'launch':snd.shot('strik',.6,1.1);burst(P.p,20,V(P.v3.x*.5,P.v3.y*.3,P.v3.z*.4),.7);G.on(k,x);break;
  case'land':if(x.air>.25){snd.shot('splash',clamp(.15+x.air*.3,0,.9),1.15);burst(P.p,22,V(P.v3.x*.45,1,P.v3.z*.45),.9);shake=Math.max(shake,.15+x.air*.15)}G.on(k,x);break;
  case'wipe':toast('Pád','low');snd.shot('splash',1,.9);snd.shot('rana',.9);burst(P.p,60,V(P.v3.x*.3,1.5,-2),1.6);shake=.8;G.on(k,x);break;
  case'dive':snd.shot('splash',.6,.9);burst(P.p,24,V(0,1,-2),1);break;
  case'surface':snd.shot('splash',.45,1.2);burst(P.p,18,V(0,1.5,1),.8);break;
  case'foam':snd.shot('splash',.5,.8);shake=Math.max(shake,.4);break;
  case'beach':toast('Pláž','low','Otočte se zpátky na moře');break;
  case'placed':resetCam();break;
  case'tubeEnd':if(x>1.4){snd.shot('rana',.6,1.2);const s=Math.sign(P.hx||1);for(let i=0;i<26;i++)fx.add(P.p.x-s*(3+Math.random()*3),P.p.y+.4+Math.random()*1.2,P.p.z+(Math.random()-.5)*1.5,P.vx*.9+s*(5+Math.random()*7),.5+Math.random()*1.5,-S.c+(Math.random()-.5)*2,.3+Math.random()*.4,1.6,.8+Math.random()*.7,.4,1)}G.on(k,x);break;
  case'card':card();break;default:G.on(k,x)}};
// ---- kamera: volně za surfařem, myší nebo prstem se rozhlížíte ----
const look={y:0,p:0,t:9};let yaw=0,dist=7,mw=null,mt=0;const QC={};const seaY=(x,z)=>Wv.top(x,z,QC).y;
const camera=dt=>{shake=Math.max(0,shake-dt*1.6);const p=P.p,sp=Math.abs(P.u||0);
  if(G.mode=='menu'){// nabídka: pohled do lámající se vlny, po chvíli jiná vlna
    mt+=dt;if(!mw||!Wv.waves.includes(mw)||mt>17||mw.z<-120){mt=0;let b=1e9;for(const w of Wv.waves){const q=Math.abs(w.R/w.H-4)+Math.abs(w.z-20)*.03;if(w.R<w.PX*.36&&q<b){b=q;mw=w}}if(!mw)mw=Wv.waves[2]}
    const w=mw,H=w.H*.9,a=tt*.07;cam.fov=VP.w/VP.h<1?66:46;const xb=w.xp+Math.max(w.R,-2*H)+w.q*.5,x=xb+H*(4.2+.8*Math.sin(a));cam.position.set(x+9,1.5+.5*Math.sin(tt*.23),w.z-H*4.0);cam.position.y=Math.max(cam.position.y,seaY(cam.position.x,cam.position.z)+.8);ct.set(x-H*(VP.w<VP.h?2.2:1.0),H*.62,w.z-H*.2);cam.lookAt(ct);return}
  look.t+=dt;if(look.t>1.8&&sp>3&&!look.d){look.y=damp(look.y,0,1.5,dt);look.p=damp(look.p,0,1.5,dt)}
  const tub=P.inT,air=P.st=='air',fl=P.st=='fall',onW=P.onF&&P.st=='ride';cIn=damp(cIn,tub>.5?1:0,tub>.5?2.6:5,dt);
  if(camM==2&&P.st=='ride'&&!fl){const M=P.tilt.matrixWorld;P.tilt.updateWorldMatrix(true,false);cam.position.set(.02,1.52-.34*P.po.cr,.34).applyMatrix4(M);tmp.set(-.35-Math.sin(look.y)*5,1.0-.3*P.po.cr-look.p*4,Math.cos(look.y)*5).applyMatrix4(M);cam.up.copy(P.n).lerp(V(0,1,0),.6).normalize();ct.lerp(tmp,1-Math.exp(-dt*18));cam.lookAt(ct);cam.up.set(0,1,0);cam.fov=damp(cam.fov,82,4,dt);yaw=P.a;return}
  // směr: jinak za prknem, na vlně se dívá podél stěny, aby byla vlna celá vidět
  wB=damp(wB,onW&&Math.abs(P.hx)>.3?1:0,onW?2:1.4,dt);let ty=P.a;if(wB>.02){const al=Math.atan2(.20,P.sx);ty=P.a+wrapA(al-P.a)*wB}
  yaw=wrapA(yaw+wrapA(ty-yaw)*(1-Math.exp(-dt*(fl?0:air?1.2:P.st=='lie'?2.2:3.4))));const Y=yaw+look.y,far=camM==1?1.9:1;
  const H=P.F?.h||0,D=lerp((6.4+sp*.10+H*.25*wB)*far,3.4,cIn),hgt=lerp((2.15+H*.10)*far,.95,cIn)+look.p*D*.9;
  tmp.set(p.x-Math.cos(Y)*D,0,p.z-Math.sin(Y)*D);
  if(cIn>.3){Wv.query(tmp.x,tmp.z,-1,QC);const c=QC;if(c.wall>0){Wv.at(tmp.x,.35,QC,c.w);tmp.z=Math.min(tmp.z,QC.z)}tmp.y=Math.max(p.y+hgt,c.y+.55)}
  else{// neschovat se pod ret ani do vlny
    Wv.at(tmp.x,Wv.TIP,QC,Wv.waveAt(tmp.z));if(onW&&QC.p>.44&&tmp.z>QC.z-1.6&&tmp.z<QC.z+QC.h*4)tmp.z=QC.z-1.6;tmp.y=Math.max(p.y+hgt,seaY(tmp.x,tmp.z)+1.15)}
  const kx=1-Math.exp(-dt*9);const C=cam.position;rel.x+=(tmp.x-p.x-rel.x)*kx;rel.z+=(tmp.z-p.z-rel.z)*kx;C.x=p.x+rel.x;C.z=p.z+rel.z;C.y=damp(C.y,tmp.y,tmp.y>C.y?7:3.5,dt);const fY=(cIn>.5?(Wv.query(C.x,C.z,-1,QC),QC.y):seaY(C.x,C.z))+.45;if(C.y<fY)C.y=fY;
  cy=damp(cy,p.y+(P.pop>.5?1.05:.55),air?6:9,dt);ct.set(p.x+Math.cos(Y)*2.2*(1-cIn*.3),cy-look.p*1.2,p.z+Math.sin(Y)*2.2);cam.lookAt(ct);cam.rotateZ((P.lean||0)*-.05);cam.fov=damp(cam.fov,(VP.w<VP.h?72:60)+sp*.6+cIn*12,3,dt);shk()};
const rel=V(-6,0,0);let cy=1,wB=0;
const shk=()=>{if(shake>.01){const s=shake*shake*.18;cam.position.x+=Math.sin(tt*57)*s;cam.position.y+=Math.sin(tt*71+1)*s;cam.position.z+=Math.sin(tt*63+2)*s}};
const turn=(dx,dy,k)=>{look.t=0;look.y=wrapA(look.y+dx*k);look.p=clamp(look.p+dy*k,-.25,1.1)};
{const cv=$('c');let id=null,X=0,Y=0;cv.addEventListener('pointerdown',e=>{if(G.mode!='run')return;if(e.pointerType=='mouse'){if(document.pointerLockElement!=cv)try{cv.requestPointerLock?.()?.catch?.(()=>{})}catch{}}id=e.pointerId;look.d=1;[X,Y]=C.vxy(e)});addEventListener('pointermove',e=>{if(document.pointerLockElement==cv){turn(e.movementX,e.movementY,.0028);return}if(e.pointerId!==id)return;const[x,y]=C.vxy(e);turn(x-X,y-Y,.0065);X=x;Y=y});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===id){id=null;look.d=0}});
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&G.mode=='run')pause(true)});addEventListener('wheel',e=>{if(G.mode=='run')turn(e.deltaX,e.deltaY,.0022)},{passive:true})}
G=new Game(P,ev);
// ---- vstup a nabídky ----
const show=(...a)=>{for(const i of['menu','pauseD','res','hud','autD'])$(i).hidden=!a.includes(i)};
const begin=(kind,o)=>{snd.init();if(kind=='zavod')setTod(HEAT[o?.heat||0].tod);else setTod(store.get('tod','den'));G.start(kind,o);show('hud');fx.l=[];if(!store.get('vid',0)){store.set('vid',1);toast('Moře je vaše','','Jeďte, kam chcete')}};
const resetCam=()=>{wp.length=0;yaw=P.a;look.y=look.p=0;wB=0;rel.set(-Math.cos(yaw)*7,0,-Math.sin(yaw)*7);ct.copy(P.p);cy=P.p.y+1;cam.position.set(P.p.x+rel.x,P.p.y+2.5,P.p.z+rel.z);cIn=0;under=0;resize()};
const again=()=>{G.close();G.place();show('hud');fx.l=[]};
const pause=v=>{if(v&&G.mode=='run'){G.pm=G.mode;G.mode='pause';document.exitPointerLock?.();show('hud','pauseD');snd.mute(1);for(const k in K)K[k]=0}else if(!v&&G.mode=='pause'){G.mode=G.pm;show('hud');snd.mute(0)}};
const menu=()=>{G.mode='menu';setTod(store.get('tod','den'));snd.mute(0);document.exitPointerLock?.();Wv.sea(3.1);Wv.update(0);mw=null;P.reset(0,20);P.p.y=-50;P.root.position.y=-50;show('menu');const b=G.best;$('b1s').textContent=b.zavod?['','Vítěz','2. místo','3. místo','4. místo'][b.zavod]:'3 kola';$('rec').textContent=b.vlna?`Nejlepší vlna ${f1(b.vlna)}${b.tuba?`, nejdelší tuba ${f1(b.tuba)} s`:''}`:'';resize()};
const card=()=>{document.exitPointerLock?.();const r=$('rl');r.innerHTML='';const row=(a,b,c)=>{const d=document.createElement('div');if(c)d.className=c;const x=document.createElement('span'),y=document.createElement('b');x.textContent=a;y.textContent=b;d.append(x,y);r.append(d)};const T=G.table(),pos=T.findIndex(t=>t.me)+1;G.pos=pos;$('rm').textContent=f1(G.sum(G.sc),2);$('rs').textContent=`${G.cfg.n}, součet dvou nejlepších vln z ${G.n}`;T.forEach((t,i)=>row(`${i+1}. ${t.n}`,f1(t.v,2),t.me?'me':''));const B=$('again');
  if(pos<=2&&G.heat<2){$('rt').textContent='Postupujete';B.textContent='Další kolo: '+HEAT[G.heat+1].n}else{B.textContent='Závodit znovu';$('rt').textContent=G.heat==2?['','Vyhrál jste celý závod!','Druhé místo, stříbro','Třetí místo, bronz','Čtvrté místo'][pos]:'Tentokrát nepostupujete';if(G.heat==2){const b=G.best;if(!b.zavod||pos<b.zavod){b.zavod=pos;store.set('best',b)}}}if(pos<=2)snd.shot('cheer',.8);show('hud','res');B.focus()};
$('again').onclick=()=>begin('zavod',{heat:G.pos<=2&&G.heat<2?G.heat+1:0});$('r2').onclick=menu;$('b1').onclick=()=>begin('zavod',{heat:0});$('b2').onclick=()=>begin('volno');$('p1').onclick=()=>pause(false);$('p2').onclick=()=>{pause(false);again()};$('p3').onclick=menu;
const sel=(id,v,f)=>{const e=$(id);e.value=v;e.onchange=()=>f(e.value)};sel('sz',G.size=store.get('sz',1),v=>{G.size=+v;store.set('sz',+v)});sel('td',store.get('tod','den'),v=>{store.set('tod',v);setTod(v)});sel('q',q,v=>{const o=q;q=v;store.set('q',v);if(o!=v)location.reload()});sel('mus',snd.mu,v=>snd.music(+v));addEventListener('pointerdown',()=>snd.init(),{once:true});
$('aub').onclick=async()=>{show('menu','autD');try{$('aut').textContent=await(await fetch('./AUTORI.txt')).text()}catch{}};$('aux').onclick=()=>show('menu');
const cams=()=>{camM=(camM+1)%3;store.set('cam',camM);toast(['Kamera za surfařem','Kamera z dálky','Očima surfaře'][camM],'low')};let fpsOn=0;
addEventListener('keydown',e=>{if(e.target.tagName=='SELECT')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&G.mode!='menu'&&e.target.tagName!='BUTTON')e.preventDefault();if(e.repeat)return;K[e.code]=1;if(e.code=='Escape'||e.code=='KeyP')pause(G.mode!='pause');if(e.code=='KeyC'&&G.mode!='menu')cams();if(e.code=='KeyF')ui.big();if(e.code=='KeyL'){fpsOn=!fpsOn;$('fps').hidden=!fpsOn}if(e.code=='KeyR'&&G.mode=='run')again()});addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
const ui=controls({K,I,pause,resize,cam:cams});
// ---- brázda ----
const wp=[];let wT=0;const trail=dt=>{const on=P.st=='ride'&&G.mode=='run'&&P.u>1.5;if(on&&(wT-=dt)<0){wT=.045;const x=P.x-.5*Math.cos(P.a),z=P.z-.5*Math.sin(P.a),o=Wv.query(x,z,P.side,F);wp.push({x,q:o.a,s:.35+.65*P.sq,t:0,d:(wp.length?wp[wp.length-1].d:0)+.045*P.u});if(wp.length>wake.N)wp.shift()}
  for(const w of wp)w.t+=dt;while(wp.length&&wp[0].t>4.2)wp.shift();const n=wp.length,A=wake.P,c=wake.C;let lx=0,ly=0,lz=0;for(let i=0;i<n;i++){const w=wp[n-1-i],o=Wv.byLab(w.x,w.q,F);const x=w.x,y=F.y+F.n.y*.03+Wv.chop(x,w.q)*.8,z=F.z+F.n.z*.03;if(i==0){lx=P.p.x;ly=P.p.y;lz=P.p.z}tmp.set(lx-x,ly-y,lz-z);const gap=i?tmp.length():0;tmp.cross(F.n).normalize();const wd=.16+Math.sqrt(w.t)*.62*w.s,al=(gap>2.2?0:1)*w.s*Math.exp(-w.t*.75)*(1-sstep(3,4.2,w.t))*Math.min(1,i*.5+.3);for(let k=-1;k<2;k++){const o=(i*3+k+1)*3;A[o]=x+tmp.x*wd*k;A[o+1]=y+tmp.y*wd*k;A[o+2]=z+tmp.z*wd*k;const u=(i*3+k+1)*2;c[u]=w.d;c[u+1]=al}lx=x;ly=y;lz=z}
  wake.g.setDrawRange(0,Math.max(0,(n-1)*12));wake.g.attributes.position.needsUpdate=wake.g.attributes.c.needsUpdate=true;wake.o.visible=n>2;wake.m.uniforms.uLi.value.copy(lit.uLi.value)};
// ---- krok ----
let hudT=0,wet=0;const tick=dt=>{tt+=dt;U.uT.value=S.T;
  const run=G.mode=='run';I.gas=run&&(K.KeyW||K.ArrowUp)?1:0;I.br=run&&(K.KeyS||K.ArrowDown)?1:0;I.st=run?clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+I.pad,-1,1):0;I.jump=run&&K.Space?1:0;
  const n=Math.max(1,Math.ceil(dt/(1/90)));for(let i=0;i<n;i++){const d=dt/n;if(G.mode!='pause')S.T+=d;Wv.update(run?P.z:0);if(run){P.step(d,I,ev);G.tick(d)}}
  P.pad=damp(P.pad||0,I.gas?1:P.u>1?.35:0,4,dt);if(G.mode!='menu')P.pose(dt,tt);
  // stříkance od hrany
  const sp=Math.abs(P.u||0);if(P.st=='ride'&&G.mode!='menu'){const sq=P.sq,r=(sp>3?.5+sq*4.2:0)*dt*60*(LITE?.5:1),sd=Math.sign(P.yr||P.steer||1);fw.set(0,0,1).applyQuaternion(P.root.quaternion);tmp.crossVectors(P.n,fw).multiplyScalar(sd);for(let i=0;i<r;i++){if(Math.random()>r-i)break;const b=.55+Math.random()*.35,e=Math.random(),pf=Math.random()<.18+sq*.15,N=P.n;fx.add(P.p.x-fw.x*b+tmp.x*.2,P.p.y-fw.y*b+tmp.y*.2+.05,P.p.z-fw.z*b+tmp.z*.2,fw.x*sp*.42+tmp.x*(1.5+sq*5.5)*e+(Math.random()-.5),fw.y*sp*.3+N.y*(1+sq*3.6*e)+tmp.y*sq*3*e,fw.z*sp*.42+tmp.z*(1.5+sq*5.5)*e+N.z*(1+sq*2.5),pf?.035+sq*.05:.010+Math.random()*.018,pf?.35+sq*.55:0,pf?.45+Math.random()*.4:.35+Math.random()*.5,pf?.03+sq*.13:1.4,pf)}
    if(P.foam>.4)for(let i=0;i<dt*50;i++)fx.add(P.p.x+(Math.random()-.5)*1.6,P.p.y+.1,P.p.z+Math.random()*.8,P.vx*.4+(Math.random()-.5)*3,1+Math.random()*3,-S.c-Math.random()*2,.05+Math.random()*.1,.7,.5+Math.random()*.5,.35,1);
    if(sq>.55&&sp>5&&(stT-=dt)<0){stT=.42;snd.shot('strik',clamp(sq*.55,.2,.8),.85+Math.random()*.3)}}
  fx.li=lit.uLi.value.x;fx.upd(dt);trail(dt);
  // světlo v místě jezdce
  const o=Wv.query(P.x,P.z,P.side,F),L=lit.uLi.value;L.x=damp(L.x,P.st=='air'?1:.35+.65*o.v,6,dt);L.y=damp(L.y,P.st=='air'?1:clamp(o.u+(P.t>.4?.25:0),.10,1),8,dt);const th=U.uThin.value,sc=U.uSC.value,kk=.055*P.inT+.012*(1-L.y);lit.uThinL.value.set(th.x*sc.x*kk,th.y*sc.y*kk,th.z*sc.z*kk);
  camera(dt);const wy=seaY(cam.position.x,cam.position.z);under=damp(under,cam.position.y<wy?1:0,20,dt);
  const t=TOD[tod];post.fin.uniforms.ex.value=damp(post.fin.uniforms.ex.value,t.ex*(1+.45*cIn),2.5,dt);
  const sh=WX.uSh.value,g=P.st=='air'?Wv.top(P.p.x,P.p.z,F):null;if(G.mode=='menu'||P.st=='fall'||P.st=='dive')sh.w=0;else{const h=g?Math.max(0,P.p.y-g.y):.4,sn=t.sun;sh.set(P.p.x-sn.x/Math.max(.25,sn.y)*h,g?g.y:P.p.y,P.p.z-sn.z/Math.max(.25,sn.y)*h,.75/(1+h*.5))}{const a=new THREE.Vector3(0,0,1).applyQuaternion(P.root.quaternion),l=Math.hypot(a.x,a.z)||1;WX.uShD.value.set(a.x/l,a.z/l,1.0,.38)}
  sun.target.position.copy(P.p).addScaledVector(P.n,.7);sun.position.copy(sun.target.position).addScaledVector(t.sun,7);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();fw.set(0,0,-1).applyQuaternion(cam.quaternion);sea.lod=scale<.78?1:0;sea.upd(cam);mist.upd(cam.position.x+fw.x*22,cam.position.z+fw.z*12,t.disc?1:1.6);shore.upd(cam.position.x,S.T);
  wet=damp(wet,P.st=='dive'?1:P.st=='fall'?sstep(.15,.5,P.fall)*sstep(1.9,1.3,P.fall):0,9,dt);
  snd.upd({H:S.H,s:G.mode=='menu'?2:Math.max(P.s||0,0)+Math.abs((P.F?.w?.z??0)-P.z)*.12,tube:P.inT,spd:sp,sq:P.sq||0,ride:P.st=='ride'&&G.mode=='run'?1:0,under:wet,menu:G.mode=='menu'?1:0,storm:tod=='boure'});
  $('dive').style.opacity=G.mode!='menu'?(.6*wet).toFixed(2):0;
  if((hudT-=dt)<0&&G.mode!='menu'){hudT=.06;$('sc').textContent=f1(G.score);$('sp').textContent=P.st=='fall'?0:Math.round(sp*3.1);const q=Math.max(0,(G.cfg.T||0)-G.t);$('wn').textContent=G.kind=='zavod'?`${G.cfg.n}  ${Math.floor(q/60)}:${String(Math.floor(q%60)).padStart(2,'0')}  ${G.table().findIndex(t=>t.me)+1}. místo (${f1(G.sum(G.sc),2)})`:G.n?`Projeté vlny: ${G.n}, nejlepší ${f1(Math.max(...G.sc),2)}`:G.cfg.n;const tb=$('tub');tb.hidden=!(P.inT>.5&&G.mode=='run');if(!tb.hidden)$('tubt').textContent=f1(P.tube)+' s'}};
const draw=()=>{ren.info.reset();const sp=Math.abs(P.u||0);post.draw(scene,cam,G.mode=='run'?sstep(10,19,sp)*.26:0)};
resize();menu();tick(.016);draw();tick(.016);draw();prog(1);$('load').hidden=true;
if(TEST){window.__g={sea,mist,P,G,K,I,S,Wv,C,V,cam,ren,post,fx,snd,shore,tick,begin,again,ev,setTod,wake,setCam:n=>camM=n,run(s,k={},d=1/30){for(const i in K)K[i]=0;Object.assign(K,k);for(let i=0;i<s/d;i++)tick(d)},draw(){draw();return ren.info.render}};return}
let l=0,fn=0,ft=0;const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.07,(n-l)/1000||.016);const ms=Math.min(60,n-l);l=n;if(document.hidden)return;fn++;if(n-ft>1000){if(fpsOn)$('fps').textContent=Math.round(fn*1000/(n-ft))+' sn./s, rozlišení '+Math.round(scale*100)+' %';fn=0;ft=n}if(G.mode!='pause')tick(dt);draw();
  if(q!='ultra'){avg+=(ms-avg)*.03;qt+=dt;if(qt>(since<2?4:2.5)){qt=0;since++;if(avg>21&&scale>.6){if(since<6&&up)capS=scale*.96;up=0;since=0;scale=Math.max(.6,scale*.9);resize()}else if(avg<18.2&&scale<capS-.01){up=1;since=0;scale=Math.min(capS,scale*1.07);resize()}}}};requestAnimationFrame(loop);
}catch(e){console.error(e);$('lt').textContent='Hru se nepodařilo spustit: '+(e.message||e)}})();
