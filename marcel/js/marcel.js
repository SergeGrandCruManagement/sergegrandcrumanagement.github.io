/* Restaurant Marcel - eigen code van de site */
/* 1. Zenchef: reservatievenster in de taal van de pagina */
(function (d) {
  var c = d.createElement('div');
  c.className = 'zc-widget-config';
  c.setAttribute('data-restaurant', '380189');
  c.setAttribute('data-lang', (d.documentElement.lang || 'nl').slice(0, 2));
  c.setAttribute('data-open', '');
  c.setAttribute('data-primary-color', 'ad9964');
  d.body.appendChild(c);
  var s = d.createElement('script');
  s.id = 'zenchef-sdk'; s.src = 'https://sdk.zenchef.com/v1/sdk.min.js';
  d.body.appendChild(s);
})(document);

/* 2. Google Ads-conversies: reserveren, bellen, formulier (tellen enkel na cookietoestemming) */
(function () {
  var L = { form: '8M6zCIrF1e0cEK-2xI4D', tel: '2VBDCI3F1e0cEK-2xI4D', book: 'WjVFCJDF1e0cEK-2xI4D' }, done = {};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.mcConversie = function (k) {
    if (done[k] || !window.__ccTagGeladen) return; done[k] = true;
    gtag('event', 'conversion', { send_to: 'AW-835787567/' + L[k], value: 1.0, currency: 'EUR' });
  };
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('a[href^="tel"]')) window.mcConversie('tel');
    else if (t.closest('[data-zc-action]') || t.closest('a[href*="zc-action-open"]')) window.mcConversie('book');
  }, true);
})();

/* 3. vaste belknop op gsm */
(function (d) {
  var T = { nl: ['Bel Restaurant Marcel', 'Bel ons'], en: ['Call Restaurant Marcel', 'Call us'], fr: ['Appeler le Restaurant Marcel', 'Appelez-nous'], de: ['Restaurant Marcel anrufen', 'Rufen Sie uns an'] };
  var t = T[(d.documentElement.lang || 'nl').slice(0, 2)] || T.nl, a = d.createElement('a');
  a.id = 'mc-belknop'; a.href = 'tel:+3233363302'; a.setAttribute('aria-label', t[0]); a.title = t[1];
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z"/></svg>';
  d.body.appendChild(a);
})(document);

/* 4. kaart tonen na een klik */
document.querySelectorAll('.mc-kaart button').forEach(function (b) {
  b.addEventListener('click', function () {
    var k = b.parentNode, f = document.createElement('iframe');
    f.src = k.getAttribute('data-kaart'); f.title = k.getAttribute('data-titel'); f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    k.replaceWith(f);
  });
});

/* 5. knoppen op de fine-dining-rij onderaan uitlijnen */
(function(){function z(){if(window.innerWidth<768)return;var rows=document.querySelectorAll('.row.mainRow');for(var i=0;i<rows.length;i++){var cols=rows[i].querySelectorAll(':scope > .column.col-sm-4');if(cols.length!==3)continue;var m=0;for(var j=0;j<cols.length;j++){if(cols[j].querySelector('.btn'))m++;}if(m!==3)continue;for(var j=0;j<cols.length;j++){var c=cols[j].querySelector('.column-container');if(!c)continue;c.style.display='flex';c.style.flexDirection='column';var last=c.querySelector('.module-container:last-child');if(last)last.style.marginTop='auto';}}}z();document.addEventListener('DOMContentLoaded',z);window.addEventListener('load',z);setTimeout(z,600);setTimeout(z,2000);window.addEventListener('resize',z);})();
