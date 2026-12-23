/* Preview eCommerce El Rey · app principal (sin dependencias) */
(() => {
'use strict';
const R = window.REY, P = R.products;
const SSR = window.REY_SSR;   // build.cjs ejecuta esta app para escribir el contenido completo en cada HTML (SEO, IA y velocidad)
const PREVIEW = window.REY_ENV !== 'prod';   // build.cjs --prod marca REY_ENV='prod': se ocultan textos y rutas de demo
const CATALOGO = !!R.catalogo;   // sin pasarela: el pedido se envía por WhatsApp y nada se cobra en la página (data.js)
const VITRINA = !!R.vitrina;   // venta apagada (site.ventas): sin carrito; cada producto abre WhatsApp con su mensaje listo
const SINP = VITRINA ? 'Precio por WhatsApp' : 'Precio por confirmar';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => '$' + Math.round(n).toLocaleString('es-CO');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROOT = document.documentElement.dataset.root || './';
const BASE = new URL(ROOT, location.href).pathname;            // ruta absoluta de la raíz del sitio
const A = ROOT === '/' ? '/' : BASE;
const asset = p => A + 'assets/' + p;
const img = (id, s) => asset('img/' + id + (s ? '-' + s : '') + '.webp');
const url = r => A + r;
// Los enlaces fijos del menú y el pie vienen relativos ({{ROOT}}); se vuelven absolutos para que sigan funcionando al navegar dentro de la SPA.
if (ROOT !== '/') document.querySelectorAll('a[href], img[src]').forEach(a => { const k = a.tagName === 'IMG' ? 'src' : 'href', h = a.getAttribute(k); if (h && h.startsWith(ROOT)) a.setAttribute(k, BASE + h.slice(ROOT.length)) });
const byId = id => P.find(p => p.id === id);
const brandName = b => b === 'colchones' ? 'Colchones El Rey' : 'Muebles El Rey';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const COMBO_OFF = R.site && R.site.comboOff != null ? R.site.comboOff : 0.05;   // solo almohadas y complementos

/* ───── Íconos SVG uniformes (reemplazan cualquier emoji del sitio, del bot y del CRM) ───── */
const ICN = {
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/><path d="M5 19h14"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
  bed: '<path d="M3 19V7M21 19v-5a3 3 0 0 0-3-3h-8v5M3 14h18M3 17h18"/><circle cx="6.5" cy="11" r="1.5"/>',
  sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 1 1 4 0v5H3v-5zM6 17v2M18 17v2"/>',
  dining: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>',
  home: '<path d="M3 11 12 4l9 7M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2A5.5 5.5 0 0 1 21.5 20"/>',
  family: '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="12" cy="13" r="2.2"/><path d="M2 20a5 5 0 0 1 9-3M22 20a5 5 0 0 0-9-3M9 21a3 3 0 0 1 6 0"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
  heart: '<path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7l12-3v3"/><circle cx="16.5" cy="13.5" r="1.2"/>',
  play: '<path d="M7 4.5v15l12-7.5-12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  factory: '<path d="M3 20V10l5 3v-3l5 3V7l5 3v10H3zM7 17h2M12 17h2M17 17h1"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z"/><path d="m9 12 2 2 4-4"/>',
  flame: '<path d="M12 2.5c.8 3.2 5 5.3 5 10a5 5 0 0 1-10 0c0-2.3 1.1-3.8 2.4-5 .1 1.6.8 2.7 2 3.2-.6-2.9-.2-5.8.6-8.2Z"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.2-5-1s3.5 1 5 1zm0 0c1.5-3 5-3.2 5-1s-3.5 1-5 1z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  store: '<path d="M4 9h16l-1.5-4h-13L4 9zM5 9v11h14V9M9.5 20v-5h5v5"/>',
  paw: '<circle cx="6" cy="10" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12 12c-3 0-5.5 3.2-5.5 5.5 0 1.6 1.3 2.5 2.8 2.5 1.2 0 1.8-.6 2.7-.6s1.5.6 2.7.6c1.5 0 2.8-.9 2.8-2.5 0-2.3-2.5-5.5-5.5-5.5z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  bag: '<path d="M5 7h14l-1.2 12.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  bank: '<path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1.1-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 7.4 17 3 12 3z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21l-4-4z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  send: '<path d="M4 12 20 4l-4 16-4-7-8-1z"/>',
  wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.1-4.2A8.5 8.5 0 1 1 20.5 11.6z"/><path d="M9.2 8.3c.2 2.9 2.6 5.4 5.6 5.9l1.2-1.4 1.6.8-.4 1.7c-4.1.1-7.9-3.7-8-7.6l1.6-.6.9 1.6-.9 1"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  hotel: '<path d="M4 21V4h11v17M15 9h5v12M2 21h20M8 8h3M8 12h3M8 16h3"/>'
};
const icon = (n, c) => '<svg class="ei' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICN[n] || ICN.sparkle) + '</svg>';
const EMO = { '👑': 'crown', '🚚': 'truck', '🔒': 'lock', '💳': 'card', '⭐': 'star', '🛏️': 'bed', '🛏': 'bed', '🛋️': 'sofa', '🛋': 'sofa', '🍽️': 'dining', '🍽': 'dining', '🏠': 'home', '🏡': 'home', '🙋': 'user', '👫': 'users', '💑': 'users', '👨‍👩‍👧': 'family', '👧': 'family', '🎉': 'sparkle', '✨': 'sparkle', '💚': 'wallet', '💛': 'wallet', '🧡': 'wallet', '❤️': 'heart', '▶': 'play', '❚❚': 'pause', '🏭': 'factory', '🛡️': 'shield', '🛡': 'shield', '🔥': 'flame', '🎁': 'gift', '🔁': 'refresh', '↩️': 'undo', '↺': 'refresh', '🏬': 'store', '🐶': 'paw', '🐾': 'paw', '✅': 'check', '🛒': 'bag', '📍': 'pin', '🏦': 'bank', '📱': 'phone', '📦': 'box', '😕': 'alert', '📈': 'chart', '💬': 'chat', '🧾': 'receipt', '🎨': 'palette', '📏': 'ruler', '⏳': 'clock', '❌': 'x', '➤': 'send', '🏢': 'briefcase', '🏨': 'hotel' };
const EMO_RE = /(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}️?)*|❚❚|[▶➤↺]️?)/gu;
const KEEP = '©®™★☆✓✔✦';
const fx = s => s.replace(EMO_RE, m => { if (KEEP.includes(m)) return m; const k = EMO[m] || EMO[m.replace(/️/g, '')]; return k ? icon(k) : '' }).replace(/ {2,}/g, ' ');
// Cualquier HTML que se pinte pasa por fx: así ningún emoji llega a la pantalla y todos los íconos son iguales.
['innerHTML'].forEach(prop => { const d = Object.getOwnPropertyDescriptor(Element.prototype, prop); Object.defineProperty(Element.prototype, prop, { configurable: true, get() { return d.get.call(this) }, set(v) { d.set.call(this, typeof v === 'string' && EMO_RE.test(v) ? (EMO_RE.lastIndex = 0, fx(v)) : v); EMO_RE.lastIndex = 0 } }) });
const _iah = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (pos, html) { EMO_RE.lastIndex = 0; const ok = typeof html === 'string' && EMO_RE.test(html); EMO_RE.lastIndex = 0; return _iah.call(this, pos, ok ? fx(html) : html) };
window.REY_ICON = icon; window.REY_FX = fx;

/* ───── Medición: eventos al dataLayer (GTM los envía a GA4 y al píxel de Meta) + recorrido para el CRM.
   Cada evento lleva event_id para deduplicar con los eventos del servidor (API de Conversiones). ───── */
