/* ---------------- animation timelines ---------------- */
// channels: lh/lhr (left hand), rh/rhr (right hand), gp/gr (gun offsets), ch (charging handle along its axis), sl (pistol slide),
// br/bz (bolt lift & travel), pump, magHidden/magAttach windows, shellAttach window, ev (timed events)
const A3=(x,y,z)=>[x,y,z],va=v=>[v.x,v.y,v.z],ea=e=>[e.x,e.y,e.z];
function sample(keys,t){if(!keys)return null;if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const k1=keys[i];if(t<=k1[0]){const k0=keys[i-1];const u=smooth((t-k0[0])/Math.max(1e-6,k1[0]-k0[0]));const a=k0[1],b=k1[1];if(typeof a==='number')return lerp(a,b,u);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)]}}return keys[keys.length-1][1]}
const add3=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
function boltKeys(T,w,t0){
  const P=w.P,RH=va(w.rh.p),RHR=ea(w.rh.r);const kn=[P.boltRest.x+.034,P.boltRest.y-.013,P.boltRest.z+.05];const up=[P.boltRest.x+.027,P.boltRest.y+.024,P.boltRest.z+.05];
  T.rh=(T.rh||[[0,RH]]).concat([[t0,RH],[t0+.14,kn],[t0+.24,up],[t0+.36,add3(up,0,0,.075)],[t0+.46,up],[t0+.55,kn],[t0+.72,RH]]);
  T.rhr=(T.rhr||[[0,RHR]]).concat([[t0,RHR],[t0+.14,[0,0,-.9]],[t0+.55,[0,0,-.9]],[t0+.72,RHR]]);
  T.br=[[t0+.14,0],[t0+.24,1.1],[t0+.46,1.1],[t0+.55,0]];T.bz=[[t0+.24,0],[t0+.36,.075],[t0+.46,0]];
  T.gr=(T.gr||[[0,[0,0,0]]]).concat([[t0,[0,0,0]],[t0+.2,[.04,.05,.14]],[t0+.6,[.04,.05,.14]],[t0+.78,[0,0,0]]]);
  T.ev.push([t0+.3,()=>SFX.rack()],[t0+.46,()=>{SFX.slam();kick(0,.12)}],[t0+.5,()=>{w.chambered=true}]);
  T.dur=Math.max(T.dur||0,t0+.8);return T;
}
function boltCycle(w){return boltKeys({ev:[],dur:0},w,0)}
function magReload(w,empty){
  const P=w.P,H=va(w.lh.p),HR=ea(w.lh.r),M=va(P.magGrab),MR=[.1,0,0];
  const low=A3(-.02,-.42,.06),under=add3(M,0,-.11,-.01),near=add3(M,0,-.015,-.003);
  const T={grab:M,ev:[]};
  if(!empty||w.charge==='bolt'&&w.chambered){
    T.dur=2.05;
    T.lh=[[0,H],[.3,add3(M,-.01,.05,-.05)],[.4,M],[.66,low],[.95,low],[1.2,under],[1.38,near],[1.47,M],[1.78,H],[2.05,H]];
    T.lhr=[[0,HR],[.36,MR],[1.5,MR],[1.78,HR]];
    T.gr=[[0,[0,0,0]],[.25,[.05,.12,.35]],[.42,[0,.12,.4]],[1.3,[.12,.15,.42]],[1.48,[.18,.14,.36]],[1.62,[.08,.06,.15]],[2.0,[0,0,0]]];
    T.gp=[[0,[0,0,0]],[.25,[-.02,.012,.02]],[1.48,[-.02,.02,.02]],[2.0,[0,0,0]]];
    T.magAttach=[.4,1.47];
    T.ev=[[.4,()=>SFX.click(0,1800)],[.72,()=>SFX.swap()],[1.47,()=>{SFX.clack();refill();kick(0,.25)}]];
    return T;
  }
  const t0=1.46;
  T.lh=[[0,H],[.28,add3(M,-.01,.06,-.07)],[.62,low],[.85,low],[1.15,under],[1.36,near],[t0,M]];
  T.lhr=[[0,HR],[.3,MR],[t0+.02,MR]];
  T.gr=[[0,[0,0,0]],[.25,[.05,.12,.35]],[.32,[.02,.12,.38]],[1.3,[.12,.15,.42]],[t0+.01,[.18,.14,.36]],[t0+.14,[.08,.05,.12]]];
  T.gp=[[0,[0,0,0]],[.25,[-.02,.012,.02]],[t0+.01,[-.02,.02,.02]],[t0+.1,[-.02,.012,.02]]];
  T.magHidden=[.3,.85];T.magAttach=[.85,t0];
  T.ev=[[.3,()=>{SFX.click(0,1800);dropMag()}],[.7,()=>SFX.swap()],[t0,()=>{SFX.clack();refill();kick(0,.25)}]];
  const c=P.chRest?va(P.chRest):null;
  if(w.charge==='ar'){const C=add3(c,0,.018,.053);
    T.lh.push([t0+.2,A3(-.02,.02,.04)],[t0+.32,C],[t0+.46,add3(C,0,0,.065)],[t0+.56,add3(C,0,.003,.075)],[t0+.89,H],[t0+1.19,H]);
    T.lhr.push([t0+.24,[0,0,PI/2]],[t0+.56,[0,0,PI/2]],[t0+.89,HR]);
    T.ch=[[0,0],[t0+.34,0],[t0+.46,.07],[t0+.51,.07],[t0+.54,0]];
    T.gr.push([t0+.32,[.12,-.12,-.32]],[t0+.46,[.15,-.14,-.36]],[t0+.56,[.08,-.1,-.3]],[t0+.94,[0,0,0]]);T.gp.push([t0+.34,[.02,.01,.03]],[t0+.94,[0,0,0]]);
    T.ev.push([t0+.44,()=>SFX.rack()],[t0+.54,()=>{SFX.slam();kick(0,.18)}]);T.dur=t0+1.19;
  }else if(w.charge==='ak'){const C=add3(c,.03,.035,.0);
    T.lh.push([t0+.22,add3(C,-.01,.05,-.02)],[t0+.34,C],[t0+.46,add3(C,0,0,.08)],[t0+.52,add3(C,.005,.01,.085)],[t0+.85,H],[t0+1.1,H]);
    T.lhr.push([t0+.3,[-.2,-.2,-1.3]],[t0+.52,[-.2,-.2,-1.3]],[t0+.85,HR]);
    T.ch=[[0,0],[t0+.35,0],[t0+.46,.08],[t0+.5,.08],[t0+.53,0]];
    T.gr.push([t0+.32,[.1,.12,.45]],[t0+.5,[.13,.12,.42]],[t0+.6,[.06,.06,.2]],[t0+.95,[0,0,0]]);T.gp.push([t0+.4,[-.02,.01,.02]],[t0+.95,[0,0,0]]);
    T.ev.push([t0+.45,()=>SFX.rack()],[t0+.53,()=>{SFX.slam();kick(0,.2)}]);T.dur=t0+1.1;
  }else if(w.charge==='hk'){const C=add3(c,-.012,.0,.0);
    T.lh.push([t0+.22,add3(C,-.02,.03,.02)],[t0+.34,C],[t0+.46,add3(C,0,0,.09)],[t0+.62,add3(C,0,.002,.092)],[t0+.68,add3(C,0,-.012,-.02)],[t0+1.0,H],[t0+1.2,H]);
    T.lhr.push([t0+.3,[0,0,1.1]],[t0+.66,[0,0,1.1]],[t0+1.0,HR]);
    T.ch=[[0,0],[t0+.35,0],[t0+.46,.09],[t0+.64,.09],[t0+.68,0]];
    T.gr.push([t0+.32,[.1,-.08,-.22]],[t0+.62,[.12,-.08,-.24]],[t0+.7,[.02,-.05,-.12]],[t0+1.05,[0,0,0]]);T.gp.push([t0+.66,[-.01,.012,.02]],[t0+.7,[-.01,.0,.035]],[t0+1.05,[0,0,0]]);
    T.ev.push([t0+.45,()=>SFX.rack()],[t0+.67,()=>{SFX.slam();kick(0,.35)}]);T.dur=t0+1.2;
  }else if(w.charge==='bolt'){T.lh.push([t0+.3,H],[t0+1.1,H]);T.lhr.push([t0+.3,HR]);T.gr.push([t0+.3,[0,0,0]]);T.gp.push([t0+.3,[0,0,0]]);boltKeys(T,w,t0+.15);}
  else{T.lh.push([t0+.35,H]);T.lhr.push([t0+.35,HR]);T.gr.push([t0+.45,[0,0,0]]);T.gp.push([t0+.45,[0,0,0]]);T.dur=t0+.5}
  return T;
}
function pumpCycle(w){const H=va(w.lh.p);return{dur:.5,ev:[[.12,()=>SFX.rack()],[.31,()=>{SFX.slam();w.needPump=false}]],
  pump:[[0,0],[.13,.085],[.2,.085],[.32,0]],lh:[[0,H],[.13,add3(H,0,0,.085)],[.2,add3(H,0,0,.085)],[.32,H]],gr:[[0,[0,0,0]],[.13,[.04,.02,.08]],[.32,[.01,0,.02]],[.5,[0,0,0]]]}}
