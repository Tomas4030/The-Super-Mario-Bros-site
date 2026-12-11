/* Super Mario Bros. O Filme (site de fãs): interações da landing page, sem dependências. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsObserver = 'IntersectionObserver' in window;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

  /* ---------- Header, barra de progresso e "voltar ao topo" ---------- */
  function initScrollUI() {
    const header = $('[data-header]');
    const progress = $('[data-progress]');
    const backToTop = $('[data-back-to-top]');
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle('header--scrolled', y > 24);
      if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      if (backToTop) backToTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    const toggle = $('[data-menu-toggle]');
    const menu = $('#menu');
    if (!toggle || !menu) return;

    const label = $('[data-menu-label]', toggle);
    const background = [$('main'), $('footer'), $('[data-back-to-top]')].filter(Boolean);
    const desktop = window.matchMedia('(min-width: 901px)');

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      // Com o menu aberto, o resto da página não recebe foco.
      background.forEach((element) => { element.inert = open; });
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    desktop.addEventListener('change', (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ---------- Link ativo no menu ---------- */
  function initActiveLinks() {
    const links = $$('.navigation__link[href^="#"]');
    const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
    if (!supportsObserver || !sections.length) return;

    const setActive = (id) => {
      links.forEach((link) => {
        const active = link.hash === `#${id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => observer.observe(section));
  }

  /* ---------- Animações ao fazer scroll (substitui a biblioteca AOS) ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length || !supportsObserver || reducedMotion.matches) return;

    // O que já está no ecrã aparece logo, sem animação.
    const viewportHeight = window.innerHeight;
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportHeight && rect.bottom > 0) item.classList.add('is-visible');

      const siblings = Array.from(item.parentElement.children).filter((el) => el.hasAttribute('data-reveal'));
      const index = siblings.indexOf(item);
      if (index > 0) item.style.setProperty('--reveal-delay', `${(index % 3) * 0.08}s`);
    });

    // Só depois de o JS estar pronto é que os elementos ficam escondidos.
    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach((item) => {
      if (!item.classList.contains('is-visible')) observer.observe(item);
    });
  }

  /* ---------- Vídeo de fundo do hero ---------- */
  function initHeroVideo() {
    const video = $('[data-hero-video]');
    const toggle = $('[data-video-toggle]');
    if (!video) return;

    const sources = $$('source', video);
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    let pausedByUser = reducedMotion.matches || saveData;

    const sync = () => {
      if (toggle) toggle.setAttribute('aria-pressed', String(video.paused));
    };

    // Sem fontes, o browser cancela o download e mostra apenas o poster.
    const detachSources = () => {
      video.pause();
      sources.forEach((source) => source.remove());
      video.load();
    };

    const attachSources = () => {
      if (sources.length && !sources[0].isConnected) {
        video.append(...sources);
        video.load();
      }
    };

    const play = () => {
      attachSources();
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(sync);
    };

    // Movimento reduzido ou poupança de dados: o vídeo só é descarregado se o utilizador pedir.
    if (pausedByUser) detachSources();

    if (toggle) {
      toggle.addEventListener('click', () => {
        pausedByUser = !video.paused;
        if (pausedByUser) video.pause();
        else play();
      });
    }

    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);

    // Poupa CPU/bateria: o vídeo só corre enquanto o hero está visível.
    if (supportsObserver) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (!pausedByUser) play();
        } else if (!video.paused) {
          video.pause();
        }
      }).observe(video);
    }

    if (typeof reducedMotion.addEventListener === 'function') {
      reducedMotion.addEventListener('change', (event) => {
        if (!event.matches) return;
        pausedByUser = true;
        video.pause();
      });
    }

    sync();
  }

  /* ---------- Trailer: o YouTube só é carregado depois do clique ---------- */
  function initTrailer() {
    const facade = $('[data-trailer]');
    const player = facade && facade.closest('[data-player]');
    if (!facade || !player) return;

    const load = () => {
      if (!facade.isConnected) return;

      const iframe = document.createElement('iframe');
      iframe.className = 'player__iframe';
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(facade.dataset.videoId)}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = 'The Super Mario Bros. Movie: trailer oficial';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      // O YouTube exige o Referer para reproduzir vídeos incorporados.
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';

      player.append(iframe);
      facade.remove();
      iframe.focus({ preventScroll: true });
    };

    facade.addEventListener('click', load);
    $$('[data-play-trailer]').forEach((trigger) => trigger.addEventListener('click', load));
  }

  /* ---------- Contadores dos números do filme ---------- */
  function initCounters() {
    const counters = $$('[data-count-to]');
    if (!counters.length || !supportsObserver || reducedMotion.matches) return;

    const format = (value, decimals) =>
      value.toLocaleString('pt-PT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

    const animate = (element) => {
      const target = Number(element.dataset.countTo);
      const decimals = Number(element.dataset.decimals || 0);
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = format(target * eased, decimals);
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animate(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach((element) => {
      element.textContent = format(0, Number(element.dataset.decimals || 0));
      observer.observe(element);
    });
  }

  /* ---------- Lightbox dos wallpapers ---------- */
  function initLightbox() {
    const dialog = $('[data-lightbox]');
    const triggers = $$('[data-wallpaper]');
    if (!dialog || !triggers.length || typeof dialog.showModal !== 'function') return;

    const image = $('[data-lightbox-image]', dialog);
    const title = $('[data-lightbox-title]', dialog);
    const counter = $('[data-lightbox-counter]', dialog);
    const links = {
      desktop: $('[data-lightbox-desktop]', dialog),
      mobile: $('[data-lightbox-mobile]', dialog),
    };

    const items = triggers.map((trigger) => {
      const card = trigger.closest('.wallpaper');
      return {
        title: trigger.dataset.title,
        desktop: $('[data-download="desktop"]', card),
        mobile: $('[data-download="mobile"]', card),
      };
    });

    let current = 0;

    const show = (index) => {
      current = (index + items.length) % items.length;
      const item = items[current];

      image.src = item.desktop.getAttribute('href');
      image.alt = item.title;
      title.textContent = item.title;
      counter.textContent = `${current + 1} de ${items.length}`;

      ['desktop', 'mobile'].forEach((type) => {
        links[type].href = item[type].getAttribute('href');
        links[type].download = item[type].getAttribute('download');
        links[type].setAttribute('aria-label', item[type].getAttribute('aria-label'));
      });
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        show(index);
        dialog.showModal();
      });
    });

    $('[data-lightbox-prev]', dialog).addEventListener('click', () => show(current - 1));
    $('[data-lightbox-next]', dialog).addEventListener('click', () => show(current + 1));
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });

    // Clique fora da imagem (no fundo escuro) fecha.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  /* ---------- Bilhetes (simulação: não há pagamentos nem dados enviados) ---------- */
  function initTickets() {
    const dialog = $('[data-tickets-dialog]');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const form = $('[data-booking-form]', dialog);
    const daysContainer = $('[data-booking-days]', form);
    const totalOutput = $('[data-booking-total]', form);
    const errorOutput = $('[data-booking-error]', form);
    const success = $('[data-booking-success]', dialog);
    const sessions = $$('input[name="session"]', form);
    const steppers = $$('[data-step]', form);
    const quantities = { adult: form.elements.adult, child: form.elements.child };

    const PRICES = { adult: 7.5, child: 5.5 };
    const MAX_TICKETS = 10;
    const MINUTES_BEFORE_SESSION = 15;
    const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

    const money = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
    const longDate = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

    let days = [];

    const toMinutes = (time) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const isPast = (dayIndex, time) => {
      if (dayIndex !== 0) return false;
      const now = new Date();
      return toMinutes(time) - MINUTES_BEFORE_SESSION <= now.getHours() * 60 + now.getMinutes();
    };

    const selectedDay = () => Number(form.elements.day.value);

    const count = (key) => Number(quantities[key].value) || 0;

    const plural = (amount, one, many) => `${amount} ${amount === 1 ? one : many}`;

    const buildDays = () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() + index);
        return date;
      });

      daysContainer.textContent = '';
      days.forEach((date, index) => {
        const option = document.createElement('label');
        option.className = 'option';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'day';
        input.value = String(index);

        const text = document.createElement('span');
        const detail = document.createElement('small');
        detail.textContent = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
        text.append(index === 0 ? 'Hoje' : index === 1 ? 'Amanhã' : WEEKDAYS[date.getDay()], detail);

        option.append(input, text);
        daysContainer.append(option);
      });

      // Se já não há sessões hoje, o dia de hoje fica indisponível.
      const todayInput = $('input[value="0"]', daysContainer);
      todayInput.disabled = isPast(0, sessions[sessions.length - 1].value);
      $('input:not(:disabled)', daysContainer).checked = true;
    };

    const updateSessions = () => {
      const dayIndex = selectedDay();
      sessions.forEach((input) => {
        input.disabled = isPast(dayIndex, input.value);
        if (input.disabled) input.checked = false;
      });

      if (!sessions.some((input) => input.checked)) {
        const firstAvailable = sessions.find((input) => !input.disabled);
        if (firstAvailable) firstAvailable.checked = true;
      }
    };

    const normalize = (changedKey) => {
      Object.values(quantities).forEach((input) => {
        input.value = String(Math.max(0, Math.min(MAX_TICKETS, Math.floor(Number(input.value) || 0))));
      });

      const otherKey = changedKey === 'adult' ? 'child' : 'adult';
      if (changedKey && count('adult') + count('child') > MAX_TICKETS) {
        quantities[changedKey].value = String(MAX_TICKETS - count(otherKey));
      }
    };

    const updateTotal = () => {
      const adult = count('adult');
      const child = count('child');

      totalOutput.textContent = money.format(adult * PRICES.adult + child * PRICES.child);

      // aria-disabled em vez de disabled: o botão não perde o foco ao chegar ao limite.
      steppers.forEach((button) => {
        const atLimit = Number(button.dataset.step) < 0
          ? count(button.dataset.target) <= 0
          : adult + child >= MAX_TICKETS;
        button.setAttribute('aria-disabled', String(atLimit));
      });

      if (adult + child > 0) errorOutput.textContent = '';
    };

    const bookingCode = () => {
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const values = new Uint32Array(6);
      crypto.getRandomValues(values);
      return `SMB-${Array.from(values, (value) => alphabet[value % alphabet.length]).join('')}`;
    };

    const open = (event) => {
      if (event) event.preventDefault();
      form.reset();
      form.hidden = false;
      success.hidden = true;
      errorOutput.textContent = '';
      buildDays();
      updateSessions();
      normalize();
      updateTotal();
      dialog.showModal();
    };

    form.addEventListener('click', (event) => {
      const button = event.target.closest('[data-step]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const key = button.dataset.target;
      quantities[key].value = String(count(key) + Number(button.dataset.step));
      normalize(key);
      updateTotal();
    });

    form.addEventListener('input', (event) => {
      if (!(event.target.name in quantities)) return;
      normalize(event.target.name);
      updateTotal();
    });

    form.addEventListener('change', (event) => {
      if (event.target.name === 'day') updateSessions();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      updateSessions();

      const adult = count('adult');
      const child = count('child');
      const session = sessions.find((input) => input.checked);

      if (adult + child === 0) {
        errorOutput.textContent = 'Escolhe pelo menos um bilhete.';
        return;
      }

      if (!session) {
        errorOutput.textContent = 'Já não há sessões disponíveis neste dia. Escolhe outro dia.';
        return;
      }

      $('[data-success-day]', success).textContent = capitalize(longDate.format(days[selectedDay()]));
      $('[data-success-session]', success).textContent = session.value;
      $('[data-success-tickets]', success).textContent = [
        adult && plural(adult, 'normal', 'normais'),
        child && plural(child, 'criança', 'crianças'),
      ].filter(Boolean).join(' + ');
      $('[data-success-total]', success).textContent = money.format(adult * PRICES.adult + child * PRICES.child);
      $('[data-success-code]', success).textContent = bookingCode();

      form.hidden = true;
      success.hidden = false;
      $('[data-success-title]', success).focus();
    });

    $$('[data-open-tickets]').forEach((trigger) => trigger.addEventListener('click', open));
    $$('[data-close]', dialog).forEach((button) => button.addEventListener('click', () => dialog.close()));

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  /* ---------- Ano no rodapé ---------- */
  function initYear() {
    const year = String(new Date().getFullYear());
    $$('[data-year]').forEach((element) => { element.textContent = year; });
  }

  // Cada funcionalidade arranca isolada: um erro numa não desliga as outras.
  [
    initScrollUI,
    initMenu,
    initActiveLinks,
    initReveal,
    initHeroVideo,
    initTrailer,
    initCounters,
    initLightbox,
    initTickets,
    initYear,
  ].forEach((init) => {
    try {
      init();
    } catch (error) {
      console.error(error);
    }
  });
})();
