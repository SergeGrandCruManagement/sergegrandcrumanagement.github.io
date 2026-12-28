/* Au Vieux Port - eigen code van de site (reservatieknop, telefoonlinks, gsm-menu, belknop, prijskolommen, herovideo) */
/* 16 sep 2026 - Zenchef reservatiewidget, site-breed.
     Stond vroeger alleen in een Custom HTML-blok op de startpagina, waardoor de knop
     Reserveren op de andere paginas niets deed. data-lang volgt de taal van de pagina. */
;(function (d, s, id) {
    var cfg = d.querySelector(".zc-widget-config")
    if (!cfg) {
      cfg = d.createElement("div")
      cfg.className = "zc-widget-config"
      cfg.setAttribute("data-restaurant", "380678")
      cfg.setAttribute("data-open", "")
      cfg.setAttribute("data-primary-color", "ad9964")
      d.body.appendChild(cfg)
    }
    cfg.setAttribute("data-lang", (d.documentElement.lang || "nl").slice(0, 2))
    var el = d.getElementsByTagName(s)[0]
    if (d.getElementById(id) || el.parentNode == null) return
    var js = d.createElement(s)
    js.id = id
    js.src = "https://sdk.zenchef.com/v1/sdk.min.js"
    el.parentNode.insertBefore(js, el)
  })(document, "script", "zenchef-sdk")

/* 23 sep 2026 - telefoonnummer aantikbaar maken.
     Het nummer staat als gewone tekst in de tekstblokken (startpagina en privacybeleid,
     in de drie talen). Dit script zet elk voorkomen om in een tel:-link met dezelfde kleur
     als de tekst eromheen, zodat het op een telefoon rechtstreeks belt. */
;(function (d) {
    var NR = /(\+\s?32\s*\(?0?\)?\s*3|0\s*3)[\s./-]*290[\s./-]*77[\s./-]*11/g
    var SKIP = { A: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, BUTTON: 1, INPUT: 1 }
    function run () {
      if (!d.body) return
      var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          NR.lastIndex = 0
          if (!NR.test(n.nodeValue)) return NodeFilter.FILTER_REJECT
          for (var p = n.parentNode; p && p !== d.body; p = p.parentNode) {
            if (SKIP[p.nodeName]) return NodeFilter.FILTER_REJECT
          }
          return NodeFilter.FILTER_ACCEPT
        }
      })
      var todo = [], n
      while ((n = w.nextNode())) todo.push(n)
      todo.forEach(function (node) {
        var frag = d.createDocumentFragment(), s = node.nodeValue, last = 0, m
        NR.lastIndex = 0
        while ((m = NR.exec(s))) {
          if (m.index > last) frag.appendChild(d.createTextNode(s.slice(last, m.index)))
          var a = d.createElement("a")
          a.href = "tel:+3232907711"
          var NS = "http://www.w3.org/2000/svg"
          var ic = d.createElementNS(NS, "svg")
          ic.setAttribute("viewBox", "0 0 24 24")
          ic.setAttribute("width", "1em")
          ic.setAttribute("height", "1em")
          ic.setAttribute("fill", "currentColor")
          ic.setAttribute("aria-hidden", "true")
          ic.style.verticalAlign = "-0.12em"
          ic.style.marginRight = "0.35em"
          var pt = d.createElementNS(NS, "path")
          pt.setAttribute("d", "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z")
          ic.appendChild(pt)
          a.appendChild(ic)
          a.appendChild(d.createTextNode(m[0]))
          a.style.whiteSpace = "nowrap"
          a.style.color = "inherit"
          a.style.textDecoration = "none"
          frag.appendChild(a)
          last = m.index + m[0].length
        }
        if (last < s.length) frag.appendChild(d.createTextNode(s.slice(last)))
        node.parentNode.replaceChild(frag, node)
      })
    }
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", run)
    else run()
    setTimeout(run, 1500)
  })(document)

