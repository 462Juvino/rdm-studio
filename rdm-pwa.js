/* RDM Studio instalável: registra o service worker e mostra o botão
   "📱 Instalar app" quando o celular permite. Some se já estiver no app,
   se a pessoa fechar (volta em 14 dias) e nunca aparece em painel/live. */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  var path = location.pathname;
  if (/painel|-live\.html|demo\.html|celular\.html|controle-celular|camera-celular/.test(path)) return;
  var jaApp = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (jaApp) return;
  try {
    var fechou = +localStorage.getItem('rdm-instalar-fechou') || 0;
    if (Date.now() - fechou < 14 * 24 * 3600 * 1000) return;
  } catch (e) {}
  var promptGuardado = null;
  var ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var caixa = null;

  function fechar() {
    try { localStorage.setItem('rdm-instalar-fechou', String(Date.now())); } catch (e) {}
    if (caixa) caixa.remove();
  }
  function mostrar() {
    if (caixa || !document.body) return;
    caixa = document.createElement('div');
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-label', 'Instalar o app da RDM Studio');
    caixa.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99990;max-width:430px;margin:0 auto;background:#0d1526;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:12px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 12px 34px rgba(0,0,0,.45);font-family:system-ui,-apple-system,"Segoe UI",sans-serif';
    caixa.innerHTML =
      '<img src="imagens/logo.png" alt="" width="46" height="46" style="border-radius:11px;flex:0 0 auto">' +
      '<div style="flex:1;min-width:0"><strong style="display:block;font-size:15px">RDM Studio no celular</strong>' +
      '<span style="display:block;font-size:13px;opacity:.82;line-height:1.35">' +
      (ehIOS && !promptGuardado ? 'Toque em Compartilhar e depois em “Adicionar à Tela de Início”.' : 'Instale o app e abra os jogos direto da tela inicial.') +
      '</span></div>' +
      (ehIOS && !promptGuardado ? '' : '<button type="button" id="rdm-instalar-btn" style="flex:0 0 auto;background:#2563eb;color:#fff;border:0;border-radius:11px;padding:11px 14px;font-size:14px;font-weight:700;cursor:pointer">📱 Instalar</button>') +
      '<button type="button" id="rdm-instalar-x" aria-label="Fechar" style="flex:0 0 auto;background:transparent;color:#fff;border:0;font-size:19px;line-height:1;padding:6px;cursor:pointer;opacity:.75">×</button>';
    document.body.appendChild(caixa);
    caixa.querySelector('#rdm-instalar-x').addEventListener('click', fechar);
    var btn = caixa.querySelector('#rdm-instalar-btn');
    if (btn) btn.addEventListener('click', function () {
      if (!promptGuardado) return;
      promptGuardado.prompt();
      promptGuardado.userChoice.then(function (r) {
        promptGuardado = null;
        if (r && r.outcome === 'accepted') { if (caixa) caixa.remove(); }
        else fechar();
      }).catch(fechar);
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    promptGuardado = e;
    setTimeout(mostrar, 1200);
  });
  window.addEventListener('appinstalled', function () { if (caixa) caixa.remove(); });
  if (ehIOS) setTimeout(mostrar, 2500);
})();
