import*as T from 'three';
import{GLTFLoader}from './src/jsm/loaders/GLTFLoader.js';
import*as SU from './src/jsm/utils/SkeletonUtils.js';
import{createMapArt}from './mapart.js';
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>(R()-.5)*2*a;
const TX={
es:{
 ttl:"Hidden Treasure",
 intro:"Un helicóptero de contrabando te ha dejado en medio de un desierto inmenso, rodeado de montañas imposibles de cruzar. Hace décadas, unos bandidos escondieron 3 monedas de oro dentro de cofres sellados en el interior de piedras. Con el pico y el detector, pica piedras hasta encontrar los 3 cofres, sobrevive al hambre y a las bestias salvajes y entrega las monedas a Sam, que te espera junto a su coche con la mochila. Explora las cabañas y los graneros: hay linternas, comida, botiquines y armas.",
 play:"Jugar",
 ctlT:"Controles y teclas",
 ctl:"<p><kbd>W A S D</kbd> moverse / conducir · <kbd>Mayús</kbd> correr · <kbd>Espacio</kbd> saltar / freno de mano · <kbd>Ratón</kbd> cámara<br><kbd>E</kbd> interactuar · <kbd>Clic</kbd> usar objeto · <kbd>Rueda</kbd>/<kbd>1-0</kbd> cambiar de objeto · <kbd>F</kbd> tirar objeto<br><kbd>R</kbd> cámara tercera / segunda persona (mirar atrás) · <kbd>M</kbd> mapa · <kbd>V</kbd> cámara del coche · <kbd>Esc</kbd> ajustes</p>",
 set:"Ajustes",
 br:"Brillo",
 fov:"Perspectiva (FOV)",
 sens:"Sensibilidad",
 lang:"Idioma",
 res:"Continuar",
 ctlB:"Controles",
 hp:"VIDA",
 fd:"HAMBRE",
 fl:"LINTERNA",
 fu:"GASOLINA",
 mleg:"🏠 Casa · 🌾 Granero · 🛡️ Punto de entrega · <kbd>M</kbd> cerrar",
 win:"¡HAS ESCAPADO!",
 winp:"Has entregado las 3 monedas de oro a Sam.",
 lose:"FIN DE LA PARTIDA",
 losep:"El desierto te ha vencido. Monedas: #/3",
 again:"Reiniciar",
 hun:"¡Tienes hambre! Busca comida",
 nof:"Sin gasolina",
 dis:"Bajar del coche",
 mnt:"Subir al coche",
 get:"Coger",
 sleep:"Dormir",
 nsl:"Aún no tienes sueño: solo se duerme de noche",
 slp:"Has dormido hasta el amanecer",
 open:"Coger la moneda del cofre",
 apple:"Coger una manzana",
 full:"Inventario lleno",
 car:"Coche listo",
 fu35:"+35% de gasolina",
 nn:"Ahora no lo necesitas",
 nc:"Acércate al coche",
 dig:"Excavando… #/3",
 empty:"Aquí no hay nada…",
 dug:"¡Cofre encontrado dentro de la piedra! Pulsa E para coger la moneda",
 gold:"¡Moneda de oro! #/3",
 ext:"¡Tienes las 3 monedas! Llévalas al punto de entrega (marcado en el mapa)",
 nb:"Sin munición",
 am6:"+6 balas",
 nob:"Linterna sin pila",
 nos:"Sin señal",
 dropd:"Has tirado: #",
 i_spade:"Pico",
 i_radio:"Detector",
 i_food:"Comida",
 i_med:"Botiquín",
 i_fuel:"Gasolina",
 i_torch:"Linterna",
 i_gun:"Revólver",
 i_ammo:"Munición",
 dlv:"Entregar las monedas en la mochila",
 sam:"Sam: necesito las 3 monedas (#/3)",
 clk:"Haz clic para continuar",
 nodrop:"No puedes tirar esto",
 s0:"Busca las 3 monedas escondidas en las piedras del mapa (usa el pico y el detector)",
 s1:"Monedas: #/3. Sigue picando piedras; el detector te guía",
 s2:"¡Tienes las 3 monedas! Llévalas a Sam, en el punto de entrega",
 sh:"Tienes hambre: busca comida para aumentar la barra de hambre",
 sp:"Poca vida: busca un botiquín",
 sf:"Poca gasolina: busca bidones (en las cabañas y por el mapa)",
 sn:"Es de noche: coge una linterna en una cabaña y enciéndela con clic",
 vol:"Volumen general",
 etm:"Tiempo de partida: #",
 ctlM:"<p>🕹️ Joystick (izquierda): moverse / conducir · Arrastra el dedo por la derecha de la pantalla: cámara<br>✋ interactuar · ⚒️ usar objeto · ⬆️ saltar / freno de mano · 🏃 correr (activar/desactivar)<br>Toca un objeto del inventario para elegirlo · 🗑️ tirar objeto · 🔄 cámara tercera / segunda persona · 🎥 cámara del coche · 🗺️ mapa · ⚙️ ajustes</p>",
 mlegT:"🏠 Casa · 🌾 Granero · 🛡️ Punto de entrega · Toca para cerrar",
 cm:"Modo de control",
 cmA:"Automático",
 cmP:"Teclado y ratón",
 cmT:"Táctil",
 fsl:"Pantalla completa",
 fson:"Activar",
 fsoff:"Desactivar",
 fsno:"No disponible",
 fsh:"Para salir de la pantalla completa, mantén pulsada la tecla Esc"
}
};
const _=(k,a='')=>(TX.es[k]||k).replace('#',a);
const S={b:1,s:1,f:.6,m:.3,d:3,fov:70,inv:1,sh:1,cd:0,vo:1},H=450,WL=-1,sm=(x,a,b)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
try{const v=parseFloat(localStorage.tv);if(v>=0&&v<=1)S.vo=v}catch(e){}   // volumen general recordado
let TOUCH=false,CM='auto',RUNT=0;const JY={x:0,y:0};   // TOUCH: controles táctiles activos · CM: modo elegido (auto/pc/touch) · JY: joystick virtual
try{CM=localStorage.tcm||'auto';if(!['auto','pc','touch'].includes(CM))CM='auto'}catch(e){}
const NT=3;   // monedas (tesoros) que hay que encontrar
// ---------- models 3D (.glb) ----------
const MD={},AN={},GL=new GLTFLoader();
await Promise.all('jeep kangaroo cobra elephant mountain torch canister medkit walkie coin chestgold banana dora rev cabin barn pick car pack crate chest rock bread shrub tree1 tree2 palm1 palm2 palm3'.split(' ').map(k=>new Promise(r=>GL.load('assets/models/'+k+'.glb',g=>{MD[k]=g.scene;AN[k]=g.animations;r()},undefined,()=>r()))));
// ---------- món ----------
const oas=[0,1,2,3,4].map(i=>{const a=i*1.257+R()*.7+.3,d=130+R()*200;return{x:Math.cos(a)*d,z:Math.sin(a)*d,r:18+R()*10,d:0}});
const pads=[];
function hf(x,z){let h=5+Math.sin(x*.021)*2.2+Math.sin(z*.017+1)*2.2+Math.sin((x+z)*.05)*.9+Math.sin(x*.09)*Math.cos(z*.08)*.5+Math.sin(x*.043+z*.031)*.7;
 h=5+(h-5)*sm(Math.hypot(x,z),6,30);
 for(const o of oas)h+=(-3-h)*(1-sm(Math.hypot(x-o.x,z-o.z),o.r-5,o.r+14));
 for(const p of pads)h+=(p.y-h)*(1-sm(Math.max(Math.abs(x-p.x),Math.abs(z-p.z)),p.r-2,p.r+6));
 const e=Math.max(Math.abs(x),Math.abs(z));return e>H-60?h+(e-H+60)*.6:h}
const gh=hf,Hs=[],Cs=[];
for(let t=0;Hs.length<10&&t<40000;t++){const b=Hs.length>6,r=b?15:12,x=rnd(H-130),z=rnd(H-130);
 if(Math.hypot(x,z)<60||Hs.some(o=>Math.hypot(o.x-x,o.z-z)<95)||oas.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+28))continue;
 const ys=[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].map(([a,c])=>hf(x+a*(r-2),z+c*(r-2)));
 if(Math.max(...ys)-Math.min(...ys)>2.5||Math.min(...ys)<WL+1.5)continue;Hs.push({x,z,y:ys[4],b,r});pads.push({x,z,y:ys[4],r})}
