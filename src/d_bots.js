/* ---------------- bots: airsoft players with rounded, human proportions ---------------- */
const capG=(r,l,s=8)=>new THREE.CapsuleGeometry(r,l,4,s);
const BG={
  pelvis:capG(.13,.12,10).rotateZ(PI/2),thigh:capG(.092,.28),shin:capG(.074,.28),knee:new THREE.SphereGeometry(.07,10,8,0,PI*2,0,PI/2),
  boot:(()=>{const g=RBG(.12,.11,.27,.03).clone();g.userData.cached=true;return g})(),
  torso:(()=>{const g=new THREE.LatheGeometry([[0,-.24],[.15,-.24],[.17,-.1],[.19,.08],[.2,.18],[.17,.25],[0,.27]].map(p=>new THREE.Vector2(p[0],p[1])),14);g.scale(1,1,.68);return g})(),
  plate:(()=>{const g=RBG(.36,.32,.27,.035).clone();g.userData.cached=true;return g})(),magp:(()=>{const g=RBG(.075,.12,.05,.012).clone();g.userData.cached=true;return g})(),
  pack:(()=>{const g=RBG(.27,.3,.12,.03).clone();g.userData.cached=true;return g})(),
  neck:new THREE.CylinderGeometry(.055,.06,.1,10),head:new THREE.SphereGeometry(.105,16,12),helmet:new THREE.SphereGeometry(.128,16,10,0,PI*2,0,PI*.52),
  rail:new THREE.BoxGeometry(.012,.03,.12),nvg:new THREE.BoxGeometry(.05,.035,.03),goggle:(()=>{const g=RBG(.19,.06,.06,.02).clone();g.userData.cached=true;return g})(),lens:new THREE.BoxGeometry(.165,.042,.01),
  mask:new THREE.SphereGeometry(.1,14,8,0,PI*2,PI*.5,PI*.32),ear:new THREE.CylinderGeometry(.04,.04,.035,12).rotateZ(PI/2),
  upper:capG(.068,.19),fore:capG(.06,.19),band:new THREE.CylinderGeometry(.066,.066,.05,10),hand:(()=>{const g=RBG(.075,.09,.1,.025).clone();g.userData.cached=true;return g})(),pad:new THREE.SphereGeometry(.068,10,6,0,PI*2,0,PI/2),
  gRecv:new THREE.BoxGeometry(.05,.085,.62),gMag:new THREE.BoxGeometry(.035,.14,.06),gBar:new THREE.CylinderGeometry(.012,.012,.2,6),
};
BG.gBar.rotateX(PI/2);
const TEAMS=[{shirt:0xc8b48a,pants:0xb4a07a,gear:0x6b6047},{shirt:0x9aa878,pants:0x8c9a70,gear:0x3c4430},{shirt:0xa0a4a8,pants:0x8c9094,gear:0x33363a},{shirt:0x6a6e72,pants:0x5a5e62,gear:0x24262a}];
const SKINT=[0xc49a78,0xa8784f,0x8a5a3a,0xd6ad8c];
class Bot{
  constructor(x,z,o){o=o||{};
    const t=o.boss?{shirt:0x34373c,pants:0x2c2f33,gear:0x7a2a1c}:TEAMS[(Math.random()*TEAMS.length)|0];this.mats=[];
    const mk=(c,o={})=>{const m=S(Object.assign({color:c,roughness:.85,envMapIntensity:.45},o));this.mats.push(m);return m};
    const shirt=mk(t.shirt,{map:camoTex,roughness:.92}),pants=mk(t.pants,{map:camoTex,roughness:.95}),gear=mk(t.gear,{roughness:.8}),blk=mk(0x1b1c1e,{roughness:.55}),skin=mk(SKINT[(Math.random()*4)|0],{roughness:.6}),band=mk(0xe0401a,{emissive:0x501000}),lens=mk(0xffa02a,{emissive:0x8a3a00,roughness:.15,metalness:.6});
    this.shirtM=shirt;this.gearM=gear;
    const M=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
    const G=(x,y,z,p)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
    this.g=new THREE.Group();
    this.hips=G(0,.92,0,this.g);M(BG.pelvis,pants,0,0,0,this.hips);M(BG.magp,gear,.15,.02,-.02,this.hips).rotation.y=PI/2;
    this.leg=[];for(const s of[-1,1]){const th=G(s*.1,-.04,0,this.hips);M(BG.thigh,pants,0,-.2,0,th);const kn=G(0,-.42,0,th);M(BG.knee,gear,0,0,-.035,kn).rotation.x=-PI/2;M(BG.shin,pants,0,-.19,0,kn);const bt=G(0,-.4,0,kn);M(BG.boot,blk,0,-.05,-.045,bt);this.leg.push({th,kn,bt})}
    this.torso=G(0,.08,0,this.hips);M(BG.torso,shirt,0,.24,0,this.torso);M(BG.plate,gear,0,.29,0,this.torso);for(let i=0;i<3;i++)M(BG.magp,gear,(i-1)*.08,.2,-.15,this.torso);M(BG.pack,gear,0,.29,.19,this.torso);
    M(BG.neck,skin,0,.5,0,this.torso);
    this.head=G(0,.6,0,this.torso);const hd=M(BG.head,skin,0,0,0,this.head);hd.scale.set(.92,1.08,1);M(BG.helmet,gear,0,.02,.005,this.head);for(const s of[-1,1])M(BG.rail,gear,s*.122,.03,0,this.head);M(BG.nvg,blk,0,.09,-.11,this.head);
    for(const s of[-1,1])M(BG.ear,gear,s*.1,-.005,.005,this.head);M(BG.goggle,blk,0,.03,-.088,this.head);M(BG.lens,lens,0,.03,-.119,this.head);const mk2=M(BG.mask,blk,0,.005,-.012,this.head);mk2.scale.set(1,1.05,1.1);
    this.arm=[];for(const s of[-1,1]){const sh=G(s*.23,.44,0,this.torso);M(BG.pad,gear,0,0,0,sh);M(BG.upper,shirt,0,-.14,0,sh);M(BG.band,band,0,-.06,0,sh);const el=G(0,-.3,0,sh);M(BG.fore,shirt,0,-.13,0,el);M(BG.hand,blk,0,-.29,0,el);this.arm.push({sh,el})}
    this.gun=G(.07,.33,-.3,this.torso);
    if(typeof REALDATA!=='undefined'&&REALDATA.ak&&settings.qual!=='low'){const gg=G(0,-.035,-.15,this.gun);realPart('ak','body',gg,new V3());realPart('ak','mag',gg,new V3());realPart('ak','ch',gg,new V3());const tip=M(BG.gBar,MAT.orange,0,.0416,-.6,gg);tip.scale.set(1,1,.1)}
    else{M(BG.gRecv,blk,0,0,0,this.gun);M(BG.gMag,gear,0,-.1,-.08,this.gun).rotation.x=.25;M(BG.gBar,blk,0,.01,-.4,this.gun);const tip=M(BG.gBar,MAT.orange,0,.01,-.51,this.gun);tip.scale.set(1.2,1.2,.18)}
    if(!IS_TOUCH)this.g.traverse(o=>{if(o.isMesh)o.castShadow=true});
    this.boss=!!o.boss;this.sc=this.boss?1.13:1;this.g.scale.setScalar(this.sc);this.goal=o.goal?o.goal.clone():null;this.inZone=!!o.inZone;
    this.pos=this.g.position;this.pos.set(x,0,z);this.yaw=0;this.hp=this.boss?Math.round(420+round*15):100;this.maxHp=this.hp;this.alive=true;this.deadT=0;this.flash=0;this.flinch=0;this.crouch=0;this.ammo=rand(18,30)|0;this.reloadT=0;
    this.target=new V3(x,0,z);this.repath=rand(.5,2);this.alert=false;this.seeT=0;this.fireCd=rand(.8,1.6);this.burst=0;this.shotCd=0;this.walk=rand(0,6);this.strafe=rand(-1,1);this.aimP=0;
    scene.add(this.g);
  }
  eye(v){return v.set(this.pos.x,lerp(1.58,1.12,this.crouch)*this.sc,this.pos.z)}
  hitSpheres(){const c=this.crouch,k=this.sc;return[[lerp(1.6,1.14,c)*k,.16*k,1],[lerp(1.24,.86,c)*k,.27*k,0],[lerp(.92,.6,c)*k,.25*k,0],[lerp(.5,.32,c)*k,.22*k,0]]}
  damage(d){if(!this.alive)return false;this.hp-=d;this.flash=1;this.flinch=1;this.alert=true;this.repath=Math.min(this.repath,.3);if(this.hp<=0){this.die();return true}return false}
  die(){this.alive=false;this.deadT=0;for(const m of this.mats)m.transparent=true}
  pose(dt,moving,see){
    const c=this.crouch,mv=Math.min(1,moving/3);
    this.hips.position.y=.92-.34*c+Math.abs(Math.sin(this.walk))*.035*mv;
    for(let i=0;i<2;i++){const L=this.leg[i],ph=this.walk+(i?PI:0),sw=Math.sin(ph)*.62*mv;
      L.th.rotation.x=sw+1.25*c;L.kn.rotation.x=-Math.max(0,Math.sin(ph+.9))*.95*mv-2.05*c;L.bt.rotation.x=.8*c+Math.max(0,-sw)*.3}
    const ap=this.aimP;
    this.torso.rotation.x=ap*.55+this.flinch*.32+.12*c;this.torso.rotation.y=Math.sin(this.walk)*.08*mv;this.torso.rotation.z=this.flinch*Math.sin(this.deadT*30+this.walk)*.08;
    this.head.rotation.x=ap*.35-.12*c;
    const up=this.alive?0:clamp(this.deadT*3,0,1);
    // right arm: hand on grip; left arm: hand on handguard; when out, right arm raised (the airsoft "hit" call)
    const R=this.arm[1],Lf=this.arm[0];
    R.sh.rotation.set(lerp(.55,3.05,up),0,lerp(.12,-.25,up));R.el.rotation.x=lerp(1.05,.1,up);
    Lf.sh.rotation.set(lerp(1.25,.2,up),0,lerp(.42,.1,up));Lf.el.rotation.x=lerp(.55,.3,up);
    this.gun.rotation.x=lerp(0,.95,up);this.gun.position.y=lerp(.33,.2,up);this.gun.position.z=lerp(this.gun.position.z,-.3,.25);
  }
  update(dt){
    if(!this.alive){this.deadT+=dt;this.flinch=Math.max(0,this.flinch-dt*3);this.aimP=lerp(this.aimP,0,.1);this.crouch=Math.max(0,this.crouch-dt*2);this.pose(dt,0,false);
      if(this.deadT>1.7){const f=clamp(1-(this.deadT-1.7)/.8,0,1);for(const m of this.mats)m.opacity=f;this.g.position.y=-(1-f)*.3}
      if(this.deadT>2.5){scene.remove(this.g);this.gone=true}return}
    const eye=this.eye(_a),pe=_b.set(P.pos.x,P.pos.y+eyeH(),P.pos.z);
    const toP=_c.subVectors(pe,eye);const dist=toP.length();
    let see=false;
    if(P.alive&&dist<42){const fwdDot=(-Math.sin(this.yaw)*toP.x-Math.cos(this.yaw)*toP.z)/dist;if((this.alert||fwdDot>-.2)&&los(eye,pe))see=true}
    if(see){this.seeT+=dt;this.alert=true}else this.seeT=Math.max(0,this.seeT-dt*2);
    this.reloadT=Math.max(0,this.reloadT-dt);if(this.reloadT>0&&this.reloadT<dt*2)this.ammo=30;
    this.repath-=dt;
    if(this.repath<=0||this.pos.distanceTo(this.target)<.6&&!see&&this.repath<2){this.pickTarget();this.repath=rand(3,6)}
    const mv=_d.subVectors(this.target,this.pos);mv.y=0;const ml=mv.length();
    const atCover=ml<.7;
    let speed=(see?1.3:3.1)*(this.boss?.8:1);if(see&&this.seeT>.6&&ml<6)speed=.7;if(this.reloadT>0)speed*=.5;
    const vx=ml>.3?mv.x/ml*speed:0,vz=ml>.3?mv.z/ml*speed:0;
    let sx=0,sz=0;if(see&&this.seeT>.4&&this.reloadT<=0){sx=-toP.z/dist*this.strafe*1.1;sz=toP.x/dist*this.strafe*1.1;if(Math.random()<dt*.5)this.strafe=-this.strafe}
    this.pos.x+=(vx+sx)*dt;this.pos.z+=(vz+sz)*dt;
    pushCircle(this.pos,.36,0,1.8,.35);
    for(const o of bots)if(o!==this&&o.alive){const dx=this.pos.x-o.pos.x,dz=this.pos.z-o.pos.z,d2=dx*dx+dz*dz;if(d2<.6&&d2>1e-6){const d=Math.sqrt(d2);this.pos.x+=dx/d*(.78-d)*.5;this.pos.z+=dz/d*(.78-d)*.5}}
    let ty=this.yaw;if(see)ty=Math.atan2(-toP.x,-toP.z);else if(ml>.3)ty=Math.atan2(-mv.x,-mv.z);
    const dy=((ty-this.yaw+PI*3)%(PI*2))-PI;this.yaw+=dy*(1-Math.exp(-(see?7:5)*dt));this.g.rotation.y=this.yaw;
    const moving=Math.hypot(vx+sx,vz+sz);this.walk+=dt*moving*3.4;
    // crouch behind cover while reloading or when nothing to shoot
    const wantC=(this.reloadT>0||(atCover&&!see&&this.alert))?1:0;this.crouch=lerp(this.crouch,wantC,1-Math.exp(-6*dt));
    this.aimP=lerp(this.aimP,see?Math.atan2(toP.y,Math.hypot(toP.x,toP.z)):0,1-Math.exp(-8*dt));
    this.flinch=Math.max(0,this.flinch-dt*4);this.flash=Math.max(0,this.flash-dt*5);
    const fl=this.flash*.9;this.shirtM.emissive.setRGB(fl,fl,fl*.95);this.gearM.emissive.setRGB(fl,fl,fl*.95);
    this.pose(dt,moving,see);
    this.fireCd-=dt;this.shotCd-=dt;
    const react=this.boss?.35:Math.max(.45,1.1-round*.06);
    if(see&&this.seeT>react&&Math.abs(dy)<.25&&this.reloadT<=0&&this.crouch<.4){
      if(this.burst>0&&this.shotCd<=0){this.shoot(pe,dist);this.burst--;this.ammo--;this.shotCd=.13;if(this.ammo<=0){this.reloadT=2.2;this.burst=0}if(this.burst===0)this.fireCd=rand(1.1,2.2)-Math.min(round,8)*.06}
      else if(this.burst===0&&this.fireCd<=0){this.burst=(this.boss?rand(6,10):rand(2,5))|0}
    }
  }
  pickTarget(){if(this.goal){const R=this.inZone?2.4:4;if(this.inZone||Math.random()<.5){const a=rand(0,PI*2),r=rand(.3,R);this.target.set(this.goal.x+Math.cos(a)*r,0,this.goal.z+Math.sin(a)*r);return}
      let bs=-1e9,bc=null;for(let i=0;i<14;i++){const c=COVER[(Math.random()*COVER.length)|0];const dg=Math.hypot(c.x-this.goal.x,c.z-this.goal.z);const s=-Math.abs(dg-3)*1.4+rand(0,3);if(s>bs){bs=s;bc=c}}if(bc){this.target.copy(bc);return}}
    let bestS=-1e9,bp=null;for(let i=0;i<14;i++){const c=COVER[(Math.random()*COVER.length)|0];const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);const md=Math.hypot(c.x-this.pos.x,c.z-this.pos.z);let s=-Math.abs(d-13)-md*.25+rand(0,4);if(d<6)s-=20;if(bots.some(o=>o!==this&&o.alive&&o.target.distanceTo(c)<1.5))s-=8;if(s>bestS){bestS=s;bp=c}}if(bp)this.target.copy(bp)}
  shoot(pe,dist){
    const fwd=_a.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),rt=_b.set(Math.cos(this.yaw),0,-Math.sin(this.yaw));
    const mz=new V3(this.pos.x,1.3,this.pos.z).addScaledVector(fwd,.85).addScaledVector(rt,.07);
    const tgt=new V3(P.pos.x,P.pos.y+eyeH()-rand(.1,.55),P.pos.z);
    const t=dist/65;tgt.y+=.5*G_BB*t*t;
    tgt.add(_c.set(P.vel.x,0,P.vel.z).multiplyScalar(t*rand(0,.7)));
    const dir=tgt.sub(mz).normalize();const sp=.05+dist*.0012+Math.min(Math.hypot(P.vel.x,P.vel.z),6)*.006+(P.crouch>.5?.008:0)-Math.min(round,8)*.002;
    dir.x+=rand(-sp,sp);dir.y+=rand(-sp,sp)*.7;dir.z+=rand(-sp,sp);dir.normalize();
    spawnBB(mz,dir,65,1);
    const rel=Math.atan2(mz.x-P.pos.x,mz.z-P.pos.z);SFX.bot(clamp(-Math.sin(rel-P.yaw),-1,1)*.8,dist);
    worldFlash.position.copy(mz);worldFlash.intensity=.6;this.gun.position.z=-.25;
  }
}

