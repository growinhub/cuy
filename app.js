const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const games=['apex','basket','treasure','pong/game']
const categories=['race','fruit','hunt','sport']
const colors=['#ff56ac','#8dff54','#ffbc53','#44eeff']
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}
}),{threshold:.08})
function build(data){
 games.forEach((folder,i)=>{
 const wrap=document.createElement('div')
 wrap.innerHTML=`<a class="card" href="${folder}/index.html" style="--accent:${colors[i]}">
 <div class="window"><div class="cover" style="background-image:url(${categories[i]}.svg)"></div><span class="number">0${i+2}</span></div>
 <div class="details"><small data-t="${categories[i]}"></small><h3 translate="no">${data.es.titles[i+1]}</h3>
 <p data-t="${categories[i]}Text"></p><strong><svg><use href="#play"/></svg><span data-t="play"></span></strong></div></a>`
 $('.grid').append(wrap);observer.observe(wrap);motion(wrap.firstChild)
 })
 let lang
 try{lang=localStorage.getItem('cuy.lang')}catch{}
 const select=$('select'),dialog=$('dialog')
 function change(code){
 const dict=data[code]
 select.value=code;document.documentElement.lang=code
 all('[data-t]').forEach(el=>{
 el.textContent=dict[el.dataset.t]
 if(!reduced.matches)el.animate({opacity:[.2,1]},280)
 })
 select.setAttribute('aria-label',dict.lang)
 $('dialog button').setAttribute('aria-label',dict.close)
 }
 change(Object.hasOwn(data,lang)?lang:'es')
 select.onchange=()=>{change(select.value);try{localStorage.setItem('cuy.lang',select.value)}catch{}}
 all('[data-modal]').forEach(el=>el.onclick=()=>{
 const key=el.dataset.modal,dict=data[select.value]
 $('dialog h2').textContent=dict[key]
 $('dialog p').textContent=dict[{how:'guide',privacy:'policy',terms:'rules'}[key]]
 dialog.showModal()
 })
 $('dialog button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
}
(location.protocol==='file:' ? Promise.resolve(JSON.parse($('#offline').textContent)) : fetch('languages.json').then(r=>r.json())).then(build).catch(()=>document.body.prepend('Abre el proyecto con Live Server para cargar languages.json.'))
function motion(el,magnet=false){
 el.onpointermove=e=>{
 if(reduced.matches||e.pointerType!=='mouse')return
 const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5
 el.style.setProperty('--mx',(50+x*100)+'%')
 el.style.setProperty('--my',(50+y*100)+'%')
 el.style.transform=magnet?`translate(${x*16}px,${y*14}px)`:`perspective(900px) rotateX(${-y*9}deg) rotateY(${x*10}deg)`
 }
 el.onpointerleave=()=>el.style.transform=''
}
motion($('.cta'),true)
new IntersectionObserver(([e])=>all('nav a').forEach((a,i)=>a.classList.toggle('active',i===Number(e.isIntersecting))),{rootMargin:'0px 0px -35%'}).observe($('#games'))
