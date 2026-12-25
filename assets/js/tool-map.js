/* Tool landing pages. Keep every link in the document for readers without JS. */
(function () {
  'use strict';
  const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  const board = document.querySelector('.tm-board');
  const hash = () => location.hash.slice(1);
  if (!board) {
    // Older versions linked to sections inside the tools catalogue.
    const cards = Array.from(document.querySelectorAll('.tool-card[id]'));
    function oldAddress() {
      const card = cards.find(el => el.id === hash());
      if (card) location.replace(card.href);
      else if (['read', 'viewer', 'recover', 'ref', 'hunt', 'graph'].includes(hash())) {
        location.replace('/' + lang + '/tools/masstin/' + location.hash);
      }
    }
    oldAddress();
    window.addEventListener('hashchange', oldAddress);
    return;
  }

  const map = board.closest('.tm-map');
  const video = document.querySelector('.tm-hero video');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && !(navigator.connection && navigator.connection.saveData) &&
      'IntersectionObserver' in window) {
    let resume = true;
    const play = () => video.play().catch(() => { /* Native controls remain available. */ });
    const observer = new IntersectionObserver(entries => {
      const visible = entries[0].intersectionRatio >= 0.3;
      if (visible && resume && !reduced.matches) play();
      if (!visible && !document.fullscreenElement && document.pictureInPictureElement !== video) {
        resume = !video.paused || video.currentTime === 0;
        video.pause();
      }
    }, { threshold: 0.3 });
    observer.observe(video);
  }

  const masstin = !!map.closest('.tm-masstin');
  const find = map.querySelector('input');
  const pager = board.querySelector('.tm-pager');
  const output = pager.querySelector('output');
  const prev = pager.querySelector('[data-step="-1"]');
  const next = pager.querySelector('[data-step="1"]');
  const root = board.querySelector('.tm-root');
  const wires = board.querySelector('.tm-connectors');
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const topics = Array.from(board.querySelectorAll('.tm-topic')).map(button => {
    const id = button.dataset.group;
    const panel = document.getElementById(id);
    return { id, button, panel, links: Array.from(panel.querySelectorAll('.tm-leaf')) };
  });
  const all = topics.flatMap(topic => topic.links);
  const index = new Map(all.map(link => [link, normalize([
    link.textContent, link.dataset.search || '', link.pathname.split('/').filter(Boolean).pop(),
    link.closest('.tm-group').querySelector('h3').textContent
  ].join(' '))]));
  const perPage = 6;
  let active = topics[0], page = 0, visible = new Set();

  function connect(from, to, lit) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const origin = wires.getBoundingClientRect();
    if (!a.width || !b.width || !origin.width) return;
    const x = a.right - origin.left, y = a.top + a.height/2 - origin.top;
    const end = b.left - origin.left, bottom = b.top + b.height/2 - origin.top;
    const bend = (end - x) * 0.57;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', 'M' + x + ' ' + y + ' C' + (x+bend) + ' ' + y + ' ' +
      (end-bend) + ' ' + bottom + ' ' + end + ' ' + bottom);
    line.setAttribute('class', lit ? 'tm-wire tm-selected' : 'tm-wire');
    wires.appendChild(line);
    if (lit) {
      const pulse = line.cloneNode(false);
      pulse.setAttribute('pathLength', '100');
      pulse.setAttribute('class', 'tm-wire tm-dash');
      wires.appendChild(pulse);
    }
  }

  function draw() {
    wires.replaceChildren();
    if (!wires.clientWidth) return;
    for (const topic of topics) {
      const shown = topic.links.filter(link => visible.has(link));
      connect(root, topic.button, shown.length > 0);
      for (const link of shown) connect(topic.button, link, true);
    }
  }

  function render() {
    const query = normalize(find.value).trim();
    const terms = query.split(/\s+/).map(term =>
      term.replace(/^(windows:persistence:|linux:)(?:(?:deleted|carved|previous_version|logged|removed_since_vss):)+(?=.)/, '$1'));
    const matches = query ? all.filter(link => {
      const text = index.get(link);
      return terms.every(t => masstin && /^\d+$/.test(t)
        ? text.split(/[\s:-]+/).includes(t) : text.includes(t));
    }) : active.links;
    const last = Math.max(0, Math.ceil(matches.length / perPage) - 1);
    page = Math.max(0, Math.min(last, page));
    const start = page * perPage;
    visible = new Set(matches.slice(start, start + perPage));
    for (const topic of topics) {
      const current = !query && topic === active;
      if (current) topic.button.setAttribute('aria-current', 'location');
      else topic.button.removeAttribute('aria-current');
      topic.button.querySelector('small').textContent = topic.links.length;
      topic.panel.hidden = !topic.links.some(link => visible.has(link));
      for (const link of topic.links) link.hidden = !visible.has(link);
    }
    board.querySelector('.tm-empty').hidden = !!matches.length;
    const alternate = document.querySelector('.lang-switch a');
    if (alternate) alternate.hash = hash();
    pager.hidden = !last && !query;
    prev.hidden = next.hidden = !last;
    prev.disabled = page === 0;
    next.disabled = page === last;
    output.textContent = matches.length ? (start+1) + '–' + (start+visible.size) + ' / ' + matches.length : '0';
    draw();
  }

  function address() {
    const fragment = active.id + (page ? '/' + (page+1) : '');
    if (hash() !== fragment) history.pushState(null, '', '#' + fragment);
  }
  function restore() {
    const [id, number] = hash().split('/');
    active = topics.find(topic => topic.id === id) || topics[0];
    page = (Number.parseInt(number, 10) || 1) - 1;
    find.value = '';
    render();
  }
  function showResults() {
    const box = map.getBoundingClientRect();
    if (box.top < 64 || box.bottom > window.innerHeight) map.scrollIntoView({block:'start'});
  }
  for (const topic of topics) {
    topic.button.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      active = topic;
      page = 0;
      find.value = '';
      address();
      render();
      showResults();
    });
  }
  for (const control of [prev,next]) {
    control.addEventListener('click', () => {
      page += Number(control.dataset.step);
      if (!find.value.trim()) address();
      render();
      showResults();
    });
  }
  find.addEventListener('input', () => {
    page = 0;
    if (!find.value.trim()) restore();
    else render();
  });
  find.addEventListener('keydown', event => {
    if (event.key === 'Enter' && visible.size === 1) {
      event.preventDefault();
      visible.values().next().value.click();
    }
  });
  window.addEventListener('hashchange', restore);
  board.classList.add('ready');
  map.querySelector('.tm-find').hidden = false;
  restore();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(draw);
    observer.observe(board);
    observer.observe(board.querySelector('.tm-results'));
    observer.observe(board.querySelector('.tm-topics'));
  } else window.addEventListener('resize', draw);
  if (document.fonts) document.fonts.ready.then(draw);
  if (topics.some(t => t.id === hash().split('/')[0])) {
    window.addEventListener('load', () => map.scrollIntoView({behavior:'instant',block:'start'}), {once:true});
  }
})();
