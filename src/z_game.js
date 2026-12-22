/* ---------------- player ---------------- */
const P={pos:new V3(0,0,14.5),vel:new V3(),yaw:0,pitch:0,onGround:true,crouch:0,health:100,lastHurt:-99,alive:true,punch:0};
const keys={};let mdx=0,mdy=0,mvx=0,mvy=0;
const input={fire:false,firePressed:false,ads:false,adsToggle:false,jump:false,crouchToggle:false,mx:0,mz:0,sprint:false};
let state='menu',time=0,adsT=0,sprintT=0,crouchK=0,bobPhase=0,bobAmp=0,lastStepIdx=0,fireCd=0,bloom=0,breath=0,shake=0,switching=0,pendingWeapon=-1;
let score=0,round=1,bots=[],roundTimer=0,msgTimer=0;
let best=0;try{best=+localStorage.getItem('bbw-best')||0}catch(e){}

function refill(){const need=W.mag-W.ammo;const n=Math.min(need,W.res);W.ammo+=n;W.res-=n;W.slideLocked=false;if(W.kind!=='bolt')W.chambered=true;updAmmo()}
function kick(px,rx){recP.v.y-=px*.3;recR.v.x+=rx}
function canAct(){return state==='play'&&P.alive&&!switching}
const BUSY={reload:1,shell:1,shellEnd:1,bolt:1,pump:1,draw:1,knife:1};
let stopShell=false,cycleT=0;
function reload(){if(!canAct()||anim&&BUSY[animKind]||W.ammo>=W.mag||W.res<=0)return;
  if(W.kind==='pump'){stopShell=false;startAnim(shellLoad(W,true),'shell');return}
  const empty=W.ammo===0||(W.kind==='bolt'&&!W.chambered);startAnim(W.kind==='pistol'?glockReload(W,empty):magReload(W,empty),'reload')}
function inspect(){if(!canAct()||anim)return;startAnim(W.kind==='knife'?knifeInspect():inspectAnim(),'inspect')}
function switchTo(i){if(i===wi||i<0||i>=WEAPONS.length||!canAct()||state!=='play')return;if(anim&&animKind==='reload')anim=null;anim=null;pendingWeapon=i;switching=1;equipP.v.y-=1.5;equipR.v.x-=6;SFX.swap()}
const fallingMags=[];
/* ---------------- weapon slots ---------------- */
vmScene.add(new THREE.HemisphereLight(0x9fb2cc,0x3a3128,.75));
const vk=new THREE.DirectionalLight(0xffe7c4,1.7);vk.position.set(.6,1.4,.4);vmScene.add(vk);
const vr=new THREE.DirectionalLight(0x9fc0ff,.7);vr.position.set(-1,.3,-.6);vmScene.add(vr);
const vflash=new THREE.PointLight(0xfff0e0,0,.8,2);vmScene.add(vflash);
const mflash=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffd29a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));vmScene.add(mflash);let mflashT=1;
const puff=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xdfe6ee,transparent:true,opacity:0,depthWrite:false}));vmScene.add(puff);
const torch=new THREE.SpotLight(0xfff3dc,0,32,.36,.5,1.4);scene.add(torch,torch.target);
const beamMat=new THREE.MeshBasicMaterial({color:0xff2a14,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,1,5,1,true).rotateX(PI/2).translate(0,0,.5),beamMat);beam.visible=false;scene.add(beam);
const ldot=glowSprite(0xff2a14,.07);ldot.visible=false;scene.add(ldot);
let WEAPONS=[],wi=0,W=null;
function disposeGun(w){if(!w)return;w.P.root.traverse(o=>{if(o.isMesh&&o.geometry&&!o.geometry.userData.cached&&o!==shellMesh.children[0]&&o!==shellMesh.children[1])o.geometry.dispose()})}
function equipLoadout(keep){const old=WEAPONS;const ids=[loadout.primary,'g17'];
  WEAPONS=ids.map((id,i)=>{const w=buildWeapon(id);const o=old[i];if(keep&&o&&o.id===id&&JSON.stringify(o.cfg)===JSON.stringify(w.cfg)){w.ammo=Math.min(o.ammo,w.mag);w.res=o.res}w.chambered=true;w.needPump=false;return w});
  WEAPONS.push(buildKnife());if(wi>=WEAPONS.length)wi=0;
  for(const o of old)if(o.P.root.parent)o.P.root.parent.remove(o.P.root);setTimeout(()=>old.forEach(disposeGun),0);
  W=WEAPONS[wi];anim=null;mountWeapon();updAmmo()}
function mountWeapon(){for(const c of[...vmRoot.children])if(c!==rArm.g&&c!==lArm.g)vmRoot.remove(c);vmRoot.add(W.P.root);W.P.root.add(rightHand,leftHand);
  for(const c of[...rightHand.children])if(c.userData.isKnife)rightHand.remove(c);const kn=W.kind==='knife';if(kn){W.P.knife.userData.isKnife=true;rightHand.add(W.P.knife)}leftHand.visible=lArm.g.visible=!kn;
  rightHand.position.copy(W.rh.p);rightHand.rotation.copy(W.rh.r);leftHand.scale.setScalar(W.lh.sc);leftHand.position.copy(W.lh.p);leftHand.rotation.copy(W.lh.r);
  leftHand.add(shellMesh);shellMesh.position.set(-.004,.02,-.05);shellMesh.rotation.set(PI/2,0,0);shellMesh.visible=false;cycleT=0}
function dropMag(){const m=W.P.mag;const c=m.clone();m.getWorldPosition(c.position);m.getWorldQuaternion(c.quaternion);vmScene.add(c);fallingMags.push({o:c,v:new V3(rand(-.1,.1),-.4,.1),w:new V3(rand(-4,4),rand(-2,2),rand(-3,3)),t:0});SFX.magdrop()}

/* ---------------- projectiles & fx ---------------- */
const bbGeo=new THREE.SphereGeometry(.012,8,6);
const trailGeo=new THREE.CylinderGeometry(.005,.005,1,6,1,true);trailGeo.rotateX(PI/2);trailGeo.translate(0,0,.5);
const bbMatP=new THREE.MeshBasicMaterial({color:0xc8ffb0,toneMapped:false}),bbMatB=new THREE.MeshBasicMaterial({color:0xffb070,toneMapped:false});
const trMatP=new THREE.MeshBasicMaterial({color:0x9cff7a,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),trMatB=new THREE.MeshBasicMaterial({color:0xff9040,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
const bbs=[];
function spawnBB(o,dir,speed,owner,dmg=0){let b=bbs.find(x=>!x.on);if(!b){if(bbs.length>140)return;b={m:new THREE.Mesh(bbGeo),tr:new THREE.Mesh(trailGeo),p:new V3(),v:new V3(),on:false};scene.add(b.m,b.tr);bbs.push(b)}
  b.on=true;b.owner=owner;b.dmg=dmg;b.p.copy(o);b.v.copy(dir).multiplyScalar(speed);b.life=2.2;b.dead=false;b.trav=0;b.whiz=false;b.m.material=owner===0?bbMatP:bbMatB;b.tr.material=owner===0?trMatP:trMatB;b.m.visible=b.tr.visible=true;b.m.position.copy(o)}
// debris particles
const PN=260;const pGeo=new THREE.BufferGeometry();const pPos=new Float32Array(PN*3).fill(-999),pCol=new Float32Array(PN*3),pVel=new Float32Array(PN*3),pLife=new Float32Array(PN);
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const parts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.03,vertexColors:true,transparent:true,depthWrite:false}));parts.frustumCulled=false;scene.add(parts);let pIdx=0;
function burst(p,n,nrm,spark,col){for(let i=0;i<n;i++){const k=pIdx++%PN;pPos[k*3]=p.x;pPos[k*3+1]=p.y;pPos[k*3+2]=p.z;pVel[k*3]=nrm.x*rand(.5,2.5)+rand(-1.2,1.2);pVel[k*3+1]=nrm.y*rand(.5,2.5)+rand(-.5,2);pVel[k*3+2]=nrm.z*rand(.5,2.5)+rand(-1.2,1.2);pLife[k]=rand(.25,.6);const c=col||(spark?[1,.85,.5]:[.75,.73,.7]);pCol[k*3]=c[0];pCol[k*3+1]=c[1];pCol[k*3+2]=c[2]}}
const puffs=[];for(let i=0;i<20;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xb8b4ac,transparent:true,opacity:0,depthWrite:false}));scene.add(s);puffs.push({s,t:1})}let puffI=0;
function dustPuff(p){const q=puffs[puffI++%puffs.length];q.s.position.copy(p);q.t=0}
const decals=[];const decGeo=new THREE.CircleGeometry(.02,8);const decMat=new THREE.MeshBasicMaterial({color:0x1a1814,transparent:true,opacity:.6,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false});let decI=0;
function decal(p,n){let d=decals[decI%60];if(!d){d=new THREE.Mesh(decGeo,decMat);scene.add(d);decals.push(d)}decI++;d.position.copy(p).addScaledVector(n,.004);d.lookAt(_a.copy(d.position).add(n));d.scale.setScalar(rand(.7,1.3))}
const worldFlash=new THREE.PointLight(0xffeedd,0,4,2);scene.add(worldFlash);