window.dataLayer = window.dataLayer || [];
const utm = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^(utm_|fbclid|gclid|ctwa)/.test(k)));
if (Object.keys(utm).length) store.set('rey.utm', utm);
// Formato: nombre del píxel de Meta en "event", nombre de GA4 en "ga4_event" y artículos en "ecommerce" (moneda COP).
const GA4 = { ViewContent: 'view_item', ViewItemList: 'view_item_list', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', AddShippingInfo: 'add_shipping_info', AddPaymentInfo: 'add_payment_info', Purchase: 'purchase', Lead: 'generate_lead', Search: 'search', Contact: 'contact' };
const gaItem = (p, si, color, qty = 1, price) => ({ item_id: p.id, item_name: p.name, item_brand: brandName(p.brand), item_category: p.cat, item_variant: [p.sizes[si] && p.sizes[si].l, color].filter(Boolean).join(' · '), quantity: qty, ...(price != null ? { price: Math.round(price) } : {}) });
const gaCart = ls => ls.map(l => gaItem(byId(l.id), l.size, l.color, l.qty, linePrice(l)));
function track(ev, input = {}) {
  const event_id = ev + '.' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const { items, ...data } = input;
  if (data.value == null) delete data.value; else { data.value = Math.round(data.value); data.currency = data.currency || 'COP' }
  if (data.content_ids) data.content_type = 'product';
  if (items && !data.contents) data.contents = items.map(i => ({ id: i.item_id, quantity: i.quantity, ...(i.price != null ? { item_price: i.price } : {}) }));
  const e = { ev, ...data, t: new Date().toLocaleTimeString('es-CO') }; delete e.contents;
  window.dataLayer.push({ ecommerce: null });   // siempre: si no, GTM reenvía los artículos del evento anterior
  window.dataLayer.push({ event: ev, event_id, ...data, ...(GA4[ev] ? { ga4_event: GA4[ev] } : {}), ...(items ? { ecommerce: { currency: 'COP', ...(data.value != null ? { value: data.value } : {}), ...(data.transaction_id ? { transaction_id: data.transaction_id } : {}), ...(data.payment_type ? { payment_type: data.payment_type } : {}), items } } : {}), ...store.get('rey.utm', {}) });
  const j = store.get('rey.journey', []); j.push(e); store.set('rey.journey', j.slice(-40));
  const log = $('#pixelLog'); if (log) { const d = document.createElement('div'); d.textContent = '▸ ' + ev + (data.name ? ' · ' + data.name : '') + (data.value ? ' · ' + money(data.value) : ''); log.append(d); log.scrollTop = 1e6; }
  return event_id;
}

/* ───── Carrito ───── */
let cart = VITRINA ? [] : store.get('rey.cart', []).filter(l => { const p = byId(l.id), s = p && p.sizes[l.size]; return s && !(CATALOGO && s.ref) });   // un carrito guardado antes puede traer algo que ya no existe o que hoy se cotiza
const lineKey = l => [l.id, l.size, l.color || ''].join('|');
const linePrice = l => { const p = byId(l.id); const s = p.sizes[l.size] || p.sizes[0]; return s.p * (1 - (l.disc || 0)); };
const cartTotals = () => {
  const g = { colchones: 0, muebles: 0 }; cart.forEach(l => g[byId(l.id).brand] += linePrice(l) * l.qty);
  return { ...g, total: g.colchones + g.muebles, items: cart.reduce((n, l) => n + l.qty, 0) };
};
function saveCart() { if (VITRINA) return; cart.forEach(l => { if (l.disc && l.parent && !cart.some(x => x.id === l.parent && !x.disc)) l.disc = 0 }); store.set('rey.cart', cart); const c = $('#cartCount'), n = cartTotals().items; c.textContent = n; $('#cartBtn').setAttribute('aria-label', 'Carrito, ' + n + ' producto' + (n === 1 ? '' : 's')); c.classList.toggle('on', n > 0); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
function addToCart(id, size, color, qty = 1, disc = 0, silent, parent) {
  const p = byId(id); if (!p || VITRINA) return false;
  size = size ?? p.defSize ?? 0; color = color ?? (p.colors ? p.colors[0].name : '');
  if (p.sizes[size] && p.sizes[size].ref) { toast('<div><b>' + esc(p.name) + '</b><br>Esta medida tiene precio por confirmar. <a href="' + waLink(quoteText(p, size, color)) + '" target="_blank" rel="noopener" data-wa>Cotízala por WhatsApp →</a></div>', 6000); return false }
  const l = { id, size, color, qty, disc }; if (parent) l.parent = parent; const ex = cart.find(x => lineKey(x) === lineKey(l));
  if (ex) { ex.qty = Math.min(9, ex.qty + qty); ex.disc = Math.max(ex.disc || 0, disc) } else cart.push(l);
  saveCart(); track('AddToCart', { name: p.name, value: linePrice(l) * qty, content_ids: [id], items: [gaItem(p, size, color, qty, linePrice(l))] });
  if (!silent) toast('<img src="' + lineImg(l, 400) + '" alt="">' + '<div><b>' + esc(p.name) + '</b> agregado<br><a href="#" data-open-cart>Ver carrito →</a></div>');
  return true;
}
let toastT; function toast(html, ms = 3600) { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

function openCart() {
  if (VITRINA) return;
  const d = $('#cart'), T = cartTotals();
  const groups = ['colchones', 'muebles'].filter(b => cart.some(l => byId(l.id).brand === b));
  const ups = ['almohada-viscoelastica', 'set-puff-mesa'].map(byId).find(p => p && !isRef(p, p.defSize || 0) && !cart.some(l => l.id === p.id));   // nunca se sugiere con un precio sin confirmar
  d.innerHTML = '<div class="dhead"><h3>Tu carrito (' + T.items + ')</h3><button class="x" data-close aria-label="Cerrar">×</button></div>' +
    (cart.length ? '<div class="dbody"><div class="ship-meter">🚚 <b>Envío GRATIS</b> en Pereira, Dosquebradas, Santa Rosa, Manizales, Armenia y Cartago. Lo confirmas con tu municipio en el siguiente paso.</div>' +
      groups.map(b => '<div class="cgroup"><h4><span>' + brandName(b) + '</span><span>' + money(T[b]) + '</span></h4>' + cart.map((l, i) => ({ l, i })).filter(x => byId(x.l.id).brand === b).map(({ l, i }) => { const p = byId(l.id); return '<div class="cline"><img src="' + lineImg(l, 400) + '" alt=""><div><b>' + esc(p.name) + '</b><span class="meta">' + esc(p.sizes[l.size].l) + (l.color ? ' · ' + esc(l.color) : '') + (l.disc ? ' · Combo -' + Math.round(l.disc * 100) + '%' : '') + giftTxt(l) + '</span><div class="mini-qty"><button data-q="' + i + '" data-d="-1" aria-label="Menos">−</button><span>' + l.qty + '</span><button data-q="' + i + '" data-d="1" aria-label="Más">+</button> <button class="rm" data-rm="' + i + '">Quitar</button></div></div><b>' + money(linePrice(l) * l.qty) + '</b></div>' }).join('') + '</div>').join('') +
      (ups ? '<div class="upsell"><img src="' + img(ups.imgs[0], 400) + '" alt=""><div style="flex:1"><b style="font-size:13.5px">Complétalo con ' + esc(ups.name) + '</b><br><span class="small muted">' + money(ups.price) + '</span></div><button class="btn sm" data-add="' + ups.id + '">Agregar</button></div>' : '') +
      (groups.length > 1 && !CATALOGO ? '<p class="small muted">🔒 Tu compra incluye productos de dos marcas: cada empresa recibe su parte y te envía su factura.</p>' : '') +
      '</div><div class="dfoot"><div class="totals"><div><span>Subtotal</span><span>' + money(T.total) + '</span></div><div><span>Envío</span><span>Gratis en 6 ciudades · ' + money(R.ship.fee) + ' en el resto</span></div><div class="grand"><span>Total sin envío</span><span>' + money(T.total) + '</span></div></div><a class="btn block shine" style="margin-top:14px" href="' + url('checkout/') + '" data-link data-close>' + (CATALOGO ? 'Continuar con el pedido →' : 'Finalizar compra →') + '</a><a class="btn block ghost" style="margin-top:8px" target="_blank" rel="noopener" data-wa href="' + waLink(cartText()) + '">' + (CATALOGO ? 'Enviarlo ya por WhatsApp' : 'Prefiero comprar por WhatsApp') + '</a><p class="small muted" style="text-align:center;margin:10px 0 0">' + (CATALOGO ? 'Un asesor confirma disponibilidad, entrega y forma de pago.' : 'Paga con ' + payMethods().map(k => PAY[k][0].replace(/^\S+\s/, '')).join(', ')) + '</p></div>'
      : '<div class="dbody" style="text-align:center;padding-top:60px"><div style="font-size:56px">👑</div><h3>Tu carrito está vacío</h3><p>Empieza por lo que más te cambia la vida: dormir bien.</p><a class="btn" href="' + url('colchones/') + '" data-link data-close>Ver colchones</a> <a class="btn ghost" style="margin-top:8px" href="' + url('muebles/') + '" data-link data-close>Ver muebles</a></div>');
  d.classList.add('on'); d.setAttribute('aria-hidden', 'false'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Carrito'); $('#scrim').classList.add('on'); setTimeout(() => $('.x', d)?.focus(), 60);
}
function closeAll() { $('#cart').classList.remove('on'); $('#cart').setAttribute('aria-hidden', 'true'); $('#scrim').classList.remove('on'); $('#nav').classList.remove('on'); $('#hdr').classList.remove('menu-on'); $('#burger')?.setAttribute('aria-expanded', 'false'); if (typeof closeFilters === 'function') closeFilters() }
function coRefresh() { if (CATALOGO) return pintaPedido(); if (route() !== 'checkout' || !$('#coSum')) return; if (!cart.length) return render(); renderSum(); if (CO.step === 3) renderCO() }
const VALLE = new Set(R.ship.depts['Valle del Cauca (norte)'] || []);
const sedeOf = city => VALLE.has(city) ? 1 : 0;
const waNum = () => (R.stores[store.get('rey.sede', 0)] || R.stores[0]).wa;
const waLink = t => { const cw = sessionStorage.getItem('rey.cw'); return 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent(t + (cw ? ' (código ' + cw + ')' : '')) };
const cartText = () => 'Hola El Rey, quiero comprar:\n' + cart.map(l => { const p = byId(l.id); return '• ' + l.qty + ' × ' + p.name + ' (' + p.sizes[l.size].l + (l.color ? ', ' + l.color : '') + giftTxt(l) + ') ' + money(linePrice(l) * l.qty) }).join('\n') + (CATALOGO ? '\nTotal sin envío: ' : '\nTotal: ') + money(cartTotals().total) + (!CATALOGO ? '' : pedOtro ? '\nMi municipio no aparece en la lista: ' : store.get('rey.city') ? '\nEntrega en: ' + store.get('rey.city') + (R.ship.free.includes(store.get('rey.city')) ? ' (envío gratis)' : ' (envío ' + money(R.ship.fee) + ', zona urbana)') : '');

/* ───── Mensaje de WhatsApp preparado: producto, medida, color, municipio y enlace a la ficha ───── */
const pdLink = p => new URL(url('producto/' + p.id + '/'), location.href).href;
const sizeTxt = (p, s) => p.cat === 'colchones' ? 'Medida: ' + s.l : p.sizes.length > 1 ? 'Configuración: ' + s.l : '';
const pedirTxt = (p, si = p.defSize || 0, color = '') => {
  const s = p.sizes[si] || p.sizes[0], city = store.get('rey.city');
  return ['Hola El Rey, vi la página web y me interesa:', p.name, sizeTxt(p, s), color && 'Color: ' + color, !s.ref && 'Precio en la página: ' + money(s.p), giftTxt({ id: p.id, size: si }) && 'Incluye: base cama 140 × 190 de regalo', city && 'Entrega en: ' + city, '¿Me confirman ' + (s.ref ? 'precio, ' : '') + 'disponibilidad y entrega?', pdLink(p)].filter(Boolean).join('\n');
};
const waBtn = (href, label, cls = '', attrs = '') => '<a class="btn wa ' + cls + '" target="_blank" rel="noopener" data-wa ' + attrs + ' href="' + href + '">' + icon('wa') + '<span>' + label + '</span></a>';

/* ───── Tarjeta de producto ───── */
// Precio honesto: muestra la medida principal si tiene precio real; si ninguna medida lo tiene, "Precio por confirmar".
function cardPrice(p) {
  const def = p.sizes[p.defSize || 0], real = p.sizes.filter(s => !s.ref);
  if (!real.length) return '<div class="price pc">' + SINP + '</div>';
  const shown = def && !def.ref ? def : real.slice().sort((a, b) => a.p - b.p)[0];
  return '<div class="price">' + (p.sizes.length > 1 ? '<span class="from">' + esc(shown.l.split(' ')[0]) + ' · </span>' : '') + money(shown.p) + '</div>';
}
function card(p, i = 0) {
  const href = url('producto/' + p.id + '/'), real = p.sizes.some(s => !s.ref), opts = !!p.colors || p.sizes.length > 1;
  const tags = [p.badge && ['red', p.badge], p.nuevo && ['gold', 'Nuevo'], p.bestseller && !p.nuevo && ['', 'Destacado']].filter(Boolean).slice(0, 2);
  return '<article class="card rv d' + (+i % 4) + '"><a class="ph" href="' + href + '" data-link><img src="' + img(p.imgs[0], 400) + '" srcset="' + img(p.imgs[0], 400) + ' 400w, ' + img(p.imgs[0]) + ' 800w" sizes="(max-width:900px) 50vw, 25vw" width="400" height="400" loading="lazy" alt="' + esc(p.name) + '">' +
    (p.imgs[1] ? '<img class="alt" src="' + img(p.imgs[1], 400) + '" width="400" height="400" loading="lazy" alt="">' : '') +
    '<span class="tags">' + tags.map(t => '<span class="tag ' + t[0] + '">' + esc(t[1]) + '</span>').join('') + '</span>' +
    '</a><div class="quick">' + (VITRINA ? waBtn(waLink(pedirTxt(p)), 'Pedir por WhatsApp', 'sm block') : real && !opts ? '<button class="btn sm block" data-add="' + p.id + '">Agregar al carrito</button>' : '<a class="btn sm block" href="' + href + '" data-link>' + (!real ? 'Cotizar' : p.colors ? 'Elegir color' : 'Elegir medida') + '</a>') + '</div>' +
    '<span class="brandname">' + brandName(p.brand) + '</span><h3><a href="' + href + '" data-link>' + esc(p.name) + '</a></h3><p class="tl">' + esc(p.tagline) + '</p>' +
    cardPrice(p) +
    (p.colors ? '<div class="swatch-row" role="img" aria-label="' + p.colors.length + ' colores disponibles">' + p.colors.slice(0, 6).map(c => '<i title="' + esc(c.name) + '" style="background:' + c.hex + '"></i>').join('') + (p.recolor ? '<span class="small muted">Mira el color en la foto</span>' : '') + '</div>' : '') + '</article>';
}

// Primeras tarjetas de la tienda: visibles y con prioridad de carga (son la imagen principal de la página).
const cardTop = (p, i) => i < 4 ? card(p, i).replace('card rv ', 'card rv in ').replace('loading="lazy"', i < 2 ? 'fetchpriority="high"' : '') : card(p, i);

/* ───── Vistas ───── */
const V = {};
// Portada: estreno de la página y bienvenida al 2027. Los textos salen de campaign (data.js); al pasar su fecha "hasta" quedan los permanentes.
V.home = () => ny() + catalogo() + linea() + comoPedir() + homeBand(R.homes[0], true) + quiz() + why() + reviews() + stores() + faq() + proyectosTeaser() + cierre();

// Escenario: el "2027" manda. Al pie, tres productos reales en un mismo tono neutro (recortes de scripts/recortes.py), siempre más bajos que el número.
const ESCENA = [['comedor-bruma-redondo', 'comedor', 'c1'], ['cama-tapizada', 'cama', 'c2'], ['sala-nube-2', 'nube', 'c3']];
function ny() {
  const C = R.campaign, H = C.hero;
  return '<section class="ny' + (C.num ? '' : ' plain') + '"><div class="wrap ny-top"><h1 class="split-text">' + H.h + '</h1><div class="ny-side"><p class="lead">' + esc(H.p) + '</p><div class="ctas"><a class="btn" href="#catalogo">Ver el catálogo</a>' + waBtn(waLink('Hola El Rey, vi la página nueva y quiero asesoría para elegir'), 'Hablar por WhatsApp') + '</div></div></div>' +
    '<div class="ny-stage">' + (C.num ? '<div class="ny-num" aria-hidden="true">' + [...C.num].map((n, i) => '<span style="--i:' + i + '">' + n + '</span>').join('') + '</div>' : '') +
    ESCENA.map(([id, f, c], i) => { const p = byId(id); return '<a class="ny-p ' + c + '" style="--i:' + i + '" href="' + url('producto/' + id + '/') + '" data-link><img src="' + img('escena-' + f, 700) + '" srcset="' + img('escena-' + f, 700) + ' 700w,' + img('escena-' + f) + ' 1200w" sizes="(max-width:900px) 40vw, 30vw" alt="' + esc(p.name) + '"' + (i === 1 ? ' fetchpriority="high"' : '') + '><span>' + esc(p.name) + '</span></a>' }).join('') +
    '</div><div class="ny-foot"><div class="wrap"><span><b>' + P.length + '</b> productos en el catálogo</span><span>Envío gratis en 6 ciudades</span><span>Almacenes en Cerritos y Cartago</span><span class="ny-count" id="nyCount"></span></div></div></section>';
}
// Conteo real hacia el Año Nuevo; el día que llega, saluda. Solo se pinta en el teléfono: el HTML publicado nunca queda con un número vencido.
function nyCount() {
  const el = $('#nyCount'), C = R.campaign; if (!el || !C.num || C.evergreen) return;
  const f = () => { const m = Math.floor((new Date(C.end).getTime() - Date.now()) / 6e4); if (!el.isConnected) return clearInterval(cdT); if (m <= 0) { el.textContent = 'Feliz 2027'; return clearInterval(cdT) } const d = m / 1440 | 0, h = (m % 1440) / 60 | 0; el.innerHTML = 'El 2027 llega en <b>' + (d ? d + (d === 1 ? ' día' : ' días') + (h ? ' y ' + h + ' h' : '') : h ? h + ' h ' + (m % 60) + ' min' : (m % 60) + ' min') + '</b>' };
  clearInterval(cdT); f(); if (el.isConnected) cdT = setInterval(f, 3e4);
}

// Todo el catálogo desde la portada: las categorías cambian la cuadrícula sin salir de la página.
const CORD = ['salas', 'comedores', 'colchones', 'camas', 'espaldares', 'sillas', 'complementos', 'tocadores', 'almohadas'];
const CFOTO = { salas: 'sofa-albah', comedores: 'comedor-bruma-redondo', camas: 'cama-tapizada', espaldares: 'espaldar-5', sillas: 'silla-barra-madera', complementos: 'mesa-de-centro-venturi', tocadores: 'tocador-espejo-redondo-led' };
// En la portada van primero las piezas claras y neutras, para que las fotos se vean como un solo conjunto; el resto sigue en su orden.
const CLAROS = ['sala-oslo', 'sofa-albah', 'sala-crema-poltronas-puff', 'sofa-cama', 'sala-vancouver', 'sala-roma', 'sala-curva-beige', 'sala-belinda',
  'comedor-bruma-redondo', 'comedor-6-puestos-mesa-blanca-sillas-beige', 'comedor-6-puestos-octagonal', 'comedor-cuadrado-4', 'comedor-circular-4', 'comedor-circular-2', 'comedor-circular-sillas-capitone-blancas', 'comedor-ahorrador-de-espacio',
  'cama-tapizada', 'cama-nube', 'silla-barra-madera', 'silla-auxiliar-bonety', 'mesa-mini-bali', 'mesa-de-centro-venturi', 'mesa-platillos', 'tocador-espejo-redondo-led', 'tocador-pequeno'];
const deCat = c => { const n = p => (CLAROS.indexOf(p.id) + 1 || 99); return P.filter(p => p.cat === c).sort((a, b) => n(a) - n(b)) };
let CAT0 = CORD[0];
const catGrid = c => deCat(c).slice(0, 8).map(card).join('');
const catMas = c => { const n = deCat(c).length; return '<a class="btn ghost" href="' + url('tienda/') + '#cat=' + c + '" data-link>' + (n > 8 ? 'Ver ' + (/^(salas|sillas|camas|almohadas)$/.test(c) ? 'las ' : 'los ') + n + ' en ' + CATS[c].toLowerCase() : 'Abrir ' + CATS[c].toLowerCase() + ' en la tienda') + '</a>' };
function catalogo() {
  return '<section class="section" id="catalogo"><div class="wrap"><div class="cat-head"><h2 class="rv">Todo el catálogo, en una sola página.</h2><p class="rv">Toca una categoría y mira sus productos. Cada foto abre su ficha con medidas, colores y el botón de WhatsApp.</p></div>' +
    '<div class="cat-tiles" role="group" aria-label="Categorías">' + CORD.map(c => { const l = deCat(c), f = byId(CFOTO[c]) || l[0]; return '<button type="button" class="cat-t' + (c === CAT0 ? ' on' : '') + '" data-hcat="' + c + '" aria-pressed="' + (c === CAT0) + '"><img src="' + img(f.imgs[0], 400) + '" alt="" width="400" height="400" loading="lazy"><b>' + CATS[c] + '</b><small>' + l.length + (l.length === 1 ? ' producto' : ' productos') + '</small></button>' }).join('') + '</div>' +
    '<div class="grid" id="catGrid" aria-live="polite">' + catGrid(CAT0) + '</div><div class="cat-more"><span id="catMore">' + catMas(CAT0) + '</span><a class="link" href="' + url('tienda/') + '" data-link>Ver los ' + P.length + ' productos</a></div></div></section>';
}

// Línea de colchones: las tres referencias, con su medida elegible y el mensaje de WhatsApp siempre al día.
const LINEA = ['colchon-gran-duque', 'colchon-imperio', 'cama-gran-duque-lujo'];
const lineaPie = (p, i) => { const s = p.sizes[i], regalo = p.id === 'colchon-gran-duque' && /^Doble/.test(s.l); return '<div class="ln-price"><div class="price' + (s.ref ? ' pc' : '') + '">' + (s.ref ? SINP : money(s.p)) + '</div><small>' + (regalo ? 'Con base cama 140 × 190 gratis, hasta agotar unidades' : s.ref ? 'Un asesor te lo confirma en el chat' : 'Precio especial, hasta agotar unidades') + '</small></div>' + waBtn(waLink(pedirTxt(p, i)), 'Pedir en ' + s.l.split(' ')[0].toLowerCase(), 'block') };
function linea() {
  return '<section class="linea"><div class="wrap"><div class="cat-head"><h2 class="rv">Tres colchones.<br>Tú eliges la medida.</h2><p class="rv">Los tres vienen en sencillo, semidoble, doble y queen. Toca tu medida y el mensaje de WhatsApp se escribe solo.</p></div><div class="ln-grid">' +
    LINEA.map(byId).map((p, k) => '<article class="ln rv d' + k + '"><a class="ln-ph" href="' + url('producto/' + p.id + '/') + '" data-link><img src="' + img(p.imgs[0]) + '" srcset="' + img(p.imgs[0], 400) + ' 400w,' + img(p.imgs[0]) + ' 800w" sizes="(max-width:900px) 92vw, 400px" alt="' + esc(p.name) + '" width="800" height="800" loading="lazy">' + (p.badge ? '<span class="tag red">' + esc(p.badge) + '</span>' : '') + '</a><div class="ln-in"><h3><a href="' + url('producto/' + p.id + '/') + '" data-link>' + esc(p.name) + '</a></h3><p>' + esc(p.tagline) + '</p>' +
      '<div class="ln-sizes" role="group" aria-label="Medida de ' + esc(p.name) + '">' + p.sizes.map((s, i) => '<button type="button" data-ln="' + p.id + '|' + i + '" class="' + (i === p.defSize ? 'on' : '') + '" aria-pressed="' + (i === p.defSize) + '"><b>' + esc(s.l.split(' ')[0]) + '</b><small>' + esc(s.l.split(' ').slice(1).join(' ')) + '</small></button>').join('') + '</div><div class="ln-pie" aria-live="polite">' + lineaPie(p, p.defSize) + '</div></div></article>').join('') +
    '</div></div></section>';
}

// Cómo se pide mientras la venta en línea está apagada. El mensaje de la derecha es el que de verdad se envía.
function comoPedir() {
  const p = byId('comedor-orion');
  return '<section class="section"><div class="wrap como"><div><h2 class="rv">De la foto al WhatsApp, en tres pasos.</h2><ol class="como-l">' +
    [['Mira el producto', 'Abre la ficha y revisa las fotos, las medidas y los colores.'], ['Elige lo tuyo', 'Marca la medida, el color y tu municipio.'], ['Toca WhatsApp', 'El mensaje ya va escrito. Un asesor te confirma precio, disponibilidad y entrega.']].map(x => '<li class="rv"><b>' + x[0] + '</b><p>' + x[1] + '</p></li>').join('') +
    '</ol><p class="como-n">Por ahora esta página es para ver y elegir: no recibe pagos. La compra se cierra con un asesor o en el almacén.</p></div>' +
    '<div class="como-r rv d1"><div class="wa-win"><div class="wa-bar">' + icon('wa') + '<span>El Rey · Pereira</span></div><div class="wa-body"><div class="wa-msg"><img src="' + img(p.imgs[0], 400) + '" alt="" width="400" height="400" loading="lazy"><p>' + esc(pedirTxt(p, 0, p.colors ? p.colors[0].name : '').replace(/\n[^\n]*$/, '')).replace(/\n/g, '<br>') + '</p></div></div>' + '<div class="wa-act"><a class="btn sm" href="' + url('producto/' + p.id + '/') + '" data-link>Probarlo con el ' + esc(p.name) + '</a></div></div></div></div></section>';
}
function cierre() {
  const c = R.campaign.cierre;
  return '<section class="cierre"><div class="wrap"><h2 class="rv">' + esc(c.h) + '</h2><div class="rv d1"><p>' + esc(c.p) + '</p><div class="ctas">' + R.stores.map(s => '<a class="btn" target="_blank" rel="noopener" data-wa href="https://wa.me/' + s.wa + '?text=' + encodeURIComponent('Hola El Rey, vi la página web y quiero asesoría para renovar mi casa') + '">' + icon('wa') + '<span>WhatsApp ' + esc(s.city.split(' · ')[0]) + '</span></a>').join('') + '</div></div></div></section>';
}
function novedades() {
  const ns = P.filter(p => p.nuevo);
  return '<section class="section"><div class="wrap"><div class="sec-top"><div><span class="kicker rv">Novedades</span><h2 class="rv">Lo último que llegó al almacén.</h2></div><a class="link" href="' + url('novedades/') + '" data-link>Ver todas las novedades →</a></div><div class="grid">' + ns.map(card).join('') + '</div></div></section>';
}
function proyectosTeaser() {
  return '<section class="section"><div class="wrap"><a class="proj-teaser rv" href="' + url('proyectos/') + '" data-link><div><span class="kicker">Proyectos a la medida</span><h2>¿Amoblas un hotel, un negocio o tu casa completa?</h2><p>Colchones, camas, salas y comedores por volumen, con asesoría y cotización por escrito.</p><span class="btn">Cotizar mi proyecto →</span></div><div class="proj-icons"><span>🏢</span><span>🏨</span><span>🏠</span></div></a></div></section>';
}
// Franja de la campaña de temporada en /promos/.
function bfBanner() {
  const C = R.campaign, live = new Date(C.end).getTime() > Date.now();
  const clock = SSR ? '<p style="color:#d8d0c3;margin:0">' + esc(live ? C.shopP : C.after) + '</p>' : live ? '<p class="small" style="color:#bdb3a4;margin:0 0 8px">' + esc(C.label) + '</p><div class="countdown" id="countdown"><div><b>00</b><small>días</small></div><div><b>00</b><small>horas</small></div><div><b>00</b><small>min</small></div><div><b>00</b><small>seg</small></div></div>' : '<p style="color:#d8d0c3;margin:0">' + esc(C.after) + '</p>';
  return '<div class="wrap"><div class="bf-slim"><div><span class="kicker">' + esc(C.kicker) + '</span><b>' + esc(C.tag) + '</b></div><div>' + clock + '</div></div></div>';
}
function quiz() {
  return '<section class="section"><div class="wrap"><div class="quiz rv"><div><span class="kicker">Asesoría en 30 segundos</span><h2>¿No sabes cuál elegir? Te guiamos.</h2><p>Tres preguntas y te mostramos la opción que mejor encaja con tu espacio, tu forma de dormir y tu presupuesto.</p><p class="small muted">¿Prefieres conversar? Habla con El Rey, nuestro asesor virtual, abajo a la derecha.</p></div><div class="quiz-q" id="quiz"></div></div></div></section>';
}
const QZ = [
  { q: '¿Qué quieres renovar?', k: 'what', o: [['🛏️', 'Mi descanso', 'sleep'], ['🛋️', 'Mi sala', 'sala'], ['🍽️', 'Mi comedor', 'comedor'], ['🏠', 'Todo: estreno casa', 'all']] },
  { q: '¿Para cuántas personas?', k: 'who', o: [['🙋', 'Solo yo', '1'], ['👫', 'En pareja', '2'], ['👨‍👩‍👧', 'Familia', '4'], ['🎉', 'Recibo visitas', '6']] },
  { q: '¿Qué presupuesto quieres cuidar?', k: 'bud', o: [['💚', 'Hasta $1.000.000', '1000000'], ['💛', '$1 – 2 millones', '2000000'], ['🧡', '$2 – 3,5 millones', '3500000'], ['❤️', 'Sin tope definido', '9e9']] }
];
let qa = {};
function renderQuiz(step = 0) {
  const el = $('#quiz'); if (!el) return;
  if (step < QZ.length) {
    const s = QZ[step];
    el.innerHTML = '<div class="quiz-steps">' + QZ.map((_, i) => '<i class="' + (i <= step ? 'on' : '') + '"></i>').join('') + '</div><span class="small muted">Paso ' + (step + 1) + ' de 3</span><h3>' + s.q + '</h3><div class="opts">' + s.o.map(o => '<button class="opt" data-qz="' + step + '" data-k="' + s.k + '" data-v="' + o[2] + '"><span class="e">' + o[0] + '</span>' + o[1] + '</button>').join('') + '</div>';
    return;
  }
  // "Estreno casa" empieza por la habitación. Solo se recomiendan productos con precio confirmado.
  const bud = +qa.bud, room = { sleep: 'habitacion', sala: 'sala', comedor: 'comedor', all: 'habitacion' }[qa.what];
  const pool = P.filter(p => p.cat !== 'almohadas' && p.cat !== 'complementos' && p.room === room && realMin(p) < Infinity);
  if (qa.what === 'comedor' && +qa.who >= 6) pool.sort((a, b) => b.sizes.length - a.sizes.length);
  let fit = pool.filter(p => realMin(p) <= bud).sort((a, b) => (b.bestseller - a.bestseller) || realMin(b) - realMin(a)), over = false;
  if (!fit.length) { fit = pool.slice().sort((a, b) => realMin(a) - realMin(b)); over = true }
  const r = fit[0], alt = fit[1];
  // Sin precios confirmados en ese espacio: se muestran opciones reales y se cotiza con las respuestas ya escritas.
  const sinP = r ? [] : P.filter(p => p.room === room && !['almohadas', 'complementos', 'sillas'].includes(p.cat)).sort((a, b) => (b.bestseller || 0) - (a.bestseller || 0)).slice(0, 2);
  if (sinP.length) {
    const quien = { 1: 'solo para mí', 2: 'para dos personas', 4: 'para la familia', 6: 'para recibir visitas' }[qa.who], top = qa.bud === '9e9' ? '' : ' Mi presupuesto es hasta ' + money(+qa.bud) + '.';
    track('QuizComplete', { name: sinP[0].name, what: qa.what, who: qa.who, bud: qa.bud });
    el.innerHTML = '<div class="quiz-steps">' + QZ.map(() => '<i class="on"></i>').join('') + '</div><span class="kicker">Para empezar a elegir</span>' + sinP.map(p => '<a class="quiz-result" style="margin-top:12px;text-decoration:none;color:inherit" href="' + url('producto/' + p.id + '/') + '" data-link><img src="' + img(p.imgs[0], 400) + '" alt=""><div><h3 style="margin:0">' + esc(p.name) + '</h3><p class="small" style="margin:4px 0">' + esc(p.tagline) + '</p><span class="small muted">' + SINP + '</span></div></a>').join('') + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn sm wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, busco ' + (qa.what === 'comedor' ? 'comedor' : 'sala') + ' ' + quien + '.' + top + ' Vi en la página: ' + sinP.map(p => p.name).join(' y ') + '. ¿Qué me recomiendan?') + '">Pedir precios por WhatsApp</a><button class="btn sm ghost" data-qz-reset>Volver a empezar</button></div>';
    return;
  }
  if (!r) { el.innerHTML = '<p>Te ayudamos a elegir por WhatsApp.</p><a class="btn sm wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, quiero asesoría para elegir') + '">Asesoría por WhatsApp</a>'; return }
  const why = over ? 'Es la opción más cercana a tu presupuesto.' : qa.what === 'sleep' ? (qa.who === '1' ? 'Para dormir solo te sobra espacio en una semidoble o doble.' : 'En pareja, la medida doble o queen evita que se despierten el uno al otro.') : qa.what === 'sala' ? (qa.who === '6' ? 'Si recibes visitas, una esquinera o sala con poltronas da puestos para todos.' : 'Elige el color en la foto para verla en tu espacio.') : qa.what === 'comedor' ? 'Te confirmamos puestos y medidas según tu espacio.' : 'Empieza por lo que usas todos los días: el colchón. Luego completas la sala y el comedor.';
  const ans = { what: { sleep: 'descanso', sala: 'sala', comedor: 'comedor', all: 'casa completa' }[qa.what], who: qa.who, bud: qa.bud === '9e9' ? 'sin tope' : 'hasta ' + money(+qa.bud) };
  track('QuizComplete', { name: r.name, ...ans });
  el.innerHTML = '<div class="quiz-steps">' + QZ.map(() => '<i class="on"></i>').join('') + '</div><span class="kicker">' + (over ? 'Lo más cercano a tu presupuesto' : 'Tu opción ideal') + '</span><div class="quiz-result" style="margin-top:12px"><img src="' + img(r.imgs[0], 400) + '" alt=""><div><h3 style="margin:0">' + esc(r.name) + '</h3><div class="price">' + (realSizes(r).length > 1 ? '<span class="from">Desde </span>' : '') + money(realMin(r)) + '</div><p class="small" style="margin:4px 0">' + why + '</p></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn sm" href="' + url('producto/' + r.id + '/') + '" data-link>Ver y personalizar</a>' + (alt ? '<a class="btn sm ghost" href="' + url('producto/' + alt.id + '/') + '" data-link>Otra opción: ' + esc(alt.name) + '</a>' : '') + '<a class="btn sm wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, hice el test de la página: ' + ans.what + ', ' + (ans.who === '1' ? '1 persona' : ans.who + ' personas') + ', ' + ans.bud + '. Me recomendó ' + r.name + '. ¿Me asesoran?') + '">Seguir por WhatsApp</a><button class="btn sm ghost" data-qz-reset>Repetir</button></div>';
}
function homeBand(h, big) {
  return '<section class="home-band" data-band><img class="bg" src="' + img(h.img) + '" srcset="' + img(h.img, 800) + ' 800w,' + img(h.img) + ' 1600w" sizes="100vw" alt="Ambiente con productos El Rey" loading="lazy">' +
    h.spots.map(s => '<button class="spot" style="left:' + s.x + '%;top:' + s.y + '%" data-spot="' + s.id + '" aria-label="Ver ' + esc(byId(s.id).name) + '">+</button>').join('') +
    '<div class="wrap"><span class="kicker">Ambientes El Rey</span><h2>' + (big ? 'Así se ve El Rey en un hogar.' : esc(h.title)) + '</h2><p>Toca el <b>+</b> para ver el producto de la foto.</p>' + (big ? '<a class="btn gold" href="' + url('hogares/') + '" data-link>Ver más ambientes →</a>' : '') + '</div></section>';
}
function feature() {
  const gd = byId('colchon-gran-duque'), gdS = gd.sizes[gd.defSize || 0];
  return '<section class="section"><div class="wrap feature"><div class="vid rv"><video muted playsinline loop preload="none" poster="' + img('gd-video-poster') + '" data-src="' + asset('video/gran-duque.mp4') + '"></video><span class="sound">▶ Gran Duque en video</span></div>' +
    '<div class="rv d1"><span class="kicker">Destacado · Gran Duque</span><h2>Sí, leíste bien: base cama GRATIS.</h2><p>Doble pillow top, 40 cm de altura y sensación de firmeza. En medida doble, la base cama 140 × 190 va de regalo hasta agotar unidades.</p>' +
    '<div class="stats"><div><b data-count="40">0</b><span>cm de altura</span></div><div><b data-count="5">0</b><span>años de garantía</span></div><div><b data-count="140">0</b><span>kg recomendados por persona</span></div></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn shine" href="' + url('producto/colchon-gran-duque/') + '" data-link>Elegir mi medida</a>' + (VITRINA ? waBtn(waLink(pedirTxt(gd)), 'Pedir por WhatsApp') : '<button class="btn ghost" data-add="colchon-gran-duque">Agregar ' + esc(gdS.l.split(' ')[0].toLowerCase()) + ' · ' + money(gdS.p) + '</button>') + '</div></div></div></section>';
}
// Reseñas textuales de Google, sin estrellas inventadas: el enlace lleva a la ficha completa.
function reviews() {
  return '<section class="section reviews-wrap"><div class="wrap"><div class="rev-head"><div><span class="kicker rv">Lo que dicen en Google</span><h2 class="rv">Lo que opinan nuestros clientes.</h2><span class="g-logo"><span style="color:#4285F4">G</span>oogle · Reseñas textuales de la sede Cerritos, consultadas en noviembre de 2026</span></div><div class="rev-nav"><button class="icon-btn" data-rev="-1" aria-label="Anterior">←</button><button class="icon-btn" data-rev="1" aria-label="Siguiente">→</button></div></div>' +
    '<div class="rev-track" id="revs">' + R.reviews.map(r => '<a class="rev" href="' + R.reviewsUrl + '" target="_blank" rel="noopener"><div class="rev-src">Reseña en Google</div><q>' + esc(r.t) + '</q><div class="who"><span class="av">' + esc(r.n[0]) + '</span><div><b>' + esc(r.n) + '</b><br><span class="muted small">' + esc(r.w) + (r.g ? ' · ' + r.g : '') + '</span></div></div></a>').join('') + '</div>' +
    '<a class="link" href="' + R.reviewsUrl + '" target="_blank" rel="noopener">Ver todas las reseñas en Google →</a></div></section>';
}
function why() {
  return '<section class="section"><div class="wrap"><div class="why">' + [['🏭', 'De fábrica', 'Colchones de la casa El Rey, sin intermediarios.', 'colchones/'], ['🚚', 'Envío gratis', 'En Pereira, Dosquebradas, Santa Rosa, Manizales, Armenia y Cartago.', '#faq'], VITRINA ? ['💬', 'Con un asesor', 'Elige aquí, escribe por WhatsApp y resuelve tus dudas con una persona.', '#faq'] : CATALOGO ? ['💬', 'Con un asesor', 'Elige aquí y confirma tu pedido por WhatsApp o en el almacén.', '#faq'] : ['💳', 'Paga a tu ritmo', 'Tarjeta, PSE, Nequi o a cuotas con Addi y Sistecrédito.', '#faq'], ['🛡️', 'Garantía', '5 años en el Gran Duque y atención por WhatsApp.', 'legal/garantias/']].map((w, i) => '<a class="rv d' + i + '" href="' + url(w[3]) + '" data-link><span class="ic">' + w[0] + '</span><b>' + w[1] + '</b><p>' + w[2] + '</p><span class="go">Ver más →</span></a>').join('') + '</div></div></section>';
}
function stores() {
  return '<section class="section" style="padding-top:0"><div class="wrap"><span class="kicker rv">Nuestros almacenes</span><h2 class="rv">Ven y visítanos para tomar la mejor decisión.</h2><div class="stores">' + R.stores.map(s => '<div class="store rv"><span class="kicker">' + esc(s.city) + '</span><h3>' + esc(s.addr) + '</h3><p class="muted small">Prueba camas, colchones y muebles en el almacén.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto"><a class="btn sm wa" target="_blank" rel="noopener" href="https://wa.me/' + s.wa + '?text=' + encodeURIComponent('Hola El Rey, vi la página web y quiero asesoría') + '" data-wa>WhatsApp ' + s.waLabel + '</a><a class="btn sm ghost" target="_blank" rel="noopener" href="' + s.map + '">Cómo llegar</a></div></div>').join('') + '</div></div></section>';
}
function faq() {
  const f = [['¿El envío es gratis?', 'Sí en Pereira, Dosquebradas, Santa Rosa de Cabal, Manizales, Armenia y Cartago. En 55 municipios más del Eje Cafetero y el norte del Valle cuesta ' + money(R.ship.fee) + '. Entregamos en zona urbana; si vives en zona rural, te confirmamos la entrega por WhatsApp.'], ['¿Cuándo me llega?', 'Después de la compra te escribimos por WhatsApp para agendar el día y la franja de entrega según tu municipio.'], ['¿Puedo pagar a cuotas?', 'Sí: con tu tarjeta de crédito (aplica la tasa de tu banco) o con Addi y Sistecrédito, sujeto a su aprobación. También aceptamos PSE y Nequi.'], ['¿Qué garantía tiene el Gran Duque?', '5 años. No cubre el forro por humedad. Rótalo cada 30 días y evita que los niños salten sobre él.'], ['¿Puedo ver la tela antes?', 'Sí. En la foto cambias el color como referencia, y en el almacén o por WhatsApp te mostramos la muestra física.'], ['¿Y si me arrepiento?', 'Por ser una compra en línea tienes derecho de retracto: 5 días hábiles desde la entrega para devolver el producto sin usar (Ley 1480 de 2011). No aplica a productos hechos a tu medida o personalizados. Si pagaste con tarjeta o PSE también puedes pedir la reversión del pago en los casos que la ley contempla.']];
  if (CATALOGO) {
    f.unshift(VITRINA ? ['¿Puedo comprar en la página?', 'Por ahora la página es para ver el catálogo. Eliges el producto, la medida o el color, tocas el botón de WhatsApp y el mensaje sale escrito. Un asesor te confirma precio, disponibilidad, entrega y forma de pago. También puedes comprar en los almacenes de Cerritos y Cartago.'] : ['¿Cómo compro?', 'Elige el producto en la página y envía tu pedido por WhatsApp. Un asesor confirma disponibilidad, precio, entrega y forma de pago. También puedes comprar en los almacenes de Cerritos y Cartago.']);
    const cambia = (q, n) => { const i = f.findIndex(x => x[0] === q); if (i >= 0) f[i] = n };
    cambia('¿Cuándo me llega?', ['¿Cuándo me llega?', 'Cuando confirmas el pedido, acuerdas con el asesor el día y la franja de entrega según tu municipio.']);
    cambia('¿Puedo pagar a cuotas?', ['¿Qué medios de pago reciben?', 'Te los confirma el asesor por WhatsApp o en el almacén, junto con las opciones de pago a cuotas que estén disponibles. Esta página no recibe pagos ni pide datos de tu tarjeta.']);
    cambia('¿Y si me arrepiento?', ['¿Y si me arrepiento?', 'Si compras a distancia, por ejemplo por WhatsApp, tienes derecho de retracto: 5 días hábiles desde la entrega para devolver el producto sin usar (Ley 1480 de 2011). No aplica a productos hechos a tu medida o personalizados.']);
  }
  return '<section class="section" id="faq" style="padding-top:0"><div class="wrap" style="max-width:860px"><span class="kicker rv">Preguntas frecuentes</span><h2 class="rv">' + (VITRINA ? 'Antes de escribirnos.' : 'Compra tranquilo.') + '</h2><div class="faq">' + f.map(x => '<details><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>').join('') + '</div></div></section>';
}

/* Tienda con filtros */
const SHOP = {
  'tienda': { t: VITRINA ? 'Todo el catálogo' : 'Toda la tienda', k: VITRINA ? 'Catálogo El Rey' : 'Tienda El Rey', pre: {} },
  'colchones': { t: 'Colchones El Rey', k: 'Colchones, camas y almohadas', pre: { brand: ['colchones'] } },
  'muebles': { t: 'Muebles El Rey', k: 'Salas y comedores', pre: { brand: ['muebles'] } },
  'muebles/salas': { t: 'Salas', k: 'Muebles El Rey', pre: { brand: ['muebles'], cat: ['salas'] } },
  'muebles/comedores': { t: 'Comedores', k: 'Muebles El Rey', pre: { brand: ['muebles'], cat: ['comedores'] } },
  'promos': { t: R.campaign.shopT, k: R.campaign.shopK, pre: { promo: true } },
  'novedades': { t: 'Novedades', k: 'Recién llegados al almacén', pre: { nuevo: true } }
};
const CATS = { colchones: 'Colchones', camas: 'Camas', espaldares: 'Espaldares', almohadas: 'Almohadas', salas: 'Salas', comedores: 'Comedores', sillas: 'Sillas', tocadores: 'Tocadores y espejos', complementos: 'Complementos' };
const ROOMS = { habitacion: 'Habitación', sala: 'Sala', comedor: 'Comedor' };
const SIZES = ['Sencillo', 'Semidoble', 'Doble', 'Queen', 'King'];
const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const SYN = { colchones: 'colchon', salas: 'sala', comedores: 'comedor', camas: 'cama', almohadas: 'almohada', esquinero: 'esquinera', sofas: 'sofa', muebles: 'sala', matrimonial: 'doble' };
const hay = p => nrm([p.name, p.tagline, p.cat, CATS[p.cat], ROOMS[p.room], p.desc, p.sizes.map(s => s.l).join(' '), (p.colors || []).map(c => c.name).join(' '), (p.specs || []).map(s => s[1]).join(' ')].join(' '));
const preMatch = (pre, p) => (!pre.brand || pre.brand.includes(p.brand)) && (!pre.cat || pre.cat.includes(p.cat)) && (!pre.promo || p.promo) && (!pre.nuevo || p.nuevo);
const PMAX = 4000000, conPrecio = () => FBASE.filter(p => realMin(p) < Infinity).length;
let F = {}, FBASE = [], FKEY = '', lastQ = '', sqT;
V.shop = key => {
  const cfg = SHOP[key]; FKEY = key; FBASE = P.filter(p => preMatch(cfg.pre, p));
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem('rey.f.' + key) || 'null') } catch (e) {}
  const hc = (location.hash.match(/^#cat=([a-z]+)$/) || [])[1];   // enlaces de la portada: tienda/#cat=comedores
  if (hc && CATS[hc]) saved = { brand: [], cat: [hc], room: [], size: [], color: [], max: PMAX, q: '', sort: 'rel' };
  F = saved || { brand: [], cat: [], room: [], size: [], color: [], max: PMAX, q: '', sort: 'rel', ...JSON.parse(JSON.stringify(cfg.pre)) };
  const tabs = [['tienda', 'Todo'], ['colchones', 'Colchones El Rey'], ['muebles', 'Muebles El Rey'], ['muebles/salas', 'Salas'], ['muebles/comedores', 'Comedores'], ['novedades', '✨ Novedades'], ['promos', R.campaign.tab]];
  return '<section class="shop-head"><div class="wrap"><div class="crumbs"><a href="' + url('') + '" data-link>Inicio</a> / ' + cfg.t + '</div><span class="kicker">' + cfg.k + '</span><h1 style="font-size:clamp(34px,5vw,60px);margin-bottom:6px">' + cfg.t + '</h1>' + (key === 'promos' ? '<p>' + esc(R.campaign.shopP) + '</p>' : '<p>Filtra por medida, color y espacio. Envío gratis en 6 ciudades del Eje Cafetero.</p>') + '<div class="tabs">' + tabs.map(t => '<a href="' + url(t[0] + '/') + '" data-link class="' + (t[0] === key ? 'on' : '') + '">' + t[1] + '</a>').join('') + '</div></div></section>' +
    (key === 'promos' ? bfBanner() : '') +
    '<div class="wrap shop"><aside class="filters" id="filters" aria-label="Filtros">' + filtersHTML() + '</aside><div><div class="toolbar"><button class="btn sm dark filter-toggle" id="ftog">Filtros</button><input class="search-in" id="q" type="search" value="' + esc(F.q || '') + '" placeholder="Busca: Gran Duque, sala gris, doble…" aria-label="Buscar"><select id="sort" aria-label="Ordenar">' + (VITRINA ? [['rel', 'Recomendados'], ['new', 'Destacados'], ['az', 'Nombre (A–Z)']] : [['rel', 'Recomendados'], ['asc', 'Menor precio'], ['desc', 'Mayor precio'], ['new', 'Destacados']]).map(o => '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div><div class="active-chips" id="chips"></div><h2 class="sr">Productos</h2><p class="count small" id="count">' + (SSR ? FBASE.length + ' productos' : '') + '</p><div class="grid" id="results">' + (SSR ? FBASE.map(cardTop).join('') : '') + '</div></div></div>';
};
function filtersHTML() {
  const count = (k, v) => FBASE.filter(p => k === 'size' ? p.sizes.some(s => s.l.startsWith(v)) : k === 'color' ? (p.colors || []).some(c => c.id === v) : p[k] === v).length;
  const chk = (k, v, l) => { const n = count(k, v); return n || F[k].includes(v) ? '<label class="fchk"><input type="checkbox" data-f="' + k + '" value="' + v + '"' + (F[k].includes(v) ? ' checked' : '') + '>' + l + '<span class="n">' + n + '</span></label>' : '' };
  const grp = (t, inner) => inner ? '<div class="fgroup"><p class="fg">' + t + '</p>' + inner + '</div>' : '';
  const fabrics = Object.entries(R.FABRICS).filter(([k]) => count('color', k));
  return '<div class="fhead"><b>Filtros</b><button type="button" class="x" id="fclose" aria-label="Cerrar filtros">×</button></div>' +
    grp('Marca', chk('brand', 'colchones', 'Colchones El Rey') + chk('brand', 'muebles', 'Muebles El Rey')) +
    grp('Categoría', Object.entries(CATS).map(([k, v]) => chk('cat', k, v)).join('')) +
    grp('Espacio del hogar', Object.entries(ROOMS).map(([k, v]) => chk('room', k, v)).join('')) +
    grp('Medida (colchones y camas)', SIZES.map(s => chk('size', s, s)).join('')) +
    (fabrics.length ? '<div class="fgroup"><p class="fg">Color de tela</p><div class="fswatches">' + fabrics.map(([k, c]) => '<button type="button" class="fsw' + (F.color.includes(k) ? ' on' : '') + '" data-fc="' + k + '" aria-pressed="' + F.color.includes(k) + '" title="' + c.name + '" aria-label="' + c.name + '" style="background:' + c.hex + '"></button>').join('') + '</div></div>' : '') +
    (conPrecio() < 4 ? '' : '<div class="fgroup"><p class="fg">Precio máximo: <span id="maxv">' + money(F.max) + '</span></p><input class="range" type="range" id="max" min="100000" max="4000000" step="100000" value="' + F.max + '" aria-label="Precio máximo"></div>') +
    (FBASE.some(p => p.promo) ? '<label class="fchk" style="margin-top:10px"><input type="checkbox" data-f="promo"' + (F.promo ? ' checked' : '') + '>Solo promociones</label>' : '') + '<button type="button" class="btn block filter-done" id="fdone">Ver resultados</button>';
}
function applyFilters() {
  const toks = nrm(F.q).split(/\s+/).filter(Boolean).map(t => SYN[t] || t);
  let r = FBASE.filter(p => (!F.brand.length || F.brand.includes(p.brand)) && (!F.cat.length || F.cat.includes(p.cat)) && (!F.room.length || F.room.includes(p.room)) &&
    (!F.size.length || p.sizes.some(s => F.size.some(z => s.l.startsWith(z)))) && (!F.color.length || (p.colors || []).some(c => F.color.includes(c.id))) &&
    (F.max >= PMAX || realMin(p) <= F.max) && (!F.promo || p.promo) && (!F.nuevo || p.nuevo) && (!toks.length || toks.every(t => hay(p).includes(t))));
  const v = (p, sin) => { const m = realMin(p); return m < Infinity ? m : sin };
  if (F.sort === 'asc') r.sort((a, b) => v(a, 9e9) - v(b, 9e9)); else if (F.sort === 'desc') r.sort((a, b) => v(b, -1) - v(a, -1)); else if (F.sort === 'new') r.sort((a, b) => (b.bestseller || 0) - (a.bestseller || 0)); else if (F.sort === 'az') r.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  $('#results').innerHTML = r.length ? r.map(cardTop).join('') : '<div class="empty"><h3>No encontramos esa combinación</h3><p>Prueba con otras palabras o quita un filtro. También te ayudamos a encontrarlo.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn sm ghost" data-clear>Quitar filtros</button><button class="btn sm" data-chat="' + esc('Busco ' + (F.q || 'un producto que no encuentro')) + '">Ayúdame a encontrarlo</button></div></div>';
  $('#count').textContent = r.length + ' producto' + (r.length === 1 ? '' : 's'); const fd = $('#fdone'); if (fd) fd.textContent = 'Ver ' + r.length + ' resultado' + (r.length === 1 ? '' : 's');
  const chips = [...F.brand.map(v => ['brand', v, brandName(v)]), ...F.cat.map(v => ['cat', v, CATS[v]]), ...F.room.map(v => ['room', v, ROOMS[v]]), ...F.size.map(v => ['size', v, v]), ...F.color.map(v => ['color', v, R.FABRICS[v].name])];
  $('#chips').innerHTML = chips.map(c => '<button data-chip="' + c[0] + '" data-v="' + c[1] + '">' + esc(c[2]) + ' ×</button>').join('') + (chips.length ? '<button data-clear style="background:var(--red)">Limpiar todo</button>' : '');
  try { sessionStorage.setItem('rey.f.' + FKEY, JSON.stringify(F)) } catch (e) {}
  clearTimeout(sqT); if (F.q.length > 2 && F.q !== lastQ) sqT = setTimeout(() => { lastQ = F.q; track('Search', { search_term: F.q.replace(/\d{5,}/g, '[num]').slice(0, 40), results: r.length }) }, 1200);
  observe();
}
function closeFilters() { const fl = $('#filters'); if (fl) fl.classList.remove('on'); document.body.style.overflow = '' }
function clearFilters() { F = { ...F, brand: [], cat: [], room: [], size: [], color: [], promo: false, q: '', max: PMAX }; $('#filters').innerHTML = filtersHTML(); $('#q').value = ''; applyFilters() }
function bindShop() {
  const fl = $('#filters');
  fl.addEventListener('change', e => { const t = e.target; if (t.dataset.f === 'promo') F.promo = t.checked; else if (t.dataset.f) { const a = F[t.dataset.f]; t.checked ? a.push(t.value) : a.splice(a.indexOf(t.value), 1) } applyFilters() });
  fl.addEventListener('input', e => { if (e.target.id === 'max') { F.max = +e.target.value; $('#maxv').textContent = money(F.max); applyFilters() } });
  fl.addEventListener('click', e => { if (e.target.closest('#fdone,#fclose')) return closeFilters(); const b = e.target.closest('[data-fc]'); if (!b) return; const k = b.dataset.fc, i = F.color.indexOf(k); i < 0 ? F.color.push(k) : F.color.splice(i, 1); b.classList.toggle('on'); b.setAttribute('aria-pressed', i < 0); applyFilters() });
  let st; $('#q').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { F.q = e.target.value; applyFilters() }, 160) });
  $('#sort').addEventListener('change', e => { F.sort = e.target.value; applyFilters() });
  $('#ftog').addEventListener('click', () => { fl.classList.add('on'); document.body.style.overflow = 'hidden'; $('#fclose')?.focus() });
  $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.clear !== undefined) return clearFilters(); const a = F[b.dataset.chip]; a.splice(a.indexOf(b.dataset.v), 1); fl.innerHTML = filtersHTML(); applyFilters() });
  $('#results').addEventListener('click', e => { if (e.target.closest('[data-clear]')) clearFilters() });
  applyFilters();
  if (location.hash === '#q') setTimeout(() => $('#q').focus(), 50);
}

