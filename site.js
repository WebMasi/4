/* Funciones compartidas: consentimiento de cookies y carga progresiva. */
(() => {
  const KEY = 'shopszx_cookie_choice_v1';
  const saved = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
  if (!saved && !document.querySelector('[data-cookie-banner]')) {
    const banner = document.createElement('aside');
    banner.dataset.cookieBanner = 'true';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Preferencias de cookies');
    banner.innerHTML = `<div class="cookie-copy"><strong>Tu privacidad importa.</strong><p>Usamos almacenamiento esencial para recordar preferencias y mantener funciones de la tienda. Consulta nuestra <a href="cookies.html">política de cookies</a> y nuestro <a href="privacidad.html">aviso de privacidad</a>.</p></div><div class="cookie-actions"><button type="button" data-choice="essential">Solo necesarias</button><button type="button" data-choice="all">Aceptar</button></div>`;
    Object.assign(banner.style, {position:'fixed',zIndex:'99999',left:'18px',right:'18px',bottom:'18px',maxWidth:'900px',margin:'auto',padding:'18px 20px',display:'flex',gap:'18px',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',background:'#111814',color:'#f4f5f2',border:'1px solid #ffffff30',borderRadius:'14px',boxShadow:'0 12px 45px #0008',font:'14px/1.5 Arial,sans-serif'});
    const style = document.createElement('style'); style.textContent = '[data-cookie-banner] p{margin:4px 0 0;color:#c3ccc5}[data-cookie-banner] a{color:#a2f0b9}[data-cookie-banner] button{border:1px solid #a2f0b9;border-radius:7px;padding:10px 13px;background:transparent;color:#fff;cursor:pointer}[data-cookie-banner] button[data-choice="all"]{background:#a2f0b9;color:#07100a;font-weight:700}[data-cookie-banner] .cookie-actions{display:flex;gap:8px}';
    document.head.append(style); document.body.append(banner);
    banner.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { try { localStorage.setItem(KEY, button.dataset.choice); } catch {} banner.remove(); style.remove(); }));
  }
  // Imágenes fuera de la primera vista: carga diferida y decodificación asíncrona.
  const optimize = root => root.querySelectorAll ? root.querySelectorAll('img').forEach((img, i) => {
    if (!img.hasAttribute('loading')) img.loading = i === 0 ? 'eager' : 'lazy';
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
  }) : null;
  optimize(document);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => { if (node.nodeType === 1) { if (node.matches?.('img')) { node.loading ||= 'lazy'; node.decoding ||= 'async'; } optimize(node); } }))).observe(document.documentElement, {childList:true,subtree:true});
})();
