/* ---------------- missions per round, ranks + XP, hand grenades, pickups ---------------- */
const XP_RANKS=[0,600,1500,3000,5000,8000,12000,17000,23000,30000];
const RANK_NAMES=['พลทหาร','สิบตรี','สิบโท','สิบเอก','จ่าสิบเอก','ร้อยตรี','ร้อยโท','ร้อยเอก','พันตรี','พันเอก'];
const UNLOCK={m4:0,mp5:1,wasp:1,ak:2,strider:3,m870:3,vsr:4,longbow:5};
let PROG={xp:0,own:[]};
try{const s=JSON.parse(localStorage.getItem('bbw-prog')||'null');if(s&&typeof s.xp==='number'){PROG=s;if(!Array.isArray(PROG.own))PROG.own=[]}else{PROG.own=[loadout.primary];localStorage.setItem('bbw-prog',JSON.stringify(PROG))}}catch(e){}
function saveProg(){try{localStorage.setItem('bbw-prog',JSON.stringify(PROG))}catch(e){}}
function rankOf(xp){let r=0;for(let i=0;i<XP_RANKS.length;i++)if(xp>=XP_RANKS[i])r=i;return r}
function gunUnlocked(id){return id==='g17'||UNLOCK[id]===undefined||rankOf(PROG.xp)>=UNLOCK[id]||PROG.own.includes(id)}
if(!gunUnlocked(loadout.primary)){loadout.primary='m4';saveLoadout()}

/* HUD pieces for this file (styles + elements) */
(()=>{const st=document.createElement('style');st.textContent=`
#obj{position:absolute;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);min-width:220px;max-width:min(380px,56vw);padding:7px 14px 9px;border-radius:10px;background:var(--panel);text-align:center;text-shadow:0 1px 2px #000;display:none}
#obj .t{font-size:13px;color:var(--acc);letter-spacing:.03em;font-weight:700}
#obj .d{font-size:15px;margin-top:1px}
#obj .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:6px;overflow:hidden;display:none}
#obj .bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .15s}
#obj.good .bar i{background:#47d16c}#obj.bad .bar i{background:#ff4a3a}
#objArr{position:absolute;left:50%;top:max(84px,calc(env(safe-area-inset-top) + 72px));width:26px;height:26px;margin-left:-13px;display:none;filter:drop-shadow(0 1px 2px #000)}
#useTip{position:absolute;left:0;right:0;top:62%;text-align:center;font-size:16px;font-weight:700;text-shadow:0 1px 3px #000;display:none}
#useRing{width:180px;height:6px;margin:6px auto 0;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden}#useRing i{display:block;height:100%;width:0;background:#47d16c}
#xpPop{position:absolute;left:50%;top:50%;margin-top:-74px;transform:translateX(-50%);font-size:15px;font-weight:700;color:#ffd34a;text-shadow:0 1px 3px #000;opacity:0;white-space:nowrap}
#xpPop.pop{animation:xpp 1s ease-out forwards}@keyframes xpp{0%{opacity:0;transform:translate(-50%,8px)}15%{opacity:1;transform:translate(-50%,0)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
#nadeN{font-size:13px;color:var(--dim);margin-top:2px}
#mRank{max-width:420px;margin:2px 0 6px}#mRank .rk{display:flex;justify-content:space-between;align-items:baseline;gap:10px}#mRank .rk b{font-size:18px}#mRank .rk span{font-size:13px;color:var(--dim)}
#mRank .xb{height:6px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:5px;overflow:hidden}#mRank .xb i{display:block;height:100%;background:var(--acc)}
#mRank small{display:block;margin-top:5px;font-size:13px;color:var(--dim)}
#bNade{width:52px;height:52px;font-size:11px;right:calc(204px + env(safe-area-inset-right));bottom:calc(112px + env(safe-area-inset-bottom))}
#bKnife{width:50px;height:50px;font-size:12px;right:calc(268px + env(safe-area-inset-right));bottom:calc(40px + env(safe-area-inset-bottom))}
#bUse{width:84px;height:84px;font-size:13px;left:50%;margin-left:-42px;bottom:calc(120px + env(safe-area-inset-bottom));display:none;background:rgba(40,150,70,.45);border-color:#6be08b}
#bUse.show{display:flex}
`;document.head.append(st);
  const h=$('hud');const mk=(tag,id,html)=>{const e=document.createElement(tag);e.id=id;if(html)e.innerHTML=html;h.append(e);return e};
  mk('div','obj','<div class="t"></div><div class="d"></div><div class="bar"><i></i></div>');
  mk('div','objArr','<svg viewBox="0 0 26 26"><path d="M13 2 L23 22 L13 17 L3 22 Z" fill="#ff7a1a" stroke="#000" stroke-opacity=".4"/></svg>');
  mk('div','useTip','<span></span><div id="useRing"><i></i></div>');mk('div','xpPop');
  const n=document.createElement('div');n.id='nadeN';$('ammobox').append(n);
  const tc=$('touch');if(tc){for(const[id,html]of[['bNade','ระเบิด<br>มือ'],['bKnife','มีด'],['bUse','กดค้าง<br>กู้ระเบิด']]){const b=document.createElement('div');b.className='tb';b.id=id;b.innerHTML=html;tc.append(b)}}
  const mn=document.querySelector('#start .mnav');if(mn){const r=document.createElement('div');r.id='mRank';mn.after(r)}
  const sp=document.querySelector('#start .mwrap p');if(sp)sp.textContent='แต่ละรอบมีภารกิจต่างกัน กู้ระเบิด ยึดพื้นที่ ล้มบอส เก็บ XP เพื่อเลื่อนยศและปลดล็อกปืน';
})();

