/* ---------------- combat knife (3rd slot) + fast draw animations ---------------- */
const KNIFE_MAT={blade:S({color:0x2b2d30,metalness:.85,roughness:.34}),edge:S({color:0xc4c8ce,metalness:1,roughness:.16}),guard:S({color:0x1c1d1f,metalness:.7,roughness:.4}),handle:S({color:0x1a1b1d,roughness:.92}),ring:S({color:0x2e3033,roughness:.7}),pommel:S({color:0x3a3d41,metalness:.8,roughness:.35})};
function knifeShape(){const s=new THREE.Shape();// x: spine(-) .. edge(+), y: guard(0) .. tip
  s.moveTo(-.0105,0);s.lineTo(-.0105,.108);s.quadraticCurveTo(-.009,.13,-.0045,.148);s.lineTo(.0015,.172);s.quadraticCurveTo(.0125,.152,.0135,.122);s.lineTo(.0132,.03);s.quadraticCurveTo(.012,.012,.0105,.006);s.lineTo(.0105,0);s.closePath();return s}
function fangShape(){const s=new THREE.Shape();// curved karambit-style claw
  s.moveTo(-.011,0);s.quadraticCurveTo(-.02,.07,-.002,.15);s.quadraticCurveTo(.012,.18,.03,.17);s.quadraticCurveTo(.016,.16,.01,.13);s.quadraticCurveTo(-.002,.08,.011,.008);s.lineTo(.011,0);s.closePath();return s}
function tantoShape(){const s=new THREE.Shape();s.moveTo(-.011,0);s.lineTo(-.011,.15);s.lineTo(-.004,.175);s.lineTo(.013,.14);s.lineTo(.013,.008);s.lineTo(.011,0);s.closePath();return s}
function edgeShape(){const s=new THREE.Shape();s.moveTo(.0085,.014);s.lineTo(.0132,.03);s.lineTo(.0135,.122);s.quadraticCurveTo(.0125,.152,.0015,.172);s.lineTo(.0005,.164);s.quadraticCurveTo(.0085,.148,.009,.12);s.lineTo(.0085,.014);return s}
const KNIFE_GEO={};
function knifeGeo(st){if(KNIFE_GEO[st])return KNIFE_GEO[st];
  const blade=new THREE.ExtrudeGeometry(st==='fang'?fangShape():st==='tanto'?tantoShape():knifeShape(),{depth:.0018,bevelEnabled:true,bevelThickness:.0009,bevelSize:.0007,bevelSegments:2,curveSegments:10});blade.translate(0,0,-.0009);
  const edge=new THREE.ShapeGeometry(edgeShape(),10);
  const ring=new THREE.TorusGeometry(.0128,.0016,6,18).rotateX(PI/2);
  for(const g of[blade,edge,ring])g.userData.cached=true;return KNIFE_GEO[st]={blade,edge,ring}}