/* Ficha de producto */
const isRef = (p, i) => !!(p && p.sizes[i] && p.sizes[i].ref);
const realSizes = p => p.sizes.filter(s => !s.ref);
const realMin = p => { const r = realSizes(p); return r.length ? Math.min(...r.map(s => s.p)) : Infinity };
const COMBO_OK = c => ['almohadas', 'complementos'].includes(c.cat);
const quoteText = (p, si, color) => 'Hola El Rey, quiero el precio de ' + p.name + ' · ' + p.sizes[si].l + (color ? ' · ' + color : '') + (store.get('rey.city') ? ' · envío a ' + store.get('rey.city') : '') + '.';
const pdColor = () => PD.p.colors ? PD.p.colors[PD.color].name : '';
const pdWaText = () => { if (VITRINA) return pedirTxt(PD.p, PD.size, PD.colorOk ? pdColor() : ''); const { p } = PD, s = p.sizes[PD.size], city = store.get('rey.city'); return s.ref ? quoteText(p, PD.size, pdColor()) : 'Hola El Rey, me interesa ' + p.name + ' · ' + s.l + (pdColor() ? ' · ' + pdColor() : '') + (city ? ' · envío a ' + city : '') + '. Tengo una duda: ' };
const relScore = (p, x) => (x.room === p.room && x.cat !== p.cat ? 3 : 0) + (x.room === p.room && x.cat === p.cat ? 2 : 0) + ((p.combo || []).includes(x.id) ? 1 : 0) + (x.brand === p.brand ? .5 : 0);
const idle = f => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 1500));
let PD = {};
const itemDe = (p, si = p.defSize || 0) => gaItem(p, si, '', 1, isRef(p, si) ? null : p.sizes[si].p);
const verFicha = () => track('ViewContent', { name: PD.p.name, value: isRef(PD.p, PD.size) ? undefined : PD.p.sizes[PD.size].p, content_ids: [PD.p.id], items: [itemDe(PD.p, PD.size)] });
// Clic a WhatsApp: de qué producto y de qué sede. Se lee del enlace (la ficha va en el mensaje); el texto del mensaje nunca se envía a medición.
function contacto(a) {
  let t = ''; try { t = decodeURIComponent(a.href || '') } catch (er) {}
  const ps = [...new Set([...t.matchAll(/\/producto\/([a-z0-9-]+)/g)].map(m => m[1]))].map(byId).filter(Boolean), s = R.stores.find(x => t.includes(x.wa));
  track('Contact', { name: ps.length ? ps.map(p => p.name).join(' + ').slice(0, 100) : 'Asesoría general', page: route() || 'inicio', ...(s ? { sede: s.city.split(' · ')[0] } : {}), ...(ps.length ? { content_ids: ps.map(p => p.id), items: ps.map(p => itemDe(p)) } : {}) });
}
V.product = id => {
  const p = byId(id); if (!p) return V.notFound();
  PD = { p, size: p.defSize || 0, color: p.colors ? 0 : -1, qty: 1, imgI: 0, combo: new Set() };
  verFicha();
  const cmb = (VITRINA || realMin(p) === Infinity ? [] : p.combo || []).map(byId).filter(c => c && !isRef(c, c.defSize || 0)).slice(0, 2);
  const isBed = p.cat === 'colchones' || p.cat === 'camas', multi = p.sizes.length > 1;
  const warr = p.warranty || (p.specs.find(([k]) => /garant/i.test(k)) || [])[1];
  const rel = P.filter(x => x.id !== p.id).map(x => ({ x, s: relScore(p, x) })).sort((a, b) => b.s - a.s).slice(0, 4).map(o => o.x);
  const showQty = !VITRINA && (p.brand === 'colchones' || p.cat === 'complementos');
  const anyOff = cmb.some(COMBO_OK) && COMBO_OFF > 0;
  const perks = [['🛡️', 'Garantía', warr && !/por confirmar/i.test(warr) ? warr : 'Por confirmar · pregúntanos', 'legal/garantias/'], ['↩️', 'Retracto', '5 días hábiles desde la entrega', 'legal/terminos/'], ['🏬', 'Pruébalo', 'En Pereira (Cerritos) y Cartago'], R.site.payments === 'real' ? ['🔒', 'Pago seguro', 'Pasarela certificada'] : ['💬', 'Asesoría', 'Por WhatsApp antes y después de comprar']];
  return '<div class="wrap"><div class="crumbs" style="margin-top:20px"><a href="' + url('') + '" data-link>Inicio</a> / <a href="' + url(p.brand + '/') + '" data-link>' + brandName(p.brand) + '</a> / ' + esc(p.name) + '</div>' +
    '<div class="pdp"><div class="gallery"><div class="gmain" id="gmain"><img id="mainImg" src="' + img(p.imgs[0]) + '" width="800" height="800" fetchpriority="high" alt="' + esc(p.name) + ' · foto 1"><span class="tags">' + (p.badge ? '<span class="tag red">' + esc(p.badge) + '</span>' : '') + (p.recolor ? '<span class="tag dark">Toca un color: cambia la foto</span>' : '') + '</span><div class="recolor-note" id="rcNote"></div>' + (p.imgs.length > 1 ? '<span class="gcount" id="gCount">1 / ' + p.imgs.length + '</span>' : '') + '</div>' +
    (p.imgs.length > 1 ? '<div class="thumbs">' + p.imgs.map((m, i) => '<button data-thumb="' + i + '" class="' + (i ? '' : 'on') + '" aria-label="Foto ' + (i + 1) + '"><img src="' + img(m, 400) + '" alt="" loading="lazy"></button>').join('') + '</div>' : '') + '</div>' +
    '<div class="pinfo"><span class="kicker">' + brandName(p.brand) + '</span><h1>' + esc(p.name) + '</h1><p style="font-size:17px">' + esc(p.tagline) + '</p>' +
    '<div class="pprice"><span class="price' + (isRef(p, PD.size) ? ' pc' : '') + '" id="pPrice" aria-live="polite">' + (isRef(p, PD.size) ? SINP : money(p.sizes[PD.size].p)) + '</span><span class="alt" id="pCuota">' + (isRef(p, PD.size) ? (VITRINA ? 'Un asesor te lo confirma en el chat' : 'Te lo confirma un asesor por WhatsApp') : '') + '</span></div>' +
    (p.badge === 'Base cama GRATIS' ? '<div class="cuotas gift" id="giftBox">🎁 En medida <b>Doble</b> incluye la base cama 140 × 190 de regalo, hasta agotar unidades.</div>' : '') +
    (multi ? '<div class="optlabel">' + (isBed ? 'Elige tu medida' : 'Configuración') + '<span id="sizeName">' + esc(p.sizes[PD.size].l) + '</span></div><div class="sizes">' + p.sizes.map((s, i) => '<button class="size' + (i === PD.size ? ' on' : '') + '" data-size="' + i + '" aria-pressed="' + (i === PD.size) + '">' + esc(s.l.split(' ')[0]) + '<small>' + esc(s.l.split(' ').slice(1).join(' ') || s.l) + ' · ' + (s.ref ? (VITRINA ? 'por WhatsApp' : 'precio por confirmar') : money(s.p)) + '</small></button>').join('') + '</div>' : isBed ? '<div class="optlabel">Medida<span>' + esc(p.sizes[0].l) + '</span></div>' : '') +
    (isBed ? '<div class="size-visual" aria-hidden="true"><div class="bed" id="bedVis"></div><span class="person" id="bedTxt"></span></div>' : '') +
    (p.colors ? '<div class="optlabel">Color de tela<span id="colorName">' + esc(p.colors[0].name) + '</span></div><div class="colors">' + p.colors.map((c, i) => '<button class="color' + (i ? '' : ' on') + '" data-color="' + i + '" aria-pressed="' + !i + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '" style="background:' + c.hex + '"></button>').join('') + '</div>' + (!p.recolor ? '<p class="small muted" style="margin-top:8px">Si quieres, te enviamos foto de la tela por WhatsApp antes de despachar.</p>' : '') : '') +
    (showQty ? '<div class="optlabel">Cantidad</div><div class="qtybox"><button data-qty="-1" aria-label="Menos">−</button><span id="qty">1</span><button data-qty="1" aria-label="Más">+</button></div>' : '') +
    (VITRINA ? waBtn(waLink(pdWaText()), 'Pedir por WhatsApp', 'block', 'id="quoteWa"') + '<div class="wa-prev"><small>Así sale tu mensaje</small><p id="waPrev">' + waPrev() + '</p></div>' :
    '<div class="buy-row" id="buyRow"' + (isRef(p, PD.size) ? ' hidden' : '') + '><button class="btn shine" data-buy>' + (CATALOGO ? 'Hacer mi pedido' : 'Comprar ahora') + '</button><button class="btn dark" data-addpd>Agregar al carrito</button></div>' +
    '<a class="btn wa block" id="quoteWa"' + (isRef(p, PD.size) ? '' : ' hidden') + ' target="_blank" rel="noopener" data-wa href="' + waLink(pdWaText()) + '">Cotizar esta medida por WhatsApp</a>' +
    '<a class="btn ghost block" style="margin-top:10px" id="pdWa"' + (isRef(p, PD.size) ? ' hidden' : '') + ' target="_blank" rel="noopener" data-wa href="' + waLink(pdWaText()) + '">Tengo dudas: hablar por WhatsApp</a>') +
    '<p class="pdesc">' + esc(p.desc) + '</p>' +
    '<div class="cuotas">' + (VITRINA ? '💬 Esta página no recibe pagos: un asesor te confirma precio, disponibilidad, entrega y forma de pago.' : CATALOGO ? '💬 Envías tu pedido por WhatsApp y un asesor confirma disponibilidad, entrega y forma de pago. Esta página no recibe pagos.' : '💳 Puedes pagar a cuotas con tu tarjeta (aplica la tasa de tu banco) o con Addi o Sistecrédito, sujeto a su aprobación.') + '</div>' +
    '<div class="ship-calc"><b>¿Te llega gratis?</b><select id="shipSel" aria-label="Tu municipio"><option value="">Elige tu municipio</option>' + Object.entries(R.ship.depts).map(([d, cs]) => '<optgroup label="' + d + '">' + cs.map(c => '<option>' + c + '</option>').join('') + '</optgroup>').join('') + '<option value="otro">Mi municipio no aparece</option></select><div class="ship-out" id="shipOut"></div><div class="small muted" style="margin-top:6px">Fecha de entrega: la acuerdas con un asesor por WhatsApp.</div></div>' +
    '<div class="perks">' + perks.map(k => '<div>' + k[0] + '<span><b>' + k[1] + '</b>' + (k[3] ? '<a href="' + url(k[3]) + '" data-link>' + esc(k[2]) + '</a>' : esc(k[2])) + '</span></div>').join('') + '</div>' +
    '<h2 class="h3" style="margin-top:26px">Ficha técnica</h2><table class="specs">' + p.specs.filter(s => !/^precio$/i.test(s[0])).map(s => '<tr><td>' + esc(s[0]) + '</td><td>' + esc(s[1]) + (/por confirmar/i.test(s[1]) ? ' · <a target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, ¿me confirman ' + s[0].toLowerCase() + ' de ' + p.name + '?') + '">Pregúntalo por WhatsApp</a>' : '') + '</td></tr>').join('') + '</table></div></div>' +
    (cmb.length ? '<div class="combo rv"><span class="kicker">Complementa tu compra</span><h2 style="font-size:clamp(24px,3vw,34px)">Llévalo junto en un solo pedido.</h2><p>' + (anyOff ? 'Ahorra ' + Math.round(COMBO_OFF * 100) + ' % en almohadas y complementos al comprarlos con este producto.' : 'Agrégalo a tu pedido en un solo paso.') + '</p><div class="combo-items"><div class="combo-item on" style="cursor:default"><img src="' + img(p.imgs[0], 400) + '" alt=""><div><b>' + esc(p.name) + '</b><br><span class="small muted">Este producto</span></div></div>' + cmb.map(c => { const off = COMBO_OK(c) ? COMBO_OFF : 0; return '<span class="combo-plus">+</span><label class="combo-item" data-cmb="' + c.id + '"><img src="' + img(c.imgs[0], 400) + '" alt=""><div><b>' + esc(c.name) + '</b><br><span class="small">' + (off ? '<s class="muted">' + money(c.price) + '</s> <b>' + money(c.price * (1 - off)) + '</b>' : '<b>' + money(c.price) + '</b>') + '</span></div><input type="checkbox" value="' + c.id + '" aria-label="Agregar ' + esc(c.name) + '"></label>' }).join('') + '</div><div class="combo-total"><div><span class="small muted">Total</span><div class="price" id="cmbTotal"></div><span class="save" id="cmbSave"></span></div><button class="btn" data-addcombo>Agregar todo al carrito</button></div></div>' : '') +
    '<section class="section"><span class="kicker">También te puede gustar</span><h2 style="font-size:32px">' + (p.brand === 'muebles' ? (p.room === 'comedor' ? 'Complementa tu comedor' : 'Complementa tu sala') : 'Completa tu habitación') + '</h2><div class="grid">' + rel.map(card).join('') + '</div></section></div>' +
    reviews() +
    '<div class="sticky-buy" id="stickyBuy"><img src="' + img(p.imgs[0], 400) + '" width="46" height="46" style="border-radius:10px" alt=""><div class="p" style="flex:1">' + esc(p.name) + '<small id="stickyP"></small></div><a class="btn sm wa" id="stickyQuote" hidden target="_blank" rel="noopener" data-wa href="#">' + (VITRINA ? 'Pedir por WhatsApp' : 'Cotizar') + '</a><button class="btn sm" id="stickyBtn" data-buy' + (VITRINA ? ' hidden' : '') + '>' + (CATALOGO ? 'Pedir' : 'Comprar') + '</button></div>';
};
const waPrev = () => esc(pdWaText().replace(/\n[^\n]*$/, '')).replace(/\n/g, '<br>');   // el enlace a la ficha va en el mensaje, aquí no hace falta mostrarlo
function pdUpdate() {
  const { p } = PD, s = p.sizes[PD.size], ref = !!s.ref, tot = s.p * PD.qty, wa = waLink(pdWaText());
  $('#pPrice').textContent = ref ? SINP : money(tot); $('#pPrice').classList.toggle('pc', ref);
  $('#pCuota').textContent = ref ? (VITRINA ? 'Un asesor te lo confirma en el chat' : 'Te lo confirma un asesor por WhatsApp') : PD.qty > 1 ? PD.qty + ' × ' + money(s.p) : '';
  $('#stickyP').textContent = (p.sizes.length > 1 ? s.l.split(' ')[0] + ' · ' : '') + (ref ? SINP.toLowerCase().replace('whatsapp', 'WhatsApp') : money(tot));
  $('#quoteWa').href = wa; $('#stickyQuote').href = wa;
  if (VITRINA) { $('#stickyQuote').hidden = false; $('#waPrev').innerHTML = waPrev() }
  else { $('#buyRow').hidden = ref; $('#quoteWa').hidden = !ref; $('#pdWa').href = wa; $('#pdWa').hidden = ref; $('#stickyQuote').hidden = !ref; $('#stickyBtn').hidden = ref }
  const gb = $('#giftBox'); if (gb) gb.hidden = !/^Doble/.test(s.l);
  const sn = $('#sizeName'); if (sn) sn.textContent = s.l;
  $$('[data-size]').forEach(b => { const on = +b.dataset.size === PD.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
  const q = $('#qty'); if (q) q.textContent = PD.qty;
  const bv = $('#bedVis'), sv = $('.size-visual');
  if (bv) { const m = s.l.match(/(\d{3}) × (\d{3})/); if (sv) sv.hidden = !m; if (m) { const w = +m[1], h = +m[2]; bv.style.width = (w / 200 * 150) + 'px'; bv.style.height = (h / 200 * 70) + 'px'; $('#bedTxt').innerHTML = '<b>' + w + ' × ' + h + ' cm</b><br>' + (w <= 100 ? 'Ideal para 1 persona o habitación juvenil' : w <= 120 ? '1 persona con espacio de sobra' : w <= 140 ? 'Pareja · medida doble' : w <= 160 ? 'Pareja que quiere más espacio' : 'Pareja con niños o mascotas') } }
  if (p.colors) { $('#colorName').textContent = p.colors[PD.color].name; $$('[data-color]').forEach(b => { const on = +b.dataset.color === PD.color; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); $('#mainImg').alt = p.name + ' · ' + p.colors[PD.color].name }
  comboUpdate();
}
function comboUpdate() {
  const t = $('#cmbTotal'); if (!t) return; const base = isRef(PD.p, PD.size) ? 0 : PD.p.sizes[PD.size].p * PD.qty; let add = 0, save = 0;
  PD.combo.forEach(id => { const c = byId(id), off = COMBO_OK(c) ? COMBO_OFF : 0; add += c.price * (1 - off); save += c.price * off });
  t.textContent = money(base + add); $('#cmbSave').textContent = save ? 'Ahorras ' + money(save) : PD.combo.size ? '' : 'Marca lo que quieras agregar';
  $$('[data-cmb]').forEach(el => el.classList.toggle('on', PD.combo.has(el.dataset.cmb)));
}
function bindProduct() {
  const { p } = PD; pdUpdate(); idle(() => preloadVariants(p));
  const sb = $('#stickyBuy'), seen = new Set();
  if (sb && 'IntersectionObserver' in window) { const ob = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); const on = !seen.size; sb.classList.toggle('on', on); document.body.classList.toggle('has-sticky', on && innerWidth <= 900) }); ['#buyRow', '#quoteWa'].forEach(s => $(s) && ob.observe($(s))) }
  $('#shipSel').addEventListener('change', e => { const v = e.target.value, o = $('#shipOut'); if (!v) return o.textContent = ''; if (v === 'otro') { o.className = 'ship-out'; o.innerHTML = 'Escríbenos y te cotizamos el envío → <a class="link" target="_blank" rel="noopener" data-wa href="' + waLink('Hola, quiero cotizar envío de ' + p.name + ' a mi municipio: ') + '">WhatsApp</a>'; return } const free = R.ship.free.includes(v); o.className = 'ship-out' + (free ? ' free' : ''); o.textContent = free ? '✓ Envío GRATIS a ' + v : 'Envío a ' + v + ': ' + money(R.ship.fee) + ' (zona urbana)'; store.set('rey.city', v); store.set('rey.sede', sedeOf(v)); pdUpdate() });
  const sc = store.get('rey.city'); if (sc) { $('#shipSel').value = sc; $('#shipSel').dispatchEvent(new Event('change')) }
  const g = $('#gmain'); let x0 = null;
  g.addEventListener('click', e => { if (window.innerWidth > 900 && $('#mainImg').tagName === 'IMG') { g.classList.toggle('zoom'); const r = g.getBoundingClientRect(); $('#mainImg').style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%' } });
  g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX }, { passive: true });
  g.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40 && p.imgs.length > 1) showImg((PD.imgI + (dx < 0 ? 1 : -1) + p.imgs.length) % p.imgs.length) }, { passive: true });
  $$('[data-cmb] input').forEach(i => i.addEventListener('change', () => { i.checked ? PD.combo.add(i.value) : PD.combo.delete(i.value); comboUpdate() }));
}
/* ───── Color de tela: fotos precalculadas por color (scripts/recolor-catalogo.cjs), precargadas al abrir la ficha ───── */
// recolorImg = foto que tiene las versiones por color cuando la portada es otra (vista de frente).
const rcIdx = p => p.recolorImg ? Math.max(0, p.imgs.indexOf(p.recolorImg)) : 0;
const variantImg = (p, ci, size) => img(p.imgs[p.recolor && ci > 0 ? rcIdx(p) : 0] + (p.recolor && ci > 0 ? '-' + p.colors[ci].id : ''), size);
const colorIdx = (p, name) => p.colors ? Math.max(0, p.colors.findIndex(c => c.name === name)) : 0;
const lineImg = (l, size) => { const p = byId(l.id); return variantImg(p, colorIdx(p, l.color), size) };
const preloaded = new Set();
function preloadVariants(p) {
  if (!p.recolor) return;
  p.colors.forEach((c, i) => { if (!i) return; [variantImg(p, i), variantImg(p, i, 400)].forEach(src => { if (preloaded.has(src)) return; preloaded.add(src); const im = new Image(); im.decoding = 'async'; im.src = src }) });
}
function colorNote() {
  const p = PD.p, note = $('#rcNote'); if (!note) return;
  if (!p.recolor || PD.color <= 0 || PD.imgI !== rcIdx(p)) { note.classList.remove('on'); return }
  note.textContent = 'Tela ' + p.colors[PD.color].name + ' · foto real con el color de la tela ajustado. Pide ver la tela real por WhatsApp o en el almacén.';
  note.classList.add('on');
}
function showImg(i) {
  PD.imgI = i; const p = PD.p, m = $('#mainImg');
  m.src = i === rcIdx(p) && PD.color > 0 ? variantImg(p, PD.color) : img(p.imgs[i]);
  $$('[data-thumb]').forEach(b => b.classList.toggle('on', +b.dataset.thumb === i));
  const gc = $('#gCount'); if (gc) gc.textContent = (i + 1) + ' / ' + p.imgs.length; m.alt = p.name + ' · foto ' + (i + 1);
  colorNote();
}
function applyColor() {
  const p = PD.p; if (!p.recolor) return;
  const m = $('#mainImg'), k = rcIdx(p), src = PD.color > 0 ? variantImg(p, PD.color) : img(p.imgs[k]);
  PD.imgI = k; $$('[data-thumb]').forEach(b => b.classList.toggle('on', +b.dataset.thumb === k));
  const gc = $('#gCount'); if (gc) gc.textContent = (k + 1) + ' / ' + p.imgs.length; m.alt = p.name + ' · foto ' + (k + 1);
  if (!m.src.endsWith(src)) { m.classList.add('swap'); m.onload = () => m.classList.remove('swap'); m.src = src; if (m.complete) m.classList.remove('swap') }
  const t0 = $('[data-thumb="' + k + '"] img'); if (t0) t0.src = PD.color > 0 ? variantImg(p, PD.color, 400) : img(p.imgs[k], 400);
  colorNote();
}

