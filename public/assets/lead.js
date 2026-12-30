(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzmJSy4a75OnqOShXtzg0yQQlpcRxiC1NWOtBgfQe9cPpCc5sDMiXEO9xhHrpZFWGtPnQ/exec';
  var TOKEN = '';

  try {
    if (/[?&](gclid|gbraid|wbraid|utm_source)=/i.test(location.search)) {
      sessionStorage.setItem('lead_landing', location.href);
    }
  } catch (e) {}

  function paginaOrigem() {
    try { return sessionStorage.getItem('lead_landing') || location.href; }
    catch (e) { return location.href; }
  }

  function origemDe(pagina) {
    return /[?&](gclid|gbraid|wbraid)=|[?&]utm_source=google/i.test(pagina) ? 'google' : 'organico';
  }

  function enviar(payload) {
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      } else {
        fetch(ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: body
        });
      }
    } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;

    var href = a.getAttribute('href') || '';
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(href)) {
      var pagina = paginaOrigem();
      enviar({
        token: TOKEN,
        nome: 'Lead WhatsApp',
        pagina: pagina,
        origem: origemDe(pagina),
        evento: 'whatsapp_click',
        canal: 'whatsapp',
        destino: href
      });
    } else if (/^tel:/i.test(href)) {
      var origem = paginaOrigem();
      enviar({
        token: TOKEN,
        nome: 'Lead telefone',
        pagina: origem,
        origem: origemDe(origem),
        evento: 'phone_click',
        canal: 'telefone',
        destino: href
      });
    }
  }, true);
})();
