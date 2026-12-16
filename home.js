// Portada: el texto ya viene escrito en el HTML (bueno para Google). Esto solo añade
// lo que depende de config.js en el momento (precio, oferta, reseñas) y las animaciones.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
function reviews() {
  const list = (REVIVO.reviews || []).filter(r => r && r.text);
  $('hasreviews').hidden = !list.length;
  document.querySelector('#early .box:not(.solid)').hidden = !!list.length;
  const stars = n => `<div class="rvstars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></div>`;
  $('rvlist').innerHTML = list.map(r => `<div class="rv">${r.rating ? stars(Math.max(1, Math.min(5, r.rating | 0))) : ''}<q>${esc(r.text)}</q><div class="who"><span><b>${esc(r.name || '')}</b>${esc((r.mac || '').replace(/^\s*·\s*/, ''))}</span>${r.gb ? `<span class="gb">+${esc(r.gb)} GB</span>` : ''}</div></div>`).join('');
}
function render() {
  i18n.apply();
  const price = i18n.money(REVIVO.price);
  $('priceval').textContent = price;
  $('stickerprice').textContent = price;
  document.querySelectorAll('.wasp').forEach(el => el.textContent = i18n.money(REVIVO.regularPrice));
  $('zero').textContent = i18n.money(0).replace(/[.,]00(?=\D*$)/, '');
  document.querySelectorAll('[data-guar]').forEach(el => el.hidden = !(REVIVO.refundDays > 0));
  const f = REVIVO.founder || {};
  $('story').hidden = !(f.before && f.after);
  $('gbfrom').textContent = f.before; $('gbto').textContent = f.after;
}
// precios y lema: se encogen lo justo para no salirse de su tarjeta en ningún idioma
function fit() {
  document.querySelectorAll('#zero,#priceval,.stub .forever').forEach(el => {
    el.style.fontSize = '';
    const box = el.closest('.freeplan,.main,.stub'), cs = getComputedStyle(box);
    const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const width = () => el.tagName === 'B' ? el.getBoundingClientRect().width : el.scrollWidth;
    let fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
    while (width() > avail + .5 && n++ < 40) { fs *= .96; el.style.fontSize = fs.toFixed(1) + 'px'; }
  });
}
const renderFit = () => { render(); fit(); };
reviews(); renderFit(); i18n.bind(renderFit);
addEventListener('resize', fit);
if (document.fonts) document.fonts.ready.then(fit);

// animaciones al aparecer
const after = [15, 21, 17, 47];
const grow = () => [...document.querySelectorAll('#after div')].forEach((d, i) => d.style.flexBasis = after[i] + '%');
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  if (e.target.id === 'bars') setTimeout(grow, 500);
}), { threshold: .2 }) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
if (!io) grow();
const nav = document.querySelector('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });

document.addEventListener('click', e => {
  const img = e.target.closest('.feat img');
  if (img) { const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${img.src}" alt="">`; lb.onclick = () => lb.remove(); document.body.append(lb); }
});

// Barra fija con el botón de descarga: aparece al pasar el primer botón y se esconde
// cuando ya se ve otro botón de descarga (precio y final).
const bar = $('stickybar');
if (bar && 'IntersectionObserver' in window) {
  const seen = new Set();
  const watch = ['.hero .buybox', '#price', '.final', 'footer'].map(q => document.querySelector(q)).filter(Boolean);
  const upd = () => {
    const show = !seen.size && scrollY > 400;
    bar.classList.toggle('on', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    bar.querySelector('a').tabIndex = show ? 0 : -1;
  };
  const obs = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); upd(); });
  watch.forEach(w => obs.observe(w));
  addEventListener('scroll', upd, { passive: true });
}
