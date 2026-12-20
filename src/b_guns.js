/* ---------------- gun building helpers ---------------- */
// bevelled box: every gun part gets rounded edges that catch the light (cached by size)
const RBC=new Map();
function RBG(w,h,d,b){const k=w.toFixed(4)+'|'+h.toFixed(4)+'|'+d.toFixed(4)+'|'+b.toFixed(4);let g=RBC.get(k);if(g)return g;
  b=Math.max(.0002,Math.min(b,w*.3,h*.3,d*.3));const sw=w-2*b,sh=h-2*b;const s=new THREE.Shape();s.moveTo(-sw/2,-sh/2);s.lineTo(sw/2,-sh/2);s.lineTo(sw/2,sh/2);s.lineTo(-sw/2,sh/2);s.closePath();
  g=new THREE.ExtrudeGeometry(s,{depth:Math.max(d-2*b,1e-5),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:1});g.center();g.userData.cached=true;RBC.set(k,g);return g}
function B(w,h,l,mat,x,y,z,par,rx=0,ry=0,rz=0,bev){const b=bev!=null?bev:clamp(Math.min(w,h,l)*.22,.0003,.004);const m=new THREE.Mesh(RBG(w,h,l,b),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);par.add(m);return m}
// side-profile part: pts are [z,y] in gun space (or ['q',cz,cy,z,y] for a curve), extruded across the gun's width
function PF(pts,w,mat,par,x=0,b=.0016,holes){const s=new THREE.Shape();let first=true;
  for(const p of pts){if(p[0]==='q'){s.quadraticCurveTo(-p[1],p[2],-p[3],p[4])}else if(first){s.moveTo(-p[0],p[1]);first=false}else s.lineTo(-p[0],p[1])}s.closePath();
  if(holes)for(const hp of holes){const h=new THREE.Path();hp.forEach((p,i)=>i?h.lineTo(-p[0],p[1]):h.moveTo(-p[0],p[1]));h.closePath();s.holes.push(h)}
  const d=Math.max(w-2*b,1e-4);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);g.rotateY(PI/2);
  const m=new THREE.Mesh(g,mat);m.position.x=x;par.add(m);return m}
function Cz(r1,r2,len,mat,x,y,z,par,seg=16,open=false){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,seg,1,open),mat);m.rotation.x=PI/2;m.position.set(x,y,z);par.add(m);return m}
function Cx(r,len,mat,x,y,z,par,seg=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),mat);m.rotation.z=PI/2;m.position.set(x,y,z);par.add(m);return m}
function Cy(r,len,mat,x,y,z,par,seg=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),mat);m.position.set(x,y,z);par.add(m);return m}
// picatinny rail: base bottom at y0, top at y0+.011
function rail(par,m,y0,z,len,w=.022){B(w,.007,len,m,0,y0+.0035,z,par);const n=Math.max(2,Math.round(len/.0185));for(let i=0;i<n;i++)B(w,.004,.007,m,0,y0+.009,z+len/2-.006-i*(len-.012)/(n-1),par)}

function gripPF(R,m,dz=0,w=.027){return PF([[.04+dz,-.034],[.047+dz,-.06],[.044+dz,-.072],[.055+dz,-.085],[.066+dz,-.118],[.072+dz,-.124],[.1+dz,-.12],[.104+dz,-.113],['q',.096+dz,-.06,.077+dz,-.034]],w,m.grip,R,0,.002)}
function stdMagPF(par,m,k,top,curve,w){// curved box magazine seen from the side
  const[zf,zb]=top;const[cb,bb,bf,cf]=curve;return PF([[zf,.016],[zb,.016],['q',cb[0],cb[1]*k,bb[0]*k,bb[1]*k],[bf[0]*k,bf[1]*k],['q',cf[0]*k,cf[1]*k,zf,.016]],w,m.mag,par,0,.0018)}
const camoGun=ctex(128,128,(g,w,h)=>{g.fillStyle='#6b6a4a';g.fillRect(0,0,w,h);blotch(g,w,h,22,'rgba(64,74,44,A)',8,22,1);blotch(g,w,h,16,'rgba(110,88,58,A)',6,16,1);blotch(g,w,h,10,'rgba(30,30,24,A)',4,10,1)},3,3);
const gunWood=ctex(256,64,(g,w,h)=>{g.fillStyle='#6a3d22';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle='rgba('+(30+Math.random()*40|0)+',16,6,'+rand(.15,.4)+')';g.lineWidth=rand(.5,2);g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rand(-6,6),w*.7,y+rand(-6,6),w,y+rand(-4,4));g.stroke()}speckle(g,w,h,300,['#3a1c0c'],1,2,.4)},2,1);
const SKINS={
  black:{n:'ดำ',metal:0x232427,furn:0x1b1c1e},
  fde:{n:'ทราย FDE',metal:0x232427,furn:0x8b7656},
  od:{n:'เขียว OD',metal:0x232427,furn:0x4c5238},
  gray:{n:'เทา',metal:0x2a2c2f,furn:0x5d6268},
  tan:{n:'ทรายทั้งกระบอก',metal:0x8b7656,furn:0x8b7656},
  camo:{n:'ลายพราง',metal:0x232427,furn:'camo'},
  wood:{n:'ไม้',metal:0x232427,furn:'wood'},
};
function skinMats(id){const s=SKINS[id]||SKINS.black;
  const metal=S({color:s.metal,roughness:.42,metalness:s.metal===0x8b7656?.25:.8,roughnessMap:metalRough});
  let furn;if(s.furn==='camo')furn=S({map:camoGun,roughness:.82});else if(s.furn==='wood')furn=S({map:gunWood,roughness:.55,metalness:0});else furn=S({color:s.furn,roughness:.72,metalness:.05});
  const grip=s.furn==='wood'?S({color:0x1c1d1f,roughness:.9,roughnessMap:stippleTex,bumpMap:stippleTex,bumpScale:.0006}):furn.clone();if(typeof s.furn==='number'){grip.roughnessMap=stippleTex;grip.bumpMap=stippleTex;grip.bumpScale=.0006;grip.roughness=.9}
  if(metalNormal){metal.normalMap=metalNormal;metal.normalScale.set(.18,.18)}if(polyNormal&&typeof s.furn==='number'){furn.normalMap=polyNormal;furn.normalScale.set(.08,.08)}
  return{metal,furn,grip,m2:MAT.metal2,blk:MAT.black,or:MAT.orange,bolt:MAT.bolt,rub:MAT.rubber,poly:MAT.poly,mag:S({color:id==='wood'?0x4a2a1e:0x232426,roughness:.6,metalness:.4,roughnessMap:metalRough}),glass:MAT.glass,dot:MAT.dot,white:MAT.white,skin:id};
}
const glowSprite=(col,s)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.scale.set(s,s,1);return sp};

