(() => { const code = new URLSearchParams(location.search).get('body'), list = document.getElementById('model');
  if (list && [...list.options].some(o => o.value === code)) list.value = code; })();
// The quote form: opens WhatsApp with the message filled in. Nothing is stored or sent from this page.
(() => {
  const form = document.getElementById('quoteForm');
  if (!form) return;
  const models = window.MODELS || [];
  const select = document.getElementById('model');
  const byCode = code => models.find(m => m.code === code);
  function message() {
    const data = new FormData(form), m = byCode(data.get('model'));
    return ['Hello Liqwid Auto, ' + (m ? `please quote for ${m.code} – ${m.name}.` : 'please help me choose a vehicle body.'),
      data.get('chassis').trim() && 'Chassis: ' + data.get('chassis').trim(),
      data.get('details').trim()].filter(Boolean).join('\n');
  }
  function refresh() {
    const m = byCode(select.value);
    form.elements.details.placeholder = m ? m.ask : 'What will you carry, where and how often?';
  }
  form.addEventListener('input', refresh);
  form.addEventListener('submit', e => {
    e.preventDefault();
    window.open(`https://wa.me/${new FormData(form).get('phone')}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
  });
  refresh();
})();