/* ---------------- HUD ---------------- */
const hud={score:$('score'),round:$('round'),left:$('left'),hpn:$('hpn'),hpf:$('hpfill'),ammo:$('ammo'),wname:$('wname'),xh:$('xh'),xi:$('xh').querySelectorAll('i'),hit:$('hit'),vig:$('vig'),dmg:$('dmg'),msg:$('msg')};
function updAmmo(){if(!W)return;if(W.kind==='knife'){hud.ammo.textContent='—';hud.ammo.classList.remove('low');hud.wname.textContent=W.name;$('watt').textContent=IS_TOUCH?'ยิง = ฟัน · เล็ง = แทง':'คลิกซ้าย ฟัน · คลิกขวา แทง';return}hud.ammo.innerHTML='';hud.ammo.append(String(W.ammo));const s=document.createElement('small');s.textContent=' / '+W.res;hud.ammo.append(s);hud.ammo.classList.toggle('low',W.ammo<=Math.ceil(W.mag*.2));hud.wname.textContent=W.name;$('watt').textContent=W.attName}
function feed(t){const f=$('feed');const d=document.createElement('div');d.textContent=t;f.prepend(d);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>d.remove(),3300)}
function updHud(){hud.score.textContent=score;hud.round.textContent=round;hud.left.textContent=bots.filter(b=>b.alive).length;hud.hpn.textContent=Math.ceil(P.health);hud.hpf.style.width=P.health+'%'}
function showMsg(a,b){hud.msg.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;hud.msg.append(s)}hud.msg.style.opacity=1;msgTimer=2.2}
let hitT=0;function hitMarker(kill){hud.hit.classList.toggle('k',kill);hitT=kill?.35:.18}
let streak=0,streakT=0;
function killBadge(head){const now=time;streak=now-streakT<4?streak+1:1;streakT=now;const k=$('killIco');
  k.classList.toggle('hs',!!head);$('killTxt').textContent=head?'เฮดช็อต!':'กำจัด';
  $('killStreak').textContent=streak>=2?(streak===2?'ดับเบิลคิล':streak===3?'ทริปเปิลคิล':'คิลต่อเนื่อง x'+streak):'';
  k.classList.remove('pop');void k.offsetWidth;k.classList.add('pop')}
let dmgT=0;function dmgDir(from){const a=Math.atan2(from.x-P.pos.x,from.z-P.pos.z);const rel=-(a-P.yaw)+PI;hud.dmg.style.transform='rotate('+rel+'rad)';dmgT=1}

/* ---------------- player helpers ---------------- */
const G_BB=3.2;
function eyeH(){return lerp(1.62,1.08,P.crouch)}
function hurtPlayer(d,from){if(!P.alive)return;MIS.dmg+=d;P.health=Math.max(0,P.health-d);P.lastHurt=time;shake=Math.min(1,shake+.5);SFX.hurt();dmgDir(from);camKick.v.x+=rand(-.4,.4);camKick.v.z+=rand(-.8,.8);updHud();if(P.health<=0)playerDie()}
function playerDie(){P.alive=false;state='dead';if(score>best){best=score;try{localStorage.setItem('bbw-best',best)}catch(e){}}if(document.pointerLockElement)document.exitPointerLock();setTimeout(()=>{$('otext').textContent='คะแนน '+score+' · ถึงรอบ '+round+' · สถิติสูงสุด '+best+' · ได้ '+gameXP+' XP · ยศ'+RANK_NAMES[rankOf(PROG.xp)];$('over').hidden=false},900)}

const aimDir=new V3(),camFwd=new V3();
function fxShotCol(){const s=SKINS[W.cfg.skin],fx=s&&s.fx;trMatP.color.setHex(fx?s.tr:0x9cff7a);bbMatP.color.setHex(fx?s.tr:0xc8ffb0);mflash.material.color.setHex(fx?s.fl:0xffd29a);vflash.color.setHex(fx?s.fl:0xfff0e0)}
function fire(){if(W.kind==='knife'){knifeAttack(false);return}fxShotCol();
  if(!canAct())return;
  if(anim&&animKind==='shell'){stopShell=true;return}
  if(anim&&animKind==='draw'&&animT>anim.dur*.55)anim=null;
  if(anim&&BUSY[animKind])return;
  if(anim&&animKind==='inspect')anim=null;
  if(W.kind==='bolt'&&!W.chambered||W.kind==='pump'&&W.needPump||cycleT>0)return;
  if(sprintT>.35){noSprint=.45;return}
  if(W.ammo<=0){SFX.dry();fireCd=.25;if(W.res>0)reload();return}
  W.ammo--;fireCd=W.rate;updAmmo();
  // muzzle position in vm space -> world
  W.P.muzzle.getWorldPosition(_a);const vmDist=_a.length();_a.project(vmCam);
  _b.set(_a.x,_a.y,.5).unproject(camera).sub(camera.position).normalize();
  const origin=new V3().copy(camera.position).addScaledVector(_b,Math.min(vmDist,.55));
  camera.getWorldDirection(camFwd);
  // aim point
  const sp=(W.pellets>1?.004:lerp(W.spread,W.adsSpread,adsT))+Math.min(1,Math.hypot(P.vel.x,P.vel.z)/5)*(1-adsT*.7)*.03+(P.onGround?0:.04)+bloom*.02;
  aimDir.copy(camFwd);aimDir.x+=rand(-sp,sp);aimDir.y+=rand(-sp,sp);aimDir.z+=rand(-sp,sp);aimDir.normalize();
  let t=rayWorld(camera.position,aimDir,120);if(!isFinite(t))t=120;
  for(const b of bots){if(!b.alive)continue;for(const[h,r]of b.hitSpheres()){const tt=segSphere(camera.position,aimDir,t,_c.set(b.pos.x,h,b.pos.z),r);if(tt<t)t=tt}}
  const aimPt=_d.copy(camera.position).addScaledVector(aimDir,Math.max(t,2));
  // if muzzle is inside geometry, fire from eye
  _c.subVectors(origin,camera.position);const ol=_c.length();_c.normalize();if(isFinite(rayWorld(camera.position,_c,ol)))origin.copy(camera.position);
  const dir=new V3().subVectors(aimPt,origin).normalize();
  for(let k=0;k<W.pellets;k++){const d2=dir.clone();if(W.pellets>1){const ps=lerp(W.spread,W.adsSpread,adsT);d2.x+=rand(-ps,ps);d2.y+=rand(-ps,ps)*.8;d2.z+=rand(-ps,ps);d2.normalize()}spawnBB(origin,d2,W.speed*(W.pellets>1?rand(.93,1.03):1),0,W.dmg)}
  // recoil
  const R=W.recoil,ak=lerp(1,.55,adsT);
  recP.v.z+=R.z*22*ak;recP.v.y+=R.y*20*ak;recR.v.x+=R.rx*22*ak;recR.v.y+=rand(-R.ry,R.ry)*22;recR.v.z+=rand(-R.rz,R.rz)*22*ak;
  camKick.v.x+=R.cam*28*lerp(1,.8,adsT);camKick.v.y+=rand(-1,1)*R.cam*8;
  P.punch+=R.climb*lerp(1,.75,adsT);P.yaw+=rand(-1,1)*R.climb*.25;
  bloom=Math.min(1,bloom+.22);shake=Math.min(1,shake+.06);
  if(W.P.dust){W.P.dust.rotation.z=-1.9;boltT=.05}if(W.P.slide){slideT=.07;if(W.ammo===0)W.slideLocked=true}
  if(W.kind==='bolt'){W.chambered=false;if(W.ammo>0)cycleT=.2}
  if(W.kind==='pump'){W.needPump=true;if(W.ammo>0)cycleT=.12}
  puffT=0;vflash.intensity=W.suppressed?.15:.5;mflashT=W.suppressed||settings.qual==='low'?1:0;
  gunSound(W);
}
let boltT=0,slideT=0,puffT=1,noSprint=0;
function gunSound(w){const s=w.snd;
  const SM={m4:'rifle',ak:'ak',mp5:'smg',vsr:'sniper',m870:'shotgun',g17:'pistol',strider:'rifle',wasp:'smg',longbow:'sniper'};const r=rand(.96,1.04);
  if(playS(w.suppressed?'supp':SM[w.id],w.suppressed?.9:1,r)){tn(w.suppressed?90:130,40,.08,'sine',w.suppressed?.12:.28);return}
  if(w.suppressed){nz(.08,'lowpass',1100*s.pitch,.7,.4);tn(130*s.pitch,60,.05,'sine',.14);nz(.03,'highpass',3600,.5,.07,0,null,.03);return}
  if(s.pistol){SFX.pistol();return}
  if(s.spring){nz(.1,'bandpass',s.f,.8,.6);tn(95,45,.09,'square',.2);nz(.05,'highpass',4200,.6,.22,0,null,.04);tn(2200,1400,.03,'triangle',.06,0,.08);return}
  nz(.07,'bandpass',s.f,.9,.55);nz(.05,'lowpass',s.low,.8,.5);tn(180*s.pitch,70,.045,'square',.12);nz(.03,'highpass',5000,.5,.12,0,null,.035);if(w.pellets>1)nz(.09,'lowpass',600,.7,.45)}

