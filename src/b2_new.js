/* ---------------- original "future tactical" weapons (own designs, built in code) ---------------- */
// Strider VX-9: sleek tactical rifle with an angular slab receiver, long hex shroud and skeleton stock
function buildStrider(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'hk'};
  CSZ([[-.017,.006],[.017,.006],[.019,.03],[.015,.052],[.009,.06],[-.009,.06],[-.015,.052],[-.019,.03]],.3,m.metal,R,0,-.05,.0015);
  for(const s of[-1,1]){B(.002,.005,.2,m.blk,s*.0186,.036,-.06,R,0,0,0,.0005);B(.0016,.016,.05,m.m2,s*.0186,.018,.04,R,0,0,0,.0004)}
  B(.03,.05,.008,m.m2,0,.031,.1,R,0,0,0,.002);for(const z of[-.15,.06])screw(R,m,.0178,.014,z,.0022),screw(R,m,-.0178,.014,z,.0022);
  // long hex shroud with vent cuts
  CSZ([[-.021,-.004],[.021,-.004],[.024,.02],[.019,.05],[-.019,.05],[-.024,.02]],.26,m.furn,R,0,-.33,.003);
  for(let i=0;i<6;i++)for(const s of[-1,1])B(.0015,.016,.022,m.blk,s*.0236,.022,-.235-i*.032,R,0,0,0,.0004);
  B(.044,.004,.012,m.m2,0,-.006,-.205,R);B(.044,.004,.012,m.m2,0,-.006,-.455,R);
  // barrel + hex brake
  Cz(.0085,.0085,.08,m.m2,0,.028,-.49,R,14);Cz(.013,.0115,.045,m.metal,0,.028,-.535,R,6);for(const s of[-1,1])B(.003,.008,.016,m.blk,s*.0115,.028,-.535,R);
  P.muzzleBase=new V3(0,.028,-.558);P.tipLen=.02;P.tipR=.011;
  // full length top rail + low iron sights
  rail(R,m.metal,.06,-.15,.34);
  P.iron=new THREE.Group();R.add(P.iron);
  B(.018,.01,.016,m.metal,0,.076,.07,P.iron);for(const s of[-1,1])B(.005,.012,.01,m.metal,s*.0065,.086,.07,P.iron);
  B(.014,.008,.014,m.metal,0,.075,-.42,P.iron);B(.0024,.016,.003,m.metal,0,.086,-.42,P.iron);for(const s of[-1,1])B(.003,.012,.01,m.metal,s*.0075,.082,-.42,P.iron);
  P.ironY=.0945;P.ironEyeZ=.07+.12;P.railTop=.071;P.opticZ=-.08;
  // front charging handle (left)
  P.ch=new THREE.Group();P.ch.position.set(-.02,.05,-.27);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.016,.006,.01,m.metal,-.007,0,0,P.ch);Cy(.005,.014,m.metal,-.016,.004,0,P.ch,8);
  B(.002,.006,.1,m.blk,-.0222,.05,-.27,R);
  // lower: angular trigger housing, raked grip
  PF([[-.04,.008],[.092,.008],[.094,-.03],[.05,-.034],[-.03,-.034],[-.04,-.026]],.032,m.furn,R,0,.0025,[[[-.028,-.008],[.038,-.008],[.04,-.012],[.04,-.028],[-.022,-.028]]]);
  PF([[.05,-.03],[.09,-.028],['q',.1,-.07,.106,-.112],[.096,-.12],[.072,-.122],[.064,-.11],['q',.058,-.07,.05,-.03]],.03,m.grip,R,0,.003);
  PF([[-.004,-.009],[.006,-.009],['q',.006,-.022,-.002,-.027],[-.006,-.026],['q',.0,-.02,-.004,-.009]],.005,m.m2,R,0,.0008);
  B(.03,.05,.045,m.metal,0,-.004,-.085,R,0,0,0,.003);B(.012,.006,.016,m.metal,0,-.03,-.058,R);
  // skeleton stock
  if(cfg.stock==='tac'){PF([[.1,.055],[.29,.05],[.3,-.06],[.28,-.066],[.18,-.03],[.1,-.006]],.034,m.furn,R,0,.004,[[[.15,.036],[.255,.032],[.265,-.022],[.2,-.012],[.15,.004]]]);B(.04,.115,.012,m.rub,0,-.006,.303,R,0,0,0,.004)}
  else{PF([[.1,.05],[.27,.048],[.28,-.05],[.26,-.056],[.17,-.022],[.1,-.004]],.032,m.furn,R,0,.004,[[[.14,.032],[.235,.03],[.245,-.018],[.18,-.008]]]);B(.038,.1,.012,m.rub,0,-.004,.283,R,0,0,0,.004)}
  P.side=new V3(.026,.022,-.3);P.under=new V3(0,-.006,-.3);
  P.magSeat=new V3(0,-.028,-.085);P.magGrab=new V3(0,-.075,-.09);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.35:1;stdMagPF(P.mag,m,k,[-.018,.018],[[.012,-.09],[-.002,-.175],[-.04,-.17],[-.026,-.085]],.022);B(.026,.008,.044,m.poly,0,-.172*k,-.022*k,P.mag,.12,0,0,.003)}
  P.H=new V3(0,.018,-.29);P.HR=E(PI/2,.75,0);P.Hs=1.12;
  return P}

