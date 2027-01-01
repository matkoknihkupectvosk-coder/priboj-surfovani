// Tělo řidiče: posun a otočení kostí proti klidové póze, inverzní kinematika, hadrová fyzika při pádu
import * as THREE from 'three';import{V,clamp,lerp}from'./core.js?v=5';
const Q=()=>new THREE.Quaternion,m1=new THREE.Matrix4,m2=new THREE.Matrix4,a=V(),b=V(),c=V();
const frame=(d,u,m)=>{a.copy(d).normalize();b.copy(u).addScaledVector(a,-u.dot(a));if(b.lengthSq()<1e-6)b.set(a.y,-a.x,.01).addScaledVector(a,-a.dot(b));b.normalize();c.crossVectors(a,b);return m.makeBasis(a,b,c)};
export const align=(d0,u0,d1,u1,q=Q())=>{frame(d0,u0,m1);frame(d1,u1,m2);m1.transpose();return q.setFromRotationMatrix(m2.multiply(m1))};
export const J={};
export class Body{constructor(bones,par,rest){bones.forEach((n,i)=>J[n]=i);this.par=par;this.n=par.length;this.r=[];for(let i=0;i<this.n;i++)this.r.push(V(rest[i*16+3],rest[i*16+7],rest[i*16+11]));this.x=this.r.map(p=>p.clone());this.q=this.r.map(()=>Q());this.data=new Float32Array(this.n*12)}
  L(i,j){return this.r[i].distanceTo(this.r[j])}
  follow(i,p=this.par[i],dq){// kost drží na rodiči
    this.q[i].copy(this.q[p]);this.x[i].copy(this.r[i]).sub(this.r[p]).applyQuaternion(this.q[p]).add(this.x[p]);if(dq)this.q[i].premultiply(dq);return this}
  limb(U,Lw,E,t,pole,el){// dvoukloubová končetina: rameno/kyčel U, loket/koleno Lw, konec E, cíl t, směr ohybu
    const s=this.x[U],l1=this.L(U,Lw),l2=this.L(Lw,E),d=V().copy(t).sub(s);let D=clamp(d.length(),.05,(l1+l2)*.998);d.normalize();const ca=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),h=Math.sqrt(1-ca*ca)*l1,p=V().copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    this.x[Lw].copy(s).addScaledVector(d,ca*l1).addScaledVector(p,h);this.x[E].copy(s).addScaledVector(d,D);this.orient(U,Lw,p,el);this.orient(Lw,E,p,el)}
  orient(i,j,p,el){const d0=V().subVectors(this.r[j],this.r[i]),d1=V().subVectors(this.x[j],this.x[i]);align(d0,el,d1,p,this.q[i])}
  write(D=this.data){for(let i=0;i<this.n;i++){const e=m1.makeRotationFromQuaternion(this.q[i]).elements,r=this.r[i],x=this.x[i],o=i*12;for(let k=0;k<3;k++){D[o+k*4]=e[k];D[o+k*4+1]=e[4+k];D[o+k*4+2]=e[8+k];D[o+k*4+3]=x.getComponent(k)-(e[k]*r.x+e[4+k]*r.y+e[8+k]*r.z)}}return D}
  // --- postoj na prkně: nos +z, levá noha vpředu, hruď k vlně (-x) ---
  // s: cr dřep 0..1, le náklon, tw natočení trupu, ar paže 0..1, gr chycení prkna, ha ruka ve stěně, t čas, sh posun těžiště
  surf(s){const E=(x,y,z)=>Q().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),cr=s.cr??.45,le=s.le||0,tw=s.tw||0,ar=s.ar??.5,gr=s.gr||0,ha=s.ha||0,t=s.t||0,n=Math.sin(t*2.3)*.015,n2=Math.sin(t*3.7+1)*.03;const B=.065;
    const hy=.90-.40*cr-gr*.10,py=V(.015+cr*.10-le*.05,B+hy+n,-.06+(s.sh||0)*.18-gr*.02);this.x[J.Pelvis].copy(py);const yw=-Math.PI/2+.34+tw*.35;
    const turn=(p,y,r)=>E(0,y,0).multiply(E(p,0,r));this.q[J.Pelvis].copy(turn(.10+cr*.42+gr*.25,yw,-le*.10+.04));
    const f=.10+cr*.22+gr*.28,y=.13+tw*.34;this.follow(J.Spine,J.Pelvis,E(0,y*.5,0));this.bend(J.Spine,f*.5);this.follow(J.Spine1,J.Spine,E(0,y,0));this.bend(J.Spine1,f*.35);this.follow(J.Spine2,J.Spine1,E(0,y,0));this.bend(J.Spine2,f*.15);
    this.follow(J.Neck,J.Spine2,E(0,.35+tw*.2,0));this.bend(J.Neck,-.30-cr*.25-gr*.3);this.follow(J.Head,J.Neck,E(0,.42+tw*.15,0));this.bend(J.Head,-.22-cr*.28-gr*.3);
    const fw=V(-1,0,.25),bk=V(.3,-1,-.2);const c=this.x[J.Spine2];
    for(const[S,k]of[['L',1],['R',-1]]){this.follow(J[S+' Clavicle'],J.Spine2);this.follow(J[S+' UpperArm'],J[S+' Clavicle']);const sh=this.x[J[S+' UpperArm']];
      const g=k>0?V(-.10-.12*ar+tw*.05,sh.y-.34+.26*ar+n2,sh.z+.40+.04*ar):V(.05+.16*ar-tw*.25,sh.y-.36+.32*ar-n2,sh.z-.42-.02*ar);
      if(k<0&&gr>0)g.lerp(V(-.20,B+.05,-.02),gr);if(k>0&&gr>0)g.lerp(V(-.15,sh.y+.28,sh.z+.42),gr);if(k<0&&ha>0)g.lerp(V(-.72,sh.y-.05+n2,sh.z-.05),ha);if(k>0&&ha>0)g.lerp(V(-.02,sh.y-.25,sh.z+.52),ha*.7);
      this.limb(J[S+' UpperArm'],J[S+' Forearm'],J[S+' Hand'],g,V(.35,-1,k*-.25),bk);const H=J[S+' Hand'];this.q[H].copy(this.q[J[S+' Forearm']]);this.follow(J[S+' Finger1'],H);this.follow(J[S+' Finger0'],H);
      this.follow(J[S+' Thigh'],J.Pelvis);const ft=k>0?V(.03,B+.098,.36):V(.05,B+.098,-.44);this.limb(J[S+' Thigh'],J[S+' Calf'],J[S+' Foot'],ft,V(-1,.1,k>0?.55:.10),V(0,0,1));this.toe(S,k>0?-Math.PI/2+.55:-Math.PI/2+.05)}return this}
  bend(i,a){const x=V(1,0,0).applyQuaternion(this.q[i]);this.q[i].premultiply(Q().setFromAxisAngle(x,a))}
  toe(S,y,p=0){const F=J[S+' Foot'],T=J[S+' Toe0'];this.q[F].setFromEuler(new THREE.Euler(p,y,0,'YXZ'));this.x[T].copy(this.r[T]).sub(this.r[F]).applyQuaternion(this.q[F]).add(this.x[F]);this.q[T].copy(this.q[F])}
  // vleže na prkně, pádluje; k = přechod do stoje 0..1
  prone(t,pw=1){const E=(x,y,z)=>Q().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),B=.065;this.x[J.Pelvis].set(0,B+.12,-.38);this.q[J.Pelvis].copy(E(1.50,0,0));this.follow(J.Spine,J.Pelvis);this.bend(J.Spine,-.12);this.follow(J.Spine1,J.Spine);this.bend(J.Spine1,-.14);this.follow(J.Spine2,J.Spine1);this.bend(J.Spine2,-.16);this.follow(J.Neck,J.Spine2);this.bend(J.Neck,-.45);this.follow(J.Head,J.Neck);this.bend(J.Head,-.5);
    for(const[S,k]of[['L',1],['R',-1]]){this.follow(J[S+' Clavicle'],J.Spine2);this.follow(J[S+' UpperArm'],J[S+' Clavicle']);const s=this.x[J[S+' UpperArm']],a=t*4.2+(k>0?0:Math.PI),g=V(k*(.30+.06*Math.cos(a)),s.y-.10+.30*Math.sin(a)*pw,s.z+.10+.46*Math.cos(a)*pw);this.limb(J[S+' UpperArm'],J[S+' Forearm'],J[S+' Hand'],g,V(k,.6,-.2),V(0,-.5,-1));const H=J[S+' Hand'];this.q[H].copy(this.q[J[S+' Forearm']]);this.follow(J[S+' Finger1'],H);this.follow(J[S+' Finger0'],H);
      this.follow(J[S+' Thigh'],J.Pelvis);this.limb(J[S+' Thigh'],J[S+' Calf'],J[S+' Foot'],V(k*.10,B+.13+.02*Math.sin(t*3+k),-1.17),V(0,-1,0),V(0,0,1));this.toe(S,0,1.9)}return this}
  // sedí na prkně a čeká na vlnu
  sit(t,o=0){const E=(x,y,z)=>Q().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),n=Math.sin(t*1.1+o)*.03;this.x[J.Pelvis].set(0,.17,-.25);this.q[J.Pelvis].copy(E(.05+n,0,0));this.follow(J.Spine,J.Pelvis,E(.10,0,0));this.follow(J.Spine1,J.Spine,E(.08,0,0));this.follow(J.Spine2,J.Spine1,E(.04,0,0));const lk=Math.sin(t*.35+o*2)*.7;this.follow(J.Neck,J.Spine2,E(-.08,lk*.4,0));this.follow(J.Head,J.Neck,E(-.08,lk*.6,0));
    for(const[S,k]of[['L',1],['R',-1]]){this.follow(J[S+' Clavicle'],J.Spine2);this.follow(J[S+' UpperArm'],J[S+' Clavicle']);this.limb(J[S+' UpperArm'],J[S+' Forearm'],J[S+' Hand'],V(k*.24,.24,.10+n),V(k,-.2,-.6),V(0,-.5,-1));const H=J[S+' Hand'];this.q[H].copy(this.q[J[S+' Forearm']]);this.follow(J[S+' Finger1'],H);this.follow(J[S+' Finger0'],H);this.follow(J[S+' Thigh'],J.Pelvis);this.limb(J[S+' Thigh'],J[S+' Calf'],J[S+' Foot'],V(k*.34,-.30,.16+n),V(k*.25,.5,1),V(0,0,1));this.toe(S,k*.2,.5)}return this}
  mix(A,B,k){for(let i=0;i<this.n;i++){this.x[i].lerpVectors(A.x[i],B.x[i],k);this.q[i].slerpQuaternions(A.q[i],B.q[i],k)}return this}
  // ---- hadrová fyzika (Verlet) ----
  fall(M,vel,spin){const P=this.P=[],idx=['Pelvis','Spine2','Head','L UpperArm','L Forearm','L Hand','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot'];const cen=V().copy(this.x[0]).applyMatrix4(M);
    for(const n of idx){const p=V().copy(this.x[J[n]]).applyMatrix4(M),r=V().subVectors(p,cen),v=V().copy(vel).add(V().crossVectors(spin,r)).add(V((Math.random()-.5),(Math.random()-.5),(Math.random()-.5)));P.push({j:J[n],p,o:p.clone().addScaledVector(v,-1/90),r:n=='Head'?.13:n=='Pelvis'||n=='Spine2'?.14:.07})}
    const C=this.C=[],ad=(i,j,k=1,mn=0)=>C.push([i,j,this.L(P[i].j,P[j].j),k,mn]);for(const[i,j]of[[0,1],[1,2],[1,3],[1,6],[3,6],[3,4],[4,5],[6,7],[7,8],[0,9],[0,12],[9,12],[9,10],[10,11],[12,13],[13,14],[1,9],[1,12],[0,3],[0,6],[2,3],[2,6]])ad(i,j);
    for(const[i,j,f]of[[0,2,.8],[9,11,.55],[12,14,.55],[3,5,.35],[6,8,.35],[10,13,.4],[1,10,.6],[1,13,.6],[11,14,.25]])C.push([i,j,this.L(P[i].j,P[j].j)*f,1,1]);this.acc=0;this.rest=0}
  stepFall(dt,ground,push,hit){this.acc=Math.min(this.acc+dt,.1);const h=1/90;let mv=0;while(this.acc>=h){this.acc-=h;for(const q of this.P){const vx=(q.p.x-q.o.x)*.996,vy=(q.p.y-q.o.y)*.996,vz=(q.p.z-q.o.z)*.996;q.o.copy(q.p);q.p.x+=vx;q.p.y+=vy-11*h*h;q.p.z+=vz}
      for(let k=0;k<7;k++)for(const[i,j,L,s,mn]of this.C){const A=this.P[i].p,B=this.P[j].p,d=A.distanceTo(B)||1e-4;if(mn&&d>L)continue;const f=(d-L)/d*.5*s;const x=(B.x-A.x)*f,y=(B.y-A.y)*f,z=(B.z-A.z)*f;A.x+=x;A.y+=y;A.z+=z;B.x-=x;B.y-=y;B.z-=z}
      for(const q of this.P){const n=push(q.p,q.r,q.p.y);if(n){const vx=q.p.x-q.o.x,vz=q.p.z-q.o.z,vn=vx*n[0]+vz*n[1];if(vn<0){if(vn<-.03)hit(-vn*90,q.p);q.o.x+=n[0]*vn*1.3;q.o.z+=n[1]*vn*1.3}}const g=ground(q.p.x,q.p.z,q.p.y);if(g>q.p.y-q.r&&g<q.p.y+1.6){const vy=q.p.y-q.o.y;q.p.y=g+q.r;if(vy<-.02)hit(-vy*90,q.p);q.o.y=q.p.y+vy*.22;q.o.x=lerp(q.o.x,q.p.x,.16);q.o.z=lerp(q.o.z,q.p.z,.16)}mv=Math.max(mv,q.p.distanceTo(q.o)/h)}}
    this.rest=mv<.7?this.rest+dt:0;return this.apply()}
  apply(){const p=this.P.map(q=>q.p),up=V().subVectors(p[1],p[0]),rt=V().subVectors(p[9],p[12]),rs=V().subVectors(p[3],p[6]),U0=V(0,1,0),X0=V(1,0,0);this.x[J.Pelvis].copy(p[0]);align(U0,X0,up,rt,this.q[J.Pelvis]);const q2=align(U0,X0,up,rs);
    for(const[n,k]of[['Spine',.25],['Spine1',.6],['Spine2',1]]){const i=J[n];this.follow(i);this.q[i].copy(this.q[J.Pelvis]).slerp(q2,k)}
    this.x[J.Spine2].copy(p[1]);this.follow(J.Neck,J.Spine2);const hd=V().subVectors(p[2],p[1]);align(U0,X0,hd,rs,this.q[J.Neck]);this.x[J.Head].copy(p[2]);this.q[J.Head].copy(this.q[J.Neck]);
    const f=V(0,0,1).applyQuaternion(q2),fw=V(0,0,1),bk=V(0,-.5,-1),B=V(0,-.5,-1).applyQuaternion(q2);[['L',3,9],['R',6,12]].forEach(([S,A,T])=>{this.follow(J[S+' Clavicle'],J.Spine2);const a1=J[S+' UpperArm'],a2=J[S+' Forearm'],a3=J[S+' Hand'];this.x[a1].copy(p[A]);this.x[a2].copy(p[A+1]);this.x[a3].copy(p[A+2]);this.orient(a1,a2,B,bk);this.orient(a2,a3,B,bk);this.follow(a3,a2);this.follow(J[S+' Finger0'],a3);this.follow(J[S+' Finger1'],a3);const l1=J[S+' Thigh'],l2=J[S+' Calf'],l3=J[S+' Foot'];this.x[l1].copy(p[T]);this.x[l2].copy(p[T+1]);this.x[l3].copy(p[T+2]);this.orient(l1,l2,f,fw);this.orient(l2,l3,f,fw);this.follow(l3,l2);this.follow(J[S+' Toe0'],l3)});return this}
}