/* ---------------- input ---------------- */
const lockSupported='requestPointerLock' in canvas;let lockFailed=false,wasLocked=false;
function lock(){if(IS_TOUCH)return;try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFailed=true})}catch(e){lockFailed=true}}
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===canvas;if(l){wasLocked=true}else if(wasLocked&&state==='play'){pause()}});
document.addEventListener('pointerlockerror',()=>{lockFailed=true});
addEventListener('mousemove',e=>{if(IS_TOUCH||state!=='play')return;if(document.pointerLockElement===canvas||lockFailed){mdx+=e.movementX||0;mdy+=e.movementY||0}});
canvas.addEventListener('mousedown',e=>{if(IS_TOUCH)return;if(state==='play'&&!document.pointerLockElement&&!lockFailed){lock();return}if(e.button===0){input.fire=true;input.firePressed=true}if(e.button===2){if(W&&W.kind==='knife')knifeAttack(true);else input.ads=true}});
addEventListener('mouseup',e=>{if(e.button===0)input.fire=false;if(e.button===2)input.ads=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{keys[e.code]=true;if(state!=='play')return;
  if(e.code==='KeyR')reload();if(e.code==='Digit1')switchTo(0);if(e.code==='Digit2')switchTo(1);if(e.code==='Digit3'||e.code==='KeyV')switchTo(2);if(e.code==='KeyX')switchTo(wi===0?1:0);if(e.code==='KeyF'&&!nearBomb())inspect();if(e.code==='KeyG')throwNade();
  if(e.code==='KeyC'||e.code==='ControlLeft')input.crouchToggle=!input.crouchToggle;if(e.code==='Space'){input.jump=true;e.preventDefault()}
  if(e.code==='Escape'||e.code==='KeyP'){if(lockFailed)pause()}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('wheel',e=>{if(state==='play')switchTo((wi+(e.deltaY<0?2:1))%3)},{passive:true});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;input.fire=false});

// touch
let joyId=null,lookId=null,joyO={x:0,y:0},lookLast={x:0,y:0};const joy=$('joy'),knob=$('knob');
function tbtn(id,down,up){const el=$(id);el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();down(e,el)},{passive:false});if(up)el.addEventListener('touchend',e=>{e.preventDefault();up(e,el)},{passive:false});if(up)el.addEventListener('touchcancel',e=>{up(e,el)})}
let fireTouch=null;
tbtn('bFire',(e,el)=>{input.fire=true;input.firePressed=true;el.classList.add('on');const t=e.changedTouches[0];if(lookId===null){lookId=t.identifier;fireTouch=t.identifier;lookLast={x:t.clientX,y:t.clientY}}},(e,el)=>{for(const t of e.changedTouches){if(t.identifier===fireTouch){if(lookId===fireTouch)lookId=null;fireTouch=null}}input.fire=false;el.classList.remove('on')});
tbtn('bAim',(e,el)=>{if(W&&W.kind==='knife'){knifeAttack(true);return}input.adsToggle=!input.adsToggle;el.classList.toggle('on',input.adsToggle)});
tbtn('bJump',()=>{input.jump=true});
tbtn('bReload',()=>reload());
tbtn('bCrouch',(e,el)=>{input.crouchToggle=!input.crouchToggle;el.classList.toggle('on',input.crouchToggle)});
tbtn('bSwap',()=>switchTo(wi===0?1:0));tbtn('bKnife',()=>switchTo(wi===2?0:2));
function setLeanTouch(v){leanTouch=leanTouch===v?0:v;$('bLeanL').classList.toggle('on',leanTouch<0);$('bLeanR').classList.toggle('on',leanTouch>0)}
tbtn('bNade',()=>throwNade());tbtn('bUse',()=>{useHeld=true},()=>{useHeld=false});
tbtn('bLeanL',()=>setLeanTouch(-1));tbtn('bLeanR',()=>setLeanTouch(1));
tbtn('bPause',()=>pause());
tbtn('bSet',()=>{pause();openSettings('pause')});
tbtn('bFs',()=>{const d=document.documentElement;try{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{const r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d);if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}}catch(e){}});
canvas.addEventListener('touchstart',e=>{e.preventDefault();if(state!=='play')return;for(const t of e.changedTouches){if(t.clientX<innerWidth*.42&&joyId===null){joyId=t.identifier;const h=joyHome();const near=Math.hypot(t.clientX-h.x,t.clientY-h.y)<80*h.s;joyO=near?{x:h.x,y:h.y}:{x:t.clientX,y:t.clientY};joy.classList.add('act');joy.style.left=joyO.x+'px';joy.style.top=joyO.y+'px';knob.style.transform=''}else if(lookId===null){lookId=t.identifier;lookLast={x:t.clientX,y:t.clientY}}}},{passive:false});
addEventListener('touchmove',e=>{if(editing){e.preventDefault();editMove(e);return}if(state!=='play')return;e.preventDefault();for(const t of e.changedTouches){if(t.identifier===joyId){let dx=t.clientX-joyO.x,dy=t.clientY-joyO.y;const js=joyHome().s,l=Math.hypot(dx,dy),mx=55*js;if(l>mx){dx*=mx/l;dy*=mx/l}knob.style.transform='translate('+dx/js+'px,'+dy/js+'px)';input.mx=dx/mx;input.mz=dy/mx;input.sprint=dy/mx<-.92&&Math.abs(dx/mx)<.4}else if(t.identifier===lookId){mdx+=(t.clientX-lookLast.x)*1.6*settings.look;mdy+=(t.clientY-lookLast.y)*1.6*settings.look;lookLast={x:t.clientX,y:t.clientY}}}},{passive:false});
function tend(e){if(editing){drag=null;return}for(const t of e.changedTouches){if(t.identifier===joyId){joyId=null;input.mx=input.mz=0;input.sprint=false;joy.classList.remove('act');placeJoyHome()}if(t.identifier===lookId){lookId=null;if(fireTouch===t.identifier){fireTouch=null;input.fire=false;$('bFire').classList.remove('on')}}}}
addEventListener('touchend',tend);addEventListener('touchcancel',tend);


