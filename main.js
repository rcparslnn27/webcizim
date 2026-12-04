(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#yil').textContent=new Date().getFullYear();

// Mobil menü
const burger=$('.burger'),menu=$('#menu');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Menüyü kapat':'Menüyü aç')};
burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
$$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// Scroll ilerleme + süreç çizgisi
const bar=$('.progress'),steps=$('.steps');let tick=false;
const onScroll=()=>{
  const h=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform=`scaleX(${h>0?scrollY/h:0})`;
  const r=steps.getBoundingClientRect();
  steps.style.setProperty('--p',Math.min(1,Math.max(0,(innerHeight*.7-r.top)/r.height)));
  tick=false};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

// Görünürlükte belirme
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%5)*60+'ms';io.observe(el)});

// İmleç ışığı (yalnızca ince imleçli cihazlarda)
if(!reduce&&matchMedia('(pointer:fine)').matches){
  const g=$('.glow');
  addEventListener('pointermove',e=>{g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true});
}

// İletişim formu
const f=$('#form'),st=$('#durum');
const say=(m,c)=>{st.textContent=m;st.className=c||''};
f.addEventListener('submit',async e=>{
  e.preventDefault();
  let ok=true;
  $$('[required]',f).forEach(el=>{const bad=el.type==='checkbox'?!el.checked:!el.value.trim()||(el.type==='email'&&!el.validity.valid);el.setAttribute('aria-invalid',bad);if(bad)ok=false});
  if(!ok)return say('Lütfen zorunlu alanları doldurun ve onay kutusunu işaretleyin.','err');
  
  const b=$('button',f);b.disabled=true;say('Gönderiliyor…');
  try{
    const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});
    const data=await r.json();
    if(!r.ok||!data.success)throw new Error(data.message||'Form gönderilemedi');
    f.reset();say('Teşekkürler! Mesajınız bize ulaştı, kısa sürede dönüş yapacağız.','ok');
  }catch{say('Gönderilemedi. Lütfen tekrar deneyin veya Instagram\'dan yazın.','err')}
  b.disabled=false;
});
})();
