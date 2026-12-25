/* The atlas of persistence: every place faramir looks, drawn as a map of
   groups around the machine. Data comes with the page (figure.atlas). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var COLOR = {
    autostart: '#e3a44f', logon: '#ef7d6b', services: '#5bb8f5', dll: '#a78bfa', debug: '#f5d565', shell: '#4fd1b5', apps: '#f29bd0',
    lboot: '#8bd46e', lsched: '#c7e36b', laccess: '#5fd0c5', ltools: '#9fb4ff', gone: '#bfe3ff'
  };
  var OS_COLOR = { windows: '#5bb8f5', linux: '#8bd46e', both: '#bfe3ff' };
  var T = {
    en: {
      all: 'Everything', windows: 'Windows', linux: 'Linux', search: 'Search: run, com, cron, T1546…', places: 'place(s)',
      core1: 'what starts', core2: 'by itself', osw: 'WINDOWS', osl: 'LINUX', osg: 'DELETED',
      intro: 'Persistence is anything that makes a machine run a program again without anybody asking: at boot, at logon, at a time, when something happens. These are the places it can be hooked to.',
      sWin: 'places on Windows', sLin: 'on Linux', sGone: 'ways back for what was deleted', hint: 'Click a group to list it, a dot to read it.',
      where: 'What is read', action: 'faramir action', how: 'When', attack: 'MITRE ATT&CK', back: '← back', found: 'found', none: 'Nothing matches.', group: 'group'
    },
    es: {
      all: 'Todo', windows: 'Windows', linux: 'Linux', search: 'Busca: run, com, cron, T1546…', places: 'sitio(s)',
      core1: 'lo que arranca', core2: 'solo', osw: 'WINDOWS', osl: 'LINUX', osg: 'BORRADO',
      intro: 'Persistencia es cualquier cosa que hace que una máquina vuelva a ejecutar un programa sin que nadie se lo pida: al encender, al iniciar sesión, a una hora, cuando pasa algo. Estos son los sitios donde se puede enganchar.',
      sWin: 'sitios en Windows', sLin: 'en Linux', sGone: 'caminos de vuelta para lo borrado', hint: 'Haz clic en un grupo para listarlo, o en un punto para leerlo.',
      where: 'Qué se lee', action: 'Acción de faramir', how: 'Cuándo', attack: 'MITRE ATT&CK', back: '← volver', found: 'encontrados', none: 'No hay nada que coincida.', group: 'grupo'
    }
  };

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* `code` in the data becomes <code>, everything else is text */
  function rich(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function plain(s) { return String(s).replace(/`/g, ''); }
  function attackUrl(id) { return 'https://attack.mitre.org/techniques/' + id.replace('.', '/') + '/'; }

  function atlas(root) {
    var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'es';
    var t = T[lang];
    var data;
    try { data = JSON.parse(root.querySelector('.atlas-data').textContent); } catch (e) { return; }
    var groups = data.groups, items = data.items;
    var byKey = {};
    groups.forEach(function (g) { byKey[g.key] = g; g.items = []; });
    items.forEach(function (it, i) {
      it.i = i;
      byKey[it.g].items.push(it);
      it.hay = (plain(it[lang].name) + ' ' + plain(it[lang].where) + ' ' + it.actions.join(' ') + ' ' + it.attack.join(' ') + ' ' + (it.refs || []).map(function (note) { return note.key + ' ' + note[lang]; }).join(' ') + ' ' + byKey[it.g][lang].title).toLowerCase();
    });
    var state = { os: 'all', q: '', group: null, item: null };
    var bar = root.querySelector('.atlas-bar'), map = root.querySelector('.atlas-map'), panel = root.querySelector('.atlas-panel');
    var tip = el('div', { 'class': 'atlas-tip' });
    map.appendChild(tip);

    /* ---- the bar ---- */
    var chips = {};
    ['all', 'windows', 'linux'].forEach(function (os) {
      var b = el('button', { type: 'button', 'aria-pressed': os === 'all' ? 'true' : 'false' }, t[os]);
      b.addEventListener('click', function () { state.os = os; state.group = null; state.item = null; draw(); });
      chips[os] = b;
      bar.appendChild(b);
    });
    var input = el('input', { type: 'search', placeholder: t.search, 'aria-label': t.search });
    input.addEventListener('input', function () { state.q = input.value.trim().toLowerCase(); state.item = null; state.group = null; paint(); });
    bar.appendChild(input);
    var count = el('span', { 'class': 'atlas-count' });
    bar.appendChild(count);

    function shownGroups() {
      return groups.filter(function (g) { return state.os === 'all' || g.os === state.os || g.os === 'both'; });
    }
    function matches(it) { return !state.q || state.q.split(/\s+/).every(function (w) { return it.hay.indexOf(w) >= 0; }); }

    var dots = [], hubs = {}, labels = {}, links = [];

    /* ---- the map ---- */
    function draw() {
      for (var k in chips) chips[k].setAttribute('aria-pressed', k === state.os ? 'true' : 'false');
      var W = 1140, H = 800, cx = 570, cy = 400;
      var gs = shownGroups();
      var old = map.querySelector('svg');
      if (old) map.removeChild(old);
      var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': t.intro });
      dots = []; hubs = {}; labels = {}; links = [];
      var gap = 0.05, total = 0;
      gs.forEach(function (g) { total += g.items.length + 3.4; });
      var a = -Math.PI / 2 - (gs[0].items.length + 3.4) / total * Math.PI; // the first group sits at the top
      var lines = svg('g'), marks = svg('g'), texts = svg('g');
      s.appendChild(lines); s.appendChild(marks); s.appendChild(texts);
      var osArc = {};
      gs.forEach(function (g) {
        var span = (g.items.length + 3.4) / total * Math.PI * 2;
        var a0 = a + gap, a1 = a + span - gap, mid = (a0 + a1) / 2;
        a += span;
        var col = COLOR[g.key];
        (osArc[g.os] = osArc[g.os] || []).push([a0, a1]);
        var hx = cx + Math.cos(mid) * 126, hy = cy + Math.sin(mid) * 126;
        lines.appendChild(svg('path', { 'class': 'a-spoke', d: 'M' + cx + ' ' + cy + 'L' + hx + ' ' + hy, stroke: col }));
        var n = g.items.length;
        g.items.forEach(function (it, j) {
          var f = n === 1 ? 0.5 : j / (n - 1);
          var ang = a0 + (a1 - a0) * f;
          var r = [212, 256, 300][n > 8 ? j % 3 : (n > 4 ? j % 2 : 0)] + (n <= 4 ? 30 : 0);
          var x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
          var mx = cx + Math.cos(ang) * 164, my = cy + Math.sin(ang) * 164;
          var l = svg('path', { 'class': 'a-link', d: 'M' + hx + ' ' + hy + 'Q' + mx + ' ' + my + ' ' + x + ' ' + y, stroke: col });
          lines.appendChild(l);
          var d = svg('circle', { 'class': 'a-dot', cx: x, cy: y, r: 7, fill: col, tabindex: 0, role: 'button', 'aria-label': plain(it[lang].name) + ' (' + g[lang].title + ')' });
          d.style.animationDelay = (0.25 + it.i * 0.008) + 's';
          d.addEventListener('click', function () { state.item = it; state.group = g; paint(); });
          d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state.item = it; state.group = g; paint(); } });
          d.addEventListener('mouseenter', function () { showTip(d, plain(it[lang].name)); });
          d.addEventListener('mouseleave', hideTip);
          d.addEventListener('focus', function () { showTip(d, plain(it[lang].name)); });
          d.addEventListener('blur', hideTip);
          marks.appendChild(d);
          dots.push({ it: it, node: d, link: l });
        });
        var hub = svg('circle', { 'class': 'a-hub', cx: hx, cy: hy, r: 9, fill: col });
        hub.addEventListener('click', function () { pickGroup(g); });
        marks.appendChild(hub);
        hubs[g.key] = hub;
        /* the name of the group, outside its dots */
        var lr = 352, lx = cx + Math.cos(mid) * lr, ly = cy + Math.sin(mid) * lr;
        var anchor = Math.cos(mid) > 0.1 ? 'start' : (Math.cos(mid) < -0.1 ? 'end' : 'middle');
        var words = g[lang].title.split(' '), l1 = g[lang].title, l2 = '';
        if (l1.length > 17 && words.length > 1) {
          var best = 1, bd = 1e9;
          for (var w = 1; w < words.length; w++) {
            var dlen = Math.abs(words.slice(0, w).join(' ').length - words.slice(w).join(' ').length);
            if (dlen < bd) { bd = dlen; best = w; }
          }
          l1 = words.slice(0, best).join(' '); l2 = words.slice(best).join(' ');
        }
        var tx = svg('text', { 'class': 'a-label', x: lx, y: ly - (l2 ? 10 : 0), 'text-anchor': anchor, fill: col });
        var s1 = svg('tspan', { x: lx }); s1.textContent = l1; tx.appendChild(s1);
        if (l2) { var s2 = svg('tspan', { x: lx, dy: 19 }); s2.textContent = l2; tx.appendChild(s2); }
        var sn = svg('tspan', { 'class': 'n', x: lx, dy: 17 }); sn.textContent = n + ' ' + t.places; tx.appendChild(sn);
        tx.style.fill = col;
        tx.addEventListener('click', function () { pickGroup(g); });
        texts.appendChild(tx);
        labels[g.key] = tx;
      });
      /* which system each stretch of the ring is */
      ['windows', 'linux', 'both'].forEach(function (os) {
        var arcs = osArc[os];
        if (!arcs) return;
        var a0 = arcs[0][0], a1 = arcs[arcs.length - 1][1], r = 330;
        var large = a1 - a0 > Math.PI ? 1 : 0;
        s.insertBefore(svg('path', {
          'class': 'a-arc', stroke: OS_COLOR[os],
          d: 'M' + (cx + Math.cos(a0) * r) + ' ' + (cy + Math.sin(a0) * r) + 'A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + (cx + Math.cos(a1) * r) + ' ' + (cy + Math.sin(a1) * r)
        }), lines);
      });
      /* the machine */
      s.appendChild(svg('circle', { 'class': 'a-pulse', cx: cx, cy: cy, r: 60 }));
      s.appendChild(svg('circle', { 'class': 'a-core', cx: cx, cy: cy, r: 64 }));
      var c1 = svg('text', { 'class': 'a-core-t', x: cx, y: cy - 2 }); c1.textContent = t.core1; s.appendChild(c1);
      var c2 = svg('text', { 'class': 'a-core-t', x: cx, y: cy + 15 }); c2.textContent = t.core2; s.appendChild(c2);
      map.insertBefore(s, tip);
      paint();
    }

    function pickGroup(g) { state.group = g; state.item = null; paint(); }

    function showTip(node, text) {
      var r = node.getBoundingClientRect(), m = map.getBoundingClientRect();
      tip.textContent = text;
      tip.style.left = (r.left + r.width / 2 - m.left) + 'px';
      tip.style.top = (r.top - m.top) + 'px';
      tip.style.display = 'block';
    }
    function hideTip() { tip.style.display = 'none'; }

    /* ---- what is lit, and the panel ---- */
    function paint() {
      var shown = 0;
      dots.forEach(function (d) {
        var on = matches(d.it) && (!state.group || state.q || d.it.g === state.group.key);
        if (matches(d.it)) shown++;
        d.node.classList.toggle('dim', !on);
        d.link.classList.toggle('dim', !on);
        d.node.classList.toggle('sel', state.item === d.it);
      });
      for (var k in hubs) {
        var lit = !state.group || state.q || state.group.key === k;
        hubs[k].classList.toggle('dim', !lit);
        hubs[k].classList.toggle('sel', !!state.group && state.group.key === k);
        labels[k].classList.toggle('dim', !lit);
      }
      count.textContent = shown + ' ' + t.places;
      panel.innerHTML = '';
      if (state.item) return itemPanel(state.item);
      if (state.q) return listPanel(null, dots.map(function (d) { return d.it; }).filter(matches), shown + ' ' + t.found);
      if (state.group) return listPanel(state.group, state.group.items, null);
      home();
    }

    function home() {
      var n = { windows: 0, linux: 0, both: 0 };
      items.forEach(function (it) { n[it.os]++; });
      panel.appendChild(el('h4', {}, lang === 'en' ? 'What makes a machine run something by itself' : 'Lo que hace que una máquina ejecute algo sola'));
      panel.appendChild(el('p', {}, t.intro));
      var st = el('div', { 'class': 'a-stats' });
      [[n.windows, t.sWin], [n.linux, t.sLin], [n.both, t.sGone]].forEach(function (x) {
        var d = el('div');
        d.appendChild(el('b', { 'class': 'a-big' }, String(x[0])));
        d.appendChild(document.createTextNode(x[1]));
        st.appendChild(d);
      });
      panel.appendChild(st);
      panel.appendChild(el('p', {}, t.hint));
      var ul = el('ul');
      shownGroups().forEach(function (g) {
        var li = el('li'), b = el('button', { type: 'button' });
        var dot = el('i'); dot.style.background = COLOR[g.key];
        b.appendChild(dot);
        b.appendChild(document.createTextNode(g[lang].title + '  ·  ' + g.items.length));
        b.addEventListener('click', function () { pickGroup(g); });
        li.appendChild(b); ul.appendChild(li);
      });
      panel.appendChild(ul);
    }

    function backButton(to) {
      var b = el('button', { type: 'button', 'class': 'a-back' }, t.back);
      b.addEventListener('click', function () {
        if (to === 'group') { state.item = null; } else { state.item = null; state.group = null; }
        paint();
      });
      return b;
    }

    function listPanel(g, list, title) {
      if (g) panel.appendChild(backButton('home'));
      if (g) {
        var c = el('div', { 'class': 'a-crumb' }, g.os === 'both' ? t.osg : g.os.toUpperCase());
        c.style.color = COLOR[g.key];
        panel.appendChild(c);
        panel.appendChild(el('h4', {}, g[lang].title));
        panel.appendChild(el('p', {}, g[lang].intro));
      } else {
        panel.appendChild(el('h4', {}, title));
        if (!list.length) panel.appendChild(el('p', {}, t.none));
      }
      var ul = el('ul');
      list.forEach(function (it) {
        var li = el('li'), b = el('button', { type: 'button' });
        var dot = el('i'); dot.style.background = COLOR[it.g];
        b.appendChild(dot);
        var sp = el('span'); sp.innerHTML = rich(it[lang].name);
        b.appendChild(sp);
        b.addEventListener('click', function () { state.item = it; if (!state.q) state.group = byKey[it.g]; paint(); });
        li.appendChild(b); ul.appendChild(li);
      });
      panel.appendChild(ul);
    }

    function itemPanel(it) {
      var g = byKey[it.g];
      panel.appendChild(backButton(state.q ? 'home' : 'group'));
      var c = el('div', { 'class': 'a-crumb' }, (g.os === 'both' ? t.osg : g.os.toUpperCase()) + ' · ' + g[lang].title);
      c.style.color = COLOR[g.key];
      panel.appendChild(c);
      var h = el('h4'); h.innerHTML = rich(it[lang].name); panel.appendChild(h);
      panel.appendChild(el('div', { 'class': 'a-k' }, t.where));
      var p = el('p'); p.innerHTML = rich(it[lang].where); panel.appendChild(p);
      panel.appendChild(el('div', { 'class': 'a-k' }, it.g === 'gone' ? t.how : t.action));
      var ch = el('div', { 'class': 'a-chips' });
      it.actions.forEach(function (a) { ch.appendChild(el('span', {}, a)); });
      panel.appendChild(ch);
      if (it.attack.length) {
        panel.appendChild(el('div', { 'class': 'a-k' }, t.attack));
        var at = el('div', { 'class': 'a-chips' });
        it.attack.forEach(function (id) { at.appendChild(el('a', { href: attackUrl(id), target: '_blank', rel: 'noopener' }, id)); });
        panel.appendChild(at);
      }
      if (it.refs && it.refs.length) {
        panel.appendChild(el('div', { 'class': 'a-k' }, lang === 'es' ? 'Fichas forenses' : 'Field notes'));
        var links = el('div', { 'class': 'a-chips a-notes' });
        it.refs.forEach(function (note) {
          links.appendChild(el('a', { href: '/' + lang + '/artifacts/faramir/' + note.slug + '/' }, note[lang]));
        });
        panel.appendChild(links);
      }
    }

    draw();
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('figure.atlas'), atlas);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
