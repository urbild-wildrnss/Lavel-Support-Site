// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const links = document.querySelector('.links');
if (menuBtn && links) {
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }));
}

// Highlight the in-page nav link for the section in view
const sectionLinks = [...document.querySelectorAll('.links a[href^="#"]')];
if (sectionLinks.length && 'IntersectionObserver' in window) {
  const map = new Map(sectionLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        sectionLinks.forEach(a => a.classList.remove('is-active'));
        const a = map.get(e.target.id);
        if (a) a.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

// Service tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', e => {
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    next.focus(); select(next);
  });
});
function select(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    panel.hidden = !on;
    if (on) { panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter'); }
  });
}

// Tool filter
const filterBtns = [...document.querySelectorAll('.tool-filter button')];
const tools = [...document.querySelectorAll('.tool')];
filterBtns.forEach(btn => btn.addEventListener('click', () => {
  filterBtns.forEach(b => b.setAttribute('aria-pressed', b === btn));
  const cat = btn.dataset.cat;
  tools.forEach(t => t.classList.toggle('dim', cat !== 'all' && t.dataset.cat !== cat));
}));

// Count-up numbers
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nums = document.querySelectorAll('.num[data-to]');
if (nums.length && !reduce && 'IntersectionObserver' in window) {
  const io2 = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io2.unobserve(e.target);
      const el = e.target, to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
      const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
      const start = performance.now(), dur = 1400;
      const tick = now => {
        const p = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + (to * eased).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .6 });
  nums.forEach(n => io2.observe(n));
}
