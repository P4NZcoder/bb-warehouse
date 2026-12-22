/* ---------------- real CC0 surface textures (ambientCG via fps-asset-kit) ---------------- */
(function(){if(typeof PBRTEX==='undefined')return;const mk=(uri,rep,srgb)=>{const t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.copy(rep);t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=uri;return t};
  const R={floor:2,conc:1.4,pallet:1};
  for(const k in R){const m=MAT[k],T=PBRTEX[k];if(!m||!T)continue;const rep=(m.map&&m.map.repeat?m.map.repeat.clone():new THREE.Vector2(1,1)).multiplyScalar(R[k]);
    m.map=mk(T.c,rep,true);m.normalMap=mk(T.n,rep,false);m.normalScale.set(1,1);m.roughnessMap=mk(T.r,rep,false);m.roughness=1;m.color.set(k==='pallet'?0xb08a60:0xffffff);m.needsUpdate=true}})();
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
  if(holes)for(const hp of holes){const h=new THREE.Path();hp.forEach((p,i)=>p[0]==='q'?h.quadraticCurveTo(-p[1],p[2],-p[3],p[4]):i?h.lineTo(-p[0],p[1]):h.moveTo(-p[0],p[1]));h.closePath();s.holes.push(h)}
  const d=Math.max(w-2*b,1e-4);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);g.rotateY(PI/2);
  const m=new THREE.Mesh(g,mat);m.position.x=x;par.add(m);return m}
function Cz(r1,r2,len,mat,x,y,z,par,seg=16,open=false){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,seg,1,open),mat);m.rotation.x=PI/2;m.position.set(x,y,z);par.add(m);return m}
function Cx(r,len,mat,x,y,z,par,seg=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),mat);m.rotation.z=PI/2;m.position.set(x,y,z);par.add(m);return m}
function Cy(r,len,mat,x,y,z,par,seg=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),mat);m.position.set(x,y,z);par.add(m);return m}
// picatinny rail: base bottom at y0, top at y0+.011
function rail(par,m,y0,z,len,w=.022){B(w,.007,len,m,0,y0+.0035,z,par);const n=Math.max(2,Math.round(len/.0185));for(let i=0;i<n;i++)B(w,.004,.007,m,0,y0+.009,z+len/2-.006-i*(len-.012)/(n-1),par)}

function gripPF(R,m,dz=0,w=.027,dy=0){const P=(z,y)=>[z+dz,y+dy];const g=PF([P(.04,-.034),P(.047,-.06),P(.044,-.072),P(.055,-.085),P(.066,-.118),P(.072,-.124),P(.1,-.12),P(.104,-.113),['q',.096+dz,-.06+dy,.077+dz,-.034+dy]],w,m.grip,R,0,.002);
  for(const sd of[-1,1])PF([P(.052,-.05),P(.07,-.05),P(.088,-.108),P(.076,-.11)],.002,m.blk,R,sd*(w/2+.0004),.0004);return g}
