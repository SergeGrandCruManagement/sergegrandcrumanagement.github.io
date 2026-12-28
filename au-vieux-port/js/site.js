/* 0. desktop- en gsm-opmaak wisselen */
(function(){var mq=window.matchMedia('(max-width:991px)');function apply(){var m=mq.matches,d=document.documentElement,b=document.body;[d,b].forEach(function(e){e.classList.remove('desktop','mobile');e.classList.add(m?'mobile':'desktop');});document.querySelectorAll('[data-mc]').forEach(function(e){e.className=m?e.getAttribute('data-mc'):e.getAttribute('data-dc');});document.querySelectorAll('[data-ms]').forEach(function(e){var s=m?e.getAttribute('data-ms'):e.getAttribute('data-ds');if(s)e.setAttribute('style',s);else e.removeAttribute('style');});d.classList.remove('dv-pending');}apply();(mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply));})();
/* Au Vieux Port - eigen script ter vervanging van Ucraft public.js
   Doet enkel wat de pagina's nodig hebben: animaties, fotoschuivers, galerij,
   uitschuifmenu, vaste kopbalk, foto's vergroten en het contactformulier. */
(function () {
  'use strict';
  var d = document;
  function $all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }

  /* 1. animaties (fadeIn, fadeInDown, affix ...): klasse 'active' zodra zichtbaar */
  var anim = $all('.uc-animation');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('active'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    anim.forEach(function (el) { io.observe(el); });
  } else {
    anim.forEach(function (el) { el.classList.add('active'); });
  }

  /* 2. galerijen (masonry): zichtbaar maken */
  $all('.uc-masonry-item-not-loaded').forEach(function (el) {
    el.classList.remove('uc-masonry-item-not-loaded');
    el.classList.add('uc-masonry-item-loaded');
  });

  /* 3. fotoschuivers: om de 4 seconden de volgende foto */
  $all('.slider-wrapper').forEach(function (w) {
    var items = $all('.slider-item', w);
    if (!items.length) return;
    var i = 0;
    items.forEach(function (it, n) { it.classList.toggle('active-slide', n === 0); });
    if (items.length < 2) return;
    var timer = setInterval(function () {
      if (!visible(w)) return;
      items[i].classList.remove('active-slide');
      i = (i + 1) % items.length;
      items[i].classList.add('active-slide');
    }, 4000);
    // vegen op aanraakschermen
    var x0 = null;
    w.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    w.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) < 40) return;
      items[i].classList.remove('active-slide');
      i = (i + (dx < 0 ? 1 : items.length - 1)) % items.length;
      items[i].classList.add('active-slide');
    });
  });

  /* 4. uitschuifmenu (burgerknop) */
  var oc = d.querySelector('.layers-container .off-canvas');
  function closeOC() {
    if (!oc) return;
    oc.classList.remove('open');
    d.body.classList.remove('no-scroll');
    $all('.off-canvas-button').forEach(function (b) { b.classList.remove('open'); });
  }
  function openOC(btn) {
    if (!oc) return;
    oc.style.display = '';
    oc.classList.add('open');
    d.body.classList.add('no-scroll');
    btn.classList.add('open');
  }
  $all('.off-canvas-button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (oc && oc.classList.contains('open')) closeOC(); else openOC(b);
    });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  });
  $all('.off-canvas-close').forEach(function (c) { c.addEventListener('click', closeOC); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeOC(); closeLB(); } });
  d.addEventListener('click', function (e) {
    if (!oc || !oc.classList.contains('open')) return;
    if (oc.contains(e.target) || e.target.closest('.off-canvas-button')) return;
    closeOC();
  });
  if (oc) $all('a[href]', oc).forEach(function (a) { a.addEventListener('click', function () { setTimeout(closeOC, 50); }); });

  /* 5. vaste kopbalk bij scrollen */
  var fixRows = $all('.header-row.header-row-fix');
  function onScroll() {
    var y = window.pageYOffset || d.documentElement.scrollTop;
    fixRows.forEach(function (r) {
      var on = y > 10;
      r.classList.toggle('fixed', on);
      if (on) r.style.top = '0px'; else r.style.top = '';
    });
  }
  if (fixRows.length) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  /* 5b. kopbalk die over de eerste rij ligt: eerste rij zakt evenveel als de kopbalk hoog is
         (zoals Ucraft dat deed), anders valt de titel onder de kopbalk */
  function fixOverlap() {
    var layout = d.querySelector('.main-layout.header-overlap');
    if (!layout) return;
    var hdr = $all('header.header-rows', layout).filter(visible)[0];
    var h = 0;
    if (hdr) {
      var top0 = null;   // van de bovenkant van de eerste kopbalkrij tot de onderkant van de laatste, met de ruimte ertussen
      $all('.header-row-wrapper', hdr).forEach(function (w) {
        if (!visible(w)) return;
        var fx = w.querySelector('.header-row-fix.fixed');   // vastgezette rij telt mee, anders verspringt de pagina
        var t = w.getBoundingClientRect().top;
        if (top0 === null) top0 = t;
        h = Math.max(h, t - top0 + (fx ? Math.max(w.offsetHeight, fx.offsetHeight) : w.offsetHeight));
      });
    }
    var cols = $all('main .uc-row.first > .row-container > .row > .column', layout);
    // pagina's zonder 'eerste rij' (contact, praktisch): de eerste zichtbare rij zakt
    if (!cols.length) {
      var rij = $all('main .uc-row', layout).filter(visible)[0];
      if (rij) cols = $all('.row-container > .row > .column', rij);
    }
    cols.forEach(function (c) {
      var mob = d.documentElement.classList.contains('mobile');
      if (!c.hasAttribute('data-ostyle')) c.setAttribute('data-ostyle', c.getAttribute('style') || '');
      var base = c.hasAttribute('data-ms') ? c.getAttribute(mob ? 'data-ms' : 'data-ds') : c.getAttribute('data-ostyle');
      if (base) c.setAttribute('style', base); else c.removeAttribute('style');
      var pt = parseFloat(getComputedStyle(c).paddingTop) || 0;
      c.style.setProperty('padding-top', (pt + h) + 'px', 'important');
    });
  }
  fixOverlap();
  var rz;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fixOverlap, 150); });
  window.addEventListener('load', fixOverlap);

  /* 6. taalkiezer: openen met tik op aanraakschermen */
  $all('.ModuleLanguageSwitcher .languages').forEach(function (l) {
    var main = l.querySelector('.main-language'), ul = l.querySelector('ul');
    if (!main || !ul) return;
    function set(on) {
      l.classList.toggle('open', on);
      var rw = l.closest('.uc-row-wrapper'); if (rw) rw.classList.toggle('subMenu__parent-row', on);   // taalmenu boven de menubalk
      ul.classList.toggle('subMenu__hide', !on);
      ul.classList.toggle('subMenu__show', on);
      ul.classList.toggle('subMenu__to-bottom-main', on);
    }
    main.addEventListener('click', function (e) { e.preventDefault(); set(!l.classList.contains('open')); });
    if (l.classList.contains('open-on-hover') && window.matchMedia('(hover:hover)').matches) {
      l.addEventListener('mouseenter', function () { set(true); });
      l.addEventListener('mouseleave', function () { set(false); });
    }
    d.addEventListener('click', function (e) { if (!l.contains(e.target)) set(false); });
  });

  /* 7. foto's vergroten (galerij met data-preview="1") */
  var lb = null, lbImgs = [], lbI = 0;
  function closeLB() { if (lb) { lb.remove(); lb = null; d.body.classList.remove('no-scroll'); } }
  function showLB() {
    var im = lbImgs[lbI];
    lb.querySelector('img').src = im.currentSrc || im.src;
    lb.querySelector('img').alt = im.alt || '';
  }
  function openLB(list, idx) {
    lbImgs = list; lbI = idx;
    lb = d.createElement('div');
    lb.className = 'mr-lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button type="button" class="mr-lb-close" aria-label="Sluiten">&times;</button>' +
      '<button type="button" class="mr-lb-prev" aria-label="Vorige">&#8249;</button>' +
      '<img alt="">' +
      '<button type="button" class="mr-lb-next" aria-label="Volgende">&#8250;</button>';
    d.body.appendChild(lb); d.body.classList.add('no-scroll');
    showLB();
    lb.addEventListener('click', function (e) {
      if (e.target.classList.contains('mr-lb-prev')) { lbI = (lbI + lbImgs.length - 1) % lbImgs.length; showLB(); }
      else if (e.target.classList.contains('mr-lb-next')) { lbI = (lbI + 1) % lbImgs.length; showLB(); }
      else if (e.target.tagName !== 'IMG') closeLB();
    });
  }
  d.addEventListener('keydown', function (e) {
    if (!lb) return;
    if (e.key === 'ArrowRight') { lbI = (lbI + 1) % lbImgs.length; showLB(); }
    if (e.key === 'ArrowLeft') { lbI = (lbI + lbImgs.length - 1) % lbImgs.length; showLB(); }
  });
  $all('.gallery').forEach(function (g) {
    var cells = $all('.gallery-image[data-preview="1"]', g);
    if (!cells.length) return;
    cells.forEach(function (c, n) {
      if (c.querySelector('a[href]')) return;
      c.style.cursor = 'zoom-in';
      c.addEventListener('click', function () {
        var list = cells.map(function (x) { return x.querySelector('img'); }).filter(Boolean);
        openLB(list, n);
      });
    });
  });

  /* 8. contactformulier: opent een e-mail aan het restaurant met de ingevulde gegevens */
  $all('form[id^="form-module-"]').forEach(function (f) {
    var btn = f.querySelector('.moduleForm-submit');
    function send(e) {
      e.preventDefault();
      var ok = true, parts = [], naam = '';
      $all('input, textarea', f).forEach(function (el) {
        if (el.type === 'hidden') return;
        var v = (el.value || '').trim();
        var req = el.classList.contains('val-required');
        var bad = (req && !v) || (el.classList.contains('val-email') && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
        el.classList.toggle('mr-invalid', bad);
        if (bad) ok = false;
        if (/naam|name|nom/i.test(el.name)) naam = v;
        parts.push((el.placeholder || el.name).replace(/\s*\(.*\)/, '') + ': ' + v);
      });
      if (!ok) return;
      var to = f.getAttribute('data-mailto') || 'info@restaurantauvieuxport.be';
      var subj = { nl: 'Bericht via de website', en: 'Message via the website', fr: 'Message via le site web', de: 'Nachricht über die Website' }[(d.documentElement.lang || 'nl').slice(0, 2)] || 'Bericht via de website';
      if (naam) subj += ' - ' + naam;
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(parts.join('\n\n'));
    }
    if (btn) btn.addEventListener('click', send);
    f.addEventListener('submit', send);
  });
})();