/* ---------------- settings, button layout, gyro ---------------- */
const LKEY='bbw-layout',SKEY='bbw-settings';
let layout={};try{layout=JSON.parse(localStorage.getItem(LKEY)||'{}')||{}}catch(e){}
const settings={gyro:false,gyroSens:1.2,invY:false,look:1,adsLook:.8,assist:true,vol:.8,qual:'high',gunModel:'real'};try{Object.assign(settings,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}if(settings.gunModel==='glb'&&!settings.gmV2){settings.gunModel='real'}settings.gmV2=1;
const saveL=()=>{try{localStorage.setItem(LKEY,JSON.stringify(layout))}catch(e){}};
const saveS=()=>{try{localStorage.setItem(SKEY,JSON.stringify(settings))}catch(e){}};
const EDIT_IDS=['joy','bFire','bAim','bJump','bReload','bCrouch','bSwap','bLeanL','bLeanR','bNade','bKnife'];
function joyHome(){const L=layout.joy;return{x:(L?L.x:.15)*innerWidth,y:(L?L.y:.68)*innerHeight,s:L?L.s:1}}
function placeJoyHome(){if(joyId!==null)return;const h=joyHome();joy.style.left=h.x+'px';joy.style.top=h.y+'px';joy.style.transform='scale('+h.s+')';knob.style.transform=''}
function applyOne(id){if(id==='joy'){placeJoyHome();return}const el=$(id),L=layout[id];
  if(!L){el.style.left=el.style.top=el.style.right=el.style.bottom=el.style.transform='';return}
  const w=el.offsetWidth,h=el.offsetHeight;el.style.right=el.style.bottom='auto';el.style.left=(L.x*innerWidth-w/2)+'px';el.style.top=(L.y*innerHeight-h/2)+'px';el.style.transform='scale('+L.s+')'}
function applyLayout(){for(const id of EDIT_IDS)applyOne(id)}
function ensureL(id){if(layout[id])return layout[id];const r=$(id).getBoundingClientRect();return layout[id]={x:(r.left+r.width/2)/innerWidth,y:(r.top+r.height/2)/innerHeight,s:1}}
let editing=false,sel=null,drag=null,editBackup=null,editFrom='start',setFrom='start';
function select(id){sel=id;for(const i of EDIT_IDS)$(i).classList.toggle('sel',i===id);$('eSize').value=id?(layout[id]?layout[id].s:1):1;$('eSize').disabled=!id}
function openEdit(){editing=true;editBackup=JSON.stringify(layout);for(const o of['start','pause','settings'])$(o).hidden=true;document.body.classList.add('editing');select(null);placeJoyHome()}
function closeEdit(keep){if(!keep){try{layout=JSON.parse(editBackup)}catch(e){layout={}}}else saveL();editing=false;drag=null;select(null);document.body.classList.remove('editing');applyLayout();$('settings').hidden=false}
$('touch').addEventListener('touchstart',e=>{if(!editing)return;e.preventDefault();e.stopPropagation();const t=e.changedTouches[0];const el=e.target.closest&&e.target.closest('.tb,#joy');if(!el||!EDIT_IDS.includes(el.id))return;select(el.id);const r=el.getBoundingClientRect();drag={id:el.id,t:t.identifier,ox:t.clientX-(r.left+r.width/2),oy:t.clientY-(r.top+r.height/2)}},{capture:true,passive:false});
function editMove(e){if(!drag)return;for(const t of e.changedTouches){if(t.identifier!==drag.t)continue;const L=ensureL(drag.id);L.x=clamp((t.clientX-drag.ox)/innerWidth,.03,.97);L.y=clamp((t.clientY-drag.oy)/innerHeight,.04,.96);applyOne(drag.id)}}
$('eSize').addEventListener('input',e=>{if(!sel)return;const L=ensureL(sel);L.s=+e.target.value;applyOne(sel)});
$('eReset').addEventListener('click',()=>{layout={};applyLayout();select(null)});
$('eCancel').addEventListener('click',()=>closeEdit(false));
$('eDone').addEventListener('click',()=>closeEdit(true));
// settings panel
function syncSettingsUI(){$('sGyro').checked=!!settings.gyro;$('sGyroSens').value=settings.gyroSens;$('sGyroVal').textContent=(+settings.gyroSens).toFixed(1);$('sInvY').checked=!!settings.invY;$('sSwap').checked=!!settings.swapAxes;$('sInvX').checked=!!settings.invX;$('sLook').value=settings.look;$('sLookVal').textContent=(+settings.look).toFixed(1);$('sAdsLook').value=settings.adsLook;$('sAdsLookVal').textContent=(+settings.adsLook).toFixed(2);$('sAssist').checked=!!settings.assist;$('sVol').value=settings.vol;$('sVolVal').textContent=Math.round(settings.vol*100);$('sQual').value=settings.qual;$('sGunM').value=settings.gunModel}
function openSettings(from){setFrom=from;for(const o of['start','pause','help'])$(o).hidden=true;syncSettingsUI();$('settings').hidden=false}
$('sClose').addEventListener('click',()=>{$('settings').hidden=true;$(setFrom).hidden=false});
$('sLayout').addEventListener('click',openEdit);
$('goSet').addEventListener('click',()=>openSettings('start'));
$('pSet').addEventListener('click',()=>openSettings('pause'));
$('sGyroSens').addEventListener('input',e=>{settings.gyroSens=+e.target.value;$('sGyroVal').textContent=settings.gyroSens.toFixed(1);saveS()});
$('sLook').addEventListener('input',e=>{settings.look=+e.target.value;$('sLookVal').textContent=settings.look.toFixed(1);saveS()});
$('sInvY').addEventListener('change',e=>{settings.invY=e.target.checked;saveS()});
$('sSwap').addEventListener('change',e=>{settings.swapAxes=e.target.checked;saveS()});
$('sInvX').addEventListener('change',e=>{settings.invX=e.target.checked;saveS()});
$('sGyro').addEventListener('click',e=>{settings.gyro=e.target.checked;saveS();if(settings.gyro){$('gyroNote').textContent='กำลังเปิดไจโร…';enableGyro()}else{disableGyro();$('gyroNote').textContent='ปิดไจโรแล้ว'}});
$('sAdsLook').addEventListener('input',e=>{settings.adsLook=+e.target.value;$('sAdsLookVal').textContent=settings.adsLook.toFixed(2);saveS()});
$('sAssist').addEventListener('change',e=>{settings.assist=e.target.checked;saveS()});
$('sVol').addEventListener('input',e=>{settings.vol=+e.target.value;$('sVolVal').textContent=Math.round(settings.vol*100);saveS();setVol()});
$('sQual').addEventListener('change',e=>{settings.qual=e.target.value;saveS();applyQuality()});
$('sGunM').addEventListener('change',e=>{settings.gunModel=e.target.value;saveS();equipLoadout(true)});
// gyro: integrate device rotation rate (deg/s), mapped to the screen's current orientation
const FRAMED=(()=>{try{return window.top!==window.self}catch(e){return true}})();
let gyroOn=false,gyroSeen=0;const gyroRate={u:0,r:0};
// iOS WebKit reports rotationRate.alpha about the device X axis and beta about Y (spec: beta = X, gamma = Y)
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function onMotion(e){const rr=e.rotationRate;if(!rr||(rr.alpha==null&&rr.beta==null&&rr.gamma==null))return;gyroSeen=performance.now();const b=(IOS?rr.alpha:rr.beta)||0,g=(IOS?rr.beta:rr.gamma)||0;
  const ang=(screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(+window.orientation||0);
  let u,r;if(ang===90){u=b;r=-g}else if(ang===270||ang===-90){u=-b;r=g}else if(ang===180){u=-g;r=-b}else{u=g;r=b}
  if(settings.swapAxes){const t=u;u=r;r=t}if(settings.invX)u=-u;
  gyroRate.u=u;gyroRate.r=r}
function disableGyro(){gyroOn=false;gyroRate.u=gyroRate.r=0;removeEventListener('devicemotion',onMotion)}
function gyroFail(msg){disableGyro();settings.gyro=false;saveS();$('sGyro').checked=false;$('gyroNote').textContent=msg}
async function enableGyro(){
  // requestPermission is the first call in the tap handler (no await before it), as iOS requires
  const FR=FRAMED?'ในแอป Claude หน้าเกมรันอยู่ในกรอบที่ปิดกั้นเซนเซอร์การเคลื่อนไหว จึงเปิดไจโรไม่ได้ ใช้การลากนิ้วกับตัวช่วยเล็งแทนได้':'ถ้าเคยกดไม่อนุญาต ให้ปิดแท็บนี้แล้วเปิดลิงก์ใหม่ เครื่องจะถามอีกครั้ง';
  if(!('DeviceMotionEvent' in window)){gyroFail('เบราว์เซอร์นี้ไม่ส่งข้อมูลไจโรให้หน้าเกม '+FR);return}
  try{if(typeof DeviceMotionEvent.requestPermission==='function'){const p=await DeviceMotionEvent.requestPermission();if(p!=='granted'){gyroFail('ระบบปฏิเสธการใช้ไจโรโดยไม่ถามคุณ '+FR);return}}}
  catch(err){gyroFail('ระบบไม่ยอมให้หน้าเกมขอใช้ไจโร '+FR);return}
  addEventListener('devicemotion',onMotion);gyroOn=true;const t0=performance.now();
  setTimeout(()=>{if(gyroOn&&gyroSeen<t0)gyroFail('เปิดแล้วแต่ไม่มีข้อมูลไจโรส่งมาเลย '+FR);else if(gyroOn)$('gyroNote').textContent='ไจโรทำงานแล้ว เอียงมือถือเพื่อหันมอง'},2000)}
addEventListener('resize',()=>{if(IS_TOUCH)applyLayout()});
if(!FRAMED)$('gyroNote').textContent='แตะเปิดไจโรแล้วกดอนุญาตเมื่อเครื่องถาม ใช้คู่กับการลากนิ้วหันมองได้';
if(IS_TOUCH){applyLayout();setTimeout(applyLayout,300)}

/* ---------------- game flow ---------------- */
function resetGame(){score=0;round=1;P.pos.set(0,0,14.5);P.vel.set(0,0,0);P.yaw=0;P.pitch=0;P.health=100;P.alive=true;P.crouch=0;P.punch=0;input.crouchToggle=false;input.adsToggle=false;
  wi=0;equipLoadout(false);equipP.x.set(0,-.35,.05);equipR.x.set(-1.1,.2,0);
  for(const b of bbs){b.on=false;b.m.visible=b.tr.visible=false}resetModes(true);spawnRound();updAmmo();updHud()}
function setVol(){if(master)master.gain.value=settings.vol*.9}
function begin(){initAudio();setVol();if(IS_TOUCH&&settings.gyro&&!gyroOn)enableGyro();if(AC&&AC.state==='suspended')AC.resume();for(const o of['start','over','pause','help'])$(o).hidden=true;if(state!=='paused')resetGame();state='play';lock();if(IS_TOUCH){$('bAim').classList.remove('on');$('bCrouch').classList.remove('on');leanTouch=0;$('bLeanL').classList.remove('on');$('bLeanR').classList.remove('on')}}
function pause(){if(state!=='play')return;state='paused';input.fire=false;$('pscore').textContent=score;$('pround').textContent=round;$('pause').hidden=false}
function toMenu(){for(const o of['over','pause','help','settings'])$(o).hidden=true;for(const b of bots)scene.remove(b.g);bots=[];resetModes(true);for(const b of bbs){b.on=false;b.m.visible=b.tr.visible=false}P.pos.set(0,0,14.5);P.alive=true;P.health=100;wi=0;state='menu';equipLoadout(false);menuInfo();$('start').hidden=false}
function menuInfo(){$('mGun').textContent=GUNS[loadout.primary].short;$('mBest').textContent=best;menuRank()}
$('go').addEventListener('click',begin);$('again').addEventListener('click',()=>{state='menu';begin()});
$('resume').addEventListener('click',()=>{initAudio();$('pause').hidden=true;state='play';lock()});
$('pQuit').addEventListener('click',toMenu);$('oQuit').addEventListener('click',toMenu);
$('goHelp').addEventListener('click',()=>{$('start').hidden=true;$('help').hidden=false});$('hClose').addEventListener('click',()=>{$('help').hidden=true;$('start').hidden=false});
$('goArm').addEventListener('click',()=>openArmory('start'));$('pArm').addEventListener('click',()=>openArmory('pause'));$('oArm').addEventListener('click',()=>openArmory('over'));

/* ---------------- armory ---------------- */
const pvScene=new THREE.Scene();pvScene.background=new THREE.Color(0x14171c);pvScene.environment=scene.environment;
pvScene.add(new THREE.HemisphereLight(0xb9c6d8,0x2a2420,.95));{const k=new THREE.DirectionalLight(0xffe7c4,2.3);k.position.set(1,2,2.2);pvScene.add(k);const r=new THREE.DirectionalLight(0x9fc0ff,1.2);r.position.set(-2,1,-1.5);pvScene.add(r);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1.2,40),new THREE.MeshBasicMaterial({map:glowTex,color:0x3a3f48,transparent:true,opacity:.7,depthWrite:false}));fl.rotation.x=-PI/2;fl.position.y=-.2;pvScene.add(fl)}
const pvCam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.05,20);pvCam.position.set(0,.12,1.6);pvCam.lookAt(0,-.01,0);
const pvHold=new THREE.Group();pvScene.add(pvHold);
let pvGun=null,pvId='m4',armFrom='start',armPrev='menu',pvRot=0,pvDrag=null,pvSpin=.25;
function openArmory(from){armFrom=from;armPrev=state;for(const o of['start','pause','over'])$(o).hidden=true;pvId=from==='start'||from==='over'||from==='pause'?loadout.primary:pvId;rebuildPreview();renderArmory();$('armory').hidden=false;state='armory';if(document.pointerLockElement)document.exitPointerLock()}
function closeArmory(){$('armory').hidden=true;saveLoadout();state=armPrev;
  if(armFrom==='pause'){equipLoadout(true);$('pause').hidden=false}else if(armFrom==='over'){$('over').hidden=false}else{equipLoadout(false);menuInfo();$('start').hidden=false}}
$('aClose').addEventListener('click',closeArmory);
function rebuildPreview(){if(pvGun){pvHold.remove(pvGun.P.root);disposeGun(pvGun)}pvGun=buildWeapon(pvId);const r=pvGun.P.root;pvHold.add(r);r.position.set(0,0,0);r.rotation.set(0,0,0);
  const bb=new THREE.Box3().setFromObject(r),c=bb.getCenter(new V3()),sz=bb.getSize(new V3());r.position.sub(c);const sc=Math.min(1.25/Math.max(sz.z,.2),5);r.scale.setScalar(1);pvHold.scale.setScalar(sc)}
