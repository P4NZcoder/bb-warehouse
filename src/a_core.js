<script>
(()=>{
if(!window.THREE){document.getElementById('load').textContent='โหลดไลบรารี 3D ไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง';return}
const $=id=>document.getElementById(id);
const IS_TOUCH=(window.matchMedia&&matchMedia('(pointer: coarse)').matches)||(navigator.maxTouchPoints>0&&'ontouchstart' in window);
if(IS_TOUCH)document.body.classList.add('touch');
const V3=THREE.Vector3,PI=Math.PI;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t), rand=(a,b)=>a+Math.random()*(b-a);
const _a=new V3(),_b=new V3(),_c=new V3(),_d=new V3();

/* ---------------- renderer ---------------- */
const renderer=window.__FAKE_RENDERER__||new THREE.WebGLRenderer({antialias:!IS_TOUCH,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,IS_TOUCH?1.25:1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.autoClear=false;
const canvas=renderer.domElement;document.body.prepend(canvas);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x15181d);
scene.fog=new THREE.Fog(0x1c2027,13,58);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.05,140);
camera.rotation.order='YXZ';
const vmScene=new THREE.Scene();
const vmCam=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.01,5);
const vmRoot=new THREE.Group();vmScene.add(vmRoot);

/* ---------------- textures ---------------- */
function ctex(w,h,draw,rx=1,ry=1,srgb=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;
}
function speckle(g,w,h,n,cols,smin,smax,alpha){for(let i=0;i<n;i++){g.globalAlpha=alpha*Math.random();g.fillStyle=cols[i%cols.length];const s=rand(smin,smax);g.fillRect(Math.random()*w,Math.random()*h,s,s)}g.globalAlpha=1}
function blotch(g,w,h,n,col,rmin,rmax,a){for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=rand(rmin,rmax);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col.replace('A',a*Math.random()));gr.addColorStop(1,col.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
const floorTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#77756f';g.fillRect(0,0,w,h);blotch(g,w,h,40,'rgba(40,38,34,A)',30,120,.35);blotch(g,w,h,20,'rgba(150,146,136,A)',40,140,.25);speckle(g,w,h,9000,['#5e5c57','#8f8c84','#4a4844'],1,3,.5);g.strokeStyle='rgba(30,30,28,.75)';g.lineWidth=3;g.strokeRect(0,0,w,h);g.strokeStyle='rgba(30,30,28,.3)';g.lineWidth=1;for(let i=0;i<6;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<8;k++){x+=rand(-30,30);y+=rand(-30,30);g.lineTo(x,y)}g.stroke()}},12,9);
const wallTex=ctex(256,256,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#5b636b');gr.addColorStop(.5,'#7d868e');gr.addColorStop(1,'#4b5259');g.fillStyle=gr;g.fillRect(x,0,16,h)}blotch(g,w,h,14,'rgba(110,60,25,A)',10,50,.45);for(let i=0;i<18;i++){g.fillStyle='rgba(90,48,20,'+rand(.1,.35)+')';g.fillRect(Math.random()*w,Math.random()*h*.6,rand(2,5),rand(30,120))}speckle(g,w,h,1500,['#30363b','#9aa2a8'],1,2,.4)},8,1);
const concTex=ctex(256,128,(g,w,h)=>{g.fillStyle='#8c8a84';g.fillRect(0,0,w,h);blotch(g,w,h,20,'rgba(50,48,44,A)',10,40,.4);speckle(g,w,h,3000,['#6c6a65','#a5a29a'],1,2,.5);g.fillStyle='rgba(40,40,38,.5)';for(let x=0;x<w;x+=64)g.fillRect(x,0,2,h)},10,1);
const woodTex=ctex(256,256,(g,w,h)=>{const pl=5;for(let i=0;i<pl;i++){const y=i*h/pl;g.fillStyle=['#9b7246','#8d673f','#a47a4c','#94693f','#87603a'][i];g.fillRect(0,y,w,h/pl);for(let k=0;k<40;k++){g.strokeStyle='rgba(60,38,18,'+rand(.08,.25)+')';g.beginPath();const yy=y+Math.random()*h/pl;g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+rand(-4,4),w*.6,yy+rand(-4,4),w,yy+rand(-3,3));g.stroke()}g.fillStyle='rgba(35,22,10,.8)';g.fillRect(0,y,w,2)}g.strokeStyle='#6b4a28';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);g.strokeStyle='rgba(35,22,10,.7)';g.lineWidth=2;g.strokeRect(18,18,w-36,h-36);g.strokeRect(1,1,w-2,h-2);g.fillStyle='#2b2b2b';for(const[x,y]of[[14,14],[w-14,14],[14,h-14],[w-14,h-14]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}});
const containerTex=c=>ctex(256,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let x=0;x<w;x+=12){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+5,0,3,h)}blotch(g,w,h,18,'rgba(90,45,15,A)',6,30,.6);speckle(g,w,h,1500,['#000','#fff'],1,2,.15);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5)},2,1);
const metalRough=ctex(128,128,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);speckle(g,w,h,2500,['#5a5a5a','#c8c8c8'],1,2,.5);for(let i=0;i<30;i++){g.strokeStyle='rgba(220,220,220,.25)';g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+rand(-14,14),y+rand(-3,3));g.stroke()}},1,1,false);
const camoTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#5c5a44';g.fillRect(0,0,w,h);blotch(g,w,h,26,'rgba(118,104,72,A)',8,22,.9);blotch(g,w,h,20,'rgba(52,62,40,A)',6,20,.9);blotch(g,w,h,10,'rgba(150,135,100,A)',4,10,.8);speckle(g,w,h,800,['#2b2a22'],1,2,.3)},2,2);
const stippleTex=ctex(64,64,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);speckle(g,w,h,900,['#4a4a4a','#b0b0b0'],1,2,.9)},6,6,false);
// normal map from a texture's brightness (Sobel), so canvas textures get real surface relief under the lights
function nmap(tex,str=2){const src=tex.image;if(!src||!src.getContext)return null;const w=src.width,h=src.height;let d;try{d=src.getContext('2d').getImageData(0,0,w,h).data}catch(e){return null}if(!d||!d.length)return null;
  const L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const o=g.createImageData(w,h),od=o.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=(xx,yy)=>L[((yy+h)%h)*w+((xx+w)%w)];const dx=(l(x+1,y-1)+2*l(x+1,y)+l(x+1,y+1)-l(x-1,y-1)-2*l(x-1,y)-l(x-1,y+1))*str,dy=(l(x-1,y+1)+2*l(x,y+1)+l(x+1,y+1)-l(x-1,y-1)-2*l(x,y-1)-l(x+1,y-1))*str;
    const nz=1/Math.sqrt(dx*dx+dy*dy+1),k=(y*w+x)*4;od[k]=(-dx*nz*.5+.5)*255;od[k+1]=(dy*nz*.5+.5)*255;od[k+2]=(nz*.5+.5)*255;od[k+3]=255}
  g.putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.copy(tex.repeat);t.anisotropy=4;return t}