/* ---------------- gun models (real-world proportions, metres) ---------------- */
// gun-local frame: origin above the pistol grip, -z toward the muzzle, +y up
function m4Stock(R,m,tac){Cz(.0145,.0145,.2,m.m2,0,.03,.2,R);Cz(.017,.017,.012,m.m2,0,.03,.105,R);
  if(tac){PF([[.185,.058],[.335,.064],[.342,-.054],[.328,-.06],[.25,-.035],[.19,-.008]],.038,m.furn,R,0,.003);B(.042,.124,.016,m.rub,0,.004,.346,R,0,0,0,.004);B(.03,.016,.11,m.furn,0,.066,.26,R,0,0,0,.005)}
  else{PF([[.19,.052],[.327,.054],[.332,-.048],[.318,-.052],[.255,-.03],[.2,-.005]],.036,m.furn,R,0,.003);B(.04,.11,.014,m.rub,0,.003,.336,R,0,0,0,.004)}}
function buildM4(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'ar'};
  B(.028,.052,.2,m.metal,0,-.01,-.005,R);
  B(.031,.062,.072,m.metal,0,-.058,-.068,R);B(.033,.01,.075,m.metal,0,-.085,-.068,R);
  B(.012,.004,.062,m.metal,0,-.058,.008,R);B(.012,.026,.004,m.metal,0,-.046,.038,R);B(.005,.022,.006,m.m2,0,-.044,-.004,R,.3);
  Cx(.0045,.034,m.m2,0,-.03,-.02,R,8);Cx(.003,.033,m.m2,0,-.005,.03,R,8);Cx(.003,.033,m.m2,0,-.005,-.08,R,8);
  B(.006,.012,.018,m.m2,-.016,-.004,.04,R);B(.006,.014,.01,m.m2,.0165,-.03,-.035,R);
  gripPF(R,m);
  B(.029,.042,.235,m.metal,0,.036,-.01,R,0,0,0,.005);rail(R,m.metal,.0575,-.01,.235);
  B(.002,.017,.05,m.blk,.0151,.036,-.006,R);
  P.bolt=B(.003,.011,.044,m.bolt,.0146,.036,-.006,R);
  P.dust=new THREE.Group();P.dust.position.set(.0158,.0275,-.006);R.add(P.dust);B(.002,.019,.054,m.m2,0,.0095,0,P.dust);
  Cz(.0065,.0065,.03,m.m2,.019,.042,.052,R,10);B(.006,.014,.016,m.metal,.017,.046,.036,R);
  P.ch=new THREE.Group();P.ch.position.set(0,.052,.112);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.012,.008,.03,m.metal,0,0,0,P.ch);B(.05,.009,.012,m.metal,0,0,.017,P.ch);
  m4Stock(R,m,cfg.stock==='tac');
  B(.042,.046,.3,m.metal,0,.034,-.278,R,0,0,0,.011);rail(R,m.metal,.0575,-.278,.3);
  for(let i=0;i<5;i++)for(const s of[-1,1])B(.002,.009,.026,m.blk,s*.0211,.03,-.17-i*.05,R);
  for(let i=0;i<5;i++)B(.009,.002,.026,m.blk,0,.0108,-.17-i*.05,R);
  Cz(.022,.022,.012,m.m2,0,.034,-.122,R,16);
  Cz(.0085,.0085,.13,m.m2,0,.034,-.49,R,12);B(.012,.016,.018,m.metal,0,.05,-.45,R);
  P.muzzleBase=new V3(0,.034,-.555);P.tipLen=.056;P.tipR=.0115;
  // flip-up irons: raised when there is no optic
  P.iron=new THREE.Group();R.add(P.iron);const rt=.0685;
  B(.018,.012,.022,m.metal,0,rt+.006,.09,P.iron);const ap=new THREE.Mesh(new THREE.TorusGeometry(.0045,.0014,6,14),m.metal);ap.position.set(0,rt+.017,.094);P.iron.add(ap);
  B(.016,.01,.022,m.metal,0,rt+.005,-.405,P.iron);B(.012,.014,.004,m.metal,0,rt+.017,-.405,P.iron);B(.0022,.012,.0022,m.metal,0,rt+.016,-.405,P.iron);
  P.ironDown=new THREE.Group();R.add(P.ironDown);B(.018,.008,.022,m.metal,0,rt+.004,.09,P.ironDown);B(.016,.008,.022,m.metal,0,rt+.004,-.405,P.ironDown);
  P.ironY=rt+.016;P.ironEyeZ=.094+.13;
  P.railTop=rt;P.opticZ=0;P.side=new V3(.021,.034,-.36);P.under=new V3(0,.011,-.31);
  P.magSeat=new V3(0,-.075,-.068);P.magGrab=new V3(0,-.12,-.072);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.45:1;stdMagPF(P.mag,m,k,[-.032,.032],[[.034,-.09],[.008,-.165],[-.058,-.155],[-.038,-.075]],.0235);B(.028,.009,.072,m.poly,0,-.164*k,-.025*k,P.mag,.15,0,0,.003);for(const sd of[-1,1])PF([[-.02,.0],[.016,.0],['q',.018,-.08*k,.0,-.15*k],[-.04,-.142*k],['q',-.026,-.07*k,-.02,.0]],.003,m.mag,P.mag,sd*.0118,.0008)}
  P.H=new V3(0,.032,-.3);P.HR=E(PI/2,.75,0);P.Hs=1.12;
  return P;
}
function buildAK(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'ak'};
  B(.032,.056,.3,m.metal,0,.018,-.03,R,0,0,0,.004);B(.03,.014,.27,m.metal,0,.053,-.02,R,0,0,0,.005);
  Cz(.015,.015,.26,m.metal,0,.054,-.02,R,12).scale.set(1,1,.55);
  rail(R,m.metal,.06,-.03,.18);
  B(.002,.018,.07,m.blk,.0161,.03,-.035,R);// ejection port
  B(.0022,.024,.11,m.metal,.0168,.032,.025,R);B(.0022,.008,.02,m.metal,.0168,.024,-.034,R);// selector
  for(const z of[.09,-.12])Cx(.004,.034,m.m2,0,.0,z,R,8);
  // rear tangent sight, gas tube, handguards
  B(.026,.016,.05,m.metal,0,.055,-.205,R);B(.02,.006,.05,m.metal,0,.066,-.21,R);B(.012,.006,.006,m.metal,0,.071,-.188,R);
  B(.046,.05,.012,m.metal,0,.022,-.222,R);
  B(.034,.026,.19,m.furn,0,.054,-.325,R,0,0,0,.011);
  B(.044,.042,.2,m.furn,0,.01,-.325,R,0,0,0,.013);for(let i=0;i<4;i++)for(const s of[-1,1])B(.002,.006,.03,m.blk,s*.0221,.012,-.26-i*.045,R);
  B(.046,.048,.012,m.metal,0,.022,-.43,R);B(.022,.032,.035,m.metal,0,.05,-.45,R);
  Cz(.0085,.0085,.17,m.m2,0,.02,-.5,R,12);
  B(.022,.03,.03,m.metal,0,.035,-.565,R);B(.003,.022,.003,m.metal,0,.06,-.565,R);for(const s of[-1,1])B(.003,.026,.012,m.metal,s*.01,.058,-.565,R);
  P.muzzleBase=new V3(0,.02,-.585);P.tipLen=.07;P.tipR=.012;
  // grip + trigger
  PF([[.045,-.026],[.05,-.06],[.06,-.108],[.072,-.113],[.098,-.106],[.101,-.1],['q',.093,-.06,.08,-.026]],.03,m.grip,R,0,.0025);B(.012,.004,.075,m.metal,0,-.018,.02,R);B(.012,.02,.004,m.metal,0,-.01,.057,R);B(.005,.02,.006,m.m2,0,-.006,.0,R,.3);
  // charging handle (right side)
  P.ch=new THREE.Group();P.ch.position.set(.017,.04,-.075);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.004,.006,.02,m.metal,.002,0,0,P.ch);Cx(.0055,.02,m.metal,.012,0,-.004,P.ch,10);
  // stock
  if(cfg.stock==='tac'){Cz(.014,.014,.2,m.m2,0,.02,.22,R);B(.04,.03,.05,m.metal,0,.015,.13,R);B(.036,.05,.15,m.furn,0,.018,.28,R);B(.02,.06,.13,m.furn,0,-.024,.29,R,-.12);B(.042,.11,.022,m.rub,0,-.008,.36,R)}
  else{PF([[.12,.046],[.14,.048],[.352,.02],[.362,-.088],[.348,-.097],[.25,-.056],[.13,-.012]],.04,m.furn,R,0,.004);B(.044,.112,.012,m.metal,0,-.036,.364,R,.06,0,0,.003);B(.03,.02,.04,m.metal,0,.02,.13,R)}
  P.ironY=.0745;P.ironEyeZ=-.19+.24;P.railTop=.071;P.opticZ=-.03;
  P.side=new V3(.022,.01,-.33);P.under=new V3(0,-.011,-.33);
  P.magSeat=new V3(0,-.008,-.075);P.magGrab=new V3(0,-.06,-.09);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.3:1;stdMagPF(P.mag,m,k,[-.036,.036],[[.042,-.09],[-.025,-.19],[-.095,-.165],[-.05,-.075]],.027);B(.031,.008,.075,m.mag,0,-.183*k,-.06*k,P.mag,.32,0,0,.003);for(const sd of[-1,1])PF([[-.02,.0],[.02,.0],['q',.026,-.08*k,-.026*k,-.16*k],[-.07*k,-.142*k],['q',-.036*k,-.065*k,-.02,.0]],.003,m.mag,P.mag,sd*.0138,.0008)}
  P.H=new V3(0,.012,-.32);P.HR=E(PI/2,.75,0);P.Hs=1.14;
  return P;
}
function buildMP5(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'hk'};
  B(.032,.05,.26,m.metal,0,.028,-.06,R,0,0,0,.006);Cz(.0165,.0165,.26,m.metal,0,.042,-.06,R,14);
  Cz(.013,.013,.15,m.metal,0,.056,-.26,R,12);
  B(.002,.016,.05,m.blk,.0161,.032,-.04,R);
  // cocking handle (front left)
  P.ch=new THREE.Group();P.ch.position.set(-.016,.058,-.31);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.016,.006,.01,m.metal,-.007,0,0,P.ch);Cy(.005,.014,m.metal,-.016,.004,0,P.ch,8);
  // sights + claw rail
  B(.012,.02,.02,m.metal,0,.066,-.335,R);const hood=new THREE.Mesh(new THREE.TorusGeometry(.011,.0028,6,16),m.metal);hood.position.set(0,.08,-.335);R.add(hood);B(.002,.014,.002,m.metal,0,.075,-.335,R);
  B(.014,.016,.02,m.metal,0,.064,.045,R);Cx(.011,.024,m.metal,0,.078,.045,R,12);
  rail(R,m.metal,.066,-.1,.12);for(const z of[-.15,-.05])B(.03,.012,.012,m.metal,0,.064,z,R);
  // barrel
  Cz(.0085,.0085,.06,m.m2,0,.03,-.35,R,12);Cz(.0115,.0115,.03,m.m2,0,.03,-.365,R,12);
  P.muzzleBase=new V3(0,.03,-.38);P.tipLen=.022;P.tipR=.012;
  // handguard (wide tropical) + lower
  B(.046,.044,.15,m.furn,0,.017,-.26,R,0,0,0,.015);for(let i=0;i<5;i++)for(const s of[-1,1])B(.002,.03,.006,m.blk,s*.0231,.017,-.2-i*.028,R);
  B(.03,.04,.11,m.furn,0,-.012,.025,R);B(.03,.008,.08,m.furn,0,-.04,.005,R);B(.03,.03,.006,m.furn,0,-.025,-.033,R);B(.005,.018,.006,m.m2,0,-.024,-.012,R,.3);
  PF([[.045,-.03],[.052,-.065],[.06,-.11],[.072,-.116],[.097,-.11],[.1,-.104],['q',.093,-.06,.082,-.03]],.03,m.grip,R,0,.0025);B(.003,.012,.03,m.metal,-.0165,.01,.03,R);
  B(.03,.05,.045,m.metal,0,-.004,-.085,R);
  if(cfg.stock==='tac'){PF([[.07,.05],[.262,.05],[.268,-.045],[.255,-.05],[.15,-.012],[.07,.0]],.04,m.furn,R,0,.004);B(.044,.1,.014,m.rub,0,.0,.27,R,0,0,0,.004)}
  else{for(const s of[-1,1])Cz(.004,.004,.19,m.m2,s*.016,.035,.165,R,8);B(.05,.03,.02,m.metal,0,.035,.072,R);B(.05,.1,.022,m.rub,0,.012,.262,R);B(.05,.02,.04,m.metal,0,.05,.255,R)}
  P.ironY=.0795;P.ironEyeZ=.045+.12;P.railTop=.077;P.opticZ=-.1;
  P.side=new V3(.023,.017,-.27);P.under=new V3(0,-.005,-.27);
  P.magSeat=new V3(0,-.028,-.085);P.magGrab=new V3(0,-.075,-.09);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.4:1;stdMagPF(P.mag,m,k,[-.017,.017],[[.02,-.085],[-.004,-.165],[-.038,-.16],[-.022,-.075]],.021);B(.025,.008,.042,m.poly,0,-.166*k,-.021*k,P.mag,.15,0,0,.003)}
  P.H=new V3(0,.017,-.26);P.HR=E(PI/2,.75,0);P.Hs=1.12;
  return P;
}
function buildVSR(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'bolt',charge:'bolt'};
  PF([[-.43,.018],[-.11,.021],[.09,.022],[.13,.02],[.2,.055],[.36,.06],[.371,.054],[.373,-.095],[.355,-.101],['q',.25,-.075,.17,-.045],[.128,-.104],[.088,-.106],['q',.066,-.06,.05,-.03],[.0,-.028],[-.3,-.024],[-.43,-.014]],.04,m.furn,R,0,.004);B(.044,.15,.014,m.rub,0,-.02,.379,R,0,0,0,.004);
  Cx(.004,.044,m.m2,0,-.06,.33,R,8);Cx(.004,.044,m.m2,0,-.01,-.38,R,8);
  Cz(.016,.016,.19,m.metal,0,.04,-.008,R,18);B(.002,.014,.05,m.blk,.0162,.044,.01,R);
  P.bolt=new THREE.Group();P.bolt.position.set(0,.04,.06);R.add(P.bolt);Cz(.0125,.0125,.09,m.bolt,0,0,.04,P.bolt,14);B(.03,.007,.007,m.bolt,.017,-.006,.05,P.bolt,0,0,-.35);const kn=new THREE.Mesh(new THREE.SphereGeometry(.0085,10,8),m.metal);kn.position.set(.034,-.013,.05);P.bolt.add(kn);
  P.boltRest=P.bolt.position.clone();
  Cz(.0105,.0105,.62,m.metal,0,.04,-.41,R,14);Cz(.012,.012,.03,m.m2,0,.04,-.11,R,14);
  P.muzzleBase=new V3(0,.04,-.72);P.tipLen=.02;P.tipR=.0125;
  B(.012,.004,.06,m.metal,0,-.03,.03,R);B(.012,.022,.004,m.metal,0,-.02,.06,R);B(.005,.02,.006,m.m2,0,-.018,.02,R,.3);
  rail(R,m.metal,.056,-.01,.17);
  P.railTop=.067;P.opticZ=-.01;P.ironY=null;
  P.side=new V3(.021,.0,-.34);P.under=null;
  P.magSeat=new V3(0,-.03,-.035);P.magGrab=new V3(0,-.065,-.035);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);B(.03,cfg.mag==='ext'?.045:.03,.07,m.mag,0,cfg.mag==='ext'?-.012:-.005,0,P.mag);
  P.H=new V3(0,-.025,-.3);P.HR=E(PI/2,.9,0);P.Hs=1.15;
  return P;
}
function buildM870(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'pump',charge:'pump'};
  B(.034,.058,.19,m.metal,0,.025,-.0,R,0,0,0,.006);B(.002,.02,.07,m.blk,.0171,.03,-.02,R);B(.02,.002,.07,m.blk,0,-.0045,-.05,R);
  rail(R,m.metal,.054,.0,.15);
  Cz(.011,.011,.44,m.metal,0,.04,-.315,R,14);Cz(.012,.012,.38,m.metal,0,.005,-.285,R,14);
  B(.026,.05,.022,m.metal,0,.023,-.455,R);
  B(.003,.026,.012,m.metal,0,.064,-.51,R);
  // side saddle with spare shells
  B(.004,.03,.09,m.furn,-.019,.03,-.0,R);for(let i=0;i<4;i++){Cy(.0095,.026,MAT.shell,-.026,.03,-.03+i*.02,R,10);}
  P.pump=new THREE.Group();P.pump.position.set(0,.005,-.26);P.pumpRest=P.pump.position.clone();R.add(P.pump);Cz(.022,.022,.17,m.furn,0,0,0,P.pump,16);for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0222,.0018,4,16),m.furn);r.position.z=-.06+i*.024;P.pump.add(r)}
  B(.03,.03,.1,m.metal,0,-.015,.03,R);B(.012,.004,.06,m.metal,0,-.04,.02,R);B(.005,.02,.006,m.m2,0,-.03,.01,R,.3);
  gripPF(R,m,.016,.03);
  if(cfg.stock==='tac'){m4Stock(R,m,true)}else{PF([[.1,.045],[.14,.048],[.33,.028],[.345,-.075],[.33,-.081],[.2,-.03],[.1,-.002]],.04,m.furn,R,0,.004);B(.044,.112,.014,m.rub,0,-.026,.348,R,.1,0,0,.004)}
  P.muzzleBase=new V3(0,.04,-.535);P.tipLen=.03;P.tipR=.0125;
  P.iron=new THREE.Group();R.add(P.iron);const gr=new THREE.Mesh(new THREE.TorusGeometry(.006,.002,6,14),m.metal);gr.position.set(0,.077,.06);P.iron.add(gr);B(.004,.012,.01,m.metal,-.007,.071,.06,P.iron);B(.004,.012,.01,m.metal,.007,.071,.06,P.iron);
  P.ironY=.077;P.ironEyeZ=.06+.14;P.railTop=.065;P.opticZ=0;
  P.side=new V3(.014,.04,-.46);P.under=null;
  P.H=new V3(0,.005,-.26);P.HR=E(PI/2,.75,0);P.Hs=1.28;
  P.loadPort=new V3(0,-.01,-.06);
  return P;
}
function buildG17(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'pistol',charge:'slide'};
  PF([[-.148,.016],[.04,.016],[.058,.01],[.064,-.003],['q',.07,-.06,.084,-.118],[.08,-.125],[.03,-.124],['q',.008,-.08,.0,-.036],[-.004,-.041],[-.062,-.041],[-.069,-.035],[-.07,-.004],[-.148,-.004]],.0225,m.furn,R,0,.0022,[[[-.01,-.034],[-.056,-.034],[-.06,-.009],[-.012,-.007]]]);B(.02,.007,.034,m.furn,0,-.006,-.118,R);for(let i=0;i<2;i++)B(.021,.003,.004,m.blk,0,-.0095,-.11-i*.012,R);
  B(.006,.022,.007,m.furn,0,-.022,-.03,R,.25);B(.0025,.014,.003,m.furn,0,-.02,-.0325,R,.25);
  B(.0035,.007,.012,m.m2,-.0125,.012,-.042,R);for(const sd of[-1,1])PF([[.012,-.03],[.058,-.03],['q',.065,-.07,.074,-.105],[.035,-.11],['q',.024,-.07,.012,-.03]],.002,m.grip,R,sd*.0118,.0006);
  P.slide=new THREE.Group();R.add(P.slide);const SL=P.slide;
  PF([[.038,.0168],[.038,.0455],[-.136,.0455],['q',-.149,.0452,-.149,.034],[-.149,.0172]],.0254,m.metal,SL,0,.0022);
  for(let i=0;i<7;i++)for(const s of[-1,1])B(.0012,.02,.0022,m.blk,s*.0127,.031,.028-i*.0042,SL);
  B(.013,.0015,.032,m.blk,.004,.0457,-.03,SL);B(.011,.003,.03,m.m2,.004,.0445,-.03,SL);B(.0026,.006,.016,m.m2,.0128,.036,-.025,SL);
  B(.007,.007,.008,m.metal,-.0068,.048,.028,SL);B(.007,.007,.008,m.metal,.0068,.048,.028,SL);B(.02,.003,.008,m.metal,0,.0455,.028,SL);
  B(.002,.002,.001,m.white,-.0068,.0485,.0324,SL);B(.002,.002,.001,m.white,.0068,.0485,.0324,SL);
  B(.0038,.0075,.004,m.metal,0,.0485,-.142,SL);B(.0022,.0022,.001,m.white,0,.049,-.1398,SL);
  Cz(.0062,.0062,.002,m.blk,0,.031,-.1485,SL,12);
  if(cfg.muzzle==='supp')Cz(.0062,.0062,.02,m.m2,0,.031,-.155,R,12);
  P.muzzleBase=new V3(0,.031,-.151);P.tipLen=0;P.tipR=0;
  P.ironY=.0515;P.ironEyeZ=.37;P.railTop=null;
  P.side=new V3(0,-.009,-.118);P.sideUnder=true;P.under=null;
  P.magSeat=new V3(0,-.104,.035);P.magGrab=new V3(-.004,-.11,.04);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);P.mag.rotation.x=-.38;R.add(P.mag);
  B(.021,.1,.03,m.furn,0,.05,0,P.mag);if(cfg.mag==='ext'){B(.022,.085,.031,m.furn,0,-.042,0,P.mag);B(.03,.011,.048,m.furn,0,-.088,.002,P.mag)}else B(.03,.011,.048,m.furn,0,-.002,.002,P.mag);
  P.H=new V3(-.004,-.05,.012);P.HR=E(-.38,0,.12);P.Hs=1;
  return P;
}

