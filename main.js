(()=> {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const year=$('#yil'); if(year) year.textContent=new Date().getFullYear();

// Mobil menü
const burger=$('.burger'),menu=$('#menu');
const setMenu=open=>{if(!menu||!burger)return;menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç')};
if(burger&&menu){
  burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  $$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
}

// Sayfa ilerleme çizgisi ve menü zemini
const bar=$('.scroll-progress'),header=$('.top');
let ticking=false;
const onScroll=()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  if(bar)bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  if(header)header.style.borderBottomColor=scrollY>24?'rgba(139,174,220,.13)':'transparent';
  ticking=false;
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

// Bölümleri yumuşakça göster
const items=$$('.reveal');
if('IntersectionObserver' in window&&!reduce){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target)}
  }),{threshold:.12});
  items.forEach((el,i)=>{el.style.transitionDelay=(i%3)*80+'ms';io.observe(el)});
}else items.forEach(el=>el.classList.add('visible'));

// İletişim formu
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