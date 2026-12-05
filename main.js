(()=> {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const year=$('#yil');
if(year) year.textContent=new Date().getFullYear();

// Erişilebilir mobil menü: tek durum kaynağı, ESC ve dış bağlantı desteği.
const burger=$('.burger'),menu=$('#menu'),header=$('.top');
const mobileQuery=window.matchMedia('(max-width: 760px)');
const setMenu=open=>{
  if(!menu||!burger)return;
  const shouldOpen=Boolean(open)&&mobileQuery.matches;
  menu.classList.toggle('open',shouldOpen);
  burger.setAttribute('aria-expanded',String(shouldOpen));
  burger.setAttribute('aria-label',shouldOpen?'Menüyü kapat':'Menüyü aç');
  document.documentElement.classList.toggle('menu-open',shouldOpen);
  document.body.classList.toggle('menu-open',shouldOpen);
  if(shouldOpen){
    const firstLink=$('a',menu);
    if(firstLink) firstLink.focus({preventScroll:true});
  }else if(menu.contains(document.activeElement)){
    burger.focus({preventScroll:true});
  }
};
if(burger&&menu){
  burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
  $$('a',menu).forEach(link=>link.addEventListener('click',()=>setMenu(false)));
  window.addEventListener('keydown',event=>{if(event.key==='Escape')setMenu(false)});
  const onBreakpoint=event=>{if(!event.matches)setMenu(false)};
  if(mobileQuery.addEventListener) mobileQuery.addEventListener('change',onBreakpoint);
  else mobileQuery.addListener(onBreakpoint);
}

// Scroll progress, sticky header state and current section navigation.
const bar=$('.scroll-progress');
const sectionLinks=$$('#menu a[href^="#"]');
const sections=sectionLinks.map(link=>$(link.getAttribute('href'))).filter(Boolean);
let ticking=false;
const onScroll=()=>{
  const max=document.documentElement.scrollHeight-window.innerHeight;
  if(bar) bar.style.transform=`scaleX(${max>0?window.scrollY/max:0})`;
  if(header) header.classList.toggle('scrolled',window.scrollY>18);
  ticking=false;
};
window.addEventListener('scroll',()=>{
  if(!ticking){ticking=true;window.requestAnimationFrame(onScroll)}
},{passive:true});
onScroll();

if('IntersectionObserver' in window&&sections.length){
  const activeObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      sectionLinks.forEach(link=>{
        const active=link.getAttribute('href')===`#${entry.target.id}`;
        if(active)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    });
  },{rootMargin:'-25% 0px -60% 0px',threshold:0});
  sections.forEach(section=>activeObserver.observe(section));
}

// Scroll reveal: içerik gözlemci devreye girmese de görünür kalır.
const revealItems=$$('.reveal');
if('IntersectionObserver' in window&&!reduce){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  }),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
  revealItems.forEach((element,index)=>{
    element.style.transitionDelay=(index%3)*70+'ms';
    revealObserver.observe(element);
  });
}else revealItems.forEach(element=>element.classList.add('visible'));

// İnce, imleç/dokunma konumuna duyarlı kart ışığı.
$$('.service-card,.portfolio-card,.portfolio-preview').forEach(card=>{
  card.addEventListener('pointermove',event=>{
    const rect=card.getBoundingClientRect();
    const x=Math.max(0,Math.min(100,((event.clientX-rect.left)/rect.width)*100));
    const y=Math.max(0,Math.min(100,((event.clientY-rect.top)/rect.height)*100));
    card.style.setProperty('--pointer-x',x+'%');
    card.style.setProperty('--pointer-y',y+'%');
  },{passive:true});
});

// Teklif formu: mevcut Web3Forms anahtarı, alan adları, doğrulama ve gönderim akışı korunur.
const form=$('#form'),status=$('#durum');
const say=(message,type='')=>{if(status){status.textContent=message;status.className=type}};
if(form){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    let valid=true;
    $$('[required]',form).forEach(field=>{
      const invalid=field.type==='checkbox'?!field.checked:!field.value.trim()||(field.type==='email'&&!field.validity.valid);
      field.setAttribute('aria-invalid',String(invalid));if(invalid)valid=false;
    });
    if(!valid){say('Lütfen zorunlu alanları kontrol edin.','err');return}
    const button=$('button[type="submit"]',form);if(button)button.disabled=true;
    say('Mesajınız gönderiliyor…');
    try{
      const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
      const data=await response.json();
      if(!response.ok||!data.success)throw new Error(data.message||'Form gönderilemedi');
      form.reset();say('Teşekkürler! Mesajınız bize ulaştı. En kısa sürede dönüş yapacağız.','ok');
    }catch(error){say("Mesaj gönderilemedi. Lütfen Instagram'dan bize ulaşın.",'err')}
    finally{if(button)button.disabled=false}
  });
}
})();