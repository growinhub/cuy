// Independent element so the games' button and canvas styles cannot affect it.
(()=>{
 const base=new URL('.',document.currentScript.src)
 const host=document.createElement('cuy-home')
 host.style.cssText='all:initial;position:fixed;display:block;z-index:2147483647;top:0;left:0;touch-action:none;user-select:none;transition:transform .32s cubic-bezier(.2,.8,.2,1);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);pointer-events:none'
 const shadow=host.attachShadow({mode:'open'})
 shadow.innerHTML=`<style>
 a{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:16px;border:1px solid #65f8ff80;background:#060c23d9;backdrop-filter:blur(14px);box-shadow:0 4px 18px #0005,inset 0 0 12px #00eaff18;cursor:grab;pointer-events:auto;touch-action:none;-webkit-user-drag:none;-webkit-tap-highlight-color:transparent}
 a:hover,a:focus-visible,a:active{box-shadow:0 0 21px #28e6ff80;outline:1px solid cyan}
 a:active{cursor:grabbing}svg{width:32px;pointer-events:none}
 @media(max-width:740px),(max-height:500px){a{width:38px;height:38px;border-radius:13px}svg{width:26px}}
 </style><a draggable="false" title="Cuy Games · Arrastra a otra esquina o pulsa para volver al portal" aria-label="Cuy Games. Volver al portal. Flechas para cambiar de esquina." href="${new URL('index.html',base)}"><svg viewBox="0 0 48 40"><path fill="#37f7ff" d="M3 16Q5 4 15 6L23 8 33 6Q43 5 45 18L48 31Q47 42 37 36L31 30H17L11 36Q0 42 0 31Z"/><path stroke="#09091c" stroke-width="4" d="M9 19H21M15 13V25"/><circle cx="31" cy="21" r="2.6"/><circle cx="37" cy="16" r="2.6"/></svg></a>`
 document.body.append(host)
 const a=shadow.querySelector('a')
 let right=false,bottom=false,drag=null,moved=false,x,y
 function place(px,py){
   x=Math.max(9,Math.min(innerWidth-host.offsetWidth-9,px))
   y=Math.max(9,Math.min(innerHeight-host.offsetHeight-9,py))
   host.style.transform='translate3d('+x+'px,'+y+'px,0)'
 }
 function snap(){
   drag=null
   host.style.transitionDuration=matchMedia('(prefers-reduced-motion: reduce)').matches?'0s':'.32s'
   place(right?innerWidth:9,bottom?innerHeight:9)
 }
 snap()
 addEventListener('resize',snap)
 document.addEventListener('fullscreenchange',snap)
 for(const type of ['mousedown','mouseup','touchstart','touchmove','touchend','dblclick'])a.addEventListener(type,e=>e.stopPropagation())
 a.onpointerdown=e=>{
   e.stopPropagation()
   if(drag||e.button!==0)return
   moved=false
   host.style.transitionDuration='0s'
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:x,top:y}
   a.setPointerCapture(e.pointerId)
 }
 a.onpointermove=e=>{
   e.stopPropagation()
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.hypot(dx,dy)>5)moved=true
   if(moved)place(drag.left+dx,drag.top+dy)
 }
 a.onpointerup=e=>{
   e.stopPropagation()
   if(drag?.id!==e.pointerId)return
   if(moved){right=x+host.offsetWidth/2>innerWidth/2;bottom=y+host.offsetHeight/2>innerHeight/2}
   snap()
 }
 a.onlostpointercapture=a.onpointercancel=e=>{if(drag?.id===e.pointerId)snap()}
 a.onclick=e=>{e.stopPropagation();if(moved&&e.detail)e.preventDefault()}
 a.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.stopPropagation();e.preventDefault()
   if(['ArrowRight','ArrowLeft'].includes(e.key))right=e.key==='ArrowRight'
   else bottom=e.key==='ArrowDown'
   snap()
 }
})()
