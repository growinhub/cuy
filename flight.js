;(()=>{
const canvas=$('#space'),ctx=canvas.getContext('2d')
const stage=$('#launch'),hero=$('#top'),art=$('.art'),lead=$('.art img:last-child'),copy=$('.copy'),down=$('.down'),progress=$('#progress')
const clamp=n=>Math.min(1,Math.max(0,n))
function ease(n){n=clamp(n);return n*n*(3-2*n)}
const wheelMotion=createWheelMotion(reduced)
const universe=$('#universe'),sky=$('#sky')
let w=0,h=0,dpr=0,px=0,py=0,mx=0,my=0,prev,time=0
let maxY=0,skyRange=0,start=0,span=1,cards=[]
let layoutDirty=true,paintDirty=true,visualY,lastY
function invalidate(){paintDirty=true}
function reflow(){layoutDirty=true;invalidate()}
const textures=['ocean','dusk','rock0','rock1','rock2','rock3'].map(name=>{
 const img=new Image()
 img.decoding='async'
 img.onload=invalidate
 img.src='space/'+name+'.webp'
 return img
})

// Leer todas las dimensiones juntas, sin intercalar escrituras de estilos.
// La capa de fondo conserva su tamaño cuando se oculta la barra de direcciones.
function measure(){
 layoutDirty=false
 const width=universe.clientWidth,height=universe.clientHeight
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(1920000/Math.max(1,width*height)))
 const heroHeight=hero.offsetHeight
 start=Math.max(0,heroHeight-height)
 span=Math.max(1,stage.offsetHeight-heroHeight+height*.47)
 skyRange=Math.max(0,sky.offsetHeight-height)
 maxY=Math.max(0,document.documentElement.scrollHeight-innerHeight)
 wheelMotion.measure(maxY)
 cards=Array.from(all('.grid>div'),(el,i)=>({
   el,cover:el.querySelector('.cover'),top:el.offsetTop,height:el.offsetHeight,
   side:i%2?1:-1,delay:width>740?i%2*.13:0
 }))
 if(width!==w||height!==h||dpr!==ratio){
   w=width;h=height;dpr=ratio
   canvas.width=Math.round(w*dpr)
   canvas.height=Math.round(h*dpr)
   ctx.setTransform(dpr,0,0,dpr,0,0)
 }
 lastY=undefined
}
const observer=new ResizeObserver(reflow)
for(const element of [document.body,universe,stage,hero,$('.grid')])observer.observe(element)
addEventListener('resize',reflow,{passive:true})
addEventListener('pageshow',()=>{prev=visualY=undefined;reflow()})
addEventListener('scroll',invalidate,{passive:true})
addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&w&&h){mx=e.clientX/w-.5;my=e.clientY/h-.5}
},{passive:true})
reduced.addEventListener('change',()=>{visualY=undefined;reflow()})
document.addEventListener('visibilitychange',()=>{prev=undefined;invalidate()})
const stars=Array.from({length:matchMedia("(max-width:740px)").matches?700:1150},()=>[Math.random()*2-1,Math.random()*2-1,Math.random()*5,Math.random()])
const rocks=Array.from({length:54},(_,i)=>[Math.random()*2-1,Math.random()*1.7-.85,Math.random()*5,.03+Math.random()*.14,2+i%4])
function sprite(id,x,y,size,angle,alpha){
 const img=textures[id]
 if(alpha<=0||!img.naturalWidth||x+size<0||x-size>w||y+size<0||y-size>h)return
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=clamp(alpha)
 ctx.drawImage(img,-size/2,-size/2,size,size);ctx.restore()
}
function meteor(x,y,len,angle,alpha){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha
 const g=ctx.createLinearGradient(-len,0,0,0)
 g.addColorStop(0,'#548aff00');g.addColorStop(.8,'#68baff99');g.addColorStop(1,'#ffffff')
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(0,-1.6);ctx.lineTo(0,1.6);ctx.fill()
 ctx.shadowColor='#69d9ff';ctx.shadowBlur=14;ctx.fillStyle='white';ctx.beginPath();ctx.arc(0,0,2.4,0,7);ctx.fill();ctx.restore()
}
function scene(p,s){
 ctx.clearRect(0,0,w,h)
 const mobile=w<=740,L=Math.max(w,h),cx=w*(.62-.27*s),cy=h*(.41+.22*s)
 const travel=s*3.1+p*1.6+time*.018
 // Project the star field through a moving camera. Fade near and far clipping planes.
 for(const [a,b,z0,mag] of stars){
  const z=.14+((z0-travel)%5+5)%5
  const x=cx+(a*w*1.6-px*42)/z,y=cy+(b*h*1.6-py*42)/z
  if(x<0||y<0||x>w||y>h)continue
  const size=Math.min(3,(.6+mag*2)/z)
  ctx.globalAlpha=clamp(5.14-z)*(.6+.34*Math.sin(time*(.5+mag)+z0*42))
  ctx.fillStyle=mag>.75?'#adceff':'#fff'
  ctx.fillRect(x,y,size,size)
 }
 ctx.globalAlpha=1
 const base=mobile?Math.min(w*1.08,h*.56):Math.min(w*.61,h*.96)
 sprite(0,w*(mobile?.60:.79)+p*w*.22-px*25,(mobile?64+base*.49:h*.49)-p*h*.38-py*20,base*(1+1.6*p),-.12+time*.006+p*.24,1-ease((p-.64)/.36))
 sprite(1,w*(-.09+.86*s)+px*25,h*(.78-.6*s)+py*20,L*(.23+.6*s),-.48+time*.012,.9)
 for(const [a,b,z0,size,id] of rocks){
  const z=.18+((z0-travel*1.1-time*.026)%5+5)%5
  const x=cx+(a*w*1.65-px*80)/z,y=cy+(b*h*1.55-py*85)/z
  sprite(id,x,y,Math.min(L,1400)*size/z,time*.055*(id-3.7)+a*2,clamp(5.18-z)*clamp(z*2)*.93)
 }
 if(!reduced.matches)for(let i=0;i<3;i++){
  const t=(time+i*3.7+1)%(10+i)
  if(t>2.2)continue
  meteor(w*(.46+.33*i)-t*L*.41,h*(.03+.09*i)+t*L*.21,L*.21,Math.PI-.47,Math.sin(t/2.2*Math.PI))
 }
}
function updateScroll(y,p,s,still){
 progress.style.transform='scaleX('+s+')'
 sky.style.transform='translate3d(0,'+(-skyRange*(still?.5:s))+'px,0)'
 copy.style.translate=(-p*14)+'vw '+(-p*13)+'vh'
 copy.style.opacity=1-ease((p-.15)/.69)
 if(copy.inert!==(p>.82))copy.inert=p>.82
 if(down.inert!==(p>.16))down.inert=p>.16
 down.style.opacity=1-clamp(p*6)
 // El degradado también desaparece progresivamente al salir de la portada.
 hero.style.opacity=1-ease((p-.84)/.16)
 hero.style.visibility=p>=1?'hidden':'visible'
 for(const card of cards){
   const distance=h-card.top+y
   const entry=still?1:ease(distance/(h*.46)-card.delay)
   if(entry!==card.entry){
     const n=1-entry
     card.el.style.opacity=entry
     card.el.style.transform=n?
       'perspective(1200px) translate3d('+(n*card.side*9)+'vw,'+(n*75)+'px,0) rotateY('+(-19*card.side*n)+'deg) scale('+(1-.16*n)+')':'none'
     card.entry=entry
   }
   const drift=still?0:(clamp(distance/(h+card.height))-.5)*35
   if(drift!==card.drift){
     card.cover.style.translate='0 '+drift+'px'
     card.drift=drift
   }
 }
}