/* ---------------- XP ---------------- */
let gameXP=0,roundXP=0,xpPopT=0,xpPopN=0;
function addXP(n,why){if(n<=0)return;const before=rankOf(PROG.xp);PROG.xp+=n;gameXP+=n;roundXP+=n;saveProg();
  const now=performance.now();xpPopN=now-xpPopT<900?xpPopN+n:n;xpPopT=now;const e=$('xpPop');e.textContent='+'+xpPopN+' XP'+(why?' · '+why:'');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');
  const after=rankOf(PROG.xp);if(after>before){const g=Object.keys(UNLOCK).filter(k=>UNLOCK[k]===after);showMsg('เลื่อนยศเป็น '+RANK_NAMES[after]+'!',g.length?'ปลดล็อกปืน '+g.map(k=>GUNS[k].short).join(', ')+' ในคลังปืนแล้ว':'');SFX.rankUp&&SFX.rankUp();if(typeof feed==='function')feed('เลื่อนยศ: '+RANK_NAMES[after])}}
function menuRank(){const el=$('mRank');if(!el)return;const r=rankOf(PROG.xp),nx=XP_RANKS[r+1];const a=XP_RANKS[r];el.innerHTML='';
  const rk=document.createElement('div');rk.className='rk';const b=document.createElement('b');b.textContent='ยศ '+RANK_NAMES[r];const s=document.createElement('span');s.textContent=nx?('XP '+PROG.xp+' / '+nx):('XP '+PROG.xp+' · ยศสูงสุดแล้ว');rk.append(b,s);
  const xb=document.createElement('div');xb.className='xb';const i=document.createElement('i');i.style.width=(nx?clamp((PROG.xp-a)/(nx-a)*100,0,100):100)+'%';xb.append(i);
  const sm=document.createElement('small');const next=Object.keys(UNLOCK).filter(k=>UNLOCK[k]>r&&!PROG.own.includes(k)).sort((x,y)=>UNLOCK[x]-UNLOCK[y])[0];sm.textContent=next?('ปลดล็อกถัดไป: '+GUNS[next].short+' ที่ยศ'+RANK_NAMES[UNLOCK[next]]):'ปลดล็อกปืนครบทุกกระบอกแล้ว';
  el.append(rk,xb,sm)}

