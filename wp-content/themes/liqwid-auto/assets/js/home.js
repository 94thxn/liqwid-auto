// Home, GitHub copy: the company's own photograph of each body arrives in the place where it works.
(() => {
  const scene = document.getElementById('scene');
  if (!scene) return;
  const designs = window.LIQWID_FLEET || {};
  const images = scene.dataset.images;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // design code, then the place it works in: a whole picture, or a number from the landscape pictures
  const fleet = [
    ['B02', 'school-gate'], // 33-seater school bus
    ['B06', 'stage'],       // 33-seater matatu
    ['T01', 7],             // tipper: quarry
    ['T02', 1],             // high-sided cargo: banana farm
    ['T04', 3],             // enclosed cargo: port
    ['T05', 4],             // water tanker: farm water towers
    ['T06', 5],             // refrigerated body: flower farm
    ['T07', 'reserve'],     // livestock carrier: game reserve
    ['T08', 2, 'parked'],   // mobile workshop: highway, standing with its side open
    ['T09', 8],             // garbage compactor: town estate
  ].filter(([code]) => designs[code]);
  if (!fleet.length) return;

  const city = scene.querySelector('.city'), drive = scene.querySelector('.drive');
  const bar = document.getElementById('driveBar'), link = document.getElementById('driveName');
  const dots = bar.querySelector('.drive-dots'), pause = document.getElementById('drivePause');
  const picture = code => `${images}cut-${code}.webp`;
  const place = where => typeof where === 'string' ? where : 'land' + Math.floor(where / 3);
  let index = 0, stopped = calm, timer;

  function landscape(where) {
    const layer = document.createElement('div');
    layer.className = 'panorama' + (typeof where === 'string' ? '' : ' strip');
    layer.style.setProperty('--land', `url("${images}${place(where)}.webp")`);
    if (typeof where === 'number') layer.style.setProperty('--horizon', ['0.35%', '50%', '99.65%'][where % 3]);
    return layer;
  }

  function vehicle(code, parked) {
    const body = new Image();
    body.className = 'vehicle' + (parked ? ' parked' : '');
    body.alt = '';
    body.src = picture(code);
    return body;
  }

  function schedule() {
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(() => move(index + 1), 7600);
  }

  function move(n) {
    index = (n + fleet.length) % fleet.length;
    const [code, where, parked] = fleet[index], design = designs[code];
    drive.querySelectorAll('.vehicle').forEach(old => {
      if (stopped || old.classList.contains('leaving')) return old.remove();
      old.classList.add('leaving');
      setTimeout(() => old.remove(), 570);
    });
    const scenes = [...city.children];
    setTimeout(() => scenes.forEach(s => s.remove()), 600);
    city.append(landscape(where));
    drive.append(vehicle(code, parked));
    drive.setAttribute('aria-label', design.name);
    link.querySelector('strong').textContent = design.name;
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', i === index));
    const [nextCode, nextWhere] = fleet[(index + 1) % fleet.length];
    for (const src of [picture(nextCode), `${images}${place(nextWhere)}.webp`]) new Image().src = src;
    schedule();
  }

  function playback() {
    scene.classList.toggle('stopped', stopped);
    pause.querySelector('use').setAttribute('href', stopped ? '#i-play' : '#i-pause');
    pause.setAttribute('aria-label', stopped ? 'Play' : 'Pause');
    schedule();
  }

  fleet.forEach(([code], i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show ' + designs[code].name);
    dot.addEventListener('click', () => move(i));
    dots.append(dot);
  });
  document.getElementById('drivePrev').addEventListener('click', () => move(index - 1));
  document.getElementById('driveNext').addEventListener('click', () => move(index + 1));
  pause.addEventListener('click', () => { stopped = !stopped; playback(); });
  document.addEventListener('visibilitychange', schedule);

  let touchX = null;
  scene.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  scene.addEventListener('touchend', e => {
    const moved = e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 45) move(index + (moved < 0 ? 1 : -1));
  });

  // keep each photo below the signs in the picture behind it
  function fit() {
    const width = scene.clientWidth;
    drive.style.height = Math.min(city.clientHeight * .72, scene.clientHeight * .8) + 'px';
    drive.style.width = width * (width < 700 ? .92 : width < 1000 ? .7 : .42) + 'px';
  }
  new ResizeObserver(fit).observe(scene);

  bar.hidden = false;
  playback();
  move(0);
})();