// Wasp K7: compact SMG, boxy receiver with a swept nose and an integrated angled fore-grip
function buildWasp(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'hk'};
  CSZ([[-.019,.0],[.019,.0],[.021,.04],[.016,.058],[-.016,.058],[-.021,.04]],.24,m.metal,R,0,-.07,.003);
  PF([[-.19,.058],[-.25,.05],[-.29,.03],[-.29,.0],[-.19,-.012]],.04,m.furn,R,0,.004);// swept nose
  for(const s of[-1,1]){B(.002,.012,.1,m.blk,s*.0206,.03,-.09,R,0,0,0,.0006);B(.0016,.03,.012,m.m2,s*.0206,.026,.03,R,0,0,0,.0005)}
  Cz(.008,.008,.05,m.m2,0,.022,-.31,R,12);Cz(.012,.012,.02,m.metal,0,.022,-.33,R,8);
  P.muzzleBase=new V3(0,.022,-.34);P.tipLen=.02;P.tipR=.011;
  rail(R,m.metal,.058,-.08,.2);
  P.iron=new THREE.Group();R.add(P.iron);
  B(.016,.009,.014,m.metal,0,.0715,.02,P.iron);for(const s of[-1,1])B(.0045,.01,.01,m.metal,s*.006,.08,.02,P.iron);
  B(.012,.008,.012,m.metal,0,.0715,-.17,P.iron);B(.0022,.013,.003,m.metal,0,.081,-.17,P.iron);
  P.ironY=.0865;P.ironEyeZ=.02+.13;P.railTop=.069;P.opticZ=-.07;
  P.ch=new THREE.Group();P.ch.position.set(-.022,.045,-.15);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.014,.006,.01,m.metal,-.006,0,0,P.ch);Cy(.005,.012,m.metal,-.014,.004,0,P.ch,8);
  // integrated angled fore-grip
  PF([[-.2,-.01],[-.165,-.01],[-.17,-.075],[-.185,-.08],[-.205,-.07]],.026,m.grip,R,0,.004);
  P.Hpose={p:new V3(0,-.044,-.185),r:E(-.25,0,0),s:1,e:new V3(-.2,-.32,.0)};
  // trigger housing + grip + magwell (mag ahead of the grip)
  PF([[-.04,.006],[.08,.006],[.082,-.028],[.04,-.032],[-.03,-.032],[-.04,-.024]],.032,m.furn,R,0,.0025,[[[-.026,-.008],[.034,-.008],[.036,-.012],[.036,-.026],[-.02,-.026]]]);
  PF([[.044,-.028],[.08,-.026],['q',.09,-.07,.094,-.108],[.084,-.116],[.062,-.118],[.056,-.106],['q',.05,-.07,.044,-.028]],.03,m.grip,R,0,.003);
  PF([[-.004,-.009],[.006,-.009],['q',.006,-.022,-.002,-.027],[-.006,-.026],['q',.0,-.02,-.004,-.009]],.005,m.m2,R,0,.0008);
  B(.03,.045,.042,m.metal,0,-.006,-.085,R,0,0,0,.003);
  // folding wire stock
  for(const s of[-1,1])Cz(.0035,.0035,.2,m.m2,s*.016,.03,.165,R,8);B(.045,.08,.012,m.rub,0,.0,.265,R,0,0,0,.004);B(.04,.024,.03,m.metal,0,.03,.062,R);
  P.side=new V3(.024,.03,-.23);P.under=null;
  P.magSeat=new V3(0,-.028,-.085);P.magGrab=new V3(0,-.07,-.088);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.45:1;stdMagPF(P.mag,m,k,[-.016,.016],[[.016,-.075],[.004,-.14],[-.028,-.138],[-.022,-.072]],.02);B(.024,.007,.036,m.poly,0,-.138*k,-.012*k,P.mag,.1,0,0,.003)}
  P.H=new V3(0,-.044,-.185);P.HR=E(-.25,0,0);P.Hs=1;
  return P}

