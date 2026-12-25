/* We Investigate Anything: reading aids for inner pages.
   Progress bar, table of contents, code block headers with a copy button,
   callouts, image lightbox and reveal-on-scroll. No dependencies. */
(function () {
  'use strict';
  var lang = (document.documentElement.getAttribute('lang') || 'es').slice(0, 2);
  var T = lang === 'en'
    ? { copy: 'Copy', copied: 'Copied', toc: 'On this page', close: 'Close', console: 'console' }
    : { copy: 'Copiar', copied: 'Copiado', toc: 'En esta página', close: 'Cerrar', console: 'consola' };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---- code blocks: a header with the language and a copy button ---- */
  function codeBlocks(root) {
    var blocks = root.querySelectorAll('div.highlighter-rouge');
    Array.prototype.forEach.call(blocks, function (b) {
      if (b.querySelector('.code-head')) return;
      var m = /language-([\w+-]+)/.exec(b.className);
      var name = m ? m[1] : '';
      if (name === 'plaintext' || name === 'text' || name === '') name = T.console;
      var head = el('div', 'code-head');
      var dots = el('span', 'code-dots');
      dots.appendChild(el('i')); dots.appendChild(el('i')); dots.appendChild(el('i'));
      head.appendChild(dots);
      head.appendChild(el('span', 'code-lang', name));
      var btn = el('button', 'code-copy', T.copy);
      btn.type = 'button';
      btn.addEventListener('click', function () {
        var pre = b.querySelector('pre');
        var text = pre ? pre.innerText.replace(/\n$/, '') : '';
        var done = function () {
          btn.textContent = T.copied; btn.classList.add('ok');
          setTimeout(function () { btn.textContent = T.copy; btn.classList.remove('ok'); }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
        } else {
          var ta = el('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
      head.appendChild(btn);
      b.insertBefore(head, b.firstChild);
      b.classList.add('code-block');
    });
  }

  /* ---- callouts: a paragraph that opens with a bold warning word ---- */
  var CALL = [
    [/^(ojo|cuidado|atenci[oó]n|aviso|importante|careful|warning|caution|important|watch out|mind)/i, 'warn'],
    [/^(nota|un detalle|detalle|note|a detail|one detail)/i, 'note'],
    [/^(consejo|truco|tip|hint)/i, 'tip']
  ];
  function callouts(root) {
    var ps = root.querySelectorAll(':scope > p');
    Array.prototype.forEach.call(ps, function (p) {
      var first = p.firstChild;
      if (!first || first.nodeType !== 1 || first.tagName !== 'STRONG') return;
      var t = first.textContent.trim();
      for (var i = 0; i < CALL.length; i++) {
        if (CALL[i][0].test(t)) { p.classList.add('callout', 'callout-' + CALL[i][1]); return; }
      }
    });
  }

  /* ---- images: open full size on click ---- */
  function lightbox(root) {
    var imgs = root.querySelectorAll('img');
    if (!imgs.length) return;
    var box = el('div', 'lightbox');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    var big = el('img');
    var cap = el('p', 'lightbox-cap');
    var x = el('button', 'lightbox-x', '×');
    x.type = 'button'; x.setAttribute('aria-label', T.close);
    box.appendChild(big); box.appendChild(cap); box.appendChild(x);
    document.body.appendChild(box);
    function close() { box.classList.remove('open'); document.documentElement.classList.remove('noscroll'); }
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    Array.prototype.forEach.call(imgs, function (img) {
      if (img.closest('.post-hero')) return;
      img.classList.add('zoomable');
      var target = img.closest('a') || img;
      target.addEventListener('click', function (e) {
        var a = img.closest('a');
        var href = a ? a.getAttribute('href') : '';
        if (a && !/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(href)) return; // a real link
        e.preventDefault();
        big.src = href || img.currentSrc || img.src;
        big.alt = img.alt || '';
        cap.textContent = img.alt || '';
        box.classList.add('open');
        document.documentElement.classList.add('noscroll');
      });
    });
  }

  /* ---- table of contents + reading progress ---- */
  function slug(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function toc(root) {
    var hs = root.querySelectorAll(':scope > h2');
    if (!hs.length) return;
    var guide = root.parentElement.querySelector('.guide-top');
    var nav = el('nav', 'toc');
    nav.setAttribute('aria-label', T.toc);
    nav.appendChild(el('p', 'toc-title', T.toc));
    var toggle = el('button', 'toc-toggle', T.toc);
    var current = el('span', 'toc-current');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.appendChild(current);
    nav.appendChild(toggle);
    var ul = el('ul');
    ul.id = 'article-sections';
    toggle.setAttribute('aria-controls', ul.id);
    var links = [];
    Array.prototype.forEach.call(hs, function (h, index) {
      // Preserve published deep links and disambiguate repeated headings.
      if (!h.id || document.getElementById(h.id) !== h) {
        var base = slug(h.textContent) || 'section-' + (index + 1);
        var id = base, n = 2;
        while (document.getElementById(id)) id = base + '-' + n++;
        h.id = id;
      }
      var li = el('li');
      var a = el('a', '', h.textContent.trim());
      a.href = '#' + encodeURIComponent(h.id);
      li.appendChild(a); ul.appendChild(li);
      links.push(a);
    });
    nav.appendChild(ul);
    document.body.appendChild(nav);

    function expand(open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      if (open) revealLink();
    }
    function revealLink() {
      var link = links[active];
      if (!link || !ul.clientHeight) return;
      var item = link.getBoundingClientRect(), box = ul.getBoundingClientRect();
      if (item.top < box.top) ul.scrollTop -= box.top - item.top;
      else if (item.bottom > box.bottom) ul.scrollTop += item.bottom - box.bottom;
    }
    toggle.addEventListener('click', function () { expand(!nav.classList.contains('open')); });
    ul.addEventListener('click', function (e) {
      if (e.target.closest('a')) expand(false);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target)) expand(false);
    });
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        expand(false);
        toggle.focus();
      }
    });
    nav.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !nav.contains(e.relatedTarget)) expand(false);
    });

    var active = -1;
    function mark() {
      var box = root.getBoundingClientRect();
      var start = guide ? guide.getBoundingClientRect().top : box.top;
      var visible = start <= 160 && box.bottom > 120;
      nav.classList.toggle('show', visible);
      if (!visible) {
        if (nav.classList.contains('open')) expand(false);
        return;
      }
      var index = -1;
      for (var i = 0; i < hs.length; i++) {
        if (hs[i].getBoundingClientRect().top > 148) break;
        index = i;
      }
      // A short final section may reach the end of the document before the header.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        index = hs.length - 1;
      }
      if (index === active) return;
      if (active >= 0) {
        links[active].classList.remove('on');
        links[active].removeAttribute('aria-current');
      }
      active = index;
      current.textContent = active < 0 ? '' : links[active].textContent;
      if (active >= 0) {
        links[active].classList.add('on');
        links[active].setAttribute('aria-current', 'location');
        revealLink();
      } else {
        ul.scrollTop = 0;
      }
    }
    window.addEventListener('scroll', mark, { passive: true });
    var viewportWidth = window.innerWidth;
    window.addEventListener('resize', function () {
      // A mobile browser hiding its address bar changes the height while scrolling.
      if (viewportWidth !== window.innerWidth) expand(false);
      viewportWidth = window.innerWidth;
      mark();
      revealLink();
    });
    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(mark);
      observer.observe(root);
      if (guide) observer.observe(guide);
    }
    mark();
  }
  function progress(root) {
    var bar = el('div', 'read-progress');
    var fill = el('span');
    bar.appendChild(fill);
    document.body.appendChild(bar);
    function upd() {
      var top = root.getBoundingClientRect().top + window.scrollY;
      var len = root.offsetHeight - window.innerHeight * 0.6;
      var p = len > 0 ? (window.scrollY - top + 120) / len : 0;
      p = Math.max(0, Math.min(1, p));
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ---- reveal on scroll ---- */
  function reveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var items = document.querySelectorAll('.hub-group, .tool-card, .post-related, .post-nav');
    if (!items.length) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var vh = window.innerHeight;
    Array.prototype.forEach.call(items, function (it) {
      if (it.getBoundingClientRect().top < vh) return; // already on screen: leave alone
      it.classList.add('reveal');
      io.observe(it);
    });
  }

  /* ---- step clips: play while on screen, loaded only when reached ---- */
  function clips(root) {
    var vids = root.querySelectorAll('video.step-clip');
    if (!vids.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(vids, function (v) { io.observe(v); });
  }

  /* ---- navigation: mark the section we are in ---- */
  function activeNav() {
    var seg = location.pathname.split('/').filter(Boolean)[1] || '';
    if (!seg) return;
    var links = document.querySelectorAll('.nav-links > li > a');
    Array.prototype.forEach.call(links, function (a) {
      var h = (a.getAttribute('href') || '').split('#')[0].split('/').filter(Boolean);
      if (h.length === 2 && h[1] === seg) a.classList.add('current');
    });
  }

  /* ---- back to top ---- */
  function toTop() {
    var b = el('button', 'to-top', '↑');
    b.type = 'button';
    b.setAttribute('aria-label', lang === 'en' ? 'Back to top' : 'Volver arriba');
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(b);
    function upd() { b.classList.toggle('show', window.scrollY > 900); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  ready(function () {
    var post = document.querySelector('.post-content');
    var page = document.querySelector('.page-content');
    var body = post || page;
    if (body) codeBlocks(document);
    if (post) { callouts(post); lightbox(post); toc(post); progress(post); clips(post); }
    else if (page) { lightbox(page); }
    reveal();
    activeNav();
    toTop();
  });
})();
