// script.js — portfolio interactions & animations
document.addEventListener('DOMContentLoaded', () => {
  /* basic selectors */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  // PRELOADER
  const pre = $('#preloader');
  window.addEventListener('load', () => { if (pre) pre.style.display = 'none'; });

  // MOBILE NAV
  const burger = $('#burger'), nav = $('#nav');
  burger && burger.addEventListener('click', () => { nav.classList.toggle('open'); burger.classList.toggle('active'); });

  // SCROLLSPY & sticky active link
  const links = $$('.nav-link');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const onScrollSpy = () => {
    const pos = window.scrollY + 160;
    sections.forEach(sec => {
      const top = sec.offsetTop, bottom = top + sec.offsetHeight;
      const id = sec.id;
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (!link) return;
      link.classList.toggle('active', pos >= top && pos < bottom);
    });
    // back to top control
    const backTop = $('#backTop');
    if (backTop) backTop.style.opacity = (window.scrollY > 600) ? 1 : 0;
  };
  window.addEventListener('scroll', onScrollSpy);
  onScrollSpy();

  // THEME TOGGLE (localStorage)
  const themeToggle = $('#themeToggle');
  const THEME_KEY = 'uk_theme_v1';
  const applyTheme = (t) => {
    document.body.classList.remove('theme-light','theme-dark');
    if (t === 'light') document.body.classList.add('theme-light');
    if (t === 'dark') document.body.classList.add('theme-dark');
    localStorage.setItem(THEME_KEY, t);
    if (themeToggle) themeToggle.innerHTML = t === 'dark' ? "<i class='bx bx-sun'></i>" : "<i class='bx bx-moon'></i>";
  };
  let saved = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(saved);
  themeToggle && themeToggle.addEventListener('click', () => { saved = (localStorage.getItem(THEME_KEY) === 'dark') ? 'light' : 'dark'; applyTheme(saved); });

  // TYPED (try Typed.js, fallback)
  (function initTyped(){
    const el = $('.typed-lines');
    if (!el) return;
    const phrases = JSON.parse(el.getAttribute('data-phrases') || '[]');
    if (window.Typed) {
      new Typed(el, { strings: phrases, typeSpeed:70, backSpeed:40, backDelay:1200, loop:true });
    } else {
      // simple fallback
      let i=0,j=0,dir=1;
      setInterval(()=> {
        const word = phrases[i]||'';
        j += dir;
        el.textContent = word.slice(0,j);
        if (j === word.length + 10) dir = -1;
        if (j === 0) { dir = 1; i = (i+1)%phrases.length; }
      }, 80);
    }
  })();

  // COUNTERS
  const counters = $$('.count');
  const countersIO = new IntersectionObserver((entries, obs) => {
    entries.forEach(ent => {
      if (!ent.isIntersecting) return;
      const el = ent.target; const target = +el.dataset.target || 0;
      let start = null;
      const dur = 1400;
      const step = (t) => {
        if (!start) start = t;
        const p = Math.min((t-start)/dur,1);
        el.textContent = Math.floor(p * target);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, {threshold:0.4});
  counters.forEach(c => countersIO.observe(c));

  // PORTFOLIO FILTER
  const filterBtns = $$('.filter-btn');
  const items = $$('.portfolio-item');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      items.forEach(it => { it.style.display = (f === 'all' || it.dataset.cat === f) ? 'block' : 'none'; });
    });
  });

  // LIGHTBOX
  const dialog = $('#lightbox'), lbImg = $('#lightboxImg'), lbTitle = $('#lbTitle'), lbDesc = $('#lbDesc');
  items.forEach(it => {
    it.addEventListener('click', () => {
      const img = it.dataset.img || it.querySelector('img').src;
      lbImg.src = img; lbTitle.textContent = it.dataset.title || ''; lbDesc.textContent = it.dataset.desc || '';
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
      else if (dialog) dialog.classList.add('open');
    });
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]') || e.target === dialog) {
      if (dialog && typeof dialog.close === 'function') dialog.close();
      else if (dialog) dialog.classList.remove('open');
    }
  });

  // SCROLL REVEAL (use ScrollReveal if available)
  (function reveal(){
    const targets = document.querySelectorAll('.section, .card, .portfolio-item, .entry-card, .hero-right, .about-media img');
    if (window.ScrollReveal) {
      ScrollReveal().reveal(targets, { distance:'30px', duration:800, easing:'ease', interval:80, origin:'bottom' });
    } else {
      targets.forEach(t => {
        t.style.opacity = 0; t.style.transform = 'translateY(16px)';
        const io = new IntersectionObserver((ents,obs)=> {
          ents.forEach(en => {
            if (!en.isIntersecting) return;
            en.target.style.transition = 'opacity .8s ease, transform .8s ease';
            en.target.style.opacity = 1; en.target.style.transform = 'none';
            obs.unobserve(en.target);
          });
        }, {threshold:0.12});
        io.observe(t);
      });
    }
  })();

  // TESTIMONIAL slider (simple)
  (function slider(){
    const slider = $('#testSlider'); if(!slider) return;
    let i = 0; const slides = Array.from(slider.children);
    slides.forEach((s,idx) => s.style.transform = `translateX(${idx*100}%)`);
    setInterval(()=> { i = (i+1)%slides.length; slides.forEach((s,idx) => s.style.transform = `translateX(${(idx-i)*100}%)`); }, 4500);
  })();

  // FORM: basic validation + simulated send
  const form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      if (!form.checkValidity()) { status.textContent = 'Please fill required fields.'; status.style.color = '#ffb3b3'; return; }
      status.textContent = 'Sending…'; status.style.color = '#ffd580';
      setTimeout(()=> { status.textContent = 'Thanks — message sent! I will reply shortly.'; status.style.color = '#9fffd8'; form.reset(); }, 1200);
    });
  }

  // REVEAL ambient lights intensity on scroll (subtle)
  const lights = $$('.ambient-lights .light');
  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    lights.forEach((l, idx) => {
      l.style.opacity = (0.12 + Math.min(0.7, s / (1200 + idx*200)));
    });
  });

  // YEAR
  const yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  // SIMPLE accessibility: close nav on link click
  $$('.nav-link').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Keyboard escape closes dialog
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dialog && typeof dialog.close === 'function') dialog.close();
      if (nav) nav.classList.remove('open');
    }
  });

});