// cross-section extruded along the barrel axis (z)
function CSZ(pts,len,mat,par,y=0,z=0,b=.002,x=0){const s=new THREE.Shape();pts.forEach(([a,c],i)=>i?s.lineTo(a,c):s.moveTo(a,c));s.closePath();const d=Math.max(len-2*b,1e-4);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b*.8,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);par.add(m);return m}
function octPts(w,h,c){const x=w/2,y=h/2;return[[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]}
function ringPF(par,mat,outer,hole,w,x=0){return PF(outer,w,mat,par,x,.0012,[hole])}
function screw(par,m,x,y,z,r=.0028){const c=Cx(r,.002,m.m2,x,y,z,par,10);B(.0004,r*1.5,.0008,m.blk,x+Math.sign(x)*.0011,y,z,par);return c}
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
/* ---------------- FX skins: original glowing skin lines (animated in the shader, work on every gun model) ---------------- */
const FXSKINS={
  neon:{n:'นีออนวงจร',k:0,a:0x0e0a24,b:0x1c0c38,g:0x20e0ff,g2:0xff30d8,tr:0x40f0ff,fl:0x8af4ff,rank:0},
  glacier:{n:'ธารน้ำแข็ง',k:2,a:0xd6e8f4,b:0x6f9fca,g:0x8fe4ff,tr:0xb0f0ff,fl:0xdaf8ff,rank:1},
  magma:{n:'แมกม่า',k:1,a:0x0b0909,b:0x1c0b06,g:0xff5410,tr:0xff6a1a,fl:0xffa040,rank:3},
  royal:{n:'ทองจักรพรรดิ',k:3,a:0xefe9dc,b:0xc9a54a,g:0xffc23a,tr:0xffd860,fl:0xffe28e,rank:5},
  void:{n:'ห้วงอวกาศ',k:4,a:0x07061a,b:0x3a0f66,g:0xb070ff,g2:0x60d0ff,tr:0xc890ff,fl:0xd6a8ff,rank:6}};
for(const k in FXSKINS)SKINS[k]=Object.assign({metal:0x232427,furn:0x1b1c1e,fx:true},FXSKINS[k]);
const SKIN_T={value:0};const FXC=new Map();
const FX_HEAD=`uniform float uT,uK;uniform vec3 uA,uB,uG,uG2;varying vec3 vSP;
float fxH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fxN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fxH(i),fxH(i+vec2(1.,0.)),f.x),mix(fxH(i+vec2(0.,1.)),fxH(i+vec2(1.,1.)),f.x),f.y);}
vec3 fxGlow(vec3 p){
  if(uK<.5){vec2 q=p.zy*34.;vec2 c=floor(q);vec2 g=abs(fract(q)-.5);float h=fxH(c+floor(p.x*34.));
    float ln=smoothstep(.43,.49,max(g.x,g.y))*step(.6,h);float pu=.3+.7*pow(.5+.5*sin(p.z*16.-uT*5.),3.);
    return mix(uG,uG2,step(.5,fract(h*7.)))*ln*pu*2.4;}
  if(uK<1.5){float n=fxN(p.zy*15.+p.x*9.)*.7+fxN(p.zy*38.+3.1)*.3;float cr=smoothstep(.028,.0,abs(n-.52));
    return uG*cr*(1.5+.9*sin(uT*2.2+n*11.))+uG*.06;}
  float s=fract(p.z*.8+p.y*.55-uT*.32);float band=smoothstep(.07,.0,abs(s-.5));
  if(uK<2.5){float f=fxN(p.zy*26.+p.x*11.);float e=smoothstep(.035,.0,abs(f-.5));return uG*(band*1.5+e*.55);}
  if(uK<3.5){float w=abs(fract(p.y*24.+sin(p.z*42.)*.22)-.5);float ln=smoothstep(.07,.0,w);return uG*(ln*.8+band*1.6);}
  vec3 q=p*210.;float h=fxH(floor(q.zy)+vec2(floor(q.x)*.137,0.));float st=step(.972,h)*(.45+.55*sin(uT*3.+h*60.));
  return mix(uG,uG2,h)*st*3.+uG*.18*fxN(p.zy*5.+vec2(uT*.08,0.));}
`;
const FX_DIFF=`
float fxL=dot(diffuseColor.rgb,vec3(.299,.587,.114));
vec3 fxC=mix(uA,uB,clamp(vSP.z*1.3+.55,0.,1.));
if(uK>3.5)fxC=mix(uA,uB,clamp(fxN(vSP.zy*5.+vec2(uT*.04,0.))*1.4-.2,0.,1.));
diffuseColor.rgb=fxC*clamp(.5+fxL*4.,.4,1.6);
`;
function fxMat(src,sk){const key=src.uuid+'|'+sk;let m=FXC.get(key);if(m)return m;const s=SKINS[sk];m=src.clone();
  const U={uT:SKIN_T,uK:{value:s.k},uA:{value:new THREE.Color(s.a)},uB:{value:new THREE.Color(s.b)},uG:{value:new THREE.Color(s.g)},uG2:{value:new THREE.Color(s.g2||s.g)}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vSP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSP=position;');
    sh.fragmentShader=FX_HEAD+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+FX_DIFF).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fxGlow(vSP);')};
  m.customProgramCacheKey=()=>'bbfx1';
  if(s.k===2||s.k===3){m.roughness=Math.min(m.roughness,.38);if(!m.metalnessMap)m.metalness=Math.max(m.metalness,.55)}else if(s.k===4){m.roughness=Math.min(m.roughness,.3)}
  FXC.set(key,m);return m}
function applySkinFx(root,sk){const s=SKINS[sk];if(!s||!s.fx)return;
  root.traverse(o=>{if(!o.isMesh)return;const sw=mt=>(!mt||!mt.isMeshStandardMaterial||mt.transparent||mt===MAT.orange||mt===MAT.glass||mt===MAT.dot||mt===MAT.white)?mt:fxMat(mt,sk);
    o.material=Array.isArray(o.material)?o.material.map(sw):sw(o.material)})}
function skinUnlocked(sk){const s=SKINS[sk];return!s||!s.fx||(typeof PROG==='undefined'?true:rankOf(PROG.xp)>=s.rank)}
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
  // lower receiver (forged silhouette with flared magwell)
  PF([[.11,.015],[-.128,.015],[-.13,-.004],[-.131,-.06],[-.138,-.084],[-.136,-.09],[-.034,-.09],[-.032,-.084],[-.033,-.022],[.05,-.022],[.084,-.022],[.1,-.008],[.11,.0]],.03,m.metal,R,0,.0022);
  PF([[-.128,-.084],[-.04,-.084],[-.04,-.09],[-.128,-.09]],.0312,m.metal,R,0,.0008);
  // trigger guard loop + trigger
  ringPF(R,m.metal,[[-.03,-.02],[.044,-.02],[.044,-.032],[.034,-.038],[-.022,-.038],[-.03,-.032]],[[-.024,-.024],[.038,-.024],[.038,-.03],[.03,-.034],[-.018,-.034]],.011);
  PF([[.006,-.012],[.012,-.012],['q',.018,-.025,.008,-.034],[.004,-.031],['q',.01,-.022,.006,-.012]],.005,m.m2,R,0,.0008);
  // controls: selector, bolt catch, mag release, takedown pins
  PF([[.03,.0],[.05,.0],[.056,-.005],[.05,-.01],[.03,-.006]],.003,m.m2,R,-.0165,.0006);Cx(.005,.004,m.m2,-.0165,-.004,.04,R,12);
  PF([[-.05,.006],[-.038,.006],[-.036,-.014],[-.046,-.016]],.003,m.m2,R,-.0165,.0006);
  Cx(.0045,.006,m.m2,.0168,-.034,-.03,R,10);B(.006,.012,.012,m.metal,.0166,-.034,-.03,R,0,0,0,.002);
  for(const z of[.085,-.112])for(const sx of[-1,1])screw(R,m,sx*.0153,.003,z,.0032);
  gripPF(R,m,0,.027,.012);
  // upper receiver
  PF([[.112,.016],[.112,.052],[.1,.058],[-.126,.058],[-.126,.016]],.029,m.metal,R,0,.0022);
  B(.012,.012,.03,m.metal,.016,.028,.04,R,0,0,0,.002);// forward assist housing base
  const fa=Cz(.0068,.0068,.032,m.metal,.02,.044,.056,R,14);fa.rotation.set(PI/2,0,-.25);Cz(.0072,.0072,.008,m.m2,.021,.044,.07,R,14).rotation.set(PI/2,0,-.25);
  for(let i=0;i<4;i++)B(.0006,.009,.002,m.blk,.0275,.044,.061+i*.003,R);
  PF([[.02,.03],[.052,.03],[.052,.052],[.035,.058]],.006,m.metal,R,.0168,.0012);// brass deflector
  B(.002,.017,.05,m.blk,.0151,.036,-.006,R);
  P.bolt=B(.003,.011,.044,m.bolt,.0146,.036,-.006,R);
  P.dust=new THREE.Group();P.dust.position.set(.0158,.0275,-.006);R.add(P.dust);B(.002,.019,.054,m.m2,0,.0095,0,P.dust);for(let i=0;i<5;i++)B(.0006,.016,.002,m.blk,.0012,.0095,-.02+i*.01,P.dust);
  P.ch=new THREE.Group();P.ch.position.set(0,.052,.112);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.012,.008,.03,m.metal,0,0,0,P.ch);PF([[.008,.004],[.02,.004],[.022,-.004],[.008,-.004]],.05,m.metal,P.ch,0,.0015);
  rail(R,m.metal,.058,-.008,.232);
  m4Stock(R,m,cfg.stock==='tac');
  // free-float M-LOK handguard (octagonal) with slots
  CSZ(octPts(.044,.046,.012),.31,m.metal,R,.034,-.283,.003);
  rail(R,m.metal,.0575,-.283,.31);
  for(let i=0;i<6;i++){const z=-.16-i*.045;for(const sd of[-1,1]){B(.0016,.009,.03,m.blk,sd*.0216,.034,z,R);const d=B(.0016,.007,.03,m.blk,sd*.0172,.051,z,R);d.rotation.z=sd*PI/4;const d2=B(.0016,.007,.03,m.blk,sd*.0172,.017,z,R);d2.rotation.z=-sd*PI/4}B(.008,.0016,.03,m.blk,0,.0112,z,R)}
  Cz(.0235,.0235,.012,m.m2,0,.034,-.125,R,20);for(let i=0;i<8;i++){const a=i/8*PI*2;B(.003,.003,.012,m.blk,Math.cos(a)*.022,.034+Math.sin(a)*.022,-.125,R)}
  for(const sd of[-1,1])screw(R,m,sd*.0221,.034,-.42,.0022);
  B(.02,.008,.02,m.m2,.0,.0105,-.41,R);Cx(.006,.03,m.m2,0,.006,-.41,R,10);// QD sling point
  // barrel with gas block, then flash hider
  Cz(.009,.0082,.14,m.m2,0,.034,-.49,R,14);Cz(.0115,.0115,.02,m.metal,0,.034,-.444,R,14);
  P.muzzleBase=new V3(0,.034,-.56);P.tipLen=.056;P.tipR=.0115;P.tipSlots=true;
  // flip-up irons
  P.iron=new THREE.Group();R.add(P.iron);const rt=.0685;
  B(.018,.012,.022,m.metal,0,rt+.006,.09,P.iron);const ap=new THREE.Mesh(new THREE.TorusGeometry(.0045,.0014,6,14),m.metal);ap.position.set(0,rt+.017,.094);P.iron.add(ap);
  B(.016,.01,.022,m.metal,0,rt+.005,-.405,P.iron);ringPF(P.iron,m.metal,[[-.41,rt+.01],[-.4,rt+.01],[-.4,rt+.026],[-.41,rt+.026]],[[-.408,rt+.012],[-.402,rt+.012],[-.402,rt+.024],[-.408,rt+.024]],.014);B(.0022,.012,.0022,m.metal,0,rt+.016,-.405,P.iron);
  P.ironDown=new THREE.Group();R.add(P.ironDown);B(.018,.008,.022,m.metal,0,rt+.004,.09,P.ironDown);B(.016,.008,.022,m.metal,0,rt+.004,-.405,P.ironDown);
  P.ironY=rt+.016;P.ironEyeZ=.094+.13;
  P.railTop=rt;P.opticZ=0;P.side=new V3(.022,.034,-.36);P.under=new V3(0,.011,-.31);
  P.magSeat=new V3(0,-.075,-.083);P.magGrab=new V3(0,-.12,-.087);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.45:1;stdMagPF(P.mag,m,k,[-.032,.032],[[.034,-.09],[.008,-.165],[-.058,-.155],[-.038,-.075]],.0235);B(.028,.009,.072,m.poly,0,-.164*k,-.025*k,P.mag,.15,0,0,.003);for(const sd of[-1,1])PF([[-.02,.0],[.016,.0],['q',.018,-.08*k,.0,-.15*k],[-.04,-.142*k],['q',-.026,-.07*k,-.02,.0]],.003,m.mag,P.mag,sd*.0118,.0008)}
  P.H=new V3(0,.032,-.3);P.HR=E(PI/2,.75,0);P.Hs=1.12;
  return P;
}
function buildAK(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'ak'};
  // stamped receiver with rear tang
  PF([[-.232,.036],[-.19,.04],[.094,.04],[.112,.03],[.114,-.006],[.1,-.012],[-.232,-.012]],.032,m.metal,R,0,.002);
  B(.0328,.004,.27,m.m2,0,-.01,-.045,R);// bottom rail of receiver
  // dust cover: rounded with three stamped ribs
  CSZ([[-.0158,.038],[.0158,.038],[.0158,.05],[.012,.058],[.005,.0615],[-.005,.0615],[-.012,.058],[-.0158,.05]],.27,m.metal,R,0,-.045,.0012);
  for(const x of[-.007,0,.007])B(.0022,.0018,.2,m.metal,x,.0618,-.05,R,0,0,0,.0006);
  B(.006,.006,.012,m.m2,0,.051,.093,R);// recoil spring button
  B(.002,.017,.072,m.blk,.0161,.027,-.04,R);// ejection port
  // rivets
  for(const[y,z]of[[.0,-.17],[.0,-.15],[.03,-.17],[.0,.05],[.0,.085],[.028,.09],[-.004,-.11]])for(const s of[-1,1])screw(R,m,s*.0163,y,z,.0022);
  // selector lever (right side)
  B(.0022,.02,.11,m.metal,.0168,.03,.03,R);B(.0022,.01,.022,m.metal,.0168,.02,-.031,R);B(.003,.005,.014,m.metal,.0172,.014,.086,R);
  // rear sight block + tangent leaf
  B(.03,.032,.056,m.metal,0,.042,-.212,R);B(.026,.01,.05,m.metal,0,.06,-.214,R);
  B(.02,.004,.055,m.metal,0,.0665,-.212,R);B(.012,.007,.006,m.metal,0,.0715,-.19,R);B(.003,.003,.001,m.blk,0,.0735,-.1868,R);
  B(.008,.006,.01,m.m2,.012,.066,-.205,R);
  // gas tube + upper handguard
  Cz(.0095,.0095,.2,m.metal,0,.056,-.34,R,12);
  CSZ([[-.016,.044],[.016,.044],[.017,.054],[.013,.063],[.006,.067],[-.006,.067],[-.013,.063],[-.017,.054]],.155,m.furn,R,0,-.317,.002);
  // lower handguard (palm swells + finger grooves)
  CSZ([[-.02,.04],[.02,.04],[.023,.028],[.023,.004],[.018,-.008],[.009,-.012],[-.009,-.012],[-.018,-.008],[-.023,.004],[-.023,.028]],.18,m.furn,R,0,-.325,.003);
  for(let i=0;i<4;i++)for(const s of[-1,1])B(.002,.006,.026,m.blk,s*.0232,.012,-.265-i*.04,R,0,0,0,.0006);
  // handguard retainers
  B(.048,.056,.012,m.metal,0,.016,-.234,R,0,0,0,.002);B(.048,.054,.012,m.metal,0,.016,-.417,R,0,0,0,.002);
  B(.004,.012,.014,m.m2,.024,.03,-.234,R);
  // gas block with chevron + cleaning rod
  B(.024,.044,.03,m.metal,0,.04,-.438,R,0,0,0,.003);Cz(.0105,.0105,.03,m.metal,0,.056,-.44,R,12);
  Cz(.003,.003,.32,m.m2,0,-.004,-.42,R,8);
  // barrel + front sight block (hooded post)
  Cz(.0085,.0095,.16,m.m2,0,.02,-.5,R,14);
  B(.022,.026,.034,m.metal,0,.031,-.562,R,0,0,0,.003);B(.012,.02,.014,m.metal,0,.05,-.562,R);
  B(.003,.018,.003,m.metal,0,.066,-.562,R);for(const s of[-1,1])B(.003,.026,.012,m.metal,s*.0095,.064,-.562,R);
  screw(R,m,.0112,.024,-.556,.0018);screw(R,m,-.0112,.024,-.556,.0018);
  P.muzzleBase=new V3(0,.02,-.58);P.tipLen=.07;P.tipR=.012;P.brake=true;
  // trigger guard (loop), trigger, pistol grip
  ringPF(R,m.metal,[[-.036,-.01],[.064,-.01],[.064,-.016],['q',.062,-.035,.048,-.035],[-.026,-.035],[-.036,-.028]],[[-.027,-.016],[.046,-.016],['q',.054,-.016,.054,-.026],[.052,-.029],[-.024,-.029]],.012);
  PF([[.004,-.011],[.012,-.011],['q',.012,-.024,.004,-.03],[.0,-.029],['q',.006,-.022,.004,-.011]],.005,m.m2,R,0,.0008);
  PF([[.045,-.011],[.05,-.05],[.06,-.098],[.072,-.103],[.098,-.096],[.101,-.09],['q',.093,-.048,.082,-.011]],.03,m.grip,R,0,.0025);
  for(let i=0;i<5;i++)for(const s of[-1,1])B(.0015,.003,.016,m.blk,s*.0152,-.03-i*.013,.068+i*.003,R,-.3,0,0,.0004);
  screw(R,m,0,-.095,.083,.003).rotation.set(0,0,0);
  // charging handle (right side)
  P.ch=new THREE.Group();P.ch.position.set(.017,.04,-.075);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.004,.006,.02,m.metal,.002,0,0,P.ch);Cx(.0055,.02,m.metal,.012,0,-.004,P.ch,10);
  // stock
  if(cfg.stock==='tac'){Cz(.014,.014,.2,m.m2,0,.02,.22,R);B(.04,.03,.05,m.metal,0,.015,.13,R);B(.036,.05,.15,m.furn,0,.018,.28,R);B(.02,.06,.13,m.furn,0,-.024,.29,R,-.12);B(.042,.11,.022,m.rub,0,-.008,.36,R)}
  else{PF([[.11,.04],[.14,.044],[.352,.02],[.362,-.088],[.348,-.097],[.25,-.056],[.11,-.01]],.04,m.furn,R,0,.004);B(.044,.112,.012,m.metal,0,-.036,.364,R,.06,0,0,.003);B(.034,.054,.03,m.metal,0,.014,.118,R,0,0,0,.003);screw(R,m,.0202,-.065,.355,.0025);B(.006,.012,.02,m.m2,.021,.01,.3,R)}
  P.ironY=.0745;P.ironEyeZ=-.19+.24;P.railTop=.071;P.opticZ=-.03;
  rail(R,m.metal,.06,-.03,.18);
  P.side=new V3(.022,.01,-.33);P.under=new V3(0,-.011,-.33);
  P.magSeat=new V3(0,-.008,-.075);P.magGrab=new V3(0,-.06,-.09);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);R.add(P.mag);
  {const k=cfg.mag==='ext'?1.3:1;stdMagPF(P.mag,m,k,[-.036,.036],[[.042,-.09],[-.025,-.19],[-.095,-.165],[-.05,-.075]],.027);B(.031,.008,.075,m.mag,0,-.183*k,-.06*k,P.mag,.32,0,0,.003);for(const sd of[-1,1])PF([[-.02,.0],[.02,.0],['q',.026,-.08*k,-.026*k,-.16*k],[-.07*k,-.142*k],['q',-.036*k,-.065*k,-.02,.0]],.003,m.mag,P.mag,sd*.0138,.0008)}
  P.H=new V3(0,.012,-.32);P.HR=E(PI/2,.75,0);P.Hs=1.14;
  return P;
}
function buildMP5(cfg,m){
  const R=new THREE.Group(),P={root:R,kind:'mag',charge:'hk'};
  // round stamped receiver with side ribs + end caps
  CSZ([[-.016,.005],[.016,.005],[.016,.04],[.0143,.05],[.008,.0565],[0,.0585],[-.008,.0565],[-.0143,.05],[-.016,.04]],.26,m.metal,R,0,-.06,.0012);
  for(const s of[-1,1])B(.0018,.004,.22,m.metal,s*.0165,.026,-.06,R,0,0,0,.0006);
  B(.034,.05,.008,m.m2,0,.031,.072,R,0,0,0,.002);B(.03,.046,.006,m.metal,0,.031,-.193,R,0,0,0,.002);
  for(const z of[-.17,.055])screw(R,m,.017,.014,z,.0024),screw(R,m,-.017,.014,z,.0024);
  Cz(.012,.012,.15,m.metal,0,.054,-.27,R,12);Cz(.0125,.0125,.008,m.m2,0,.054,-.343,R,12);
  B(.002,.016,.05,m.blk,.0161,.032,-.04,R);B(.0022,.004,.05,m.m2,.0163,.042,-.04,R);
  // cocking handle (front left)
  P.ch=new THREE.Group();P.ch.position.set(-.016,.058,-.31);P.chRest=P.ch.position.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);B(.016,.006,.01,m.metal,-.007,0,0,P.ch);Cy(.005,.014,m.metal,-.016,.004,0,P.ch,8);
  B(.002,.006,.09,m.blk,-.0122,.054,-.27,R);
  // sights + claw rail
  B(.012,.02,.02,m.metal,0,.066,-.335,R);const hood=new THREE.Mesh(new THREE.TorusGeometry(.011,.0028,6,16),m.metal);hood.position.set(0,.08,-.335);R.add(hood);B(.002,.014,.002,m.metal,0,.075,-.335,R);
  B(.014,.016,.02,m.metal,0,.064,.045,R);Cx(.011,.024,m.metal,0,.078,.045,R,12);for(let i=0;i<4;i++){const a=i/4*PI*2;B(.002,.002,.003,m.blk,0,.078+Math.sin(a)*.006,.033,R).position.x=Math.cos(a)*.006}
  rail(R,m.metal,.066,-.1,.12);for(const z of[-.15,-.05])B(.03,.012,.012,m.metal,0,.064,z,R);
  // barrel
  Cz(.0085,.0085,.06,m.m2,0,.03,-.35,R,12);Cz(.0115,.0115,.03,m.m2,0,.03,-.365,R,12);for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0115,.0012,4,16),m.m2);r.position.set(0,.03,-.355-i*.009);R.add(r)}
  P.muzzleBase=new V3(0,.03,-.38);P.tipLen=.022;P.tipR=.012;
  // tropical handguard
  CSZ([[-.02,.04],[.02,.04],[.023,.03],[.023,.0],[.016,-.006],[-.016,-.006],[-.023,.0],[-.023,.03]],.15,m.furn,R,0,-.26,.003);for(let i=0;i<5;i++)for(const s of[-1,1])B(.002,.026,.006,m.blk,s*.0232,.017,-.2-i*.028,R,0,0,0,.0006);
  // one-piece trigger group + grip with guard
  PF([[-.036,.008],[.082,.008],[.084,-.03],[.045,-.034],[-.03,-.034],[-.036,-.028]],.03,m.furn,R,0,.0025,[[[-.028,-.008],[.036,-.008],[.038,-.012],[.038,-.028],[-.022,-.028]]]);PF([[.046,-.03],[.084,-.026],['q',.093,-.06,.1,-.104],[.097,-.11],[.072,-.116],[.06,-.11],[.052,-.065],[.046,-.03]],.03,m.furn,R,0,.0025);
  for(let i=0;i<6;i++)for(const s of[-1,1])B(.0015,.003,.018,m.blk,s*.0152,-.042-i*.011,.078+i*.003,R,-.25,0,0,.0004);
  PF([[-.004,-.009],[.006,-.009],['q',.006,-.022,-.002,-.027],[-.006,-.026],['q',.0,-.02,-.004,-.009]],.005,m.m2,R,0,.0008);
  B(.003,.012,.03,m.metal,-.0165,.0,.03,R);B(.004,.006,.008,m.metal,-.018,.006,.018,R);
  for(const z of[-.02,.06])screw(R,m,.0158,-.002,z,.0022),screw(R,m,-.0158,-.002,z,.0022);
  // magwell + paddle release
  B(.03,.05,.045,m.metal,0,-.004,-.085,R,0,0,0,.003);B(.012,.006,.016,m.metal,0,-.03,-.058,R);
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
  PF([[-.43,.025],[-.11,.028],[.09,.028],[.13,.02],[.2,.055],[.36,.06],[.371,.054],[.373,-.095],[.355,-.101],['q',.25,-.075,.17,-.045],[.128,-.104],[.088,-.106],['q',.066,-.06,.05,-.03],[.0,-.028],[-.3,-.024],[-.43,-.014]],.04,m.furn,R,0,.004);B(.044,.15,.014,m.rub,0,-.02,.379,R,0,0,0,.004);
  Cx(.004,.044,m.m2,0,-.06,.33,R,8);Cx(.004,.044,m.m2,0,-.01,-.38,R,8);
  Cz(.016,.016,.19,m.metal,0,.04,-.008,R,18);B(.002,.014,.05,m.blk,.0162,.044,.01,R);
  P.bolt=new THREE.Group();P.bolt.position.set(0,.04,.06);R.add(P.bolt);Cz(.0125,.0125,.09,m.bolt,0,0,.04,P.bolt,14);B(.03,.007,.007,m.bolt,.017,-.006,.05,P.bolt,0,0,-.35);const kn=new THREE.Mesh(new THREE.SphereGeometry(.0085,10,8),m.metal);kn.position.set(.034,-.013,.05);P.bolt.add(kn);
  P.boltRest=P.bolt.position.clone();
  Cz(.0135,.0105,.62,m.metal,0,.04,-.41,R,16);Cz(.0145,.0145,.012,m.m2,0,.04,-.108,R,16);Cz(.012,.012,.03,m.m2,0,.04,-.11,R,14);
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
  gripPF(R,m,.016,.03,.006);Cz(.0135,.0135,.018,m.m2,0,.005,-.478,R,14);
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
  // polymer frame: dust cover, square trigger guard, 22deg grip, beavertail
  PF([[-.148,.016],[.04,.016],[.05,.014],[.063,.006],[.059,-.003],[.06,-.016],['q',.072,-.05,.09,-.086],[.089,-.093],[.04,-.093],[.036,-.087],['q',.026,-.07,.024,-.058],['q',.022,-.05,.016,-.045],['q',.012,-.038,.004,-.026],[-.004,-.025],[-.056,-.025],['q',-.066,-.025,-.066,-.015],[-.066,.003],[-.148,.003]],.0225,m.furn,R,0,.0022,[[[-.008,-.019],[-.053,-.019],['q',-.058,-.019,-.058,-.013],[-.058,-.002],[-.01,-.002]]]);
  // accessory rail
  B(.02,.006,.034,m.furn,0,-.0005,-.118,R);for(let i=0;i<2;i++)B(.021,.003,.004,m.blk,0,-.003,-.11-i*.012,R);
  // trigger with safety blade, mag release, slide stop, takedown, pins
  PF([[-.024,-.002],[-.017,-.002],['q',-.016,-.012,-.022,-.018],[-.027,-.017],['q',-.022,-.011,-.024,-.002]],.0055,m.furn,R,0,.0008);B(.0022,.01,.003,m.blk,0,-.009,-.022,R,.25);
  B(.005,.008,.007,m.blk,-.0115,-.012,-.001,R);
  B(.0035,.007,.014,m.m2,-.0125,.011,-.04,R);
  B(.0026,.004,.012,m.m2,.012,.009,-.058,R);B(.0026,.004,.012,m.m2,-.012,.009,-.058,R);
  for(const[y,z]of[[.008,-.034],[.004,.004],[.006,.03]])for(const s of[-1,1])screw(R,m,s*.0115,y,z,.0016);
  // grip texture panels + finger rest
  for(const sd of[-1,1])PF([[.014,-.018],[.058,-.018],['q',.068,-.05,.081,-.08],[.042,-.084],['q',.026,-.055,.014,-.018]],.002,m.grip,R,sd*.0118,.0006);
  B(.0232,.004,.02,m.blk,0,-.0915,.064,R,-.38);
  P.slide=new THREE.Group();R.add(P.slide);const SL=P.slide;
  PF([[.038,.0168],[.038,.0455],[-.136,.0455],['q',-.149,.0452,-.149,.034],[-.149,.0172]],.0254,m.metal,SL,0,.0022);
  for(let i=0;i<7;i++)for(const s of[-1,1])B(.0012,.02,.0022,m.blk,s*.0127,.031,.028-i*.0042,SL);
  B(.013,.0015,.032,m.blk,.004,.0457,-.03,SL);B(.011,.003,.03,m.m2,.004,.0445,-.03,SL);B(.0026,.006,.016,m.m2,.0128,.036,-.025,SL);
  B(.0026,.004,.02,m.m2,.0128,.041,-.007,SL);// extractor
  B(.012,.008,.003,m.blk,0,.031,.0385,SL);// striker plate
  B(.007,.007,.008,m.metal,-.0068,.048,.028,SL);B(.007,.007,.008,m.metal,.0068,.048,.028,SL);B(.02,.003,.008,m.metal,0,.0455,.028,SL);
  B(.002,.002,.001,m.white,-.0068,.0485,.0324,SL);B(.002,.002,.001,m.white,.0068,.0485,.0324,SL);
  B(.0038,.0075,.004,m.metal,0,.0485,-.142,SL);B(.0022,.0022,.001,m.white,0,.049,-.1398,SL);
  Cz(.0062,.0062,.002,m.blk,0,.031,-.1485,SL,12);
  if(cfg.muzzle==='supp')Cz(.0062,.0062,.02,m.m2,0,.031,-.155,R,12);
  P.muzzleBase=new V3(0,.031,-.151);P.tipLen=0;P.tipR=0;
  P.ironY=.0515;P.ironEyeZ=.37;P.railTop=null;
  P.side=new V3(0,-.004,-.118);P.sideUnder=true;P.under=null;
  P.magSeat=new V3(0,-.088,.063);P.magGrab=new V3(-.004,-.095,.064);
  P.mag=new THREE.Group();P.mag.position.copy(P.magSeat);P.mag.rotation.x=-.38;R.add(P.mag);
  B(.019,.098,.029,m.furn,0,.05,0,P.mag);if(cfg.mag==='ext'){B(.021,.085,.03,m.furn,0,-.042,0,P.mag);B(.024,.01,.05,m.furn,0,-.088,.002,P.mag)}else B(.024,.009,.05,m.furn,0,-.0005,.002,P.mag);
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
  if(type==='reflex'){// open reflex sight: low base on a Picatinny clamp, D-shaped hood with tinted glass, rotary reticle dial
    const cfg=P.cfg||{};
    B(.024,.008,.1,m.metal,0,y+.004,z,R,0,0,0,.0015);for(const sd of[-1,1])B(.004,.011,.1,m.metal,sd*.0145,y+.0005,z,R,0,0,0,.001);
    for(const dz of[-.028,.028]){screw(R,m,.0168,y+.001,z+dz,.0032);B(.0005,.0028,.0028,m.blk,.0177,y+.001,z+dz,R)}
    B(.031,.015,.1,m.metal,0,y+.0155,z,R,0,0,0,.002);
    PF([[z+.05,y+.022],[z+.05,y+.0265],[z+.034,y+.0275],[z+.012,y+.026],[z+.007,y+.022]],.029,m.metal,R,0,.0018);
    B(.012,.0025,.03,m.blk,0,y+.0283,z+.03,R,.06,0,0,.0006);
    const hs=new THREE.Shape(),W=.02,Hb=y+.021,Ht=y+.058,rr=.012;hs.moveTo(-W,Hb);hs.lineTo(W,Hb);hs.lineTo(W,Ht-rr);hs.quadraticCurveTo(W,Ht,W-rr,Ht);hs.lineTo(-W+rr,Ht);hs.quadraticCurveTo(-W,Ht,-W,Ht-rr);hs.closePath();
    const hw=.0158,hb=y+.025,ht=y+.0545,hr=.009,hole=new THREE.Path();hole.moveTo(-hw,hb);hole.lineTo(hw,hb);hole.lineTo(hw,ht-hr);hole.quadraticCurveTo(hw,ht,hw-hr,ht);hole.lineTo(-hw+hr,ht);hole.quadraticCurveTo(-hw,ht,-hw,ht-hr);hole.closePath();hs.holes.push(hole);
    const hg=new THREE.ExtrudeGeometry(hs,{depth:.006,bevelEnabled:true,bevelThickness:.0012,bevelSize:.001,bevelSegments:2,curveSegments:8});const hood=new THREE.Mesh(hg,m.metal);hood.position.z=z-.049;R.add(hood);
    const gs=new THREE.Shape();gs.moveTo(-hw,hb);gs.lineTo(hw,hb);gs.lineTo(hw,ht-hr);gs.quadraticCurveTo(hw,ht,hw-hr,ht);gs.lineTo(-hw+hr,ht);gs.quadraticCurveTo(-hw,ht,-hw,ht-hr);gs.closePath();
    const glass=new THREE.Mesh(new THREE.ShapeGeometry(gs,8),new THREE.MeshStandardMaterial({color:0x8fb8d8,metalness:.95,roughness:.04,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.6}));glass.position.z=z-.045;R.add(glass);
    // rotary reticle / brightness dial with colour marks, and the side knob
    Cy(.0095,.006,m.m2,-.006,y+.0255,z-.022,R,20);for(let i=0;i<16;i++){const a=i/16*PI*2;B(.0015,.005,.0015,m.blk,-.006+Math.cos(a)*.0096,y+.0255,z-.022+Math.sin(a)*.0096,R)}
    B(.0016,.0016,.001,MAT.reticleR||(MAT.reticleR=new THREE.MeshBasicMaterial({color:0xc8301f})),-.0158,y+.026,z-.017,R);B(.0016,.0016,.001,MAT.reticleG||(MAT.reticleG=new THREE.MeshBasicMaterial({color:0x2fb34a})),-.0158,y+.026,z-.025,R);
    Cx(.0065,.006,m.metal,.0175,y+.017,z+.022,R,16);B(.0006,.003,.003,m.blk,.0207,y+.017,z+.022,R);
    // reticle drawn on the glass (seen only through the window)
    const ret=new THREE.Mesh(new THREE.PlaneGeometry(.03,.03),new THREE.MeshBasicMaterial({map:reticleTex(cfg.reticle||'dot',cfg.rcol||'red'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));ret.position.set(0,y+.039,z-.044);R.add(ret);
    return{sightY:y+.039,eyeZ:z+.06+.13};
  }
  if(type==='holo'){
    B(.03,.012,.09,m.metal,0,y+.006,z,R);B(.03,.012,.03,m.metal,0,y+.015,z+.03,R);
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
    for(const zz of[z-.045,z+.045]){B(.024,.008,.018,m.metal,0,y+.004,zz,R);B(.014,.024,.014,m.metal,0,y+.014,zz,R);B(.036,.006,.008,m.m2,0,y+.042,zz,R);screw(R,m,.021,y+.004,zz,.002);Cz(.016,.016,.014,m.metal,0,y+.042,zz,R,18)}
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
  else if(P.tipLen>0){Cz(P.tipR,P.tipR,P.tipLen,m.or,0,b.y,b.z-P.tipLen/2,R,16);Cz(P.tipR*.5,P.tipR*.5,.002,m.blk,0,b.y,b.z-P.tipLen-.001,R,10);len=P.tipLen;
    if(P.tipSlots){for(let i=0;i<5;i++){const a=PI/2+(i-2)*.75;const sl=B(.0026,.0026,P.tipLen*.55,m.blk,Math.cos(a)*P.tipR,b.y+Math.sin(a)*P.tipR,b.z-P.tipLen*.52,R,0,0,0,.0004);sl.rotation.z=a}}
    if(P.brake){for(const sd of[-1,1])for(let i=0;i<2;i++)B(.003,.004,.012,m.blk,sd*P.tipR,b.y+.002,b.z-.018-i*.02,R,0,0,0,.0005);B(.006,.003,.012,m.blk,0,b.y+P.tipR,b.z-.05,R,0,0,0,.0005)}}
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

/* ---------------- imported CC0 gun models (Flat Guns West/East, CC0) ---------------- */
const GLBC=new Map();
function b64(s,T){const bin=atob(s);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new T(u.buffer)}
function glbDecode(id,bn,gi){const k=id+'|'+bn+'|'+gi;let r=GLBC.get(k);if(r)return r;const D=GLBDATA[id],g=D.parts[bn].g[gi];
  const q=b64(g.q,Int16Array),ix=b64(g.i,g.big?Uint32Array:Uint16Array);const p=new Float32Array(q.length);
  for(let i=0;i<q.length;i++){const c=i%3;p[i]=D.mn[c]+(q[i]+32768)/65535*D.ext[c]}
  r={p,ix};GLBC.set(k,r);return r}
function glbBox(id,bn){const b=new THREE.Box3(),v=new V3();const P=GLBDATA[id].parts[bn];if(!P)return null;P.g.forEach((g,gi)=>{const{p}=glbDecode(id,bn,gi);for(let i=0;i<p.length;i+=3)b.expandByPoint(v.set(p[i],p[i+1],p[i+2]))});return b}
function glbMat(m,mt,ownCache){const n=mt.n;
  if(/Brown|Red|Black_Lighter/.test(n))return m.furn;
  if(/Black/.test(n))return m.metal;
  let x=ownCache[n];if(!x)x=ownCache[n]=new THREE.MeshStandardMaterial({color:new THREE.Color(mt.c).convertSRGBToLinear(),roughness:/Yellow/.test(n)?.35:.5,metalness:/Yellow/.test(n)?.9:.55});return x}
function glbPart(id,bn,par,off,m,own){const D=GLBDATA[id],P=D.parts[bn];if(!P)return;
  P.g.forEach((g,gi)=>{const k=id+'|'+bn+'|'+gi+'|'+off.x.toFixed(4)+','+off.y.toFixed(4)+','+off.z.toFixed(4);let geo=GLBC.get(k);
    if(!geo){const{p,ix}=glbDecode(id,bn,gi);const pos=new Float32Array(p.length),uv=new Float32Array(p.length/3*2);
      for(let i=0,j=0;i<p.length;i+=3,j+=2){pos[i]=p[i]-off.x;pos[i+1]=p[i+1]-off.y;pos[i+2]=p[i+2]-off.z;uv[j]=p[i+2]*6+p[i]*3;uv[j+1]=p[i+1]*6}
      geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(ix,1));
      geo=geo.toNonIndexed();geo.computeVertexNormals();geo.userData.cached=true;GLBC.set(k,geo)}
    const me=new THREE.Mesh(geo,glbMat(m,D.mats[g.m],own));me.position.copy(off);par.add(me)})}
const GLB_SPEC={
 m4:{kind:'mag',charge:'ar',ch:'Charging_Handle',dust:'Dust_Cover',bolt:'Bolt',eyeD:.25},
 ak:{kind:'mag',charge:'ak',ch:'Bolt',eyeD:.24},
 mp5:{kind:'mag',charge:'hk',ch:'Bolt',eyeD:.2},
 vsr:{kind:'bolt',charge:'bolt',rbolt:'Bolt'},
 m870:{kind:'pump',charge:'pump',pump:'Pump',hide:['Shell'],eyeD:.15},
 g17:{kind:'pistol',charge:'slide',slide:'Slide'}};
function buildGLB(id,cfg,m){const D=GLBDATA[id],S=GLB_SPEC[id];
  const R=new THREE.Group(),P={root:R,kind:S.kind,charge:S.charge};const own={};const Z=new V3();
  const used=new Set([S.ch,S.dust,S.bolt,S.rbolt,S.pump,S.slide,'Magazine',...(S.hide||[])]);
  for(const bn of Object.keys(D.parts))if(!used.has(bn))glbPart(id,bn,R,Z,m,own);
  const body=glbBox(id,'Body');const A=D.att;const att=n=>A[n]?new V3(...A[n]):null;
  // magazine (pivot at its top so a long mag grows downward)
  const mb=glbBox(id,'Magazine');
  if(mb){const top=new V3((mb.min.x+mb.max.x)/2,mb.max.y,(mb.min.z+mb.max.z)/2);P.magSeat=top.clone();P.magGrab=new V3(top.x,mb.min.y+.025,(mb.min.z+mb.max.z)/2);
    P.mag=new THREE.Group();P.mag.position.copy(top);R.add(P.mag);const inner=new THREE.Group();P.mag.add(inner);glbPart(id,'Magazine',inner,top,m,own);inner.children.forEach(c=>c.position.sub(top));
    if(cfg.mag==='ext')inner.scale.y=1.35}
  if(S.ch){const b=glbBox(id,S.ch);const c=b.getCenter(new V3());P.ch=new THREE.Group();P.ch.position.copy(c);P.chRest=c.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);glbPart(id,S.ch,P.ch,c,m,own);P.ch.children.forEach(x=>x.position.set(0,0,0))}
  if(S.dust){const pv=new V3(...D.parts[S.dust].pv);P.dust=new THREE.Group();P.dust.position.copy(pv);R.add(P.dust);glbPart(id,S.dust,P.dust,pv,m,own);P.dust.children.forEach(x=>x.position.set(0,0,0))}
  if(S.bolt){P.bolt=new THREE.Group();R.add(P.bolt);const o=new V3(0,0,-.006);glbPart(id,S.bolt,P.bolt,o,m,own);P.bolt.children.forEach(x=>x.position.set(0,0,.006))}
  if(S.rbolt){const pv=new V3(...D.parts[S.rbolt].pv);P.bolt=new THREE.Group();P.bolt.position.copy(pv);P.boltRest=pv.clone();R.add(P.bolt);glbPart(id,S.rbolt,P.bolt,pv,m,own);P.bolt.children.forEach(x=>x.position.set(0,0,0))}
  if(S.pump){const b=glbBox(id,S.pump);const c=b.getCenter(new V3());P.pump=new THREE.Group();P.pump.position.copy(c);P.pumpRest=c.clone();R.add(P.pump);glbPart(id,S.pump,P.pump,c,m,own);P.pump.children.forEach(x=>x.position.set(0,0,0));P.H=c.clone()}
  if(S.slide){P.slide=new THREE.Group();R.add(P.slide);glbPart(id,S.slide,P.slide,Z,m,own);P.slide.children.forEach(x=>x.position.set(0,0,0))}
  // muzzle / attach points
  let mz=att('Attach_Muzzle');if(!mz){const v=new V3();let top=-1;GLBDATA[id].parts.Body.g.forEach((g,gi)=>{const{p}=glbDecode(id,'Body',gi);for(let i=0;i<p.length;i+=3)if(p[i+2]<body.min.z+.006&&p[i+1]>top)top=p[i+1]});mz=new V3(0,top-.011,body.min.z)}
  P.muzzleBase=mz;P.tipLen=S.kind==='pistol'?0:.024;P.tipR=S.kind==='pistol'?0:.0105;
  const sc=att('Attach_Scope');P.railTop=S.kind==='pistol'?null:(sc?sc.y:null);P.opticZ=sc?sc.z:0;
  const rb=att('Attach_RailBottom'),rs=att('Attach_RailSideRight');
  if(S.kind==='pistol'){P.side=rb?new V3(0,rb.y+.009,rb.z):null;P.sideUnder=true;P.under=null}
  else{P.side=rs?new V3(rs.x-.012,rs.y,rs.z):new V3(.014,mz.y,mz.z+.07);P.under=rb||null}
  if(!P.H){const hz=rb?rb.z+.01:mz.z+.15,hy=rb?rb.y+.024:mz.y-.01;P.H=new V3(0,hy,hz)}
  P.HR=E(PI/2,.75,0);P.Hs=1.12;
  // iron sight line: highest point near the front and the rear
  const hi=(z0,z1)=>{let t=-1;for(const bn of Object.keys(D.parts)){if(bn==='Magazine')continue;D.parts[bn].g.forEach((g,gi)=>{const{p}=glbDecode(id,bn,gi);for(let i=0;i<p.length;i+=3)if(p[i+2]>z0&&p[i+2]<z1&&Math.abs(p[i])<.004&&p[i+1]>t)t=p[i+1]})}return t};
  if(S.kind==='pistol'){const sb=glbBox(id,S.slide);P.ironY=sb.max.y+.001;P.ironEyeZ=.37}
  else if(S.kind==='bolt'){P.ironY=null}
  else{const fy=hi(mz.z,mz.z+.2);P.ironY=fy;P.ironEyeZ=(sc?sc.z:0)+.05+S.eyeD}
  if(S.kind==='pump'){const lb=glbBox(id,'Lifter')||glbBox(id,'Shell');P.loadPort=lb?lb.getCenter(new V3()):new V3(0,mz.y-.04,-.05)}
  P.glb=true;return P}

/* ---------------- textured CC BY gun models (see credits in help) ---------------- */
const REALTEX={};
function realTex(id,mi){const k=id+'|'+mi;if(REALTEX[k])return REALTEX[k];const D=REALDATA[id].tex[mi];const mk=(uri,srgb)=>{if(!uri)return null;const t=new THREE.Texture();const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true};im.src=uri;t.flipY=false;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
  const a=mk(D.a,true),n=mk(D.n,false),mr=mk(D.mr,false);
  const mat=new THREE.MeshStandardMaterial({map:a,normalMap:n,roughnessMap:mr,metalnessMap:mr,roughness:mr?1:.55,metalness:mr?1:.3,envMapIntensity:1.15});
  return REALTEX[k]=mat}
function realGeo(id,role,gi){const k='R|'+id+'|'+role+'|'+gi;let g=GLBC.get(k);if(g)return g;const D=REALDATA[id],E=D.parts[role].g[gi];
  const q=b64(E.q,Int16Array),n=b64(E.n,Int8Array),uv=b64(E.uv,Uint16Array),ix=b64(E.i,E.big?Uint32Array:Uint16Array);
  const pos=new Float32Array(q.length),nr=new Float32Array(n.length),u=new Float32Array(uv.length);
  for(let i=0;i<q.length;i++){const c=i%3;pos[i]=D.mn[c]+(q[i]+32768)/65535*D.ext[c];nr[i]=n[i]/127}for(let i=0;i<uv.length;i++)u[i]=uv[i]/65535;
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(ix,1));
  g.computeBoundingBox();g.userData.cached=true;GLBC.set(k,g);return g}
