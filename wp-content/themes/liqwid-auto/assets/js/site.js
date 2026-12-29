// Shared behaviour: the sliding menu pill, pointer highlights, tilt and button ripples.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('.nav');
  const pill = nav.querySelector('.nav-pill');
  const links = [...nav.querySelectorAll('.nav-link')];
  const current = links.find(a => a.getAttribute('aria-current') === 'page');

  function movePill(link) {
    if (!link) { pill.style.width = '0'; links.forEach(a => a.classList.remove('lit')); return; }
    const box = link.getBoundingClientRect(), base = nav.getBoundingClientRect();
    pill.style.width = box.width + 'px';
    pill.style.transform = `translateX(${box.left - base.left - nav.clientLeft}px)`;
    links.forEach(a => a.classList.toggle('lit', a === link));
  }
  links.forEach(a => {
    a.addEventListener('pointerenter', () => movePill(a));
    a.addEventListener('focus', () => movePill(a));
  });
  nav.addEventListener('pointerleave', () => movePill(current));
  addEventListener('resize', () => movePill(current));
  document.fonts.ready.then(() => movePill(current));
  movePill(current);

  document.addEventListener('pointermove', e => {
    const lit = e.target.closest?.('.glass, .btn, .tile');
    if (lit) {
      const r = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', e.clientX - r.left + 'px');
      lit.style.setProperty('--my', e.clientY - r.top + 'px');
    }
    if (calm || e.pointerType !== 'mouse') return;
    const card = e.target.closest?.('.tilt');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      card.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
    }
  }, { passive: true });

  document.addEventListener('pointerout', e => {
    const card = e.target.closest?.('.tilt');
    if (card && !card.contains(e.relatedTarget)) { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); }
  });

  document.addEventListener('pointerdown', e => {
    const btn = e.target.closest?.('.btn');
    if (!btn || calm) return;
    const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.append(dot);
    setTimeout(() => dot.remove(), 700);
  });

  // Process arrows and reason cards appear one after another when they scroll into view.
  if (!calm) document.querySelectorAll('.flow, .why-grid').forEach(group => {
    new IntersectionObserver((entries, watcher) => {
      if (entries.some(e => e.isIntersecting)) { group.classList.add('play'); watcher.disconnect(); }
    }, { threshold: .15 }).observe(group);
  });
})();