const Rd=[];Hs.forEach((h,i)=>{Rd.push([0,0,h.x,h.z]);if(i)Rd.push([Hs[i-1].x,Hs[i-1].z,h.x,h.z])});
const ds=(x,z,[a,b,c,d])=>{const u=c-a,v=d-b,t=cl(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return Math.hypot(x-a-t*u,z-b-t*v)};
function col(x,z){const h=hf(x,z),e=Math.max(Math.abs(x),Math.abs(z));
 if(h<WL){const dp=cl((WL-h)/5,0,1);return[70-40*dp,155-55*dp,205-45*dp]}const n=1+Math.sin(x*.8)*Math.sin(z*.7)*.03;if(e>H-70)return[105*n,88*n,76*n];
 let rm=9;for(const r of Rd)rm=Math.min(rm,ds(x,z,r));if(rm<3.2){const w=1-sm(rm,1.4,3.2),m=.9+Math.sin(x*2.1+z*1.7)*.05;return[236*(1-w)+158*m*w,205*(1-w)+122*m*w,140*(1-w)+84*m*w]}
 let g=0;for(const o of oas){const q=Math.hypot(x-o.x,z-o.z);if(q<o.r+8)g=Math.max(g,1-(q-o.r)/8)}
 g=cl(g,0,1)*.7;const v=(.88+h*.025)*n;return[236*v*(1-g)+90*g,205*v*(1-g)+150*g,140*v*(1-g)+70*g]}
// ---------- render ----------
const cv=$('c'),rd=new T.WebGLRenderer({canvas:cv,antialias:true});rd.toneMapping=T.ACESFilmicToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.1,300);sc.add(cam);
const fog=sc.fog=new T.Fog(0,40,280),skyC=new T.Color(),cNight=new T.Color(0x070b1e),cDay=new T.Color(0x8cc8ee),cDusk=new T.Color(0xe08a50);
function rs(){rd.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=S.fov;cam.updateProjectionMatrix()}
function quality(){const v=S.d;cam.far=[0,180,350,650][v];fog.near=cam.far*.3;fog.far=cam.far*.95;rd.setPixelRatio(Math.min(devicePixelRatio,[0,.75,1,1.5][v]));rs()}
const hemi=new T.HemisphereLight(0xbcd8ff,0x806040,.8),sun=new T.DirectionalLight(0xfff0d0,2),moon=new T.DirectionalLight(0x6a82c8,0);
moon.position.set(-20,60,10);sc.add(hemi,sun,moon,sun.target);
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
{const q=sun.shadow.camera;q.left=q.bottom=-70;q.right=q.top=70;q.near=1;q.far=400}sun.shadow.bias=-.0004;sun.shadow.normalBias=.4;
const tex=new T.TextureLoader().load('assets/textures/ground1k.png');tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(130,130);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const g=new T.PlaneGeometry(2*H,2*H,300,300);g.rotateX(-PI/2);
{const pa=g.attributes.position,ca=new Float32Array(pa.count*3);
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);pa.setY(i,hf(x,z));const c=col(x,z);ca.set([c[0]/200,c[1]/200,c[2]/200].map(v=>Math.min(1,v)),i*3)}
 g.setAttribute('color',new T.BufferAttribute(ca,3))}
const ter=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,vertexColors:true,flatShading:true}));ter.receiveShadow=true;sc.add(ter);
const wt=new T.Mesh(new T.PlaneGeometry(2*H,2*H).rotateX(-PI/2),new T.MeshPhongMaterial({color:0x2e86c1,specular:0x9fd8ff,shininess:80,transparent:true,opacity:.72,depthWrite:false}));wt.position.y=WL;sc.add(wt);
const M=(c,o={})=>new T.MeshLambertMaterial({color:c,flatShading:true,...o}),bx=(w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.castShadow=true;return o};
const box=(x,z,hx,hz)=>Cs.push({x,z,hx,hz});
function mk(k,sz,mode='h',rot=0){const g=new T.Group(),src=MD[k];
 if(!src){const b=bx(1,1,1,M(0xff00ff));b.scale.setScalar(sz);b.position.y=sz/2;g.add(b);g.userData.s=new T.Vector3(sz,sz,sz);return g}
 const o=src.clone(true),bb=new T.Box3().setFromObject(o),s=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3()),f=sz/(mode=='h'?s.y:Math.max(s.x,s.z));
 o.position.set(-c.x,-bb.min.y,-c.z);const w=new T.Group();w.add(o);w.rotation.y=rot;w.scale.setScalar(f);g.add(w);
 o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});g.userData.s=s.multiplyScalar(f);return g}
const fuelCan=()=>{const g=new T.Group(),a=bx(.35,.45,.2,M(0xc62828)),b=bx(.12,.1,.12,M(0x222222));a.position.y=.22;b.position.set(.08,.5,0);g.add(a,b);return g};
const medKit=()=>{const g=new T.Group(),a=bx(.45,.3,.3,M(0xf5f5f5)),r1=bx(.28,.06,.32,M(0xd32f2f)),r2=bx(.06,.24,.32,M(0xd32f2f));a.position.y=r1.position.y=r2.position.y=.15;g.add(a,r1,r2);return g};
const goldM=new T.MeshStandardMaterial({color:0xffc400,metalness:.7,roughness:.3,emissive:0x7a5500,emissiveIntensity:.6}),appleG=new T.SphereGeometry(.14,8,6),appleM=M(0xd32f2f);
function ingot(){const g=new T.Group(),a=bx(.5,.16,.26,goldM),b=bx(.38,.1,.18,goldM);b.position.y=.12;g.add(a,b);return g}
// edificios: 7 cabañas navideñas + 2 graneros. Las colisiones se calculan desde la geometría real del modelo
const G=[],IM={spade:['pick',1.1,'l'],radio:['walkie',.4,'h'],food:['bread',.32,'l'],med:['medkit',.4,'l'],fuel:['canister',.5,'h'],torch:['torch',.35,'h'],gun:['rev',.3,'l'],ammo:['crate',.25,'l']},ICO={spade:'⛏️',radio:'📻',food:'🍞',med:'🩹',fuel:'⛽',torch:'🔦',gun:'🔫',ammo:'🔸'};
function addG(k,x,z,y,e){const m=mk(...IM[k]);m.position.set(x,y,z);m.rotation.y=R()*6;sc.add(m);const o={k,x,z,y,m,e:e??100};G.push(o);return o}
function fp(m){m.updateMatrixWorld(true);const c=.4,half=Math.ceil(30/c),N=half*2,occ=new Uint8Array(N*N),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;
  for(let i=0;i<n;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(o.matrixWorld);
   const e=Math.max(v[0].distanceTo(v[1]),v[1].distanceTo(v[2]),v[0].distanceTo(v[2])),k=Math.max(1,Math.ceil(e/c*2));
   for(let a=0;a<=k;a++)for(let b=0;a+b<=k;b++){const u=a/k,w=b/k,y=v[0].y*(1-u-w)+v[1].y*u+v[2].y*w;if(y<.35||y>1.7)continue;
    const x=v[0].x*(1-u-w)+v[1].x*u+v[2].x*w,z=v[0].z*(1-u-w)+v[1].z*u+v[2].z*w,i2=Math.floor(x/c)+half,j2=Math.floor(z/c)+half;if(i2>=0&&j2>=0&&i2<N&&j2<N)occ[j2*N+i2]=1}}});
 return{c,half,N,occ,hx:m.userData.s.x/2,hz:m.userData.s.z/2}}
function addBoxes(F,h,q){const{c,half,N,occ}=F,a=q*PI/2,ca=Math.cos(a),sa=Math.sin(a),out=(r,j1)=>{const l=((r.i0+r.i1)/2-half)*c,z=((r.j0+j1)/2-half)*c,w=(r.i1-r.i0)*c/2,d=(j1-r.j0)*c/2;box(h.x+l*ca+z*sa,h.z-l*sa+z*ca,q%2?d:w,q%2?w:d)};let act={};
 for(let j=0;j<=N;j++){const nx={};if(j<N)for(let i=0;i<N;){if(!occ[j*N+i]){i++;continue}const i0=i;while(i<N&&occ[j*N+i])i++;const k=i0+'-'+i;nx[k]=act[k]||{i0,i1:i,j0:j}}
  for(const k in act)if(!nx[k])out(act[k],j);act=nx}}
function free(F,n,rd,sp){const{c,half,N,occ}=F,o=[];for(let j=rd;j<N-rd;j++)for(let i=rd;i<N-rd;i++){let ok=1;for(let a=-rd;a<=rd&&ok;a++)for(let b=-rd;b<=rd;b++)if(occ[(j+a)*N+i+b]){ok=0;break}
  if(ok){const x=(i+.5-half)*c,z=(j+.5-half)*c;if(Math.abs(x)<F.hx*.6&&Math.abs(z)<F.hz*.6)o.push([x,z])}}
 const r=[];while(o.length&&r.length<n){const p=o.splice(R()*o.length|0,1)[0];if(r.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>sp))r.push(p)}return r}
const Fm={},SZ={cabin:18,barn:24};const DS=m=>m.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(x=>{x.side=T.DoubleSide;x.needsUpdate=true})});['cabin','barn'].forEach(k=>{const m=mk(k,SZ[k],'l');DS(m);Fm[k]=fp(m)});
Hs.forEach(h=>{const k=h.b?'barn':'cabin',F=Fm[k],q=R()*4|0,a=q*PI/2,ca=Math.cos(a),sa=Math.sin(a),w2=(l,z)=>[h.x+l*ca+z*sa,h.z-l*sa+z*ca],m=mk(k,SZ[k],'l');
 DS(m);m.position.set(h.x,h.y,h.z);m.rotation.y=a;sc.add(m);addBoxes(F,h,q);h.cr=[];h.sp=[];h.tb=null;const ra=Math.max(F.hx,F.hz)*1.42+2.4;
 if(!h.b){const a0=R()*TAU;for(let j=0;j<4;j++){const x=h.x+Math.cos(a0+j*1.57)*ra,z=h.z+Math.sin(a0+j*1.57)*ra,y=hf(x,z),c=mk('crate',.9);c.position.set(x,y,z);c.rotation.y=R()*3;sc.add(c);box(x,z,.5,.5);h.cr.push({x,z,y:y+.9})}
  const t=free(F,1,3,0)[0];if(t){const[X,Z]=w2(t[0],t[1]),tb=bx(1.8,.9,1,M(0x6b4423));tb.position.set(X,h.y+.45,Z);tb.rotation.y=a;sc.add(tb);box(X,Z,q%2?.5:.9,q%2?.9:.5);h.tb={x:X,z:Z,y:h.y+.95}}}
 else{h.sp=free(F,6,2,2.2).map(([l,z])=>{const[X,Z]=w2(l,z);return{x:X,z:Z,y:h.y+.05}});while(h.sp.length<6){const an=R()*TAU,x=h.x+Math.cos(an)*ra,z=h.z+Math.sin(an)*ra;h.sp.push({x,z,y:hf(x,z)})}}});