/* ---------------- missions ---------------- */
const MIS={kind:'elim',t:0,par:60,dmg:0,done:false,ok:false,failed:false,bomb:null,zone:null,prog:0,need:0,timer:0,reinf:0,reinfT:0,boss:null,uiT:0,beepT:0};
const MIS_NAME={elim:'เคลียร์โกดัง',bomb:'กู้ระเบิด',zone:'ยึดพื้นที่',boss:'ล้มบอส'};
function missionKind(r){if(r%5===0)return'boss';return['elim','bomb','zone'][(r-1)%3]}
function spawnBot(x,z,o){const b=new Bot(x,z,o);b.yaw=Math.atan2(-(P.pos.x-x),-(P.pos.z-z));bots.push(b);return b}
function farSpot(min){let best=null,bd=-1;for(let i=0;i<40;i++){const c=COVER[(Math.random()*COVER.length)|0];if(!c)break;const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);if(d>=min&&d<min+14&&Math.abs(c.x)<HX-3&&Math.abs(c.z)<HZ-3)return c.clone();if(d>bd){bd=d;best=c}}if(best)return best.clone();const[x,z]=freeSpot(min);return new V3(x,0,z)}
function clearMissionObjs(){if(MIS.bomb){scene.remove(MIS.bomb.g);MIS.bomb=null}if(MIS.zone){scene.remove(MIS.zone.g);MIS.zone=null}}
function startMission(){
  clearMissionObjs();const k=missionKind(round);Object.assign(MIS,{kind:k,t:0,dmg:0,done:false,ok:false,failed:false,prog:0,need:0,timer:0,reinf:0,reinfT:0,boss:null,uiT:0,beepT:0});roundXP=0;
  nadeCount=Math.max(nadeCount,2);updNade();
  let n;
  if(k==='elim'){n=Math.min(2+round,9);for(let i=0;i<n;i++){const[x,z]=freeSpot(17);spawnBot(x,z)}MIS.par=35+n*7;showMsg('รอบ '+round+' · '+MIS_NAME[k],'กำจัดบอท '+n+' ตัว')}
  else if(k==='bomb'){const p=farSpot(16);p.y=0;MIS.bomb=makeBomb(p);MIS.timer=70;MIS.need=4;n=Math.min(1+round,8);
    for(let i=0;i<n;i++){const[x,z]=i<Math.ceil(n/2)?[clamp(p.x+rand(-4,4),-HX+1.5,HX-1.5),clamp(p.z+rand(-4,4),-HZ+1.5,HZ-1.5)]:freeSpot(15);const b=spawnBot(x,z,i<Math.ceil(n/2)?{goal:p}:null);pushCircle(b.pos,.4,0,1.8,.35)}
    showMsg('รอบ '+round+' · '+MIS_NAME[k],'หาระเบิดแล้วกู้ภายใน 70 วินาที')}
  else if(k==='zone'){const p=farSpot(11);p.y=0;MIS.zone=makeZone(p,3.3);MIS.need=25;n=Math.min(1+round,6);for(let i=0;i<n;i++){const[x,z]=freeSpot(15);spawnBot(x,z,{goal:p,inZone:true})}
    showMsg('รอบ '+round+' · '+MIS_NAME[k],'ยืนในวงให้ครบ '+MIS.need+' วินาที')}
  else{const[x,z]=freeSpot(19);MIS.boss=spawnBot(x,z,{boss:true});n=Math.min(1+(round/2|0),5);for(let i=0;i<n;i++){const[a,c]=freeSpot(15);spawnBot(a,c)}n++;showMsg('รอบ '+round+' · '+MIS_NAME[k],'บอสเกราะหนา ยิงหัวหรือใช้ระเบิดมือ')}
  for(const b of bots)b.alert=k!=='elim';
  updHud();updObj(true)}
function missionCleared(){const alive=bots.some(b=>b.alive);if(MIS.kind==='bomb')return MIS.ok||(MIS.failed&&!alive);if(MIS.kind==='zone')return MIS.ok;return!alive}
function surrenderAll(){for(const b of bots)if(b.alive)b.die()}
function finishObjective(){if(MIS.done)return;MIS.done=MIS.ok=true;addXP(300,'ภารกิจสำเร็จ');surrenderAll();updHud();checkRound()}
function endRoundSummary(){let s=1;const ok=MIS.kind==='elim'||MIS.kind==='boss'?MIS.t<=MIS.par:MIS.ok;if(ok)s++;if(MIS.dmg<40)s++;addXP(round*40+s*50,'');
  const why=[ok?(MIS.kind==='elim'||MIS.kind==='boss'?'ทันเวลา':'ภารกิจสำเร็จ'):(MIS.failed?'ระเบิดทำงาน':'ช้ากว่าเวลา'),MIS.dmg<40?'โดนน้อย':'โดนหนัก'];
  showMsg('เคลียร์รอบ '+round+'  '+'★'.repeat(s)+'☆'.repeat(3-s),'+'+roundXP+' XP · '+why.join(' · '));$('obj').style.display='none';$('objArr').style.display='none';SFX.roundEnd&&SFX.roundEnd(s)}
function nearBomb(){const b=MIS.bomb;return!!(b&&!MIS.done&&!MIS.failed&&P.alive&&Math.hypot(P.pos.x-b.p.x,P.pos.z-b.p.z)<1.7)}

/* bomb + zone props */
function makeBomb(p){const g=new THREE.Group();g.position.copy(p);scene.add(g);
  const blk=S({color:0x23262a,roughness:.6}),olv=S({color:0x4b5139,roughness:.8}),wr=[0xd23a2a,0x2a7ad2,0xe0c030];
  const c=new THREE.Mesh(RBG(.34,.17,.24,.025),olv);c.position.y=.085;g.add(c);
  for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.3,12).rotateZ(PI/2),S({color:0x8a6a3a,roughness:.7}));t.position.set(0,.2,-.07+i*.07);g.add(t)}
  const pad=new THREE.Mesh(RBG(.14,.04,.1,.01),blk);pad.position.set(.06,.19,.0);g.add(pad);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.09,.04),new THREE.MeshBasicMaterial({color:0xff2a14,toneMapped:false}));scr.rotation.x=-PI/2;scr.position.set(.06,.211,0);g.add(scr);
  wr.forEach((c2,i)=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.07,.006,6,14,PI),S({color:c2,roughness:.5}));w.position.set(-.1+i*.03,.2,.09);w.rotation.y=PI/2;g.add(w)});
  const led=glowSprite(0xff2a14,.35);led.position.set(.06,.28,0);g.add(led);
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.45,1.6,48),new THREE.MeshBasicMaterial({color:0xff4a2a,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));ring.rotation.x=-PI/2;ring.position.y=.03;g.add(ring);
  if(!IS_TOUCH)g.traverse(o=>{if(o.isMesh&&o!==ring)o.castShadow=true});
  return{g,p:p.clone(),led,scr,ring}}