const glowTex=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
const shaftTex=ctex(4,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.25,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,.15)');g.fillStyle=gr;g.fillRect(0,0,w,h)});

/* ---------------- materials ---------------- */
const S=(o)=>new THREE.MeshStandardMaterial(o);
const MAT={
  floor:S({map:floorTex,roughness:.92,metalness:0,envMapIntensity:.35}),
  wall:S({map:wallTex,roughness:.6,metalness:.45,envMapIntensity:.4}),
  conc:S({map:concTex,roughness:.95,envMapIntensity:.3}),
  steel:S({color:0x3a3f46,roughness:.55,metalness:.7,envMapIntensity:.4}),
  rust:S({color:0x5a3a26,roughness:.85,metalness:.3,envMapIntensity:.3}),
  wood:S({map:woodTex,roughness:.85,envMapIntensity:.3}),
  pallet:S({color:0x8a6a45,roughness:.9,envMapIntensity:.3}),
  roof:S({color:0x1c1f24,roughness:1,side:THREE.DoubleSide}),
  barrelB:S({color:0x1d4f8c,roughness:.5,metalness:.5,envMapIntensity:.5}),
  barrelR:S({color:0x8c2a1d,roughness:.55,metalness:.45,envMapIntensity:.5}),
  barrelY:S({color:0xb38a1f,roughness:.6,metalness:.4,envMapIntensity:.5}),
  lamp:new THREE.MeshBasicMaterial({color:0xffe2b0}),
  sky:new THREE.MeshBasicMaterial({color:0xcfe3ff}),
  // gun
  metal:S({color:0x232427,roughness:.42,metalness:.8,roughnessMap:metalRough}),
  metal2:S({color:0x2c2e31,roughness:.5,metalness:.75,roughnessMap:metalRough}),
  poly:S({color:0x1b1c1e,roughness:.72,metalness:.05}),
  grip:S({color:0x1c1d1f,roughness:.9,metalness:0,roughnessMap:stippleTex,bumpMap:stippleTex,bumpScale:.0006}),
  rubber:S({color:0x141414,roughness:.95}),
  black:new THREE.MeshBasicMaterial({color:0x050505}),
  bolt:S({color:0x8f9196,roughness:.3,metalness:1}),
  orange:S({color:0xff5f10,roughness:.6}),
  glass:S({color:0x8fb4ff,roughness:.05,metalness:.9,transparent:true,opacity:.18,depthWrite:false}),
  dot:new THREE.MeshBasicMaterial({color:0xff2a14,toneMapped:false}),
  white:new THREE.MeshBasicMaterial({color:0xe8e8e8}),
  glove:S({color:0x2b2c2a,roughness:.85,metalness:0}),
  glove2:S({color:0x3d3e3a,roughness:.8}),
  sleeve:S({map:camoTex,roughness:.95,metalness:0}),
  shell:S({color:0xb0261c,roughness:.55}),brass:S({color:0xc9a24a,roughness:.35,metalness:.9}),
  laserLens:new THREE.MeshBasicMaterial({color:0xff2a14,toneMapped:false}),lightLens:new THREE.MeshBasicMaterial({color:0xfff6e0,toneMapped:false}),
};
const E=(x,y,z)=>new THREE.Euler(x,y,z);
function addNormal(m,tex,str,scale){const n=nmap(tex,str);if(n){m.normalMap=n;m.normalScale.set(scale,scale);m.needsUpdate=true}}
addNormal(MAT.floor,floorTex,2.2,.7);addNormal(MAT.wall,wallTex,3,1.1);addNormal(MAT.wood,woodTex,2.5,.9);addNormal(MAT.conc,concTex,2,.6);
const metalNormal=nmap(metalRough,1.2),polyNormal=nmap(stippleTex,1.5);
if(metalNormal){MAT.metal.normalMap=metalNormal;MAT.metal.normalScale.set(.18,.18)}