// palmeres dels oasis + arbres, matolls i roques
const Tr=[],MP={t:[],r:[],s:[],m:[]},Rk=[];oas.forEach(o=>{for(let k=0;k<11;k++){const a=k*.57+R()*.4,d=o.r+3+R()*9,x=o.x+Math.cos(a)*d,z=o.z+Math.sin(a)*d,y=hf(x,z);if(y<WL+.6)continue;
 const hg=6.5+R()*3,gp=mk('palm'+(1+k%3),hg);gp.position.set(x,y,z);gp.rotation.y=R()*6;sc.add(gp);
 const ap=[0,1,2].map(j=>{const s=new T.Mesh(appleG,appleM);s.position.set(Math.cos(j*2.1)*.8,hg*.72,Math.sin(j*2.1)*.8);gp.add(s);return s});Tr.push({x,z,ap,s:hg,o});box(x,z,.3,.3)}});
function spot(m,md){for(let t=0;t<60;t++){const x=rnd(H-m),z=rnd(H-m),y=hf(x,z);if(y>WL+1.5&&Math.hypot(x,z)>md&&!Hs.some(h=>Math.hypot(h.x-x,h.z-z)<h.r+4))return[x,z,y]}return null}
for(let i=0;i<70;i++){const s=spot(110,18);if(!s)continue;const sz=4+R()*2.5,m=mk('tree'+(1+i%2),sz);m.position.set(s[0],s[2],s[1]);m.rotation.y=R()*6;sc.add(m);box(s[0],s[1],.35,.35);MP.t.push([s[0],s[1],sz])}
for(let i=0;i<40;i++){const s=spot(110,12);if(!s)continue;const sz=1.1+R()*.8,m=mk('shrub',sz);m.position.set(s[0],s[2],s[1]);m.rotation.y=R()*6;sc.add(m);MP.s.push([s[0],s[1],sz])}
for(let i=0;i<110;i++){const s=spot(110,10);if(!s)continue;const sz=1.2+R()*3.5,m=mk('rock',sz);m.position.set(s[0],s[2]-.1,s[1]);m.rotation.y=R()*6;sc.add(m);{const rr=(m.userData.s.x+m.userData.s.z)*.21;box(s[0],s[1],rr,rr);MP.r.push([s[0],s[1],sz]);Rk.push({m,x:s[0],z:s[1],y:s[2]-.1,rr,hp:3,t:0,c:Cs[Cs.length-1]})}}
// muntanyes: mur infranquejable al voltant del mapa
for(let sd=0;sd<4;sd++)for(let k=-7;k<=7;k++){const u=k*(H-40)/7+rnd(6),e=H-28+R()*10,[x,z]=[[u,-e],[u,e],[-e,u],[e,u]][sd],ms=120+R()*40,m=mk('mountain',ms,'l',R()*TAU);
 m.position.set(x,hf(x,z)-40,z);sc.add(m);box(x,z,38,38);MP.m.push([x,z,ms])}
// punt d'extracció: helicòpter, caixes i cofre
let HE;do{const a=R()*TAU;HE={x:cl(Math.cos(a)*600,-H+120,H-120),z:cl(Math.sin(a)*600,-H+120,H-120),d:0}}while(hf(HE.x,HE.z)<WL+2||oas.some(o=>Math.hypot(HE.x-o.x,HE.z-o.z)<o.r+30));
HE.y=Math.max(...[[0,0],[5,0],[-5,0],[0,5],[0,-5]].map(([a,b])=>hf(HE.x+a,HE.z+b)));
function mkB(sz){const src=MD.banana;if(!src)return mk('banana',sz);src.updateMatrixWorld(true);let me=null;src.traverse(o=>{if(o.isMesh&&!me)me=o});
 const geo=me.geometry.clone().applyMatrix4(me.matrixWorld);geo.computeBoundingBox();const bb=geo.boundingBox,H=bb.max.y-bb.min.y;geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
 const pp=geo.attributes.position,n=pp.count,idx=new Uint16Array(n*4),wt=new Float32Array(n*4),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 let sx=0,sy=0,c=0;for(let i=0;i<n;i++)if(Math.abs(pp.getZ(i))>1){sx+=pp.getX(i);sy+=pp.getY(i);c++}sx=c?sx/c:0;sy=c?sy/c:H*.6;const shw=.62*H/5.47,hp_=H*.27;
 for(let i=0;i<n;i++){const y=pp.getY(i),z=pp.getZ(i),aw=ss(.55*H/5.47,.95*H/5.47,Math.abs(z))*(Math.abs(y-sy)<1.2*H/5.47?1:0),lw=(1-ss(hp_-.35,hp_+.15,y))*(1-aw),sd=z<0?0:1,k=i*4;
  if(aw>.001){idx[k]=1+sd;wt[k]=aw;wt[k+1]=1-aw}else if(lw>.001){idx[k]=3+sd;wt[k]=lw;wt[k+1]=1-lw}else wt[k]=1}
 const nb=(x,y,z,p)=>{const b=new T.Bone();b.position.set(x,y,z);b.rotation.order='ZYX';if(p)p.add(b);return b},root=nb(0,0,0),aL=nb(sx,sy,-shw,root),aR=nb(sx,sy,shw,root),lL=nb(0,hp_,-.25,root),lR=nb(0,hp_,.25,root);
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));
 const sk=new T.SkinnedMesh(geo,me.material);sk.frustumCulled=false;sk.castShadow=true;sk.add(root);root.updateMatrixWorld(true);sk.bind(new T.Skeleton([root,aL,aR,lL,lR]));
 const g=new T.Group(),w=new T.Group();w.add(sk);w.rotation.y=PI/2;w.scale.setScalar(sz/H);g.add(w);g.userData={b:{root,aL,aR,lL,lR},ph:0,sp:0,t:0,H,px:null,pz:null};poseB(g,0,0,false);return g}
function poseB(g,dt,sp,air){const u=g.userData,b=u.b;if(!b)return;u.sp+=(sp-u.sp)*Math.min(1,dt*10);u.t+=dt;const k=cl(u.sp/4.5,0,1),r=cl((u.sp-4.5)/3,0,1),idl=1-k;u.ph+=dt*u.sp*2.1;
 const A=.5*k+.35*r,s=Math.sin(u.ph),br=Math.sin(u.t*1.8),sw2=Math.sin(u.t*1.1)*.03*idl;
 b.lL.rotation.z=air?.6:s*A;b.lR.rotation.z=air?-.3:-s*A;
 b.aL.rotation.set(-1.33+br*.02,0,-s*A*.8+sw2);b.aR.rotation.set(1.33-br*.02,0,s*A*.8-sw2);
 b.root.rotation.set(Math.sin(u.t*.9)*.02*idl,0,-(.05*k+.14*r));b.root.position.y=Math.abs(s)*u.H*(.012*k+.028*r)+br*u.H*.004*idl}
function mkC(k,sz){if(!MD[k])return mk(k,sz);const o=SU.clone(MD[k]),bb=new T.Box3().setFromObject(o,true),s=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3()),f=sz/s.y,g=new T.Group(),w=new T.Group();
 o.position.set(-c.x,-bb.min.y,-c.z);w.add(o);w.rotation.y=PI;w.scale.setScalar(f);g.add(w);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});
 const mx=new T.AnimationMixer(o),ac={};for(const a of AN[k]||[])ac[a.name.split('|').pop()]=mx.clipAction(a);g.userData={mx,ac,cur:null,s};return g}