function makeZone(p,R){const g=new THREE.Group();g.position.copy(p);g.position.y=.03;scene.add(g);
  const m=new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(R-.14,R,64),m);ring.rotation.x=-PI/2;g.add(ring);
  const fm=m.clone();fm.opacity=.07;const fill=new THREE.Mesh(new THREE.CircleGeometry(R-.14,48),fm);fill.rotation.x=-PI/2;g.add(fill);
  const wm=m.clone();wm.opacity=.12;const wall=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.9,48,1,true),wm);wall.position.y=.45;g.add(wall);
  const pm=m.clone();pm.opacity=.0;const prog=new THREE.Mesh(new THREE.RingGeometry(R-.5,R-.22,64,1,0,.001),pm);prog.rotation.x=-PI/2;prog.position.y=.01;g.add(prog);
  return{g,p:p.clone(),R,m,fm,wm,pm,prog}}

/* objective HUD */
let objCache='';
function updObj(force){const o=$('obj');if(state!=='play'&&!force)return;
  let t='',d='',bar=-1,cls='',tgt=null;
  const alive=bots.filter(b=>b.alive);
  if(MIS.kind==='elim'){t='ภารกิจ: '+MIS_NAME.elim;d='เหลือ '+alive.length+' ตัว · '+Math.max(0,Math.ceil(MIS.par-MIS.t))+' วิ เพื่อดาวเวลา';if(alive.length&&alive.length<=2)tgt=nearestBot(alive)}
  else if(MIS.kind==='boss'){const b=MIS.boss;t='ภารกิจ: '+MIS_NAME.boss;d=b&&b.alive?('บอสเหลือพลัง '+Math.max(0,Math.ceil(b.hp/b.maxHp*100))+'% · บอทอื่น '+(alive.length-1)):('ล้มบอสแล้ว · เหลือ '+alive.length+' ตัว');bar=b?Math.max(0,b.hp/b.maxHp):0;cls='bad';tgt=b&&b.alive?b.pos:alive.length<=2&&alive.length?nearestBot(alive):null}
  else if(MIS.kind==='bomb'){t='ภารกิจ: '+MIS_NAME.bomb;if(MIS.failed){d='ระเบิดทำงานแล้ว · เคลียร์บอทที่เหลือ '+alive.length;cls='bad';if(alive.length<=2&&alive.length)tgt=nearestBot(alive)}
    else if(MIS.ok)d='กู้ระเบิดสำเร็จ';else{const dist=Math.hypot(P.pos.x-MIS.bomb.p.x,P.pos.z-MIS.bomb.p.z);d='ระเบิดทำงานใน '+Math.ceil(MIS.timer)+' วิ · ห่าง '+Math.round(dist)+' ม.';bar=MIS.prog>0?MIS.prog/MIS.need:MIS.timer/70;cls=MIS.prog>0?'good':MIS.timer<20?'bad':'';tgt=MIS.bomb.p}}
  else if(MIS.kind==='zone'){const z=MIS.zone;t='ภารกิจ: '+MIS_NAME.zone;const inside=z&&Math.hypot(P.pos.x-z.p.x,P.pos.z-z.p.z)<z.R;const cont=z&&alive.some(b=>Math.hypot(b.pos.x-z.p.x,b.pos.z-z.p.z)<z.R);
    d=MIS.ok?'ยึดพื้นที่สำเร็จ':inside?(cont?'มีศัตรูในวง ยิงไล่ออกก่อน':'กำลังยึด '+Math.floor(MIS.prog)+' / '+MIS.need+' วิ'):('ไปที่วงสีส้ม · ห่าง '+Math.round(Math.hypot(P.pos.x-z.p.x,P.pos.z-z.p.z))+' ม.');bar=MIS.prog/MIS.need;cls=inside&&!cont?'good':cont?'bad':'';if(!inside)tgt=z.p}
  const key=t+'|'+d+'|'+cls;if(key!==objCache||force){objCache=key;o.querySelector('.t').textContent=t;o.querySelector('.d').textContent=d;o.className=cls}
  o.style.display=MIS.done&&roundTimer>0?'none':'block';const bb=o.querySelector('.bar');bb.style.display=bar>=0?'block':'none';if(bar>=0)bb.firstChild.style.width=(clamp(bar,0,1)*100)+'%';
  const ar=$('objArr');if(tgt&&roundTimer<=0){const ang=Math.atan2(tgt.x-P.pos.x,tgt.z-P.pos.z);const rel=-(ang-P.yaw)+PI;ar.style.display='block';ar.style.transform='rotate('+rel+'rad)'}else ar.style.display='none'}
