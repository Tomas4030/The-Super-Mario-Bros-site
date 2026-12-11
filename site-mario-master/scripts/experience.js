(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const progress = document.querySelector('.scroll-progress');
  const video = document.querySelector('#hero-video');
  const toggle = document.querySelector('.video-toggle');
  let userPaused = reduced.matches;
  let heroVisible = true;
  const storySteps = document.querySelector('.story-steps');
  const storyArt = document.querySelector('.story-art');
  const storyNumber = document.querySelector('.story-big');
  const steps = [...storySteps.querySelectorAll('article')];
  let lastStory = -1;
  let frame = 0;
  function paintStory() {
    const rect = storySteps.getBoundingClientRect();
    const marker = window.innerHeight * .55;
    const value = Math.max(0, Math.min(1, (marker - rect.top) / Math.max(1, rect.height)));
    storySteps.style.setProperty('--story-progress', String(value));
    let closest = 0;
    for (let i = 0; i < steps.length; i++) {
      if (steps[i].getBoundingClientRect().top <= marker) closest = i;
    }
    if (closest !== lastStory) {
      steps.forEach((step,i) => step.classList.toggle('is-current', i === closest));
      storyNumber.textContent = String(closest + 1).padStart(2,'0');
      lastStory = closest;
    }
    storyArt.style.setProperty('--story-drift', reduced.matches ? '0px' : ((value - .5) * 28) + 'px');
  }
  function paint() {
    frame = 0;
    const max = root.scrollHeight - window.innerHeight;
    const fraction = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    if (!reduced.matches && heroVisible && window.innerWidth > 760) {
      hero.style.setProperty('--parallax', Math.min(100, window.scrollY * .16) + 'px');
    } else hero.style.removeProperty('--parallax');
    paintStory();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule, { once: true });
  schedule();

  const reveals = [...document.querySelectorAll('[data-reveal]')];
  let revealObserver;
  function updateMotion() {
    if (revealObserver) revealObserver.disconnect();
    root.classList.remove('motion-ready');
    if (!reduced.matches && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }, { threshold: .12 });
      for (const el of reveals) if (!el.classList.contains('is-visible')) revealObserver.observe(el);
      root.classList.add('motion-ready');
    }
    schedule();
  }
  updateMotion();

  function syncVideo() {
    if (userPaused || reduced.matches || !heroVisible || document.hidden) video.pause();
    else {
      const result = video.play();
      if (result) result.catch(() => { userPaused = true; updateVideoButton(); });
    }
    updateVideoButton();
  }
  function updateVideoButton() {
    toggle.textContent = userPaused || reduced.matches ? 'Reproduzir vídeo' : 'Pausar vídeo';
    toggle.setAttribute('aria-pressed', String(userPaused || reduced.matches));
    toggle.hidden = reduced.matches;
  }
  toggle.addEventListener('click', () => { userPaused = !userPaused; syncVideo(); });
  document.addEventListener('visibilitychange', syncVideo);
  if (typeof reduced.addEventListener === 'function') reduced.addEventListener('change', () => {
    userPaused = reduced.matches; updateMotion(); syncVideo();
  });
  syncVideo();

  const links = [...document.querySelectorAll('.site-header nav a')];
  if ('IntersectionObserver' in window) {
    const active = new Set();
    function current() {
      const nearest = [...active].sort((a,b) => Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top))[0];
      const id = nearest && nearest.id;
      for (const link of links) {
        if (link.hash === '#' + id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
    const navObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target); else active.delete(entry.target);
      }
      current();
    }, { rootMargin: '-20% 0px -45% 0px' });
    document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncVideo(); schedule(); }).observe(hero);
  }

  const characters = {
    mario: ['M','Mario','O HERÓI IMPROVÁVEL','Determinado e um pouco teimoso, Mario acredita que nenhum desafio é demasiado grande quando a família está em jogo.','Coragem sem limites'],
    luigi: ['L','Luigi','O IRMÃO LEAL','Assustado pelo desconhecido, Luigi descobre que a verdadeira coragem é agir mesmo quando se tem medo.','Lealdade inabalável'],
    peach: ['♛','Peach','A PROTETORA DO REINO','Uma líder determinada que conhece os perigos do seu mundo e está disposta a defender o seu povo.','Liderança e agilidade'],
    toad: ['●','Toad','O GUIA DESTEMIDO','Curioso, otimista e sempre pronto para a aventura, Toad é o primeiro amigo de Mario no Reino dos Cogumelos.','Energia inesgotável'],
    dk: ['DK','Donkey Kong','O CAMPEÃO DA SELVA','Forte e competitivo, o guerreiro Kong torna-se um aliado importante na luta contra Bowser.','Força extraordinária'],
    bowser: ['B','Bowser','O REI DOS KOOPAS','Poderoso e ambicioso, Bowser procura conquistar os reinos com a ajuda de uma Super Estrela.','Fogo e poder']
  };
  const choices = [...document.querySelectorAll('[data-character-choice]')];
  const art = document.querySelector('.character-art');
  const fields = ['.character-symbol','.character-name','.character-role','.character-description','.character-trait strong'].map(s => document.querySelector(s));
  const copy = document.querySelector('.character-copy');
  copy.setAttribute('aria-live','polite');
  function selectCharacter(button) {
    const key = button.dataset.characterChoice;
    const data = characters[key];
    if (!data) return;
    art.dataset.character = key;
    data.forEach((value,i) => { fields[i].textContent = value; });
    art.querySelector('.character-art-label').textContent = String(choices.indexOf(button)+1).padStart(2,'0') + ' / CHARACTER FILE';
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }
  choices.forEach((button,index) => {
    button.addEventListener('click', () => selectCharacter(button));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length-1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length;
      choices[next].focus(); selectCharacter(choices[next]);
    });
  });
  const blocks = [...document.querySelectorAll('.power-block')];
  const count = document.querySelector('#power-count');
  const status = document.querySelector('#power-status');
  const reset = document.querySelector('.reset-power');
  const unlocked = new Set();
  function updatePowers() {
    count.textContent = unlocked.size + ' / ' + blocks.length;
    status.textContent = unlocked.size === blocks.length ? '★ Coleção completa! Super trabalho!' : '';
    reset.hidden = unlocked.size === 0;
  }
  for (const block of blocks) {
    block.addEventListener('click', () => {
      const open = block.getAttribute('aria-expanded') === 'true';
      block.setAttribute('aria-expanded', String(!open));
      block.querySelector('.power-description').hidden = open;
      if (!open) unlocked.add(block);
      updatePowers();
    });
  }
  reset.addEventListener('click', () => {
    unlocked.clear();
    blocks.forEach(block => { block.setAttribute('aria-expanded','false'); block.querySelector('.power-description').hidden = true; });
    updatePowers();
    blocks[0].focus();
  });
})();
