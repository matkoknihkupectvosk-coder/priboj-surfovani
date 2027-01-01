// Pravidla: volné moře, hodnocení každé jízdy, závod na čas
import{store,clamp,lerp,sstep,wrapA}from'./core.js?v=7';import*as Wv from'./wave.js?v=7';import{$,toast}from'./ui.js?v=7';
const S=Wv.S;export const f1=(x,n=1)=>x.toFixed(n).replace('.',',');
export const SIZE=[{n:'Malé',H:2},{n:'Střední',H:3},{n:'Velké',H:4.4},{n:'Obří',H:6.5}];
export const HEAT=[{n:'Laguna',H:2.3,tod:'den',r:9,T:150},{n:'Útes',H:3.3,tod:'vecer',r:11.5,T:150},{n:'Obr',H:5.4,tod:'boure',r:13.5,T:150}];
const RIV=['Kai Moana','Tomas Reef','Luana Pereira','Noah Briggs','Mei Tanaka','Diego Salas'];
export class Game{constructor(P,ev){this.P=P;this.ev=ev;this.mode='menu';this.best=store.get('best',{});this.size=1;this.sc=[];this.clear()}
  clear(){this.pts=0;this.cnt={};this.log=[];this.w=null;this.off=0;this.rt=0;this.tubeT=0;this.trk={up:0,h:0,cd:0,sx:0,ct:0}}
  start(kind,o={}){this.kind=kind;this.t=0;this.n=0;this.sc=[];this.clear();this.fin=0;if(kind=='zavod'){this.heat=o.heat||0;const h=this.cfg=HEAT[this.heat];this.riv=[...RIV].sort(()=>Math.random()-.5).slice(0,3).map((n,i)=>({n,a:Array.from({length:4},(_,j)=>({t:18+j*33+Math.random()*24,v:clamp(h.r/2+(Math.random()+Math.random()-1)*2.4-i*.5,1,9.8)}))}))}else this.cfg={n:SIZE[this.size].n+' vlny',H:SIZE[this.size].H};
    S.T=40+Math.random()*900;Wv.sea(this.cfg.H);Wv.update(40);this.mode='run';this.place()}
  // postaví surfaře před vlnu, která se právě bude lámat
  place(){const P=this.P;let b=null,bs=1e9;for(const w of Wv.waves){const q=Math.abs(w.z-95)-w.H*6;if(q<bs){bs=q;b=w}}if(b){Wv.push_(b,-5.5*b.H-b.R);Wv.update(P.z||0)}const w=b||Wv.waves[Wv.waves.length>>1],x0=Number.isFinite(P.x)?P.x:0,x=w.xp+Math.round((x0-w.xp)/w.PX)*w.PX;Wv.use(w);P.reset(x+w.H*2.2,w.z-w.H*3.4,-1.0,Math.min(3.6,S.c*.6));this.clear();this.ev('placed')}
  get score(){return 10*(1-Math.exp(-this.pts/15))}
  add(n,p,sub){const k=n.split(' ')[0],c=this.cnt[k]=(this.cnt[k]||0)+1,v=p*Math.pow(.78,c-1),a=this.score;this.pts+=v;this.log.push([n,v]);toast(n,'',(sub?sub+'  ':'')+'+'+f1(this.score-a,2));this.ev('trick',v)}
  tick(dt){if(this.mode!='run')return;const P=this.P;this.t+=dt;
    if(P.onF&&P.st=='ride'&&P.hz<.5){if(this.w==null){this.w=P.F.w.n;this.rt=0}this.rt+=dt;this.off=0;this.pts+=dt*.10*clamp(P.u/9,0,1.4);this.detect(dt)}else if(this.w!=null&&P.st!='air'){this.off+=dt;this.trk.up=0;if(this.off>1.3)this.close()}
    if(this.kind=='zavod'&&this.t>this.cfg.T&&!this.fin&&(this.w==null||this.t>this.cfg.T+25)){this.close();this.fin=1;this.mode='card';this.ev('card')}}
  // konec jízdy na jedné vlně: známka
  close(){if(this.w==null)return;const sc=this.score,lg=this.log.length;if(this.rt>2.5||lg){this.n++;this.sc.push(sc);this.last=sc;const b=this.best,rec=sc>(b.vlna||0);if(rec){b.vlna=sc;store.set('best',b)}toast('Vlna '+f1(sc,2),sc>6?'gold':'',rec&&sc>2?'Váš rekord':sc>7.5?'Nádherná jízda':sc>4?'Pěkná jízda':'')}this.clear()}
  detect(dt){const P=this.P,t=this.trk,ph=P.ph;t.up=Math.max(0,t.up-dt);t.cd=Math.max(0,t.cd-dt);t.ct=Math.max(0,t.ct-dt);if(ph>.30&&P.t>.345){t.up=1.1;t.h=Math.max(P.t,t.h)}if(t.up>0&&ph<-.22){const hv=clamp((t.h-.35)/.12,0,1),v=.8+hv*1.5+clamp(P.u/10,0,1.3)*1.1;t.up=0;t.h=0;if(hv>.12&&!t.cd){t.cd=.8;this.add(hv>.7?'Snap pod hřebenem':'Snap',v)}}
    const s=Math.abs(P.hx)>.35?Math.sign(P.hx):0;if(s){if(t.sx&&s!=t.sx&&t.ct<=0&&P.u>5){t.ct=2;this.add('Cutback',2.6)}t.sx=s}}
  on(k,x){switch(k){case'tube':this.tubeT+=x;if(this.tubeT>.5)this.pts+=x*(1.5+Math.min(this.tubeT,4)*.30);break;
    case'tubeEnd':if(x>.6){this.log.push(['Tuba',x]);toast('Tuba '+f1(x)+' s','gold',x>3?'Neuvěřitelné':x>1.6?'Nádherná jízda':'');const b=this.best;if(x>(b.tuba||0)){b.tuba=x;store.set('best',b)}}this.tubeT=0;break;
    case'land':{const a=x.rot*360;if(x.air>.55){if(this.w==null){toast(a?'Skok '+a+'°':'Skok','low',f1(x.air)+' s ve vzduchu');break}this.off=0;this.add(a?'Skok '+a+'°':'Skok',1.0+x.air*1.6+x.rot*4.2+(x.grab?1:0),x.grab?'s chycením prkna':f1(x.air)+' s ve vzduchu')}break}
    case'wipe':this.pts*=.85;break}}
  sum(a){const q=[...a].sort((x,y)=>y-x);return(q[0]||0)+(q[1]||0)}
  table(){return[{n:'Vy',v:this.sum(this.sc),me:1},...this.riv.map(r=>({n:r.n,v:this.sum(r.a.filter(q=>q.t<=this.t).map(q=>q.v))}))].sort((a,b)=>b.v-a.v)}
}