function nearestBot(list){let b=null,bd=1e9;for(const o of list){const d=Math.hypot(o.pos.x-P.pos.x,o.pos.z-P.pos.z);if(d<bd){bd=d;b=o}}return b?b.pos:null}

/* per-frame mission logic */
let useHeld=false;
function updateModes(dt){
  MIS.t+=dt;nadeCd=Math.max(0,nadeCd-dt);
  const tip=$('useTip');let showTip=false;
  if(MIS.kind==='bomb'&&MIS.bomb){const B=MIS.bomb;
    if(!MIS.ok&&!MIS.failed){MIS.timer-=dt;const rate=MIS.timer<10?.25:MIS.timer<25?.5:1;MIS.beepT-=dt;
      if(MIS.beepT<=0){MIS.beepT=rate;B.led.material.opacity=1;const d=Math.hypot(P.pos.x-B.p.x,P.pos.z-B.p.z);const rel=Math.atan2(B.p.x-P.pos.x,B.p.z-P.pos.z);tn(2100,2100,.07,'square',clamp(.22/(1+d*.12),.02,.2),clamp(-Math.sin(rel-P.yaw),-1,1)*.7)}
      B.led.material.opacity=Math.max(.15,B.led.material.opacity-dt*5);B.ring.material.opacity=.25+Math.sin(time*6)*.12;
      if(nearBomb()&&canAct()){showTip=true;const hold=keys.KeyF||useHeld;if(hold){MIS.prog+=dt;if(((MIS.prog*4)|0)!==(((MIS.prog-dt)*4)|0))SFX.click(0,1600+MIS.prog*300)}else MIS.prog=Math.max(0,MIS.prog-dt*2);
        tip.firstChild.textContent=hold?'กำลังกู้ระเบิด…':(IS_TOUCH?'กดปุ่มกู้ระเบิดค้างไว้':'กด F ค้างไว้เพื่อกู้ระเบิด');$('useRing').firstChild.style.width=(MIS.prog/MIS.need*100)+'%';
        if(MIS.prog>=MIS.need){B.led.material.color.set(0x30ff60);B.scr.material.color.set(0x30ff60);B.ring.visible=false;SFX.defused&&SFX.defused();feed('กู้ระเบิดสำเร็จ');finishObjective()}}
      else MIS.prog=Math.max(0,MIS.prog-dt*2);
      if(MIS.timer<=0){MIS.failed=true;MIS.done=true;MIS.prog=0;explode(new V3(B.p.x,.35,B.p.z),{R:9,bot:0,pl:85,big:true});scene.remove(B.g);feed('ระเบิดทำงาน!');showMsg('ระเบิดทำงาน!','เคลียร์บอทที่เหลือให้หมด');checkRound()}}}
  if(MIS.kind==='zone'&&MIS.zone&&!MIS.ok){const Z=MIS.zone;const inside=P.alive&&Math.hypot(P.pos.x-Z.p.x,P.pos.z-Z.p.z)<Z.R;const cont=bots.some(b=>b.alive&&Math.hypot(b.pos.x-Z.p.x,b.pos.z-Z.p.z)<Z.R);
    const cap=inside&&!cont;if(cap)MIS.prog+=dt;const col=cap?0x47d16c:cont?0xff3b2a:0xff7a1a;Z.m.color.setHex(col);Z.fm.color.setHex(col);Z.wm.color.setHex(col);Z.pm.color.setHex(0x47d16c);
    Z.wm.opacity=.1+Math.sin(time*3)*.04;const f=MIS.prog/MIS.need;if(f>.001&&Math.abs(f-(Z.lastF||0))>.004){Z.lastF=f;Z.prog.geometry.dispose();Z.prog.geometry=new THREE.RingGeometry(Z.R-.5,Z.R-.22,64,1,PI/2,-f*PI*2);Z.pm.opacity=.8}
    if(cap&&((MIS.prog|0)!==((MIS.prog-dt)|0)))tn(880+f*500,880+f*500,.05,'sine',.08);
    MIS.reinfT-=dt;const alive=bots.filter(b=>b.alive).length;if(MIS.reinfT<=0&&alive<2+Math.min(round,6)/2&&MIS.reinf<3+round){MIS.reinfT=rand(3,5);MIS.reinf++;const[x,z]=freeSpot(14);const b=spawnBot(x,z,{goal:Z.p,inZone:true});b.alert=true;updHud()}
    if(MIS.prog>=MIS.need){feed('ยึดพื้นที่สำเร็จ');SFX.defused&&SFX.defused();Z.g.visible=false;finishObjective()}}
  tip.style.display=showTip?'block':'none';const bu=$('bUse');if(bu)bu.classList.toggle('show',showTip&&IS_TOUCH);if(!showTip)useHeld=false;
  MIS.uiT-=dt;if(MIS.uiT<=0){MIS.uiT=.1;updObj()}
  updateNades(dt);updatePicks(dt);updateBoom(dt);updateKillFx(dt)}

