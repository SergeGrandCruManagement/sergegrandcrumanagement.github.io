/* 0. desktop- en gsm-opmaak wisselen */
(function(){var mq=window.matchMedia('(max-width:991px)');function apply(){var m=mq.matches,d=document.documentElement,b=document.body;[d,b].forEach(function(e){e.classList.remove('desktop','mobile');e.classList.add(m?'mobile':'desktop');});document.querySelectorAll('[data-mc]').forEach(function(e){e.className=m?e.getAttribute('data-mc'):e.getAttribute('data-dc');});document.querySelectorAll('[data-ms]').forEach(function(e){var s=m?e.getAttribute('data-ms'):e.getAttribute('data-ds');if(s)e.setAttribute('style',s);else e.removeAttribute('style');});document.querySelectorAll('[data-mp]').forEach(function(e){e.setAttribute('data-per-row',e.getAttribute(m?'data-mp':'data-dp'));});d.classList.remove('dv-pending');}apply();(mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply));})();
/* Restaurant Marcel - eigen script ter vervanging van Ucraft public.js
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
  if (oc) $all('a[href]', oc).forEach(function (a) { a.addEventListener('click', function () {
    closeOC();   // eerst sluiten, anders kan de pagina niet naar het anker scrollen
    var h = (a.getAttribute('href') || '').split('#')[1], t = h && d.getElementById(h);
    if (t) setTimeout(function () { t.scrollIntoView(); }, 60);
  }); });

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
    var gsm = d.documentElement.classList.contains('mobile');
    if (gsm) {   // op gsm staan de kolommen onder elkaar: enkel de eerste kolom van de eerste zichtbare rij zakt
      cols.forEach(function (c) { if (c.hasAttribute('data-ms')) c.setAttribute('style', c.getAttribute('data-ms')); });
      var r1 = $all('main .uc-row', layout).filter(visible)[0];
      cols = r1 ? $all('.row-container > .row > .column', r1).slice(0, 1) : [];
    }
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
      var pt = gsm && c.closest('.uc-row').classList.contains('first') ? 10 : parseFloat(getComputedStyle(c).paddingTop) || 0;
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

  /* 8. contactformulier
     FORMULIER_URL = het adres van Formspree (https://formspree.io/f/...).
     Leeg: de knop opent een e-mail in het mailprogramma van de bezoeker. */
  var FORMULIER_URL = 'https://formspree.io/f/xeaknezy';
  var FORMULIER_MAIL = 'info@restaurantmarcel.be';
  var FT = {
    nl: { subj: 'Bericht via de website', bezig: 'Bezig met verzenden…', ok: 'Bedankt, uw bericht is verzonden. Wij antwoorden zo snel mogelijk.', fout: 'Uw bericht kon niet worden verzonden. Mail ons rechtstreeks op ', velden: 'Controleer de aangeduide velden. Naam, e-mail en bericht zijn verplicht.', mail: 'Uw mailprogramma opent met uw bericht. Gebeurt er niets? Mail ons dan rechtstreeks op ' },
    en: { subj: 'Message via the website', bezig: 'Sending…', ok: 'Thank you, your message has been sent. We will reply as soon as possible.', fout: 'Your message could not be sent. Please e-mail us directly at ', velden: 'Please check the highlighted fields. Name, e-mail and message are required.', mail: 'Your mail program opens with your message. Nothing happening? Please e-mail us directly at ' },
    fr: { subj: 'Message via le site web', bezig: 'Envoi en cours…', ok: 'Merci, votre message a été envoyé. Nous vous répondrons dès que possible.', fout: 'Votre message n’a pas pu être envoyé. Écrivez-nous directement à ', velden: 'Vérifiez les champs indiqués. Le nom, l’e-mail et le message sont obligatoires.', mail: 'Votre logiciel de messagerie s’ouvre avec votre message. Rien ne se passe ? Écrivez-nous directement à ' },
    de: { subj: 'Nachricht über die Website', bezig: 'Wird gesendet…', ok: 'Vielen Dank, Ihre Nachricht wurde gesendet. Wir antworten so schnell wie möglich.', fout: 'Ihre Nachricht konnte nicht gesendet werden. Schreiben Sie uns direkt an ', velden: 'Bitte prüfen Sie die markierten Felder. Name, E-Mail und Nachricht sind Pflichtfelder.', mail: 'Ihr E-Mail-Programm öffnet sich mit Ihrer Nachricht. Passiert nichts? Schreiben Sie uns direkt an ' }
  };
  $all('form[id^="form-module-"]').forEach(function (f) {
    var T = FT[(d.documentElement.lang || 'nl').slice(0, 2)] || FT.nl;
    /* zodat je in de mailbox ziet van welke pagina een aanvraag komt */
    var zaal = { '1693': 'Private Dinner Room', '1695': 'Upper Room' }[f.id.replace(/\D/g, '')] || '';
    var btn = f.querySelector('.moduleForm-submit'), bezig = false;
    var msg = d.createElement('p');
    msg.className = 'form-melding';
    msg.setAttribute('role', 'status');
    msg.style.cssText = 'margin:14px 0 0;color:inherit;font-size:16px;line-height:1.5;text-align:left';
    f.appendChild(msg);
    var val = d.createElement('input');   /* lokveld tegen spamrobots */
    val.type = 'text'; val.name = '_gotcha'; val.tabIndex = -1; val.autocomplete = 'off';
    val.setAttribute('aria-hidden', 'true'); val.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    f.appendChild(val);
    function toon(tekst, metMail) {
      msg.textContent = tekst;
      if (metMail) {
        var a = d.createElement('a');
        a.href = 'mailto:' + FORMULIER_MAIL; a.textContent = FORMULIER_MAIL;
        a.style.cssText = 'color:inherit;text-decoration:underline';
        msg.appendChild(a); msg.appendChild(d.createTextNode('.'));
      }
      if (msg.scrollIntoView) msg.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    function send(e) {
      e.preventDefault();
      if (bezig) return;
      var ok = true, parts = [], naam = '', data = new FormData();
      var velden = $all('input, textarea, select', f).filter(function (el) { return el.type !== 'hidden' && el !== val && !el.closest('.val-date'); });
      velden.forEach(function (el) {
        var v = (el.value || '').trim(), isMail = el.classList.contains('val-email');
        var bad = (el.classList.contains('val-required') && !v) || (isMail && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
        el.classList.toggle('mr-invalid', bad);
        if (bad) ok = false;
        if (/naam|name|nom/i.test(el.name)) naam = v;
        var label = el.name || el.placeholder;
        parts.push(label + ': ' + v);
        data.append(isMail ? 'email' : label, v);
      });
      $all('.val-date', f).forEach(function (g) {   /* dag, maand en jaar samen als een datum */
        var x = $all('input[type="text"]', g).map(function (i) { return i.value.trim(); }), vol = x.join('') !== '', bad = false;
        if (vol) { var t = new Date(+x[2], +x[1] - 1, +x[0]); bad = !/^\d{4}$/.test(x[2]) || t.getMonth() !== +x[1] - 1 || t.getDate() !== +x[0]; }
        g.classList.toggle('mr-invalid', bad); if (bad) ok = false;
        var h = g.querySelector('input[type="hidden"]'), v = vol ? x.join('/') : '';
        parts.push(h.name + ': ' + v); data.append(h.name, v);
      });
      if (!ok) { toon(T.velden); return; }
      var subj = T.subj + (zaal ? ' - ' + zaal : '') + (naam ? ' - ' + naam : '');
      if (!FORMULIER_URL) {
        location.href = 'mailto:' + FORMULIER_MAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(parts.join('\n\n'));
        toon(T.mail, true);
        return;
      }
      data.append('_subject', subj);
      data.append('_gotcha', val.value);
      bezig = true; toon(T.bezig);
      fetch(FORMULIER_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          f.reset();
          if (window.mcConversie) window.mcConversie('form');
          toon(T.ok);
        })
        .catch(function () { toon(T.fout, true); })
        .then(function () { bezig = false; });
    }
    if (btn) btn.addEventListener('click', send);
    f.addEventListener('submit', send);
  });
})();
