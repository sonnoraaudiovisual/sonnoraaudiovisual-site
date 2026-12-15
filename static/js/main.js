(function () {
  var cfg = window.SONNORA || {};

  function track(evento, conversao) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', evento);
    if (cfg.adsId && conversao) window.gtag('event', 'conversion', { send_to: cfg.adsId + '/' + conversao });
  }

  // Menu do celular
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
  }

  // Cliques no WhatsApp (conversão)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (a) track('whatsapp_click', cfg.convWa);
  });

  // Filtros (portfólio e locação)
  document.querySelectorAll('.filtros').forEach(function (grupo) {
    var grid = grupo.parentElement.querySelector('[data-filtravel]');
    grupo.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !grid) return;
      grupo.querySelectorAll('button').forEach(function (x) { x.classList.toggle('ativo', x === b); });
      var f = b.getAttribute('data-filtro');
      grid.querySelectorAll('[data-cat]').forEach(function (item) {
        if (f === 'todos' || item.getAttribute('data-cat') === f) item.removeAttribute('data-oculto');
        else item.setAttribute('data-oculto', '');
      });
    });
  });

  // Ampliar fotos da galeria
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-lightbox]');
    if (!a) return;
    e.preventDefault();
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<img alt="">';
    box.querySelector('img').src = a.getAttribute('href');
    box.addEventListener('click', function () { box.remove(); });
    document.addEventListener('keydown', function esc(k) { if (k.key === 'Escape') { box.remove(); document.removeEventListener('keydown', esc); } });
    document.body.appendChild(box);
  });

  // Formulário de contato
  var form = document.getElementById('form-contato');
  if (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var falta = ['nome', 'telefone', 'mensagem'].filter(function (k) { return !String(d.get(k) || '').trim(); });
      if (falta.length) { msg.textContent = 'Preencha nome, telefone e mensagem.'; return; }

      var texto = 'Olá! Vim pelo site e gostaria de um orçamento.\n\n' +
        '*Nome:* ' + d.get('nome') + '\n' +
        '*Telefone:* ' + d.get('telefone') + '\n' +
        (d.get('email') ? '*E-mail:* ' + d.get('email') + '\n' : '') +
        (d.get('tipo') ? '*Tipo de evento:* ' + d.get('tipo') + '\n' : '') +
        (d.get('data') ? '*Data:* ' + d.get('data').split('-').reverse().join('/') + '\n' : '') +
        (d.get('cidade') ? '*Cidade:* ' + d.get('cidade') + '\n' : '') +
        '*Mensagem:* ' + d.get('mensagem');
      var wa = 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(texto);

      track('form_submit', cfg.convForm);

      if (cfg.formspree) {
        msg.textContent = 'Enviando...';
        fetch(cfg.formspree, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error();
            form.reset();
            msg.innerHTML = 'Recebemos sua mensagem! Em breve entraremos em contato. Se preferir, <a href="' + wa + '" target="_blank" rel="noopener">fale agora pelo WhatsApp</a>.';
          })
          .catch(function () {
            msg.innerHTML = 'Não foi possível enviar. <a href="' + wa + '" target="_blank" rel="noopener">Envie pelo WhatsApp</a>.';
          });
      } else {
        // Sem serviço de formulário configurado: envia o pedido completo pelo WhatsApp
        msg.textContent = 'Abrindo o WhatsApp com seu pedido preenchido. É só tocar em enviar!';
        window.location.href = wa;
      }
    });
  }
})();