/* ---------------- hand grenades ---------------- */
let nadeCount=2,nadeCd=0;const NADES=[];
const nadeGeo=new THREE.SphereGeometry(.042,12,10),nadeMat=S({color:0x4a5236,roughness:.55,metalness:.2}),leverGeo=new THREE.BoxGeometry(.012,.07,.02),leverMat=S({color:0x8a8e92,roughness:.35,metalness:.8});
function nadeMesh(){const g=new THREE.Group();const b=new THREE.Mesh(nadeGeo,nadeMat);b.scale.set(1,1.18,1);g.add(b);const l=new THREE.Mesh(leverGeo,leverMat);l.position.set(.035,.03,0);l.rotation.z=-.3;g.add(l);const t=new THREE.Mesh(new THREE.CylinderGeometry(.02,.022,.03,10),leverMat);t.position.y=.055;g.add(t);if(!IS_TOUCH)b.castShadow=true;return g}
function updNade(){const n=$('nadeN');if(n)n.textContent='ระเบิดมือ '+nadeCount+(IS_TOUCH?'':'  [G]');const b=$('bNade');if(b){b.innerHTML='ระเบิด<br>'+nadeCount;b.style.opacity=nadeCount?1:.45}}
function throwNade(){if(!canAct()||nadeCount<=0||nadeCd>0)return;nadeCount--;nadeCd=.9;updNade();
  const d=camera.getWorldDirection(new V3());const p=camera.position.clone().addScaledVector(d,.45);p.y-=.12;
  const v=d.clone().multiplyScalar(10.5);v.y+=2.8;v.x+=P.vel.x*.5;v.z+=P.vel.z*.5;const m=nadeMesh();m.position.copy(p);scene.add(m);
  NADES.push({m,p,v,fuse:1.9,spin:new V3(rand(-12,12),rand(-6,6),rand(-12,12)),bt:0});
  equipP.v.y-=.55;equipR.v.x-=2.4;SFX.click(0,2600);nz(.18,'bandpass',900,1,.18,0,2200,.05)}
function updateNades(dt){for(let i=NADES.length-1;i>=0;i--){const n=NADES[i];n.fuse-=dt;n.bt-=dt;
    for(let s=0;s<2;s++){const h=dt/2;n.v.y-=9.8*h;n.p.addScaledVector(n.v,h);let hit=false;
      if(n.p.y<.045){n.p.y=.045;if(n.v.y<0){hit=Math.abs(n.v.y)>1.5;n.v.y*=-.32;n.v.x*=.62;n.v.z*=.62}}
      if(Math.abs(n.p.x)>HX-.35){n.p.x=Math.sign(n.p.x)*(HX-.35);n.v.x*=-.4;hit=true}if(Math.abs(n.p.z)>HZ-.35){n.p.z=Math.sign(n.p.z)*(HZ-.35);n.v.z*=-.4;hit=true}
      if(n.p.y>HY-.7){n.p.y=HY-.7;n.v.y*=-.3}
      for(const b of boxes){const r=.05;if(n.p.x>b.min.x-r&&n.p.x<b.max.x+r&&n.p.y>b.min.y-r&&n.p.y<b.max.y+r&&n.p.z>b.min.z-r&&n.p.z<b.max.z+r){
        const pen=[[n.p.x-(b.min.x-r),'x',-1],[(b.max.x+r)-n.p.x,'x',1],[n.p.y-(b.min.y-r),'y',-1],[(b.max.y+r)-n.p.y,'y',1],[n.p.z-(b.min.z-r),'z',-1],[(b.max.z+r)-n.p.z,'z',1]].sort((a,c)=>a[0]-c[0])[0];
        n.p[pen[1]]+=pen[2]*pen[0];const vv=n.v[pen[1]];if(vv*pen[2]<0){hit=hit||Math.abs(vv)>1.5;n.v[pen[1]]=-vv*.35;for(const k of['x','y','z'])if(k!==pen[1])n.v[k]*=.7}}}
      if(hit&&n.bt<=0){n.bt=.08;const d=n.p.distanceTo(camera.position);tn(1300,900,.03,'triangle',clamp(.25/(1+d*.3),.01,.2));nz(.04,'bandpass',2600,1.2,clamp(.2/(1+d*.3),.01,.15))}}
    n.m.position.copy(n.p);const sp=Math.min(1,n.v.length()/6);n.m.rotation.x+=n.spin.x*dt*sp;n.m.rotation.y+=n.spin.y*dt*sp;n.m.rotation.z+=n.spin.z*dt*sp;
    if(n.fuse<=0){scene.remove(n.m);NADES.splice(i,1);explode(n.p.clone().setY(Math.max(n.p.y,.3)),{R:5.5,bot:260,pl:70})}}}

