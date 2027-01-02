/* KiRun — mini-form «Richiedi informazioni» sulle landing evento.
   Invia la richiesta al webhook n8n kirun-richiesta-info; la pratica nasce in Airtable e
   la persona riceve subito l'email di conferma. Nessun cookie proprio; se il visitatore ha accettato il pixel, inoltra anche _fbp/_fbc\n   per l'abbinamento CAPI (coperto dal consenso marketing, senza il quale il Lead non parte). */
(function () {
  var form = document.querySelector('#richiedi-info form');
  if (!form) { return; }
  var lang = (document.documentElement.lang || 'it').slice(0, 2);
  var T = lang === 'en' ? {
    ok: 'Thank you! Check your inbox: we have sent you a confirmation and will reply as soon as possible.',
    err: 'Something went wrong. Please write to us directly at info@ki-run.it',
    wait: 'Sending…'
  } : {
    ok: 'Grazie! Controlla la posta: ti abbiamo inviato una conferma e ti rispondiamo al più presto.',
    err: 'Qualcosa non ha funzionato. Scrivici direttamente a info@ki-run.it',
    wait: 'Invio…'
  };
  function cookie(nome) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]+)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function fbcDaUrl() {
    try {
      var id = new URL(location.href).searchParams.get('fbclid');
      return id ? 'fb.1.' + Date.now() + '.' + id : '';
    } catch (e) { return ''; }
  }
  function eventKey() {
    var a = document.querySelector('a.cta[href*="tally.so"]');
    if (a) {
      try { var u = new URL(a.getAttribute('href')); var k = u.searchParams.get('event_key'); if (k) { return k; } } catch (e) {}
    }
    var m = location.pathname.match(/\/eventi\/([^\/]+)/);
    return m ? m[1].split('-').join('_') : '';
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var esito = form.querySelector('.esito');
    var bottone = form.querySelector('button[type="submit"]');
    /* NIENTE controllo honeypot lato client: l'autofill del browser può riempire anche
       campi invisibili (successo due volte, con «azienda» e col nome neutro) e un return
       muto qui butta via la richiesta di un cliente vero senza che nessuno se ne accorga.
       Il honeypot resta nel form SOLO per i bot che postano i campi grezzi al webhook:
       lo giudica il server, questo script non lo manda mai nel payload. */
    var dati = {
      rid: 'ri-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      nome: form.querySelector('[name="nome"]').value.trim(),
      email: form.querySelector('[name="email"]').value.trim(),
      domanda: form.querySelector('[name="domanda"]').value.trim(),
      consenso_marketing: form.querySelector('[name="consenso_marketing"]').checked,
      event_key: eventKey(),
      lang: lang.toUpperCase(),
      page_url: location.href.split('#')[0],
      fbp: cookie('_fbp'),
      fbc: cookie('_fbc') || fbcDaUrl()
    };
    bottone.disabled = true;
    bottone.textContent = T.wait;
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dati)
    }).then(function (r) {
      if (!r.ok) { throw new Error('http ' + r.status); }
      form.querySelectorAll('label, button, .privacy-nota').forEach(function (el) { el.hidden = true; });
      esito.textContent = T.ok;
      esito.hidden = false;
      if (window.fbq) { fbq('trackCustom', 'RichiestaInfo', { content_name: dati.event_key }); }
      // GA4 (caricato da consenso.js solo dopo «Accetta»): la richiesta informazioni è un lead, come sul sito
      if (window.kirunGA4 && window.gtag) { try { gtag('event', 'generate_lead', { form_id: 'landing_info', item_id: dati.event_key }); } catch (e) {} }
    }).catch(function () {
      esito.textContent = T.err;
      esito.hidden = false;
      bottone.disabled = false;
      bottone.textContent = form.getAttribute('data-label-invia') || 'Invia';
    });
  });
})();