/* ---------------- environment map ---------------- */
try{
  const es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.BoxGeometry(12,6,12),new THREE.MeshBasicMaterial({color:0x2a2e34,side:THREE.BackSide})));
  const pan=(x,y,z,w,h,c,ry=0,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);es.add(m)};
  pan(0,2.9,0,8,1.2,new THREE.Color(5,4.6,4),0,PI/2);pan(5.9,1,0,3,2,new THREE.Color(2.2,2.4,2.8),PI/2);pan(-5.9,.5,2,2,1.4,new THREE.Color(1.6,1.3,1));pan(0,-2.9,0,10,10,new THREE.Color(.25,.24,.22),0,PI/2);
  const pm=new THREE.PMREMGenerator(renderer);const env=pm.fromScene(es,.035).texture;scene.environment=env;vmScene.environment=env;
}catch(e){}

/* ---------------- world ---------------- */
const boxes=[];// colliders {min,max}
function addCol(x,y,z,w,h,d){const b={min:new V3(x-w/2,y,z-d/2),max:new V3(x+w/2,y+h,z+d/2)};boxes.push(b);return b}
function box(w,h,d,mat,x,y,z,col=true,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);if(col)addCol(x,y,z,w,h,d);return m}
const HX=24,HZ=18,HY=9;
{
  const f=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ*2),MAT.floor);f.rotation.x=-PI/2;f.receiveShadow=true;scene.add(f);
  // walls
  box(HX*2,HY,.4,MAT.wall,0,0,-HZ-.2,true,false);box(HX*2,HY,.4,MAT.wall,0,0,HZ+.2,true,false);
  box(.4,HY,HZ*2,MAT.wall,-HX-.2,0,0,true,false);box(.4,HY,HZ*2,MAT.wall,HX+.2,0,0,true,false);
  // concrete skirting
  for(const[w,d,x,z]of[[HX*2,.5,0,-HZ+.05],[HX*2,.5,0,HZ-.05],[.5,HZ*2,-HX+.05,0],[.5,HZ*2,HX-.05,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,1.2,d),MAT.conc);m.position.set(x,.6,z);m.receiveShadow=true;scene.add(m)}
  // roof
  // roof slabs cast shadows; sunlight only enters through the skylight strips
  const rs=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.25,d),MAT.roof);m.position.set(x,HY+.13,z);m.castShadow=true;scene.add(m)};
  for(let i=-4;i<=3;i++){const a=i===-4?-HX:i*6.5+1.1,b=i===3?HX:(i+1)*6.5-1.1;rs(b-a,HZ*2,(a+b)/2,0)}
  for(let i=-3;i<=3;i++){rs(2.2,HZ-15.3,i*6.5,-(15.3+HZ)/2);rs(2.2,HZ-15.3,i*6.5,(15.3+HZ)/2)}
  // skylights + beams
  for(let i=-3;i<=3;i++){const x=i*6.5;const sk=new THREE.Mesh(new THREE.PlaneGeometry(2.2,HZ*1.7),MAT.sky);sk.rotation.x=PI/2;sk.position.set(x,HY-.02,0);scene.add(sk)}
  for(let z=-15;z<=15;z+=6){const b=new THREE.Mesh(new THREE.BoxGeometry(HX*2,.55,.3),MAT.steel);b.position.set(0,HY-.6,z);scene.add(b)}
  for(let x=-21;x<=21;x+=6){const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.3,HZ*2),MAT.steel);b.position.set(x+3.25,HY-.3,0);scene.add(b)}
  // columns (I-beam look: core + flanges)
  for(const x of[-12,12])for(const z of[-9,0,9]){box(.12,HY,.42,MAT.steel,x,0,z,false);box(.42,HY,.06,MAT.steel,x,0,z-.18,false);box(.42,HY,.06,MAT.steel,x,0,z+.18,false);addCol(x,0,z,.45,HY,.45)}
  // big doors / back wall details
  box(8,6,.12,S({color:0x4b5560,roughness:.5,metalness:.6}),0,0,-HZ+.06,false,false);
  box(6,5,.12,S({color:0x5c4a3a,roughness:.6,metalness:.5}),-14,0,HZ-.06,false,false);
}
// containers
const CC=['#8b2d22','#1f4e7a','#2e5c3a','#a0651f','#5a5f66','#6b2f4a'];
function container(x,z,along,col,y=0){const L=6.06,Hc=2.59,Wc=2.44;const w=along==='x'?L:Wc,d=along==='x'?Wc:L;const t=containerTex(col);if(along!=='x'){t.repeat.set(1,1)}const m=new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.55,envMapIntensity:.5});addNormal(m,t,3,1.2);box(w,Hc,d,m,x,y,z);
  // corner posts
  for(const sx of[-1,1])for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.18,Hc,.18),MAT.steel);p.position.set(x+sx*(w/2-.08),y+Hc/2,z+sz*(d/2-.08));scene.add(p)}}