/* explosion: flash, light, particles, damage with line of sight */
const boomS=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb060,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));scene.add(boomS);
const boomS2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x6a625a,transparent:true,opacity:0,depthWrite:false}));scene.add(boomS2);
const boomL=new THREE.PointLight(0xffa050,0,16,2);scene.add(boomL);let boomT=9,boomBig=1;
function updateBoom(dt){boomT+=dt;const f=boomT/.4;boomS.material.opacity=Math.max(0,1-f);const s=(2.2+f*3)*boomBig;boomS.scale.set(s,s,1);boomL.intensity=Math.max(0,(1-boomT/.35))*40*boomBig;
  const g=boomT/2.2;boomS2.material.opacity=Math.max(0,.55*(1-g))*(boomT>.08?1:0);const s2=(1.5+g*4)*boomBig;boomS2.scale.set(s2,s2,1);boomS2.position.y+=dt*.4}
function explode(p,o){boomT=0;boomBig=o.big?1.7:1;boomS.position.copy(p);boomS2.position.copy(p);boomL.position.copy(p).setY(p.y+.4);
  const up=new V3(0,1,0);burst(p,o.big?60:38,up,true);for(let i=0;i<5;i++)dustPuff(new V3(p.x+rand(-.8,.8),rand(.1,.9),p.z+rand(-.8,.8)));
  const c=new V3(),ep=p.clone().setY(p.y+.25);
  if(o.bot){for(const b of bots){if(!b.alive)continue;c.set(b.pos.x,1.0,b.pos.z);const d=c.distanceTo(p);if(d>o.R)continue;if(!los(ep,c)&&!los(ep,c.setY(1.5)))continue;
      const dmg=o.bot*Math.pow(1-d/o.R,.6)*(b.boss?.8:1);const kill=b.damage(dmg,false);if(kill){killBadge(false);feed('ระเบิดมือจัดการบอท');onBotKill(b,false,true)}else hitMarker(false)}}
  const pe=new V3(P.pos.x,P.pos.y+eyeH()-.5,P.pos.z);const dp=pe.distanceTo(p);if(o.pl&&P.alive&&dp<o.R&&(los(ep,pe)||los(ep,pe.setY(P.pos.y+eyeH()))))hurtPlayer(o.pl*(1-dp/o.R)+(o.big?15:0),p);
  shake=Math.min(1,shake+1.3*clamp(1-dp/(o.big?28:20),0,1));camKick.v.x+=rand(-1,1)*clamp(1-dp/15,0,1)*2;
  const rel=Math.atan2(p.x-P.pos.x,p.z-P.pos.z),pan=clamp(-Math.sin(rel-P.yaw),-1,1)*.6,gg=clamp(1.4/(1+dp*.08),.25,1)*(o.big?1.2:1);
  nz(.9,'lowpass',700,.7,.9*gg,pan,70);tn(110,28,.9,'sine',.9*gg,pan);nz(.35,'bandpass',2200,.7,.35*gg,pan,500);nz(1.8,'lowpass',240,.5,.35*gg,pan,60,.08);tn(60,24,1.4,'sine',.5*gg,pan,.05);
  updHud()}

/* ---------------- pickups dropped by bots ---------------- */
const PICKS=[];const PK_NAME={ammo:'กระสุน',hp:'พลังชีวิต +35',nade:'ระเบิดมือ +1'};
const pkGeo={ammo:RBG(.24,.14,.13,.015),stripe:new THREE.BoxGeometry(.245,.03,.135),hp:RBG(.22,.16,.12,.02),cross1:new THREE.BoxGeometry(.11,.03,.125),cross2:new THREE.BoxGeometry(.03,.11,.125)};
const pkMat={ammo:S({color:0x4e5438,roughness:.7}),stripe:S({color:0xe0b020,roughness:.5,emissive:0x302000}),hp:S({color:0xe8e8e4,roughness:.5}),red:S({color:0xd42a1e,roughness:.5,emissive:0x400000})};
function makePick(kind,x,z){const g=new THREE.Group();g.position.set(x,.18,z);
  if(kind==='ammo'){g.add(new THREE.Mesh(pkGeo.ammo,pkMat.ammo));g.add(new THREE.Mesh(pkGeo.stripe,pkMat.stripe))}
  else if(kind==='hp'){g.add(new THREE.Mesh(pkGeo.hp,pkMat.hp));const a=new THREE.Mesh(pkGeo.cross1,pkMat.red),b=new THREE.Mesh(pkGeo.cross2,pkMat.red);g.add(a,b)}
  else{const n=nadeMesh();n.scale.setScalar(1.6);g.add(n)}
  const gl=glowSprite(kind==='hp'?0x47d16c:kind==='ammo'?0xffc040:0xff7a1a,.7);gl.material.opacity=.45;g.add(gl);scene.add(g);PICKS.push({g,kind,t:0,gl})}