function realPart(id,role,par,off){const D=REALDATA[id];if(!D.parts[role])return null;D.parts[role].g.forEach((E,gi)=>{const me=new THREE.Mesh(realGeo(id,role,gi),realTex(id,E.m));me.position.set(-off.x,-off.y,-off.z);par.add(me)});return true}
const REAL_SPEC={m4:{kind:'mag',charge:'ar',ironDY:.001},ak:{kind:'mag',charge:'ak',ironY:.0905},mp5:{kind:'mag',charge:'hk'},g17:{kind:'pistol',charge:'slide'}};
function buildReal(id,cfg,m){const D=REALDATA[id],S=REAL_SPEC[id],T=D.pts;const R=new THREE.Group(),P={root:R,kind:S.kind,charge:S.charge};const Z=new V3();
  realPart(id,'body',R,Z);const bx=r=>{const p=D.parts[r];return p?new THREE.Box3(new V3(...p.bmin),new V3(...p.bmax)):null};
  const mb=bx('mag');if(mb){const top=new V3((mb.min.x+mb.max.x)/2,mb.max.y,(mb.min.z+mb.max.z)/2);P.magSeat=top.clone();P.magGrab=new V3(top.x,mb.min.y+.025,top.z);
    P.mag=new THREE.Group();P.mag.position.copy(top);R.add(P.mag);const inner=new THREE.Group();P.mag.add(inner);realPart(id,'mag',inner,top);if(cfg.mag==='ext')inner.scale.y=1.3}
  if(D.parts.ch){const c=bx('ch').getCenter(new V3());P.ch=new THREE.Group();P.ch.position.copy(c);P.chRest=c.clone();P.chAxis=new V3(0,0,1);R.add(P.ch);realPart(id,'ch',P.ch,c)}
  if(D.parts.dust){const b=bx('dust');const hv=new V3(b.max.x,b.min.y,(b.min.z+b.max.z)/2);P.dust=new THREE.Group();P.dust.position.copy(hv);R.add(P.dust);realPart(id,'dust',P.dust,hv)}
  if(D.parts.bolt){P.bolt=new THREE.Group();R.add(P.bolt);realPart(id,'bolt',P.bolt,new V3(0,0,-.006))}
  if(D.parts.slide){P.slide=new THREE.Group();R.add(P.slide);realPart(id,'slide',P.slide,Z)}
  const mz=new V3(...T.muzzle);P.muzzleBase=mz;P.tipLen=S.kind==='pistol'?0:.022;P.tipR=S.kind==='pistol'?0:.0105;
  if(S.kind==='pistol'){const sb=bx('slide');P.railTop=null;P.opticZ=0;P.ironY=sb.max.y+.0005;P.ironEyeZ=.37;const fb=bx('body');P.side=new V3(0,fb.min.y+.034,mz.z+.07);P.sideUnder=true;P.under=null;P.H=new V3(-.004,-.05,.012);P.HR=E(-.38,0,.12);P.Hs=1}
  else{P.railTop=T.rail[1];P.opticZ=T.rail[2];P.ironY=(S.ironY||T.iron[1])+(S.ironDY||0);P.ironEyeZ=T.iron[2];P.under=new V3(...T.under);P.side=new V3(T.side[0]-.0,T.side[1],T.side[2]);
    P.H=new V3(0,T.under[1]+.024,T.under[2]);P.HR=E(PI/2,.75,0);P.Hs=1.12;
    const rail=new THREE.Group();R.add(rail);P.ironDown=rail}
  if(id==='m4'){// free-float M-LOK rail, carbine barrel, buffer tube, flip-up sights (built in code around the CC0 receiver)
    const y=.042;CSZ(octPts(.044,.046,.012),.3,m.metal,R,y,-.265,.003);rail(R,m.metal,.062,-.265,.3);
    for(let i=0;i<6;i++){const z=-.15-i*.045;for(const sd of[-1,1]){B(.0016,.009,.03,m.blk,sd*.0216,y,z,R);const d=B(.0016,.007,.03,m.blk,sd*.0172,y+.017,z,R);d.rotation.z=sd*PI/4;const d2=B(.0016,.007,.03,m.blk,sd*.0172,y-.017,z,R);d2.rotation.z=-sd*PI/4}B(.008,.0016,.03,m.blk,0,y-.0228,z,R)}
    Cz(.0236,.0236,.01,m.m2,0,y,-.12,R,20);for(const sd of[-1,1])screw(R,m,sd*.0221,y,-.4,.0022);B(.02,.008,.02,m.m2,0,y-.027,-.39,R);
    Cz(.0088,.0082,.06,m.m2,0,y,-.443,R,16);Cz(.0145,.0145,.2,m.m2,0,.04,.2,R,16);
    {const bR=new THREE.Group();bR.position.set(0,.073,.086);R.add(bR);const y0=-.073,z0=-.086;
      B(.018,.008,.022,m.metal,0,.077+y0,.086+z0,bR);for(const sd of[-1,1])B(.004,.014,.01,m.metal,sd*.006,.086+y0,.086+z0,bR);const ap=new THREE.Mesh(new THREE.TorusGeometry(.0035,.0012,6,14),m.metal);ap.position.set(0,.088+y0,.088+z0);bR.add(ap);
      const bF=new THREE.Group();bF.position.set(0,.073,-.39);R.add(bF);const z1=.39;
      B(.016,.008,.018,m.metal,0,.077+y0,-.39+z1,bF);B(.0026,.016,.0026,m.metal,0,.088+y0,-.39+z1,bF);for(const sd of[-1,1])B(.003,.02,.01,m.metal,sd*.007,.086+y0,-.39+z1,bF);P.buis=[bR,bF]}}
  P.real=true;return P}