/* Landing para pauta: repite la oferta del anuncio, WhatsApp de la sede correcta y productos arriba */
V.landing = key => {
  const l = R.landings[key], items = P.filter(l.filter);
  if (l.sede != null) store.set('rey.sede', l.sede);
  track('LandingView', { name: key, content_ids: items.map(p => p.id) });
  const o = l.offer && byId(l.offer.id), oS = o && o.sizes[o.defSize || 0];
  const waTxt = (l.wa || 'Hola El Rey, quiero asesoría') + (Object.keys(store.get('rey.utm', {})).length ? ' (vengo de un anuncio)' : '');
  return '<section class="lp-hero"><img src="' + img(l.img) + '" srcset="' + img(l.img, 800) + ' 800w,' + img(l.img) + ' 1600w" sizes="100vw" alt="" fetchpriority="high"><div class="wrap"><span class="kicker">' + l.kicker + '</span><h1>' + esc(l.h) + '</h1><p>' + esc(l.p) + '</p>' +
    (o && oS && !oS.ref ? '<a class="lp-offer" href="' + url('producto/' + o.id + '/') + '" data-link><img src="' + img(o.imgs[0], 400) + '" alt="" width="64" height="64"><span><b>' + esc(l.offer.t) + '</b>' + money(oS.p) + ' · hasta agotar unidades' + '</span><i>Ver →</i></a>' : '') +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn shine" href="#lp-grid">Ver opciones</a><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink(waTxt) + '">Asesoría por WhatsApp</a></div></div></section>' +
    '<div class="wrap"><div class="why lp-why">' + [['🚚', 'Envío gratis', l.city ? 'En ' + l.city + ' y 5 ciudades más' : 'En 6 ciudades del Eje'], CATALOGO ? ['💬', 'Asesoría', 'Por WhatsApp'] : ['💳', 'Cuotas', 'Addi y Sistecrédito'], ['🏬', 'Pruébalo', 'Pereira (Cerritos) y Cartago'], ['↩️', 'Retracto', '5 días hábiles']].map(w => '<div><span class="ic">' + w[0] + '</span><b>' + w[1] + '</b><p>' + w[2] + '</p></div>').join('') + '</div></div>' +
    '<section class="section" id="lp-grid"><div class="wrap"><span class="kicker">Seleccionados para ti</span><h2>Elige el tuyo.</h2><div class="grid">' + items.map(card).join('') + '</div></div></section>' + reviews() + stores();
};

