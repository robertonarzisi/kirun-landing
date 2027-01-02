/* KiRun — banner cookie e caricamento condizionato di Google Analytics 4 e del Meta Pixel «KiRun Landing».
   GA4: proprietà «ki-run.it» (G-RDG3MP8FVV), la stessa del sito, qui con host go.ki-run.it (dal 02/01/2027):
   page_view, view_item sulle pagine evento, begin_checkout al clic su «Prenota», generate_lead quando parte
   una richiesta informazioni (in richiesta-info.js). Stessi nomi degli eventi del sito ki-run.it.
   Pixel, eventi browser: PageView e ClickPrenota (custom). Il Lead vero (prenotazione) arriva
   dal server via Conversions API (n8n Booking Landing), cosi non si contano due volte.
   GA4 e pixel partono SOLO dopo «Accetta». La scelta vive in localStorage per 365 giorni
   e si cambia dalla pagina /cookie/ (window.kirunConsenso.reset()).
   La chiave è cambiata il 02/01/2027 (era kirun_consenso_meta): chi aveva accettato il solo pixel
   rivede il banner, perché il consenso dato allora non copriva Google Analytics. */
(function () {
  var PIXEL = '990831093973383';
  var GA4 = 'G-RDG3MP8FVV';
  var KEY = 'kirun_consenso_tracciamento';
  var GIORNI = 365;
  var lang = (document.documentElement.lang || 'it').slice(0, 2);
  var T = lang === 'en' ? {
    testo: 'We use Google Analytics and the Meta pixel to see where visits to this page come from and to show you relevant KiRun ads on Facebook and Instagram. No other tracking.',
    info: 'Cookie policy', ok: 'Accept', no: 'Decline', infoUrl: '/cookie/#en'
  } : {
    testo: 'Usiamo Google Analytics e il pixel Meta per capire da dove arrivano le visite a questa pagina e per mostrarti annunci KiRun pertinenti su Facebook e Instagram. Nessun altro tracciamento.',
    info: 'Informativa cookie', ok: 'Accetta', no: 'Rifiuta', infoUrl: '/cookie/'
  };

  function leggi() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!v || !v.t || Date.now() - v.t > GIORNI * 864e5) return null;
      return v.scelta;
    } catch (e) { return null; }
  }
  function scrivi(scelta) {
    try { localStorage.setItem(KEY, JSON.stringify({ scelta: scelta, t: Date.now() })); } catch (e) {}
  }
  function slug() {
    var m = location.pathname.match(/\/eventi\/([^\/]+)/);
    return m ? m[1] : location.pathname;
  }
  function evento() { return /\/eventi\/[^\/]+/.test(location.pathname); }
  function titolo() {
    var h = document.querySelector('h1');
    return (h && h.textContent.replace(/\s+/g, ' ').trim()) || slug();
  }
  function caricaGA4() {
    if (window.kirunGA4) return;
    window.kirunGA4 = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA4, { anonymize_ip: true });
    if (evento()) gtag('event', 'view_item', { items: [{ item_id: slug(), item_name: titolo() }] });
    document.querySelectorAll('a.cta').forEach(function (a) {
      a.addEventListener('click', function () {
        try { gtag('event', 'begin_checkout', { items: [{ item_id: slug(), item_name: titolo() }] }); } catch (e) {}
      });
    });
  }
  function caricaPixel() {
    if (window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL);
    fbq('track', 'PageView');
    var nome = slug();
    document.querySelectorAll('a.cta').forEach(function (a) {
      a.addEventListener('click', function () { fbq('trackCustom', 'ClickPrenota', { content_name: nome }); });
    });
  }
  function stile() {
    if (document.getElementById('kirun-cookie-css')) return;
    var s = document.createElement('style');
    s.id = 'kirun-cookie-css';
    s.textContent =
      '#kirun-cookie{position:fixed;left:0.75rem;right:0.75rem;bottom:4.25rem;z-index:50;max-width:36rem;margin:0 auto;' +
      'background:#fff;color:#22334A;border:1px solid #DDE5EC;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.18);' +
      'padding:0.9rem 1rem;font:400 0.875rem/1.45 "Poppins","Segoe UI",system-ui,sans-serif}' +
      '@media(min-width:940px){#kirun-cookie{bottom:1rem;left:1rem;right:auto}}' +
      '#kirun-cookie p{margin:0 0 0.7rem}' +
      '#kirun-cookie a{color:#203A5D}' +
      '#kirun-cookie .azioni{display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap}' +
      '#kirun-cookie button{font:inherit;font-weight:500;border-radius:8px;padding:0.5rem 1rem;cursor:pointer;border:1px solid #203A5D;background:#fff;color:#203A5D}' +
      '#kirun-cookie button.ok{background:#F76716;border-color:#F76716;color:#fff}' +
      '#kirun-cookie button:focus-visible{outline:3px solid #203A5D;outline-offset:2px}';
    document.head.appendChild(s);
  }
  function mostraBanner() {
    if (document.getElementById('kirun-cookie')) return;
    stile();
    var d = document.createElement('div');
    d.id = 'kirun-cookie';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', T.info);
    d.innerHTML = '<p>' + T.testo + ' <a href="' + T.infoUrl + '">' + T.info + '</a></p>' +
      '<div class="azioni"><button type="button" class="ok">' + T.ok + '</button>' +
      '<button type="button" class="no">' + T.no + '</button></div>';
    d.querySelector('.ok').addEventListener('click', function () { scrivi('si'); d.remove(); carica(); });
    d.querySelector('.no').addEventListener('click', function () { scrivi('no'); d.remove(); });
    document.body.appendChild(d);
  }
  function carica() {
    try { caricaGA4(); } catch (e) {}
    caricaPixel();
  }
  function avvia() {
    var scelta = leggi();
    if (scelta === 'si') carica();
    else if (scelta !== 'no') mostraBanner();
  }
  window.kirunConsenso = {
    stato: leggi,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} mostraBanner(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();
})();