;(function(){
  function avpLinks(){
    var lang = (document.documentElement.lang || "nl").slice(0,2).toLowerCase()
    var base = (document.documentElement.getAttribute("data-root") || "") + (lang === "nl" ? "" : lang + "/")
    var tab = {
      nl: [["Over ons", base+"#m311"],["Menu", base+"#m315"],["Wijnkaart", base+"wijnkaart"],["Praktisch", base+"praktisch"],["Reserveren", "#zc-action-open"],["Foto's", base+"#m442"],["Cadeaubon", base+"#m488"],["Contact", base+"contact"]],
      en: [["About us", base+"#m311"],["Menu", base+"#m315"],["Wine list", base+"wijnkaart"],["Practical", base+"practical"],["Book", "#zc-action-open"],["Gallery", base+"#m442"],["Gift voucher", base+"#m488"],["Contact", base+"contact"]],
      fr: [["\u00c0 propos", base+"#m311"],["La carte", base+"#m315"],["Carte des vins", base+"carte-des-vins"],["Pratique", base+"pratique"],["R\u00e9server", "#zc-action-open"],["Photos", base+"#m442"],["Bon cadeau", base+"#m488"],["Contact", base+"contact"]],
      de: [["\u00dcber uns", base+"#m311"],["Men\u00fc", base+"#m315"],["Weinkarte", base+"weinkarte"],["Praktisches", base+"praktisches"],["Reservieren", "#zc-action-open"],["Fotos", base+"#m442"],["Gutschein", base+"#m488"],["Kontakt", base+"kontakt"]]
    }
    var rows = tab[lang] || tab.nl
    var out = []
    for (var i = 0; i < rows.length; i++) { var a = document.createElement("a"); a.textContent = rows[i][0]; a.href = rows[i][1]; out.push(a) }
    return out
  }
  function init(){
    if (document.querySelector(".avp-burger")) return
    var src = document.getElementById("m407")
    if (!src) { var a0 = document.querySelector(".header-rows a[href*='m311']"); src = a0 && a0.closest(".module-container") }
    var bar = src ? src.closest(".uc-row") : null
    if (!bar) bar = document.querySelector(".header-rows .uc-row")
    var btn = document.createElement("button")
    btn.className = "avp-burger"
    btn.type = "button"
    btn.setAttribute("aria-label", "Menu")
    btn.setAttribute("aria-expanded", "false")
    btn.innerHTML = '<span class="avp-label">Menu</span><span class="avp-bars"></span>'
    document.body.appendChild(btn)
    function place(){ try { if (!bar) return; var r = bar.getBoundingClientRect(); btn.style.top = Math.max(4, Math.round(r.top + (r.height - 44) / 2)) + "px" } catch (e) {} }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, { passive: true })
    var panel = document.createElement("nav")
    panel.className = "avp-panel"
    var links = src ? src.querySelectorAll("a") : avpLinks()
    for (var i = 0; i < links.length; i++) {
      var c = links[i].cloneNode(true)
      c.removeAttribute("style")
      c.textContent = (links[i].textContent || "").replace(/\s+/g, " ").trim()
      panel.appendChild(c)
    }
    document.body.appendChild(panel)
    function close(){ document.body.classList.remove("avp-open"); btn.setAttribute("aria-expanded", "false") }
    btn.addEventListener("click", function(){
      var open = document.body.classList.toggle("avp-open")
      btn.setAttribute("aria-expanded", open ? "true" : "false")
      place()
    })
    panel.addEventListener("click", function(e){
      var a = e.target.closest("a")
      if (!a) return
      close()
      if ((a.getAttribute("href") || "").indexOf("zc-action-open") > -1) {
        var o = document.querySelector(".header-rows a[href*='zc-action-open']")
        if (o) { e.preventDefault(); setTimeout(function(){ o.click() }, 280) }
      }
    })
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") close() })
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init)
  else init()
  setTimeout(init, 1500)
})()