function statRow(name,base,v){const d=document.createElement('div');d.className='stat';const sp=document.createElement('span');sp.textContent=name;const bar=document.createElement('i');const f=document.createElement('b');f.style.width=clamp(v,3,100)+'%';if(v>base+1)f.className='up';else if(v<base-1)f.className='dn';bar.append(f);const n=document.createElement('span');n.textContent=Math.round(v);d.append(sp,bar,n);return d}
function gunStats(id){const c=loadout.guns[id],b=STATS[id].slice();const v=b.slice();
  if(c.muzzle==='comp')v[2]+=8;if(c.muzzle==='supp')v[2]+=4;if(c.under==='vgrip')v[2]+=10;if(c.under==='agrip'){v[2]+=5;v[3]+=6}if(c.stock==='tac'&&id!=='g17')v[2]+=5;
  if(c.mag==='ext'){v[4]=Math.min(100,v[4]*1.5);v[3]-=6}if(c.optic==='scope'&&id!=='vsr'&&id!=='longbow')v[3]-=8;if(c.side==='laser')v[3]+=3;return{b,v}}
function chip(label,on,fn,cls){const b=document.createElement('button');b.className='chip'+(on?' on':'')+(cls?' '+cls:'');b.textContent=label;b.addEventListener('click',fn);return b}
function renderArmory(){
  const g=$('aGuns');g.innerHTML='';for(const id of[...PRIMARIES,'g17','knife'])g.append(chip(GUNS[id].short+(gunUnlocked(id)?'':' 🔒'),id===pvId,()=>{pvId=id;rebuildPreview();renderArmory()},id===loadout.primary?'eq':''));
  const d=GUNS[pvId];$('aName').textContent=d.name;$('aCls').textContent=d.cls+(pvId==='knife'?' · ติดตัวเสมอ กด 3 หรือ V':pvId==='g17'?' · ติดตัวเป็นปืนรองเสมอ':pvId===loadout.primary?' · ปืนหลักที่ใช้อยู่':'');
  const st=$('aStats');st.innerHTML='';const{b,v}=gunStats(pvId);STAT_NAMES.forEach((n,i)=>st.append(statRow(n,b[i],v[i])));
  const eq=$('aEquip');const lk=!gunUnlocked(pvId);eq.hidden=pvId==='g17'||pvId==='knife';eq.disabled=pvId===loadout.primary||lk;eq.textContent=lk?'ปลดล็อกที่ยศ'+RANK_NAMES[UNLOCK[pvId]]:pvId===loadout.primary?'ใช้เป็นปืนหลักอยู่':'ใช้เป็นปืนหลัก';eq.style.opacity=eq.disabled?.55:1;
  const sl=$('aSlots');sl.innerHTML='';
  for(const k in d.opts){const box=document.createElement('div');box.className='slot';const lb=document.createElement('span');lb.textContent=OPT_LABEL[k];const cs=document.createElement('div');cs.className='chips';
    for(const val of d.opts[k]){const lk=k==='skin'&&!skinUnlocked(val);const name=k==='skin'?SKINS[val].n+(lk?' 🔒 ยศ'+RANK_NAMES[SKINS[val].rank]:''):OPT_NAMES[k][val];cs.append(chip(name,loadout.guns[pvId][k]===val,()=>{if(lk){$('aCls').textContent='สกิน '+SKINS[val].n+' ปลดล็อกเมื่อได้ยศ'+RANK_NAMES[SKINS[val].rank];return}loadout.guns[pvId][k]=val;saveLoadout();rebuildPreview();renderArmory()},(k==='skin'&&SKINS[val].fx?'fx':'')+(lk?' lk':'')))}
    box.append(lb,cs);sl.append(box)}
}
$('aEquip').addEventListener('click',()=>{if(pvId==='g17'||pvId==='knife'||!gunUnlocked(pvId))return;loadout.primary=pvId;saveLoadout();renderArmory()});
canvas.addEventListener('pointerdown',e=>{if(state==='armory'){pvDrag=e.clientX;pvSpin=0}});
addEventListener('pointermove',e=>{if(state==='armory'&&pvDrag!==null){pvRot+=(e.clientX-pvDrag)*.01;pvDrag=e.clientX}});
addEventListener('pointerup',()=>{pvDrag=null});
function renderPreview(dt){if(pvGun&&pvGun.P.tick)pvGun.P.tick(dt,performance.now()/1000);pvRot+=pvSpin*dt*.5;pvHold.rotation.set(.12,-PI/2+Math.sin(pvRot)*.75,0);
  const aw=document.querySelector('.aside').getBoundingClientRect().width;const halfW=Math.tan(15*PI/180)*1.6*pvCam.aspect;pvHold.position.set(-(aw/innerWidth)*halfW,-.01,0);
  renderer.setRenderTarget(null);renderer.clear();renderer.render(pvScene,pvCam)}

/* ---------------- update ---------------- */
const fwd=new V3(),rgt=new V3(),wish=new V3();
let leanT=0,leanTouch=0;const leanV=new V3(),leanO=new V3();
function leanTarget(){if(state!=='play'||sprintT>.5)return 0;const k=(keys.KeyE?1:0)-(keys.KeyQ?1:0);return k||leanTouch}
function updatePlayer(dt){
  // look
  const sens=(IS_TOUCH?.0042:.0022)*settings.look;let adsMul=lerp(1,(W.scope?.3:.62)*settings.adsLook/.8,adsT);
  const as=(IS_TOUCH&&settings.assist&&P.alive)?assistTarget():null;
  if(as){adsMul*=lerp(1,.5,clamp(1-as.ang/as.rad,0,1));if(input.fire||adsOn()){const k=Math.min(1,(adsOn()?4:2.6)*dt);P.yaw+=as.ey*k;P.pitch+=as.ep*k}}
  P.yaw-=mdx*sens*adsMul;P.pitch-=mdy*sens*adsMul;
  if(gyroOn&&settings.gyro){const k=PI/180*settings.gyroSens*lerp(1,.75,adsT);const u=Math.abs(gyroRate.u)<.7?0:gyroRate.u,r=Math.abs(gyroRate.r)<.7?0:gyroRate.r;P.yaw+=u*k*dt;P.pitch+=r*k*dt*(settings.invY?-1:1)}P.pitch=clamp(P.pitch,-1.45,1.45);
  mvx=lerp(mvx,mdx/Math.max(dt,1e-3),1-Math.exp(-14*dt));mvy=lerp(mvy,mdy/Math.max(dt,1e-3),1-Math.exp(-14*dt));mdx=mdy=0;
  P.punch*=Math.exp(-5.5*dt);
  // move input
  let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz-=1;if(keys.KeyS||keys.ArrowDown)iz+=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
  ix+=input.mx;iz+=input.mz;const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}
  noSprint=Math.max(0,noSprint-dt);const wantSprint=(keys.ShiftLeft||keys.ShiftRight||input.sprint)&&iz<-.5&&!adsOn()&&P.crouch<.5&&noSprint<=0&&!input.fire;
  const crouching=input.crouchToggle;P.crouch=lerp(P.crouch,crouching?1:0,1-Math.exp(-10*dt));
  const maxV=wantSprint?6.6:P.crouch>.5?2.3:adsOn()?2.7:4.3;
  fwd.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));rgt.set(Math.cos(P.yaw),0,-Math.sin(P.yaw));
  wish.set(0,0,0).addScaledVector(fwd,-iz).addScaledVector(rgt,ix).multiplyScalar(maxV);
  const acc=P.onGround?(il>0?14:10):2.5;
  P.vel.x=lerp(P.vel.x,wish.x,1-Math.exp(-acc*dt));P.vel.z=lerp(P.vel.z,wish.z,1-Math.exp(-acc*dt));
  if(input.jump&&P.onGround&&P.crouch<.5){P.vel.y=5.3;P.onGround=false;landP.v.y-=.5;SFX.step()}input.jump=false;
  P.vel.y-=16*dt;
  P.pos.x+=P.vel.x*dt;P.pos.z+=P.vel.z*dt;
  pushCircle(P.pos,.34,P.pos.y,eyeH()+.1,.42);
  P.pos.y+=P.vel.y*dt;
  const gnd=groundAt(P.pos.x,P.pos.z,.34,P.pos.y,.42);
  if(P.pos.y<=gnd){if(!P.onGround&&P.vel.y<-2.5){const v=-P.vel.y;landP.v.y-=v*.09;camLand.v.y-=v*.12;SFX.land(v)}if(gnd-P.pos.y>.05&&P.onGround){/*step up*/camLand.v.y-=.4}P.pos.y=gnd;P.vel.y=0;P.onGround=true}else if(P.pos.y>gnd+.05){P.onGround=false}
  // head bump
  sprintT=lerp(sprintT,wantSprint&&Math.hypot(P.vel.x,P.vel.z)>3?1:0,1-Math.exp(-9*dt));
  // regen
  if(P.alive&&time-P.lastHurt>4&&P.health<100){P.health=Math.min(100,P.health+14*dt);updHud()}
}
function assistTarget(){const rad=adsT>.5?.09:.12;let best=null;const ex=P.pos.x,ey=P.pos.y+eyeH(),ez=P.pos.z;
  for(const b of bots){if(!b.alive)continue;const dx=b.pos.x-ex,dy=1.25-ey,dz=b.pos.z-ez,hd=Math.hypot(dx,dz);if(hd>34||hd<1)continue;
    const yw=Math.atan2(-dx,-dz),pt=Math.atan2(dy,hd);const eyw=((yw-P.yaw+PI*3)%(PI*2))-PI,ep=pt-(P.pitch+P.punch);const ang=Math.hypot(eyw,ep);const r=rad*clamp(8/hd,.5,1.6);
    if(ang<r&&(!best||ang/r<best.ang/best.rad)){best={ey:eyw,ep,ang,rad:r,b}}}
  if(best&&!los(_a.set(ex,ey,ez),_b.set(best.b.pos.x,1.25,best.b.pos.z)))return null;return best}
