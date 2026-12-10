// ─────────────────────────────────────────────────────────────────────────────
// mapart.js · Dibujo ilustrado del mapa ("mapa del tesoro" sobre arena dorada).
// Lo comparten el mapa grande (tecla M) y el minimapa de la esquina, así los dos
// tienen exactamente el mismo estilo. Todo se dibuja en vectores (nítido a cualquier
// resolución) y las posiciones salen de la generación aleatoria del juego.
// ─────────────────────────────────────────────────────────────────────────────
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

// Paleta tomada de la imagen de referencia
const COL={sand:'#fbbc64',road:'#d99b4c',roadEdge:'#a9672b',ink:'#3b2416',shadow:'rgba(150,86,26,.40)',rock:'#8a5a3c'};
const PAD=9;                       // margen (en unidades de sprite) para sombras y contornos
const LAKE_F=1.6;                  // los lagos se dibujan algo más grandes que en el mundo para que se lean bien
const MAP_E=412;                   // distancia al centro a la que se dibuja la cadena de montañas

// ── utilidades de trazado ────────────────────────────────────────────────────
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU)}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shadow(c,x,y,rx,ry){c.fillStyle=COL.shadow;ell(c,x,y,rx,ry);c.fill()}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g}

// ── sprites (se dibujan en una caja de 100 unidades de ancho) ────────────────
function dTree(c,v){
  const k=[[1,1],[.94,1.06],[1.04,.95]][v%3],hue=[['#8cc63f','#4f9a23','#2e6f17'],['#7fbf3a','#478f21','#2a6616'],['#93c943','#58a026','#33741a']][v%3];
  shadow(c,50,124,47,9);
  c.lineJoin='round';
  c.fillStyle='#7a3f17';c.strokeStyle='#40200a';c.lineWidth=2.2;rr(c,43,92,14,36,3);c.fill();c.stroke();
  c.fillStyle='rgba(30,10,0,.28)';c.fillRect(51,94,5,33);
  c.save();c.translate(50,106);c.scale(k[0],k[1]);c.translate(-50,-106);
  const g=c.createRadialGradient(38,34,4,50,56,66);g.addColorStop(0,hue[0]);g.addColorStop(.55,hue[1]);g.addColorStop(1,hue[2]);
  c.beginPath();c.moveTo(50,1);c.bezierCurveTo(70,1,84,24,90,46);c.bezierCurveTo(97,66,102,84,92,95);c.bezierCurveTo(84,104,64,106,50,106);c.bezierCurveTo(36,106,16,104,8,95);c.bezierCurveTo(-2,84,3,66,10,46);c.bezierCurveTo(16,24,30,1,50,1);c.closePath();
  c.fillStyle=g;c.fill();c.lineWidth=2.8;c.strokeStyle='#2a5a12';c.stroke();
  c.save();c.clip();c.fillStyle='rgba(18,70,10,.28)';ell(c,58,100,62,24);c.fill();c.fillStyle='rgba(200,240,120,.30)';c.save();c.translate(36,32);c.rotate(-.35);ell(c,0,0,13,22);c.fill();c.restore();
  c.strokeStyle='rgba(30,90,15,.35)';c.lineWidth=2;c.beginPath();c.arc(54,66,26,.2,2.2);c.stroke();c.restore();
  c.restore();
}
function dRock(c,v){
  const f=v%2?-1:1;c.save();c.translate(50,0);c.scale(f,1);c.translate(-50,0);
  shadow(c,52,62,52,8);
  const g=lin(c,0,6,0,64,[[0,'#bdbcc0'],[.5,'#9a999e'],[1,'#77767c']]);
  c.beginPath();
  if(v%3==0){c.moveTo(0,58);c.bezierCurveTo(-3,36,14,14,36,8);c.bezierCurveTo(52,3,74,8,88,24);c.bezierCurveTo(100,38,102,52,98,60);c.bezierCurveTo(80,66,20,66,0,58)}
  else if(v%3==1){c.moveTo(2,60);c.bezierCurveTo(0,40,10,22,28,14);c.bezierCurveTo(44,4,68,2,82,16);c.bezierCurveTo(96,30,102,46,99,59);c.bezierCurveTo(78,66,24,66,2,60)}
  else{c.moveTo(0,58);c.bezierCurveTo(2,34,22,18,42,12);c.bezierCurveTo(60,6,84,16,92,32);c.bezierCurveTo(100,46,100,54,97,60);c.bezierCurveTo(76,67,18,66,0,58)}
  c.closePath();c.fillStyle=g;c.fill();c.lineWidth=2.4;c.lineJoin='round';c.strokeStyle='#58575d';c.stroke();
  c.save();c.clip();c.fillStyle='rgba(255,255,255,.30)';c.save();c.translate(34,26);c.rotate(-.3);ell(c,0,0,20,9);c.fill();c.restore();c.fillStyle='rgba(40,38,50,.18)';ell(c,66,60,46,18);c.fill();c.restore();
  c.restore();
}
function dTuft(c,v){
  shadow(c,50,97,34,6);
  const blade=(rot,sc,col)=>{c.save();c.translate(50,98);c.rotate(rot);c.scale(sc,sc);c.beginPath();c.moveTo(-9,0);c.bezierCurveTo(-12,-40,-4,-72,0,-94);c.bezierCurveTo(5,-70,12,-40,9,0);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=2.4;c.lineJoin='round';c.strokeStyle='#2b7a2a';c.stroke();c.restore()};
  blade(-.62,.78,'#4cab3a');blade(.62,.78,'#4cab3a');blade(-.2,.95,'#62c24a');blade(.2,.88,'#56b840');
}
function dHouse(c){
  shadow(c,52,95,58,7);
  c.lineJoin='round';
  c.fillStyle=lin(c,0,44,0,92,[[0,'#fcf1d2'],[1,'#ecd8a8']]);c.strokeStyle=COL.ink;c.lineWidth=3.4;rr(c,13,44,74,48,2);c.fill();c.stroke();
  c.fillStyle='rgba(120,70,30,.15)';c.fillRect(70,47,15,43);
  c.fillStyle='#8a4a1f';c.beginPath();c.moveTo(40,92);c.lineTo(40,75);c.arc(50,75,10,PI,0);c.lineTo(60,92);c.closePath();c.fill();c.lineWidth=2.4;c.stroke();
  c.fillStyle='#a58f70';[20,72].forEach(x=>{rr(c,x,55,8,8,1.2);c.fill();c.lineWidth=1.6;c.stroke()});
  c.fillStyle=lin(c,0,0,100,46,[[0,'#e24a3d'],[1,'#a52217']]);
  c.beginPath();c.moveTo(-1,46);c.lineTo(50,1);c.lineTo(101,46);c.closePath();c.fill();c.lineWidth=4.2;c.strokeStyle=COL.ink;c.stroke();
  c.fillStyle='rgba(255,175,150,.24)';c.beginPath();c.moveTo(9,42);c.lineTo(50,7);c.lineTo(50,42);c.closePath();c.fill();
}
function dBarn(c){
  shadow(c,56,92,54,7);
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle=lin(c,0,8,0,90,[[0,'#c9362d'],[1,'#9a1e18']]);c.strokeStyle='#2a1410';c.lineWidth=3.4;
  c.beginPath();c.moveTo(8,90);c.lineTo(8,52);c.lineTo(24,24);c.lineTo(50,6);c.lineTo(76,24);c.lineTo(92,52);c.lineTo(92,90);c.closePath();c.fill();c.stroke();
  const roof=()=>{c.beginPath();c.moveTo(0,56);c.lineTo(23,21);c.lineTo(50,1);c.lineTo(77,21);c.lineTo(100,56)};
  c.strokeStyle='#1e0d0a';c.lineWidth=6.4;roof();c.stroke();c.strokeStyle='#f3e1c4';c.lineWidth=2.6;roof();c.stroke();
  c.fillStyle='#f6ead2';c.strokeStyle='#2a1410';c.lineWidth=2.2;rr(c,40,20,20,14,1.5);c.fill();c.stroke();c.fillStyle='#3a2018';c.fillRect(46,24,8,6);
  c.fillStyle='#8e1d17';rr(c,28,54,44,36,1);c.fill();c.strokeStyle='#f6ead2';c.lineWidth=4.6;c.stroke();
  c.lineWidth=3.4;c.beginPath();c.moveTo(30,56);c.lineTo(70,88);c.moveTo(70,56);c.lineTo(30,88);c.stroke();
  c.fillStyle='rgba(255,140,120,.16)';c.fillRect(11,56,10,33);
}
function dMount(c,v){
  const R=mulberry(v*7919+13),ax=45+R()*10,ay=2+R()*5,rg=ax+5+R()*9;
  c.lineJoin='round';
  c.fillStyle='rgba(90,50,30,.28)';ell(c,50,90,54,6);c.fill();
  const body=(x0,y0,s)=>{ // una pirámide con cara clara a la izquierda y oscura a la derecha
    c.save();c.translate(x0,y0);c.scale(s,s);
    const AX=ax,AY=ay;
    c.fillStyle=lin(c,0,0,AX,90,[[0,'#d8a98c'],[.45,'#b68566'],[1,'#8e5f46']]);c.beginPath();c.moveTo(0,90);c.lineTo(AX,AY);c.lineTo(rg,90);c.closePath();c.fill();
    c.fillStyle=lin(c,AX,0,100,90,[[0,'#7a533f'],[1,'#573729']]);c.beginPath();c.moveTo(AX,AY);c.lineTo(100,90);c.lineTo(rg,90);c.closePath();c.fill();
    c.fillStyle='rgba(60,34,24,.20)';for(let i=0;i<3;i++){const a=AX-6-R()*26,b=R()*10;c.beginPath();c.moveTo(AX-1,AY+12+b);c.lineTo(a,90);c.lineTo(a+10+R()*12,90);c.closePath();c.fill()}
    c.fillStyle='rgba(60,34,24,.22)';for(let i=0;i<2;i++){const a=rg+8+R()*30;c.beginPath();c.moveTo(AX+2,AY+16);c.lineTo(a,90);c.lineTo(a+12,90);c.closePath();c.fill()}
    c.fillStyle='rgba(248,214,190,.85)';c.beginPath();c.moveTo(AX,AY);c.lineTo(AX-9,AY+17);c.lineTo(AX-3,AY+14);c.lineTo(AX+1,AY+26);c.closePath();c.fill();
    c.strokeStyle='#4a2e22';c.lineWidth=2.7/s;c.beginPath();c.moveTo(0,90);c.lineTo(AX,AY);c.lineTo(100,90);c.stroke();
    c.beginPath();c.moveTo(AX,AY);c.lineTo(rg,90);c.lineWidth=1.3/s;c.strokeStyle='rgba(60,34,24,.55)';c.stroke();
    c.restore()};
  body(0,0,1);
  if(v%2){body(-6,58,.34)}else{body(72,60,.32)}
}

