// Cookie choice. Google Maps is the only optional item, and it is not loaded until the visitor agrees.
(() => {
  const KEY = 'liqwid_consent';
  const banner = document.getElementById('consent');
  const maps = [...document.querySelectorAll('.map-consent')];
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = value => { try { localStorage.setItem(KEY, value); } catch { /* private window: the choice lasts for this page only */ } };

  function load(map) {
    if (map.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = map.dataset.src;
    frame.title = 'Map showing the Liqwid Auto workshop';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    map.querySelector('.map-placeholder').hidden = true;
    map.append(frame);
  }
  function unload(map) {
    map.querySelector('iframe')?.remove();
    map.querySelector('.map-placeholder').hidden = false;
  }
  function choose(value) {
    save(value);
    maps.forEach(value === 'yes' ? load : unload);
    if (banner) banner.hidden = true;
    document.body.classList.remove('asking');
  }
  function ask() {
    if (!banner) return;
    banner.hidden = false;
    document.body.classList.add('asking');
  }

  banner?.querySelectorAll('[data-consent]').forEach(button => button.addEventListener('click', () => choose(button.dataset.consent)));
  document.getElementById('cookieSettings')?.addEventListener('click', ask);
  maps.forEach(map => map.querySelector('[data-show-map]').addEventListener('click', () => choose('yes')));

  const choice = read();
  if (choice === 'yes') maps.forEach(load);
  if (choice !== 'yes' && choice !== 'no') ask();
})();