/* Hogares */
V.hogares = () => '<section class="shop-head"><div class="wrap"><div class="crumbs"><a href="' + url('') + '" data-link>Inicio</a> / Hogares</div><span class="kicker">Ambientes El Rey</span><h1 style="font-size:clamp(34px,5vw,60px)">Inspírate con ambientes El Rey.</h1><p>Salas, comedores y habitaciones con productos El Rey. Toca el <b>+</b> sobre la foto para ver el producto.</p></div></section>' +
  '<section class="section"><div class="wrap homes-grid">' + R.homes.map((h, i) => '<div class="home-card rv d' + (i % 2) + '"><img src="' + img(h.img, 800) + '" srcset="' + img(h.img, 800) + ' 800w,' + img(h.img) + ' 1600w" sizes="(max-width:900px) 100vw, 50vw" loading="lazy" alt="' + esc(h.title) + '">' + h.spots.map(s => '<button class="spot" style="left:' + s.x + '%;top:' + s.y + '%" data-spot="' + s.id + '" aria-label="Ver ' + esc(byId(s.id).name) + '">+</button>').join('') + '<div class="cap"><small>' + esc(h.place) + '</small><b>' + esc(h.title) + '</b></div></div>').join('') + '</div></section>' + homeBand(R.homes[4]) + reviews();

/* Proyectos personalizados: negocios, hotelería y hogar */
const PROJ = [
  ['negocio', 'briefcase', 'Negocios', 'Oficinas, consultorios, salas de espera y locales.', ['Salas y sofás para recepción', 'Comedores para zonas de descanso', 'Entrega coordinada en horario de tu negocio']],
  ['hoteleria', 'hotel', 'Hotelería', 'Hoteles, hostales, fincas turísticas y alojamientos.', ['Colchones y camas por volumen', 'Salas para lobby y áreas comunes', 'Cotización por habitación o por proyecto']],
  ['hogar', 'home', 'Hogar', 'Apartamento nuevo, casa de campo o remodelación.', ['Todo el espacio en una sola propuesta', 'Telas y colores para que combine', 'Entrega coordinada contigo']]
];
V.proyectos = () => {
  const P4 = ['colchon-gran-duque', 'cama-gran-duque-lujo', 'sala-imperial', 'comedor-orion'].map(byId);
  const depts = Object.entries(R.ship.depts);
  return '<section class="lp-hero"><img src="' + img('h-almacen') + '" srcset="' + img('h-almacen', 800) + ' 800w,' + img('h-almacen') + ' 1600w" sizes="100vw" alt="Almacén El Rey" fetchpriority="high"><div class="wrap"><span class="kicker">Proyectos a la medida</span><h1>Amoblamos tu proyecto: negocio, hotel u hogar.</h1><p>Colchones, camas, salas y comedores por volumen o pensados para tu espacio. Te asesoramos, te cotizamos por escrito y coordinamos la entrega en el Eje Cafetero.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn" href="#proj-form">Cotizar mi proyecto</a><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, tengo un proyecto (negocio, hotel u hogar) y quiero una cotización') + '">💬 Hablar con un asesor</a></div></div></section>' +
    '<section class="section"><div class="wrap"><span class="kicker">¿Para quién?</span><h2>Un mismo Rey, tres tipos de proyecto.</h2><div class="proj-grid">' +
    PROJ.map(([k, ic, t, d, items]) => '<article class="proj-card rv"><span class="proj-ic">' + icon(ic) + '</span><h3>' + t + '</h3><p>' + d + '</p><ul>' + items.map(i => '<li>' + i + '</li>').join('') + '</ul><button class="btn sm" data-proj="' + k + '">Cotizar ' + t.toLowerCase() + ' →</button></article>').join('') + '</div></div></section>' +
    '<section class="section" style="padding-top:0"><div class="wrap"><span class="kicker">Cómo trabajamos</span><h2>De la idea a la entrega, en cuatro pasos.</h2><div class="steps4">' +
    [['💬', 'Cuéntanos tu proyecto', 'Tipo de espacio, cantidades, ciudad y fecha.'], ['🏬', 'Te asesoramos', 'En el almacén de Cerritos o Cartago, o por WhatsApp.'], ['🧾', 'Cotización por escrito', 'Productos, telas, precios por volumen y tiempos.'], ['🚚', 'Entrega coordinada', 'Agendamos contigo cada despacho.']].map((x, i) => '<div class="rv d' + i + '"><span class="n">0' + (i + 1) + '</span>' + x[0] + '<b>' + x[1] + '</b><p>' + x[2] + '</p></div>').join('') +
    '</div><p class="small muted" style="margin-top:14px">Medidas especiales, descuentos por volumen y tiempos de fabricación o entrega se confirman en la cotización.</p></div></section>' +
    '<section class="section" style="padding-top:0"><div class="wrap"><span class="kicker">Para empezar a imaginarlo</span><h2>Productos para empezar tu proyecto.</h2><div class="grid">' + P4.map(card).join('') + '</div></div></section>' +
    '<section class="section" id="proj-form" style="padding-top:0"><div class="wrap"><div class="proj-form-wrap"><div><span class="kicker">Cotización sin compromiso</span><h2>Cuéntanos tu proyecto.</h2><p>' + (CATALOGO ? 'Con tus respuestas armamos el mensaje y tú lo envías por WhatsApp a la línea de El Rey. Un asesor te responde por ahí.' : 'Te respondemos por WhatsApp desde la línea principal de El Rey con una propuesta a tu medida.') + '</p><div class="lock">🔒 ' + (CATALOGO ? 'Esta página no guarda ni envía tus datos: solo van en el mensaje que tú decides enviar.' : 'Tus datos solo se usan para responder esta cotización (Ley 1581 de 2012).') + '</div></div>' +
    '<form id="projForm" novalidate><div class="fields">' +
    '<div class="field full" data-fld="tipo"><label>Tipo de proyecto</label><div class="radio-cards">' + PROJ.map(([k, ic, t]) => '<label class="rc"><input type="radio" name="tipo" value="' + k + '"><b>' + icon(ic) + ' ' + t + '</b></label>').join('') + '</div><div class="err">Elige el tipo de proyecto</div></div>' +
    '<div class="field" data-fld="nombre"><label for="p_nombre">Tu nombre</label><input id="p_nombre" name="nombre" autocomplete="name" maxlength="80"><div class="err">Escribe tu nombre</div></div>' +
    '<div class="field"><label for="p_empresa">Empresa o negocio (opcional)</label><input id="p_empresa" name="empresa" maxlength="80"></div>' +
    (CATALOGO ? '' : '<div class="field" data-fld="cel"><label for="p_cel">Celular (WhatsApp)</label><input id="p_cel" name="cel" inputmode="tel" maxlength="10" placeholder="3001234567"><div class="err">Celular de 10 dígitos que empiece por 3</div></div>') +
    '<div class="field" data-fld="mun"><label for="p_mun">Ciudad del proyecto</label><select id="p_mun" name="mun"><option value="">Selecciona</option>' + depts.map(([d, cs]) => '<optgroup label="' + d + '">' + cs.map(c => '<option>' + c + '</option>').join('') + '</optgroup>').join('') + '<option value="otra">Otra ciudad</option></select><div class="err">Elige la ciudad</div></div>' +
    '<div class="field full" data-fld="que"><label>¿Qué necesitas?</label><div class="chk-row">' + ['Colchones', 'Camas', 'Salas', 'Comedores', 'Complementos'].map(x => '<label class="check"><input type="checkbox" name="que" value="' + x + '"><span>' + x + '</span></label>').join('') + '</div><div class="err">Marca al menos una opción</div></div>' +
    '<div class="field"><label for="p_cant">Cantidad aproximada</label><input id="p_cant" name="cant" inputmode="numeric" maxlength="4" placeholder="Ej: 12 colchones"></div>' +
    '<div class="field"><label for="p_fecha">¿Para cuándo?</label><select id="p_fecha" name="fecha"><option>Lo antes posible</option><option>En 1 mes</option><option>En 2 a 3 meses</option><option>Solo estoy cotizando</option></select></div>' +
    '<div class="field full"><label for="p_msg">Cuéntanos más (opcional)</label><textarea id="p_msg" name="msg" rows="3" maxlength="500" placeholder="Ej: hotel de 10 habitaciones en Salento, camas dobles y una sala para el lobby"></textarea></div>' +
    (CATALOGO ? '' : '<label class="check full" data-fld="ok"><input type="checkbox" name="ok"><span>Autorizo a El Rey a contactarme por WhatsApp para esta cotización.</span></label>') +
    '</div><p class="err-line" id="projErr" role="alert"></p><button class="btn block" style="margin-top:10px">' + (CATALOGO ? 'Enviar por WhatsApp →' : 'Enviar mi proyecto →') + '</button></form></div></div></section>';
};
function bindProyectos() {
  const f = $('#projForm'); if (!f) return;
  f.addEventListener('change', e => { if (e.target.name === 'tipo') $$('input[name="tipo"]', f).forEach(r => r.closest('.rc').classList.toggle('on', r.checked)) });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(f), d = { tipo: fd.get('tipo'), nombre: (fd.get('nombre') || '').trim(), empresa: (fd.get('empresa') || '').trim(), cel: (fd.get('cel') || '').trim(), mun: fd.get('mun'), que: fd.getAll('que'), cant: fd.get('cant'), fecha: fd.get('fecha'), msg: (fd.get('msg') || '').trim(), ok: !!fd.get('ok') };
    const bad = { tipo: !d.tipo, nombre: !d.nombre, cel: !CATALOGO && !/^3\d{9}$/.test(d.cel), mun: !d.mun, que: !d.que.length, ok: !CATALOGO && !d.ok };
    $$('[data-fld]', f).forEach(x => x.classList.toggle('bad', !!bad[x.dataset.fld]));
    if (Object.values(bad).some(Boolean)) { $('#projErr').textContent = bad.ok && !Object.entries(bad).some(([k, v]) => v && k !== 'ok') ? 'Necesitamos tu autorización para responderte por WhatsApp.' : 'Revisa los campos marcados.'; const first = $('.bad', f); first && first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); return }
    const tipo = PROJ.find(p => p[0] === d.tipo)[2];
    if (!CATALOGO) store.set('rey.proyecto', d); if (!CATALOGO) store.set('rey.co', { ...store.get('rey.co', {}), nombre: d.nombre, cel: d.cel, optin: true, mun: d.mun });
    track('Lead', { name: 'Proyecto ' + tipo });
    const txt = 'Hola El Rey, soy ' + d.nombre + (d.empresa ? ' (' + d.empresa + ')' : '') + '. Quiero cotizar un proyecto de ' + tipo.toLowerCase() + ' en ' + (d.mun === 'otra' ? 'otra ciudad' : d.mun) + ': ' + d.que.join(', ') + (d.cant ? ' · cantidad aprox.: ' + d.cant : '') + ' · ' + d.fecha + (d.msg ? '. ' + d.msg : '');
    if (CATALOGO) {
      if (d.mun !== 'otra') store.set('rey.sede', sedeOf(d.mun)); const wa = waLink(txt); window.open(wa, '_blank', 'noopener');
      f.innerHTML = '<div class="success"><div class="okmark">✓</div><h3>Tu mensaje está listo, ' + esc(d.nombre) + '</h3><p>Abrimos WhatsApp con tu proyecto escrito. Falta que toques <b>Enviar</b> allá para que le llegue a un asesor.</p><div style="display:grid;gap:8px"><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + wa + '">Abrir WhatsApp de nuevo</a></div></div>'; return;
    }
    f.innerHTML = '<div class="success"><div class="okmark">✓</div><h3>¡Recibido, ' + esc(d.nombre) + '!</h3><p>Tu proyecto de <b>' + tipo.toLowerCase() + '</b> quedó registrado. ' + (PREVIEW ? 'En la versión real, un asesor te escribe por WhatsApp desde la línea principal con la propuesta.' : 'Un asesor te escribe por WhatsApp con la propuesta.') + '</p><div style="display:grid;gap:8px"><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink(txt) + '">💬 Adelantar la conversación por WhatsApp</a><a class="btn ghost" href="' + url('crm/') + '" data-link>Ver cómo sigue en el CRM →</a></div></div>';
  });
}

/* ───── Tu pedido (modo catálogo): resumen, municipio y envío por WhatsApp. No pide documentos ni recibe pagos ───── */
const giftTxt = l => l.id === 'colchon-gran-duque' && /^Doble/.test(byId(l.id).sizes[l.size].l) ? ' · + base cama 140 × 190 de regalo' : '';
let pedOtro = false;   // el cliente dijo que su municipio no está en la lista
V.pedido = () => '<div class="wrap"><div class="crumbs" style="margin-top:20px"><a href="' + url('') + '" data-link>Inicio</a> / Tu pedido</div><div id="pedido">' + pedidoHTML() + '</div></div>';
function pedidoHTML() {
  if (!cart.length) return '<section class="section" style="text-align:center"><div style="font-size:60px">🛒</div><h1 style="font-size:40px">Tu pedido está vacío</h1><p>Agrega un producto para continuar. Los que dicen “Precio por confirmar” se cotizan por WhatsApp desde su ficha.</p><a class="btn" href="' + url('tienda/') + '" data-link>Ir a la tienda</a></section>';
  const T = cartTotals(), c = pedOtro ? 'otro' : store.get('rey.city', ''), envio = !c ? 'Elige tu municipio' : c === 'otro' ? 'Lo cotiza el asesor' : R.ship.free.includes(c) ? 'GRATIS' : money(R.ship.fee) + ' (zona urbana)', sh = c && c !== 'otro' && !R.ship.free.includes(c) ? R.ship.fee : 0;
  const lines = cart.map(l => { const p = byId(l.id); return '<div class="cline" style="grid-template-columns:64px 1fr auto"><img src="' + lineImg(l, 400) + '" style="width:64px;height:64px" alt=""><div><b>' + esc(p.name) + ' × ' + l.qty + '</b><span class="meta">' + esc(p.sizes[l.size].l) + (l.color ? ' · ' + esc(l.color) : '') + giftTxt(l) + '</span></div><b>' + money(linePrice(l) * l.qty) + '</b></div>' }).join('');
  return '<h1 style="font-size:clamp(30px,4vw,44px);margin-bottom:6px">Tu pedido</h1><p>Revísalo y envíalo por WhatsApp. Un asesor confirma disponibilidad, entrega y forma de pago.</p><div class="co"><div>' + lines + '<button type="button" class="link" data-open-cart style="margin-top:12px">Editar cantidades</button>' +
    '<div class="field" style="margin-top:22px"><label for="pedMun">¿En qué municipio lo recibes?</label><select id="pedMun"><option value="">Elige tu municipio</option>' + Object.entries(R.ship.depts).map(([d, cs]) => '<optgroup label="' + d + '">' + cs.map(x => '<option value="' + esc(x) + '"' + (x === c ? ' selected' : '') + '>' + esc(x) + (R.ship.free.includes(x) ? ' · envío gratis' : ' · +' + money(R.ship.fee)) + '</option>').join('') + '</optgroup>').join('') + '<option value="otro"' + (c === 'otro' ? ' selected' : '') + '>Mi municipio no aparece</option></select></div></div>' +
    '<aside class="summary"><h3 style="margin-top:0">Resumen</h3><div class="totals"><div><span>Subtotal</span><span>' + money(T.total) + '</span></div><div><span>Envío</span><span>' + envio + '</span></div><div class="grand"><span>Total' + (c && c !== 'otro' ? '' : ' sin envío') + '</span><span>' + money(T.total + sh) + '</span></div></div>' +
    '<a class="btn wa block" id="pedWa" style="margin-top:16px" target="_blank" rel="noopener" data-wa href="' + waLink(cartText()) + '">Enviar pedido por WhatsApp</a><p class="small muted" style="margin:10px 0 0">Te atiende la sede de ' + esc(R.stores[store.get('rey.sede', 0)] ? R.stores[store.get('rey.sede', 0)].city : R.stores[0].city) + '. Esta página no recibe pagos ni pide datos de tu tarjeta.</p></aside></div>';
}
function pintaPedido() { const b = $('#pedido'); if (b) { b.innerHTML = pedidoHTML(); bindPedido() } }
function bindPedido() {
  const s = $('#pedMun'); if (!s) return;
  s.addEventListener('change', () => { pedOtro = s.value === 'otro'; if (!pedOtro) { store.set('rey.city', s.value); if (s.value) store.set('rey.sede', sedeOf(s.value)) } pintaPedido(); $('#pedMun').focus() });
}