container(-15,-6,'z','#8b2d22');container(-15,-6,'z','#1f4e7a',2.59);
container(14,4,'x','#2e5c3a');container(14,4,'x','#a0651f',2.59);
container(-4,-12,'x','#5a5f66');container(8,-11,'z','#6b2f4a');
container(-17,11,'x','#1f4e7a');container(19,-12,'z','#8b2d22');container(19,-12,'z','#2e5c3a',2.59);
// crates
function crate(x,z,s=1.1,y=0,rot=0){const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),MAT.wood);m.position.set(x,y+s/2,z);m.rotation.y=rot;m.castShadow=m.receiveShadow=true;scene.add(m);const e=s*(Math.abs(Math.cos(rot))+Math.abs(Math.sin(rot)))/1.0;addCol(x,y,z,Math.min(e,s*1.42),s,Math.min(e,s*1.42))}
function pallet(x,z,y=0){const g=new THREE.Group();for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(1.2,.025,.14),MAT.pallet);s.position.set(0,.13,-.45+i*.225);g.add(s)}for(let i=-1;i<=1;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,1),MAT.pallet);b.position.set(i*.55,.05,0);g.add(b)}g.position.set(x,y,z);g.traverse(o=>{o.castShadow=o.receiveShadow=true});scene.add(g);addCol(x,y,z,1.2,.145,1)}
function barrel(x,z,mat,y=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.88,18),mat);m.position.set(x,y+.44,z);m.castShadow=m.receiveShadow=true;scene.add(m);for(const yy of[.22,.66]){const r=new THREE.Mesh(new THREE.TorusGeometry(.292,.012,6,18),mat);r.rotation.x=PI/2;r.position.set(x,y+yy,z);scene.add(r)}addCol(x,y,z,.58,.88,.58)}
[[0,0],[1.15,0],[0,1.15],[.55,.5,1.1]].forEach(([x,z,y=0])=>crate(-1+x,1+z,1.1,y));
crate(-7,4.5);crate(-7,4.5,1.1,1.1,.2);crate(-5.9,4.5);
crate(6,8);crate(7.1,8.2,1.1,0,.3);crate(6,8,1.1,1.1);
crate(-10,-1.5);crate(-10,-.4);crate(3,-6);crate(3,-6,.9,1.1,.4);crate(4.1,-6.3,1.1,0,.15);
crate(11,-4);crate(11,-2.9);crate(-2,9.5);crate(-3.1,9.6,1.1,0,-.2);
crate(17,13);crate(18.1,13);crate(17.5,13,1.1,1.1,.5);crate(-20,-14);crate(-20,-12.9);crate(0,-15.5);crate(1.1,-15.5);
crate(-9,13.8);crate(9,14.5);crate(21.5,-2);crate(-21.5,3);
pallet(-4,4);pallet(-4,4,.145);pallet(4.5,2.5);crate(4.5,2.5,1,.145);pallet(10,10);pallet(-12,-13);crate(-12,-13,1,.145);pallet(15,-4);pallet(-6,-6);
barrel(-3.2,-3,MAT.barrelB);barrel(-2.6,-3.4,MAT.barrelB);barrel(-3.3,-3.7,MAT.rust);
barrel(9,1,MAT.barrelR);barrel(9.6,.7,MAT.barrelR);barrel(-13,6,MAT.barrelY);barrel(-12.4,6.4,MAT.barrelY);barrel(13,-8,MAT.barrelB);barrel(1,12.5,MAT.barrelR);barrel(-8,-9,MAT.rust);barrel(20,6,MAT.barrelY);
// low concrete barriers
box(3,1,.5,MAT.conc,-8,0,10);box(3,1,.5,MAT.conc,7,0,-3);box(.5,1,3,MAT.conc,-18,0,0);box(.5,1,3,MAT.conc,18,0,8);