function anim(g,n){const u=g.userData;if(!u.ac||u.cur===n||!u.ac[n])return;u.ac[n].reset().fadeIn(.2).play();if(u.cur)u.ac[u.cur].fadeOut(.2);u.cur=n}
const hy=(x,z)=>hf(x,z),CR=mk('car',4.8,'l'),SAM=mk('dora',1.3,'h',PI),PK={x:HE.x+5.8,z:HE.z-.6},PB=mk('pack',.55,'h');
CR.position.set(HE.x,HE.y,HE.z);sc.add(CR);box(HE.x,HE.z,CR.userData.s.x/2,CR.userData.s.z/2);
SAM.position.set(HE.x+4.6,hy(HE.x+4.6,HE.z-.6),HE.z-.6);SAM.rotation.y=Math.atan2(-(PK.x-SAM.position.x),-(PK.z-SAM.position.z));sc.add(SAM);box(SAM.position.x,SAM.position.z,.5,.5);
PB.position.set(PK.x,hy(PK.x,PK.z),PK.z);PB.rotation.y=-1.2;sc.add(PB);box(PK.x,PK.z,.45,.45);
const bm=new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.45}),bcn=new T.Mesh(new T.CylinderGeometry(.5,.5,90,8),bm);bcn.position.set(HE.x,HE.y+45,HE.z);sc.add(bcn);
// cotxe (Jeep)
const bk=mk('jeep',4.3,'l',PI);sc.add(bk);
const hl=new T.SpotLight(0xfff2cc,0,80,.5,.5,1);hl.position.set(0,1.1,-2.2);hl.target.position.set(0,.3,-14);bk.add(hl,hl.target);
// eines en mà + llanterna
// objetos en la mano: se ven en el personaje (tercera / segunda persona) y se mueven al usarlos
const hd=new T.Group();hd.position.set(.42,1.02,-.3);
const sh=mk('pick',1.1,'l',PI/2),rv=mk('walkie',.4,'h',PI),tq=mk('torch',.5,'h',PI),gn=mk('rev',.3,'l',PI),led=new T.Mesh(new T.SphereGeometry(.022,8,6),new T.MeshBasicMaterial({color:0xff2020}));led.position.set(0,.42,0);rv.add(led);tq.rotation.x=-1.1;hd.add(sh,rv,tq,gn);
const av=mkB(1.8);av.visible=false;av.add(hd);sc.add(av);
const fl=new T.SpotLight(0xfff2cc,0,60,.5,.4,1);sc.add(fl,fl.target);   // la linterna sale del personaje y apunta hacia donde mira
// partículas de arena
const NP=160,pp=new Float32Array(NP*3).fill(-999),pv=new Float32Array(NP*3),pl=new Float32Array(NP);let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));
const pts=new T.Points(pg,new T.PointsMaterial({color:0xe6c98a,size:.4,transparent:true,opacity:.8}));pts.frustumCulled=false;sc.add(pts);
function puff(x,y,z,n,s){for(let k=0;k<n;k++){const i=pi++%NP;pp.set([x,y,z],i*3);pv.set([(R()-.5)*s,R()*s,(R()-.5)*s],i*3);pl[i]=.6+R()*.5}}
// ---------- audio ----------
let AC,sg,mg,mst,eng,engG,ES=null,ESG=null;
function audio(){if(AC)return;AC=new AudioContext();mst=AC.createGain();mst.connect(AC.destination);sg=AC.createGain();mg=AC.createGain();sg.connect(mst);mg.connect(mst);
 eng=AC.createOscillator();eng.type='sawtooth';engG=AC.createGain();engG.gain.value=0;eng.connect(engG);engG.connect(sg);eng.start();
 [55,82.4,110.5].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.frequency.value=f;g.gain.value=.12;l.frequency.value=.05+i*.03;lg.gain.value=.08;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(mg);o.start();l.start()});vol();loadEngine()}
const vol=()=>{if(AC){sg.gain.value=S.f;mg.gain.value=S.m*.5;mst.gain.value=S.vo*S.vo}};   // volumen general (curva cuadrática: suena más natural)
// Motor del coche: bucle de assets/audio/motor-loop.mp3. Se recorta un trozo periódico (el motor se repite cada ~77 ms) y se funde
// el final con el principio para que el bucle no tenga corte. Si el archivo no carga, suena el motor sintético de siempre.
async function loadEngine(){try{const r=await fetch('assets/audio/motor-loop.mp3');if(!r.ok)throw 0;const b=await AC.decodeAudioData(await r.arrayBuffer()),sr=b.sampleRate,n=b.length,x0=b.getChannelData(0);
 let a0=0;while(a0<n&&Math.abs(x0[a0])<.01)a0++;const a=a0+Math.round(sr*.06),L=Math.round(sr*2.012),F=Math.round(sr*.04);if(a+L+F>n)throw 0;
 const out=AC.createBuffer(b.numberOfChannels,L,sr);for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c),y=out.getChannelData(c);for(let i=0;i<L;i++)y[i]=x[a+i];for(let i=0;i<F;i++){const w=i/F;y[i]=x[a+i]*w+x[a+L+i]*(1-w)}}
 ES=AC.createBufferSource();ES.buffer=out;ES.loop=true;ESG=AC.createGain();ESG.gain.value=0;ES.connect(ESG);ESG.connect(sg);ES.start()}catch(e){ES=null}}
function engineSnd(){if(!AC)return;const t=AC.currentTime,on=!paused()&&P.on;
 if(ES){const run=on&&B.fuel>0,sp=Math.min(1,(B.sp||0)/24),th=(K.KeyW||K.KeyS||Math.abs(JY.y)>.15)?1:0;ESG.gain.setTargetAtTime(run?1.15+sp*.9+th*.25:0,t,.08);ES.playbackRate.setTargetAtTime(.85+sp*.85+th*.1,t,.12)}
 else{engG.gain.setTargetAtTime(on?.07:0,t,.1);eng.frequency.setTargetAtTime(40+(B.sp||0)*5,t,.1)}}
function tone(f,d,ty='sine',v=.3,f2){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(sg);o.start();o.stop(t+d)}
// ---------- estat ----------
let P,B,Tz,Fc=[],fr=0,cro=0,cdist=3.4,gt=0,CY=0,ic=0,cd1=0,dl=0,rc=0,escT=0,fc=0,ft=0,An=[],Fx=[],W=null,act=false,tod,over,started,menu,mapO,sw=0,bt=0,blink=0,dmgA=0,tt=0,tm=0;const K={},tmpV=new T.Vector3();
const paused=()=>!started||over||menu||mapO;
function toast(s,ms=2500){const e=$('toast');e.textContent=s;clearTimeout(tt);tt=setTimeout(()=>e.textContent='',ms)}
const AD={serp:['cobra',2.4,'l',PI,1,2.6,7,1,10,1.8],cang:['kangaroo',1.9,'h',0,2,6,9,2,14,2.2],elef:['elephant',3.2,'h',PI,1.5,5.2,22,5,16,3.2]};
function reset(){const y0=hf(0,0);P={x:0,z:0,y:y0,gy:y0,jy:0,vy:0,yaw:0,pitch:0,hp:100,food:100,on:false,sel:0,am:0,inv:[{k:'spade'},{k:'radio'},{k:'food'},null,null,null,null,null,null,null],n:0};
 B={x:4,z:3,y:hf(4,3),h:.6,vx:0,vz:0,fuel:100};Tz=[];dl=0;gt=0;fr=0;cro=0;cdist=3.4;
 const rs=Rk.filter(r=>Math.hypot(r.x,r.z)>60);Rk.forEach(r=>{r.m.visible=true;r.m.scale.setScalar(1);r.hp=3;r.t=0;if(!Cs.includes(r.c))Cs.push(r.c)});
 while(Tz.length<NT&&rs.length){const r=rs.splice(R()*rs.length|0,1)[0];if(Tz.some(t=>Math.hypot(t.x-r.x,t.z-r.z)<70))continue;r.t=1;Tz.push({x:r.x,z:r.z,d:0,real:1,r})}
 G.forEach(o=>sc.remove(o.m));G.length=0;
 Hs.forEach(h=>{if(h.b){const it=['food','food','gun','ammo','fuel',...Array(1+(R()*2|0)).fill('med')],sp=[...h.sp].sort(()=>R()-.5);it.forEach((k,j)=>{const p=sp[j%sp.length];addG(k,p.x+rnd(.3),p.z+rnd(.3),p.y)})}
  else{const gr=[['food'],['fuel']];if(R()<.7)gr.push(['med']);if(R()<.3)gr.push(['gun','ammo']);gr.sort(()=>R()-.5).forEach((g2,j)=>g2.forEach((k,u)=>addG(k,h.cr[j].x+(g2.length>1?(u?.3:-.3):0),h.cr[j].z,h.cr[j].y)));
   if(h.tb)addG('torch',h.tb.x,h.tb.z,h.tb.y);else addG('torch',h.cr[2].x,h.cr[2].z+.4,h.cr[2].y)}});
 for(let i=0;i<8;i++){const s=spot(110,40);if(s)addG('fuel',s[0],s[1],s[2])}
 Fx.forEach(f=>sc.remove(f.g));Fx=[];
 
 Tr.forEach(t=>t.ap.forEach(a=>a.visible=true));
 An.forEach(a=>{sc.remove(a.m);sc.remove(a.bar)});An=[];
 for(let i=0;i<24;i++){const ty=['serp','serp','cang','elef'][i%4],d=AD[ty];let x,z;
  do{x=rnd(H-120);z=rnd(H-120)}while(hf(x,z)<WL+1||Math.hypot(x,z)<45||Hs.some(h=>Math.hypot(h.x-x,h.z-z)<10));
  const m=mk(d[0],d[1],d[2],d[3]);sc.add(m);An.push({m,x,z,y:0,hx:x,hz:z,px:x,pz:z,t:0,cd:0,ps:d[4],cs:d[5],dmg:d[6],hp:d[7],det:d[8],reach:d[9],hop:ty=='cang',dead:0,rest:0,chT:0,bar:mkBar(),mh:d[7],bt:0,sz:d[1]})}
 act=false;bm.color.setHex(0xff3030);W=null;tod=.2;over=false;bt=0;K.KeyW=K.KeyA=K.KeyS=K.KeyD=0;
 Fc.forEach(o=>sc.remove(o));Fc=[]}
// ---------- física ----------
function collide(o,r){let hit=0;for(const c of Cs){const dx=o.x-c.x,dz=o.z-c.z,px=c.hx+r-Math.abs(dx),pz=c.hz+r-Math.abs(dz);
 if(px>0&&pz>0){if(px<pz)o.x+=(dx<0?-1:1)*px;else o.z+=(dz<0?-1:1)*pz;hit=1}}return hit}
function tryMove(o,dx,dz,r){const st=Math.hypot(dx,dz);if(!st)return 0;const h0=hf(o.x,o.z);let bl=0;
 for(const[ax,az]of[[dx,dz],[dx,0],[0,dz]]){if(hf(o.x+ax,o.z+az)-h0<st){o.x+=ax;o.z+=az;break}else bl=1}
 o.x=cl(o.x,-H+8,H-8);o.z=cl(o.z,-H+8,H-8);return collide(o,r)||bl}
