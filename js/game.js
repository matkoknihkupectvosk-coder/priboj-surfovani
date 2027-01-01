// Pravidla: vlny, bodování, závod
import{store,clamp,lerp,sstep,wrapA,damp}from'./core.js?v=2';import*as Wv from'./wave.js?v=2';import{$,toast}from'./ui.js?v=2';
const S=Wv.S;export const f1=(x,n=1)=>x.toFixed(n).replace('.',',');
export const SIZE=[{n:'Malá',H:1.9},{n:'Střední',H:3},{n:'Velká',H:4.4},{n:'Obří',H:7.5}];
export const HEAT=[{n:'Laguna',H:2.3,tod:'den',r:9},{n:'Útes',H:3.3,tod:'vecer',r:11.5},{n:'Obr',H:6.2,tod:'boure',r:13.5}];
const RIV=['Kai Moana','Tomas Reef','Luana Pereira','Noah Briggs','Mei Tanaka','Diego Salas'];
export class Game{constructor(P,ev){this.P=P;this.ev=ev;this.mode='menu';this.best=store.get('best',{});this.size=1;this.run=null}
  wave(H){const P=this.P;this.H0=H;S.H=H*.5;S.xb=Math.round(P.x/1)+0;S.L=2.5;S.vp=7.5*Math.sqrt(H/3);this.t=0;this.pts=0;this.cnt={};this.log=[];this.mode='wait';P.reset(S.xb+H*5.2);this.wt=0;this.dur=38+Math.random()*12;this.sec=Math.random()*9;this.tubeT=0;this.trk={hi:0,up:0,dn:0,cb:0};this.end=0;this.q=0}
  start(kind,o={}){this.kind=kind;if(kind=='zavod'){this.heat=o.heat||0;const h=HEAT[this.heat];this.sc=[];this.n=0;this.max=3;const R=[...RIV].sort(()=>Math.random()-.5).slice(0,3);this.riv=R.map((n,i)=>{const a=Array.from({length:3},()=>clamp(h.r/2+(Math.random()+Math.random()-1)*2.6-i*.55,1,9.8));return{n,a}});this.cfg=h}else{this.cfg={H:SIZE[this.size].H};this.n=0;this.max=0;this.sc=[]}this.next()}
  next(){this.n++;this.wave(this.cfg.H*(this.kind=='zavod'?1+(this.n-1)*.06:.92+Math.random()*.16))}
  get score(){return 10*(1-Math.exp(-this.pts/15))}
  add(n,p,sub){const k=n.split(' ')[0];const c=this.cnt[k]=(this.cnt[k]||0)+1;const v=p*Math.pow(.78,c-1);const a=this.score;this.pts+=v;this.log.push([n,v]);toast(n,'',(sub?sub+'  ':'')+'+'+f1(this.score-a,2));this.ev('trick',v)}
  pop(){if(this.mode!='wait')return;const d=Math.abs(this.wt-3.1),q=clamp(1-d/1.5,0,1);this.q=q;this.mode='ride';this.P.up(q);if(q>.78){this.add('Čistý start',.9)}else toast(this.wt<3.1?'Brzy':'Pozdě','low');this.ev('pop',q)}
  tick(dt){const P=this.P;if(this.mode=='menu'){S.H=damp(S.H,3.1,1,dt);S.vp=7.6;S.L=2.7+.4*Math.sin(S.T*.2);S.xb+=S.vp*dt;return}
    if(this.mode=='pause')return;this.t+=dt;const k=Math.sqrt(this.H0/3),s=P.s;
    if(this.mode=='wait'){this.wt+=dt;S.H=this.H0*lerp(.5,1,sstep(0,3.4,this.wt));S.vp=7.5*k;S.xb+=S.vp*dt;P.x=Math.max(P.x,0);// drží jezdce na strmé, ještě nezlomené části
      const ts=lerp(5.4,3.3,sstep(0,4.4,this.wt));P.x=damp(P.x,S.xb+ts*S.H,3,dt);if(this.wt>4.9)this.pop();return}
    const over=this.t-this.wt>this.dur;if(over)this.end+=dt;S.H=this.H0*lerp(1,.34,sstep(0,6,this.end));this.sec+=dt;
    let vp=7.9*k*(1+.07*Math.sin(this.sec*.55)+.05*Math.sin(this.sec*1.3));if(this.mode=='ride'){vp*=1+clamp((s-6)*.045,0,.5)-clamp((.9-s)*.16,0,.42);const P=this.P;if(P.inT>.5)vp*=1+.11*Math.sin(this.sec*1.9)+.30*sstep(3.6,5.2,P.tube);const warm=this.t-this.wt;if(warm<3)vp*=lerp(.84,1,warm/3)}S.vp=damp(S.vp,vp,2,dt);S.xb+=S.vp*dt;S.L=2.6+.8*Math.sin(this.sec*.37);
    if(this.mode=='ride'){this.detect(dt);if(this.end>5.2)this.finish('Dojel jste vlnu až do konce')}}
  detect(dt){const P=this.P,t=this.trk;if(P.st!='ride'){t.up=t.cb=0;return}const ph=P.ph,sp=P.u||0;t.up=Math.max(0,t.up-dt);if(ph>.42&&P.t>.34)t.up=.95,t.h=Math.max(P.t,t.h||0);if(t.up>0&&ph<-.28){const hv=clamp((t.h-.36)/.16,0,1),v=.8+hv*1.5+clamp(sp/10,0,1.3)*1.1;t.up=0;t.h=0;if(hv>.12&&!(t.cd>0)){t.cd=.8;this.add(hv>.7?'Snap pod hřebenem':'Snap',v)}}t.cd=(t.cd||0)-dt;
    if(Math.abs(wrapA(ph))>2.05&&!t.cb){t.cb=1}if(t.cb&&Math.abs(wrapA(ph))<.9){t.cb=0;t.cd=1;this.add('Cutback',3)}if(Math.abs(ph)>Math.PI)P.ph=wrapA(ph)}
  on(k,x){switch(k){case'tube':{this.tubeT+=x;if(this.tubeT>.5)this.pts+=x*(1.5+Math.min(this.tubeT,4)*.30);break}
    case'tubeEnd':if(x>.6){const v=this.tubeT*(1.5);this.log.push(['Tuba '+f1(x)+' s',v]);toast('Tuba '+f1(x)+' s','gold',x>3?'Neuvěřitelné':x>1.6?'Nádherná jízda':'');const b=this.best;if(x>(b.tuba||0)){b.tuba=x;store.set('best',b)}this.mxT=Math.max(this.mxT||0,x)}this.tubeT=0;break;
    case'floater':this.add('Floater',1+x*2);break;
    case'land':{const a=x.rot*360;if(x.air>.35){const v=1.6+x.air*1.8+x.rot*4.2+(x.grab?1:0);this.add(a?'Skok '+a+'°':'Skok',v,x.grab?'s chycením prkna':f1(x.air)+' s ve vzduchu')}break}
    case'wipe':this.mode='fall';this.ft=0;break;
    case'out':this.finish('Přejel jste přes hřeben');break;case'lost':this.finish('Vlna vám utekla');break}}
  finish(why,fall){if(this.mode=='card')return;const sc=Math.max(0,this.score*(fall?.88:1));this.mode='card';this.sc.push(sc);this.last=sc;this.why=why;const b=this.best;this.rec=sc>(b.vlna||0);if(this.rec){b.vlna=sc;store.set('best',b)}this.ev('card')}
  sum(a){const q=[...a].sort((x,y)=>y-x);return(q[0]||0)+(q[1]||0)}
  table(){return[{n:'Vy',v:this.sum(this.sc),me:1},...this.riv.map(r=>({n:r.n,v:this.sum(r.a.slice(0,this.n))}))].sort((a,b)=>b.v-a.v)}
}