/*#pago*/
/* Checkout */
const celN = v => String(v || '').replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '');
const docN = v => String(v || '').replace(/[.\s]/g, '');
const PAY = { tarjeta: ['💳 Tarjeta', 'Débito o crédito'], pse: ['🏦 PSE', 'Desde tu banco'], nequi: ['📱 Nequi', 'Notificación en tu app'], addi: ['Addi', 'Cuotas sin tarjeta, sujeto a aprobación'], siste: ['Sistecrédito', 'Crédito sujeto a aprobación'] };
const payMethods = () => (R.site.payMethods || Object.keys(PAY)).filter(k => PAY[k]);
const sellerTxt = b => { const s = (R.site.sellers || []).find(x => x.brand === b); return s && s.razon !== 'por confirmar' ? 'Cobra ' + esc(s.razon) + ' · NIT ' + esc(s.nit) : 'Cobra ' + brandName(b) + ' (razón social por confirmar)' };
const api = (path, body, opts = {}) => { const c = new AbortController(); setTimeout(() => c.abort(), opts.ms || 10000); return fetch(String(R.site.api).replace(/\/$/, '') + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }, body: body ? JSON.stringify(body) : undefined, signal: c.signal }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('api'), { status: r.status, data: j }); return j }) };
const ck = n => (document.cookie.match('(?:^|; )' + n + '=([^;]*)') || [])[1] || '';
// Turnstile (antibots de Cloudflare): solo si hay clave. El token viaja en /leads, /orders y el primer /chat.
let tsTok = '';
function turnstileInit() { const k = R.site.turnstileKey; if (!k || window.turnstile) return; const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = () => { const d = document.createElement('div'); d.style.display = 'none'; document.body.append(d); window.turnstile.render(d, { sitekey: k, size: 'invisible', callback: t => { tsTok = t } }) }; document.head.append(s) }
const tsToken = () => { const t = tsTok; tsTok = ''; try { window.turnstile && window.turnstile.reset() } catch (e) {} return t };
const grupoId = () => { if (sessionStorage.getItem('rey.grupo.h') !== cartHash()) { sessionStorage.removeItem('rey.grupo'); sessionStorage.setItem('rey.grupo.h', cartHash()) } let g = sessionStorage.getItem('rey.grupo'); if (!g) { g = Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(); sessionStorage.setItem('rey.grupo', g) } return g };
const cartHash = () => cart.map(lineKey).join(',') + ':' + cartTotals().total;
let CO = { step: 1, d: store.get('rey.co', {}) };
V.checkout = () => {
  if (!cart.length) return '<section class="section"><div class="wrap" style="text-align:center"><div style="font-size:60px">🛒</div><h1 style="font-size:40px">Tu carrito está vacío</h1><p>Agrega un producto para continuar.</p><a class="btn" href="' + url('tienda/') + '" data-link>Ir a la tienda</a></div></section>';
  CO.d = { ...store.get('rey.co', {}), ...CO.d }; CO.d.tdoc = CO.d.tdoc || 'CC'; CO.d.franja = CO.d.franja || 'Me es indiferente'; CO.d.pay = payMethods().includes(CO.d.pay) ? CO.d.pay : payMethods()[0];
  if (sessionStorage.getItem('rey.ic') !== cartHash()) { sessionStorage.setItem('rey.ic', cartHash()); const T = cartTotals(); track('InitiateCheckout', { value: T.total, content_ids: cart.map(l => l.id), num_items: T.items, items: gaCart(cart) }) }
  return '<div class="wrap"><div class="co"><div><div class="crumbs" style="margin-top:20px"><a href="' + url('') + '" data-link>Inicio</a> / Finalizar compra</div><h1 style="font-size:clamp(30px,4vw,44px);margin-bottom:0">Finalizar compra</h1><div class="stepper" id="stepper"></div><details class="co-mini" id="coMini"></details><form id="coForm" novalidate></form></div><aside class="summary" id="coSum"></aside></div></div>';
};
function fld(id, label, type = 'text', ac = '', extra = '', full) {
  const v = CO.d[id] ?? '';
  return '<div class="field' + (full ? ' full' : '') + '" data-fld="' + id + '"><label for="f_' + id + '">' + label + '</label><input id="f_' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '" value="' + esc(v) + '" aria-describedby="e_' + id + '" ' + extra + '><div class="err" id="e_' + id + '"></div></div>';
}
function sel(id, label, opts, full, ph = 'Selecciona') {
  const v = CO.d[id] ?? '';
  return '<div class="field' + (full ? ' full' : '') + '" data-fld="' + id + '"><label for="f_' + id + '">' + label + '</label><select id="f_' + id + '" name="' + id + '" aria-describedby="e_' + id + '"><option value="">' + ph + '</option>' + opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(val) + '"' + (v === val ? ' selected' : '') + '>' + esc(lab) + '</option>' }).join('') + '</select><div class="err" id="e_' + id + '"></div></div>';
}
function renderCO() {
  const s = CO.step;
  $('#stepper').innerHTML = ['1 · Tus datos', '2 · Entrega', '3 · Pago'].map((t, i) => '<div class="' + (i + 1 === s ? 'on' : i + 1 < s ? 'ok' : '') + '">' + (i + 1 < s ? '✓ ' : '') + t + '</div>').join('');
  const f = $('#coForm'), d = CO.d, nit = d.tdoc === 'NIT';
  if (s === 1) f.innerHTML = '<div class="fields">' + fld('cel', 'Celular (WhatsApp)', 'tel', 'tel', 'inputmode="tel" maxlength="16" placeholder="300 123 4567"') + fld('nombre', nit ? 'Razón social' : 'Nombres', 'text', nit ? 'organization' : 'given-name') + (nit ? '' : fld('apellido', 'Apellidos', 'text', 'family-name')) + fld('email', 'Correo (para tu factura)', 'email', 'email', 'inputmode="email" placeholder="tucorreo@ejemplo.com"') +
    sel('tdoc', 'Tipo de documento', [['CC', 'Cédula de ciudadanía'], ['CE', 'Cédula de extranjería'], ['NIT', 'NIT (empresa)'], ['PP', 'Pasaporte']]) + fld('doc', 'Número de documento', 'text', 'off', (d.tdoc === 'PP' ? '' : 'inputmode="numeric" ') + 'maxlength="16"') + '</div>' +
    '<label class="check"><input type="checkbox" name="optcart"' + (d.optcart ? ' checked' : '') + '><span>Autorizo que El Rey me escriba por WhatsApp sobre esta compra (por ejemplo, si no alcanzo a terminarla).</span></label>' +
    '<p class="hint">Tu documento es para la factura electrónica de cada marca. Tu celular, para coordinar la entrega.</p><button class="btn block" style="margin-top:14px">Continuar a la entrega →</button>';
  if (s === 2) {
    const depts = Object.keys(R.ship.depts), cities = d.dep ? R.ship.depts[d.dep] : [], rural = d.zona === 'rural';
    const apt = ['Apartamento', 'Apartamento en conjunto'].includes(d.viv);
    f.innerHTML = '<div class="fields">' + sel('dep', 'Departamento', depts) +
      '<div class="field" data-fld="mun"><label for="f_mun">Municipio</label><select id="f_mun" name="mun" aria-describedby="e_mun"' + (d.dep ? '' : ' disabled') + '><option value="">' + (d.dep ? 'Selecciona tu municipio' : 'Primero elige el departamento') + '</option>' + cities.map(c => '<option' + (d.mun === c ? ' selected' : '') + ' value="' + esc(c) + '">' + esc(c) + (R.ship.free.includes(c) ? ' · envío gratis' : ' · +' + money(R.ship.fee)) + '</option>').join('') + (d.dep ? '<option value="otro"' + (d.mun === 'otro' ? ' selected' : '') + '>Mi municipio no aparece</option>' : '') + '</select><div class="err" id="e_mun"></div><div class="hint" id="munHint"></div></div>' +
      '<div class="field full"><span class="flabel">Zona</span><div class="radio-cards">' + [['urbana', 'Urbana', 'Casco urbano'], ['rural', 'Rural', 'Vereda o finca: te confirmamos la entrega por WhatsApp']].map(o => '<label class="rc' + ((d.zona || 'urbana') === o[0] ? ' on' : '') + '"><input type="radio" name="zona" value="' + o[0] + '"' + ((d.zona || 'urbana') === o[0] ? ' checked' : '') + '><b>' + o[1] + '</b>' + o[2] + '</label>').join('') + '</div></div>' +
      (rural ? fld('vereda', 'Vereda, finca o sector', 'text', 'off', 'placeholder="Vereda La Florida, finca El Roble"', true) :
        '<div class="field full" data-fld="dir"><span class="flabel">Dirección</span><div class="dir-grid"><select name="via" aria-label="Tipo de vía">' + ['Calle', 'Carrera', 'Avenida', 'Diagonal', 'Transversal', 'Manzana', 'Vía', 'Km'].map(v => '<option' + (d.via === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select><input name="n1" aria-label="Número de vía" value="' + esc(d.n1 || '') + '" placeholder="15"><span>#</span><input name="n2" aria-label="Número" value="' + esc(d.n2 || '') + '" placeholder="20"><span>-</span><input name="n3" aria-label="Placa" value="' + esc(d.n3 || '') + '" placeholder="35"></div><div class="err" id="e_dir"></div><div class="hint" id="dirPrev"></div></div>' +
        fld('barrio', 'Barrio o conjunto', 'text', 'off', 'placeholder="Ej: Cerritos, Pinares, Álamos"')) +
      sel('viv', 'Tipo de vivienda (opcional)', ['Casa', 'Apartamento', 'Apartamento en conjunto', 'Local u oficina', 'Finca']) +
      (apt ? fld('comp', 'Torre / apto / interior', 'text', 'off', 'placeholder="Torre 2 apto 503"') + sel('piso', 'Piso (opcional)', ['1', '2', '3', '4', '5', '6 a 10', 'Más de 10']) + sel('asc', '¿Hay ascensor? (opcional)', ['Sí, cabe un colchón', 'Sí, pequeño', 'No, solo escaleras']) : '') +
      fld('ref', 'Punto de referencia' + (rural ? '' : ' (opcional)'), 'text', 'off', 'placeholder="Frente al parque, portería verde…"', true) +
      fld('recibe', '¿Quién recibe? (opcional)', 'text', 'off', 'placeholder="Si es otra persona"') + fld('celRecibe', 'Celular de quien recibe (opcional)', 'tel', 'off', 'inputmode="tel" maxlength="16"') +
      sel('franja', 'Franja de entrega preferida', ['Mañana (8 am – 12 m)', 'Tarde (12 m – 5 pm)', 'Me es indiferente']) +
      '<div class="field"><span class="flabel">Ubicación exacta (opcional)</span><button type="button" class="btn sm ghost block" id="geo">📍 Usar mi ubicación actual</button><div class="hint" id="geoOut">' + (d.geo ? '✓ Ubicación guardada para el transportador' : 'Ayuda al conductor a llegar sin perderse.') + '</div></div>' +
      '</div><div id="shipBox" class="cuotas" style="margin-top:16px"></div><div style="display:flex;gap:10px;margin-top:16px"><button type="button" class="btn ghost" data-back>← Atrás</button><button class="btn" style="flex:1">Continuar al pago →</button></div>';
    updShip();
  }
  if (s === 3) {
    const T = cartTotals(), sh = shipCost(), two = T.colchones && T.muebles, gw = R.site.gateway;
    const dir = d.zona === 'rural' ? (d.vereda || '') : (d.via || 'Calle') + ' ' + (d.n1 || '') + ' # ' + (d.n2 || '') + ' - ' + (d.n3 || '') + (d.comp ? ', ' + d.comp : '') + (d.barrio ? ', ' + d.barrio : '');
    f.innerHTML = '<div class="co-review"><div><span class="small muted">Entrega en</span><b>' + esc(dir + ', ' + d.mun) + '</b></div><button type="button" class="link" data-goto="2">Editar</button><div><span class="small muted">Contacto</span><b>' + esc((d.nombre || '') + ' · ' + celN(d.cel)) + '</b></div><button type="button" class="link" data-goto="1">Editar</button></div>' +
      '<h3>¿Cómo quieres pagar?</h3><div class="radio-cards" style="margin-bottom:16px">' + payMethods().map(k => '<label class="rc' + (d.pay === k ? ' on' : '') + '"><input type="radio" name="pay" value="' + k + '"' + (d.pay === k ? ' checked' : '') + '><b>' + PAY[k][0] + '</b>' + PAY[k][1] + '</label>').join('') + '</div>' +
      '<div class="split"><b style="font-family:Montserrat">' + (two ? 'Tu compra tiene productos de dos marcas' : 'Quién te cobra') + '</b>' + (two ? '<p class="small muted" style="margin:4px 0 6px">' + (R.site.splitMode === 'B' ? 'Harás dos pagos seguidos, uno a cada empresa.' : 'Pagas una sola vez y cada empresa recibe su parte.') + ' Cada una te envía su factura.</p>' : '') + ['colchones', 'muebles'].filter(b => T[b]).map(b => '<div class="split-row"><span>' + (b === 'colchones' ? '🛏️' : '🛋️') + ' ' + brandName(b) + '<br><span class="small muted">' + sellerTxt(b) + '</span></span><b>' + money(T[b] + (b === shBrand() ? sh : 0)) + '</b></div>').join('') + (sh ? '<p class="small muted" style="margin:6px 0 0">Incluye envío de ' + money(sh) + '.</p>' : '') + '</div>' +
      '<label class="check"><input type="checkbox" name="terms"' + (d.terms ? ' checked' : '') + '><span>Acepto los <a href="' + url('legal/terminos/') + '" target="_blank" rel="noopener">términos de compra</a>, la <a href="' + url('legal/garantias/') + '" target="_blank" rel="noopener">política de garantías y cambios</a> y el <a href="' + url('legal/privacidad/') + '" target="_blank" rel="noopener">tratamiento de mis datos personales</a> (Ley 1581 de 2012).</span></label><div class="field" data-fld="terms"><div class="err" id="e_terms"></div></div>' +
      '<label class="check"><input type="checkbox" name="optin"' + (d.optin === true ? ' checked' : '') + '><span>Quiero recibir por WhatsApp promociones y novedades de El Rey (opcional). Puedo darme de baja escribiendo BAJA.</span></label>' +
      '<div style="display:flex;gap:10px;margin-top:10px"><button type="button" class="btn ghost" data-back>← Atrás</button><button class="btn shine" style="flex:1" id="payBtn">Pagar ' + money(T.total + sh) + ' 🔒</button></div><div class="lock">🔒 Pago procesado por ' + (gw ? esc(gw) : 'una pasarela certificada') + '. El Rey no ve ni guarda los datos de tu tarjeta.</div>';
  }
  renderSum();
}
const shipCost = () => { const m = CO.d.mun; return !m || m === 'otro' || R.ship.free.includes(m) ? 0 : R.ship.fee };
const shBrand = () => cartTotals().colchones ? 'colchones' : 'muebles';
function updShip() {
  const b = $('#shipBox'); if (!b) return; const m = CO.d.mun;
  b.innerHTML = !m ? '🚚 Elige tu municipio para calcular el envío.' : m === 'otro' ? '📦 Ese municipio te lo cotizamos por WhatsApp antes de pagar. <a class="btn sm wa" style="margin-top:8px" target="_blank" rel="noopener" data-wa href="' + waLink(cartText() + '\nQuiero cotizar el envío a mi municipio: ') + '">Cotizar envío por WhatsApp</a>' : R.ship.free.includes(m) ? '✅ <b>Envío GRATIS a ' + esc(m) + '.</b> Te escribimos por WhatsApp para agendar el día.' : '🚚 Envío a <b>' + esc(m) + '</b>: ' + money(R.ship.fee) + '. Te escribimos por WhatsApp para agendar el día.';
  const dp = $('#dirPrev'); if (dp) dp.textContent = CO.d.n1 ? 'Así la verá el transportador: ' + (CO.d.via || 'Calle') + ' ' + CO.d.n1 + ' # ' + (CO.d.n2 || '_') + ' - ' + (CO.d.n3 || '_') + (CO.d.comp ? ', ' + CO.d.comp : '') + (CO.d.barrio ? ', ' + CO.d.barrio : '') + (m && m !== 'otro' ? ', ' + m : '') : '';
}
function renderSum() {
  const T = cartTotals(), sh = shipCost(), known = CO.d.mun && CO.d.mun !== 'otro';
  const lines = cart.map(l => { const p = byId(l.id); return '<div class="cline" style="grid-template-columns:56px 1fr auto"><img src="' + lineImg(l, 400) + '" style="width:56px;height:56px" alt=""><div><b style="font-size:13.5px">' + esc(p.name) + ' × ' + l.qty + '</b><span class="meta">' + esc(p.sizes[l.size].l) + (l.color ? ' · ' + esc(l.color) : '') + giftTxt(l) + '</span></div><b style="font-size:14px">' + money(linePrice(l) * l.qty) + '</b></div>' }).join('');
  const totals = '<div class="totals" style="margin-top:12px">' + ['colchones', 'muebles'].filter(b => T[b]).map(b => '<div><span>' + brandName(b) + '</span><span>' + money(T[b]) + '</span></div>').join('') + '<div><span>Envío</span><span>' + (known ? (sh ? money(sh) : 'GRATIS') : 'Por calcular') + '</span></div><div class="grand"><span>Total' + (known ? '' : ' sin envío') + '</span><span>' + money(T.total + sh) + '</span></div></div>';
  $('#coSum').innerHTML = '<h3 style="margin-top:0">Resumen</h3>' + lines + totals +
    '<div class="lock">🛡️ Garantía de fábrica · ↩️ <a href="' + url('legal/garantias/') + '" target="_blank" rel="noopener">5 días hábiles de retracto</a> · 💬 Te acompañamos por WhatsApp</div>' +
    '<a class="btn wa block sm" style="margin-top:12px" target="_blank" rel="noopener" data-wa href="' + waLink(cartText() + '\n(Tengo una duda antes de pagar)') + '">¿Dudas? Te ayudamos por WhatsApp</a>';
  const mini = $('#coMini'); if (mini) mini.innerHTML = '<summary>Ver resumen · <b>' + money(T.total + sh) + '</b> (' + T.items + ' producto' + (T.items > 1 ? 's' : '') + ')</summary>' + lines + totals;
}
function errorsFor(step) {
  const d = CO.d, err = {}, req = (k, m) => { if (!String(d[k] ?? '').trim()) err[k] = m };
  if (step === 1) {
    if (!/^3\d{9}$/.test(celN(d.cel))) err.cel = 'Celular colombiano de 10 dígitos que empiece por 3';
    req('nombre', d.tdoc === 'NIT' ? 'Escribe la razón social' : 'Escribe tus nombres'); if (d.tdoc !== 'NIT') req('apellido', 'Escribe tus apellidos');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email || '')) err.email = 'Revisa tu correo';
    const doc = docN(d.doc);
    if (d.tdoc === 'PP' ? !/^[A-Z0-9]{5,12}$/i.test(doc) : d.tdoc === 'NIT' ? !/^\d{8,10}(-?\d)?$/.test(doc) : !/^\d{5,11}$/.test(doc)) err.doc = d.tdoc === 'NIT' ? 'NIT de 9 o 10 dígitos (con o sin dígito de verificación)' : d.tdoc === 'PP' ? 'Pasaporte de 5 a 12 letras o números' : 'Documento de 5 a 11 dígitos';
  }
  if (step === 2) {
    req('dep', 'Elige el departamento'); req('mun', 'Elige el municipio');
    if (d.mun === 'otro') err.mun = 'Cotiza el envío por WhatsApp para continuar';
    if (d.zona === 'rural') { req('vereda', 'Escribe la vereda, finca o sector'); req('ref', 'Danos un punto de referencia') }
    else { if (!d.n1 || !d.n2 || !d.n3) err.dir = 'Completa la dirección: vía, número y placa'; req('barrio', 'Escribe el barrio o conjunto') }
    if (['Apartamento', 'Apartamento en conjunto'].includes(d.viv)) req('comp', 'Indica torre y apartamento');
    if (d.celRecibe && !/^3\d{9}$/.test(celN(d.celRecibe))) err.celRecibe = 'Celular de 10 dígitos';
  }
  if (step === 3 && !d.terms) err.terms = 'Debes aceptar los términos para continuar';
  return err;
}
function validate(step) {
  const d = CO.d, err = errorsFor(step);
  $$('#coForm .field').forEach(f => { const k = f.dataset.fld; if (!k) return; const bad = !!err[k]; f.classList.toggle('bad', bad); f.classList.toggle('ok', !bad && !!String(d[k] ?? '').trim()); const e = $('.err', f); if (e) e.textContent = err[k] || ''; $$('input,select', f).forEach(i => i.setAttribute('aria-invalid', bad)) });
  const first = Object.keys(err)[0];
  if (first) { const el = $('[data-fld="' + first + '"]'); if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); const i = $('input:not([type=checkbox]),select', el) || $('input', el); i && i.focus({ preventScroll: true }) } }
  return !first;
}
const firstOpenStep = () => Object.keys(errorsFor(1)).length ? 1 : Object.keys(errorsFor(2)).length ? 2 : 3;
function coStep(n, push) { CO.step = n; if (push) history.pushState({ co: n }, '', location.pathname); else history.replaceState({ co: n }, '', location.pathname); renderCO(); window.scrollTo({ top: 0, behavior: 'instant' }) }
function bindCO() {
  const f = $('#coForm'); history.replaceState({ co: CO.step }, '', location.pathname); renderCO();
  const save = () => store.set('rey.co', { ...CO.d, terms: false });
  const sync = e => { const t = e.target; if (!t.name) return; CO.d[t.name] = t.type === 'checkbox' ? t.checked : t.value; save();
    if (t.name === 'dep') { CO.d.mun = ''; renderCO() } else if (['viv', 'mun', 'zona', 'tdoc'].includes(t.name)) { if (t.name === 'mun' && CO.d.mun && CO.d.mun !== 'otro') store.set('rey.sede', sedeOf(CO.d.mun)); renderCO() }
    else if (t.type === 'radio') { $$('input[name="' + t.name + '"]').forEach(r => r.closest('.rc').classList.toggle('on', r.checked)) }
    updShip(); if (t.closest('.field.bad')) validate(CO.step) };
  f.addEventListener('change', sync); f.addEventListener('input', e => { if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') { CO.d[e.target.name] = e.target.value; save(); updShip() } });
  f.addEventListener('submit', e => { e.preventDefault(); if (!validate(CO.step)) return;
    if (CO.step === 1) { CO.d.cel = celN(CO.d.cel); save(); track('AddContactInfo', {}); if (R.site.api && CO.d.optcart) api('/leads', { sid: sessionStorage.getItem('rey.sid') || '', turnstile: tsToken(), event_id: track('Lead', { name: 'Checkout' }), origen: 'checkout', nombre: CO.d.nombre, celular: CO.d.cel, municipio: CO.d.mun || '', interes: cart.map(l => l.id), consentimientos: [{ finalidad: 'transaccional', otorgado: true, texto_version: R.site.legalUpdated }], carrito: cart.map(l => ({ sku: l.id, medida: l.size, color: l.color, qty: l.qty })) }).catch(() => {}) }
    if (CO.step === 2) track('AddShippingInfo', { value: cartTotals().total + shipCost(), content_ids: cart.map(l => l.id), items: gaCart(cart) });
    if (CO.step < 3) coStep(CO.step + 1, true); else pay() });
  f.addEventListener('click', e => { if (e.target.closest('[data-back]')) { if (history.state && history.state.co > 1) history.back(); else coStep(Math.max(1, CO.step - 1)) } const g = e.target.closest('[data-goto]'); if (g) coStep(+g.dataset.goto, true); if (e.target.closest('#geo')) geo() });
}
function geo() {
  const o = $('#geoOut'); if (!navigator.geolocation) return o.textContent = 'Tu navegador no permite ubicación';
  o.textContent = 'Buscando tu ubicación…';
  navigator.geolocation.getCurrentPosition(p => { CO.d.geo = [p.coords.latitude.toFixed(5), p.coords.longitude.toFixed(5)]; store.set('rey.co', CO.d);
    const near = [['Pereira', 4.813, -75.696, 'Risaralda'], ['Dosquebradas', 4.839, -75.667, 'Risaralda'], ['Santa Rosa de Cabal', 4.868, -75.621, 'Risaralda'], ['Cartago', 4.746, -75.912, 'Valle del Cauca (norte)'], ['Armenia', 4.534, -75.681, 'Quindío'], ['Manizales', 5.07, -75.517, 'Caldas']].map(c => [c[0], Math.hypot(c[1] - p.coords.latitude, c[2] - p.coords.longitude) * 111, c[3]]).sort((a, b) => a[1] - b[1])[0];
    o.innerHTML = '✓ Ubicación guardada' + (near[1] < 12 ? '<br>Parece que estás en <b>' + near[0] + '</b>. <button type="button" class="link" style="background:none;border:0;cursor:pointer" data-setmun="' + near[0] + '" data-setdep="' + near[2] + '">Usar este municipio</button>' : '') },
  () => o.textContent = 'No pudimos obtener tu ubicación. Escribe un punto de referencia.', { timeout: 8000 });
}
// Cierre del pedido. Con pagos reales el servidor calcula precios y referencias y crea el pedido antes de cobrar.
function payPayload(g) {
  const d = CO.d;
  return { grupo_cliente: g, items: cart.map(l => ({ sku: l.id, medida: l.size, color: l.color, qty: l.qty, combo_con: l.disc ? l.parent || null : null })),
    cliente: { nombre: d.nombre, apellido: d.apellido, tdoc: d.tdoc, doc: docN(d.doc), cel: celN(d.cel), email: d.email },
    entrega: { dep: d.dep, mun: d.mun, zona: d.zona || 'urbana', via: d.via, n1: d.n1, n2: d.n2, n3: d.n3, comp: d.comp, barrio: d.barrio, vereda: d.vereda, viv: d.viv, piso: d.piso, asc: d.asc, ref: d.ref, recibe: d.recibe, celRecibe: celN(d.celRecibe), franja: d.franja, geo: d.geo },
    pago: { metodo: d.pay }, consentimiento: { terminos: !!d.terms, whatsapp_pedido: !!d.optcart, marketing: !!d.optin, version: R.site.legalUpdated },
    atribucion: { ...store.get('rey.utm', {}), fbp: ck('_fbp'), fbc: ck('_fbc') }, event_ids: { purchase: 'Purchase.' + g } };
}
function payModal(html) { const m = $('#pay'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.innerHTML = html; m.classList.add('on'); $('#scrim').classList.add('on'); return m }
function closePay() { $('#pay').classList.remove('on'); $('#scrim').classList.remove('on') }
async function payReal(retry) {
  const g = grupoId(), b = $('#payBtn'); if (b) { b.disabled = true; b.textContent = 'Creando tu pedido…' }
  track('AddPaymentInfo', { value: cartTotals().total + shipCost(), payment_type: CO.d.pay, content_ids: cart.map(l => l.id), items: gaCart(cart) });
  try {
    const j = await api('/orders', { ...payPayload(g), sid: sessionStorage.getItem('rey.sid') || '', turnstile: tsToken() }, { headers: { 'Idempotency-Key': g } });
    sessionStorage.setItem('rey.rt.' + (j.grupo || g), j.return_token || '');
    const pu = j.pago && j.pago.url; if (pu && /^https:\/\//.test(pu) && (!R.site.gatewayHost || new URL(pu).hostname.endsWith(R.site.gatewayHost))) location.href = pu; else go(url('checkout/resultado/') + '?g=' + encodeURIComponent(j.grupo || g));
  } catch (e) {
    if (e.status === 422 && !retry) { sessionStorage.removeItem('rey.grupo'); return payReal(true) }
    if (b) { b.disabled = false; renderCO() }
    payModal('<div class="pay-box"><div class="pay-top"><div><b>' + (e.status === 409 ? 'Un precio cambió' : 'No pudimos crear tu pedido') + '</b></div><button class="x" data-pay-close aria-label="Cerrar">×</button></div><div class="pay-in"><p>' + (e.status === 409 ? 'Actualizamos tu carrito con el precio vigente. Revísalo antes de pagar.' : 'No se hizo ningún cobro. Intenta de nuevo en un momento o termina la compra con un asesor.') + '</p><a class="btn wa block" target="_blank" rel="noopener" data-wa href="' + waLink(cartText() + '\nRef. ' + g) + '">Terminar por WhatsApp</a></div></div>').onclick = ev => { if (ev.target.closest('[data-pay-close]')) closePay() };
  }
}
function payDone(g, legs, d, items, total) {
  if (sessionStorage.getItem('rey.fired.' + g)) return; sessionStorage.setItem('rey.fired.' + g, 1);
  track('Purchase', { value: total, currency: 'COP', transaction_id: g, event_id: 'Purchase.' + g, content_ids: items.map(l => l.id), num_items: items.reduce((n, l) => n + l.qty, 0), items: gaCart(items) });
  sessionStorage.removeItem('rey.grupo'); sessionStorage.removeItem('rey.ic');
  store.set('rey.co', { nombre: d.nombre, cel: d.cel, dep: d.dep, mun: d.mun });
  store.set('rey.lastOrder', { g, legs, name: d.nombre, mun: d.mun, items: items.map(l => byId(l.id).name) });
}
function pay() {
  if (!cart.length) return go(url('checkout/'));
  if (R.site.payments === 'real' && R.site.api) return payReal();
  const T = cartTotals(), sh = shipCost(), d = CO.d, g = grupoId();
  const legs = ['colchones', 'muebles'].filter(b => T[b]).map(b => ({ b, v: T[b] + (b === shBrand() ? sh : 0), ref: (b === 'colchones' ? 'CER-' : 'MER-') + g }));
  const method = (PAY[d.pay] || PAY.tarjeta)[0].replace(/^\S+\s/, '');
  track('AddPaymentInfo', { value: T.total + sh, payment_type: d.pay, content_ids: cart.map(l => l.id), items: gaCart(cart) });
  const m = payModal('<div class="pay-box"><div class="pay-top"><div><b>Pasarela de pago</b><br><small>' + (PREVIEW ? 'Simulación · ' : '') + method + '</small></div><b>' + money(T.total + sh) + '</b><button class="x" data-pay-close aria-label="Cerrar">×</button></div><div class="pay-in" id="payIn">' +
    (d.pay === 'tarjeta' ? '<div class="fields"><div class="field full"><label>Número de tarjeta (simulado)</label><input value="4242 4242 4242 4242" readonly></div><div class="field"><label>Vence</label><input value="12/29" readonly></div><div class="field"><label>Cuotas</label><select><option>1</option><option>3</option><option>6</option><option selected>12</option></select></div></div>' : '<p>Te llevaríamos a <b>' + method + '</b> para aprobar el pago. En este preview simulamos la respuesta.</p>') +
    '<div class="split" style="margin-top:12px">' + legs.map((l, i) => '<div class="split-row"><span>Cobro ' + (i + 1) + ' · ' + brandName(l.b) + '<br><span class="small muted">Ref. ' + l.ref + '</span></span><b>' + money(l.v) + '</b></div>').join('') + '</div>' +
    '<p class="small muted">Simular respuesta del banco:</p><div style="display:flex;gap:8px"><button class="btn block" data-payok>Aprobar pago</button><button class="btn ghost block" data-payko>Rechazar</button></div></div></div>');
  m.onclick = async e => {
    if (e.target.closest('[data-pay-close]') && !$('.spinner', m)) { closePay(); if ($('.okmark', m)) go(url('')) ; return }
    if (e.target.closest('[data-payko]')) { track('PaymentDeclined', {}); $('#payIn').innerHTML = '<div style="text-align:center"><div style="font-size:50px">😕</div><h3>El banco rechazó el pago</h3><p>No te preocupes, tu carrito sigue guardado. Puedes intentar con otro medio o terminar la compra con un asesor.</p><div style="display:grid;gap:8px"><button class="btn" data-retry>Intentar de nuevo</button><button class="btn ghost" data-change>Cambiar medio de pago</button><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink(cartText() + '\nRef. ' + g + ' · ' + (d.mun || '') + '\nMi pago fue rechazado, ¿me ayudan?') + '">Terminar por WhatsApp</a></div></div>' }
    if (e.target.closest('[data-retry]')) pay();
    if (e.target.closest('[data-change]')) { closePay(); $('.radio-cards')?.scrollIntoView({ block: 'center' }) }
    if (e.target.closest('[data-payok]')) {
      const box = $('#payIn');
      for (let i = 0; i < legs.length; i++) { box.innerHTML = '<div style="text-align:center"><div class="spinner"></div><b>Procesando cobro ' + (i + 1) + ' de ' + legs.length + '</b><p class="small muted">' + brandName(legs[i].b) + ' · ' + money(legs[i].v) + '</p></div>'; await new Promise(r => setTimeout(r, reduce ? 200 : 1300)) }
      const items = cart.slice(); payDone(g, legs, d, items, T.total + sh); cart = []; saveCart();
      box.innerHTML = '<div style="text-align:center"><div class="okmark">✓</div><h3>¡Listo, ' + esc(d.nombre || '') + ', gracias por tu compra!</h3><p>Recibimos tu pago. Te escribimos por WhatsApp al ' + esc(celN(d.cel)) + ' para agendar la entrega en ' + esc(d.mun) + '.</p></div>' + legs.map(l => '<div class="order-card"><b>' + brandName(l.b) + '</b> · Orden ' + l.ref + '<br><span class="small muted">' + items.filter(x => byId(x.id).brand === l.b).map(x => x.qty + ' × ' + byId(x.id).name).join(', ') + '</span><div class="price" style="font-size:17px;margin-top:4px">' + money(l.v) + '</div><span class="small">Factura electrónica de ' + brandName(l.b) + ' a ' + esc(d.email || '') + '</span></div>').join('') +
        (PREVIEW ? '<a class="btn block" href="' + url('crm/') + '" data-link data-pay-close>Ver cómo sigue en el CRM (demo) →</a>' : '<a class="btn wa block" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, acabo de comprar en la tienda en línea. Ref. ' + g) + '">Escribir a El Rey por WhatsApp</a>') + '<button class="btn ghost block" style="margin-top:8px" data-pay-close>Seguir comprando</button>';
      confetti();
    }
  };
}
// Resultado del pago real: consulta el estado del pedido al servidor (aprobado, pendiente o rechazado).
V.resultado = () => '<section class="section"><div class="wrap" style="max-width:640px;text-align:center" id="resRoot"><div class="spinner"></div><h1 style="font-size:34px">Confirmando tu pago…</h1><p>No cierres esta página. Tarda unos segundos.</p></div></section>';
function bindResultado() {
  const qs = new URLSearchParams(location.search), g = qs.get('g'), t = qs.get('t') || sessionStorage.getItem('rey.rt.' + g) || '', root = $('#resRoot'); let n = 0;
  if (qs.get('t')) history.replaceState(history.state, '', location.pathname + '?g=' + encodeURIComponent(g));   // el token no queda en la URL que leen GA4 y Meta
  if (!g || !R.site.api) { root.innerHTML = '<h1 style="font-size:34px">No encontramos tu pedido</h1><p>Si ya pagaste, escríbenos y lo revisamos.</p><a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, quiero revisar mi pedido' + (g ? ' ref. ' + g : '')) + '">Escribir por WhatsApp</a>'; return }
  const tick = () => api('/orders/' + encodeURIComponent(g) + '?t=' + encodeURIComponent(t)).then(j => {
    const st = j.estado || j.estado_pago;
    if (st === 'aprobado') { const items = cart.slice(); payDone(g, j.pedidos || [], CO.d, items, (j.purchase && j.purchase.value) || j.total || cartTotals().total); cart = []; saveCart(); root.innerHTML = '<div class="okmark">✓</div><h1 style="font-size:34px">¡Gracias por tu compra!</h1><p>Te escribimos por WhatsApp para agendar la entrega.</p>' + (j.pedidos || []).map(o => '<div class="order-card"><b>' + esc(o.marca === 'muebles' ? 'Muebles El Rey' : 'Colchones El Rey') + '</b> · Orden ' + esc(o.referencia) + '<div class="price" style="font-size:17px">' + money(o.total) + '</div></div>').join('') + '<a class="btn" href="' + url('') + '" data-link>Seguir comprando</a>'; return }
    if (st === 'parcial') { const sp = j.siguiente_pago || {}; root.innerHTML = '<h1 style="font-size:34px">Falta un pago</h1><p>Recibimos el pago de ' + esc(sp.marca === 'muebles' ? 'Colchones El Rey' : 'Muebles El Rey') + '. Falta el de ' + esc(sp.marca === 'muebles' ? 'Muebles El Rey' : 'Colchones El Rey') + (sp.total ? ' por ' + money(sp.total) : '') + '.</p>' + (sp.url && /^https:\/\//.test(sp.url) ? '<a class="btn" href="' + esc(sp.url) + '">Hacer el segundo pago</a> ' : '') + '<a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink('Hola El Rey, me falta el segundo pago. Ref. ' + g) + '">Ayuda por WhatsApp</a>'; return }
    if (st === 'rechazado') { root.innerHTML = '<div style="font-size:50px">😕</div><h1 style="font-size:34px">El pago no se aprobó</h1><p>Tu carrito sigue guardado. Puedes intentar con otro medio o terminar con un asesor.</p><a class="btn" href="' + url('checkout/') + '" data-link>Intentar de nuevo</a> <a class="btn wa" target="_blank" rel="noopener" data-wa href="' + waLink(cartText() + '\nRef. ' + g + '\nMi pago no se aprobó, ¿me ayudan?') + '">Terminar por WhatsApp</a>'; return }
    if (++n < 20) setTimeout(tick, 3000); else root.innerHTML = '<h1 style="font-size:34px">Tu banco está confirmando el pago</h1><p>Te avisamos por WhatsApp apenas se apruebe. Referencia: <b>' + esc(g) + '</b>.</p>';
  }).catch(() => { if (++n < 20) setTimeout(tick, 3000) });
  tick();
}
function confetti() {
  if (reduce) return; const c = document.createElement('canvas'); c.className = 'confetti'; document.body.append(c); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d');
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, c: ['#C61E24', '#C99A2E', '#111', '#E9C977'][Math.random() * 4 | 0], s: Math.random() * 6 + 4, r: Math.random() * 6 }));
  let f = 0; (function tick() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore() }); if (++f < 140) requestAnimationFrame(tick); else c.remove() })();
}