const dep=(x,z)=>WL-hf(x,z);
const camHit=(x,z)=>{for(const c of Cs)if((c.hx>=1.5||c.hz>=1.5)&&Math.abs(x-c.x)<c.hx+.35&&Math.abs(z-c.z)<c.hz+.35)return 1;return 0};
function hurt(n){P.hp-=n;dmgA=.7;tone(150,.2,'sawtooth',.3,60)}
function stepFoot(dt){const f=cl((K.KeyW?1:0)-(K.KeyS?1:0)-JY.y,-1,1),s=cl((K.KeyD?1:0)-(K.KeyA?1:0)+JY.x,-1,1),d=dep(P.x,P.z),run=(K.ShiftLeft||RUNT)&&f>0;
 let sp=run?7.5:4.5;if(P.food<=20)sp*=.6;if(d>.8)sp*=.35;else if(d>0)sp*=.7;
 let vx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s,vz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s;const l=Math.hypot(vx,vz);
 if(l){vx/=l;vz/=l;tryMove(P,vx*sp*dt,vz*sp*dt,.5)}
 P.food-=(.12+(run&&l?.18:0))*dt;const ty=Math.max(gh(P.x,P.z),WL-1.1);P.gy+=(ty-P.gy)*Math.min(1,dt*18);P.vy-=19*dt;P.jy+=P.vy*dt;if(P.jy<=0){P.jy=0;P.vy=0}P.y=P.gy+P.jy}
function stepBike(dt){const th=cl((K.KeyW?1:0)-(K.KeyS?1:0)-JY.y,-1,1),st=cl((K.KeyA?1:0)-(K.KeyD?1:0)-JY.x,-1,1);
 let fx=-Math.sin(B.h),fz=-Math.cos(B.h),rx=Math.cos(B.h),rz=-Math.sin(B.h);
 let fv=B.vx*fx+B.vz*fz;B.h+=st*1.9*dt*cl(fv/7,-1,1);
 fx=-Math.sin(B.h);fz=-Math.cos(B.h);rx=Math.cos(B.h);rz=-Math.sin(B.h);
 fv=B.vx*fx+B.vz*fz;let lv=B.vx*rx+B.vz*rz;
 if(th&&B.fuel>0){fv+=th*(th>0?16:9)*dt;B.fuel=Math.max(0,B.fuel-(.35+Math.abs(fv)*.02)*dt*.8)}
 if(K.Space){fv*=Math.pow(.15,dt);lv*=Math.exp(-1*dt)}else lv*=Math.exp(-5*dt);
 fv*=Math.exp(-.25*dt);const d=dep(B.x,B.z);if(d>.8){fv*=Math.exp(-4*dt);lv*=Math.exp(-4*dt)}else if(d>0)fv*=Math.exp(-1.2*dt);
 fv=cl(fv,-6,24);B.vx=fx*fv+rx*lv;B.vz=fz*fv+rz*lv;
 if(tryMove(B,B.vx*dt,B.vz*dt,1.7)){B.vx*=.5;B.vz*=.5}
 B.y+=(Math.max(gh(B.x,B.z),WL-.6)-B.y)*Math.min(1,dt*15);B.sp=Math.abs(fv);B.st=st;B.fv=fv;
 P.x=B.x;P.z=B.z;P.y=B.y;P.yaw=B.h;P.food-=.08*dt;
 if(B.sp>5&&R()<.7)puff(B.x-fx*2.2,B.y+.3,B.z-fz*2.2,2,2)}
function mount(){P.on=true;toast(_('car'))}
function dismount(){P.on=false;P.gy=B.y;P.jy=P.vy=0;P.x=B.x+Math.cos(B.h)*2.6;P.z=B.z-Math.sin(B.h)*2.6;B.vx=B.vz=0}
const bgM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.75,depthTest:false}),fgM=new T.MeshBasicMaterial({color:0xe53935,depthTest:false}),bpg=new T.PlaneGeometry(1,.14);
function mkBar(){const g=new T.Group(),b=new T.Mesh(bpg,bgM),f=new T.Mesh(bpg,fgM);b.scale.set(1.06,1.35,1);b.renderOrder=10;f.renderOrder=11;f.position.z=.002;g.add(b,f);g.scale.setScalar(1.6);g.visible=false;g.userData.f=f;sc.add(g);return g}
const Bl=[],bgm=new T.BoxGeometry(.04,.04,.4),bmm=new T.MeshBasicMaterial({color:0xffe030});
function tracer(){const dx=-Math.sin(P.yaw)*Math.cos(P.pitch),dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*Math.cos(P.pitch),m=new T.Mesh(bgm,bmm);m.position.set(P.x+dx*1.2+Math.cos(P.yaw)*.25,P.y+1.5+dy*1.2,P.z+dz*1.2-Math.sin(P.yaw)*.25);m.rotation.set(P.pitch,P.yaw,0,'YXZ');sc.add(m);Bl.push({m,dx,dy,dz,t:0})}
function hit(a,dm){a.hp-=dm;a.bt=6;puff(a.x,a.y+.6,a.z,10,3);if(a.hp<=0){a.dead=1;a.m.visible=false;a.bar.visible=false}else{a.cd=1.2;a.rest=2.5}}
function put(k,e){const i=P.inv.findIndex(v=>!v);if(i<0){toast(_('full'));return 0}P.inv[i]={k,e:e??100,on:0};return 1}
function give(o){if(o.k=='ammo'){P.am+=6;toast(_('am6'))}else if(!put(o.k,o.e))return;else toast('+ '+_('i_'+o.k));sc.remove(o.m);G.splice(G.indexOf(o),1);tone(700,.15,'triangle',.25,1100)}
function drop(){const it=cur();if(!it||paused())return;if(it.k=='spade'||it.k=='radio'){toast(_('nodrop'),1200);return}const x=P.on?B.x+Math.cos(B.h)*3.2:P.x-Math.sin(P.yaw)*1.3,z=P.on?B.z-Math.sin(B.h)*3.2:P.z-Math.cos(P.yaw)*1.3;addG(it.k,x,z,Math.max(hf(x,z),WL),it.e);P.inv[P.sel]=null;toast(_('dropd',_('i_'+it.k)),1200);tone(300,.1,'triangle',.2,200)}
function got(){if(++P.n==NT){act=true;bm.color.setHex(0x30ff60);setTimeout(()=>toast(_('ext'),4500),2600)}}
function near(){if(P.on)return[_('dis'),dismount];
 for(const c of Tz)if(c.ch&&!c.o&&Math.hypot(c.x-P.x,c.z-P.z)<3.4)return[_('open'),()=>{c.o=1;const g=mk('coin',.7,'h');g.position.set(c.x,hf(c.x,c.z)+1.2,c.z);sc.add(g);Fx.push({g,t:0});tone(880,.5,'triangle',.3,1760);toast(_('gold',P.n+1));got()},c.x,hf(c.x,c.z)+1.2,c.z];
 if(Math.hypot(PK.x-P.x,PK.z-P.z)<4.2)return[P.n>=NT?_('dlv'):_('sam',P.n),()=>{if(P.n<NT){toast(_('sam',P.n),2500);return}if(dl)return;dl=1;for(let i=0;i<NT;i++){const g=mk('coin',.5,'h');g.position.set(PK.x+(i-(NT-1)/2)*.3,hy(PK.x,PK.z)+1.2,PK.z);sc.add(g);Fx.push({g,t:0})}tone(880,.6,'triangle',.3,1760);setTimeout(()=>end(true),1500)},PK.x,hy(PK.x,PK.z)+1,PK.z];
 for(const o of G)if(Math.hypot(o.x-P.x,o.z-P.z)<2.6)return[_('get')+' '+_('i_'+o.k),()=>give(o),o.x,o.y+.5,o.z];
 for(const t of Tr)if(t.ap.some(a=>a.visible)&&Math.hypot(t.x-P.x,t.z-P.z)<3.4)return[_('apple'),()=>{if(put('food')){t.ap.find(a=>a.visible).visible=false;tone(500,.1,'triangle',.25,800)}},t.x,hf(t.x,t.z)+3,t.z];
 if(Math.hypot(B.x-P.x,B.z-P.z)<4.5)return[_('mnt'),mount,B.x,B.y+1.4,B.z];return null}
function click(){if(paused())return;const it=cur();if(!it)return;const k=it.k,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
 if(k=='spade'){if(P.on||cd1>0)return;cd1=1;sw=.45;tone(200,.12,'sawtooth',.15,60);let h=0;
  for(const a of An){if(a.dead)continue;const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d<a.reach+1.2&&(dx*fx+dz*fz)/d>.3){h=1;hit(a,1)}}
  if(!h){let br=null,bd=99;for(const r of Rk){if(!r.m.visible)continue;const dx=r.x-P.x,dz=r.z-P.z,d=Math.hypot(dx,dz);if(d<r.rr+2.3&&(dx*fx+dz*fz)/d>.3&&d<bd){bd=d;br=r}}
   if(br){puff(br.x,br.y+1,br.z,14,3);tone(140,.15,'square',.2,80);br.m.scale.setScalar(.95);setTimeout(()=>br.m.scale.setScalar(1),90);
    if(--br.hp<=0){br.m.visible=false;const ci=Cs.indexOf(br.c);if(ci>=0)Cs.splice(ci,1);puff(br.x,br.y+1,br.z,24,4);
     if(br.t){const t=Tz.find(z=>z.r===br),c=mk('chestgold',1.3,'l');c.position.set(br.x,br.y,br.z);c.rotation.y=R()*6;sc.add(c);Fc.push(c);t.ch=c;t.d=1;tone(660,.4,'triangle',.3,990);toast(_('dug'),3000)}}}}}
 else if(k=='food'){if(P.food<=85){P.inv[P.sel]=null;P.food=Math.min(100,P.food+30);tone(300,.2,'triangle',.25,450)}else toast(_('nn'),1200)}
 else if(k=='med'){if(P.hp<=90){P.inv[P.sel]=null;P.hp=Math.min(100,P.hp+40);tone(600,.3,'sine',.25,900)}else toast(_('nn'),1200)}
 else if(k=='fuel'){if(P.on||Math.hypot(B.x-P.x,B.z-P.z)<6){P.inv[P.sel]=null;B.fuel=Math.min(100,B.fuel+35);toast(_('fu35'));tone(500,.2,'triangle',.25,800)}else toast(_('nc'),1500)}
 else if(k=='torch'){if(it.e>0){it.on=it.on?0:1;tone(it.on?900:500,.08,'square',.12)}else toast(_('nob'),1200)}
 else if(k=='gun'){if(P.on||cd1>0)return;if(P.am<1){toast(_('nb'),1200);tone(120,.05,'square',.1);return}cd1=1;P.am--;sw=.5;rc=1;tracer();tone(90,.25,'sawtooth',.3,30);
  const gx=-Math.sin(P.yaw)*Math.cos(P.pitch),gz=-Math.cos(P.yaw)*Math.cos(P.pitch);let bs=null,bd=60;
  for(const a of An){if(a.dead)continue;const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*gx+dz*gz)/d>.985){bd=d;bs=a}}
  if(bs)hit(bs,2)}}