;(function(){
  function init(){
    if (document.getElementById('avp-belknop')) return
    var labels = {nl:'Bel Au Vieux Port', en:'Call Au Vieux Port', fr:'Appeler Au Vieux Port', de:'Au Vieux Port anrufen'}
    var code = (document.documentElement.lang || 'nl').slice(0,2).toLowerCase()
    var label = labels[code] || labels.nl
    var a = document.createElement('a')
    a.id = 'avp-belknop'
    a.href = 'tel:+3232907711'
    a.setAttribute('aria-label', label)
    a.title = label
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z"></path></svg>'
    document.body.appendChild(a)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
  setTimeout(init, 1500)
})()



;(function(){function start(){var rij=document.querySelector('.uc-row[data-id="153"]');if(!rij)return;var f=rij.querySelector("iframe");if(!f){setTimeout(start,800);return;}var src=f.getAttribute("src")||"";if(src.indexOf("enablejsapi")===-1){f.setAttribute("src",src+(src.indexOf("?")>-1?"&":"?")+"enablejsapi=1&origin="+encodeURIComponent(location.origin));}var vorige=-1;window.addEventListener("message",function(e){if(String(e.origin).indexOf("youtube.com")===-1)return;var d;try{d=JSON.parse(e.data);}catch(err){return;}if(!d||!d.info||typeof d.info.currentTime!=="number")return;var t=d.info.currentTime;if(vorige>=0&&t>vorige+0.2){rij.classList.add("avp-vid");}vorige=t;});var n=0;var tm=setInterval(function(){n++;try{f.contentWindow.postMessage('{"event":"listening","id":1}',"*");}catch(err){}if(rij.classList.contains("avp-vid")||n>120){clearInterval(tm);}},1000);}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",start);}else{start();}})();

;(function(){
 var P=[["m410","m413"],["m423","m425"],["m427","m429"],["m431","m433"]],aan=false;
 function voeg(){ if(aan)return; P.forEach(function(p){ try{
  var N=document.getElementById(p[0]),Q=document.getElementById(p[1]); if(!N||!Q)return;
  var nc=N.querySelector(".uc-content"),pc=Q.querySelector(".uc-content"); if(!nc||!pc)return;
  var r=[].slice.call(nc.children),x=[].slice.call(pc.children); if(r.length!==x.length)return;
  r.forEach(function(e,i){ var t=(x[i].textContent||"").replace(/\u00a0/g," ").trim(); if(!t)return; var s=document.createElement("span"); s.className="avp-prijs"; s.textContent=t; e.appendChild(s); });
  N.classList.add("avp-lijst"); var kn=N.closest(".column"),kq=Q.closest(".column"); if(kn)kn.classList.add("avp-kol"); if(kq)kq.classList.add("avp-weg");
 }catch(e){} }); aan=true; }
 function weg(){ if(!aan)return; try{
  [].forEach.call(document.querySelectorAll(".avp-prijs"),function(s){ s.parentNode.removeChild(s); });
  [].forEach.call(document.querySelectorAll(".avp-lijst"),function(e){ e.classList.remove("avp-lijst"); });
  [].forEach.call(document.querySelectorAll(".avp-kol"),function(e){ e.classList.remove("avp-kol"); });
  [].forEach.call(document.querySelectorAll(".avp-weg"),function(e){ e.classList.remove("avp-weg"); });
 }catch(e){} aan=false; }
 function check(){ if(window.innerWidth<=700){ voeg(); } else { weg(); } }
 function start(){ setTimeout(check,300); }
 if(document.readyState!=="loading"){ start(); } else { document.addEventListener("DOMContentLoaded",start); }
 var t; window.addEventListener("resize",function(){ clearTimeout(t); t=setTimeout(check,200); });
})();

/* avp-menu-sluit-25okt - mobiel menu sluit nu ook bij een ankerlink op dezelfde pagina */
(function(){
function sluit(){
document.body.classList.remove("avp-open");
var b=document.querySelector(".avp-burger");
if(b)b.setAttribute("aria-expanded","false");
}
document.addEventListener("click",function(e){
var t=e.target;
if(!t||!t.closest)return;
if(!t.closest(".avp-panel a"))return;
sluit();setTimeout(sluit,80);setTimeout(sluit,400);
},true);
})();