// ── registro de sprites ──────────────────────────────────────────────────────
const SPR={
  tree:{w:100,h:130,ax:50,ay:124,f:dTree},rock:{w:100,h:66,ax:50,ay:56,f:dRock},tuft:{w:100,h:100,ax:50,ay:96,f:dTuft},
  house:{w:100,h:98,ax:50,ay:76,f:dHouse},barn:{w:100,h:94,ax:50,ay:76,f:dBarn},mount:{w:100,h:92,ax:50,ay:46,f:dMount}};
const cache=new Map();
function sprite(kind,v,px){ // px = ancho en píxeles de dispositivo
  const s=Math.max(.12,Math.ceil(px/12)*12/100),key=kind+v+'|'+s,hit=cache.get(key);if(hit)return hit;
  const d=SPR[kind],U=d.w+PAD*2,V=d.h+PAD*2,c=cvs(U*s,V*s),g=c.getContext('2d');
  g.scale(c.width/U,c.height/V);g.translate(PAD,PAD);g.lineCap='round';g.lineJoin='round';d.f(g,v);
  const o={c,U,V};cache.set(key,o);return o}
function put(c,kind,v,x,y,wpx,dev){ // dibuja el sprite con el punto de anclaje en (x,y); wpx = ancho en px lógicos
  const d=SPR[kind],o=sprite(kind,v,wpx*dev),k=wpx/d.w;
  c.drawImage(o.c,x-(PAD+d.ax)*k,y-(PAD+d.ay)*k,o.U*k,o.V*k)}