// ---------- fauna ----------
function animals(dt){for(const a of An){if(a.dead)continue;const tx=P.x-a.x,tz=P.z-a.z,d=Math.hypot(tx,tz)||.01;let dx,dz,sp,ch=0;a.rest-=dt;
 if(a.chT>=6){a.rest=5;a.chT=0}
 if(a.rest>0){dx=-tx/d;dz=-tz/d;sp=a.ps*1.6}
 else if(d<a.det){ch=1;a.chT+=dt;dx=tx/d;dz=tz/d;sp=d<a.reach*.9?0:a.cs}
 else{a.chT=Math.max(0,a.chT-dt);a.t-=dt;if(a.t<=0){a.t=3+R()*4;a.px=a.hx+rnd(14);a.pz=a.hz+rnd(14)}const ux=a.px-a.x,uz=a.pz-a.z,u=Math.hypot(ux,uz)||1;dx=ux/u;dz=uz/u;sp=u>1?a.ps:0}
 const nx=a.x+dx*sp*dt,nz=a.z+dz*sp*dt;if(dep(nx,nz)<-.3&&hf(nx,nz)-hf(a.x,a.z)<sp*dt*.9){a.x=nx;a.z=nz}else a.t=0;
 collide(a,.8);a.y=hf(a.x,a.z);a.m.position.set(a.x,a.y+(a.hop&&sp?Math.abs(Math.sin(tm*8+a.x))*.7:0),a.z);if(sp)a.m.rotation.y=Math.atan2(-dx,-dz);
 if(a.bt>0){a.bt-=dt;const r=Math.max(.001,a.hp/a.mh),b=a.bar;b.visible=true;b.position.set(a.x,a.y+a.sz+.7,a.z);b.quaternion.copy(cam.quaternion);b.userData.f.scale.x=r;b.userData.f.position.x=-(1-r)/2}else a.bar.visible=false;
 a.cd-=dt;if(ch&&d<a.reach+(P.on?1.2:0)&&a.cd<=0){hurt(a.dmg*(P.on?.6:1));a.cd=1.6;a.rest=2.2+R()*1.6}}}
// ---------- dia / nit ----------
function light(dt){tod=(tod+dt*(Math.sin(tod*TAU)>=0?.5/90:.5/45))%1;const sa=tod*TAU,sn=Math.sin(sa),d=sm(sn,-.15,.25);
 skyC.lerpColors(cNight,cDay,d);skyC.lerp(cDusk,(1-Math.min(1,Math.abs(sn)/.2))*.45);sc.background=skyC;fog.color.copy(skyC);
 sun.position.set(P.x+Math.cos(sa)*120,Math.max(sn,.12)*120+10,P.z+40);sun.target.position.set(P.x,P.y,P.z);sun.intensity=2.4*d;hemi.intensity=.12+.9*d;moon.intensity=.35*(1-d);
 rd.toneMappingExposure=S.b;const night=d<.3;fl.intensity=(!P.on&&cur()&&cur().k=='torch'&&cur().on&&cur().e>0)?7:0;hl.intensity=night?12:0}