function adsOn(){return W.kind!=='knife'&&(input.ads||input.adsToggle)&&!(anim&&animKind!=='inspect')&&!switching&&state==='play'}

const vPos=new V3(),vRot=new V3(),tgt=new V3();
function updateViewmodel(dt){
  const w=W;
  // ads blend
  adsT=lerp(adsT,adsOn()&&sprintT<.3?1:0,1-Math.exp(-(adsOn()?13*w.adsSpeed:10)*dt));const ae=smooth(clamp(adsT,0,1));
  // base pose
  vPos.lerpVectors(w.hip,w.ads,ae);vRot.set(lerp(w.hipR.x,w.adsR.x,ae),lerp(w.hipR.y,w.adsR.y,ae),lerp(w.hipR.z,w.adsR.z,ae));
  const se=smooth(clamp(sprintT,0,1));vPos.lerp(w.sprint,se);vRot.x=lerp(vRot.x,w.sprintR.x,se);vRot.y=lerp(vRot.y,w.sprintR.y,se);vRot.z=lerp(vRot.z,w.sprintR.z,se);
  // crouch: tuck slightly
  vPos.y+=P.crouch*.008*(1-ae);vRot.z+=P.crouch*.06*(1-ae);
  // bob (footstep-locked)
  const hs=Math.hypot(P.vel.x,P.vel.z);const moving=P.onGround?clamp(hs/4.3,0,1.6):0;
  bobAmp=lerp(bobAmp,moving,1-Math.exp(-8*dt));
  bobPhase+=dt*(hs*1.55+.0)*(P.onGround?1:.2);
  const si=Math.floor(bobPhase/PI);if(si!==lastStepIdx){lastStepIdx=si;if(P.onGround&&hs>1.2&&P.crouch<.6)SFX.step()}
  const ba=bobAmp*(1-ae*.86)*(1+se*.9)/(w.mass>.8?1:1.15);
  const sx=Math.sin(bobPhase),sy=Math.cos(bobPhase*2);
  vPos.x+=sx*.011*ba;vPos.y+=(sy-1)*.5*.012*ba-se*.004;vRot.z+=sx*.022*ba;vRot.y+=sx*.012*ba;vRot.x+=(sy-1)*.5*.012*ba;
  // breathing / idle
  breath+=dt;const br=(1-bobAmp*.7)*(lerp(1,.45,ae));vPos.y+=Math.sin(breath*1.7)*.0016*br;vPos.x+=Math.sin(breath*.85)*.0009*br;vRot.x+=Math.sin(breath*1.7+.7)*.004*br;vRot.y+=Math.sin(breath*.85+.3)*.003*br;
  // mouse sway (spring lag)
  swayR.k=w.swayK;swayR.d=w.swayD;swayP.k=w.swayK;swayP.d=w.swayD;
  const sk=lerp(1,.28,ae)*(IS_TOUCH?.6:1);
  tgt.set(clamp(mvy*.00009,-.09,.09)*sk,clamp(mvx*.00011,-.12,.12)*sk,clamp(mvx*.00014,-.14,.14)*sk);swayR.step(tgt,dt);
  tgt.set(clamp(-mvx*.000012,-.02,.02)*sk,clamp(mvy*.000012,-.015,.015)*sk,0);swayP.step(tgt,dt);
  // movement lean (local velocity)
  const lx=P.vel.x*Math.cos(P.yaw)-P.vel.z*Math.sin(P.yaw),lz=P.vel.x*Math.sin(P.yaw)+P.vel.z*Math.cos(P.yaw);
  vRot.z+=-lx*.012*(1-ae*.6);vPos.x+=-lx*.0018*(1-ae);vPos.z+=lz*.0025*(1-ae);
  // air
  if(!P.onGround){vPos.y+=clamp(-P.vel.y*.003,-.015,.02);vRot.x+=clamp(P.vel.y*.006,-.05,.05)}
  // recoil springs
  recP.step(ZERO,dt);recR.step(ZERO,dt);landP.step(ZERO,dt);
  // equip / switch
  if(switching){tgt.set(0,-.32,.06);equipP.step(tgt,dt);_a.set(-1.1,.25,0);equipR.step(_a,dt);if(equipP.x.y<-.2){wi=pendingWeapon;W=WEAPONS[wi];mountWeapon();updAmmo();switching=0;equipP.x.set(0,0,0);equipP.v.set(0,0,0);equipR.x.set(0,0,0);equipR.v.set(0,0,0);if(W.ammo>0){if(W.kind==='bolt')W.chambered=true;if(W.kind==='pump')W.needPump=false}stopShell=false;startAnim(drawAnim(W),'draw')}}
  else{equipP.step(ZERO,dt);equipR.step(ZERO,dt)}
  // timeline
  if(cycleT>0){cycleT-=dt;if(cycleT<=0&&!anim&&!switching){startAnim(W.kind==='bolt'?boltCycle(W):pumpCycle(W),W.kind==='bolt'?'bolt':'pump')}else if(cycleT<=0)cycleT=.05}
  let lhP=null,lhR=null,rhP=null,rhR=null,shellOn=false,boltR=0,bz=0,pump=0;const W2=W;let magOff=null,magHidden=false,ch=0,sl=W2.slideLocked?.032:0;
  if(anim){animT+=dt;const a=anim;for(const [t,fn]of a.ev){if(animT>=t&&!a._fired.has(t)){a._fired.add(t);fn()}}
    const gp=sample(a.gp,animT),gr=sample(a.gr,animT);if(gp){vPos.x+=gp[0];vPos.y+=gp[1];vPos.z+=gp[2]}if(gr){vRot.x+=gr[0];vRot.y+=gr[1];vRot.z+=gr[2]}
    lhP=sample(a.lh,animT);lhR=sample(a.lhr,animT);rhP=sample(a.rh,animT);rhR=sample(a.rhr,animT);
    if(a.ch)ch=sample(a.ch,animT);if(a.sl)sl=sample(a.sl,animT);if(a.br)boltR=sample(a.br,animT);if(a.bz)bz=sample(a.bz,animT);if(a.pump)pump=sample(a.pump,animT);
    if(a.shellAttach&&animT>=a.shellAttach[0]&&animT<a.shellAttach[1])shellOn=true;
    if(a.magHidden&&animT>=a.magHidden[0]&&animT<a.magHidden[1])magHidden=true;
    if(a.magAttach&&lhP&&animT>=a.magAttach[0]&&animT<a.magAttach[1])magOff=[lhP[0]-a.grab[0],lhP[1]-a.grab[1],lhP[2]-a.grab[2]];
    if(animT>=a.dur){const k=animKind;anim=null;
      if(k==='shell'){if(W.ammo<W.mag&&W.res>0&&!stopShell&&state==='play')startAnim(shellLoad(W,false),'shell');else startAnim(shellFinish(W),'shellEnd')}
      else if(k==='shellEnd'&&W.needPump&&W.ammo>0)startAnim(pumpCycle(W),'pump')}}
  // compose
  vPos.add(swayP.x).add(recP.x).add(equipP.x).add(landP.x);
  vRot.add(swayR.x).add(recR.x).add(equipR.x);
  vPos.x+=shake*rand(-.002,.002);vPos.y+=shake*rand(-.002,.002);
  const lh1=1-ae;vmRoot.position.copy(vPos);vmRoot.position.x+=leanT*.012*lh1;vmRoot.rotation.set(vRot.x,vRot.y,vRot.z-leanT*.09*lh1,'YXZ');vmCam.rotation.z=leanT*.11*ae;
  // parts
  const Pp=W2.P;if(Pp.tick)Pp.tick(dt,time);
  if(Pp.dust){boltT=Math.max(0,boltT-dt);Pp.bolt.position.z=-.006+(boltT>0?Math.sin((1-boltT/.05)*PI)*.02:0)}
  if(Pp.ch)Pp.ch.position.copy(Pp.chRest).addScaledVector(Pp.chAxis,ch);
  if(Pp.slide){slideT=Math.max(0,slideT-dt);const blow=slideT>0?Math.sin((1-slideT/.07)*PI)*.034:0;Pp.slide.position.z=Math.max(blow,sl)}
  if(W2.kind==='bolt'){Pp.bolt.rotation.z=boltR;Pp.bolt.position.z=Pp.boltRest.z+bz}
  if(Pp.pump)Pp.pump.position.z=Pp.pumpRest.z+pump;
  shellMesh.visible=shellOn;
  if(Pp.mag){Pp.mag.visible=!magHidden;Pp.mag.position.copy(Pp.magSeat);if(magOff)Pp.mag.position.add(_a.set(magOff[0],magOff[1],magOff[2]))}
  // hands
  const lh=W2.lh;
  if(lhP)leftHand.position.set(lhP[0],lhP[1],lhP[2]);else leftHand.position.copy(lh.p);
  if(lhR)leftHand.rotation.set(lhR[0],lhR[1],lhR[2]);else leftHand.rotation.copy(lh.r);
  // arms: from wrist (hand local) to elbow to shoulder, in gun-local -> vmRoot local
  if(rhP)rightHand.position.set(rhP[0],rhP[1],rhP[2]);else rightHand.position.copy(W2.rh.p);
  if(rhR)rightHand.rotation.set(rhR[0],rhR[1],rhR[2]);else rightHand.rotation.copy(W2.rh.r);
  limbs(rightHand,rhP?{e:_lhE(W2.rh,rhP),s:W2.rh.s}:W2.rh,rArm);limbs(leftHand,lhP?{e:_lhE(lh,lhP),s:lh.s}:lh,lArm);
  // puff
  puffT+=dt;Pp.muzzle.getWorldPosition(_a);puff.position.copy(_a);mflashT+=dt;mflash.position.copy(_a);mflash.material.opacity=Math.max(0,.9*(1-mflashT/.05));const fs=.035+mflashT*.4;mflash.scale.set(fs,fs,1);puff.material.opacity=Math.max(0,.35*(1-puffT/.14));const ps=.03+puffT*.5;puff.scale.set(ps,ps,1);
  vflash.position.copy(_a);vflash.intensity=Math.max(0,vflash.intensity-dt*14);
  // laser & flashlight (world space, zeroed to the crosshair)
  const showBeam=!!Pp.laser&&state!=='menu'&&sprintT<.5&&!switching&&!(W2.scope&&adsT>.8);
  if(showBeam){Pp.laser.getWorldPosition(_b);const vd=_b.length();_b.project(vmCam);_c.set(_b.x,_b.y,.5).unproject(camera).sub(camera.position).normalize();const o=laserO.copy(camera.position).addScaledVector(_c,Math.min(vd,.6));
    camera.getWorldDirection(_c);let t=rayWorld(camera.position,_c,60);if(!isFinite(t))t=60;for(const b of bots){if(!b.alive)continue;for(const[h,r]of b.hitSpheres()){const tt=segSphere(camera.position,_c,t,_e.set(b.pos.x,h,b.pos.z),r);if(tt<t)t=tt}}
    const hp=_e.copy(camera.position).addScaledVector(_c,t-.02);beam.position.copy(o);beam.lookAt(hp);beam.scale.set(1,1,o.distanceTo(hp));ldot.position.copy(hp);ldot.scale.setScalar(.03+t*.004)}
  beam.visible=ldot.visible=showBeam;
  if(Pp.light&&state!=='menu'){camera.getWorldDirection(_c);torch.position.copy(camera.position).addScaledVector(rgt,.12).add(_b.set(0,-.1,0));torch.target.position.copy(camera.position).addScaledVector(_c,10);torch.intensity=sprintT>.5?1.2:3.2}else torch.intensity=0;
  const scoped=W2.scope&&adsT>.86&&state==='play';$('scope').style.display=scoped?'block':'none';vmScene.visible=!scoped;
  for(let i=fallingMags.length-1;i>=0;i--){const f=fallingMags[i];f.t+=dt;f.v.y-=6*dt;f.o.position.addScaledVector(f.v,dt);f.o.rotation.x+=f.w.x*dt;f.o.rotation.z+=f.w.z*dt;if(f.t>1){vmScene.remove(f.o);fallingMags.splice(i,1)}}
}
const _e=new V3(),laserO=new V3();
function _lhE(lh,p){// elbow follows hand when it moves far (reload)
  return new V3(lh.e.x+(p[0]-lh.p.x)*.55,lh.e.y+(p[1]-lh.p.y)*.6,lh.e.z+(p[2]-lh.p.z)*.4)}