/* ---------------- attachments ---------------- */
function addOptic(P,type,m){
  const y=P.railTop,z=P.opticZ,R=P.root;
  if(type==='reddot'){
    B(.02,.02,.045,m.metal,0,y+.01,z,R);B(.026,.006,.04,m.m2,0,y+.002,z,R);
    const tm=new THREE.MeshStandardMaterial({color:0x232427,roughness:.42,metalness:.8,side:THREE.DoubleSide});
    Cz(.0195,.0195,.11,tm,0,y+.038,z,R,24,true);Cz(.022,.022,.014,tm,0,y+.038,z-.052,R,24,true);Cz(.021,.021,.012,new THREE.MeshStandardMaterial({color:0x141414,roughness:.95,side:THREE.DoubleSide}),0,y+.038,z+.05,R,24,true);
    Cx(.008,.012,m.m2,.025,y+.038,z-.005,R,12);Cy(.008,.012,m.m2,0,y+.06,z-.005,R,12);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(.0185,24),m.glass);lens.position.set(0,y+.038,z-.045);R.add(lens);
    const d=new THREE.Mesh(new THREE.SphereGeometry(.00075,8,6),m.dot);d.position.set(0,y+.038,z-.044);R.add(d);const g=glowSprite(0xff3020,.004);g.position.copy(d.position);R.add(g);
    return{sightY:y+.038,eyeZ:z+.055+.13};
  }
  if(type==='holo'){
    B(.03,.012,.09,m.metal,0,y+.006,z,R);B(.03,.022,.03,m.metal,0,y+.02,z+.03,R);
    for(const s of[-1,1])B(.004,.036,.07,m.metal,s*.0165,y+.03,z-.005,R);
    B(.037,.005,.07,m.metal,0,y+.05,z-.005,R);
    for(const s of[-1,1])B(.006,.006,.012,m.m2,s*.008,y+.008,z+.052,R);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(.029,.03),m.glass);gl.position.set(0,y+.032,z-.035);R.add(gl);const gl2=gl.clone();gl2.position.z=z+.012;R.add(gl2);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.0042,.00028,6,32),m.dot);ring.position.set(0,y+.032,z-.034);R.add(ring);
    const d=new THREE.Mesh(new THREE.SphereGeometry(.0005,8,6),m.dot);d.position.set(0,y+.032,z-.034);R.add(d);
    for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]]){const t=new THREE.Mesh(new THREE.BoxGeometry(dx?.0016:.0004,dy?.0016:.0004,.0002),m.dot);t.position.set(dx*.0052,y+.032+dy*.0052,z-.034);R.add(t)}
    return{sightY:y+.032,eyeZ:z+.045+.14};
  }
  if(type==='scope'){
    for(const zz of[z-.045,z+.045]){B(.02,.014,.016,m.metal,0,y+.007,zz,R);Cz(.016,.016,.014,m.metal,0,y+.042,zz,R,18)}
    Cz(.0125,.0125,.18,m.metal,0,y+.042,z,R,18);
    Cz(.0125,.021,.06,m.metal,0,y+.042,z-.12,R,20);Cz(.021,.021,.03,m.metal,0,y+.042,z-.165,R,20);
    Cz(.017,.0135,.045,m.metal,0,y+.042,z+.11,R,18);Cz(.018,.018,.03,m.rub,0,y+.042,z+.145,R,18);
    Cy(.009,.016,m.m2,0,y+.06,z,R,14);Cx(.009,.016,m.m2,.018,y+.042,z,R,14);
    const lf=new THREE.Mesh(new THREE.CircleGeometry(.02,24),m.glass);lf.position.set(0,y+.042,z-.181);R.add(lf);
    return{sightY:y+.042,eyeZ:z+.16+.07,scope:true};
  }
  return null;
}
function addMuzzle(P,type,m,gunId){
  const b=P.muzzleBase,R=P.root;let len=0;
  if(gunId==='g17'){if(type==='supp'){Cz(.016,.016,.13,m.metal,0,b.y,b.z-.085,R,18);Cz(.0165,.0165,.008,m.m2,0,b.y,b.z-.148,R,18);len=.155}else len=0}
  else if(type==='supp'){Cz(.018,.018,.16,m.metal,0,b.y,b.z-.08,R,18);Cz(.0185,.0185,.01,m.m2,0,b.y,b.z-.155,R,18);Cz(.0185,.0185,.01,m.m2,0,b.y,b.z-.01,R,18);Cz(.004,.004,.002,m.blk,0,b.y,b.z-.161,R,8);len=.162}
  else if(type==='comp'){Cz(.0125,.0125,.05,m.metal,0,b.y,b.z-.025,R,14);for(let i=0;i<3;i++)for(const s of[-1,1])B(.003,.007,.006,m.blk,s*.0112,b.y+.003,b.z-.012-i*.012,R);Cz(.0045,.0045,.002,m.blk,0,b.y,b.z-.051,R,8);len=.052}
  else if(type==='breach'){Cz(.013,.013,.04,m.or,0,b.y,b.z-.02,R,12);for(let i=0;i<6;i++){const a=i/6*PI*2;B(.005,.005,.012,m.or,Math.cos(a)*.011,b.y+Math.sin(a)*.011,b.z-.046,R)}len=.052}
  else if(P.tipLen>0){Cz(P.tipR,P.tipR,P.tipLen,m.or,0,b.y,b.z-P.tipLen/2,R,14);Cz(P.tipR*.5,P.tipR*.5,.002,m.blk,0,b.y,b.z-P.tipLen-.001,R,10);len=P.tipLen}
  P.muzzle=new THREE.Object3D();P.muzzle.position.set(0,b.y,b.z-len-.004);R.add(P.muzzle);
}
function addUnder(P,type,m){if(!P.under||type==='none')return;const u=P.under,R=P.root;
  B(.024,.008,.04,m.m2,0,u.y-.004,u.z,R);
  if(type==='vgrip'){B(.026,.068,.03,m.furn,0,u.y-.042,u.z,R,-.08);B(.028,.008,.032,m.furn,0,u.y-.078,u.z+.003,R,-.08);P.Hpose={p:new V3(0,u.y-.042,u.z),r:E(-.08,0,0),s:1,e:new V3(-.2,-.32,u.z+.2)}}
  if(type==='agrip'){B(.028,.02,.075,m.furn,0,u.y-.016,u.z+.01,R,.42);P.Hpose={p:new V3(-.004,u.y-.012,u.z-.01),r:E(-1.05,.0,.12),s:1.05,e:new V3(-.2,-.3,u.z+.18)}}
}
function addSide(P,type,m){if(!P.side||type==='none')return;const s=P.side,R=P.root;
  const g=new THREE.Group();R.add(g);
  if(P.sideUnder){g.position.set(0,s.y-.013,s.z)}else{g.position.set(s.x+.012,s.y,s.z)}
  if(type==='laser'){B(.022,.024,.05,m.furn,0,0,0,g);B(.006,.006,.004,m.m2,.004,-.004,-.026,g);const l=new THREE.Mesh(new THREE.CircleGeometry(.003,10),MAT.laserLens);l.position.set(.004,-.004,-.0285);l.rotation.y=PI;g.add(l);P.laser=new THREE.Object3D();P.laser.position.set(.004,-.004,-.03);g.add(P.laser)}
  if(type==='light'){Cz(.0125,.0125,.07,m.metal,0,0,0,g,16);Cz(.0145,.0145,.018,m.metal,0,0,-.03,g,16);const l=new THREE.Mesh(new THREE.CircleGeometry(.012,16),MAT.lightLens);l.position.set(0,0,-.0395);l.rotation.y=PI;g.add(l);P.light=new THREE.Object3D();P.light.position.set(0,0,-.04);g.add(P.light)}
  if(!P.sideUnder)B(.008,.012,.03,m.m2,-.008,0,0,g);
}