// ---------- HUD / mapas ----------
const mm=$('mm'),mmc=mm.getContext('2d'),mc=$('mc'),mcc=mc.getContext('2d'),RG=70,cur=()=>P.inv[P.sel];
const nt=()=>{let b=null,d=1e9;for(const z of Tz)if(!z.d&&z.real){const q=Math.hypot(z.x-P.x,z.z-P.z);if(q<d){d=q;b=z}}return b?{z:b,d}:null};
// El mapa grande (M) y el minimapa comparten el mismo dibujo ilustrado (ver mapart.js).
// Las posiciones de casas, graneros, caminos, árboles, rocas, lagos y montañas son las de la generación aleatoria del juego.
const ART=createMapArt({H,hf,WL,oas,houses:Hs,roads:Rd,trees:MP.t,palms:Tr,rocks:MP.r,shrubs:MP.s,mounts:MP.m});
const MMS=170,MMD=cl(Math.ceil(devicePixelRatio||1),2,3),R2=MMS/2;   // el minimapa se dibuja a 2-3x para que salga nítido
mm.width=mm.height=MMS*MMD;mm.style.width=mm.style.height=(MMS+8)+'px';
const reveal=()=>{};
function minimap(){const scs=1.2,c=mmc,co=Math.cos(CY),si=Math.sin(CY);
 c.setTransform(MMD,0,0,MMD,0,0);c.clearRect(0,0,MMS,MMS);c.save();c.beginPath();c.arc(R2,R2,R2,0,TAU);c.clip();
 ART.paint(c,{x:P.x,z:P.z,rot:CY,k:scs,cx:R2,cy:R2,rad:R2/scs+3,dev:MMD});
 const tf=(x,z)=>{const dx=(x-P.x)*scs,dz=(z-P.z)*scs;return[R2+dx*co-dz*si,R2+dx*si+dz*co]},
 edge=(x,z,r)=>{let[a,b]=tf(x,z);const d=Math.hypot(a-R2,b-R2);if(d>R2-r){a=R2+(a-R2)*(R2-r)/d;b=R2+(b-R2)*(R2-r)/d;return[a,b,1]}return[a,b,0]};
 if(cur()&&cur().k=='radio'){const rr=RG*scs;c.fillStyle='#39ff7a22';c.strokeStyle='#39ff7acc';c.lineWidth=2;c.beginPath();c.arc(R2,R2,rr,0,TAU);c.fill();c.stroke();const n=nt();
  if(n&&n.d<RG){const[a,b]=tf(n.z.x,n.z.z),an=Math.atan2(b-R2,a-R2);c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=1.5;c.save();c.translate(R2+Math.cos(an)*(R2-16),R2+Math.sin(an)*(R2-16));c.rotate(an);c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.closePath();c.fill();c.stroke();c.restore()}}
 {const[a,b,out]=edge(HE.x,HE.z,9);ART.markGoal(c,a,b,out?7.5:10)}
 if(!P.on){const[a,b,out]=edge(B.x,B.z,7);if(!out)ART.markCar(c,a,b,7.5)}
 {const g=c.createRadialGradient(R2,R2,4,R2,R2,66);g.addColorStop(0,'rgba(255,255,255,.36)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(R2,R2);c.arc(R2,R2,66,-PI/2-.6,-PI/2+.6);c.closePath();c.fill()}
 ART.markPlayer(c,R2,R2,8.5,P.yaw-CY);
 {const g=c.createRadialGradient(R2,R2,R2*.72,R2,R2,R2);g.addColorStop(0,'rgba(70,35,5,0)');g.addColorStop(1,'rgba(70,35,5,.34)');c.fillStyle=g;c.fillRect(0,0,MMS,MMS)}
 {const a=R2+si*(R2-11),b=R2-co*(R2-11);c.font='900 12px system-ui,Arial,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=3.6;c.strokeStyle='#1a1008';c.strokeText('N',a,b+4);c.fillStyle='#fff';c.fillText('N',a,b+4)}
 c.restore()}
function fullmap(){const N=Math.round(cl(Math.min(.88*innerHeight,.92*innerWidth)*cl(devicePixelRatio||1,1,2),900,2200)),c=mcc;
 if(mc.width!=N)mc.width=mc.height=N;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,N,N);const f=N/(2*H),fx=x=>(x+H)*f,r=N*.0185;
 ART.paint(c,{x:0,z:0,rot:0,k:f,cx:N/2,cy:N/2,rad:Infinity,dev:1});
 ART.markGoal(c,fx(HE.x),fx(HE.z),r);if(!P.on)ART.markCar(c,fx(B.x),fx(B.z),r);ART.markPlayer(c,fx(P.x),fx(P.z),r,P.yaw);
 ART.frame(c,N)}
const fmtT=v=>{v=Math.floor(v);const h=v/3600|0,m=v%3600/60|0,q=v%60,p=n=>String(n).padStart(2,'0');return(h?h+':':'')+p(m)+':'+p(q)};
const SL=[...Array(10)].map(()=>{const d=document.createElement('div');d.className='s';$('inv').appendChild(d);return d});
function hud(){$('hp').style.width=cl(P.hp,0,100)+'%';$('fd').style.width=cl(P.food,0,100)+'%';$('fu').style.width=B.fuel+'%';$('fub').style.display=P.on?'flex':'none';
 const ft=P.inv.find(v=>v&&v.k=='torch');$('flb').style.display=ft?'flex':'none';if(ft)$('fle').style.width=ft.e+'%';$('tre').textContent=P.n+'/'+NT;{const q=fmtT(gt);if(q!=hud.t){hud.t=q;$('tmr').textContent='⏱️ '+q}};
 const ik=P.inv.map(v=>v?v.k:'-').join()+P.sel+P.am;if(ik!=hud.k){hud.k=ik;SL.forEach((d,i)=>{const v=P.inv[i];d.className='s'+(i==P.sel?' a':'');d.innerHTML='<b>'+(i+1)%10+'</b>'+(v?'<u>'+ICO[v.k]+'</u><small>'+_('i_'+v.k)+(v.k=='gun'?' '+P.am:'')+'</small>':'')})}
 const n=P.hp>0&&!over?near():null,pk=$('pk'),sn=Math.sin(tod*TAU);
 if(n&&n[2]!=null&&!menu&&!mapO){const v=new T.Vector3(n[2],n[3],n[4]).project(cam);if(v.z<1&&v.z>-1){pk.style.display='flex';pk.style.left=((v.x*.5+.5)*innerWidth+18)+'px';pk.style.top=((1-(v.y*.5+.5))*innerHeight)+'px';if(pk.dataset.l!=n[0]){pk.dataset.l=n[0];pk.lastChild.textContent=n[0]}}else pk.style.display='none'}else pk.style.display='none';
 $('hint').innerHTML=n&&n[2]==null?'['+KE()+'] '+n[0]:'';
 let su='s0';if(P.hp<=30)su='sp';else if(P.food<=30)su='sh';else if(P.on&&B.fuel<=15)su='sf';else if(sn<.05&&!P.inv.some(v=>v&&v.k=='torch'))su='sn';else if(P.n>=NT)su='s2';else if(P.n>0)su='s1';
 const sk=su+P.n;if(sk!=hud.s){hud.s=sk;$('sub').textContent=_(su,P.n)}
 const hh=(6+tod*24)%24,h1=Math.floor(hh);$('clock').textContent=(sn>0?'☀️ ':'🌙 ')+String(h1).padStart(2,'0')+':'+String(Math.floor((hh-h1)*60)).padStart(2,'0');
 $('dmg').style.opacity=dmgA;let r='';if(cur()&&cur().k=='radio'){const q=nt();if(!q)r='📻 '+_('nos');else{const s=Math.round(cl(1-q.d/RG,0,1)*8);r='📻 '+'▮'.repeat(s)+'▯'.repeat(8-s)+(q.d<RG?' ~'+Math.round(q.d/5)*5+' m':'')}}$('radar').textContent=r}
// ---------- bucle ----------
function update(dt){if(P.on)stepBike(dt);else stepFoot(dt);
 if(P.food<=20)P.hp-=1.2*dt;else if(P.food>50)P.hp=Math.min(100,P.hp+dt);P.food=Math.max(0,P.food);
 animals(dt);light(dt);reveal(P.x,P.z);sw=Math.max(0,sw-dt);ic-=dt;cd1-=dt;dmgA=Math.max(0,dmgA-dt);blink-=dt;
 if(cur()&&cur().k=='radio'){const n=nt();if(n&&n.d<RG&&(bt-=dt)<=0){bt=cl(n.d/40,.1,2);tone(600+cl(1-n.d/RG,0,1)*900,.07,'square',.12);blink=.18}}
 for(const v of P.inv)if(v&&v.k=='torch'){if(v!==cur()||P.on)v.on=0;if(v.on){v.e-=.5*dt;if(v.e<=0){v.e=0;v.on=0;toast(_('nob'),1500)}}else v.e=Math.min(100,v.e+1.1*dt)}
 led.visible=blink>0;
 for(let i=0;i<NP;i++)if(pl[i]>0){pl[i]-=dt;pv[i*3+1]-=5*dt;for(let j=0;j<3;j++)pp[i*3+j]+=pv[i*3+j]*dt;if(pl[i]<=0)pp[i*3+1]=-999}pg.attributes.position.needsUpdate=true;
 for(let i=Fx.length-1;i>=0;i--){const f=Fx[i];f.t+=dt;f.g.position.y+=dt*1.4;f.g.rotation.y+=dt*5;if(f.t>1.6){sc.remove(f.g);Fx.splice(i,1)}}
 if(act)bm.opacity=.35+Math.sin(tm*3)*.15;
 if(P.hp<=0)end(false);
}
function end(win){over=true;document.exitPointerLock();$('end').style.display='flex';$('et').textContent=_(win?'win':'lose');$('ep').innerHTML=(win?_('winp'):_('losep',P.n))+'<br>'+_('etm',fmtT(gt))}
function frame(t){fc++;const pn=performance.now();if(pn-ft>500){$('fps').textContent=Math.round(fc*1000/(pn-ft))+' FPS';fc=0;ft=pn}requestAnimationFrame(frame);const raw=(t-(frame.l||t))/1e3,dt=Math.min(.05,raw);frame.l=t;tm=t/1e3;if(!paused()){update(dt);gt+=Math.min(raw,1)}engineSnd();
 wt.position.y=WL+Math.sin(tm*.8)*.04;bk.position.set(B.x,B.y,B.z);
 const gp=Math.atan2(hf(B.x-Math.sin(B.h)*1.8,B.z-Math.cos(B.h)*1.8)-hf(B.x+Math.sin(B.h)*1.8,B.z+Math.cos(B.h)*1.8),3.6);
 bk.rotation.set(gp,B.h,-(B.st||0)*cl((B.fv||0)*.012,-.25,.25),'YXZ');
 // Cámara: tercera persona (detrás del personaje) por defecto. R la pasa a segunda persona: la cámara se pone delante y mira hacia atrás.
 {const tgt=fr?1:0;cro+=(tgt-cro)*Math.min(1,dt*7);if(Math.abs(cro-tgt)<.003)cro=tgt;CY=P.yaw+PI*cro}
 if(P.on){const fx=-Math.sin(B.h),fz=-Math.cos(B.h),d=[9,15][S.cd],ph=B.h+PI*cro;tmpV.set(B.x+Math.sin(ph)*d,B.y+d*.38,B.z+Math.cos(ph)*d);
  if(cro>0&&cro<1)cam.position.copy(tmpV);else cam.position.lerp(tmpV,Math.min(1,dt*(fr?10:6)));
  cam.position.y=Math.max(cam.position.y,hf(cam.position.x,cam.position.z)+1);cam.lookAt(B.x+fx*4*(1-cro),B.y+1.4,B.z+fz*4*(1-cro))}
 else{const D=3.4,e=-P.pitch*Math.cos(PI*cro),az=P.yaw+PI*cro,ce=Math.cos(e),ox=Math.sin(az)*ce,oy=Math.sin(e),oz=Math.cos(az)*ce,tx=P.x,ty=P.y+1.9,tz=P.z;
  let dist=D;for(let k=1;k<=10;k++){const t=D*k/10,x=tx+ox*t,z=tz+oz*t;if(camHit(x,z)){dist=Math.max(.8,D*(k-1)/10);break}}   // si hay una pared o montaña detrás, la cámara se acerca
  cdist=dist<cdist?dist:cdist+(dist-cdist)*Math.min(1,dt*3);
  const cx=tx+ox*cdist,cz=tz+oz*cdist;cam.position.set(cx,Math.max(ty+oy*cdist,hf(cx,cz)+.5),cz);cam.lookAt(tx,ty,tz)}
 const ci=cur(),ck=ci?ci.k:'';sh.visible=ck=='spade';rv.visible=ck=='radio';tq.visible=ck=='torch';gn.visible=ck=='gun';av.visible=!P.on;av.position.set(P.x,P.y,P.z);av.rotation.y=P.yaw;hd.rotation.x=P.pitch;{const ey=P.y+1.4,gx=-Math.sin(P.yaw)*Math.cos(P.pitch),gz=-Math.cos(P.yaw)*Math.cos(P.pitch);fl.position.set(P.x+gx*.4,ey,P.z+gz*.4);fl.target.position.set(P.x+gx*5,ey+Math.sin(P.pitch)*5,P.z+gz*5)}{const u=av.userData;if(av.visible){poseB(av,dt,u.px==null?0:Math.min(9,Math.hypot(P.x-u.px,P.z-u.pz)/Math.max(dt,.001)),P.jy>.05);u.px=P.x;u.pz=P.z}else u.px=null}
 gn.position.z=rc*.14;gn.rotation.x=-rc*.55;rc=Math.max(0,rc-dt*7);for(let i=Bl.length-1;i>=0;i--){const b=Bl[i];b.t+=dt;b.m.position.x+=b.dx*240*dt;b.m.position.y+=b.dy*240*dt;b.m.position.z+=b.dz*240*dt;if(b.t>.4){sc.remove(b.m);Bl.splice(i,1)}}sh.rotation.x=.3-Math.sin(cl(sw/.45,0,1)*PI)*1.1;
 tcUpd();if(started){hud();minimap()}rd.render(sc,cam)}
// ---------- entrada / menús ----------
function applyS(){vol();quality();sun.castShadow=!!S.sh}
const detectTouch=()=>{try{return matchMedia('(pointer: coarse)').matches||(('ontouchstart' in window)&&!matchMedia('(any-pointer: fine)').matches)}catch(e){return false}};
const KE=()=>TOUCH?'✋':'E';
const lock=()=>{if(TOUCH)return;try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}};   // en táctil no hay puntero que bloquear
function interact(){const n=near();if(n&&ic<=0){ic=1;n[1]()}}
function jump(){if(!P.on&&P.jy<.05)P.vy=6.4}
function toggleMap(){mapO=!mapO;$('map').style.display=mapO?'flex':'none';if(mapO){document.exitPointerLock();fullmap()}else lock()}
function openMenu(){document.exitPointerLock();showMenu(true)}
function resume(){showMenu(false);lock();if(!TOUCH)setTimeout(()=>{if(document.pointerLockElement!=cv&&!menu&&!over&&!mapO)$('clk').style.display='flex'},350)}
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='Space'||e.code=='Tab')e.preventDefault();if(!started||over)return;
 if(e.code=='Escape'){const pn=performance.now();if(pn-escT<500)return;escT=pn;if(mapO){mapO=false;$('map').style.display='none';lock()}else if(menu)resume();else openMenu();return}
 if(e.code=='KeyM'){toggleMap();return}
 if(paused()||e.repeat)return;
 if(e.code=='KeyE')interact();
 if(e.code=='KeyV')S.cd=1-S.cd;if(e.code=='KeyR')fr=fr?0:1;if(e.code=='KeyF')drop();
 if(e.code=='Space')jump();
 if(/^Digit\d$/.test(e.code))P.sel=(+e.code[5]+9)%10});