const wristW=new V3(),elbW=new V3(),shW=new V3();
function limbs(hand,cfg,arm){
  hand.updateMatrix();wristW.copy(hand.userData.wrist).applyMatrix4(hand.matrix);// gun-local
  const root=W.P.root;root.updateMatrix();
  wristW.applyMatrix4(root.matrix);elbW.copy(cfg.e).applyMatrix4(root.matrix);shW.copy(cfg.s).applyMatrix4(root.matrix);
  placeLimb(arm.fa,wristW,elbW);placeLimb(arm.ua,elbW,shW);
}

function updateCamera(dt){
  camKick.step(ZERO,dt);camLand.step(ZERO,dt);
  shake=Math.max(0,shake-dt*3.2);
  const hs=Math.hypot(P.vel.x,P.vel.z);const ba=bobAmp*(1-adsT*.7)*(1+sprintT*.5);
  const bobY=-Math.abs(Math.sin(bobPhase))*.032*ba+.016*ba;const bobX=Math.sin(bobPhase)*.012*ba;
  camera.position.set(P.pos.x+rgt.x*bobX,P.pos.y+eyeH()+bobY+camLand.x.y,P.pos.z+rgt.z*bobX);
  leanT=lerp(leanT,leanTarget(),1-Math.exp(-10*dt));
  if(Math.abs(leanT)>.002){const sg=Math.sign(leanT);leanO.copy(camera.position);leanV.set(rgt.x*sg,0,rgt.z*sg);let d=Math.abs(leanT)*.34;const t=rayWorld(leanO,leanV,d+.25);if(isFinite(t))d=Math.max(0,Math.min(d,t-.25));
    camera.position.addScaledVector(leanV,d);camera.position.y-=Math.abs(leanT)*.045}
  const lx=P.vel.x*Math.cos(P.yaw)-P.vel.z*Math.sin(P.yaw);
  camera.rotation.set(P.pitch+P.punch+camKick.x.x*.6+shake*rand(-.006,.006),P.yaw+camKick.x.y*.3+shake*rand(-.006,.006),-lx*.0035+Math.sin(bobPhase)*.0035*ba+camKick.x.z*.05-leanT*.16);
  const fovT=lerp(75,W.adsFov,smooth(clamp(adsT,0,1)))+sprintT*5;if(Math.abs(camera.fov-fovT)>.01){camera.fov=fovT;camera.updateProjectionMatrix()}
  sun.target.position.set(0,0,0);
}

function updateBBs(dt){
  const pe=_b;
  for(const b of bbs){if(!b.on)continue;b.life-=dt;if(b.life<=0){b.on=false;b.m.visible=b.tr.visible=false;continue}
    const steps=Math.ceil(b.v.length()*dt/1.2);const h=dt/steps;
    for(let s=0;s<steps&&b.on;s++){
      b.v.y-=G_BB*(b.dead?3:1)*h;const l=b.v.length()*h;_a.copy(b.v).normalize();
      let t=rayWorld(b.p,_a,l),hitBot=null,head=false,hitP=false;const nrm=_c.copy(rayN);
      if(!b.dead){
        if(b.owner===0){for(const bt of bots){if(!bt.alive)continue;if(Math.abs(bt.pos.x-b.p.x)>3+l||Math.abs(bt.pos.z-b.p.z)>3+l)continue;for(const[hy,r,isH]of bt.hitSpheres()){const tt=segSphere(b.p,_a,Math.min(t,l),_d.set(bt.pos.x,hy,bt.pos.z),r);if(tt<t){t=tt;hitBot=bt;head=!!isH}}}}
        else if(P.alive){for(const[hy,r]of[[eyeH()-.05,.2],[eyeH()-.45,.3],[.5,.28]]){const tt=segSphere(b.p,_a,Math.min(t,l),_d.set(P.pos.x,P.pos.y+hy,P.pos.z),r);if(tt<t){t=tt;hitP=true}}
          if(!b.whiz&&!hitP){_d.set(P.pos.x,P.pos.y+eyeH(),P.pos.z);if(_d.distanceTo(b.p)<1.6){b.whiz=true;const rel=Math.atan2(b.p.x-P.pos.x,b.p.z-P.pos.z);SFX.whiz(-Math.sin(rel-P.yaw)*.8)}}}
      }
      if(t<=l){b.p.addScaledVector(_a,t);
        if(hitBot){const kill=hitBot.damage(head?100:b.dmg,head);if(kill){feed(head?'ยิงหัว! บอทออกจากเกม':'บอทโดนยิงออก');killBadge(head)}score+=kill?(head?150:100):10;hitMarker(kill);if(kill){SFX.kill(head,streak);onBotKill(hitBot,head,false)}else SFX.hit();burst(b.p,5,_a.clone().negate(),false);b.on=false;b.m.visible=b.tr.visible=false;updHud();break}
        if(hitP){hurtPlayer(6+Math.min(round,8)*.5,b.p);b.on=false;b.m.visible=b.tr.visible=false;break}
        // surface: bounce
        burst(b.p,b.dead?1:4,nrm,false);if(!b.dead){decal(b.p,nrm);dustPuff(b.p);const d=b.p.distanceTo(camera.position);if(d<25){const rel=Math.atan2(b.p.x-P.pos.x,b.p.z-P.pos.z);SFX.impact(-Math.sin(rel-P.yaw)*.6,d)}}
        const vn=b.v.dot(nrm);b.v.addScaledVector(nrm,-2*vn).multiplyScalar(b.dead?.35:.18);b.v.x+=rand(-.4,.4);b.v.z+=rand(-.4,.4);b.p.addScaledVector(nrm,.01);b.dead=true;if(b.v.length()<.6){b.on=false;b.m.visible=b.tr.visible=false}break}
      b.p.addScaledVector(_a,l);b.trav+=l;
    }
    if(!b.on)continue;
    b.m.position.copy(b.p);
    const sp=b.v.length();const tl=b.dead?0:Math.min(b.trav,sp*.028);
    if(tl>.02){b.tr.visible=true;b.tr.position.copy(b.p);b.tr.lookAt(_a.copy(b.p).sub(b.v));b.tr.scale.set(1,1,tl)}else b.tr.visible=false;
  }
}
function updateFx(dt){
  for(let k=0;k<PN;k++){if(pLife[k]<=0)continue;pLife[k]-=dt;if(pLife[k]<=0){pPos[k*3+1]=-999;continue}pVel[k*3+1]-=9.8*dt;pPos[k*3]+=pVel[k*3]*dt;pPos[k*3+1]+=pVel[k*3+1]*dt;pPos[k*3+2]+=pVel[k*3+2]*dt;if(pPos[k*3+1]<0){pPos[k*3+1]=0;pVel[k*3+1]*=-.3;pVel[k*3]*=.5;pVel[k*3+2]*=.5}}
  pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;
  for(const q of puffs){if(q.t>=1){q.s.material.opacity=0;continue}q.t+=dt*2.2;q.s.material.opacity=.32*(1-q.t);const s=.08+q.t*.35;q.s.scale.set(s,s,1);q.s.position.y+=dt*.1}
  worldFlash.intensity=Math.max(0,worldFlash.intensity-dt*20);
  const dp=dustGeo.attributes.position.array;for(let i=0;i<DN;i++){dp[i*3]+=Math.sin(time*.3+i)*.02*dt;dp[i*3+1]+=Math.sin(time*.21+i*1.7)*.03*dt;dp[i*3+2]+=Math.cos(time*.27+i)*.02*dt}dustGeo.attributes.position.needsUpdate=true;
}
function updateHudFx(dt){
  hitT=Math.max(0,hitT-dt);hud.hit.style.opacity=hitT>0?1:0;hud.hit.style.transform='scale('+(1+hitT*1.2)+')';
  dmgT=Math.max(0,dmgT-dt*.9);hud.dmg.style.opacity=dmgT;
  hud.vig.style.opacity=Math.max((1-P.health/100)*.8,shake*.3);
  bloom=Math.max(0,bloom-dt*(input.fire?1.2:3));
  const hs=Math.hypot(P.vel.x,P.vel.z);const gap=6+bloom*14+Math.min(hs,6)*1.8+(P.onGround?0:10)+(W.kind==='pistol'?-1:W.pellets>1?10:0);
  const xi=hud.xi;xi[0].style.top=(-gap-9)+'px';xi[1].style.top=gap+'px';xi[2].style.left=(-gap-9)+'px';xi[3].style.left=gap+'px';
  hud.xh.style.opacity=adsT>.3||sprintT>.5||anim&&animKind!=='inspect'?0:.9;
  if(msgTimer>0){msgTimer-=dt;if(msgTimer<=0)hud.msg.style.opacity=0}
}
function checkRound(){if(roundTimer<=0&&state==='play'&&missionCleared()){roundTimer=3.5;score+=round*50;endRoundSummary();updHud()}}