function buildKnife(){const R=new THREE.Group(),P={root:R,kind:'knife'};const kc=loadout.guns.knife||{kstyle:'combat',skin:'black'},st=kc.kstyle||'combat';const G=knifeGeo(st),M=KNIFE_MAT;
  const sk=kc.skin||'black';
  const k=new THREE.Group();P.knife=k;// knife in the right hand's grip frame (handle along hand +y, blade up out of the fist)
  const blade=new THREE.Mesh(G.blade,M.blade);blade.position.y=.003;blade.scale.set(1.5,1.12,1);k.add(blade);
  if(st==='combat')for(const sd of[-1,1]){const e=new THREE.Mesh(G.edge,M.edge);e.position.set(0,.003,sd*.00185);if(sd<0)e.rotation.y=PI;e.scale.set(1.5,1.12,1);k.add(e)}
  B(.034,.0055,.011,M.guard,.001,.0,0,k,0,0,0,.0015);
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.0118,.0128,.104,14),M.handle);h.position.y=-.055;k.add(h);
  for(let i=0;i<5;i++){const r=new THREE.Mesh(G.ring,M.ring);r.position.y=-.016-i*.019;k.add(r)}
  if(st==='fang'){const rg=new THREE.Mesh(new THREE.TorusGeometry(.018,.0045,8,20),M.pommel);rg.position.y=-.125;k.add(rg)}else{const pm=new THREE.Mesh(new THREE.CylinderGeometry(.012,.0095,.014,14),M.pommel);pm.position.y=-.113;k.add(pm)}
  knifeKit(P,k,sk);
  const tip=new THREE.Object3D();tip.position.set(.002,.196,0);k.add(tip);P.muzzle=tip;
  applySkinFx(k,sk);R.add(k);
  // knife sits in the fist: rotate so the edge faces forward when the hand is turned
  k.position.set(.004,.046,-.012);k.rotation.set(0,.55,0);
  const w={id:'knife',name:'มีด'+OPT_NAMES.kstyle[st],short:'มีด',cls:'มีด',kind:'knife',P,cfg:{skin:sk},mats:{},auto:true,rate:.42,mag:1,magExt:1,ammo:1,res:0,reserve:0,dmg:0,speed:0,spread:0,adsSpread:0,pellets:1,
    hip:new V3(.135,-.145,-.27),hipR:E(.2,.35,.32),ads:new V3(.135,-.145,-.27),adsR:E(.2,.35,.32),sprint:new V3(.1,-.2,-.22),sprintR:E(-.4,.6,.5),adsFov:70,adsSpeed:1,swayK:170,swayD:14,mass:.35,
    recoil:{z:0,y:0,rx:0,ry:0,rz:0,cam:0,climb:0},scope:false,suppressed:false,attName:'',chambered:true,needPump:false,
    rh:{p:new V3(0,0,0),r:E(-1.15,.1,0),e:new V3(.07,-.17,.2),s:new V3(.21,-.33,.5)},
    lh:{p:new V3(-.2,-.3,.1),r:E(0,0,0),sc:1,e:new V3(-.2,-.35,.2),s:new V3(-.25,-.4,.5)}};
  return w}

/* attacks */
let knifeQueued=null;
function knifeSlashAnim(heavy){
  if(heavy)return{dur:.62,ev:[[.2,()=>knifeHit(true)],[.08,()=>SFX.swish(true)]],
    gp:[[0,[0,0,0]],[.12,[.02,.01,.075]],[.22,[-.085,.05,-.2]],[.36,[-.07,.04,-.18]],[.62,[0,0,0]]],
    gr:[[0,[0,0,0]],[.12,[.32,-.1,.15]],[.22,[-.28,.32,-.05]],[.36,[-.22,.28,0]],[.62,[0,0,0]]]};
  const s=Math.random()<.5?1:-1;// alternate sweep direction feel
  return{dur:.42,ev:[[.12,()=>knifeHit(false)],[.04,()=>SFX.swish(false)]],
    gp:[[0,[0,0,0]],[.06,[.05*s,.035,.02]],[.17,[-.14*s,-.03,-.1]],[.28,[-.06*s,-.01,-.03]],[.42,[0,0,0]]],
    gr:[[0,[0,0,0]],[.06,[.18,-.55*s,-.75*s]],[.17,[-.25,.95*s,1.05*s]],[.28,[-.1,.35*s,.35*s]],[.42,[0,0,0]]]}}
function knifeAttack(heavy){if(!canAct()||W.kind!=='knife')return;if(anim&&animKind!=='inspect')return;if(sprintT>.35)noSprint=.35;
  fireCd=heavy?.62:.42;startAnim(knifeSlashAnim(heavy),'knife')}
function knifeHit(heavy){if(state!=='play'||!P.alive)return;const eye=camera.position,fwd=camera.getWorldDirection(new V3());let best=null,bd=1e9;
  for(const b of bots){if(!b.alive)continue;const c=new V3(b.pos.x,1.15*(b.sc||1),b.pos.z);const to=c.clone().sub(eye);const d=to.length();if(d>(heavy?2.3:2.1))continue;to.normalize();if(to.dot(fwd)<(d<1.1?.35:.72))continue;if(!los(eye,c))continue;if(d<bd){bd=d;best=b}}
  if(best){const bf=new V3(-Math.sin(best.yaw),0,-Math.cos(best.yaw)),tp=new V3(P.pos.x-best.pos.x,0,P.pos.z-best.pos.z).normalize();const back=bf.dot(tp)<-.2;
    const dmg=back?260:heavy?130:55;const kill=best.damage(dmg,false);const hp=new V3(best.pos.x,1.15*(best.sc||1),best.pos.z);burst(hp,8,fwd.clone().negate(),false);hitMarker(kill);SFX.stabHit(heavy);shake=Math.min(1,shake+.25);camKick.v.x-=.6;
    if(kill){feed(back?'แทงหลัง! บอทออกจากเกม':'มีด! บอทออกจากเกม');killBadge(false);score+=back?200:150;addXP(back?100:50,back?'แทงหลัง':'มีด');SFX.kill(false,streak);onBotKill(best,false,false)}else score+=10;updHud();return}
  const t=rayWorld(eye,fwd,1.7);if(isFinite(t)){const p=eye.clone().addScaledVector(fwd,t);burst(p,6,rayN.clone(),true);dustPuff(p);decal(p,rayN.clone());SFX.knifeWall()}}