function dropFrom(b){const r=Math.random(),lowHp=P.health<45;let k=null;if(r<.42)k='ammo';else if(r<(lowHp?.78:.64))k='hp';else if(r<(lowHp?.88:.8))k='nade';if(b.boss)k='nade';if(k)makePick(k,b.pos.x,b.pos.z);if(b.boss)makePick('hp',b.pos.x+.5,b.pos.z+.3)}
function updatePicks(dt){for(let i=PICKS.length-1;i>=0;i--){const k=PICKS[i];k.t+=dt;k.g.rotation.y+=dt*1.8;k.g.position.y=.2+Math.sin(k.t*3)*.05;k.gl.material.opacity=.3+Math.sin(k.t*4)*.15;
  if(k.t>30){k.g.visible=Math.sin(k.t*20)>0}if(k.t>34){scene.remove(k.g);PICKS.splice(i,1);continue}
  if(P.alive&&Math.hypot(P.pos.x-k.g.position.x,P.pos.z-k.g.position.z)<1.3){
    if(k.kind==='hp'&&P.health>=100)continue;if(k.kind==='nade'&&nadeCount>=4)continue;
    if(k.kind==='ammo'){for(const w of WEAPONS)w.res=Math.min(w.res+w.mag*2,Math.round(w.reserve*1.5));updAmmo()}
    else if(k.kind==='hp'){P.health=Math.min(100,P.health+35);updHud()}else{nadeCount++;updNade()}
    feed('เก็บ'+PK_NAME[k.kind]);SFX.pickup&&SFX.pickup();scene.remove(k.g);PICKS.splice(i,1)}}}

/* hooks used by the game */
function onBotKill(b,head,byNade){if(!byNade)skinKillFx(b);addXP((head?150:100)+(b.boss?400:0)+(byNade?50:0),b.boss?'ล้มบอส':head?'ยิงหัว':byNade?'ระเบิดมือ':'');score+=b.boss?500:0;dropFrom(b);updHud();checkRound()}
function resetModes(full){clearMissionObjs();for(const n of NADES)scene.remove(n.m);NADES.length=0;for(const k of PICKS)scene.remove(k.g);PICKS.length=0;boomT=9;nadeCount=2;nadeCd=0;MIS.prog=0;MIS.done=false;
  if(full){gameXP=0}$('obj').style.display='none';$('objArr').style.display='none';$('useTip').style.display='none';const bu=$('bUse');if(bu)bu.classList.remove('show');updNade()}
updNade();

/* kill effect for FX skins: coloured spark burst + expanding glow ring + chime */
const kfx=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));scene.add(kfx);let kfxT=9;
const kfxRing=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));kfxRing.rotation.x=-PI/2;scene.add(kfxRing);
function skinKillFx(b){const s=W&&SKINS[W.cfg.skin];if(!s||!s.fx)return;const c=new THREE.Color(s.g),c2=new THREE.Color(s.g2||s.g);const p=new V3(b.pos.x,1.15*(b.sc||1),b.pos.z);
  burst(p,16,new V3(0,1,0),true,[c.r,c.g,c.b]);burst(p,12,new V3(0,1,0),true,[c2.r,c2.g,c2.b]);
  kfx.material.color.copy(c);kfx.position.copy(p);kfxRing.material.color.copy(c);kfxRing.position.set(b.pos.x,.05,b.pos.z);kfxT=0;
  const f=[0,880,660,520,1046,740][s.k+1];tn(f,f*1.5,.18,'triangle',.08,0,.05);tn(f*2,f*2,.25,'sine',.05,0,.12)}
function updateKillFx(dt){kfxT+=dt;const t=kfxT/.5;kfx.material.opacity=Math.max(0,1-t)*.9;const s=.4+t*1.6;kfx.scale.set(s,s,1);kfxRing.material.opacity=Math.max(0,1-t)*.8;const r=.2+t*1.4;kfxRing.scale.set(r,r,r)}