/* Propuesta técnica: pagos dos marcas */
V.propuesta = () => '<section class="shop-head"><div class="wrap"><div class="crumbs"><a href="' + url('') + '" data-link>Inicio</a> / Propuesta técnica</div><span class="kicker">Para los socios de El Rey</span><h1 style="font-size:clamp(32px,4.6vw,56px)">Dos marcas, un dominio, dos cuentas bancarias.</h1><p style="max-width:760px">Colchones El Rey y Muebles El Rey venden en la misma tienda, pero cada una recibe su dinero en su propia cuenta y emite su propia factura. Así funciona.</p></div></section>' +
  '<section class="section"><div class="wrap"><h2 style="font-size:30px">El recorrido del dinero</h2><div class="flow"><span>🛒 Carrito mixto</span><i>→</i><span>Se separa por marca (cada producto tiene su “vendedor”)</span><i>→</i><span>1 pago del cliente</span><i>→</i><span>Pasarela con <b>pagos divididos</b> (split)</span><i>→</i><span>🏦 Cuenta Colchones El Rey</span><span>🏦 Cuenta Muebles El Rey</span><i>→</i><span>2 facturas electrónicas</span></div>' +
  '<div class="arch" style="margin-top:20px"><div class="panel"><span class="kicker">Opción A · Recomendada</span><h3>WooCommerce (WordPress) + marketplace + pasarela con split</h3><p class="small">Un plugin multivendedor (p. ej. Dokan o WCFM) crea dos “tiendas” internas: Colchones y Muebles. La pasarela divide el pago en la transacción y liquida a cada cuenta.</p><p class="small"><b>Pro:</b> un solo checkout, conciliación automática, un dominio.<br><b>Validar:</b> que la pasarela elegida (p. ej. ePayco, Mercado Pago u otra con split/marketplace en Colombia) apruebe a ambos NIT como comercios vinculados y sus comisiones.</p></div>' +
  '<div class="panel"><span class="kicker">Opción B · Más simple</span><h3>Un dominio, dos checkouts encadenados</h3><p class="small">El carrito se separa en dos órdenes y el cliente paga dos veces seguidas, cada una con las llaves de la pasarela de cada empresa (Wompi, PayU, ePayco, etc.).</p><p class="small"><b>Pro:</b> no requiere split; cada marca usa su propia cuenta de pasarela.<br><b>Contra:</b> dos pagos = más fricción; si el 2.º falla, queda una compra a medias que el CRM debe recuperar.</p></div>' +
  '<div class="panel"><span class="kicker">Opción C · Shopify</span><h3>Dos tiendas Shopify bajo el mismo dominio</h3><p class="small">Shopify liquida una sola cuenta por tienda. Se crea colchones.elrey… y muebles.elrey… (subdominios) con carrito compartido por enlace, o una sola tienda y traslado contable mensual.</p><p class="small"><b>Pro:</b> plataforma muy estable.<br><b>Contra:</b> sin carrito unificado real; el traslado entre empresas tiene implicaciones tributarias.</p></div></div>' +
  '<h2 style="font-size:30px;margin-top:50px">Comparativo rápido</h2><div style="overflow-x:auto;border-radius:16px"><table class="cmp" style="min-width:560px"><tr><th>Criterio</th><th>A · Woo + split</th><th>B · Dos checkouts</th><th>C · Shopify ×2</th></tr><tr><td>Pagos del cliente</td><td>1</td><td>2</td><td>1 o 2</td></tr><tr><td>Cuentas separadas</td><td>Sí, automático</td><td>Sí</td><td>Sí (2 tiendas)</td></tr><tr><td>Facturas por marca</td><td>Sí</td><td>Sí</td><td>Sí</td></tr><tr><td>Costo mensual</td><td>Hosting + plugin</td><td>Hosting</td><td>2 planes Shopify</td></tr><tr><td>Complejidad</td><td>Media</td><td>Baja</td><td>Media</td></tr></table></div>' +
  '<h2 style="font-size:30px;margin-top:50px">Lo que se conecta</h2><div class="arch"><div class="panel"><b>📈 Medición</b><p class="small">Meta Pixel + API de Conversiones, Google Analytics 4 y Google Ads: ViewContent, AddToCart, InitiateCheckout, Purchase y Lead con valor y producto, para que la pauta optimice por ventas.</p></div><div class="panel"><b>💬 WhatsApp Business API</b><p class="small">Línea principal conectada a CRM: respuesta en segundos, asignación a asesor, plantillas aprobadas por Meta y seguimiento con consentimiento. <a class="link" href="' + url('crm/') + '" data-link>Ver el recorrido</a></p></div><div class="panel"><b>🧾 Operación</b><p class="small">Inventario por SKU y variante, factura electrónica DIAN por marca, guía de despacho y estados del pedido por WhatsApp.</p></div></div>' +
  '<p class="small muted" style="margin-top:30px">Nota: la viabilidad final depende de la aprobación de la pasarela, de los contratos de cada empresa y de su asesoría contable. Este preview no mueve dinero.</p></div></section>';

