document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const nav = document.querySelector('.site-nav');
  const button = document.querySelector('.menu-button');
  const sections = [...document.querySelectorAll('main section[id]')];

  // ---- Build the menu from the sections ----
  sections.forEach(s => {
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.textContent = s.querySelector('h2')?.textContent || s.id;
    nav.appendChild(a);
  });

  // ---- Side-by-side rows: exact widths in proportion, so heights match ----
  document.querySelectorAll('.row').forEach(row => {
    const kids = [...row.children];
    const ratios = kids.map(el => {
      const m = el.matches('img, video') ? el : el.querySelector('img, video');
      const w = +m?.getAttribute('width'), h = +m?.getAttribute('height');
      return w && h ? w / h : 1;
    });
    const total = ratios.reduce((a, b) => a + b, 0);
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const gaps = gap * (kids.length - 1);
    kids.forEach((el, i) => {
      const share = ratios[i] / total;
      el.style.width = `calc(${(share * 100).toFixed(3)}% - ${(gaps * share).toFixed(2)}px)`;
    });
  });

  // ---- Hamburger (phones) ----
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', open);
  };
  button.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

  // ---- Highlight the current section in the desktop menu ----
  const links = [...nav.querySelectorAll('a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => spy.observe(s));

  // ---- Looping (autoplay) videos only run while on screen;
  //      videos with controls pause when scrolled away ----
  const vids = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (v.autoplay) e.isIntersecting ? v.play().catch(() => {}) : v.pause();
      else if (!e.isIntersecting && !v.paused) v.pause();
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('video').forEach(v => vids.observe(v));

  // ---- Tap to enlarge ----
  // Any image in a figure enlarges, unless it's inside a link or has class="no-zoom"
  const box = document.querySelector('.lightbox');
  const boxImg = box.querySelector('img');
  document.querySelectorAll('figure img').forEach(img => {
    if (img.closest('a') || img.classList.contains('no-zoom')) return;
    img.classList.add('zoomable');
    img.addEventListener('click', () => {
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      box.hidden = false;
      body.style.overflow = 'hidden';
    });
  });
  const close = () => { box.hidden = true; body.style.overflow = ''; boxImg.src = ''; };
  box.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); setMenu(false); } });
});
