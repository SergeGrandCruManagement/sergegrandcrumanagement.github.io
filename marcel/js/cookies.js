/* 14 sep 2026 - cookietoestemming. Google Consent Mode: zonder toestemming worden er geen meetcookies geplaatst en wordt er niets gemeten. */
(function(){
  var KEY='cc-consent';
  var META_ID='AW-835787567';
  var val=null; try{val=window.localStorage.getItem(KEY);}catch(e){}
  var granted=(val==='all');
  window.__ccGranted=granted;

  function A(){return arguments;}
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.unshift(A('consent','default',{
    ad_storage:granted?'granted':'denied',
    ad_user_data:granted?'granted':'denied',
    ad_personalization:granted?'granted':'denied',
    analytics_storage:granted?'granted':'denied',
    functionality_storage:'granted',
    security_storage:'granted'
  }));

  function laadTag(){
    if(!/(^|\.)restaurantmarcel\.be$/.test(location.hostname)){return;} /* testversie: niet meten */
    if(window.__ccTagGeladen){return;} window.__ccTagGeladen=true;
    var s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+META_ID;
    document.head.appendChild(s);
    window.dataLayer.push(A('js', new Date()));
    window.dataLayer.push(A('config', META_ID));
  }

  /* de herovideo (YouTube) laadt pas na toestemming; tot dan blijft de foto staan */
  function laadYT(){
    if(window.matchMedia('(max-width:991px)').matches){return;}   /* op gsm enkel de foto */
    var f=document.querySelector('iframe[data-src]'), im=document.querySelector('.backgroundVideoImage'), vorige=-1, n=0;
    if(!f){return;}
    f.src=f.getAttribute('data-src')+'&enablejsapi=1&origin='+encodeURIComponent(location.origin); f.removeAttribute('data-src');
    /* de foto verdwijnt pas als de video echt speelt */
    window.addEventListener('message',function(e){
      if(String(e.origin).indexOf('youtube')<0){return;}
      var d; try{d=JSON.parse(e.data);}catch(x){return;}
      if(!d||!d.info||typeof d.info.currentTime!=='number'){return;}
      if(vorige>=0&&d.info.currentTime>vorige+0.2&&im){im.classList.add('hide-background-image');}
      vorige=d.info.currentTime;
    });
    var t=setInterval(function(){try{f.contentWindow.postMessage('{"event":"listening","id":1}','*');}catch(x){} if(++n>60){clearInterval(t);}},1000);
  }
  if(granted){laadTag(); if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',laadYT);} else {laadYT();} return;}

  function stripYT(){
    var v=document.querySelector('.vidoeYoutubeContent');
    if(v&&v.parentNode){v.parentNode.removeChild(v);}
    var img=document.querySelector('.backgroundVideoImage');
    if(img){img.classList.remove('hide-background-image');}
  }

  var root=document.documentElement.getAttribute('data-root')||'';
  var taal=(document.documentElement.lang||'nl').slice(0,2).toLowerCase(), pre=(taal==='en'||taal==='fr'||taal==='de')?'/'+taal:'';
  var T={
    '':{t:'Wij gebruiken cookies om te meten hoe onze website gebruikt wordt. Zonder uw toestemming plaatsen wij die niet.',l:'Cookiebeleid',no:'Weigeren',ok:'Aanvaarden',link:'Cookies'},
    '/en':{t:'We use cookies to measure how our website is used. We do not place them without your consent.',l:'Cookie policy',no:'Decline',ok:'Accept',link:'Cookies'},
    '/fr':{t:"Nous utilisons des cookies pour mesurer l'utilisation de notre site. Nous ne les d\u00e9posons pas sans votre accord.",l:'Politique de cookies',no:'Refuser',ok:'Accepter',link:'Cookies'},
    '/de':{t:'Wir verwenden Cookies, um zu messen, wie unsere Website genutzt wird. Ohne Ihre Zustimmung setzen wir diese nicht.',l:'Cookie-Richtlinie',no:'Ablehnen',ok:'Akzeptieren',link:'Cookies'}
  }[pre];

  function css(){
    if(document.getElementById('cc-css')){return;}
    var s=document.createElement('style'); s.id='cc-css';
    s.textContent='#cc-bar{position:fixed !important;left:10px !important;right:10px !important;bottom:78px !important;top:auto !important;z-index:2147483000 !important;background:#1f1f1f;color:#f2f0eb;font:400 14px/1.55 Inter,system-ui,-apple-system,sans-serif;padding:16px 18px;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;border-radius:3px;box-shadow:0 2px 18px rgba(0,0,0,.35);box-sizing:border-box}'
      +'#cc-bar p{margin:0;flex:1 1 240px;min-width:0;color:#f2f0eb}'
      +'#cc-bar a{color:#DBB445 !important;text-decoration:underline}'
      +'#cc-bar button{font:inherit;border:1px solid #DBB445;border-radius:2px;padding:9px 20px;cursor:pointer;background:transparent;color:#DBB445;white-space:nowrap}'
      +'#cc-bar button.cc-ok{background:#DBB445;color:#1f1f1f}'
      +'#cc-link{position:fixed !important;left:10px !important;right:auto !important;bottom:8px !important;top:auto !important;z-index:2147482000 !important;font:400 12px/1 Inter,system-ui,sans-serif;color:#555;background:rgba(255,255,255,.92);padding:5px 9px;border-radius:2px;text-decoration:none;border:1px solid rgba(0,0,0,.12)}'
      +'@media(min-width:900px){#cc-bar{right:auto !important;width:660px;bottom:20px !important;left:20px !important}}'
      +'@media(max-width:600px){#cc-bar{font-size:13px;padding:14px}#cc-bar button{flex:1 1 40%}}';
    document.head.appendChild(s);
  }

  function addLink(){
    if(document.getElementById('cc-link')){return;}
    var a=document.createElement('a'); a.id='cc-link'; a.href='#'; a.textContent=T.link;
    a.onclick=function(e){e.preventDefault(); try{window.localStorage.removeItem(KEY);}catch(err){} location.reload();};
    document.body.appendChild(a);
  }

  function choose(v){
    try{window.localStorage.setItem(KEY,v);}catch(e){}
    var b=document.getElementById('cc-bar'); if(b&&b.parentNode){b.parentNode.removeChild(b);}
    if(v==='all'){location.reload();} else {addLink();}
  }

  function bar(){
    stripYT(); css();
    if(val==='none'){addLink(); return;}
    var d=document.createElement('div'); d.id='cc-bar';
    var t=document.createElement('p'); t.appendChild(document.createTextNode(T.t+' '));
    var a=document.createElement('a'); a.href=root+(pre?pre.slice(1)+'/':'')+'cookie-policy'; a.textContent=T.l; t.appendChild(a);
    var no=document.createElement('button'); no.textContent=T.no; no.onclick=function(){choose('none');};
    var ok=document.createElement('button'); ok.className='cc-ok'; ok.textContent=T.ok; ok.onclick=function(){choose('all');};
    d.appendChild(t); d.appendChild(no); d.appendChild(ok);
    document.body.appendChild(d);
  }

  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',bar);} else {bar();}
})();
