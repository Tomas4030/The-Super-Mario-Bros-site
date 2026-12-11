(() => {
  'use strict';
  const characters = {
  "mario": {
    "name": "Mario",
    "role": "O herói improvável",
    "voice": "Chris Pratt",
    "desc": "Determinado e de coração enorme, Mario nunca desiste de quem ama. Nem mesmo quando o mundo parece impossível.",
    "color": "#e92939",
    "index": 1
  },
  "luigi": {
    "name": "Luigi",
    "role": "O irmão leal",
    "voice": "Charlie Day",
    "desc": "Nem sempre é o mais destemido, mas a sua lealdade prova que a coragem vai muito além da ausência de medo.",
    "color": "#15964c",
    "index": 2
  },
  "peach": {
    "name": "Princesa Peach",
    "role": "A líder do reino",
    "voice": "Anya Taylor-Joy",
    "desc": "Ágil, confiante e determinada, Peach protege o Reino dos Cogumelos e ensina Mario a lutar pelo que importa.",
    "color": "#d94592",
    "index": 3
  },
  "toad": {
    "name": "Toad",
    "role": "O guia da aventura",
    "voice": "Keegan-Michael Key",
    "desc": "Pequeno no tamanho, gigante na energia. Toad conhece os caminhos secretos e nunca recusa uma aventura.",
    "color": "#257dcc",
    "index": 4
  },
  "dk": {
    "name": "Donkey Kong",
    "role": "O campeão da selva",
    "voice": "Seth Rogen",
    "desc": "Um guerreiro competitivo e poderoso que acaba por encontrar em Mario um aliado improvável.",
    "color": "#a5632c",
    "index": 5
  },
  "bowser": {
    "name": "Bowser",
    "role": "O rei dos Koopas",
    "voice": "Jack Black",
    "desc": "Com uma fortaleza voadora e um exército de Koopas, Bowser fará de tudo para conquistar os reinos.",
    "color": "#d66b19",
    "index": 6
  }
};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const opening = document.querySelector('.opening');
  const progress = document.querySelector('.page-progress');
  const video = document.querySelector('#film');
  const toggle = document.querySelector('.video-toggle');
  const scenes = [...document.querySelectorAll('.scene-frame, .world-image')];
  let frame = 0, visible = true, userPaused = false;
  function paint() {
    frame = 0;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.max(0,Math.min(1,window.scrollY/max)) : 0) + ')';
    opening.style.setProperty('--hero-shift', !reduce.matches && visible && window.innerWidth > 700 ? Math.min(34,window.scrollY*.07)+'px' : '0px');
    if (!reduce.matches) scenes.forEach(scene=>{const r=scene.getBoundingClientRect();if(r.bottom>0 && r.top<window.innerHeight){const ratio=(r.top+r.height/2-window.innerHeight/2)/window.innerHeight;scene.style.setProperty('--scene-shift',Math.max(-8,Math.min(8,ratio*16))+'px');}});
  }
  function schedule(){ if (!frame) frame = requestAnimationFrame(paint); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  schedule();
  function syncVideo(){
    toggle.hidden = reduce.matches;
    toggle.textContent = userPaused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    toggle.setAttribute('aria-pressed',String(userPaused));
    if(userPaused || reduce.matches || !visible || document.hidden) video.pause();
    else { const result=video.play(); if(result) result.catch(()=>{userPaused=true;toggle.textContent='Reproduzir vídeo';toggle.setAttribute('aria-pressed','true');}); }
  }
  toggle.addEventListener('click',()=>{userPaused=!userPaused;syncVideo();});
  document.addEventListener('visibilitychange',syncVideo);
  if(reduce.addEventListener) reduce.addEventListener('change',()=>{syncVideo();schedule();});
  syncVideo();
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncVideo();schedule();}).observe(opening);
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('entered');observer.unobserve(entry.target);}});
    },{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    document.querySelectorAll('.character-card').forEach((el,i)=>{el.style.setProperty('--enter-delay',String(i*45)+'ms');observer.observe(el);});
  }
  const cards=[...document.querySelectorAll('.character-card')];
  const detail=document.querySelector('.character-detail');
  function select(card){
    const c=characters[card.dataset.character];
    if(!c) return;
    cards.forEach(b=>b.setAttribute('aria-pressed',String(b===card)));
    detail.style.setProperty('--accent',c.color);
    detail.querySelector('.detail-kicker').textContent=String(c.index).padStart(2,'0')+' / '+c.role.toUpperCase();
    document.querySelector('#character-name').textContent=c.name;
    document.querySelector('#character-description').textContent=c.desc;
    document.querySelector('#character-voice').textContent=c.voice;
  }
  cards.forEach((card,i)=>{
    card.addEventListener('click',()=>select(card));
    card.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?cards.length-1:(i+(e.key==='ArrowRight'?1:-1)+cards.length)%cards.length;
      cards[next].focus();select(cards[next]);
    });
  });
  const powers=[...document.querySelectorAll('.power-card')], found=new Set();
  powers.forEach(card=>card.addEventListener('click',()=>{
    const expanded=card.getAttribute('aria-expanded')==='true';
    card.setAttribute('aria-expanded',String(!expanded));
    card.querySelector('.power-description').hidden=expanded;
    card.querySelector('.power-hint').textContent=expanded?'Descobrir poder +':'Ocultar poder −';
    if(!expanded)found.add(card);
    document.querySelector('#power-count').textContent=found.size+' / '+powers.length;
  }));
  document.querySelectorAll('img.remote-art').forEach(img=>{
    function unavailable(){img.classList.add('art-unavailable');const parent=img.parentElement;if(!parent || parent.classList.contains('has-unavailable-art'))return;parent.classList.add('has-unavailable-art');const fallback=document.createElement('span');fallback.className='art-fallback';fallback.textContent=img.alt||'Imagem indisponível';parent.appendChild(fallback);}
    img.addEventListener('error',unavailable);
    if(img.complete && !img.naturalWidth)unavailable();
  });
})();