const RETC={};
function reticleTex(kind,col){const k=kind+'|'+col;if(RETC[k])return RETC[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const cc=col==='green'?'#5cff7a':'#ff3a2e';x.strokeStyle=cc;x.fillStyle=cc;x.shadowColor=cc;x.shadowBlur=10;x.lineWidth=5;x.lineCap='round';const C=128;
  const dot=r=>{x.beginPath();x.arc(C,C,r,0,PI*2);x.fill()};const ring=r=>{x.beginPath();x.arc(C,C,r,0,PI*2);x.stroke()};const ln=(a,b,c2,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()};
  if(kind==='dot')dot(5);
  if(kind==='cross'){dot(4);for(const[s1,s2]of[[1,0],[-1,0],[0,1],[0,-1]])ln(C+s1*16,C+s2*16,C+s1*44,C+s2*44)}
  if(kind==='circle'){dot(4);ring(38)}
  if(kind==='circlecross'){dot(4);ring(32);for(const[s1,s2]of[[1,0],[-1,0],[0,1],[0,-1]])ln(C+s1*22,C+s2*22,C+s1*50,C+s2*50)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return RETC[k]=t}
/* ---------------- gun definitions ---------------- */
const OPT_LABEL={kstyle:'ทรงมีด',reticle:'เป้าเรดดอท',rcol:'สีเป้า',optic:'ศูนย์เล็ง',muzzle:'ปากลำกล้อง',under:'กริปหน้า',side:'ไฟ / เลเซอร์',mag:'แม็กกาซีน',stock:'พานท้าย',skin:'สีปืน'};
const OPT_NAMES={kstyle:{combat:'คอมแบท',fang:'เขี้ยวโค้ง',tanto:'ทันโตะ'},reticle:{dot:'จุด',cross:'กากบาท',circle:'วงกลม',circlecross:'วงกลม+กากบาท'},rcol:{red:'แดง',green:'เขียว'},optic:{none:'ศูนย์เหล็ก',reflex:'เรดดอทเปิด (รีเฟล็กซ์)',reddot:'เรดดอทท่อ',holo:'โฮโลกราฟิก',scope:'กล้อง 4x'},muzzle:{tip:'ปลายส้มมาตรฐาน',comp:'คอมเพนเซเตอร์',supp:'ท่อเก็บเสียง',breach:'หัวบรีชเชอร์'},under:{none:'ไม่ใส่',vgrip:'กริปตั้ง',agrip:'กริปเฉียง'},side:{none:'ไม่ใส่',laser:'เลเซอร์',light:'ไฟฉาย'},mag:{std:'มาตรฐาน',ext:'แม็กยาว'},stock:{std:'มาตรฐาน',tac:'แทคติคอล'}};
const GUNS={
 m4:{name:'M4 Carbine',short:'M4',cls:'ปืนไรเฟิล',build:buildM4,auto:true,rate:.085,mag:30,magExt:60,reserve:210,dmg:34,speed:78,spread:.022,adsSpread:.003,pellets:1,
  hip:new V3(.11,-.1,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.14,-.2),sprintR:E(-.38,.78,.28),adsFov:58,swayK:90,swayD:11,mass:1,
  recoil:{z:.028,y:.004,rx:.032,ry:.01,rz:.02,cam:.0065,climb:.0032},rh:{p:new V3(0,-.058,.05),r:E(-.36,0,0),e:new V3(.17,-.24,.33),s:new V3(.22,-.36,.46)},lhE:new V3(-.2,-.24,-.06),lhS:new V3(-.34,-.4,.36),
  snd:{f:2400,low:700,pitch:1},opts:{optic:['none','reflex','reddot','holo','scope'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'reflex',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black',reticle:'dot',rcol:'red'}},
 ak:{name:'AK-74 Style Rifle',short:'AK',cls:'ปืนไรเฟิล',build:buildAK,auto:true,rate:.1,mag:30,magExt:45,reserve:180,dmg:38,speed:80,spread:.025,adsSpread:.004,pellets:1,
  hip:new V3(.11,-.098,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.14,-.2),sprintR:E(-.38,.78,.28),adsFov:60,swayK:80,swayD:10,mass:1.1,
  recoil:{z:.032,y:.006,rx:.042,ry:.014,rz:.024,cam:.008,climb:.0043},rh:{p:new V3(0,-.05,.058),r:E(-.3,0,0),e:new V3(.17,-.24,.34),s:new V3(.22,-.36,.47)},lhE:new V3(-.2,-.25,-.08),lhS:new V3(-.34,-.4,.34),
  snd:{f:1900,low:550,pitch:.85},opts:{optic:['none','reflex','reddot','holo','scope'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['wood','black','fde','od','gray','camo']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'wood'}},
 mp5:{name:'MP5 Style SMG',short:'MP5',cls:'ปืนกลมือ',build:buildMP5,auto:true,rate:.068,mag:30,magExt:50,reserve:240,dmg:26,speed:70,spread:.02,adsSpread:.005,pellets:1,
  hip:new V3(.1,-.1,-.29),hipR:E(0,.04,0),sprint:new V3(.04,-.15,-.2),sprintR:E(-.45,.7,.3),adsFov:62,swayK:120,swayD:12,mass:.8,
  recoil:{z:.02,y:.003,rx:.02,ry:.008,rz:.014,cam:.0042,climb:.0022},rh:{p:new V3(0,-.055,.058),r:E(-.25,0,0),e:new V3(.16,-.24,.32),s:new V3(.22,-.36,.45)},lhE:new V3(-.19,-.25,-.04),lhS:new V3(-.33,-.4,.36),
  snd:{f:2800,low:800,pitch:1.15},opts:{optic:['none','reflex','reddot','holo'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black'}},
 vsr:{name:'VSR Style Sniper',short:'VSR',cls:'ปืนสไนเปอร์',build:buildVSR,auto:false,rate:.1,mag:10,magExt:20,reserve:60,dmg:100,speed:115,spread:.06,adsSpread:.0004,pellets:1,
  hip:new V3(.11,-.1,-.32),hipR:E(0,.035,0),sprint:new V3(.04,-.15,-.22),sprintR:E(-.4,.8,.25),adsFov:55,swayK:70,swayD:10,mass:1.3,
  recoil:{z:.05,y:.01,rx:.07,ry:.02,rz:.03,cam:.022,climb:.006},rh:{p:new V3(0,-.044,.08),r:E(-.5,0,0),e:new V3(.17,-.25,.36),s:new V3(.22,-.37,.49)},lhE:new V3(-.2,-.28,-.06),lhS:new V3(-.34,-.42,.36),
  snd:{f:1500,low:400,pitch:.7,spring:true},opts:{optic:['scope','reflex','reddot','holo'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan','camo','wood']},
  def:{optic:'scope',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'od'}},
 m870:{name:'M870 Style Shotgun',short:'M870',cls:'ปืนลูกซอง',build:buildM870,auto:false,rate:.1,mag:6,magExt:6,reserve:36,dmg:40,speed:62,spread:.05,adsSpread:.035,pellets:3,
  hip:new V3(.11,-.105,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.15,-.2),sprintR:E(-.4,.75,.28),adsFov:62,swayK:85,swayD:10,mass:1.2,
  recoil:{z:.05,y:.012,rx:.075,ry:.02,rz:.03,cam:.018,climb:.005},rh:{p:new V3(0,-.055,.074),r:E(-.3,0,0),e:new V3(.17,-.24,.35),s:new V3(.22,-.36,.48)},lhE:new V3(-.2,-.26,-.06),lhS:new V3(-.34,-.4,.36),
  snd:{f:1300,low:350,pitch:.8},opts:{optic:['none','reflex','reddot','holo'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','breach'],side:['none','laser','light'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo','wood']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'tac',skin:'black'}},
 strider:{name:'Strider VX-9',short:'VX-9',cls:'ปืนไรเฟิล',build:buildStrider,auto:true,rate:.09,mag:30,magExt:50,reserve:210,dmg:36,speed:82,spread:.02,adsSpread:.0028,pellets:1,
  hip:new V3(.105,-.1,-.3),hipR:E(0,.035,0),sprint:new V3(.04,-.14,-.2),sprintR:E(-.38,.78,.28),adsFov:58,swayK:95,swayD:11,mass:.95,
  recoil:{z:.026,y:.004,rx:.03,ry:.009,rz:.018,cam:.006,climb:.003},rh:{p:new V3(0,-.058,.07),r:E(-.3,0,0),e:new V3(.16,-.24,.34),s:new V3(.22,-.36,.46)},lhE:new V3(-.2,-.24,-.06),lhS:new V3(-.34,-.4,.36),
  snd:{f:2300,low:650,pitch:1},opts:{optic:['none','reflex','reddot','holo','scope'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','comp','supp'],under:['none','vgrip','agrip'],side:['none','laser','light'],mag:['std','ext'],stock:['std','tac'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'reflex',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black',reticle:'circle',rcol:'red'}},
 wasp:{name:'Wasp K7',short:'K7',cls:'ปืนกลมือ',build:buildWasp,auto:true,rate:.06,mag:32,magExt:50,reserve:256,dmg:24,speed:70,spread:.021,adsSpread:.005,pellets:1,
  hip:new V3(.1,-.1,-.28),hipR:E(0,.04,0),sprint:new V3(.04,-.15,-.2),sprintR:E(-.45,.7,.3),adsFov:63,swayK:130,swayD:12,mass:.7,
  recoil:{z:.018,y:.003,rx:.019,ry:.009,rz:.014,cam:.004,climb:.0022},rh:{p:new V3(0,-.055,.064),r:E(-.25,0,0),e:new V3(.16,-.24,.32),s:new V3(.22,-.36,.45)},lhE:new V3(-.19,-.27,-.02),lhS:new V3(-.33,-.4,.36),
  snd:{f:2900,low:850,pitch:1.2},opts:{optic:['none','reflex','reddot','holo'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','comp','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'gray'}},
 longbow:{name:'Longbow HX',short:'HX',cls:'ปืนสไนเปอร์',build:buildLongbow,auto:false,rate:.1,mag:5,magExt:10,reserve:40,dmg:150,speed:125,spread:.07,adsSpread:.0003,pellets:1,
  hip:new V3(.11,-.105,-.32),hipR:E(0,.035,0),sprint:new V3(.04,-.15,-.22),sprintR:E(-.4,.8,.25),adsFov:55,swayK:60,swayD:9,mass:1.5,
  recoil:{z:.065,y:.014,rx:.09,ry:.024,rz:.035,cam:.03,climb:.008},rh:{p:new V3(0,-.044,.08),r:E(-.5,0,0),e:new V3(.17,-.25,.36),s:new V3(.22,-.37,.49)},lhE:new V3(-.2,-.28,-.06),lhS:new V3(-.34,-.42,.36),
  snd:{f:1300,low:330,pitch:.6,spring:true},opts:{optic:['scope','reflex','reddot','holo'],reticle:['dot','cross','circle','circlecross'],rcol:['red','green'],muzzle:['tip','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan','camo']},
  def:{optic:'scope',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'gray'}},
 knife:{name:'มีดประจำตัว',short:'มีด',cls:'มีด',build:null,opts:{kstyle:['combat','fang','tanto'],skin:['black','fde','od','gray','tan']},def:{kstyle:'combat',skin:'black'}},
 g17:{name:'G17 Style Pistol',short:'G17',cls:'ปืนพก',build:buildG17,auto:false,rate:.1,mag:17,magExt:33,reserve:85,dmg:34,speed:72,spread:.018,adsSpread:.004,pellets:1,
  hip:new V3(.085,-.1,-.36),hipR:E(.02,.05,0),sprint:new V3(.03,-.19,-.26),sprintR:E(-.75,.35,.15),adsFov:62,swayK:150,swayD:13,mass:.6,
  recoil:{z:.034,y:.008,rx:.11,ry:.015,rz:.03,cam:.012,climb:.005},rh:{p:new V3(0,-.045,.017),r:E(-.38,0,0),e:new V3(.11,-.19,.3),s:new V3(.22,-.34,.56)},lhE:new V3(-.13,-.2,.28),lhS:new V3(-.24,-.34,.54),
  snd:{f:1900,low:600,pitch:1,pistol:true},opts:{muzzle:['tip','supp'],side:['none','laser','light'],mag:['std','ext'],skin:['black','fde','od','gray','tan']},
  def:{optic:'none',muzzle:'tip',under:'none',side:'none',mag:'std',stock:'std',skin:'black'}},
};
const PRIMARIES=['m4','ak','mp5','vsr','m870','strider','wasp','longbow'];
const STATS={strider:[36,78,66,70,40],wasp:[24,100,78,92,48],longbow:[100,8,18,25,8],knife:[60,55,100,100,0],m4:[34,82,62,70,40],ak:[38,70,48,60,40],mp5:[26,95,80,85,45],vsr:[100,12,25,35,15],m870:[80,18,30,55,8],g17:[34,40,70,95,25]};
const STAT_NAMES=['พลังยิง','อัตรายิง','คุมแรงถีบ','ความคล่อง','กระสุน'];
let loadout={primary:'m4',guns:{}};try{const L=JSON.parse(localStorage.getItem('bbw-loadout')||'null');if(L&&GUNS[L.primary])loadout=L}catch(e){}
if(!loadout.rfx){loadout.rfx=1;if(loadout.guns.m4&&loadout.guns.m4.optic==='reddot')loadout.guns.m4.optic='reflex'}
for(const id in GUNS)if(GUNS[id].opts.skin)for(const k in FXSKINS)GUNS[id].opts.skin.push(k);
for(const id in GUNS){loadout.guns[id]=Object.assign({},GUNS[id].def,loadout.guns[id]||{});for(const k in GUNS[id].opts){if(!GUNS[id].opts[k].includes(loadout.guns[id][k]))loadout.guns[id][k]=GUNS[id].opts[k][0]}}
function saveLoadout(){try{localStorage.setItem('bbw-loadout',JSON.stringify(loadout))}catch(e){}}

// hide small parts (fixed iron sights etc.) that would sit in the optic's line of sight
function clearSightLine(P,opt,pre){const R=P.root;R.updateMatrixWorld(true);const bb=new THREE.Box3(),sy=opt.sightY;
  R.traverse(o=>{if(!o.isMesh||!pre.has(o)||!o.visible)return;bb.setFromObject(o);const h=bb.max.y-bb.min.y,d=bb.max.z-bb.min.z;
    if(bb.min.x<.005&&bb.max.x>-.005&&bb.min.y<sy+.004&&bb.max.y>sy-.005&&bb.max.z<opt.eyeZ-.03&&h<.07&&d<.09)o.visible=false})}
// build a complete weapon (model + stats) from its loadout
function buildWeapon(id){if(id==='knife')return buildKnife();
  const d=GUNS[id],cfg=loadout.guns[id],m=skinMats(cfg.skin);
  const gm=typeof settings==='undefined'?'real':settings.gunModel;const P=gm==='code'?d.build(cfg,m):(gm!=='glb'&&typeof REALDATA!=='undefined'&&REALDATA[id])?buildReal(id,cfg,m):(typeof GLBDATA!=='undefined'&&GLBDATA[id])?buildGLB(id,cfg,m):d.build(cfg,m);
  P.cfg=cfg;const pre=new Set();P.root.traverse(o=>pre.add(o));const opt=P.railTop!=null&&cfg.optic&&cfg.optic!=='none'?addOptic(P,cfg.optic,m):null;
  if(opt)clearSightLine(P,opt,pre);
  if(P.iron)P.iron.visible=!opt;if(P.ironDown)P.ironDown.visible=!!opt;
  if(P.buis&&opt){P.buis[0].rotation.x=PI*.5;P.buis[0].position.y-=.004;P.buis[1].rotation.x=-PI*.5;P.buis[1].position.y-=.004}
  addMuzzle(P,cfg.muzzle,m,id);addUnder(P,cfg.under,m);addSide(P,cfg.side,m);
  addSkinKit(P,cfg.skin,m,opt?opt.sightY:(P.ironY||P.railTop+.03));
  applySkinFx(P.root,cfg.skin);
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
  // support hand lower and a little back on the handguard so the barrel line stays visible
  if(!hp&&(P.kind==='mag'||P.kind==='bolt')){w.lh.p=w.lh.p.clone().add(new V3(0,-.03,.06))}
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
