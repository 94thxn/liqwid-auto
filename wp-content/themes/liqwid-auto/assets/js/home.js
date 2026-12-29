// Home: Liqwid's bodies driving through different places in Kenya, one after another.
// The vehicles and scenery come from the company's previous website.
(() => {
  const scene = document.getElementById('scene');
  if (!scene) return;
  const designs = window.LIQWID_FLEET || {};
  const images = scene.dataset.images;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // design code, top and bottom of its row in the vehicle picture, wheel centres and radius,
  // picture name, number of its landscape
  const fleet = [
    ['T01', 0, 220, [[122.5, 181, 31], [393, 180, 31], [479, 180, 31]], 'fleet', 0],
    ['T07', 201, 386, [[160, 357, 24], [417, 356, 24]], 'utility', 6],
    ['T05', 222, 437, [[118, 400, 29], [398, 400, 31], [480, 400, 30]], 'fleet', 4],
    ['B02', 441, 600, [[108, 579, 19], [410, 579, 19]], 'fleet', 10],
    ['T02', 0, 205, [[169, 172, 26], [419, 173, 27]], 'cargo', 1],
    ['T03', 207, 394, [[136, 361, 26], [377, 360, 27], [450, 360, 27]], 'cargo', 2],
    ['T04', 398, 600, [[151, 570, 25], [385, 569, 24]], 'cargo', 3],
    ['T06', 0, 198, [[161, 169, 23], [413, 169, 23]], 'utility', 5],
    ['T08', 389, 592, [[149, 560, 24], [418, 560, 24]], 'utility', 7],
    ['T09', 0, 201, [[155, 169, 25], [359, 167, 26], [432, 167, 26]], 'service', 8],
  ].filter(([code]) => designs[code]);
  if (!fleet.length) return;

  const city = scene.querySelector('.city'), drive = scene.querySelector('.drive');
  const bar = document.getElementById('driveBar'), link = document.getElementById('driveName');
  const dots = bar.querySelector('.drive-dots'), pause = document.getElementById('drivePause');
  const url = file => `url("${images}${file}.webp")`;
  const land = number => number === 10 ? 'road' : 'land' + Math.floor(number / 3);
  let index = 0, stopped = calm, timer;

  function landscape(number) {
    const layer = document.createElement('div');
    layer.className = 'panorama' + (number === 10 ? ' school' : '');
    layer.style.setProperty('--land', url(land(number)));
    layer.style.setProperty('--horizon', ['0.35%', '50%', '99.65%'][number % 3]);
    layer.innerHTML = '<div class="track"><i></i><i></i><i></i></div><div class="track foreground"><i></i><i></i><i></i></div>';
    return layer;
  }

  function vehicle([, top, end, axles, sheet]) {
    const body = document.createElement('span'), height = end - top;
    body.className = 'vehicle';
    body.style.setProperty('--truck', url(sheet));
    body.style.aspectRatio = '600/' + height;
    body.style.backgroundPosition = 'center ' + (100 * top / (600 - height)) + '%';
    for (const [x, y, r] of axles) {
      const wheel = document.createElement('span'), shade = document.createElement('span');
      shade.className = 'scene-contact';
      shade.style.left = x / 6 - 9 + '%';
      wheel.className = 'wheel';
      wheel.style.cssText = `left:${(x - r) / 6}%;top:${100 * (y - r - top) / height}%;width:${r / 3}%;background-size:${30000 / r}% auto;background-position:${100 * (x - r) / (600 - 2 * r)}% ${100 * (y - r) / (600 - 2 * r)}%`;
      body.append(shade, wheel);
    }
    return body;
  }

  function schedule() {
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(() => move(index + 1), 7600);
  }

  function move(n) {
    index = (n + fleet.length) % fleet.length;
    const entry = fleet[index], [code, , , , , number] = entry, design = designs[code];
    drive.querySelectorAll('.vehicle').forEach(old => {
      if (stopped || old.classList.contains('leaving')) return old.remove();
      old.classList.add('leaving');
      setTimeout(() => old.remove(), 570);
    });
    const scenes = [...city.children];
    setTimeout(() => scenes.forEach(s => s.remove()), 600);
    city.append(landscape(number));
    drive.append(vehicle(entry));
    drive.setAttribute('aria-label', design.name);
    link.querySelector('strong').textContent = design.name;
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', i === index));
    const next = fleet[(index + 1) % fleet.length];
    for (const file of [next[4], land(next[5])]) new Image().src = `${images}${file}.webp`;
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

  // size the vehicle to the space, so a tall tipper never reaches the button on a short screen
  function fit() {
    const share = scene.clientWidth < 700 ? .98 : scene.clientWidth < 1000 ? .75 : .55;
    drive.style.width = Math.min(scene.clientWidth * share, scene.clientHeight * 2.3) + 'px';
  }
  new ResizeObserver(fit).observe(scene);

  bar.hidden = false;
  playback();
  move(0);
})();
