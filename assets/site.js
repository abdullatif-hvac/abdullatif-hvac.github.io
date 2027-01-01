document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// phone menu
const menu = $('.menu'), nav = $('#nav');
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

// system tabs
const tabs = $$('[role=tab]');
const pick = (t, focus) => {
  tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  if (focus) t.focus();
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(t));
  t.addEventListener('keydown', e => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n !== undefined) { e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true); }
  });
});
if (tabs.length) pick(tabs[0]);

// drawing viewer
const zooms = $$('.zoom');
if (zooms.length && window.HTMLDialogElement) {
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'dt');
  d.innerHTML = '<div class="bar"><b id="dt"></b><a>PDF</a><button type="button" class="z">Zoom in</button><button type="button" class="x">Close</button></div><div class="view"><img alt=""></div>';
  document.body.append(d);
  const view = $('.view', d), img = $('img', d), z = $('.z', d);
  const big = (on, fx = .3, fy = .4) => {
    view.classList.toggle('big', on); z.textContent = on ? 'Fit to screen' : 'Zoom in';
    if (on) { view.scrollLeft = view.scrollWidth * fx - view.clientWidth / 2; view.scrollTop = view.scrollHeight * fy - view.clientHeight / 2; }
  };
  zooms.forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    img.src = a.href; img.alt = a.dataset.t; $('b', d).textContent = a.dataset.t; $('a', d).href = a.dataset.pdf;
    big(false); d.showModal(); document.body.style.overflow = 'hidden';
  }));
  z.addEventListener('click', () => big(!view.classList.contains('big')));
  img.addEventListener('click', e => { const r = img.getBoundingClientRect(); big(!view.classList.contains('big'), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  $('.x', d).addEventListener('click', () => d.close());
  d.addEventListener('close', () => { document.body.style.overflow = ''; });
}

// highlight the current section
const links = $$('.toc a');
if (links.length && window.IntersectionObserver) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.hash === '#' + e.target.id)); }), { rootMargin: '-25% 0px -70% 0px' });
  links.forEach(l => { const s = $(l.hash); if (s) io.observe(s); });
}

// wide tables and figures: keyboard scrolling and a hint, only where they really scroll
const boxes = $$('.tw').map(b => { const h = document.createElement('p'); h.className = 'hint'; h.hidden = true; h.textContent = 'Scroll sideways to see the rest.'; b.after(h); return [b, h]; });
const fit = () => boxes.forEach(([b, h]) => { if (!b.clientWidth) return; const s = b.scrollWidth > b.clientWidth + 2; h.hidden = !s; if (s) b.tabIndex = 0; else b.removeAttribute('tabindex'); });
if (window.ResizeObserver) { const ro = new ResizeObserver(fit); boxes.forEach(([b]) => ro.observe(b)); }
addEventListener('load', fit); fit();

// print with every schedule open
let shut = [];
addEventListener('beforeprint', () => { shut = $$('details:not([open])'); shut.forEach(d => { d.open = true; }); });
addEventListener('afterprint', () => shut.forEach(d => { d.open = false; }));