// Longbow HX: heavy bolt sniper with thumbhole stock, fluted heavy barrel and a big ported brake
function buildLongbow(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'bolt',charge:'bolt'};
  PF([[-.4,.03],[-.12,.032],[.08,.032],[.12,.022],[.18,.06],[.36,.066],[.375,.058],[.378,-.1],[.36,-.106],['q',.27,-.09,.2,-.06],[.13,-.11],[.09,-.11],['q',.066,-.064,.05,-.034],[.0,-.03],[-.28,-.026],[-.4,-.016]],.046,m.furn,R,0,.005,[[[.15,-.01],[.2,.012],[.25,-.02],[.22,-.055],[.17,-.04]]]);
  B(.048,.16,.016,m.rub,0,-.02,.386,R,0,0,0,.005);
  Cz(.018,.018,.2,m.metal,0,.042,-.005,R,6);B(.002,.016,.05,m.blk,.018,.046,.01,R);
  P.bolt=new THREE.Group();P.bolt.position.set(0,.042,.065);R.add(P.bolt);Cz(.013,.013,.09,m.bolt,0,0,.04,P.bolt,14);B(.032,.007,.007,m.bolt,.018,-.006,.05,P.bolt,0,0,-.35);const kn=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.012,8),m.metal);kn.rotation.z=PI/2;kn.position.set(.036,-.013,.05);P.bolt.add(kn);
  P.boltRest=P.bolt.position.clone();
  Cz(.0155,.013,.6,m.metal,0,.042,-.4,R,16);for(let i=0;i<6;i++){const a=i/6*PI*2;B(.003,.003,.4,m.blk,Math.cos(a)*.0145,.042+Math.sin(a)*.0145,-.43,R,0,0,0,.0006)}
  // ported brake
  B(.034,.03,.06,m.metal,0,.042,-.73,R,0,0,0,.004);for(let i=0;i<3;i++)for(const s of[-1,1])B(.004,.018,.008,m.blk,s*.0168,.042,-.712-i*.016,R,0,0,0,.0006);
  P.muzzleBase=new V3(0,.042,-.762);P.tipLen=.02;P.tipR=.0125;
  // folded bipod
  for(const s of[-1,1])Cz(.004,.004,.16,m.m2,s*.012,-.022,-.33,R,8);B(.03,.012,.02,m.metal,0,-.02,-.25,R);
  B(.012,.004,.06,m.metal,0,-.032,.03,R);B(.012,.022,.004,m.metal,0,-.022,.062,R);B(.005,.02,.006,m.m2,0,-.02,.022,R,.3);
  rail(R,m.metal,.06,-.02,.2);
  P.railTop=.071;P.opticZ=-.02;P.ironY=null;
  P.side=new V3(.025,.002,-.3);P.under=null;
  P.magSeat=new V3(0,-.03,-.035);P.magGrab=new V3(0,-.068,-.035);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);B(.034,cfg.mag==='ext'?.05:.034,.075,m.mag,0,cfg.mag==='ext'?-.014:-.006,0,P.mag);
  P.H=new V3(0,-.03,-.3);P.HR=E(PI/2,.9,0);P.Hs=1.15;
  return P}