addEventListener('wheel',e=>{if(!paused())P.sel=(P.sel+(e.deltaY>0?1:9))%10},{passive:true});
addEventListener('keyup',e=>K[e.code]=0);
addEventListener('mousemove',e=>{if(document.pointerLockElement==cv&&!paused()&&!P.on){P.yaw-=e.movementX*.0022*S.s;P.pitch=cl(P.pitch-e.movementY*.0022*S.s*S.inv,-1.3,1.3)}});
addEventListener('mousedown',e=>{if(e.button==0&&document.pointerLockElement==cv)click()});
document.addEventListener('pointerlockchange',()=>{$('clk').style.display='none';if(!document.pointerLockElement&&started&&!over&&!mapO&&!TOUCH){escT=performance.now();showMenu(true)}});
document.addEventListener('pointerlockerror',()=>{if(started&&!over&&!menu&&!mapO&&!TOUCH)$('clk').style.display='flex'});
$('clk').onclick=()=>{$('clk').style.display='none';lock()};
function showMenu(v){menu=v;$('menu').style.display=v?'flex':'none';if(v)tReset()}
$('resume').onclick=resume;$('bctl').onclick=()=>$('ctl2').classList.toggle('hid');
$('play').onclick=()=>{$('start').style.display='none';audio();started=true;lock()};
$('again').onclick=()=>{$('end').style.display='none';reset();lock()};
$('map').onclick=()=>{if(TOUCH&&mapO)toggleMap()};
[['sb','b'],['sfov','fov'],['ss','s']].forEach(([i,k])=>$(i).oninput=e=>{S[k]=+e.target.value;applyS()});
$('sv').value=S.vo;$('svv').textContent=Math.round(S.vo*100)+'%';
$('sv').oninput=e=>{S.vo=+e.target.value;$('svv').textContent=Math.round(S.vo*100)+'%';vol()};
$('sv').onchange=()=>{try{localStorage.tv=S.vo}catch(x){}tone(660,.14,'triangle',.3,880)};   // al soltar: se guarda y suena un pitido para oír el nivel
// ---------- pantalla completa (solo desde Ajustes) ----------
// En PC, al estar en pantalla completa se bloquea la tecla Esc (Keyboard Lock): una pulsación corta abre los ajustes y para salir hay que mantenerla pulsada.
const FSEL=document.documentElement,reqFS=FSEL.requestFullscreen||FSEL.webkitRequestFullscreen,exFS=document.exitFullscreen||document.webkitExitFullscreen,KBL=!!(navigator.keyboard&&navigator.keyboard.lock);
const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fsSync(){const b=$('sfs'),on=isFS();
 if(!reqFS){b.disabled=true;b.textContent=_('fsno')}else{b.disabled=false;b.textContent=_(on?'fsoff':'fson')}
 const h=$('fsh');h.textContent=_('fsh');h.classList.toggle('hid',!(on&&!TOUCH&&KBL));
 if(KBL){try{if(on&&!TOUCH)navigator.keyboard.lock(['Escape']).catch(()=>{});else navigator.keyboard.unlock()}catch(e){}}}
function toggleFS(){try{if(isFS())exFS.call(document);else{const r=reqFS.call(FSEL);if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
$('sfs').onclick=toggleFS;
document.addEventListener('fullscreenchange',fsSync);document.addEventListener('webkitfullscreenchange',fsSync);
// ---------- controles táctiles ----------
const jz=$('jz'),lz=$('lz'),jb=$('jb'),jk=$('jk'),JR=52;
let jp=null,jo={x:0,y:0},lp=null,lx=0,ly=0,tcv=-1,gv=-1;
function joyIdle(){jb.style.left='35px';jb.style.top=(innerHeight-155)+'px';jk.style.transform='translate(0,0)';jb.classList.remove('act')}
function tReset(){jp=null;lp=null;JY.x=JY.y=0;K.Space=0;joyIdle()}
function joyMove(e){const dx=e.clientX-jo.x,dy=e.clientY-jo.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/JR),m=k<.12?0:(k-.12)/.88;
 jk.style.transform='translate('+dx/d*k*JR+'px,'+dy/d*k*JR+'px)';JY.x=dx/d*m;JY.y=dy/d*m}
jz.addEventListener('pointerdown',e=>{if(jp!==null)return;e.preventDefault();jp=e.pointerId;try{jz.setPointerCapture(e.pointerId)}catch(x){}
 jo={x:e.clientX,y:e.clientY};jb.style.left=(jo.x-60)+'px';jb.style.top=(jo.y-60)+'px';jb.classList.add('act');joyMove(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===jp)joyMove(e)});
['pointerup','pointercancel'].forEach(t=>jz.addEventListener(t,e=>{if(e.pointerId===jp){jp=null;JY.x=JY.y=0;joyIdle()}}));
lz.addEventListener('pointerdown',e=>{if(lp!==null)return;e.preventDefault();lp=e.pointerId;try{lz.setPointerCapture(e.pointerId)}catch(x){}lx=e.clientX;ly=e.clientY});
lz.addEventListener('pointermove',e=>{if(e.pointerId!==lp)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;
 if(!paused()&&!P.on){P.yaw-=dx*.0045*S.s;P.pitch=cl(P.pitch-dy*.0045*S.s*S.inv,-1.3,1.3)}});
['pointerup','pointercancel'].forEach(t=>lz.addEventListener(t,e=>{if(e.pointerId===lp)lp=null}));
function tbtn(id,down,up){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('p');if(!paused())down()});
 const u=()=>{b.classList.remove('p');if(up)up()};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)}
tbtn('tUse',click);tbtn('tInt',interact);tbtn('tJump',()=>{K.Space=1;jump()},()=>{K.Space=0});
tbtn('tRun',()=>{RUNT^=1;$('tRun').classList.toggle('on',!!RUNT)});
tbtn('tDrop',drop);tbtn('tCam',()=>{fr=fr?0:1});tbtn('tVcam',()=>{S.cd=1-S.cd});tbtn('tMap',toggleMap);
$('gear').addEventListener('pointerdown',e=>{e.preventDefault();if(started&&!over&&!menu&&!mapO)openMenu()});
SL.forEach((d,i)=>d.addEventListener('pointerdown',e=>{if(TOUCH&&!paused()){e.preventDefault();P.sel=i}}));
document.addEventListener('contextmenu',e=>{if(TOUCH)e.preventDefault()});
document.addEventListener('gesturestart',e=>e.preventDefault());
function tcUpd(){const ok=started&&!over&&!menu&&!mapO,v=TOUCH&&ok?1:0,g=ok&&(TOUCH||navigator.maxTouchPoints>0)?1:0;
 if(v!==tcv){tcv=v;$('tc').style.display=v?'block':'none';if(!v)tReset()}
 if(g!==gv){gv=g;$('gear').style.display=g?'grid':'none'}}
// ---------- modo de control (automático / PC / táctil) ----------
function applyUI(){TOUCH=CM=='touch'||(CM=='auto'&&detectTouch());document.body.classList.toggle('touch',TOUCH);
 document.querySelectorAll('[data-c]').forEach(e=>e.dataset.i=TOUCH?e.dataset.t:e.dataset.p);
 document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=_(e.dataset.i));document.title=_('ttl');hud.k=hud.s='';
 const o=$('scm').options;o[0].textContent=_('cmA')+' ('+(detectTouch()?_('cmT'):_('cmP')).toLowerCase()+')';o[1].textContent=_('cmP');o[2].textContent=_('cmT');$('scm').value=CM;
 $('pk').firstChild.textContent=KE();
 if(!TOUCH){RUNT=0;$('tRun').classList.remove('on')}
 tReset();tcv=gv=-1;fsSync();if(started&&!TOUCH&&!menu&&!over&&!mapO)lock()}
$('scm').onchange=e=>{CM=e.target.value;try{localStorage.tcm=CM}catch(x){}applyUI()};
try{matchMedia('(pointer: coarse)').addEventListener('change',()=>{if(CM=='auto')applyUI()})}catch(e){}
addEventListener('resize',()=>{rs();if(jp===null)joyIdle()});
quality();reset();requestAnimationFrame(frame);$('play').disabled=false;$('ld').style.display='none';applyUI();