// ── arena: textura grande con dunas suaves, estrías y guijarros ──────────────
function noise2(seed){const r=mulberry(seed),P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=r();
  return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),X=xi&255,Y=yi&255,X1=(xi+1)&255,Y1=(yi+1)&255,
    a=P[Y<<8|X],b=P[Y<<8|X1],cc=P[Y1<<8|X],d=P[Y1<<8|X1];return a+(b-a)*u+(cc-a)*v+(a-b-cc+d)*u*v}}
const fbm=(n,x,y)=>{let s=0,a=.5,f=1;for(let o=0;o<4;o++){s+=a*n(x*f,y*f);f*=2;a*=.5}return s/.9375};
function buildSand(){
  const N=2048,M=768,c=cvs(N,N),g=c.getContext('2d'),t=cvs(M,M),tg=t.getContext('2d'),id=tg.createImageData(M,M),d=id.data,nA=noise2(11),nB=noise2(29),nC=noise2(53);
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){
    const u=i/M*6,v=j/M*6,a=fbm(nA,u,v),b=fbm(nB,u*1.25+7,v*1.25+3),gr=nC(i*.9,j*.9),
      dk=sstep(.50,.53,a),lt=sstep(.55,.58,b),rim=dk*(1-dk)*4,
      r=251+(232-251)*dk*.7+(253-251)*lt*.55+rim*3+(gr-.5)*3,
      gg=188+(172-188)*dk*.7+(203-188)*lt*.55+rim*3.5+(gr-.5)*3,
      bb=100+(90-100)*dk*.7+(114-100)*lt*.55+rim*3+(gr-.5)*3,o=(j*M+i)*4;
    d[o]=r;d[o+1]=gg;d[o+2]=bb;d[o+3]=255}
  tg.putImageData(id,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(t,0,0,N,N);
  const R=mulberry(77);g.lineCap='round';
  for(let i=0;i<900;i++){const x=R()*N,y=R()*N,L=40+R()*130,a=-.35+(R()-.5)*.5,bend=(R()-.5)*30;g.strokeStyle=R()<.55?'rgba(196,128,52,.11)':'rgba(255,226,160,.16)';g.lineWidth=1.6+R()*2.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*L/2,y+Math.sin(a)*L/2+bend,x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()}
  for(let i=0;i<650;i++){const x=R()*N,y=R()*N,r=.7+R()*1.7;g.fillStyle=R()<.5?'rgba(120,76,32,.20)':'rgba(255,232,176,.28)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  for(let i=0;i<90;i++){const x=R()*N,y=R()*N,r=2+R()*3;g.fillStyle='rgba(120,112,108,.55)';ell(g,x,y,r,r*.6);g.fill();g.fillStyle='rgba(215,205,195,.55)';ell(g,x-r*.2,y-r*.25,r*.55,r*.3);g.fill()}
  return c}

// ── marcadores (jugador, coche, punto de entrega) ────────────────────────────
function disc(c,r,col,ring){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=col;c.fill();c.lineWidth=Math.max(1.2,r*.16);c.strokeStyle=ring;c.stroke()}
function markPlayer(c,x,y,r,yaw){
  c.save();c.translate(x,y);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=r*.5;c.shadowOffsetY=r*.15;
  disc(c,r,lin(c,0,-r,0,r,[[0,'#2a6fe0'],[1,'#12a584']]),'#0b2f9a');c.shadowColor='transparent';
  c.lineWidth=r*.16;c.strokeStyle='#58bcff';c.beginPath();c.arc(0,0,r*.78,0,TAU);c.stroke();
  c.rotate(-yaw);c.lineJoin='round';c.fillStyle='#fff';c.strokeStyle='#0a0a0a';c.lineWidth=r*.2;
  c.beginPath();c.moveTo(0,-r*1.05);c.lineTo(-r*.72,r*.78);c.lineTo(0,r*.34);c.lineTo(r*.72,r*.78);c.closePath();c.fill();c.stroke();c.restore()}
function markCar(c,x,y,r){
  c.save();c.translate(x,y);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=r*.5;c.shadowOffsetY=r*.15;
  disc(c,r,lin(c,0,-r,0,r,[[0,'#2f86e6'],[1,'#1560b8']]),'#0b2f9a');c.shadowColor='transparent';
  c.lineWidth=r*.14;c.strokeStyle='#58bcff';c.beginPath();c.arc(0,0,r*.78,0,TAU);c.stroke();
  c.fillStyle='#fff';c.strokeStyle='#0a0a0a';c.lineWidth=r*.12;c.lineJoin='round';
  rr(c,-r*.36,-r*.58,r*.72,r*1.16,r*.2);c.fill();c.stroke();c.fillStyle='#3a8fe0';rr(c,-r*.24,-r*.3,r*.48,r*.22,r*.06);c.fill();rr(c,-r*.24,r*.2,r*.48,r*.18,r*.06);c.fill();c.restore()}
function markGoal(c,x,y,r){
  c.save();c.translate(x,y);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=r*.5;c.shadowOffsetY=r*.15;
  disc(c,r,lin(c,0,-r,0,r,[[0,'#3cae55'],[1,'#217a37']]),'#0a0a0a');c.shadowColor='transparent';
  const s=r/20;c.scale(s,s);c.lineJoin='round';
  const sh=()=>{c.beginPath();c.moveTo(-10,-11);c.lineTo(-5,-8);c.lineTo(0,-13);c.lineTo(5,-8);c.lineTo(10,-11);c.lineTo(10,2);c.quadraticCurveTo(10,11,0,16);c.quadraticCurveTo(-10,11,-10,2);c.closePath()};
  sh();c.fillStyle='#f5d77a';c.fill();c.save();c.scale(.82,.82);c.translate(0,.8);sh();c.fillStyle=lin(c,0,-12,0,16,[[0,'#f0553a'],[1,'#c2281a']]);c.fill();c.restore();
  c.fillStyle='rgba(255,230,150,.7)';c.beginPath();c.ellipse(0,1,1.6,6,0,0,TAU);c.fill();c.restore()}

// ── el mapa ──────────────────────────────────────────────────────────────────
// D = {H, hf, WL, oas, houses:[{x,z,b}], roads:[[x1,z1,x2,z2]], trees:[[x,z,s]], palms:[{x,z,s,o}], rocks:[[x,z,s]], shrubs:[[x,z,s]], mounts:[[x,z,s]]}
export function createMapArt(D){
  const H=D.H,R=mulberry(2024);

  // lagos: contorno real (según el relieve) algo ampliado y suavizado
  const NS=72,lakes=D.oas.map(o=>{
    const rs=[];for(let i=0;i<NS;i++){const a=i/NS*TAU,ca=Math.cos(a),sa=Math.sin(a);let r=0;while(r<o.r+45&&D.hf(o.x+ca*r,o.z+sa*r)<D.WL)r+=.5;rs.push(Math.max(r,6))}
    const sm=rs.map((_,i)=>(rs[(i+NS-2)%NS]+2*rs[(i+NS-1)%NS]+3*rs[i]+2*rs[(i+1)%NS]+rs[(i+2)%NS])/9);
    const P=sm.map((r,i)=>{const a=i/NS*TAU;return[o.x+Math.cos(a)*r*LAKE_F,o.z+Math.sin(a)*r*LAKE_F]}),path=new Path2D(),mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
    let m=mid(P[NS-1],P[0]);path.moveTo(m[0],m[1]);for(let i=0;i<NS;i++){const p=P[i],q=P[(i+1)%NS];m=mid(p,q);path.quadraticCurveTo(p[0],p[1],m[0],m[1])}path.closePath();
    const rip=[];for(let i=0;i<6;i++){const a=R()*TAU,d=Math.sqrt(R())*.55*o.r*LAKE_F,x=o.x+Math.cos(a)*d,z=o.z+Math.sin(a)*d*.9;rip.push([x,z,7+R()*6])}
    return{o,rs:sm,path,rip,rad:Math.max(...sm)*LAKE_F}});
  const shoreAt=(l,x,z)=>{const a=(Math.atan2(z-l.o.z,x-l.o.x)+TAU)%TAU/TAU*NS,i=Math.floor(a)%NS,f=a-Math.floor(a);return l.rs[i]*(1-f)+l.rs[(i+1)%NS]*f};
  // los objetos cercanos a un lago se apartan para no quedar dentro del agua ampliada
  const warp=(x,z)=>{let X=x,Z=z;for(const l of lakes){const dx=x-l.o.x,dz=z-l.o.z,d=Math.hypot(dx,dz)||.01,rs=shoreAt(l,x,z);if(d>rs+70)continue;
    const fall=1-sstep(rs+12,rs+70,d),nd=d<=rs?d*LAKE_F:d+(LAKE_F-1)*rs*fall+Math.max(0,Math.min(d-rs,10))*.25;X=l.o.x+dx/d*nd;Z=l.o.z+dz/d*nd;break}return[X,Z]};

  // objetos ordenables (sprites verticales). w = ancho en metros
  const objs=[];
  D.houses.forEach((h,i)=>objs.push({k:h.b?'barn':'house',v:i,x:h.x,z:h.z,w:h.b?40:32}));
  D.trees.forEach(([x,z,s],i)=>{const[X,Z]=warp(x,z);objs.push({k:'tree',v:i,x:X,z:Z,w:clamp(s*3.6,14,24)})});
  D.palms.forEach((p,i)=>{const[X,Z]=warp(p.x,p.z);objs.push({k:'tree',v:i+1,x:X,z:Z,w:clamp(p.s*2.5,16,24)})});
  D.rocks.forEach(([x,z,s],i)=>{const[X,Z]=warp(x,z);objs.push({k:'rock',v:i,x:X,z:Z,w:clamp(s*4.6,8,22)})});
  D.shrubs.forEach(([x,z,s],i)=>{const[X,Z]=warp(x,z);objs.push({k:'tuft',v:i,x:X,z:Z,w:clamp(s*8.5,9,15)})});
  // montañas: cadena que rodea el mapa (misma distribución que las del mundo, acercadas al borde visible)
  const mts=D.mounts.map(([x,z,s],i)=>{let X=x,Z=z;if(Math.abs(z)>Math.abs(x))Z=Math.sign(z)*(MAP_E+(Math.abs(z)-427)*.6);else X=Math.sign(x)*(MAP_E+(Math.abs(x)-427)*.6);return{k:'mount',v:i,x:X,z:Z,w:58+(s-120)*.85}});
  [[-436,-430],[436,-430],[-436,430],[436,430],[-402,-436],[402,436],[-436,402],[436,-402]].forEach(([x,z],i)=>mts.push({k:'mount',v:i+60,x,z,w:70}));
  {const Q=mulberry(555);for(let sd=0;sd<4;sd++)for(let i=0;i<14;i++){const u=-405+i*58+Q()*14-7,e=MAP_E-17+Q()*6,[x,z]=[[u,-e],[u,e],[-e,u],[e,u]][sd];mts.push({k:'mount',v:100+sd*14+i,x,z,w:46+Q()*16})}}   // segunda fila, más baja, para que la cadena quede continua
  objs.push(...mts);objs.forEach(o=>o.y=o.z+(o.k=='mount'?0:0));
  const all=objs.slice().sort((a,b)=>a.z-b.z);

  // carreteras: guijarros fijos a lo largo del camino
  const peb=[];D.roads.forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),n=Math.floor(L/13),ux=(c-a)/L,uz=(d-b)/L;for(let i=0;i<n;i++){const t=(i+.3+R()*.6)*13,off=(R()-.5)*7;peb.push([a+ux*t-uz*off,b+uz*t+ux*off,.9+R()*1.3,R()*PI])}});

  const sand=buildSand();

  function drawRoads(c){
    const W=14;c.lineCap='round';c.lineJoin='round';
    const pth=()=>{c.beginPath();D.roads.forEach(([a,b,x,z])=>{c.moveTo(a,b);c.lineTo(x,z)})};
    pth();c.strokeStyle='rgba(150,90,30,.22)';c.lineWidth=W+8;c.stroke();
    pth();c.strokeStyle=COL.roadEdge;c.lineWidth=W+4.4;c.stroke();
    pth();c.strokeStyle=COL.road;c.lineWidth=W;c.stroke();
    pth();c.strokeStyle='rgba(255,226,160,.20)';c.lineWidth=W*.42;c.stroke();
    for(const[x,z,r,a]of peb){c.fillStyle='rgba(120,80,40,.35)';c.beginPath();c.ellipse(x+.5,z+.7,r,r*.55,a,0,TAU);c.fill();c.fillStyle='rgba(235,218,190,.8)';c.beginPath();c.ellipse(x,z,r,r*.55,a,0,TAU);c.fill()}}
  function drawLake(c,l,near){
    c.fillStyle='rgba(176,108,40,.28)';c.save();c.lineWidth=7;c.strokeStyle='rgba(176,108,40,.30)';c.stroke(l.path);c.restore();
    const g=c.createRadialGradient(l.o.x,l.o.z,2,l.o.x,l.o.z,l.rad);g.addColorStop(0,'#2f9fe6');g.addColorStop(1,'#1f85d4');c.fillStyle=g;c.fill(l.path);
    c.save();c.clip(l.path);c.lineWidth=11;c.strokeStyle='#4dbdf0';c.stroke(l.path);c.lineWidth=4;c.strokeStyle='#7fd6ff';c.stroke(l.path);c.restore();
    c.lineWidth=1.3;c.strokeStyle='#bfeaff';c.stroke(l.path);
    c.lineCap='round';c.strokeStyle='rgba(255,255,255,.82)';c.lineWidth=1.3;
    for(const[x,z,L]of l.rip){c.beginPath();c.moveTo(x-L/2,z);c.quadraticCurveTo(x-L/4,z-2.4,x,z);c.quadraticCurveTo(x+L/4,z+2.4,x+L/2,z);c.stroke()}}

  // v = {x,z,rot,k,cx,cy,rad,dev}: centro del mundo que se mira, giro, píxeles por metro, centro del lienzo, radio visible (m), píxeles por píxel lógico
  function paint(c,v){
    const inf=!isFinite(v.rad);
    c.save();c.translate(v.cx,v.cy);c.rotate(v.rot);c.scale(v.k,v.k);c.translate(-v.x,-v.z);
    c.fillStyle=COL.rock;c.fillRect(-H*2,-H*2,H*4,H*4);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(sand,-H,-H,2*H,2*H);
    drawRoads(c);
    for(const l of lakes)if(inf||Math.hypot(l.o.x-v.x,l.o.z-v.z)<v.rad+l.rad+10)drawLake(c,l);
    c.restore();
    // sprites verticales, de arriba abajo
    const cr=Math.cos(v.rot),sr=Math.sin(v.rot),list=[];
    for(const o of all){const dx=o.x-v.x,dz=o.z-v.z;if(!inf&&dx*dx+dz*dz>(v.rad+o.w)*(v.rad+o.w))continue;
      list.push({o,sx:v.cx+(dx*cr-dz*sr)*v.k,sy:v.cy+(dx*sr+dz*cr)*v.k})}
    if(!inf)list.sort((a,b)=>a.sy-b.sy);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    for(const{o,sx,sy}of list)put(c,o.k,o.v,sx,sy,o.w*v.k,v.dev)}

  // marco dorado y brújula del mapa grande
  function frame(c,N){
    c.save();c.lineJoin='miter';
    c.strokeStyle='#b8712d';c.lineWidth=N*.012;c.strokeRect(N*.006,N*.006,N*.988,N*.988);
    c.strokeStyle='#fed488';c.lineWidth=N*.0085;c.strokeRect(N*.0163,N*.0163,N*.9674,N*.9674);
    c.strokeStyle='#a67049';c.lineWidth=N*.0016;c.strokeRect(N*.0212,N*.0212,N*.9576,N*.9576);
    const x=N/2,s=N/1254;c.lineJoin='round';c.textAlign='center';c.font='900 '+(44*s)+'px system-ui,Arial,sans-serif';
    c.lineWidth=9*s;c.strokeStyle='#1a1008';c.strokeText('N',x,49*s);c.fillStyle='#fff';c.fillText('N',x,49*s);
    c.beginPath();c.moveTo(x,56*s);c.lineTo(x-21*s,88*s);c.lineTo(x,79*s);c.lineTo(x+21*s,88*s);c.closePath();c.lineWidth=7*s;c.strokeStyle='#1a1008';c.stroke();c.fillStyle='#fff';c.fill();c.restore()}

  return{paint,frame,markPlayer,markCar,markGoal,lakes}
}
export{markPlayer,markCar,markGoal};