/* ---------------- gun definitions ---------------- */
const OPT_LABEL={optic:'ศูนย์เล็ง',muzzle:'ปากลำกล้อง',under:'กริปหน้า',side:'ไฟ / เลเซอร์',mag:'แม็กกาซีน',stock:'พานท้าย',skin:'สีปืน'};
const OPT_NAMES={optic:{none:'ศูนย์เหล็ก',reddot:'เรดดอท',holo:'โฮโลกราฟิก',scope:'กล้อง 4x'},muzzle:{tip:'ปลายส้มมาตรฐาน',comp:'คอมเพนเซเตอร์',supp:'ท่อเก็บเสียง',breach:'หัวบรีชเชอร์'},under:{none:'ไม่ใส่',vgrip:'กริปตั้ง',agrip:'กริปเฉียง'},side:{none:'ไม่ใส่',laser:'เลเซอร์',light:'ไฟฉาย'},mag:{std:'มาตรฐาน',ext:'แม็กยาว'},stock:{std:'มาตรฐาน',tac:'แทคติคอล'}};
const GUNS={
 m4:{name:'M4 Carbine',short:'M4',cls:'ปืนไรเฟิล',build:buildM4,auto:true,rate:.085,mag:30,magExt:60,reserve:210,dmg:34,speed:78,spread:.022,adsSpread:.003,pellets:1,
  hip:new V3(.11,-.1,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.14,-.2),sprintR:E(-.38,.78,.28),adsFov:58,swayK:90,swayD:11,mass:1,
  recoil:{z:.028,y:.004,rx:.032,ry:.01,rz:.02,cam:.0065,climb:.0032},rh:{p:new V3(0,-.058,.05),r:E(-.36,0,0),e:new V3(.17,-.24,.33),s:new V3(.22,-.36,.46)},lhE:new V3(-.2,-.24,-.06),lhS:new V3(-.34,-.4,.36),
  snd:{f:2400,low:700,pitch:1},opts:{optic:['none','reddot','holo','scope'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'reddot',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black'}},
 ak:{name:'AK-74 Style Rifle',short:'AK',cls:'ปืนไรเฟิล',build:buildAK,auto:true,rate:.1,mag:30,magExt:45,reserve:180,dmg:38,speed:80,spread:.025,adsSpread:.004,pellets:1,
  hip:new V3(.11,-.098,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.14,-.2),sprintR:E(-.38,.78,.28),adsFov:60,swayK:80,swayD:10,mass:1.1,
  recoil:{z:.032,y:.006,rx:.042,ry:.014,rz:.024,cam:.008,climb:.0043},rh:{p:new V3(0,-.05,.058),r:E(-.3,0,0),e:new V3(.17,-.24,.34),s:new V3(.22,-.36,.47)},lhE:new V3(-.2,-.25,-.08),lhS:new V3(-.34,-.4,.34),
  snd:{f:1900,low:550,pitch:.85},opts:{optic:['none','reddot','holo','scope'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['wood','black','fde','od','gray','camo']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'wood'}},
 mp5:{name:'MP5 Style SMG',short:'MP5',cls:'ปืนกลมือ',build:buildMP5,auto:true,rate:.068,mag:30,magExt:50,reserve:240,dmg:26,speed:70,spread:.02,adsSpread:.005,pellets:1,
  hip:new V3(.1,-.1,-.29),hipR:E(0,.04,0),sprint:new V3(.04,-.15,-.2),sprintR:E(-.45,.7,.3),adsFov:62,swayK:120,swayD:12,mass:.8,
  recoil:{z:.02,y:.003,rx:.02,ry:.008,rz:.014,cam:.0042,climb:.0022},rh:{p:new V3(0,-.055,.058),r:E(-.25,0,0),e:new V3(.16,-.24,.32),s:new V3(.22,-.36,.45)},lhE:new V3(-.19,-.25,-.04),lhS:new V3(-.33,-.4,.36),
  snd:{f:2800,low:800,pitch:1.15},opts:{optic:['none','reddot','holo'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black'}},
 vsr:{name:'VSR Style Sniper',short:'VSR',cls:'ปืนสไนเปอร์',build:buildVSR,auto:false,rate:.1,mag:10,magExt:20,reserve:60,dmg:100,speed:115,spread:.06,adsSpread:.0004,pellets:1,
  hip:new V3(.11,-.1,-.32),hipR:E(0,.035,0),sprint:new V3(.04,-.15,-.22),sprintR:E(-.4,.8,.25),adsFov:55,swayK:70,swayD:10,mass:1.3,
  recoil:{z:.05,y:.01,rx:.07,ry:.02,rz:.03,cam:.022,climb:.006},rh:{p:new V3(0,-.044,.08),r:E(-.5,0,0),e:new V3(.17,-.25,.36),s:new V3(.22,-.37,.49)},lhE:new V3(-.2,-.28,-.06),lhS:new V3(-.34,-.42,.36),
  snd:{f:1500,low:400,pitch:.7,spring:true},opts:{optic:['scope','reddot','holo'],muzzle:['tip','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan','camo','wood']},
  def:{optic:'scope',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'od'}},
 m870:{name:'M870 Style Shotgun',short:'M870',cls:'ปืนลูกซอง',build:buildM870,auto:false,rate:.1,mag:6,magExt:6,reserve:36,dmg:40,speed:62,spread:.05,adsSpread:.035,pellets:3,
  hip:new V3(.11,-.105,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.15,-.2),sprintR:E(-.4,.75,.28),adsFov:62,swayK:85,swayD:10,mass:1.2,
  recoil:{z:.05,y:.012,rx:.075,ry:.02,rz:.03,cam:.018,climb:.005},rh:{p:new V3(0,-.055,.074),r:E(-.3,0,0),e:new V3(.17,-.24,.35),s:new V3(.22,-.36,.48)},lhE:new V3(-.2,-.26,-.06),lhS:new V3(-.34,-.4,.36),
  snd:{f:1300,low:350,pitch:.8},opts:{optic:['none','reddot','holo'],muzzle:['tip','breach'],side:['none','laser','light'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo','wood']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'tac',skin:'black'}},
 g17:{name:'G17 Style Pistol',short:'G17',cls:'ปืนพก',build:buildG17,auto:false,rate:.1,mag:17,magExt:33,reserve:85,dmg:34,speed:72,spread:.018,adsSpread:.004,pellets:1,
  hip:new V3(.085,-.1,-.36),hipR:E(.02,.05,0),sprint:new V3(.03,-.19,-.26),sprintR:E(-.75,.35,.15),adsFov:62,swayK:150,swayD:13,mass:.6,
  recoil:{z:.034,y:.008,rx:.11,ry:.015,rz:.03,cam:.012,climb:.005},rh:{p:new V3(0,-.045,.017),r:E(-.38,0,0),e:new V3(.11,-.19,.3),s:new V3(.22,-.34,.56)},lhE:new V3(-.13,-.2,.28),lhS:new V3(-.24,-.34,.54),
  snd:{f:1900,low:600,pitch:1,pistol:true},opts:{muzzle:['tip','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black'}},
};
const PRIMARIES=['m4','ak','mp5','vsr','m870'];
const STATS={m4:[34,82,62,70,40],ak:[38,70,48,60,40],mp5:[26,95,80,85,45],vsr:[100,12,25,35,15],m870:[80,18,30,55,8],g17:[34,40,70,95,25]};
const STAT_NAMES=['พลังยิง','อัตรายิง','คุมแรงถีบ','ความคล่อง','กระสุน'];
let loadout={primary:'m4',guns:{}};try{const L=JSON.parse(localStorage.getItem('bbw-loadout')||'null');if(L&&GUNS[L.primary])loadout=L}catch(e){}
for(const id in GUNS){loadout.guns[id]=Object.assign({},GUNS[id].def,loadout.guns[id]||{});for(const k in GUNS[id].opts){if(!GUNS[id].opts[k].includes(loadout.guns[id][k]))loadout.guns[id][k]=GUNS[id].opts[k][0]}}
function saveLoadout(){try{localStorage.setItem('bbw-loadout',JSON.stringify(loadout))}catch(e){}}

// build a complete weapon (model + stats) from its loadout
function buildWeapon(id){
  const d=GUNS[id],cfg=loadout.guns[id],m=skinMats(cfg.skin);
  const P=d.build(cfg,m);
  const opt=P.railTop!=null&&cfg.optic&&cfg.optic!=='none'?addOptic(P,cfg.optic,m):null;
  if(P.iron)P.iron.visible=!opt;if(P.ironDown)P.ironDown.visible=!!opt;
  addMuzzle(P,cfg.muzzle,m,id);addUnder(P,cfg.under,m);addSide(P,cfg.side,m);
  P.root.traverse(o=>{if(o.isMesh){o.frustumCulled=false}});
  const sightY=opt?opt.sightY:P.ironY,eyeZ=opt?opt.eyeZ:P.ironEyeZ;
  const w=Object.assign({},d,{id,cfg,P,mats:m,kind:P.kind,charge:P.charge});
  w.ads=new V3(0,-sightY,-eyeZ);w.adsR=E(0,0,0);
  w.scope=!!(opt&&opt.scope);w.adsFov=w.scope?22:cfg.optic==='holo'?d.adsFov-3:d.adsFov;
  w.mag=cfg.mag==='ext'?d.magExt:d.mag;w.ammo=w.mag;w.res=d.reserve;
  const rc=Object.assign({},d.recoil);let rk=1;
  if(cfg.muzzle==='supp')rk*=.9;if(cfg.muzzle==='comp'){rc.rx*=.8;rc.climb*=.72}
  if(cfg.under==='vgrip')rk*=.85;if(cfg.under==='agrip')rk*=.92;if(cfg.stock==='tac'&&id!=='g17')rk*=.92;
  for(const k in rc)rc[k]*=rk;w.recoil=rc;
  w.spread=d.spread*(cfg.side==='laser'?.7:1);
  w.adsSpeed=(cfg.under==='agrip'?1.2:1)*(cfg.mag==='ext'?.9:1)*(w.scope?.8:1);
  w.suppressed=cfg.muzzle==='supp';
  const hp=P.Hpose;w.lh={p:hp?hp.p:P.H,r:hp?hp.r:P.HR,sc:hp?hp.s:P.Hs,e:hp?hp.e:d.lhE,s:d.lhS};
  w.attName=[opt?OPT_NAMES.optic[cfg.optic]:null,cfg.muzzle==='supp'?'เก็บเสียง':null,cfg.side!=='none'?OPT_NAMES.side[cfg.side]:null].filter(Boolean).join(' · ');
  return w;
}

/* ---------------- hands & arms ---------------- */
function makeHand(s){
  const g=new THREE.Group(),M=MAT;
  B(.03,.086,.072,M.glove,s*.027,0,.012,g);B(.012,.08,.05,M.glove2,s*.041,0,.016,g);
  for(let i=0;i<4;i++){const y=.03-i*.02;B(.05,.018,.024,M.glove,s*.008,y,-.027,g);B(.017,.017,.03,M.glove,-s*.02,y,-.012,g)}
  B(.018,.018,.052,M.glove,-s*.019,.044,.006,g,0,s*.35,0);B(.04,.03,.05,M.glove2,s*.028,-.035,.05,g,.4);
  g.userData.wrist=new V3(s*.03,-.045,.07);return g;
}
function makeArm(){const g=new THREE.Group();const fa=new THREE.Mesh(new THREE.CylinderGeometry(.034,.05,1,12),MAT.sleeve);g.add(fa);const ua=new THREE.Mesh(new THREE.CylinderGeometry(.05,.058,1,12),MAT.sleeve);g.add(ua);return{g,fa,ua}}
const Y=new V3(0,1,0);
function placeLimb(m,a,b){_a.subVectors(b,a);const l=_a.length();m.position.copy(a).addScaledVector(_a,.5);m.quaternion.setFromUnitVectors(Y,_a.divideScalar(l));m.scale.set(1,l,1)}
const rightHand=makeHand(1),leftHand=makeHand(-1),rArm=makeArm(),lArm=makeArm();
vmRoot.add(rArm.g,lArm.g);
// shell & held items
const shellMesh=new THREE.Group();{Cy(.0095,.05,MAT.shell,0,0,0,shellMesh,12);Cy(.0098,.012,MAT.brass,0,-.024,0,shellMesh,12)}