const COVER=[];
for(const b of boxes){if(b.max.y<.8||b.max.y-b.min.y>8)continue;const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;for(const[ox,oz]of[[b.min.x-.8,cz],[b.max.x+.8,cz],[cx,b.min.z-.8],[cx,b.max.z+.8]]){const p=new V3(ox,0,oz);if(Math.abs(ox)>HX-1||Math.abs(oz)>HZ-1)continue;if(boxes.some(o=>ox>o.min.x-.4&&ox<o.max.x+.4&&oz>o.min.z-.4&&oz<o.max.z+.4&&o.max.y>.3))continue;COVER.push(p)}}
function freeSpot(minDist){for(let i=0;i<60;i++){const x=rand(-HX+2,HX-2),z=rand(-HZ+2,HZ-2);if(Math.hypot(x-P.pos.x,z-P.pos.z)<minDist)continue;if(boxes.some(o=>x>o.min.x-.6&&x<o.max.x+.6&&z>o.min.z-.6&&z<o.max.z+.6&&o.max.y>.3))continue;if(bots.some(b=>Math.hypot(b.pos.x-x,b.pos.z-z)<2))continue;return[x,z]}return[rand(-10,10),-15]}
function spawnRound(){for(const b of bots)if(!b.gone)scene.remove(b.g);bots=[];startMission()}