/* ---------------- loop ---------------- */
let last=performance.now(),menuYaw=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)||0;last=now;SKIN_T.value=(now/1000)%1000;
  if(state==='play'){time+=dt;
    if(input.fire||input.firePressed){fireCd-=0;}
    fireCd-=dt;if(fireCd<=0&&(W.auto?input.fire:input.firePressed))fire();input.firePressed=false;
    updatePlayer(dt);
    for(const b of bots)b.update(dt);bots=bots.filter(b=>!b.gone);updateModes(dt);
    if(roundTimer>0){roundTimer-=dt;if(roundTimer<=0){round++;for(const w of WEAPONS){w.res=w.reserve}P.health=100;updAmmo();spawnRound()}}
    updateBBs(dt);
  }else if(state==='menu'){menuYaw+=dt*.05;P.yaw=Math.sin(menuYaw)*.6;P.pitch=-.05;mvx*=.9;mvy*=.9}
  else if(state==='dead'){time+=dt;for(const b of bots)b.update(dt);updateBBs(dt);P.pitch=lerp(P.pitch,.5,.02)}
  if(state==='armory'){renderPreview(dt);if(!window.__TEST__)requestAnimationFrame(frame);return}
  if(state!=='paused'){updateFx(dt);updateViewmodel(dt);updateCamera(dt);updateHudFx(dt)}
  if(state==='dead')camera.position.y=lerp(camera.position.y,.4,.05);
  renderFrame(state!=='dead'&&vmScene.visible);
  if(!window.__TEST__)requestAnimationFrame(frame);
}
/* ---------------- post-processing: HDR target, soft bloom, ACES, vignette, grain (high quality only) ---------------- */
const POST={on:false,ok:true,rt:null,lv:[],q:null,cam:null,m:{},checked:false};
function postSize(){return[Math.max(1,Math.floor(innerWidth*renderer.getPixelRatio())),Math.max(1,Math.floor(innerHeight*renderer.getPixelRatio()))]}
function postInit(){
  if(POST.rt||!POST.ok)return!!POST.rt;
  try{
    if(!renderer.capabilities||!renderer.capabilities.isWebGL2){POST.ok=false;return false}
    const[w,h]=postSize();const o={type:THREE.HalfFloatType,depthBuffer:false};
    POST.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4});
    for(let i=0;i<4;i++){const s=2<<i;POST.lv.push([new THREE.WebGLRenderTarget(Math.max(1,w/s|0),Math.max(1,h/s|0),o),new THREE.WebGLRenderTarget(Math.max(1,w/s|0),Math.max(1,h/s|0),o)])}
    POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));POST.q.frustumCulled=false;POST.sc=new THREE.Scene();POST.sc.add(POST.q);
    const V='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    POST.m.bright=new THREE.ShaderMaterial({uniforms:{t:{value:null},thr:{value:1.05}},vertexShader:V,depthTest:false,depthWrite:false,
      fragmentShader:'uniform sampler2D t;uniform float thr;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(max(c.r,c.g),c.b);float k=smoothstep(thr,thr*2.2,l);gl_FragColor=vec4(min(c*k,vec3(12.)),1.);}'});
    POST.m.blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:V,depthTest:false,depthWrite:false,
      fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}'});
    POST.m.comp=new THREE.ShaderMaterial({uniforms:{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},ex:{value:1.15},bs:{value:.22},tm:{value:0}},vertexShader:V,depthTest:false,depthWrite:false,
      fragmentShader:`uniform sampler2D t,b0,b1,b2,b3;uniform float ex,bs,tm;varying vec2 vUv;
vec3 rrt(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
vec3 aces(vec3 c){mat3 im=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));mat3 om=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));c*=ex/0.6;c=im*c;c=rrt(c);c=om*c;return clamp(c,0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(t,vUv).rgb;vec3 b=texture2D(b0,vUv).rgb*.5+texture2D(b1,vUv).rgb*.3+texture2D(b2,vUv).rgb*.25+texture2D(b3,vUv).rgb*.2;
c+=b*bs;c=aces(c);vec2 q=vUv-.5;c*=1.-dot(q,q)*.55;
c=mix(c,c*c*(3.-2.*c),.12);c=pow(c,vec3(1./2.2));c+=(h(vUv*731.+tm)-.5)*.018;gl_FragColor=vec4(c,1.);}`});
    return true}catch(e){POST.ok=false;POST.rt=null;return false}}
function postResize(){if(!POST.rt)return;const[w,h]=postSize();POST.rt.setSize(w,h);POST.lv.forEach((p,i)=>{const s=2<<i;p[0].setSize(Math.max(1,w/s|0),Math.max(1,h/s|0));p[1].setSize(Math.max(1,w/s|0),Math.max(1,h/s|0))})}
function postPass(mat,target){POST.q.material=mat;renderer.setRenderTarget(target);renderer.render(POST.sc,POST.cam)}
function renderFrame(withVm){
  const use=POST.ok&&(settings.qual==='ultra'||(settings.qual==='high'&&!IS_TOUCH))&&postInit();
  if(!use){renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);if(withVm){renderer.clearDepth();renderer.render(vmScene,vmCam)}return}
  renderer.setRenderTarget(POST.rt);renderer.clear();renderer.render(scene,camera);if(withVm){renderer.clearDepth();renderer.render(vmScene,vmCam)}
  let src=POST.rt.texture;POST.m.bright.uniforms.t.value=src;postPass(POST.m.bright,POST.lv[0][0]);
  for(let i=0;i<4;i++){const[A,B]=POST.lv[i];if(i>0){POST.m.blur.uniforms.t.value=POST.lv[i-1][0].texture;POST.m.blur.uniforms.d.value.set(0,0);postPass(POST.m.blur,A)}
    POST.m.blur.uniforms.t.value=A.texture;POST.m.blur.uniforms.d.value.set(1/A.width,0);postPass(POST.m.blur,B);
    POST.m.blur.uniforms.t.value=B.texture;POST.m.blur.uniforms.d.value.set(0,1/A.height);postPass(POST.m.blur,A)}
  const U=POST.m.comp.uniforms;U.t.value=POST.rt.texture;U.b0.value=POST.lv[0][0].texture;U.b1.value=POST.lv[1][0].texture;U.b2.value=POST.lv[2][0].texture;U.b3.value=POST.lv[3][0].texture;U.ex.value=renderer.toneMappingExposure;U.tm.value=(time*60)%1000;
  postPass(POST.m.comp,null);
  if(!POST.checked){POST.checked=true;try{for(const k in POST.m){const p=renderer.properties.get(POST.m[k]).currentProgram;if(p&&p.diagnostics&&p.diagnostics.runnable===false){POST.ok=false;console.warn('post disabled')}}}catch(e){}}}

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);postResize();camera.aspect=vmCam.aspect=pvCam.aspect=w/h;camera.updateProjectionMatrix();vmCam.updateProjectionMatrix();pvCam.updateProjectionMatrix()}
function applyQuality(){const low=settings.qual==='low';POST.checked=false;renderer.setPixelRatio(low?1:Math.min(window.devicePixelRatio||1,IS_TOUCH?1.25:1.75));if(typeof postResize==='function')postResize();sun.castShadow=!low;dust.visible=!low;
  for(const g of glows)g.visible=!low;for(const m of shafts)m.visible=!low;for(const m of wets)m.visible=!low;aoGroup.visible=true;for(const l of lampSpots)l.intensity=low?1.6:2.6;
  const sm=IS_TOUCH?1536:4096;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}resize()}
addEventListener('resize',resize);
equipLoadout(false);applyQuality();updAmmo();updHud();menuInfo();
$('load').remove();$('start').hidden=false;
equipP.x.set(0,-.35,.05);equipR.x.set(-1.1,.2,0);
if(window.__TEST__){window.__G__={frame,begin,fire,reload,switchTo,inspect,keys,input,P,get bots(){return bots},get W(){return W},vmRoot,vmCam,camera,get WEAPONS(){return WEAPONS},loadout,openArmory,closeArmory,toMenu,equipLoadout,rightHand,leftHand,rArm,lArm,get state(){return state},get anim(){return anim},bbs,MIS,throwNade,explode,knifeAttack,PICKS,NADES,get PROG(){return PROG},get round(){return round},get nades(){return nadeCount},keysObj:keys}}
else requestAnimationFrame(frame);
})();
