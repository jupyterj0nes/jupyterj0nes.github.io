(function () {
  'use strict';
  const es = document.documentElement.lang === 'es';
  const film = document.querySelector('#ca-film');
  if (film) {
    const chapters = [...document.querySelectorAll('.ca-chapters [data-at]')];
    chapters.forEach(a => a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      film.currentTime = Number(a.dataset.at) + 0.04;
      film.play().catch(() => film.focus());
    }));
    film.addEventListener('timeupdate', () => {
      const current = chapters.filter(a => +a.dataset.at <= film.currentTime).pop();
      chapters.forEach(a => a === current ? a.setAttribute('aria-current', 'time') : a.removeAttribute('aria-current'));
    });
  }
  document.querySelectorAll('[data-gif]').forEach(a => {
    const img = a.closest('figure').querySelector('img');
    const still = img.src, name = a.textContent;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const play = img.src === still;
      img.src = play ? a.href : still;
      a.textContent = play ? (es ? 'Detener GIF' : 'Stop GIF') : name;
    });
  });
  const panel = document.querySelector('[data-ca-index]');
  if (!panel) return;
  const query = panel.querySelector('input');
  const elements = [...panel.querySelectorAll('[data-os]')];
  const buttons = [...panel.querySelectorAll('button')];
  const count = panel.querySelector('output');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let platform = 'all';
  function update() {
    const words = normalize(query.value).trim().split(/\s+/);
    let shown = 0;
    elements.forEach(a => {
      const haystack = normalize(a.textContent + ' ' + a.dataset.key + ' ' + a.dataset.os);
      a.hidden = !(platform === 'all' || platform === a.dataset.os) || !words.every(w => haystack.includes(w));
      if (!a.hidden) shown++;
    });
    count.textContent = shown ? shown + ' / ' + elements.length :
      (es ? 'Sin resultados. Prueba otro término o cambia de sistema.' : 'No results. Try another term or select a different system.');
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    platform = b.value;
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    update();
  }));
  panel.querySelector('fieldset').hidden = false;
  query.addEventListener('input', update);
  update();
})();