/* ---------------- shape-changing skin kits: each FX skin adds its own sculpted parts ---------------- */
const KIT_GLOW={};
function kitGlow(c){return KIT_GLOW[c]||(KIT_GLOW[c]=new THREE.MeshBasicMaterial({color:c,toneMapped:false}))}
function kitCone(r,h,seg,mat,par,x,y,z,rx,ry,rz){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);par.add(m);return m}
function kitShard(len,w,mat,par,x,y,z,rx,ry,rz){const g=new THREE.OctahedronGeometry(1,0);g.scale(w,len/2,w*.7);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);par.add(m);return m}
function addSkinKit(P,sk,m,sightY){const SK=SKINS[sk];if(!SK||!SK.fx||P.kind==='knife')return;
  const R=P.root,kit=new THREE.Group();R.add(kit);P.kit=kit;R.updateMatrixWorld(true);
  const bb=new THREE.Box3();R.children.forEach(c=>{if(c!==kit&&c!==P.muzzle)bb.expandByObject(c)});
  const mz=P.muzzle?P.muzzle.position:P.muzzleBase,yb=P.muzzleBase.y,zf=mz.z,zr=bb.max.z,yl=yb-(P.kind==='bolt'?.085:P.kind==='pistol'?.06:.055);
  const pistol=P.kind==='pistol',hz=P.H?P.H.z:zf*.55,hw=pistol?.016:.026;
  const body=SK.k===2?SK.a:SK.b,mat=S({color:body,metalness:.7,roughness:.35}),glow=kitGlow(SK.g),glow2=kitGlow(SK.g2||SK.g);
  const top=Math.min(sightY-.014,yb+.028);// nothing from the kit may rise into the sight line
  const len=pistol?.09:Math.min(.3,Math.abs(zf-hz)+.08);
  if(SK.k===0){// neon: blade rails with light strips, hex shroud, stock fins
    PF([[hz+.04,yb-.03],[hz-len+.02,yb-.034],[hz-len-.04,yb-.056],[hz-len*.4,yb-.05],[hz+.0,yb-.04]],.004,mat,kit,0);B(.0012,.0012,len*.9,glow,0,yb-.058,hz-len*.55,kit,0,0,0,0);
    for(const s of[-1,1]){PF([[hz+.06,yb-.016],[hz-len,yb-.006],[hz-len-.035,yb+.008],[hz+.04,yb+.01]],.004,mat,kit,s*(hw+.002));B(.0012,.0018,len,s>0?glow:glow2,s*(hw+.0022),yb+.002,hz-len/2+.01,kit,0,0,0,0)}
    const sh=Cz(.016,.016,.045,mat,0,yb,zf+.03,kit,6);const r=new THREE.Mesh(new THREE.TorusGeometry(.0155,.0016,6,6),glow);r.position.set(0,yb,zf+.008);kit.add(r);
    if(!pistol)for(const s of[-1,1]){PF([[zr-.12,yl+.07],[zr-.02,yl+.03],[zr-.01,yl+.012],[zr-.1,yl+.05]],.004,mat,kit,s*.02);B(.0012,.0016,.09,glow,s*.0222,yl+.045,zr-.065,kit,-.33,0,0,0)}}
  else if(SK.k===2){// glacier: ice shards along the sides, crystal crown at the muzzle
    const n=pistol?2:4;for(const s of[-1,1])for(let i=0;i<n;i++){const z=hz+.03-i*(len/n);kitShard(.075+i*.008,.012,mat,kit,s*(hw+.008),yb-.006+(i%2)*.008,z,-1.2,0,s*.5)}
    for(let i=0;i<5;i++){const a=i/5*PI*2+.3;const y=yb+Math.sin(a)*.013;if(y>top)continue;kitShard(.03,.006,mat,kit,Math.cos(a)*.013,y,zf+.006,-PI/2+.0,0,0).rotation.set(-PI/2+Math.sin(a)*.4,0,-Math.cos(a)*.4)}
    if(!pistol)for(let i=0;i<3;i++)kitShard(.05,.008,mat,kit,(i-1)*.012,yl+.01,zr-.08+i*.02,.5+i*.2,0,0)}
  else if(SK.k===1){// magma: horns, jagged scale plates, two-prong jaw brake
    for(const s of[-1,1])for(let i=0;i<(pistol?2:4);i++){const z=hz+.04-i*.05;PF([[z,yb-.014],[z-.04,yb-.01],[z-.018,yb+.008]],.005,mat,kit,s*(hw+.002))}
    for(const sg of[-1,1]){const y=yb+sg*.016;if(y>top)continue;B(.01,.006,.05,mat,0,y,zf+.005,kit,sg*.12,0,0,.002);kitCone(.004,.018,4,mat,kit,0,y+sg*.002,zf-.025,-PI/2+sg*.25,0,0)}
    for(const s of[-1,1])kitCone(.008,.06,5,mat,kit,s*(hw+.004),yb-.03,hz-len*.6,PI*.7,0,s*.35);if(!pistol){kitCone(.012,.09,5,mat,kit,0,yl-.01,zr-.09,PI*.78,0,0);kitCone(.01,.07,5,mat,kit,0,yb-.04,hz+.0,PI*.9,0,0)}else kitCone(.007,.035,5,mat,kit,0,yl,zr-.02,PI*.85,0,0)}
  else if(SK.k===3){// royal: swept wings, crown muzzle, rings along the barrel
    for(const s of[-1,1])PF([[hz+.06,yb-.012],[hz-.03,yb-.05],[hz-len+.01,yb-.02],[hz-len*.55,yb+.004],[hz+.03,yb+.008]],.004,mat,kit,s*(hw+.003));
    const c=new THREE.Mesh(new THREE.TorusGeometry(.014,.003,8,20),mat);c.position.set(0,yb,zf+.004);kit.add(c);for(let i=0;i<6;i++){const a=i/6*PI*2;const y=yb+Math.sin(a)*.014;if(y>top)continue;kitCone(.003,.012,4,mat,kit,Math.cos(a)*.014,y,zf-.004,-PI/2,0,0)}
    for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0125,.002,6,18),mat);r.position.set(0,yb,zf+.04+i*.02);kit.add(r)}
    if(!pistol)for(const s of[-1,1])PF([[zr-.17,yl+.05],[zr-.03,yl+.075],[zr-.05,yl+.0],[zr-.1,yl+.02]],.004,mat,kit,s*.024)}
  else if(SK.k===4){// void: floating rings around the barrel, blade fin under the front, orbit sparks
    P.rings=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.024+i*.005,.002,6,28),i===1?glow2:glow);r.position.set(0,yb,zf+.03+i*.03);kit.add(r);P.rings.push(r)}
    PF([[hz+.02,yb-.022],[hz-len-.07,yb-.032],[hz-len+.02,yb-.05],[hz+.04,yb-.034]],.003,mat,kit,0);B(.001,.001,len,glow,0,yb-.051,hz-len/2,kit,0,0,0,0);if(!pistol)for(const s of[-1,1])PF([[zr-.2,yl+.06],[zr-.06,yl+.09],[zr-.02,yl+.03]],.003,mat,kit,s*.025);
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.004,8,6),glow2);kit.add(orb);P.orb=orb;
    P.tick=(dt,t)=>{P.rings.forEach((r,i)=>{r.rotation.x=t*(1.2+i*.5);r.rotation.y=t*(.8-i*.3);r.position.y=yb+Math.sin(t*2+i)*.002});orb.position.set(Math.cos(t*3)*.03,yb+Math.sin(t*3)*.03,zf+.06)}}
  // keep the sight line clear (same corridor rule as the iron sights)
  const rm=[];kit.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const b=new THREE.Box3().setFromObject(o);if(b.max.y>sightY-.008&&b.min.x<.008&&b.max.x>-.008)rm.push(o)});rm.forEach(o=>o.parent.remove(o))}