/* fast, flashy draw animations played right after a weapon swap */
function drawAnim(w){const k=w.kind;
  if(k==='knife')return{dur:.44,ev:[[.05,()=>SFX.swish(false)],[.34,()=>SFX.click(0,3200)]],
    gp:[[0,[.04,-.16,.06]],[.3,[0,.008,0]],[.44,[0,0,0]]],gr:[[0,[.7,.2,-6.6]],[.3,[-.06,0,.12]],[.44,[0,0,0]]]};
  if(k==='pistol')return{dur:.46,ev:[[.06,()=>SFX.swish(false)],[.36,()=>SFX.slam()]],
    gp:[[0,[.02,-.16,.05]],[.32,[0,.006,0]],[.46,[0,0,0]]],gr:[[0,[.35,-6.28,.6]],[.32,[-.04,.06,-.05]],[.46,[0,0,0]]]};
  return{dur:.42,ev:[[.05,()=>SFX.swish(true)],[.3,()=>SFX.rack()]],
    gp:[[0,[.06,-.18,.08]],[.28,[0,.008,-.004]],[.42,[0,0,0]]],gr:[[0,[-.55,.5,-1.5]],[.28,[.06,-.05,.14]],[.42,[0,0,0]]]}}
function knifeInspect(){return{dur:1.5,ev:[[.1,()=>SFX.swish(false)],[.7,()=>SFX.swish(false)]],
  gp:[[0,[0,0,0]],[.35,[-.06,.05,-.02]],[1.1,[-.05,.05,-.02]],[1.5,[0,0,0]]],gr:[[0,[0,0,0]],[.35,[.2,.6,.4]],[.75,[.2,.6,.4+6.28]],[1.1,[.25,-.2,6.28]],[1.5,[0,0,6.28]]]}}

/* skin-specific knife shapes */
function knifeKit(P,k,sk){const SK=SKINS[sk];if(!SK||!SK.fx)return;const mat=S({color:SK.k===2?SK.a:SK.b,metalness:.7,roughness:.35}),glow=kitGlow(SK.g),glow2=kitGlow(SK.g2||SK.g);
  if(SK.k===0){B(.0012,.15,.0012,glow,-.016,.085,.0026,k,0,0,0,0);B(.0012,.15,.0012,glow2,-.016,.085,-.0026,k,0,0,0,0);for(const s of[-1,1]){const f=B(.004,.02,.006,mat,s*.024,.004,0,k,0,0,s*.6,.001)}}
  else if(SK.k===2){for(let i=0;i<4;i++){const sh=kitShard(.03+i*.006,.006,mat,k,(i%2?1:-1)*.02,.008,0,0,0,(i%2?-1:1)*(.6+i*.15))}kitShard(.03,.012,mat,k,0,-.13,0,0,0,0)}
  else if(SK.k===1){for(let i=0;i<6;i++)kitCone(.004,.016,4,mat,k,-.018,.03+i*.022,0,0,0,PI/2+.5);kitCone(.006,.03,5,mat,k,0,-.135,0,PI,0,0)}
  else if(SK.k===3){for(const s of[-1,1])PF([[0,0],[s*.04,.03],[s*.05,-.004],[s*.02,-.01]].map(p=>[-p[0],p[1]]),.004,mat,k,0).rotation.y=PI/2;const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.009,0),glow);gem.position.y=-.128;k.add(gem)}
  else if(SK.k===4){const rg=[];for(let i=0;i<2;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.03+i*.008,.0016,6,26),i?glow2:glow);r.position.y=.09;k.add(r);rg.push(r)}P.tick=(dt,t)=>{rg.forEach((r,i)=>{r.rotation.x=t*(1.5+i*.7);r.rotation.z=t*(.9-i*.4);r.position.y=.09+Math.sin(t*2+i)*.01})}}}