V.crm = () => '<div id="crmRoot" class="wrap crm"><div class="spinner"></div></div>';
/*#fin*/
V.sinVenta = () => '<section class="section"><div class="wrap" style="text-align:center;max-width:680px"><h1 style="font-size:clamp(32px,5vw,48px)">Por ahora te atendemos por WhatsApp.</h1><p>La compra en línea todavía no está activa. Mira el catálogo y pide lo que te guste con el mensaje ya escrito.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn" href="' + url('tienda/') + '" data-link>Ver el catálogo</a>' + waBtn(waLink('Hola El Rey, vi la página web y quiero hacer un pedido'), 'Hablar por WhatsApp') + '</div></div></section>';
V.notFound = () => '<section class="section"><div class="wrap" style="text-align:center"><h1 style="font-size:44px">No encontramos esta página</h1><a class="btn" href="' + url('') + '" data-link>Volver al inicio</a></div></section>';

/* ───── Router ───── */
function route() {
  let r = decodeURIComponent(location.pathname);
  r = r.startsWith(BASE) ? r.slice(BASE.length) : r.replace(/^\//, '');
  return r.replace(/index\.html$/, '').replace(/\/$/, '');
}
let firstRender = true;   // en la primera carga se conserva el título del HTML generado (mejor para SEO)
function render() {
  const r = route(), app = $('#app'); let html, after;
  closeAll(); clearTimeout(nudgeT); document.body.classList.remove('has-sticky'); document.body.style.overflow = ''; $('.chat-nudge')?.classList.remove('on');
  if (r === '') { html = V.home(); after = () => { renderQuiz(0); nyCount() } }
  else if (SHOP[r]) { html = V.shop(r); after = () => { bindShop(); if (r === 'promos') countdown() } }
  else if (r.startsWith('producto/')) { html = V.product(r.split('/')[1]); after = () => byId(r.split('/')[1]) && bindProduct() }
  else if (R.landings[r]) html = V.landing(r);
  else if (r === 'hogares') html = V.hogares();
  else if (r === 'proyectos') { html = V.proyectos(); after = bindProyectos }
  else if (r.startsWith('checkout') && VITRINA) html = V.sinVenta();
  else if (r === 'checkout' && CATALOGO) { html = V.pedido(); after = () => { bindPedido(); if (cart.length) { const T = cartTotals(); track('InitiateCheckout', { value: T.total, content_ids: cart.map(l => l.id), num_items: T.items, items: gaCart(cart) }) } } }
  else if (r === 'checkout/resultado' && !CATALOGO) { html = V.resultado(); after = bindResultado }
  else if (r === 'checkout' && !CATALOGO) { CO.step = cart.length ? firstOpenStep() : 1; html = V.checkout(); after = () => cart.length && bindCO() }
  else if (r.startsWith('legal/')) { html = '<div id="legalRoot" style="min-height:60vh"></div>'; after = () => loadScript('legal.js').then(() => { const k = r.split('/')[1]; $('#legalRoot').outerHTML = window.ReyLegal.has(k) ? window.ReyLegal.render(k, { R, esc, url }) : V.notFound() }) }
  else if (r === 'propuesta' && PREVIEW) html = V.propuesta();
  else if (r === 'crm' && PREVIEW) { html = V.crm(); after = () => loadScript('crm.js').then(() => window.ReyCRM.mount($('#crmRoot'), { R, img, money, esc, url, store, track })) }
  else html = V.notFound();
  if (SSR) return SSR({ html, fx, route: r, R, esc, url });
  app.innerHTML = html; after && after();
  const pr = r.startsWith('producto/') && byId(r.split('/')[1]), meta = pr ? R.seoProduct(pr) : R.seo[r];
  document.body.classList.toggle('in-co', r.startsWith('checkout'));
  if (!firstRender) document.title = meta ? meta.t : ({ crm: 'Preview CRM · El Rey', propuesta: 'Propuesta técnica · El Rey' })[r] || 'El Rey';
  const wasFirst = firstRender; firstRender = false;
  $$('.nav a').forEach(a => a.classList.toggle('on', a.pathname !== BASE && location.pathname.startsWith(a.pathname)));
  if (!(wasFirst && app.dataset.ssr)) splitText();   // el título ya está pintado desde el HTML: no se vuelve a animar
  observe(); lazyVideos();
  if (!wasFirst) window.dataLayer.push({ event: 'virtual_page_view', page_path: location.pathname, page_title: document.title });
  if (location.hash) { const tg = document.getElementById(location.hash.slice(1)); if (tg) setTimeout(() => tg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 80) }
  if (r.startsWith('producto/')) nudge('¿Dudas con la medida o el color? Te ayudo a elegir.', 9000);
  else if (r === 'checkout') nudge('Si tienes una duda con tu pedido, aquí estoy.', 20000);
  else if (R.landings[r]) nudge('¿Te ayudo a elegir medida o color? También te atendemos por WhatsApp.', 20000);
}
function go(href) { history.pushState({}, '', href); window.scrollTo({ top: 0, behavior: 'instant' }); render() }
const scripts = {};
// Con la misma versión que app.js: el hosting guarda los .js un año y sin versión el chat quedaría viejo tras cada cambio.
function loadScript(n) { return scripts[n] || (scripts[n] = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = asset(n) + ((($('script[src*="app.js?"]') || {}).src || '').match(/\?.*$/) || [''])[0]; s.onload = ok; s.onerror = ko; document.body.append(s) })) }

/* ───── Interacción global ───── */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && a.classList.contains('logo') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); closeAll(); window.ReyBot?.close(); if (route() === '' && !location.hash) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); else go(url('')); return }
  if (a && !e.ctrlKey && !e.metaKey && a.origin === location.origin) { e.preventDefault(); if (a.hasAttribute('data-close')) closeAll(); go(a.pathname + a.hash) ; return }
  const t = e.target.closest('button,a,[data-cmb]'); if (!t) return;
  if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart() }
  if (t.id === 'cartBtn') openCart();
  if (t.matches('[data-close]') && !a) closeAll();
  if (t.dataset.add) { addToCart(t.dataset.add) }
  if (t.dataset.rm !== undefined) { cart.splice(+t.dataset.rm, 1); saveCart(); openCart(); coRefresh() }
  if (t.dataset.q !== undefined) { const l = cart[+t.dataset.q]; l.qty = Math.max(1, Math.min(9, l.qty + +t.dataset.d)); saveCart(); openCart(); coRefresh() }
  if (t.id === 'burger') { const on = $('#nav').classList.toggle('on'); $('#scrim').classList.toggle('on', on); $('#hdr').classList.toggle('menu-on', on); t.setAttribute('aria-expanded', on) }
  if (t.dataset.qz !== undefined) { qa[t.dataset.k] = t.dataset.v; renderQuiz(+t.dataset.qz + 1) }
  if (t.hasAttribute('data-qz-reset')) { qa = {}; renderQuiz(0) }
  if (t.dataset.rev) { const tr = $('#revs'); tr.scrollBy({ left: +t.dataset.rev * 360, behavior: 'smooth' }) }
  if (t.dataset.hcat) { CAT0 = t.dataset.hcat; $$('[data-hcat]').forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); $('#catGrid').innerHTML = catGrid(CAT0); $('#catMore').innerHTML = catMas(CAT0); observe(); track('ViewItemList', { name: CATS[CAT0] }); if (innerWidth <= 900) $('#catGrid').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }
  if (t.dataset.ln) { const [id, i] = t.dataset.ln.split('|'), box = t.closest('.ln'); $$('[data-ln]', box).forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); $('.ln-pie', box).innerHTML = lineaPie(byId(id), +i) }
  if (t.dataset.size !== undefined) { PD.size = +t.dataset.size; pdUpdate() }
  if (t.dataset.color !== undefined) { PD.color = +t.dataset.color; PD.colorOk = true; pdUpdate(); applyColor(); track('CustomizeProduct', { name: PD.p.name + ' · ' + PD.p.colors[PD.color].name }); if (innerWidth <= 900 && PD.p.recolor) { const g = $('#gmain'); if (g && g.getBoundingClientRect().bottom < 120) g.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }) } }
  if (t.dataset.thumb !== undefined) showImg(+t.dataset.thumb);
  if (t.dataset.qty) { PD.qty = Math.max(1, Math.min(9, PD.qty + +t.dataset.qty)); pdUpdate() }
  if (t.hasAttribute('data-addpd')) addToCart(PD.p.id, PD.size, pdColor(), PD.qty);
  if (t.hasAttribute('data-buy')) { if (addToCart(PD.p.id, PD.size, pdColor(), PD.qty, 0, true)) go(url('checkout/')) }
  if (t.hasAttribute('data-addcombo')) { if (addToCart(PD.p.id, PD.size, pdColor(), PD.qty, 0, true)) { PD.combo.forEach(id => addToCart(id, null, null, 1, COMBO_OK(byId(id)) ? COMBO_OFF : 0, true, PD.p.id)); openCart() } }
  if (t.dataset.spot) spotCard(t);
  if (t.dataset.proj) { const r = $('#projForm input[name="tipo"][value="' + t.dataset.proj + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })) } $('#proj-form')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }
  if (t.hasAttribute('data-wa')) { contacto(t); try { sessionStorage.setItem('rey.wa', 1) } catch (er) {} }
  if (t.dataset.chat !== undefined || t.id === 'chatBtn' || t.id === 'nudge') openChat(t.dataset.chat);
  if (t.dataset.setmun && !CATALOGO) { CO.d.mun = t.dataset.setmun; if (t.dataset.setdep) CO.d.dep = t.dataset.setdep; renderCO() }
  if (t.id === 'pixelToggle') $('#pixelLog').classList.toggle('on');
});
$('#nudge').addEventListener('click', () => openChat());
$('#scrim').addEventListener('click', () => { const m = $('#pay'); if (m.classList.contains('on')) { if (!$('.spinner', m) && !$('.okmark', m)) closePay(); return } closeAll() });
addEventListener('keydown', e => { if (e.key === 'Escape') { const m = $('#pay'); if (m.classList.contains('on') && !$('.spinner', m)) { closePay(); return } closeAll(); window.ReyBot?.close() } });
addEventListener('popstate', e => { if (route() === 'checkout' && $('#coForm') && e.state && e.state.co) { CO.step = Math.min(e.state.co, firstOpenStep()); renderCO(); return } render() });

function spotCard(btn) {
  $$('.spot-card').forEach(x => x.remove()); const p = byId(btn.dataset.spot), host = btn.parentElement;
  const c = document.createElement('a'); c.className = 'spot-card'; c.href = url('producto/' + p.id + '/'); c.setAttribute('data-link', '');
  c.style.left = btn.style.left; c.style.top = btn.style.top;
  c.innerHTML = '<img src="' + img(p.imgs[0], 400) + '" alt=""><span><b>' + esc(p.name) + '</b><span class="price" style="font-size:15px">' + (isRef(p, p.defSize || 0) ? SINP : money(p.price)) + '</span><br><span class="small" style="color:var(--red);font-weight:700">Ver producto →</span></span>';
  host.append(c); track('ViewContent', { name: 'Hotspot ' + p.name });
}
function openChat(q) { loadScript('bot.js').then(() => window.ReyBot.open(q, { R, byId, img, money, esc, url, addToCart, openCart, waLink, track, go, store, cart: () => cart, cartText, preview: PREVIEW, cat: CATALOGO, api: CATALOGO ? null : api, route, quoteText: VITRINA ? (p, si, color) => pedirTxt(p, si ?? p.defSize ?? 0, color) : quoteText, isRef, vit: VITRINA })) }
let nudgeT; function nudge(t, ms) { clearTimeout(nudgeT); nudgeT = setTimeout(() => { if (window.ReyBot?.isOpen()) return; const n = $('#nudge'); n.innerHTML = esc(t); n.classList.add('on'); setTimeout(() => n.classList.remove('on'), 9000) }, ms) }

/* Animaciones de scroll, parallax, contadores, videos */
let io;
function observe() {
  if (!('IntersectionObserver' in window) || reduce) { $$('.rv').forEach(x => x.classList.add('in')); $$('[data-count]').forEach(x => x.textContent = x.dataset.count); return }
  io = io || new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; t.classList.add('in'); if (t.dataset.count) countUp(t); io.unobserve(t) }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv:not(.in),[data-count]').forEach(x => io.observe(x));
}
function countUp(el) { const end = +el.dataset.count, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f) })(t0) }
function splitText() { if (reduce) return; $$('.split-text').forEach(h => { if (h.dataset.done) return; h.dataset.done = 1; let i = 0; const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) return frag.append(w); const s = document.createElement('span'); s.className = 'w'; s.style.animationDelay = (i++ * 55) + 'ms'; s.textContent = w; frag.append(s) }); c.replaceWith(frag) } else walk(c) }); walk(h) }) }
function lazyVideos() {
  const vids = $$('video[data-src]'); if (!vids.length) return;
  const start = () => { const vo = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}) } else v.pause() }), { threshold: .25 }); vids.forEach(v => vo.observe(v)) };
  const slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (slow) return; if (document.readyState === 'complete') setTimeout(start, 1200); else addEventListener('load', () => setTimeout(start, 1800), { once: true });
}
let ticking = false;
addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight; $('#progress').style.width = (h > 0 ? y / h * 100 : 0) + '%'; $('#hdr').classList.toggle('scrolled', y > 10);
  if (!reduce) { $$('[data-par]').forEach(el => el.style.transform = 'translate3d(0,' + (y * +el.dataset.par) + 'px,0)'); $$('[data-band]').forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) $('img.bg', b).style.transform = 'translate3d(0,' + ((r.top - innerHeight / 2) * -0.12) + 'px,0)' }) }
  ticking = false }) }, { passive: true });
let cdT;
function countdown() {
  const end = new Date(R.campaign.end).getTime(); clearInterval(cdT);
  const f = () => { const el = $('#countdown'); if (!el) return clearInterval(cdT); let s = Math.max(0, (end - Date.now()) / 1000 | 0); if (!s) { clearInterval(cdT); el.outerHTML = '<p style="color:#d8d0c3">' + esc(R.campaign.after) + '</p>'; return } const v = [s / 86400 | 0, (s % 86400) / 3600 | 0, (s % 3600) / 60 | 0, s % 60]; $$('b', el).forEach((b, i) => b.textContent = String(v[i]).padStart(2, '0')) };
  f(); cdT = setInterval(f, 1000);
}

/* Consentimiento de cookies de medición (Modo de consentimiento de Google). Solo aparece cuando hay GTM en producción; en el preview se ve con ?consent=demo */
function consent(open) {
  const demo = PREVIEW && /[?&]consent=demo/.test(location.search); if (!demo && (PREVIEW || !R.site.measurement.gtm)) return;
  const leg = $('footer .legal span:nth-child(2)'); if (leg && !$('[data-consent-open]')) { leg.insertAdjacentHTML('beforeend', ' · <button type="button" class="lnk" data-consent-open>Preferencias de cookies</button>'); $('[data-consent-open]').onclick = () => consent(true) }
  if (!open && store.get('rey.consent')) return; if ($('.consent')) return;
  const d = document.createElement('div'); d.className = 'consent'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Cookies de medición');
  d.innerHTML = '<p><b>Cookies de medición</b>Usamos cookies para saber qué productos interesan y mejorar nuestra publicidad. Tú decides. <a href="' + url('legal/privacidad/') + '" data-link>Cómo tratamos tus datos</a></p><div><button class="btn sm ghost" data-cs="min">Solo necesarias</button><button class="btn sm dark" data-cs="all">Aceptar</button></div>';
  d.addEventListener('click', e => { const b = e.target.closest('[data-cs]'); if (!b) return; const v = b.dataset.cs, g = v === 'all' ? 'granted' : 'denied'; const antes = store.get('rey.consent'); store.set('rey.consent', v); if (window.gtag) window.gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g }); window.dataLayer.push({ event: 'consent_update', consent: v }); if (v === 'all' && antes !== 'all' && route().startsWith('producto/') && PD.p) verFicha(); d.remove() });   // antes de aceptar no salió nada: la ficha que está mirando se cuenta ahora
  document.body.append(d);
}

/* Recaptación: si el cliente se va con el carrito lleno, ofrecer guardarlo por WhatsApp (una vez por sesión, con consentimiento) */
/*#pago*/
function exitOffer() {
  if (CATALOGO || sessionStorage.getItem('rey.exit') || sessionStorage.getItem('rey.wa') || !cart.length || route() === 'checkout' || $('.chat.on') || $('#pay').classList.contains('on')) return;
  sessionStorage.setItem('rey.exit', 1); track('ExitIntent', {});
  const m = $('#pay'), T = cartTotals();
  m.innerHTML = '<div class="pay-box"><div class="pay-top"><div><b>¿Te vas tan pronto?</b><br><small>Te guardamos tu selección</small></div><button class="x" data-exit-close aria-label="Cerrar" style="background:rgba(255,255,255,.15);border:0;color:#fff">×</button></div><div class="pay-in"><p>Tienes ' + T.items + ' producto(s) por ' + money(T.total) + '. Déjanos tu WhatsApp y te enviamos el resumen para que lo revises con calma.</p><form id="exitF" class="fields"><div class="field full"><label for="exN">Tu nombre</label><input id="exN" required maxlength="60" autocomplete="given-name"></div><div class="field full"><label for="exC">Celular (WhatsApp)</label><input id="exC" required inputmode="tel" maxlength="16" placeholder="3001234567"></div><label class="check full"><input type="checkbox" id="exOk" required><span>Autorizo a El Rey a escribirme por WhatsApp sobre esta compra. Puedo darme de baja cuando quiera.</span></label><button class="btn block full">Guardar mi carrito</button><button type="button" class="btn ghost block full" data-exit-close>No, gracias</button></form></div></div>';
  m.classList.add('on'); $('#scrim').classList.add('on');
  m.onclick = e => { if (e.target.closest('[data-exit-close]')) { m.classList.remove('on'); $('#scrim').classList.remove('on') } };
  $('#exitF').onsubmit = e => { e.preventDefault(); const c = celN($('#exC').value); if (!/^3\d{9}$/.test(c)) { $('#exC').closest('.field').classList.add('bad'); return } store.set('rey.co', { ...store.get('rey.co', {}), nombre: $('#exN').value, cel: c, optcart: true }); track('Lead', { name: 'Carrito guardado por WhatsApp' }); $('.pay-in', m).innerHTML = '<div style="text-align:center"><div class="okmark">✓</div><h3>¡Listo, ' + esc($('#exN').value || '') + '!</h3>' + (PREVIEW ? '<p>En la versión real te llegaría ahora el resumen por WhatsApp desde la línea principal. Mira cómo sigue el recorrido:</p><a class="btn block" href="' + url('crm/') + '" data-link data-exit-close>Ver mi recorrido en el CRM (demo) →</a>' : '<p>Te escribimos por WhatsApp con tu selección para que la revises con calma.</p>') + '</div>'; Object.assign(CO.d, { nombre: $('#exN').value, cel: c }) };
}
/*#fin*/
if (!CATALOGO) document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY < 8 && innerWidth > 900) exitOffer() });
let hidT; if (!CATALOGO) document.addEventListener('visibilitychange', () => { if (document.hidden) hidT = Date.now(); else if (hidT && Date.now() - hidT > 15000 && innerWidth <= 900) exitOffer() });

saveCart(); $('#cartCount')?.classList.remove('pop');
$$('.nav .bf').forEach(x => x.textContent = R.campaign.nav); $$('footer a[data-camp]').forEach(x => x.textContent = R.campaign.kicker);
render();
if (!SSR) consent();
setTimeout(() => loadScript('bot.js'), 12000);
if (!CATALOGO) turnstileInit();   // el chat se carga al abrirlo o a los 12 s, no compite con la primera carga
if (!CATALOGO && R.site.api && !sessionStorage.getItem('rey.sid')) api('/session', { ...store.get('rey.utm', {}), fbp: ck('_fbp'), fbc: ck('_fbc'), landing: location.pathname, ref: document.referrer }).then(j => { sessionStorage.setItem('rey.sid', j.sid || ''); if (j.codigo_web) sessionStorage.setItem('rey.cw', j.codigo_web) }).catch(() => {});
})();
