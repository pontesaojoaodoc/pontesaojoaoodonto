(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzmJSy4a75OnqOShXtzg0yQQlpcRxiC1NWOtBgfQe9cPpCc5sDMiXEO9xhHrpZFWGtPnQ/exec';
  var TOKEN = '';
  var phone = '5511963181163';
  var modal = document.getElementById('lead-modal');
  var form = document.getElementById('lead-form');
  var error = document.getElementById('lead-error');
  var currentHref = 'https://wa.me/' + phone;
  var currentPlacement = 'other';

  try { if (/[?&](gclid|gbraid|wbraid|utm_source)=/.test(location.search)) sessionStorage.setItem('lead_landing', location.href); } catch (e) {}
  function paginaOrigem() { try { return sessionStorage.getItem('lead_landing') || location.href; } catch (e) { return location.href; } }
  function origemDe(p) { return /[?&](gclid|gbraid|wbraid)=|[?&]utm_source=google/i.test(p) ? 'google' : 'organico'; }
  function ehWhatsapp(h) { return /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(h || ''); }
  function ehTelefone(h) { return /^tel:/i.test(h || ''); }
  function enviar(payload) {
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      else fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body });
    } catch (e) {}
  }
  function openModal(a) {
    if (!modal) return;
    currentHref = a.getAttribute('href') || ('https://wa.me/' + phone);
    var area = a.closest('header, main, footer, .hero, .final-cta, .location, .floating');
    currentPlacement = area ? (a.closest('header') ? 'header' : a.closest('.hero') ? 'hero' : a.closest('.final-cta') ? 'final_cta' : a.closest('.floating') ? 'floating_whatsapp' : 'content') : 'other';
    modal.hidden = false; modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
    setTimeout(function () { var input = document.getElementById('lead-name'); if (input) input.focus(); }, 30);
  }
  function closeModal() { if (!modal) return; modal.hidden = true; modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); if (error) error.textContent = ''; }
  document.querySelectorAll('[data-lead-close]').forEach(function (el) { el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && modal && !modal.hidden) closeModal(); });
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var data = new FormData(form), nome = String(data.get('nome') || '').trim(), telefone = String(data.get('telefone') || '').trim(), interesse = String(data.get('interesse') || '').trim();
    if (!nome || !telefone) { if (error) error.textContent = 'Informe seu nome e seu WhatsApp para continuar.'; return; }
    var message = ['Olá! Vim pelo site da Ponte São João e gostaria de agendar uma avaliação.', 'Nome: ' + nome, 'WhatsApp: ' + telefone, interesse ? 'Como posso ajudar: ' + interesse : ''].filter(Boolean).join('\n');
    var destination = new URL(currentHref); destination.search = '?text=' + encodeURIComponent(message);
    var landing = paginaOrigem();
    enviar({ token: TOKEN, nome: nome, telefone: telefone, interesse: interesse, pagina: landing, origem: origemDe(landing), evento: 'whatsapp_form_submit', canal: 'whatsapp', placement: currentPlacement, destino: destination.toString() });
    window.open(destination.toString(), '_blank', 'noopener,noreferrer'); form.reset(); closeModal();
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
    var original = a.getAttribute('data-wa-original') || a.getAttribute('href');
    if (ehWhatsapp(original) && modal) { ev.preventDefault(); a.setAttribute('data-wa-original', original); openModal(a); return; }
    if (ehWhatsapp(original)) enviar({ token: TOKEN, nome: 'Lead WhatsApp', pagina: paginaOrigem(), origem: origemDe(paginaOrigem()), evento: 'whatsapp_click', canal: 'whatsapp', destino: original });
    else if (ehTelefone(original)) enviar({ token: TOKEN, nome: 'Lead telefone', pagina: paginaOrigem(), origem: origemDe(paginaOrigem()), evento: 'phone_click', canal: 'telefone', destino: original });
  }, true);
})();