function frame(now){
 requestAnimationFrame(frame)
 const still=reduced.matches
 if(still&&!paintDirty)return
 if(layoutDirty)measure()
 const dt=prev===undefined?1/60:Math.min(.05,Math.max(0,(now-prev)/1000))
 prev=now
 if(!still)time+=dt
 const follow=1-Math.exp(-3.4*dt)
 px=still?0:px+(mx-px)*follow
 py=still?0:py+(my-py)*follow

 // Un único reloj para la rueda, el fondo y las portadas. Los gestos táctiles
 // siguen siendo nativos. Solo se suavizan los saltos visuales entre muestras.
 const nativeY=window.scrollY
 const scroll=wheelMotion.advance(dt,nativeY)
 const y=Math.max(0,Math.min(maxY,scroll))
 if(still||visualY===undefined||scroll!==nativeY||Math.abs(y-visualY)>h*.65){
   visualY=y
 }else{
   visualY+=(y-visualY)*(1-Math.exp(-dt/.026))
   if(Math.abs(y-visualY)<.25)visualY=y
 }
 const s=clamp(visualY/Math.max(1,maxY))
 const p=still?0:ease((visualY-start)/span)
 if(visualY!==lastY){
   updateScroll(visualY,p,s,still)
   lastY=visualY
 }
 if(p<1){
   art.style.translate=(-px*21)+'px '+(-py*15-p*h*.24)+'px'
   art.style.scale=1+p*.68
   art.style.opacity=1-ease((p-.57)/.43)
   lead.style.transform='translate3d('+(-px*38+p*w*.12)+'px,'+((still?0:Math.sin(time*1.9)*10)-py*35-p*h*.06)+'px,0) scale('+(1+p*.66)+') rotate('+(p*13)+'deg)'
 }
 scene(p,s)
 paintDirty=false
}
requestAnimationFrame(frame)
})()