/* lights */
const hemi=new THREE.HemisphereLight(0x8aa0c0,0x3a3128,.62);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdcb0,3.1);sun.position.set(14,30,7);sun.castShadow=true;
const SM=IS_TOUCH?1536:4096;sun.shadow.mapSize.set(SM,SM);const sc=sun.shadow.camera;sc.left=-30;sc.right=30;sc.top=30;sc.bottom=-30;sc.near=1;sc.far=90;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);
const lampPos=IS_TOUCH?[[-8,-4],[8,6]]:[[-8,-4],[8,6],[-14,10],[12,-10]];
const lampSpots=[],glows=[];
for(const[x,z]of lampPos){const sp=new THREE.SpotLight(0xffc27a,2.6,18,.78,.85,1.4);sp.position.set(x,HY-2.55,z);sp.target.position.set(x,0,z);scene.add(sp,sp.target);lampSpots.push(sp);const l=new THREE.PointLight(0xffc27a,.55,14,1.6);l.position.set(x,HY-2.6,z);scene.add(l);const sh=new THREE.Mesh(new THREE.ConeGeometry(.45,.35,16,1,true),MAT.steel);sh.position.set(x,HY-2.35,z);scene.add(sh);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),MAT.lamp);bulb.position.set(x,HY-2.5,z);scene.add(bulb);const cord=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,2.2),MAT.black);cord.position.set(x,HY-1.1,z);scene.add(cord)}
// lamp glows + light pools on the floor
const poolTex=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.45,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
for(const[x,z]of lampPos){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffc890,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));s.scale.set(1.6,1.6,1);s.position.set(x,HY-2.52,z);scene.add(s);glows.push(s);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({map:poolTex,color:0x5a3e1c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));pl.rotation.x=-PI/2;pl.position.set(x,.012,z);scene.add(pl);glows.push(pl)}
// skylight bloom haze
for(let i=-3;i<=3;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(4.2,HZ*1.75),new THREE.MeshBasicMaterial({map:poolTex,color:0x8aa4c8,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));s.rotation.x=PI/2;s.position.set(i*6.5,HY-.06,0);scene.add(s);glows.push(s)}
// high windows along the long walls
for(const zs of[-1,1])for(let i=-5;i<=5;i++){const g=new THREE.Mesh(new THREE.PlaneGeometry(3,1.3),new THREE.MeshBasicMaterial({color:0xaec6e6,toneMapped:false,fog:false}));g.position.set(i*4,7.1,zs*(HZ-.01));g.rotation.y=zs>0?PI:0;scene.add(g);for(let k=-1;k<=1;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.06,1.3,.05),MAT.steel);m.position.set(i*4+k*1,7.1,zs*(HZ-.03));scene.add(m)}const h=new THREE.Mesh(new THREE.BoxGeometry(3,.06,.05),MAT.steel);h.position.set(i*4,7.1,zs*(HZ-.03));scene.add(h)}
// contact shadows (baked ambient occlusion) under props and along walls
const aoTex=ctex(128,128,(g,w,h)=>{g.shadowColor='#fff';g.shadowBlur=22;g.shadowOffsetX=1000;g.fillStyle='#fff';g.fillRect(26-1000,26,76,76)},1,1,false);
const aoMat=new THREE.MeshBasicMaterial({color:0x000000,alphaMap:aoTex,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
const aoGroup=new THREE.Group();scene.add(aoGroup);
for(const b of boxes){const w=b.max.x-b.min.x,d=b.max.z-b.min.z;if(b.min.y>.01||w>20||d>20||b.max.y<.1)continue;const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.55+.5,d*1.55+.5),aoMat);m.rotation.x=-PI/2;m.position.set((b.min.x+b.max.x)/2,.006,(b.min.z+b.max.z)/2);aoGroup.add(m)}
{const edge=ctex(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h)},1,1,false);const em=new THREE.MeshBasicMaterial({color:0,alphaMap:edge,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  for(const[w,x,z,ry]of[[HX*2,0,-HZ+.6,0],[HX*2,0,HZ-.6,PI],[HZ*2,-HX+.6,0,-PI/2],[HZ*2,HX-.6,0,PI/2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.2),em);m.rotation.set(-PI/2,0,ry);m.position.set(x,.007,z);aoGroup.add(m)}}
// wet patches on the concrete
const wetTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.shadowColor='#fff';g.shadowBlur=9;g.shadowOffsetX=1000;g.fillStyle='#fff';for(let i=0;i<7;i++){g.beginPath();g.ellipse(64-1000+rand(-26,26),64+rand(-22,22),rand(14,32),rand(10,24),rand(0,3),0,7);g.fill()}},1,1,false);
const wetMat=new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:.04,metalness:.35,alphaMap:wetTex,transparent:true,opacity:.85,envMapIntensity:1.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const wets=[];for(const[x,z,s]of[[-5,7,4],[5,-1,3.2],[-14,-3,4.5],[14,10,3.5],[2,-11,3.8],[-10,13,3],[19,-3,3.2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s*.8),wetMat);m.rotation.set(-PI/2,0,rand(0,3));m.position.set(x,.009,z);m.receiveShadow=true;scene.add(m);wets.push(m)}
const shafts=[];
// light shafts
{
  const sd=_a.copy(sun.position).normalize();
  const shaftMat=new THREE.MeshBasicMaterial({map:shaftTex,color:0xffd49a,transparent:true,opacity:.095,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  for(let i=-3;i<=3;i++){const x=i*6.5;const geo=new THREE.BoxGeometry(2.1,HY,HZ*1.6,1,1,1);const pos=geo.attributes.position;for(let k=0;k<pos.count;k++){const y=pos.getY(k)+HY/2;const t=(HY-y)/sd.y;pos.setX(k,pos.getX(k)-sd.x*t);pos.setZ(k,pos.getZ(k)-sd.z*t)}geo.computeVertexNormals();
    // flip v on side faces so gradient bright near roof
    const m=new THREE.Mesh(geo,shaftMat);m.position.set(x,HY/2,0);m.renderOrder=2;scene.add(m);shafts.push(m)}
}
// dust motes
const DN=IS_TOUCH?160:420;const dustGeo=new THREE.BufferGeometry();const dustP=new Float32Array(DN*3);for(let i=0;i<DN;i++){dustP[i*3]=rand(-HX,HX);dustP[i*3+1]=rand(.3,HY-1);dustP[i*3+2]=rand(-HZ,HZ)}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustP,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffe6c0,size:.035,map:glowTex,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);

/* ---------------- collision helpers ---------------- */
function pushCircle(p,r,feet,height,step){
  for(const b of boxes){
    if(b.max.y<=feet+step||b.min.y>=feet+height)continue;
    const cx=clamp(p.x,b.min.x,b.max.x),cz=clamp(p.z,b.min.z,b.max.z);let dx=p.x-cx,dz=p.z-cz;const d2=dx*dx+dz*dz;
    if(d2<r*r){if(d2>1e-9){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}else{const l=p.x-b.min.x,rr=b.max.x-p.x,n=p.z-b.min.z,f=b.max.z-p.z;const m=Math.min(l,rr,n,f);if(m===l)p.x=b.min.x-r;else if(m===rr)p.x=b.max.x+r;else if(m===n)p.z=b.min.z-r;else p.z=b.max.z+r}}
  }
  p.x=clamp(p.x,-HX+r,HX-r);p.z=clamp(p.z,-HZ+r,HZ-r);
}
function groundAt(x,z,r,feet,step){let g=0;for(const b of boxes){if(b.max.y>feet+step)continue;if(x+r*.7<b.min.x||x-r*.7>b.max.x||z+r*.7<b.min.z||z-r*.7>b.max.z)continue;if(b.max.y>g)g=b.max.y}return g}
const hitN=new V3();
function segBox(o,d,len,b){// slab, returns t in [0,len] or Infinity, sets hitN
  let tmin=0,tmax=len,ax=-1,sg=0;
  for(let i=0;i<3;i++){const k=i===0?'x':i===1?'y':'z';const di=d[k],oi=o[k];
    if(Math.abs(di)<1e-9){if(oi<b.min[k]||oi>b.max[k])return Infinity;continue}
    let t1=(b.min[k]-oi)/di,t2=(b.max[k]-oi)/di,s=-1;if(t1>t2){const tt=t1;t1=t2;t2=tt;s=1}
    if(t1>tmin){tmin=t1;ax=i;sg=s}if(t2<tmax)tmax=t2;if(tmin>tmax)return Infinity}
  if(ax<0)return Infinity;hitN.set(0,0,0);hitN.setComponent(ax,sg);return tmin;
}
const rayN=new V3();
function rayWorld(o,d,len){// returns t, sets rayN
  let best=len,found=false;
  for(const b of boxes){const t=segBox(o,d,best,b);if(t<best){best=t;rayN.copy(hitN);found=true}}
  if(d.y<0){const t=-o.y/d.y;if(t<best){best=t;rayN.set(0,1,0);found=true}}
  if(d.y>0){const t=(HY-.6-o.y)/d.y;if(t<best){best=t;rayN.set(0,-1,0);found=true}}
  return found?best:Infinity;
}
function segSphere(o,d,len,c,r){_d.subVectors(o,c);const b=_d.dot(d),cc=_d.lengthSq()-r*r;if(cc>0&&b>0)return Infinity;const disc=b*b-cc;if(disc<0)return Infinity;let t=-b-Math.sqrt(disc);if(t<0)t=0;return t<=len?t:Infinity}
function los(a,b){_c.subVectors(b,a);const l=_c.length();_c.divideScalar(l);for(const bx of boxes)if(segBox(a,_c,l,bx)<l)return false;return true}

/* ---------------- audio ---------------- */
let AC=null,master=null,nbuf=null;
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.7;const comp=AC.createDynamicsCompressor();master.connect(comp);comp.connect(AC.destination);nbuf=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;decodeSamples()}catch(e){AC=null}}
function out(pan){if(!AC)return null;let n=master;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(master);n=p}return n}
function nz(dur,type,f,q,gain,pan=0,f2,delay=0){const o=out(pan);if(!o)return;const t=AC.currentTime+delay;const s=AC.createBufferSource();s.buffer=nbuf;s.playbackRate.value=rand(.9,1.1);const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(o);s.start(t,Math.random()*.3);s.stop(t+dur+.02)}
const SBUF={};let sDecoded=false;const SVOICES=[];
function decodeSamples(){if(sDecoded||!AC||typeof SFXDATA==='undefined')return;sDecoded=true;
  for(const k in SFXDATA){try{const bin=atob(SFXDATA[k]);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const pr=AC.decodeAudioData(u.buffer,b=>{SBUF[k]=b},()=>{});if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}}
function playS(k,gain=1,rate=1,pan=0,delay=0){const b=SBUF[k];const o=out(pan);if(!b||!o)return false;const t=AC.currentTime+delay;
  const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const g=AC.createGain();g.gain.value=gain;s.connect(g);g.connect(o);s.start(t);
  SVOICES.push({s,g});while(SVOICES.length>6){const v=SVOICES.shift();try{v.g.gain.setTargetAtTime(0,AC.currentTime,.03);v.s.stop(AC.currentTime+.15)}catch(e){}}
  s.onended=()=>{const i=SVOICES.findIndex(v=>v.s===s);if(i>=0)SVOICES.splice(i,1)};return true}
function tn(f1,f2,dur,type,gain,pan=0,delay=0){const o=out(pan);if(!o)return;const t=AC.currentTime+delay;const s=AC.createOscillator();s.type=type;s.frequency.setValueAtTime(f1,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);const g=AC.createGain();g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(g);g.connect(o);s.start(t);s.stop(t+dur+.02)}
const SFX={
  rifle(){nz(.07,'bandpass',2400,.9,.55);nz(.05,'lowpass',700,.8,.5);tn(180,70,.045,'square',.12);nz(.03,'highpass',5000,.5,.12,0,null,.035)},
  pistol(){nz(.06,'bandpass',1900,.9,.6);tn(240,90,.05,'square',.14);nz(.04,'highpass',3200,.7,.25,0,null,.02);tn(1400,900,.02,'triangle',.08,0,.03)},
  dry(){tn(2600,1800,.02,'square',.08);nz(.02,'highpass',4000,.5,.1)},
  click(p=0,f=2200){tn(f,f*.6,.025,'square',.09,p);nz(.03,'bandpass',3500,1,.15,p)},
  clack(){nz(.05,'bandpass',1500,1.2,.35);tn(600,300,.04,'square',.1);nz(.03,'highpass',4500,.5,.15,0,null,.02)},
  rack(){nz(.08,'bandpass',2600,1.5,.25,0,1200);tn(900,500,.05,'sawtooth',.05)},
  slam(){nz(.05,'bandpass',1800,1.2,.4);tn(420,200,.05,'square',.12)},
  magdrop(){nz(.06,'lowpass',900,1,.18,0,null,.35);tn(300,180,.05,'triangle',.07,0,.35)},
  step(){nz(.06,'lowpass',rand(450,650),.7,.14);tn(90,60,.04,'sine',.08)},
  land(v){nz(.1,'lowpass',380,.7,clamp(v*.05,.1,.45));tn(80,45,.08,'sine',.2)},
  hit(){tn(1700,1500,.04,'sine',.16)},
  kill(head,st=1){
    if(playS('kill',.95,1+Math.min(st-1,3)*.04)){if(head)playS('headshot',.9,1,0,.02);
      if(st>=2){nz(.35,'highpass',400,.8,.12,0,7000);tn(220,40,.45,'sine',.45,0,.28);tn(880*Math.pow(1.12,Math.min(st,5)),1760*Math.pow(1.12,Math.min(st,5)),.25,'triangle',.06,0,.3);nz(.3,'bandpass',3000,1.2,.08,0,1200,.3)}
      return}
    tn(150,48,.22,'sine',.5);nz(.12,'lowpass',900,.7,.22,0,200);
    const up=Math.min(st-1,3)*120;tn(1180+up,1180+up,.35,'triangle',.16,0,.03);tn(1770+up,1770+up,.42,'sine',.1,0,.03);tn(2950+up,2950+up,.22,'sine',.04,0,.03);
    if(head){tn(2400,4200,.09,'sine',.07,0,.0);tn(3540,3540,.5,'sine',.06,0,.1);tn(2360,2360,.55,'triangle',.07,0,.1);nz(.25,'highpass',6000,.6,.05,0,9000,.08)}},
  impact(p,dist){nz(.03,'highpass',3000,.6,clamp(.25/(1+dist*.25),.005,.2),p)},
  bot(p,dist){const g=clamp(.7/(1+dist*.12),.03,.4);nz(.06,'bandpass',clamp(2200-dist*40,700,2200),.8,g,p);tn(150,70,.04,'square',g*.25,p)},
  whiz(p){nz(.12,'bandpass',5200,4,.22,p,1800)},
  hurt(){tn(140,60,.12,'sine',.35);nz(.08,'bandpass',900,1,.25)},
  swap(){nz(.12,'bandpass',800,1,.12,0,1600)},
  swish(h){nz(h?.2:.14,'bandpass',h?1400:2600,1.4,h?.32:.24,0,h?500:900);nz(.08,'highpass',5000,.6,.05,0,null,.03)},
  stabHit(h){nz(.09,'lowpass',600,.8,.45);tn(h?120:170,50,.1,'sine',.4);nz(.05,'bandpass',1800,1,.2,0,null,.01)},
  knifeWall(){tn(3200,2400,.06,'triangle',.12);nz(.05,'highpass',4000,.6,.25);tn(5400,5400,.18,'sine',.04,0,.02)},
  pickup(){tn(660,990,.07,'triangle',.14);tn(990,1320,.08,'triangle',.12,0,.07)},
  defused(){[523,659,784,1047].forEach((f,i)=>tn(f,f,.12,'triangle',.14,0,i*.08));nz(.3,'highpass',3000,.6,.06,0,9000,.3)},
  rankUp(){[392,523,659,784,1047].forEach((f,i)=>tn(f,f*1.003,.18,'square',.06,0,i*.09));tn(1047,1047,.6,'triangle',.12,0,.45)},
  roundEnd(s){for(let i=0;i<s;i++)tn(880+i*220,880+i*220,.12,'triangle',.13,0,.15+i*.16)},
};

