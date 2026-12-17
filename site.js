// Común a todas las páginas: botones de compra, año del pie, correo de soporte.
// Estadísticas anónimas (sin cookies ni IP): visitas, descargas y clics en comprar, por idioma y origen.
// Se envían a nuestro Worker de Cloudflare (license-server/worker.js, POST /v1/hit) y se ven con stats.sh.
function track(k) {
  try {
    if (location.hostname !== 'revivomac.com' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    const q = new URLSearchParams(location.search), ss = sessionStorage;
    let first = 0;
    if (!ss.getItem('rv_s')) {       // primera página de esta visita: recordamos de dónde vino
      first = 1; ss.setItem('rv_s', '1');
      ss.setItem('rv_r', document.referrer || ''); ss.setItem('rv_u', q.get('utm_source') || q.get('ref') || '');
    }
    // Idioma: el de la ruta (/es/...). Las páginas comunes (descarga, gracias) heredan el de la visita.
    let lang = (location.pathname.match(/^\/(es|pt|fr|de|it|ja)\//) || [])[1];
    if (/^\/(download|thanks)\.html$/.test(location.pathname)) lang = ss.getItem('rv_l') || (window.i18n && i18n.lang) || 'en';
    else { lang = lang || 'en'; ss.setItem('rv_l', lang); }
    const data = JSON.stringify({ k, p: location.pathname, l: lang, r: ss.getItem('rv_r') || '', u: ss.getItem('rv_u') || '', s: k === 'pageview' ? first : 0 });
    navigator.sendBeacon('https://revivo-license.revivomac.workers.dev/v1/hit', new Blob([data], { type: 'text/plain' }));
  } catch (_) {}
}
track('pageview');

document.addEventListener('click', e => {
  if (!e.target.closest('[data-buy]')) return;
  e.preventDefault();
  if (!REVIVO.checkoutUrl) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = i18n.t('soon');
    document.body.append(t); setTimeout(() => t.remove(), 2500); return;
  }
  track('buy_click');
  location.href = REVIVO.checkoutUrl;
});
document.querySelectorAll('[data-mail]').forEach(a => a.href = 'mailto:' + REVIVO.supportEmail);
const yr = document.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();

// Quien entra desde Windows, iPhone o Android no puede instalar Revivo: en vez de bajar un .dmg
// que no le sirve, le ofrecemos mandarse el enlace para abrirlo en su Mac.
const isMac = /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);   // el iPad también dice «Macintosh», pero es táctil
document.addEventListener('click', e => {
  const a = e.target.closest('[data-dl]');
  if (!a || isMac || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const home = new URL(i18n.home(i18n.lang), location.href).href.replace(/index\.html$/, '');
  const link = (document.querySelector('link[rel=canonical]') || {}).href || home;
  const box = document.createElement('div');
  box.className = 'nomac';
  box.innerHTML = `<div class="nmbox" role="dialog" aria-modal="true" aria-labelledby="nmt">
    <button class="nmx" aria-label="✕">✕</button>
    <div class="mark"><svg viewBox="0 0 64 64"><path d="M6 34h13l5-11 7 19 6-24 5 16h16" fill="none" stroke="#141210" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h2 id="nmt"></h2><p></p>
    <a class="btn nmmail"></a>
    <button class="btn ink nmcopy"></button>
    <a class="nmany"></a></div>`;
  box.querySelector('h2').textContent = i18n.t('nm_t');
  box.querySelector('p').textContent = i18n.t('nm_x');
  const mail = box.querySelector('.nmmail');
  mail.textContent = i18n.t('nm_mail');
  mail.href = `mailto:?subject=${encodeURIComponent(i18n.t('nm_subj'))}&body=${encodeURIComponent(link)}`;
  const copy = box.querySelector('.nmcopy');
  copy.textContent = i18n.t('nm_copy');
  copy.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => copy.textContent = i18n.t('nm_ok'), () => prompt('', link));
  const any = box.querySelector('.nmany');
  any.textContent = i18n.t('nm_any'); any.href = a.href;
  mail.addEventListener('click', () => track('mobile_link')); copy.addEventListener('click', () => track('mobile_link'));
  const close = () => box.remove();
  box.onclick = ev => { if (ev.target === box || ev.target.closest('.nmx')) close(); };
  document.addEventListener('keydown', function k(ev) { if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  document.body.append(box);
  mail.focus();
});

// Guías: los vídeos de la app se reproducen solo cuando se ven, y los gráficos se animan al aparecer.
const autoV = document.querySelectorAll('video[data-auto]'), bars = document.querySelectorAll('.bars');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (el.tagName === 'VIDEO') { if (still) return; if (e.isIntersecting) { el.play().catch(() => {}); } else el.pause(); }
    else if (e.isIntersecting) { el.classList.add('in'); io.unobserve(el); }
  }), { threshold: 0.35 });
  autoV.forEach(v => io.observe(v)); bars.forEach(b => io.observe(b));
} else bars.forEach(b => b.classList.add('in'));

// Barra fija de descarga en las guías: aparece al bajar y se esconde cuando ya se ve otro botón de descarga.
(() => {
  const bar = document.querySelector('#stickybar[data-guide]');
  if (!bar || !('IntersectionObserver' in window)) return;
  const seen = new Set();
  const upd = () => {
    const show = !seen.size && scrollY > 600;
    bar.classList.toggle('on', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    bar.querySelector('a').tabIndex = show ? 0 : -1;
  };
  const obs = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); upd(); });
  document.querySelectorAll('.qcta, .gcta, footer').forEach(w => obs.observe(w));
  addEventListener('scroll', upd, { passive: true });
})();