const SHELL_ROLL=[.12,.1,.5];
function shellLoad(w,first){const H=va(w.lh.p),HR=ea(w.lh.r),pt=va(w.P.loadPort);const g0=first?[0,0,0]:SHELL_ROLL;
  return{dur:.55,ev:[[.15,()=>SFX.swap()],[.4,()=>{if(w.res>0&&w.ammo<w.mag){w.ammo++;w.res--;updAmmo()}SFX.click(0,1300);kick(0,.06)}]],shellAttach:[.15,.4],
   lh:[[0,H],[.15,A3(.03,-.32,.05)],[.3,add3(pt,0,-.05,.03)],[.38,pt],[.44,add3(pt,0,.005,-.04)],[.55,H]],lhr:[[0,HR],[.15,[-.3,0,0]],[.38,[-.6,0,0]],[.55,HR]],
   gr:[[0,g0],[.12,SHELL_ROLL],[.55,SHELL_ROLL]],gp:[[0,first?[0,0,0]:[-.02,.02,.02]],[.12,[-.02,.02,.02]]]}}
function shellFinish(w){return{dur:.3,ev:[],gr:[[0,SHELL_ROLL],[.3,[0,0,0]]],gp:[[0,[-.02,.02,.02]],[.3,[0,0,0]]]}}
const GH=A3(-.004,-.05,.012),GR=[-.38,0,.12];
function glockReload(w,empty){
  const d=empty?1.95:1.5;const GM=va(w.P.magGrab);const T={dur:d,grab:GM,ev:[]};
  const low=A3(-.04,-.42,.12),under=add3(GM,0,-.13,.04);
  T.lh=[[0,GH],[.18,A3(-.06,-.16,.1)],[.45,low],[.6,low],[.85,under],[.98,add3(GM,0,-.03,.01)],[1.05,GM]];
  T.lhr=[[0,GR],[.3,[-.2,0,.3]],[.9,[-.38,0,0]],[1.05,[-.38,0,0]]];
  T.gr=[[0,[0,0,0]],[.15,[.18,.22,.3]],[.95,[.24,.25,.35]],[1.07,[.3,.22,.32]],[1.2,[.18,.15,.2]]];
  T.gp=[[0,[0,0,0]],[.15,[-.03,.03,.03]],[1.1,[-.03,.03,.03]]];
  T.magHidden=[.12,.6];T.magAttach=[.6,1.05];
  T.ev=[[.12,()=>{SFX.click(0,1600);dropMag()}],[.5,()=>SFX.swap()],[1.05,()=>{SFX.clack();refill();kick(0,.3)}]];
  if(empty){
    T.lh.push([1.22,A3(-.002,.08,.07)],[1.34,A3(0,.075,.09)],[1.46,A3(0,.075,.125)],[1.5,A3(0,.08,.13)],[1.75,GH],[d,GH]);
    T.lhr.push([1.22,[-1.2,0,PI]],[1.5,[-1.2,0,PI]],[1.75,GR]);
    T.gr.push([1.3,[.1,-.2,-.25]],[1.46,[.14,-.22,-.3]],[1.52,[.05,-.15,-.2]],[1.9,[0,0,0]]);T.gp.push([1.46,[-.01,.01,.03]],[1.9,[0,0,0]]);
    T.sl=[[0,.032],[1.34,.032],[1.46,.04],[1.49,.04],[1.53,0]];
    T.ev.push([1.46,()=>SFX.rack()],[1.52,()=>{SFX.slam();kick(0,.3)}]);
  }else{T.lh.push([1.3,GH],[d,GH]);T.lhr.push([1.3,GR]);T.gr.push([1.5,[0,0,0]]);T.gp.push([1.5,[0,0,0]])}
  return T;
}
function inspectAnim(){const p=W.kind==='pistol';return{dur:p?2.4:2.8,ev:[[.5,()=>SFX.swap()]],
  gr:p?[[0,[0,0,0]],[.45,[.15,.9,.9]],[1.2,[.2,1.0,1.1]],[1.55,[.35,-.3,-.4]],[2.0,[.3,-.35,-.45]],[2.4,[0,0,0]]]
      :[[0,[0,0,0]],[.55,[.12,.55,.9]],[1.4,[.16,.62,1.0]],[1.8,[.3,-.25,-.35]],[2.3,[.28,-.3,-.4]],[2.8,[0,0,0]]],
  gp:p?[[0,[0,0,0]],[.45,[-.07,.05,.06]],[1.55,[-.04,.04,.04]],[2.4,[0,0,0]]]:[[0,[0,0,0]],[.55,[-.08,.06,.05]],[1.8,[-.05,.05,.03]],[2.8,[0,0,0]]]}}
let anim=null,animT=0,animKind='';
function startAnim(def,kind){anim=def;animT=0;animKind=kind;anim._fired=new Set()}

/* ---------------- springs ---------------- */
class Spring{constructor(k,d){this.x=new V3();this.v=new V3();this.k=k;this.d=d}step(tg,dt){let n=Math.ceil(dt/(1/240));const h=dt/n;while(n--){this.v.x+=(tg.x-this.x.x)*this.k*h;this.v.y+=(tg.y-this.x.y)*this.k*h;this.v.z+=(tg.z-this.x.z)*this.k*h;const f=Math.exp(-this.d*h);this.v.multiplyScalar(f);this.x.addScaledVector(this.v,h)}return this.x}}
const swayP=new Spring(90,11),swayR=new Spring(90,11),recP=new Spring(260,17),recR=new Spring(240,16),equipP=new Spring(110,12),equipR=new Spring(110,12),landP=new Spring(140,10),camKick=new Spring(200,16),camLand=new Spring(120,11);
const ZERO=new V3();
