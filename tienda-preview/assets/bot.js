/* El Rey · asistente virtual de ventas
   Motor de intenciones con base de conocimiento (data.js). Reglas de oro:
   1) Cada producto se describe solo con SUS datos (no se mezclan fichas).
   2) Lo que no está verificado se dice tal cual y se pasa al asesor. Un precio de referencia nunca se muestra como precio.
   3) Empatía primero, luego dato, luego un escenario y una propuesta concreta.
   Si H.R.site.api existe, primero se consulta el orquestador (/chat); si falla, responden estas reglas. */
(() => {
'use strict';
let H, el, open = false;
const ctx = { last: null, page: null, options: [], need: null, size: null, shownSize: null, budget: null, city: null, cityOut: null, dept: null, name: null, who: null, dims: null, objections: 0, turns: 0, askName: false, await: null, phone: null, scen: null, mood: null, obj: [], seen: [], liked: [], log: [], intent: null, qty: null, date: null, optout: false, yes: null, asked: {}, lastSig: null, lastTexts: [], projTurns: 0, leadSent: false, id: 'L' + Date.now().toString(36).slice(-6).toUpperCase() };
const norm = s => ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(?<!\d)[.,]|[.,](?!\d)/g, ' ').replace(/[¿?¡!;:()"“”…]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const has = (q, re) => re.test(q);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vary = arr => arr[ctx.turns % arr.length];
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m, k) => ENT[k]).replace(/\s+/g, ' ').trim();
const tag = k => { ctx.lastIntent = k };
const SS = 'rey.chat';
// Datos de salud: no se guardan en la ficha ni en el registro de la conversación (SEC-04).
const HEALTH = /dolor|duele|adolorid|espaldas?\b|columna|lumbar|hernia|cuello|insomnio|alergi|acaro|asma|embaraz|medic|enfermedad|cirugia|artritis|escoliosis|fibromialgia|ciatic/;

/* ───── Interfaz ───── */
function mount() {
  if (el) return;
  el = document.createElement('div'); el.className = 'chat'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Asistente El Rey');
  el.innerHTML = '<div class="chat-top"><span class="av">👑</span><div><b>El Rey</b><small>Asesor virtual · te paso con una persona cuando quieras</small></div><button class="x" aria-label="Cerrar asistente">×</button></div><div class="msgs" id="msgs" aria-live="polite"></div><div class="chips" id="chips"></div><form id="chatF"><label class="sr" for="chatIn">Escribe tu pregunta</label><input id="chatIn" autocomplete="off" maxlength="600" placeholder="Escribe tu duda…"><button aria-label="Enviar">➤</button></form>';
  document.body.append(el);
  el.querySelector('.x').onclick = close;
  el.querySelector('#chatF').onsubmit = e => { e.preventDefault(); const i = el.querySelector('#chatIn'), v = i.value.trim(); if (!v) return; i.value = ''; user(v) };
  el.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) return user(c.dataset.c);
    const a = e.target.closest('[data-badd]');
    if (a) {
      const [id, s] = a.dataset.badd.split('|'); const p = H.byId(id);
      if (H.addToCart(id, s === '' ? null : +s) === false) return;   // medida con precio por confirmar: app.js ya muestra cómo cotizar
      ctx.last = p; like(p.id); ctx.yes = 'Pagar ahora';
      if (H.cat) return bot([['t', 'Listo. <b>' + H.esc(p.name) + '</b> ya está en tu pedido. ¿Lo enviamos por WhatsApp o quieres ver algo más?']], ['Hacer mi pedido', 'Ver carrito', 'Envío']);
      return bot([['t', 'Listo. <b>' + H.esc(p.name) + '</b> ya está en tu carrito. ' + (p.combo && p.combo.length ? '¿Le sumamos algo para armar combo, o lo pagamos de una?' : '¿Lo pagamos de una?')]], ['Pagar ahora', 'Armar combo', 'Ver carrito']).then(saveLead);
    }
    const w = e.target.closest('[data-pid]'); if (w) { like(w.dataset.pid); saveLead() }
    const g = e.target.closest('[data-bgo]'); if (g) { e.preventDefault(); H.go(g.getAttribute('href')); if (innerWidth < 600) close() }
  });
  restore();
}
function add(html, me) {
  const tx = plain(html);
  if (tx && !/^…?$/.test(tx)) { ctx.log.push([me ? 'c' : 'r', me && HEALTH.test(norm(tx)) ? '[Mensaje con información de salud: no se guarda]' : tx.slice(0, 260)]); if (ctx.log.length > 60) ctx.log.splice(4, 1) }
  const m = document.createElement('div'); m.className = 'msg' + (me ? ' me' : ''); m.innerHTML = html; el.querySelector('#msgs').append(m); scroll(); return m;
}
function scroll() { const b = el.querySelector('#msgs'); b.scrollTop = b.scrollHeight }
function chips(list) { el.querySelector('#chips').innerHTML = (list || []).map(c => '<button data-c="' + H.esc(c) + '">' + H.esc(c) + '</button>').join('') }
const isRefSize = (p, i) => !!(p && p.sizes[i] && p.sizes[i].ref);
const quote = (p, s) => H.quoteText ? H.quoteText(p, s, '') : 'Hola El Rey, quiero el precio de ' + p.name + ' · ' + p.sizes[s].l + '.';
function pcard(p, si) {
  const s = si ?? p.defSize ?? 0, z = p.sizes[s] || p.sizes[0], ref = !!z.ref;
  return '<div class="pcard"><img src="' + H.img(p.imgs[0], 400) + '" alt=""><div><b>' + H.esc(p.name) + '</b><span class="small muted">' + H.esc(z.l) + '</span>' +
    (ref ? '<div class="price">' + (H.vit ? 'Precio por WhatsApp' : 'Precio por confirmar') + '</div><span class="small muted">Te lo confirma un asesor' + (H.vit ? '' : ' por WhatsApp') + '</span>' : '<div class="price">' + H.money(z.p) + '</div>') +
    '<div class="acts">' + (ref || H.vit ? '<a href="' + H.waLink(quote(p, s)) + '" target="_blank" rel="noopener" data-wa data-pid="' + p.id + '">' + (H.vit ? 'Pedir por WhatsApp' : 'Cotizar') + '</a>' : '<button data-badd="' + p.id + '|' + s + '">Agregar</button>') + '<a href="' + H.url('producto/' + p.id + '/') + '" data-bgo>Ver ficha</a></div></div></div>';
}
// Preguntas de calificación: se marcan al decirlas para no repetirlas (BOT-13).
const QMARK = { need: '¿por dónde empezamos', who: 'duermes solo', sala: '¿cuántas personas usan la sala', budget: '¿qué presupuesto', city: '¿en qué municipio' };
// Modo catálogo (H.cat): la página no cobra ni guarda celulares. Los botones llevan a armar el pedido o a escribirle a un asesor.
const CHIP = { 'Pagar ahora': 'Hacer mi pedido', 'Pagar a cuotas': 'Medios de pago', 'Cuotas': 'Medios de pago', 'El pago': 'Medios de pago', '¿Es seguro pagar aquí?': '¿Cómo compro?', 'Enviarme la cotización': 'Pedir cotización', 'No tengo tarjeta': 'Medios de pago', 'Armar combo': '' };
// Venta apagada (H.vit): no hay carrito; "pedir" siempre abre WhatsApp con el mensaje preparado.
const CHIPV = { 'Pagar ahora': 'Pedir por WhatsApp', 'Hacer mi pedido': 'Pedir por WhatsApp', 'Ver carrito': '', 'Pedir cotización': 'Pedir por WhatsApp', 'Enviarme la cotización': 'Pedir por WhatsApp' };
const catChips = l => H.cat ? [...new Set((l || []).map(c => (H.vit ? CHIPV[c] : null) ?? CHIP[c] ?? c).filter(Boolean))] : l;
async function bot(parts, ch) {
  ch = catChips(ch); chips([]);
  const shown = []; let first = true;
  for (const [k, v, s] of parts) {
    if (k !== 'p' && !v) continue;
    if (k === 'p' && !v) continue;
    if (k === 't') {
      const len = plain(v).length, typing = add('<span class="typing"><i></i><i></i><i></i></span>'); await sleep(first ? Math.min(1300, 450 + len * 6) : Math.min(1100, 350 + len * 4)); typing.remove(); first = false;
      const lv = plain(v).toLowerCase(); Object.entries(QMARK).forEach(([key, m]) => { if (lv.includes(m)) ctx.asked[key] = 1 });
      add(v);
    } else if (k === 'p') {
      shown.push(v); const si = s ?? v.defSize ?? 0, z = v.sizes[si] || v.sizes[0];
      ctx.log.push(['r', '[Producto] ' + v.name + ' · ' + z.l + ' · ' + (z.ref ? 'precio por confirmar' : H.money(z.p))]); if (ctx.log.length > 60) ctx.log.splice(4, 1);
      const w = document.createElement('div'); w.innerHTML = pcard(v, s); el.querySelector('#msgs').append(w.firstChild);
    } else if (k === 'h') { const w = document.createElement('div'); w.innerHTML = v; el.querySelector('#msgs').append(w.firstChild); ctx.log.push(['r', plain(v).slice(0, 260)]) }
    scroll(); await sleep(240);
  }
  shown.forEach(x => { if (!ctx.seen.includes(x.id)) ctx.seen.push(x.id) });
  if (shown.length === 1) { ctx.last = shown[0]; ctx.options = [] } else if (shown.length > 1) { ctx.options = shown.map(p => p.id); ctx.last = null }
  const lastQ = parts.filter(x => x && x[0] === 't' && x[1] && /\?/.test(plain(x[1]))).map(x => plain(x[1]).toLowerCase()).pop() || '';
  ctx.slot = !lastQ ? null : /con quién tengo el gusto|cómo te llamas|a nombre de quién|cómo prefieres que te llame/.test(lastQ) ? 'name' : /duermes solo|para quién es|la compartes|quién (la )?usa/.test(lastQ) ? 'who' : /presupuesto|un tope/.test(lastQ) ? 'budget' : /municipio/.test(lastQ) ? 'city' : /qué te trae|por dónde empezamos|qué estás buscando/.test(lastQ) ? 'need' : 'open';
  chips(ch); scroll();
}
const pageProduct = () => { const r = '/' + (H.route ? H.route() : location.pathname) + '/'; return H.R.products.find(x => r.includes('/producto/' + x.id + '/')) || null };
const OPTOUT = /^ (baja|stop|darme de baja|dar de baja|me doy de baja|no me escriban( mas)?|no me vuelvan a escribir|no quiero (mas )?mensajes|no me manden (mas )?mensajes) $/;
function user(t) {
  const sc = /^sc:/.test(t) && SC[t.slice(3)];
  add(H.esc(sc ? sc.say : t), true); chips([]); ctx.turns++; ctx.page = pageProduct();
  const done = () => { H.track('ChatMessage', { name: sc ? 'Escenario ' + t.slice(3) : (ctx.lastIntent || 'texto'), len: String(t).length }); saveLead() };
  if (sc) { ctx.scen = t.slice(3); tag('escenario'); saveLead(); return bot(sc.run(''), sc.ch).then(done) }
  if (H.R.site.api && OPTOUT.test(norm(t))) { try { Promise.resolve(H.api('/chat', { sid: sessionStorage.getItem('rey.sid') || '', msg_id: ctx.id + '-' + ctx.turns, text: 'BAJA', ctx: { route: H.route ? H.route() : '', sku: null, cart: [] } })).catch(() => {}) } catch (e) {} }   // la baja se resuelve aquí y también queda en el servidor
  else if (H.R.site.api) return viaServer(t).then(ok => ok ? done() : Promise.resolve(reply(t)).then(done));
  Promise.resolve(reply(t)).then(done);
}
// Orquestador: { parts:[{t:'text',v}|{t:'product',sku,medida}|{t:'handoff',wa_url}], chips:[], etapa }
async function viaServer(t) {
  const typing = add('<span class="typing"><i></i><i></i><i></i></span>');
  try {
    const f = focus();
    const j = await H.api('/chat', { sid: sessionStorage.getItem('rey.sid') || '', msg_id: ctx.id + '-' + ctx.turns, text: String(t).slice(0, 600), ctx: { route: H.route ? H.route() : location.pathname, sku: f ? f.id : null, cart: H.cart().map(l => ({ id: l.id, size: l.size, qty: l.qty })) } });
    typing.remove();
    const parts = [];
    (j && Array.isArray(j.parts) ? j.parts : []).forEach(x => {
      if (!x) return;
      if (x.t === 'text' && x.v) parts.push(['t', H.esc(String(x.v)).replace(/\n/g, '<br>')]);
      else if (x.t === 'product') { const p = byId(x.sku); if (p) { const i = x.medida ? p.sizes.findIndex(s => s.l === x.medida || s.l.startsWith(x.medida)) : -1; parts.push(['p', p, i < 0 ? undefined : i]) } }
      else if (x.t === 'handoff' && /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(String(x.wa_url || ''))) { ctx.intent = ctx.intent || 'asesor'; parts.push(['h', '<a class="btn wa sm" target="_blank" rel="noopener" data-wa href="' + H.esc(x.wa_url) + '">Abrir WhatsApp con mi consulta</a>']) }
    });
    if (!parts.length) return false;
    if (j.etapa) ctx.stageSrv = String(j.etapa).slice(0, 40);
    tag('servidor');
    await bot(parts, (Array.isArray(j.chips) ? j.chips : []).map(String).slice(0, 5));
    return true;
  } catch (e) { typing.remove(); return false }
}

/* ───── Conocimiento ───── */
const P = () => H.R.products, byId = id => H.byId(id);
const isBed = p => p && (p.cat === 'colchones' || p.cat === 'camas');
const group = p => !p ? null : isBed(p) || p.cat === 'almohadas' ? 'sleep' : p.cat === 'comedores' || p.cat === 'sillas' ? 'comedor' : 'sala';
const spec = (p, re) => { const f = p.specs.find(([k]) => re.test(norm(k))); return f ? f[1] : null };
const sizeIdx = (p, sz) => { if (!sz) return p.defSize ?? 0; const i = p.sizes.findIndex(s => s.l.startsWith(sz)); return i < 0 ? (p.defSize ?? 0) : i };
const priceOf = (p, si) => { const s = p.sizes[si ?? p.defSize ?? 0]; return s.ref ? '<b>precio por confirmar</b> <span class="small muted">(te lo confirma el asesor)</span>' : '<b>' + H.money(s.p) + '</b>' };
const cm = l => { const m = String(l).match(/(\d{3}) × (\d{3})/); return m ? [+m[1], +m[2]] : null };
const free = c => H.R.ship.free.includes(c);
const munis = () => Object.values(H.R.ship.depts).flat();
const cuota = (v, n) => H.money(Math.round(v / n / 1000) * 1000);
const focus = () => ctx.last || ctx.page || (ctx.options[0] && byId(ctx.options[0])) || null;
const like = id => { if (id && !ctx.liked.includes(id)) ctx.liked.push(id) };
const realPrice = (p, si) => { const s = p && p.sizes[si ?? p.defSize ?? 0]; return s && !s.ref ? s.p : null };

/* ───── Reconocimiento de lo que pide el cliente ───── */
const PMAP = [
  // Nombres más largos primero: "sofá cama nube" no es "sofá cama" ni "sala nube"
  ['sofa-cama-nube', /sofa ?cama nube/], ['sofa-cama-carrito', /sofa ?cama carrito/], ['cama-nube', /\bcama nube/], ['sala-nube-2', /nube 2/],
  ['silla-orion', /silla orion/], ['silla-auxiliar-bonety', /bonety/], ['mesa-de-centro-venturi', /venturi/], ['mesa-platillos', /platillos/], ['mesa-mini-bali', /\bbali\b/], ['nochero-madera', /nochero|mesa de noche|mesita de noche/],
  ['sala-alemana-gris', /(sala|la) alemana/], ['sala-alfa', /(sala|la) alfa\b/], ['sala-belinda', /(sala|la) belinda/], ['sala-florencia', /(sala|la) florencia/], ['sala-luna-con-puff', /luna con puff/], ['sala-luna-dos-auxiliares', /(sala|la) luna\b/], ['sala-luxury', /luxury/], ['sala-oslo', /(sala|la) oslo/], ['sala-sofia', /(sala|la) sofia/], ['sala-tres-modulos', /tres modulos/], ['sala-curva-beige', /sofa curvo|sala curva/],
  ['comedor-bruma-redondo', /bruma redondo/], ['comedor-bruma', /\bbruma\b/], ['comedor-montana', /comedor montana|\bmontana\b/], ['comedor-flor-morado', /comedor flor\b/], ['comedor-romano-irlandes', /irlandes/], ['comedor-romano-2', /\bromano\b/], ['comedor-cuadrado-diamante', /diamante/], ['comedor-6-puestos-octagonal', /octagonal/], ['comedor-ahorrador-de-espacio', /ahorrador/],
  ['sofa-cama', /sofa ?cama|sofacama/], ['cama-gran-duque-lujo', /cama (del? )?(gran )?duque|cama de lujo|duque (de )?lujo|\bde lujo\b|espaldar|cabecero|cama completa|cama con espaldar/],
  ['colchon-imperio', /\bimperio\b/],
  ['colchon-gran-duque', /gran duque|\bduque\b|super pillow|colchon (de |en )?promo/],
  ['almohada-viscoelastica', /almohad/],
  ['sala-venecia', /venecia/], ['sala-boston', /boston/], ['sala-roma', /\broma\b/], ['sala-capriani', /caprian/], ['sala-vancouver', /vancouver/], ['sala-imperial', /imperial/], ['sala-nube', /\bnube\b|cloud|boucle/],
  ['comedor-orion', /orion/], ['comedor-nordico', /nordico/], ['set-puff-mesa', /\bpuff\b|mesa auxiliar/]
];
function productOf(q) { for (const [id, re] of PMAP) if (re.test(q)) return byId(id); return null }
// Lo que se pide por tipo y no por nombre: se responde con productos de ese tipo.
const KIND = [
  [/espaldar|cabecero/, x => x.cat === 'espaldares', 'espaldares', 'sleep'],
  [/tocador|espejo/, x => x.cat === 'tocadores', 'tocadores y espejos', 'sleep'],
  [/(sillas?|butacos?) (altas? )?(de |para )(la )?(barra|bar)\b|butaco/, x => /^silla-barra/.test(x.id), 'sillas de barra', 'comedor'],
  [/mesas? (de centro|auxiliar(es)?)|\bpuffs?\b|complementos/, x => x.cat === 'complementos', 'mesas y complementos', 'sala'],
  [/comedor(es)?.{0,20}(6|seis) (puestos|personas)|(6|seis) puestos/, x => x.cat === 'comedores' && /6 puestos/i.test(x.name + x.tagline + x.sizes[0].l), 'comedores de 6 puestos', 'comedor']
];
const kindOf = q => /(cama|colchon) (con|y) (el )?(espaldar|cabecero)|duque|sala .*puff/.test(q) ? null : KIND.find(([re]) => re.test(q));
function catOf(q) {
  if (has(q, /sofa ?cama/)) return 'sala';
  if (has(q, /colchon|dormir|descans|\bcama\b|almohad|habitacion|alcoba/)) return 'sleep';
  if (has(q, /comedor|sillas|\bmesa\b(?! auxiliar)/)) return 'comedor';
  if (has(q, /\bsala\b|\bsalas\b|sofa|esquinera|poltrona|mueble|living/)) return 'sala';
  return null;
}
function sizeOf(q) {
  if (has(q, /\bkings?\b|200 ?x ?200|\b2 ?x ?2\b|dos metros/)) return 'King';
  if (has(q, /\bqueens?\b|\b160\b|1[.,]60/)) return 'Queen';
  if (has(q, /semi ?doble|\b120\b|1[.,]20/)) return 'Semidoble';
  if (has(q, /\bdobles?\b|\bdobel\b|\b140\b|1[.,]40|matrimonial/)) return 'Doble';
  if (has(q, /sencill|individual|\b100\b|1[.,]00 x/)) return 'Sencillo';
  return null;
}
function whoOf(q) {
  if (has(q, /(para|a) (mi|el|la) (hij[oa]|nin[oa])\b|mi (hij[oa]) (que|se va|va a|esta)/) && !has(q, /hijos|hijas|ninos|ninas/)) return 'uno';
  if (has(q, /ninos|nino|nina|hij[oa]s?|bebe|familia/)) return 'familia';
  if (has(q, /pareja|esposa|esposo|novi[oa]|mi senora|mi marido|mi mujer|mi esposo|mi compa(nero|nera)|dos personas|(2|dos) personas|somos (2|dos)\b|los dos|ambos|nosotros dos|mi y mi|yo y mi|con mi (senora|esposa|esposo|pareja|novi[oa]|marido|mujer)/)) return 'pareja';
  if (has(q, /perr|gat[oi]|mascota/)) return 'familia';
  if (ctx.slot === 'who') { if (has(q, /^ (1|uno|una|yo|solo yo|para mi|yo sol[oa]|sol[oa]) $/)) return 'solo'; if (has(q, /^ (2|dos) $/)) return 'pareja'; if (has(q, /^ (somos )?(3|4|5|tres|cuatro|cinco)( personas)? $/)) return 'familia' }
  if (has(q, /duermo sol[oa]|para mi solo|para mi sola|solo para mi|(para|duermo|es para|somos) una persona|\bsolo yo\b|\bsola yo\b|soltero|soltera/)) return 'solo';
  if (has(q, /visitas|huespedes|invitados/)) return 'visitas';
  return null;
}
const NUMW = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
function budgetOf(q) {
  let s = q, prev;
  do { prev = s; s = s.replace(/(\d)['’](\d)/g, '$1$2').replace(/(\d)[.,](\d{3})(?!\d)/g, '$1$2') } while (s !== prev);
  if (has(s, /\b(un |1 )?(millon|palo|melon) y medio\b/)) return 1.5e6;
  let m = s.match(/\b(dos|tres|cuatro|cinco|\d) (millones|palos|melones) y medio\b/); if (m) return ((NUMW[m[1]] || +m[1]) + 0.5) * 1e6;
  if (has(s, /\bmedio (millon|palo|melon)\b|\b500 lucas\b/)) return 5e5;
  m = s.match(/(\d+(?:[.,]\d+)?)\s*(millon|millones|palo|palos|melon|melones)\b/); if (m) return parseFloat(m[1].replace(',', '.')) * 1e6;
  m = s.match(/\b(un|dos|tres|cuatro|cinco) (millon|millones|palo|palos|melon|melones)\b/); if (m) return NUMW[m[1]] * 1e6;
  m = s.match(/(\d{2,4})\s*(mil|k\b|lucas)/); if (m) return +m[1] * 1000;
  m = s.match(/\$?\s?\b(\d{6,8})\b(?!\s*(cm|x|por))/); if (m && !/^3\d{9}$/.test(m[1])) { const v = +m[1]; if (v >= 100000 && v <= 30000000) return v }
  return null;
}
function dimsOf(q) {
  const m = q.match(/(\d+(?:[.,]\d+)?)\s*(m|mts|metros|cm)?\s*(?:x|por)\s*(\d+(?:[.,]\d+)?)\s*(m|mts|metros|cm)?/);
  if (!m) return null;
  let a = parseFloat(m[1].replace(',', '.')), b = parseFloat(m[3].replace(',', '.'));
  if (a > 20 || b > 20 || m[2] === 'cm' || m[4] === 'cm') { if ([100, 120, 140, 160, 200].includes(Math.min(a, b)) && [190, 200].includes(Math.max(a, b))) return null; a /= 100; b /= 100 }
  if (a < 1.5 || b < 1.5 || a > 12 || b > 12) return null;
  return [Math.min(a, b), Math.max(a, b)];
}
// Municipios: alias frecuentes; "Risaralda" solo es el municipio de Caldas si lo dicen así (BOT-16).
const ALIAS = [['santa rosa de cabal', 'Santa Rosa de Cabal'], ['santa rosa', 'Santa Rosa de Cabal'], ['dosquebradas', 'Dosquebradas'], ['dosquebrada', 'Dosquebradas'], ['cerritos', 'Pereira'], ['manizalez', 'Manizales'], ['pereria', 'Pereira']];
function cityOf(q) {
  for (const [a, c] of ALIAS) if (q.includes(' ' + a + ' ')) return c;
  for (const c of munis()) { const n = norm(c).trim(); if (n === 'risaralda') { if (has(q, / risaralda (caldas|en caldas) /)) return c; continue } if (q.includes(' ' + n + ' ')) return c }
  return null;
}
const OUT_RE = / (cali|bogota|medellin|ibague|tulua|buga|palmira|jamundi|yumbo|barranquilla|cartagena|bucaramanga|santa marta|villavicencio|neiva|pasto|popayan|cucuta|monteria|sincelejo|tunja|la dorada|envigado|bello|itagui|rionegro|soacha|chia|girardot|valledupar|yopal|quibdo|honda) /g;
function outOf(q) {
  const all = [...q.matchAll(OUT_RE)].map(m => [m[1], q.slice(0, m.index).trim().split(' ').pop()]); if (!all.length) return null;
  const dest = all.find(([, prev]) => /^(a|en|para|hasta)$/.test(prev));
  const c = (dest || all[all.length - 1])[0]; return c.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ').replace('Bogota', 'Bogotá').replace('Medellin', 'Medellín').replace('Ibague', 'Ibagué').replace('Tulua', 'Tuluá').replace('Popayan', 'Popayán').replace('Cucuta', 'Cúcuta').replace('Monteria', 'Montería').replace('Itagui', 'Itagüí').replace('Chia', 'Chía').replace('Quibdo', 'Quibdó');
}
const DEPTS = { risaralda: 'Risaralda', quindio: 'Quindío', caldas: 'Caldas', valle: 'Valle del Cauca (norte)' };
function deptOf(q) { const m = q.match(/ (risaralda|quindio|caldas|valle)( del cauca)? /); return m ? DEPTS[m[1]] : null }
function ordinal(q) {
  if (!ctx.options.length) return null;
  if (has(q, /\bprimer|\b1ro\b|el de arriba|la de arriba/)) return byId(ctx.options[0]);
  if (has(q, /segund|el otro|la otra|el de abajo|la de abajo/)) return byId(ctx.options[1] || ctx.options[0]);
  if (has(q, /tercer/)) return byId(ctx.options[2] || ctx.options[0]);
  return null;
}
const WHO_TXT = { solo: 'para ti', pareja: 'para ti y tu pareja', familia: 'para la familia', visitas: 'para recibir visitas', uno: 'para una persona' };
const WHO_CLI = { solo: 'para mí', pareja: 'para mi pareja y yo', familia: 'para la familia', visitas: 'para recibir visitas', uno: 'para una persona' };
const NEED_TXT = { sleep: 'descanso', sala: 'sala', comedor: 'comedor' };
function recap(found) {
  const bits = [];
  if (found.p) bits.push(found.p.name); else if (found.cat) bits.push(NEED_TXT[found.cat]);
  if (found.size) bits.push('medida ' + found.size.toLowerCase());
  if (found.who) bits.push(WHO_TXT[found.who]);
  if (found.city) bits.push('en ' + found.city);
  if (found.budget) bits.push('hasta ' + H.money(found.budget));
  if (found.dims) bits.push('espacio de ' + found.dims.map(x => String(x).replace('.', ',')).join(' × ') + ' m');
  return bits.length >= 2 ? 'Te entendí: <b>' + bits.join(' · ') + '</b>.' : '';
}

/* ───── Escenarios hipotéticos ───── */
function scFit(p, si, dims) {
  const d = cm(p.sizes[si].l); if (!d || !dims) return '';
  const [w, l] = d, side = Math.round((dims[0] * 100 - w) / 2), foot = Math.round(dims[1] * 100 - l);
  const roomTxt = dims.map(x => String(x).replace('.', ',')).join(' × ');
  if (side < 45 || foot < 50) return '📏 Imagínate tu cuarto de ' + roomTxt + ' m con la ' + p.sizes[si].l.split(' ')[0].toLowerCase() + ' (' + w + ' × ' + l + '): te quedarían solo ' + Math.max(side, 0) + ' cm a cada lado. Queda justo; una medida menor te deja caminar más cómodo.';
  return '📏 Imagínate tu cuarto de ' + roomTxt + ' m con la ' + p.sizes[si].l.split(' ')[0].toLowerCase() + ' (' + w + ' × ' + l + '): te quedan unos <b>' + side + ' cm a cada lado</b> y ' + (foot / 100).toFixed(1).replace('.', ',') + ' m a los pies. ' + (side < 60 ? 'Caben mesas de noche pequeñas; queda justo pero cómodo.' : 'Caben las mesas de noche y circulas tranquilo.');
}
function scCouple() { ctx.coupleShown = true; return '🛏️ Si duermen dos: en la <b>doble (140)</b> cada uno tiene 70 cm y en la <b>queen (160)</b> 80 cm. Si alguno se mueve mucho o mide más de 1,80 m, la queen se agradece.' }
function scPay(v, noTail) { if (!v || H.cat) return ''; return '💳 Haciendo cuentas: ' + H.money(v) + ' a <b>12 cuotas</b> con tarjeta quedaría alrededor de <b>' + cuota(v, 12) + ' al mes</b> (y a 6 cuotas, ~' + cuota(v, 6) + '); el valor exacto lo pone tu banco.' + (noTail ? '' : ' Si no tienes tarjeta, con <b>Addi o Sistecrédito</b> solicitas el crédito en línea.') }
function scShip(v, c) { if (!c) return ''; if (!v) return free(c) ? '🚚 A <b>' + c + '</b> el envío es <b>gratis</b>.' : '🚚 A <b>' + c + '</b> el envío cuesta ' + H.money(H.R.ship.fee) + ' (zona urbana).'; return free(c) ? '🚚 Y como estás en <b>' + c + '</b>, el envío es <b>gratis</b>: pagas ' + H.money(v) + ' y listo.' : '🚚 Con envío a <b>' + c + '</b> (+' + H.money(H.R.ship.fee) + ', zona urbana) te queda en <b>' + H.money(v + H.R.ship.fee) + '</b>.' }
function scNight(p, si) { const v = realPrice(p, si); return v && (p.id === 'colchon-gran-duque' || p.id === 'cama-gran-duque-lujo') ? 'Míralo así: con 5 años de garantía en el colchón, ' + H.money(v) + ' sale a menos de <b>' + H.money(Math.ceil(v / (5 * 365) / 10) * 10) + ' por noche</b>.' : '' }
const comboOk = c => c && ['almohadas', 'complementos'].includes(c.cat);   // el 5% solo aplica a almohadas y complementos (app.js)
function scCombo(p, si) { if (H.cat) return ''; const v = realPrice(p, si), c = (p.combo || []).map(byId).find(x => comboOk(x) && !isRefSize(x, x.defSize ?? 0)); if (!v || !c) return ''; return '🎁 Si lo combinas con <b>' + H.esc(c.name) + '</b>, el combo queda en <b>' + H.money(v + c.price * 0.95) + '</b> y te ahorras ' + H.money(c.price * 0.05) + ' (5% en el complemento).' }
const HEALTH_NOTE = 'Sobre el dolor, primero lo importante: no soy médico. Si es fuerte o frecuente, vale la pena consultarlo con un profesional de salud. Lo que sí hago es ayudarte a elegir un colchón con buen soporte, sin prometerte resultados médicos.';
const cheapest = () => P().filter(isBed).map(p => [p, p.sizes.findIndex(s => !s.ref)]).filter(([, i]) => i >= 0).sort((a, b) => a[0].sizes[a[1]].p - b[0].sizes[b[1]].p)[0];

/* ───── Respuestas por producto (solo con sus propios datos) ───── */
function about(p, si) {
  si = si ?? sizeIdx(p, ctx.size);
  const out = [['t', '<b>' + H.esc(p.name) + '</b> · ' + H.esc(p.tagline) + '. ' + H.esc(p.desc)], ['p', p, si]];
  if (isBed(p) && ctx.size && !p.sizes.some(s => s.l.startsWith(ctx.size))) out.push(['t', 'Ten en cuenta: este viene en <b>' + H.esc(p.sizes[0].l) + '</b>. ' + (p.id === 'colchon-gran-duque' ? '' : 'Si necesitas ' + ctx.size.toLowerCase() + ', el asesor te dice si se consigue.')]);
  if (p.badge === 'Base cama GRATIS' && si !== 2) out.push(['t', '🎁 Ten en cuenta: la base cama gratis aplica en la medida <b>doble 140 × 190</b>.']);
  return out;
}
function measures(p, noRoom) {
  ctx.measShown = p.id;
  if (isBed(p)) {
    const list = p.sizes.map(s => '• ' + s.l + ': ' + (s.ref ? 'precio por confirmar' : H.money(s.p))).join('<br>');
    const out = [['t', '📏 Medidas del <b>' + H.esc(p.name) + '</b>:<br>' + list + (p.sizes.some(s => s.ref) ? '<br><span class="small muted">Las medidas con precio por confirmar te las cotiza el asesor por WhatsApp.</span>' : '')]];
    if (!noRoom) out.push(['t', ctx.dims ? scFit(p, sizeIdx(p, ctx.size || ctx.shownSize), ctx.dims) : '¿Cuánto mide tu habitación (por ejemplo 3 × 3 m)? Te digo cómo te queda.']);
    return out;
  }
  const comp = spec(p, /composicion|incluye|puestos/), dims = spec(p, /medidas|orientacion/);
  return [['t', '📏 <b>' + H.esc(p.name) + '</b>: ' + H.esc(comp || p.tagline) + '. ' + (dims && !/por confirmar/i.test(dims) ? H.esc(dims) + '.' : 'Las medidas exactas en centímetros te las confirma el asesor.') + (noRoom ? '' : ' Si me dices el largo de la pared donde la pondrías, te ayudo a imaginar cómo queda.')]];
}
function colors(p) {
  if (!p.colors) return [['t', '<b>' + H.esc(p.name) + '</b> viene en su presentación original, sin opciones de color. Donde sí eliges color es en salas y comedores.']];
  return [['t', '🎨 <b>' + H.esc(p.name) + '</b> viene en: ' + p.colors.map(c => c.name).join(', ') + '. ' + (p.recolor ? 'En la ficha tocas cada color y ves la foto con ese color.' : 'Antes de comprar puedes pedirle al asesor una foto de la tela que elijas.') + ' ¿Qué colores tiene tu espacio? Te ayudo a combinar.']];
}
function warranty(p) {
  const w = p.warranty || spec(p, /garantia/);
  if (w && !/por confirmar/i.test(w)) return [['t', '🛡️ <b>' + H.esc(p.name) + '</b>: garantía de ' + H.esc(w) + '.' + (spec(p, /cuidado/) ? ' Para que te dure como nuevo: ' + H.esc(spec(p, /cuidado/)).toLowerCase() + '.' : '')]];
  return [['t', '🛡️ <b>' + H.esc(p.name) + '</b> tiene garantía de fábrica El Rey. Las condiciones exactas (tiempo y cobertura) te las confirma el asesor por escrito antes de despachar; prefiero no darte un dato sin confirmar.']];
}
function materials(p) { return [['t', '<b>' + H.esc(p.name) + '</b>, ficha técnica:<br>' + p.specs.map(([k, v]) => '• <b>' + H.esc(k) + ':</b> ' + H.esc(v)).join('<br>')]] }

/* ───── Recomendación según lo que pide ───── */
// Medida que se muestra: la pedida (si el producto la tiene); si no, la predeterminada o la más cara dentro del presupuesto.
// Un precio de referencia nunca cuenta como "dentro del presupuesto".
function pickSize(p, B) {
  if (ctx.size) { const i = p.sizes.findIndex(s => s.l.startsWith(ctx.size)); if (i < 0) return -1; if (p.sizes[i].ref) return B ? -1 : i; return !B || p.sizes[i].p <= B ? i : -1 }
  const d = p.defSize ?? 0; if (!p.sizes[d].ref && (!B || p.sizes[d].p <= B)) return d;
  let best = -1; p.sizes.forEach((s, i) => { if (!s.ref && (!B || s.p <= B) && (best < 0 || s.p > p.sizes[best].p)) best = i });
  return best < 0 && !B ? d : best;
}
function fitPool(pool, B, defIds) {
  const fit = pool.map(p => [p, pickSize(p, B)]).filter(([, i]) => i >= 0), pr = ([p, i], hi) => p.sizes[i].ref ? hi : p.sizes[i].p;
  if (ctx.sortAsc) fit.sort((a, b) => pr(a, 9e9) - pr(b, 9e9));
  else if (B) fit.sort((a, b) => pr(b, -1) - pr(a, -1));
  else if (defIds) fit.sort((a, b) => (defIds.indexOf(a[0].id) + 1 || 99) - (defIds.indexOf(b[0].id) + 1 || 99));
  return fit;
}
function recommend() {
  const need = ctx.need, B = ctx.budget;
  if (need === 'sleep') {
    const pool = P().filter(isBed);
    let fit = fitPool(pool, B, ctx.who === 'pareja' ? ['colchon-gran-duque', 'cama-gran-duque-lujo'] : ['colchon-gran-duque', 'colchon-imperio']), note = '';
    if (!fit.length && ctx.size) { const gi = GD().sizes.findIndex(s => s.l.startsWith(ctx.size)); if (gi >= 0 && GD().sizes[gi].ref) { fit = [[GD(), gi]]; note = 'En medida ' + ctx.size.toLowerCase() + ' el precio lo confirma el asesor; él te dice si entra en ' + H.money(B) + ':' } }
    if (!fit.length) {
      const cheap = pool.map(p => [p, ctx.size ? p.sizes.findIndex(s => s.l.startsWith(ctx.size)) : p.sizes.findIndex(s => !s.ref)]).filter(([p, i]) => i >= 0).sort((a, b) => (a[0].sizes[a[1]].ref ? 9e9 : a[0].sizes[a[1]].p) - (b[0].sizes[b[1]].ref ? 9e9 : b[0].sizes[b[1]].p));
      fit = cheap.length ? cheap : pool.map(p => [p, p.defSize ?? 0]);
      note = B ? 'Para ser claros: dentro de ' + H.money(B) + (ctx.size ? ' en medida ' + ctx.size.toLowerCase() : '') + ' no tengo una opción, pero lo más cercano es esto:' : '';
    }
    const top = fit.slice(0, 2), one = top.length === 1, big = top.some(([p, i]) => /^(Queen|King)/.test(p.sizes[i].l));
    const whoT = ctx.who === 'pareja' ? (one ? 'Para dormir en pareja, mira esta opción:' : 'Para dormir en pareja y que nadie despierte al otro, mira estas:') : ctx.who === 'solo' ? 'Para ti, que quieres tu espacio, ' + (one ? 'esta es una buena opción:' : 'estas son buenas opciones:') : ctx.who === 'uno' ? 'Para una persona, ' + (one ? 'esta es una buena opción:' : 'estas son buenas opciones:') : ctx.who === 'familia' ? (big ? 'Para familias con niños, esta medida da más espacio:' : 'Para la familia, ' + (one ? 'esta es una buena opción:' : 'estas son buenas opciones:')) : '';
    const intro = note || (ctx.sortAsc ? (one ? 'Esta es la opción más económica:' : 'Estas son las opciones más económicas, de menor a mayor precio:') : B ? 'Dentro de ' + H.money(B) + (ctx.who ? ', ' + WHO_TXT[ctx.who] : '') + ', te recomiendo:' : whoT || (one ? 'Esta es la opción que te recomiendo:' : top[0][0].id === 'colchon-gran-duque' ? 'Te sugiero empezar por el Gran Duque; te dejo también otra opción:' : 'Estas son buenas opciones:'));
    const out = [['t', intro], ...top.map(([p, i]) => ['p', p, i])];
    if (ctx.size && ctx.size !== 'Doble' && one && top[0][0].id === 'colchon-gran-duque' && !/^En medida/.test(note)) out.push(['t', 'En medida ' + ctx.size.toLowerCase() + ' el precio te lo da el asesor por WhatsApp.']);
    const si = p => (top.find(x => x[0] === p) || [0, p.defSize ?? 0])[1];
    const first = top[0][0], fv = realPrice(first, si(first));
    if ((ctx.who === 'pareja' || ctx.who === 'familia') && !ctx.coupleShown) out.push(['t', scCouple()]);
    if (ctx.dims) out.push(['t', scFit(first, si(first), ctx.dims)]);
    if (ctx.city) out.push(['t', scShip(fv, ctx.city)]);
    if (note && fv && !/^En medida/.test(note)) out.push(['t', scPay(fv)]);
    return [out, ['¿Cuál me conviene?', 'Cuotas', 'Envío', 'Pagar ahora']];
  }
  if (need === 'sala') {
    const pool = P().filter(p => p.cat === 'salas'), pv = p => realPrice(p, 0);
    let fit = B ? pool.filter(p => pv(p) && pv(p) <= B).sort((a, b) => (ctx.sortAsc ? -1 : 1) * (pv(b) - pv(a))) : ctx.sortAsc ? pool.filter(pv).sort((a, b) => pv(a) - pv(b)) : (ctx.who === 'visitas' ? ['sala-boston', 'sala-nube'] : ['sala-venecia', 'sala-imperial']).map(byId), honest = false;
    if (!fit.length) { fit = pool.filter(pv).sort((a, b) => pv(a) - pv(b)); honest = true }
    // Ninguna sala con precio confirmado: se muestran opciones y se dice tal cual.
    if (!fit.length) return [[['t', 'Las salas tienen precio por confirmar' + (B ? '; un asesor te dice cuál entra en ' + H.money(B) : '') + '. Mira estas para empezar:'], ['p', byId(ctx.who === 'visitas' ? 'sala-boston' : 'sala-venecia')], ['p', byId(ctx.who === 'visitas' ? 'sala-nube' : 'sala-imperial')], ['t', 'En Venecia, Boston y Roma tocas el color en la ficha y ves la foto con ese color.']], ['Ver colores', 'Pedir cotización', 'Envío']];
    const top = fit.slice(0, 2);
    return [[['t', honest ? 'Para ser claros: dentro de ' + H.money(B) + ' no tengo una sala, pero lo más cercano es esto:' : ctx.sortAsc ? 'Estas son las salas más económicas:' : ctx.who === 'visitas' ? 'Si recibes visitas seguido, una esquinera o una sala amplia da puestos para todos:' : B ? 'Salas que entran en ' + H.money(B) + ':' : 'Mira estas salas:'], ...top.map(p => ['p', p]), ['t', honest ? scPay(pv(top[0])) : 'En Venecia, Boston y Roma tocas el color en la ficha y ves la foto con ese color.']], ['Apartamento pequeño', 'Ver colores', 'Cuotas', 'Envío']];
  }
  if (need === 'comedor') return [[['t', '🍽️ Estas son nuestras opciones de comedor:'], ['p', byId('comedor-orion')], ['p', byId('comedor-nordico')], ['t', 'El Orión de la foto es de 4 puestos y en el Nórdico los puestos están por confirmar; los dos tienen precio por confirmar. Si necesitas 6 u 8 puestos, el asesor te dice si se puede; prefiero no prometértelo sin verificar.']], ['¿Cuál me conviene?', 'Colores', 'Envío', 'Hablar con asesor']];
  return [[['t', 'Cuéntame qué quieres renovar y te guío: ¿descanso, sala o comedor?']], ['Quiero un colchón', 'Busco sala', 'Comedor', 'Proyecto para negocio']];
}

/* ───── Lado humano: nombre, ánimo y reconocimiento ───── */
const N = () => ctx.name ? ', ' + ctx.name.split(' ')[0] : '';
const ex = t => '<span class="ex">' + t + '</span>';
const cap = w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const askNameLine = () => { if (ctx.name || ctx.askName === 'no' || ctx.nameAsked || ctx.page) return ''; ctx.askName = true; ctx.nameAsked = true; return '¿Cómo te llamas? Así te atiendo de forma personalizada.' };
const STOP = /^(si|no|ok|okay|gracias|hola|listo|dale|bueno|claro|vale|cuotas|envio|envios|garantia|medidas|colores|pagar|nada|ninguno|ninguna|tal vez|quizas|depende|todo|ambos|familia|pareja|solo|sola|doble|queen|king|sencillo|semidoble|sala|comedor|colchon|cama|promos|resumen|perfecto|genial|super|chevere|seguir aqui|cuanto|precio|ayuda|asesor|baja|stop)$/;
// Palabras que nunca son nombre propio (la primera palabra de la respuesta al "¿con quién tengo el gusto?").
const NOTNAME = /^(hola|buenas|buenos|buen|gracias|chao|quiero|quisiera|busco|tengo|necesito|para|cual|como|donde|cuando|cuanto|cuanta|mejor|prefiero|renovar|somos|mide|que|quien|el|la|los|las|un|una|uno|unos|de|del|en|con|por|mi|mis|tu|su|yo|no|si|ok|dale|listo|bueno|claro|vale|baja|stop|envios?|precios?|base|bases|cuotas?|cali|bogota|medellin|colchon(es)?|salas?|comedor(es)?|camas?|almohadas?|gran|super|promos?|ofertas?|resumen|ayuda|asesor(a)?|persona|humano|alguien|hablar|ver|pagar|armar|enviar|enviarme|garantia|medidas?|colores?|cuidados|carrito|cotizacion|tarjeta|todo|toda|casa|regalo|entrega|pago|pagos|llegar|probar|navidad|visitas|ninos|envio|domicilio|estudiante|cliente|nuevo|nueva|muy|alergic[oa]|casad[oa]|solter[oa]|mama|papa|esposo|esposa|vivo|estoy|soy|me|te|le|nos|y|o|pero|porque|pues|bien|mal|aqui|alla|ese|esa|este|esta|eso|esto|seguir|sigamos|perfecto|genial|chevere|nada|ninguno|ninguna|depende|tal|quizas|familia|pareja|solo|sola|doble|queen|king|sencillo|semidoble|dueno|duena|propietari[oa]|interesad[oa]|buscando|mirando|viendo|hay|tienen|venden|envian|hacen|quisiera|necesitamos|queremos|ya|aun|todavia|tambien|otra|otro|precio|valor|robot|bot|eres|hotel|hostal|negocio|empresa|proyecto|sigo|seguimos|despues|luego|ahora|hoy|manana|urgente|lo|les|se|al|ni|sin|mas|menos|ver|kiero|porfa|porfavor|gracia|graciass)$/;
// Lo que queda del mensaje tras quitar el nombre, saludos y el municipio: si no queda nada, es solo una presentación.
function restOf(q, city) {
  let s = q.replace(/ (hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|que tal|como estas|como esta|mucho gusto|de|y|en|desde|vivo|estoy|soy) /g, ' ').replace(/ (hola|buenas|de|y|en|desde|vivo|estoy|soy) /g, ' ');
  if (city) { s = s.replace(' ' + norm(city).trim() + ' ', ' '); ALIAS.forEach(([a, c]) => { if (c === city) s = s.replace(' ' + a + ' ', ' ') }) }
  return plain(s);
}
const isNameWord = w => /^[a-zñ]{3,}$/.test(w) && !NOTNAME.test(w);
const NONAME = /(para que|por que) (quieres|necesitas|me pides) (mi|el) nombre|(eso )?(que|no) importa( eso| mi nombre)? ?$|no es necesario|^ ?(prefiero|mejor) (no|sigamos)|prefiero no decir(lo|te)?|prefiero no dar(lo)?|no (te |le )?(quiero |voy a )?(dar|decir) (mi )?nombre|no te digo mi nombre|sin nombre|anonim/;
function nameOf(raw, force) {
  const m = raw.match(/(?:^|[\s,.;!¡¿])(?:me llamo|mi nombre es|soy|habla|te habla|le habla)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ]{2,})(?:\s+([A-Za-zÁÉÍÓÚÑáéíóúñ]{3,}))?/i);
  if (m) {
    const w1 = norm(m[1]).trim(), sp = ' ' + w1 + ' ';
    if ((ctx.slot === 'name' && /^[a-zñü]{2,}$/.test(w1)) || (isNameWord(w1) && !productOf(sp) && !catOf(sp) && !sizeOf(sp) && !whoOf(sp) && !cityOf(sp) && !outOf(sp))) {
      const w2 = m[2] && norm(m[2]).trim(), two = w2 && isNameWord(w2);
      return { name: cap(m[1]) + (two ? ' ' + cap(m[2]) : ''), phrase: two ? m[0] : m[0].replace(new RegExp('\\s+' + m[2] + '$'), '') };
    }
  }
  if (!force && ctx.askName !== true) return null;
  const t = raw.trim().replace(/[.!¡,]+$/, ''), words = t.split(/\s+/);
  if (!t || words.length > 3 || !words.every(w => /^[A-Za-zÁÉÍÓÚÑáéíóúñ]+$/.test(w))) return null;
  const nw = words.map(w => norm(w).trim()), sp = ' ' + nw[0] + ' ';
  if (STOP.test(nw.join(' ')) || !isNameWord(nw[0]) || productOf(sp) || catOf(sp) || sizeOf(sp) || whoOf(sp) || cityOf(sp) || deptOf(sp) || / (cali|bogota|medellin) /.test(sp)) return null;
  const keep = [words[0]]; for (let i = 1; i < words.length && isNameWord(nw[i]); i++) keep.push(words[i]);   // apellido: se acepta aunque coincida con producto o municipio (Duque, Mesa, Toro)
  if (keep.length < words.length) return null;
  return { name: keep.map(cap).join(' '), phrase: t };
}
// Muletillas con las que la gente responde al nombre. Solo se usan cuando el bot acaba de preguntarlo.
const NAME_LEAD = /^(de parte de|departe de|le escribe|te escribe|les escribe|mi nombre es|buenos dias|buenas tardes|buenas noches|buen dia|que tal|mucho gusto|un gusto|el gusto es mio|te habla|le habla|les habla|yo soy|me llamo|mi nombre es|mi nombre|me dicen|me puedes decir|puedes decirme|hola|holi|ola|buenas|igualmente|gracias|con|habla|soy|yo|es|aqui|aca|dime|llamame|el|la|senor|senora|senorita|sr|sra|don|dona|doctor|doctora|dr|dra|ing|profe)\s+/;
function nameAnswer(raw) {
  const parts = String(raw).replace(/[^\p{L}\s,.;!?¿¡\n'-]/gu, ' ').split(/\s*[,.;!?¿¡\n]+\s*/).filter(Boolean); while (parts.length > 1 && /^(hola|holi|ola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|que tal|como estas|como esta|mucho gusto|un gusto|igualmente|gracias)$/.test(norm(parts[0]).trim())) parts.shift();
  if (!parts.length || /(^|\s)(me llamo|mi nombre es)\s/i.test(raw)) return null;
  let head = '', orig = '', prev, skipped = false;
  while (parts.length) {   // una parte que solo tiene saludos o muletillas ("Con mucho gusto") se salta
    head = orig = parts[0].trim();
    do { prev = head; const mm = (norm(head).trim() + ' ').match(NAME_LEAD); if (mm) head = head.trim().split(/\s+/).slice(mm[0].trim().split(' ').length).join(' ') } while (head !== prev && head);
    if (head || parts.length === 1) break; parts.shift(); skipped = true;
  }
  const words = head.split(/\s+/).filter(Boolean);
  if (!words.length || words.length > 3 || !words.every(w => /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü]{2,}$/.test(w))) return null;
  const nw = words.map(w => norm(w).trim()), sp = ' ' + nw.join(' ') + ' ', led = head !== orig || skipped;
  if (YES.test(sp) || NO.test(sp) || STOP.test(nw.join(' '))) return null;
  if (!led && (!isNameWord(nw[0]) || productOf(sp) || catOf(sp) || sizeOf(sp) || budgetOf(sp) || cityOf(sp) || outOf(sp))) return null;
  if (led && /^(un|una|el|la|mi|los|las|que|como|cual|cuanto|donde|quiero|busco|necesito|tienen|hay)$/.test(nw[0])) return null;
  return { name: words.map(cap).join(' '), rest: parts.slice(1).join('. ') };
}
function moodOf(q) {
  if (has(q, /no entiendo|no me sirve|no me ayuda|no me respond|pesim|mal servicio|molest|aburrid|ya te dije|ya lo dije|ya pregunte|no sirves|inutil|que fastidio/)) return 'frustrado';
  if (has(q, /urgente|\burge\b|lo necesito (ya|hoy|para manana)|para hoy|para manana|antes del 24|antes de navidad|para el 31|antes del 31|rapido|cuanto antes|lo antes posible|me entregan pronto/)) return 'urgente';
  if (has(q, /no se cual|no se que (elegir|escoger|comprar)|indecis|ayudame a (decidir|elegir)|estoy perdid|me enredo|me enreda|muchas opciones|que me recomiendas|cual me recomiendas/)) return 'indeciso';
  return null;
}
const OBJ = [['precio', /caro|costoso|no me alcanza|esta duro|mucha plata|rebaj/], ['lo va a pensar', /lo pienso|lo voy a pensar|pensarlo|consultarlo|hablarlo con|lo hablo/], ['confianza', /confia|estafa|es seguro|fraude|no confio|miedo/], ['competencia', /otro lado|otra tienda|mas barato en|homecenter|falabella|alkosto|mercado libre/], ['tiempo de entrega', /cuando (me |le |nos )?(llega|llegaria)|cuanto (se )?demora|cuanto tarda|tiempo de entrega/], ['durabilidad', /se hunde|cuanto dura|calidad/], ['firmeza', /muy duro|muy blando|firmeza/]];
const QTXT = {
  need: () => ['¿Por dónde empezamos: tu descanso, la sala o el comedor?', ['Mi descanso', 'La sala', 'El comedor']],
  who: () => ['¿Duermes solo, en pareja o con niños o mascotas?', ['Duermo solo', 'En pareja', 'Familia con niños']],
  sala: () => ['¿Cuántas personas usan la sala normalmente? ¿Recibes visitas seguido?', ['Somos 2', 'Somos 4', 'Recibo visitas']],
  budget: () => ['¿Qué presupuesto te gustaría cuidar? Sin pena: así no te muestro cosas que no van contigo.', ['Hasta 1 millón', 'Hasta 2 millones', 'Hasta 3 millones']],
  city: () => ctx.dept ? ['¿En qué municipio ' + (ctx.dept.startsWith('Valle') ? 'del norte del Valle' : 'de ' + ctx.dept) + ' estás? Así te digo si el envío es gratis.', (H.R.ship.depts[ctx.dept] || []).slice(0, 4)] : ['¿En qué municipio estás? Así te digo de una si el envío es gratis.', ['Pereira', 'Dosquebradas', 'Cartago', 'Armenia']]
};
function nextQ() {
  const cand = [];
  if (!ctx.need) cand.push('need');
  if (ctx.need === 'sleep' && !ctx.who) cand.push('who');
  if (ctx.need === 'sala' && !ctx.who) cand.push('sala');
  if (!ctx.budget && ctx.intent !== 'proyecto' && ctx.intent !== 'postventa') cand.push('budget');
  if (!ctx.city && !ctx.cityOut) cand.push('city');
  const k = cand.find(x => !ctx.asked[x]); return k ? QTXT[k]().concat(k) : null;
}
const CLOSE = () => { ctx.yes = 'Enviarme la cotización'; return H.vit ? ['¿Le enviamos tu consulta a un asesor por WhatsApp con lo que hablamos?', ['Pedir por WhatsApp', 'Hablar con asesor']] : H.cat ? ['¿Le enviamos tu consulta a un asesor por WhatsApp con lo que hablamos, o prefieres armar tu pedido?', ['Pedir cotización', 'Hacer mi pedido', 'Hablar con asesor']] : ['¿Te envío la cotización por WhatsApp con lo que hablamos, o prefieres dejarlo listo para pagar?', ['Enviarme la cotización', 'Pagar ahora', 'Hablar con asesor']] };
const step = () => nextQ() || CLOSE();
function summary() {
  const r = [];
  if (ctx.name) r.push(['Nombre', ctx.name]);
  if (ctx.biz) r.push(['Negocio', ctx.biz]);
  if (ctx.intent === 'proyecto') r.push(['Proyecto', (ctx.scen === 'proyecto-hotel' ? 'hotel u hospedaje' : 'negocio') + (ctx.qty ? ' · ' + ctx.qty + ' unidades' : '')]);
  if (ctx.need) r.push(['Busca', NEED_TXT[ctx.need]]);
  if (ctx.who) r.push(['Para', WHO_TXT[ctx.who]]);
  if (ctx.size) r.push(['Medida', ctx.size]);
  if (ctx.budget) r.push(['Presupuesto', 'hasta ' + H.money(ctx.budget)]);
  if (ctx.city) r.push(['Municipio', ctx.city + (free(ctx.city) ? ' · envío gratis' : ' · envío ' + H.money(H.R.ship.fee))]);
  else if (ctx.cityOut) r.push(['Municipio', ctx.cityOut + ' · cobertura por confirmar']);
  if (ctx.date) r.push(['Fecha', ctx.date]);
  const lk = ctx.liked.slice(-3).map(id => (byId(id) || {}).name).filter(Boolean), it = ctx.seen.slice(-3).map(id => (byId(id) || {}).name).filter(Boolean);
  if (lk.length) r.push(['Te interesó', lk.join(', ')]); else if (it.length) r.push(['Opciones vistas', it.join(', ')]);
  const n = H.cart().length; if (n) r.push(['Carrito', n + (n === 1 ? ' producto' : ' productos')]);
  if (ctx.obj.length) r.push(['Dudas', ctx.obj.join(', ')]);
  if (!r.length) r.push(['Aún', 'no me has contado mucho']);
  return '<div class="pcard" style="display:block;padding:12px 14px"><b>Tu resumen' + (ctx.name ? ', ' + H.esc(ctx.name.split(' ')[0]) : '') + '</b>' + r.map(x => '<div class="small" style="margin-top:4px"><span class="muted">' + x[0] + ':</span> ' + H.esc(x[1]) + '</div>').join('') + '</div>';
}
// Texto que el cliente envía al asesor: el caso completo, para que no repita nada (BOT-05).
function brief(head) {
  const b = [head || ('Hola El Rey' + (ctx.name ? ', soy ' + ctx.name : '') + '. Vengo del chat de la página web.')];
  if (ctx.intent === 'proyecto') b.push((ctx.biz ? 'Negocio: ' + ctx.biz + '. ' : '') + 'Es un proyecto para ' + (ctx.scen === 'proyecto-hotel' ? 'hotel u hospedaje' : 'negocio') + (ctx.qty ? ', ' + ctx.qty + ' unidades' : '') + '.');
  const f = ctx.last || ctx.page || (ctx.liked.length === 1 ? byId(ctx.liked[0]) : null), pv = ctx.intent === 'postventa';
  if (pv) { if (ctx.city || ctx.cityOut) b.push('Municipio: ' + (ctx.city || ctx.cityOut) + '.') }
  else if (f) b.push('Me interesa ' + f.name + (ctx.size && isBed(f) ? ' en ' + ctx.size.toLowerCase() : '') + '.');
  else if (ctx.need) b.push('Busco ' + NEED_TXT[ctx.need] + (ctx.size ? ', medida ' + ctx.size.toLowerCase() : '') + '.' + (ctx.options.length ? ' Vi: ' + ctx.options.map(id => (byId(id) || {}).name).filter(Boolean).join(', ') + '.' : ''));
  if (!pv) {
    if (ctx.who) b.push('Es ' + WHO_CLI[ctx.who] + '.');
    if (ctx.city || ctx.cityOut) b.push('Estoy en ' + (ctx.city || ctx.cityOut) + '.');
    if (ctx.budget) b.push('Presupuesto: hasta ' + H.money(ctx.budget) + '.');
    if (ctx.date) b.push('Fecha: ' + ctx.date + '.'); else if (ctx.mood === 'urgente') b.push('Lo necesito pronto.');
  }
  const said = ctx.log.filter(x => x[0] === 'c' && x[1].split(' ').length > 2 && !/^\[/.test(x[1])).slice(pv ? -3 : -2).map(x => '"' + x[1].slice(0, 160) + '"');
  if (said.length) b.push('Lo que escribí: ' + said.join(' / '));
  if (H.cart().length) b.push(H.cartText());
  return b.join('\n').slice(0, 900);
}
const waBtn = (txt, label) => '<a class="btn wa sm" target="_blank" rel="noopener" data-wa href="' + H.waLink(txt) + '">' + label + '</a>';
const SCEN_SAVE = k => k === 'espalda' ? 'descanso' : k === 'hola' ? null : k;
function saveLead() {
  if (!H || ctx.turns < 1) return;
  if (H.cat) return persist();   // sin CRM conectado no se arma ninguna ficha del cliente
  const L = H.store.get('rey.leads', []), utm = H.store.get('rey.utm', {}), cart = H.cart(), nq = nextQ();
  let sc = 10 + (ctx.need ? 10 : 0) + (ctx.who || ctx.size ? 10 : 0) + (ctx.budget ? 10 : 0) + (ctx.city ? 10 : 0) + (ctx.liked.length ? 10 : ctx.seen.length ? 5 : 0) + (cart.length ? 15 : 0) + (ctx.phone ? 20 : 0) + (ctx.intent === 'pagar' ? 15 : 0) + (ctx.intent === 'proyecto' ? 10 : 0);
  sc = ctx.optout ? 0 : Math.max(5, Math.min(100, sc));
  // Prioridad (CRM-04): separada del puntaje. 3 = una persona debe responder ya.
  const prio = ctx.optout ? 0 : (ctx.mood === 'frustrado' || ctx.mood === 'queja' || ctx.mood === 'urgente' || ctx.intent === 'asesor' || ctx.intent === 'postventa') ? 3 : (ctx.phone || ctx.intent === 'pagar' || ctx.intent === 'proyecto') ? 2 : 1;
  const stage = ctx.optout ? 'No contactar' : ctx.stageSrv ? ctx.stageSrv : ctx.intent === 'postventa' ? 'Posventa' : ctx.intent === 'pagar' ? 'Listo para pagar' : ctx.phone ? 'Cotizado' : ctx.obj.includes('lo va a pensar') ? 'Seguimiento' : ctx.turns > 1 ? 'Conversando' : 'Nuevo';
  const next = ctx.optout ? 'No contactar: pidió BAJA (no enviar mensajes comerciales)' : ctx.intent === 'postventa' ? 'Servicio al cliente: pedir n.º de pedido y fotos (SLA 5 min)' : ctx.mood === 'frustrado' || ctx.intent === 'asesor' ? 'Asesor humano toma la conversación ya (SLA 5 min)' : ctx.intent === 'proyecto' ? 'Asesor de proyectos: propuesta por volumen' + (ctx.qty ? ' (' + ctx.qty + ' unidades)' : '') + (ctx.phone ? ' por WhatsApp' : '; pedir nombre del negocio y celular') : ctx.mood === 'urgente' ? 'Asesor confirma hoy disponibilidad y fecha de entrega' : ctx.cityOut ? 'Asesor confirma si hay forma de entregar en ' + ctx.cityOut : ctx.intent === 'pagar' ? 'Si no paga en 30 min: plantilla de carrito con el producto exacto' : ctx.obj.includes('lo va a pensar') ? 'Resumen + video del producto en 2 h (dentro de la ventana de 24 h)' : ctx.obj.includes('precio') ? 'Ofrecer cuotas (Addi/Sistecrédito) y combo con 5% en complementos' : ctx.phone ? 'Enviar cotización por WhatsApp y asignar asesor de la sede más cercana' : !ctx.name ? 'Asistente sigue: pedir nombre y entender la necesidad' : nq ? 'Asistente sigue: ' + nq[0].split('?')[0].replace('¿', '') : 'Proponer cierre: link de pago o cotización';
  const names = ids => ids.map(id => (byId(id) || {}).name).filter(Boolean);
  const log = ctx.log.length <= 30 ? ctx.log.slice() : ctx.log.slice(0, 4).concat(ctx.log.slice(-26));
  const lead = { id: ctx.id, name: ctx.name || 'Visitante web', phone: ctx.phone, source: Object.keys(utm).length ? Object.entries(utm).map(([k, v]) => k + '=' + v).join(' · ') : 'Web · chat El Rey', scen: SCEN_SAVE(ctx.scen), need: ctx.need ? NEED_TXT[ctx.need] : null, who: ctx.who ? WHO_TXT[ctx.who] : null, size: ctx.size, budget: ctx.budget || null, city: ctx.city || (ctx.cityOut ? ctx.cityOut + ' (fuera de cobertura)' : null), liked: names(ctx.liked).slice(-4), shown: names(ctx.seen).slice(-4), obj: ctx.obj.slice(), mood: ctx.mood, intent: ctx.intent, biz: ctx.biz || null, qty: ctx.qty, date: ctx.date, optout: ctx.optout, prio, cart: cart.length, stage, score: sc, next, log, at: Date.now() };
  const i = L.findIndex(x => x.id === ctx.id); if (i < 0) L.unshift(lead); else L[i] = lead;
  H.store.set('rey.leads', L.slice(0, 30));
  persist();
}
// La conversación sobrevive a una recarga en la misma pestaña (UI-03). La bandera de dolor no se guarda.
function persist() {
  try {
    const c = Object.assign({}, ctx, { last: ctx.last ? ctx.last.id : null, page: null, pain: undefined });
    sessionStorage.setItem(SS, JSON.stringify({ c, h: el.querySelector('#msgs').innerHTML, ch: el.querySelector('#chips').innerHTML }));
  } catch (e) {}
}
function restore() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SS) || 'null'); if (!s || !s.c || !s.h) return;
    Object.assign(ctx, s.c, { last: s.c.last ? byId(s.c.last) : null, page: null });
    el.querySelector('#msgs').innerHTML = s.h; el.querySelector('#chips').innerHTML = s.ch || ''; setTimeout(scroll, 30);
  } catch (e) {}
}
function sendLead() {
  if (!H.R.site.api || !ctx.phone) return;
  const interes = [ctx.need ? NEED_TXT[ctx.need] : null].concat(ctx.liked.concat(ctx.seen.slice(-2)).filter((x, i, a) => a.indexOf(x) === i).map(id => (byId(id) || {}).name)).filter(Boolean).join(', ');
  try {
    Promise.resolve(H.api('/leads', { sid: sessionStorage.getItem('rey.sid') || '', origen: 'chat', nombre: ctx.name || '', celular: ctx.phone, municipio: ctx.city || ctx.cityOut || '', interes: (ctx.biz ? ctx.biz + ' · ' : '') + interes, consentimientos: [{ finalidad: 'transaccional', otorgado: true, texto_version: H.R.site.legalUpdated }] })).catch(() => {});
  } catch (e) {}
}

/* ───── Banco de situaciones (interno): el cliente no las ve como menú. El bot las reconoce en lo que
   escribe (SC_RE) y responde con empatía + ejemplo hipotético + una sola pregunta. ───── */
const GD = () => byId('colchon-gran-duque');
const SC = {
  hola: { say: 'Hola', ch: [], run: () => { ctx.askName = true; ctx.nameAsked = true; return [['t', 'Hola, soy El Rey, el asesor virtual de Colchones y Muebles El Rey. Estoy aquí para ayudarte a elegir con calma.'], ['t', '¿Con quién tengo el gusto?']] } },
  mudanza: { say: 'Nos entregan el apartamento el 15 y todavía no tenemos ni dónde dormir.', ch: ['Dónde dormir', 'La sala', 'Todo el apartamento', 'Me entregan pronto'], run: () => { ctx.need = null; return [['t', 'Felicitaciones por la casa nueva' + N() + '. Una mudanza tiene muchos frentes; lo primero es resolver dónde dormir desde la primera noche.'], ['t', 'Te pongo un ejemplo (imaginario, pero pasa mucho):' + ex('Una pareja recibe las llaves. Primero resuelve dónde dormir: un Gran Duque doble, que trae la base cama gratis. Ya instalados, eligen con calma la sala para recibir a la familia. Todo con una sola entrega coordinada.')], ['p', GD(), sizeIdx(GD(), 'Doble')], ['t', '¿Qué es lo más urgente para ti: dónde dormir, la sala o el comedor? ' + (ctx.date ? 'Tengo presente la fecha: ' + ctx.date + '.' : 'Si ya tienes la fecha de entrega del apartamento, cuéntamela y la tengo en cuenta.')], ['t', askNameLine()]] } },
  pareja: { say: 'Uno se mueve toda la noche y el otro se despierta con cualquier cosa.', ch: ['Mide 3 x 3 m', 'Mide 3 x 4 m', 'Mejor la doble', 'Cuotas'], run: () => { ctx.need = 'sleep'; ctx.who = 'pareja'; ctx.coupleShown = true; ctx.shownSize = 'Queen'; return [['t', 'Que uno se mueva y el otro se despierte es más común de lo que parece' + N() + ', y afecta el descanso de los dos.'], ['t', 'Te pongo un ejemplo con números:' + ex('En una cama doble (140 cm) cada uno tiene 70 cm: menos que una cama sencilla. En una queen (160) ganan 10 cm cada uno. Muchas veces el problema no es la pareja: es el espacio.')], ['t', 'Para parejas te sugiero el Gran Duque. Los invitamos a visitarnos y probarlo juntos en el almacén: es la mejor forma de tomar la decisión.'], ['p', GD(), sizeIdx(GD(), 'Queen')], ['t', ctx.dims ? scFit(GD(), sizeIdx(GD(), 'Queen'), ctx.dims) : '¿Cuánto mide su habitación? Con eso les digo si les cabe la queen sin quedar apretados.'], ['t', askNameLine()]] } },
  espalda: { say: 'Me levanto más cansado de lo que me acuesto. Ya no sé si es el colchón.', ch: ['Más de 8 años', 'Duermo solo', 'En pareja', '¿Lo puedo probar?'], run: () => { ctx.need = 'sleep'; return [['t', 'Levantarse más cansado de lo que uno se acostó es muy frustrante' + N() + '. Te entiendo.'], ['t', ctx.pain ? HEALTH_NOTE : ''], ['t', 'Te pongo un ejemplo (imaginario, pero muy común):' + ex('Alguien dice "yo duermo bien", pero su colchón tiene nueve años y ya cedió en el centro. Se acuesta en uno firme, se queda callado un minuto y dice: "con razón". El cuerpo se acostumbra a dormir mal sin darse cuenta.')], ['t', 'Si buscas soporte, mira el Gran Duque: sensación de firmeza, doble pillow top y 40 cm de altura.'], ['p', GD(), sizeIdx(GD(), ctx.size)], ['t', '¿Hace cuánto tienes tu colchón actual? ¿Duermes solo o en pareja?'], ['t', askNameLine()]] } },
  regalo: { say: 'Quiero regalar un colchón.', ch: ['Para mis papás', 'Para mi pareja', 'Para mi hijo que se independiza'], run: () => { ctx.need = 'sleep'; return [['t', 'Un colchón es un regalo que se usa todas las noches' + N() + '.'], ['t', '¿Para quién es? Así te ayudo a acertar con la medida sin dañar la sorpresa.'], ['t', askNameLine()]] } },
  papas: { say: 'Quiero darles a mis papás el colchón que se merecen después de tantos años.', ch: ['Doble', 'Queen', 'No sé la medida', 'Viven en Pereira'], run: q => {
    ctx.need = 'sleep'; const one = has(q || '', /mi (mama|mami|madre|papa|papi|padre)\b/) && !has(q || '', /mis papas|mis padres/), mom = has(q || '', /mi (mama|mami|madre)\b/);
    const rel = one ? (mom ? 'tu mamá' : 'tu papá') : 'tus papás', rel3 = one ? (mom ? 'su mamá' : 'su papá') : 'sus papás';
    ctx.who = one ? 'uno' : 'pareja';
    return [['t', 'Es un muy buen regalo' + N() + ': un colchón nuevo se nota desde la primera noche.'], ['t', 'Te pongo un ejemplo (imaginario):' + ex('Una hija vive en Bogotá y ' + rel3 + ' en Dosquebradas. Ella lo elige desde el celular y el asesor coordina la entrega directamente. ' + (one ? 'Su ' + (mom ? 'mamá' : 'papá') + ' estrena' : 'Sus papás estrenan') + ' cama y ella se entera por la foto que le mandan al WhatsApp.')], ['p', GD(), sizeIdx(GD(), 'Doble')], ['t', 'Para no fallar: ¿en qué municipio vive' + (one ? '' : 'n') + ' ' + rel + ' y qué medida tiene su cama? Si no sabes la medida, la confirmamos sin dañar la sorpresa (las fechas de entrega se confirman con el almacén).'], ['t', askNameLine()]];
  } },
  visitas: { say: 'Vienen los suegros y la sala ya no da más.', ch: ['Somos 4', 'Somos 6', 'Apartamento pequeño', 'Ver colores'], run: () => { ctx.need = 'sala'; ctx.who = 'visitas'; return [['t', 'Cuando llegan visitas, la sala es lo primero que se queda corta' + N() + '. La idea es que todos tengan dónde sentarse y, si se quedan, dónde dormir.'], ['t', 'Te pongo un ejemplo (imaginario):' + ex('Una familia recibe a los suegros un fin de semana. Con un sofá cama, la sala sirve de día para conversar y comer juntos, y de noche se convierte en la cama de los invitados. Cero colchones en el piso.')], ['p', byId('sofa-cama')], ['p', byId('sala-boston')], ['t', '¿Cuántas personas se sientan normalmente en tu sala? Y si sabes cuánto mide la pared donde va, mejor.'], ['t', askNameLine()]] } },
  mascotas: { say: 'Tengo dos niños y un perro. Necesito una sala que aguante y se limpie fácil.', ch: ['Ver colores en la foto', 'Hablar con asesor', 'Cuotas'], run: q => {
    const pg = ctx.page && ctx.page.cat === 'salas' ? ctx.page : null, pet = has(q || '', /gat[oa]/) ? 'gato' : has(q || '', /perr[oa]/) ? 'perro' : 'mascota';
    ctx.need = 'sala'; if (has(q || '', /nin|hij/)) ctx.who = 'familia';
    return [['t', 'Con ' + (has(q || '', /nin|hij/) ? 'niños y ' : '') + 'mascotas la sala tiene uso intensivo todos los días' + N() + '. Lo importante es que se vea bien y resista.'], ['t', 'Te pongo un ejemplo (imaginario):' + ex('Una familia elige su sala en un tono que disimula el uso diario, como el gris o el oliva, y le pone una manta al puesto favorito del ' + pet + '. Así la sala se mantiene en buen estado por más tiempo.')]].concat(pg ? [['p', pg]] : [['p', byId('sala-boston')], ['p', byId('sala-roma')]]).concat([['t', 'Para ser claros: si ' + (pg ? 'la tela de la ' + H.esc(pg.name) : 'alguna tela') + ' resiste rasguños o tiene tratamiento antifluidos te lo confirma el asesor con la ficha de la tela; no te lo voy a prometer sin verlo. ¿Qué colores tiene tu espacio? Te ayudo a combinar.'], ['t', askNameLine()]]);
  } },
  cuotas: { say: 'Quiero algo bueno, pero no me lo puedo gastar todo de una vez.', ch: ['Hasta 1 millón', 'Hasta 2 millones', 'No tengo tarjeta'], run: () => { const v = GD().price; return [['t', 'Se puede comprar calidad y cuidar el presupuesto al mismo tiempo' + N() + '.'], ['t', 'Te pongo un ejemplo con números:' + ex('Un Gran Duque doble de ' + H.money(v) + ' a 12 cuotas con tarjeta queda alrededor de ' + cuota(v, 12) + ' al mes, y trae la base cama gratis.')], ['t', 'Si no tienes tarjeta, con Addi o Sistecrédito solicitas el crédito en línea. ¿Qué presupuesto te gustaría manejar? Te muestro lo mejor dentro de ese valor, sin presionarte.'], ['t', askNameLine()]] } },
  hundido: { say: 'Mi colchón tiene como diez años y ya tiene la forma de mi cuerpo.', ch: ['Duermo solo', 'En pareja', '¿Recogen el viejo?', 'Cuotas'], run: () => { ctx.need = 'sleep'; return [['t', 'Después de tantos años de uso diario es normal que un colchón haya perdido soporte' + N() + '.'], ['t', 'Te pongo un ejemplo (imaginario, pero seguro te suena):' + ex('El colchón se va hundiendo tan despacio que uno no lo nota. Hasta que duerme una noche en otro lado, en un hotel o donde un familiar, y se levanta como nuevo. Esa es la señal: no eras tú, era el colchón.')], ['t', 'La buena noticia: hoy el Gran Duque doble trae la base cama gratis, así que renuevas las dos cosas de una.'], ['p', GD(), sizeIdx(GD(), ctx.size || 'Doble')], ['t', ctx.who ? '¿Cuánto mide tu habitación? Te digo cómo te queda.' : '¿Duermes solo o en pareja?'], ['t', askNameLine()]] } },
  primer: { say: 'Es mi primer apartamento y quiero arrancar bien.', ch: ['Hasta 1 millón', 'Apartamento pequeño', 'Cuotas'], run: q => {
    const son = has(q || '', /mi hij[oa]\b/), hija = has(q || '', /mi hija\b/);
    if (son) { ctx.need = 'sleep'; ctx.who = 'uno' }
    return [['t', son ? 'Que ' + (hija ? 'tu hija arranque' : 'tu hijo arranque') + ' bien en esta nueva etapa vale la pena' + N() + ': dormir bien ayuda a rendir en el estudio.' : 'Arrancar en un espacio nuevo es el mejor momento para elegir bien' + N() + '.'], ['t', 'Te pongo un ejemplo (imaginario):' + ex(son ? 'Muchos papás empiezan por lo que se usa todas las noches: un colchón doble que aguante varios años y quepa en una habitación pequeña o en un apartaestudio.' : 'Alguien que estrena apartaestudio empieza por lo que usa todos los días: un buen colchón. La sala llega después, y si el espacio es pequeño, un sofá cama hace doble turno para cuando llegan los amigos.')], ['p', GD(), sizeIdx(GD(), 'Doble')], ['p', son ? byId('colchon-imperio') : byId('sofa-cama')], ['t', '¿Qué presupuesto quieres cuidar para empezar? Lo armamos por partes, sin afán.'], ['t', askNameLine()]];
  } },
  bebe: { say: 'Viene un bebé en camino y queremos organizar la habitación.', ch: ['Doble', 'Queen', 'Hablar con asesor'], run: () => { ctx.need = 'sleep'; ctx.who = 'familia'; return [['t', 'Felicitaciones' + N() + '.'], ['t', 'Para ser claros: en esta página no tenemos cunas; si hay en el almacén, te lo confirma el asesor.'], ['t', 'Te pongo un ejemplo (imaginario):' + ex('Muchas familias descubren a los pocos meses que el bebé termina en la cama de los papás a las 3 a. m. Por eso algunas aprovechan y pasan de doble a queen: ese espacio extra se agradece.')], ['p', GD(), sizeIdx(GD(), 'Queen')], ['t', '¿Cuánto mide la habitación? Así te digo si cabe una medida más grande.']] } }
};
const SC_RE = [['papas', /mis papas|mis padres|para mi (mama|papa|madre|padre)\b|a mi (mama|papa|madre|padre)\b/], ['regalo', /regalo|regalar|aguinaldo/], ['mudanza', /mudanza|me mudo|nos mudamos|trasteo|casa nueva|apartamento nuevo|estreno (casa|apartamento)|me entregan el apartamento|nos entregan/], ['pareja', /recien casad|nos casamos|me case|se mueve mucho|se mueve toda|ronca|me despierta|nos despertamos/], ['mascotas', /perro|gato|mascota|se ensucia|antifluid|ninos pequenos/], ['hundido', /hundid|ya tiene (la )?forma|se le salen los resortes|resortes salidos|tiene (\d+|ocho|nueve|diez|doce|quince) anos|mas de (\d+|ocho|diez) anos|de (\d+|ocho|nueve|diez|doce|quince) anos/], ['visitas', /llegan (las )?visitas|vienen (mis|los) (suegros|papas|familiares|primos)|novena|vienen a quedarse/], ['primer', /primer apartamento|me independic|se independiza|vivo sol[oa] por primera|estudiante|universidad/], ['bebe', /\bbebe\b|embarazad|cuna/], ['espalda', /me levanto (mas |muy )?cansad|amanezco (cansad|con dolor|adolorid)|me levanto con dolor|dolor de espalda|me duele la espalda|no descanso|duermo mal/], ['cuotas', /no me lo puedo gastar|pagar de a poco|pagar por partes|no (lo )?puedo pagar de (una|contado)|no tengo (toda )?la plata|a cuotas sin tarjeta|algo bueno pero (barato|economico)/]];

/* ───── Expresiones de intención ───── */
const YES = /^ (si|sii+|sip|claro|claro que si|dale|ok|okay|oki|listo|de una|bueno|va|hagale|hagamosle|perfecto|por favor|porfa|si por favor|si porfa|si senor|si senora|si dale|si claro|ok dale|dale pues|bueno dale|me parece|👍|👌|🙌) $/;
const NO = /^ (no|nop|nope|no gracias|ahora no|despues|mas tarde|todavia no|aun no) $/;
const PHRE = /(?:\+?57[\s.-]*)?\b(3\d{2})[\s.-]*(\d{3})[\s.-]*(\d{2})[\s.-]*(\d{2})\b/;
const NEGO = /(me |nos )?(haces|hacen|das|dan) (un |algun )?descuento|(hay|tienen|tiene|algun) descuento|dejan (mas )?barat|rebaj|descuento adicional|negoci|me la dejan|me lo dejan|ultimo precio|precio especial para mi|regatear|lo dejan en|la dejan en/;
const PRICE_RE = /precio|cuanto (vale|valen|cuesta|cuestan|sale|salen|queda|me sale|me queda)|que valor|el valor|valor de|cuanto es /;
const ASESOR_RE = /hablar con (alguien|una persona|un humano|alguien real|un asesor|una asesora|asesor|un vendedor|una vendedora)|\basesor|\basesora|\bagente\b|operador|\bhumano\b|persona real|con una persona|\bllam(ar|enme|ame|eme|en)\b|me pueden llamar|vendedor/;
const PEDIR = /(hacer|hago|hace|armar|armo|enviar|envio|mandar|mando|terminar|confirmar|revisar|ver) (el |un |mi )?pedido/;   // comprar, no reclamar
const POST_STRONG = /\b(compre|les compre|me (llego|entregaron|vendieron)|mi pedido|el pedido|numero de pedido|n de pedido|(mi|numero de|tengo la|con la) factura|reclamo|queja|hacer valer la garantia|valer la garantia|garantia de mi|llego (roto|rota|danad[oa]|manchad[oa]|incomplet[oa]|mal)|no (me )?ha llegado|no me han entregado|nadie me responde|no me responden|no me han respondido|no me contestan)\b/;
const POST_WEAK = /\bse (hundio|dano|rompio|desfondo|mancho)\b/;
const MONTHS = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre';

/* ───── Respuesta principal ───── */
function reply(raw) {
  raw = String(raw); tag('texto'); const missBefore = ctx.miss || 0; ctx.miss = 0; ctx.missPrev = missBefore;
  const q0 = norm(raw);
  // 1. BAJA: primera regla, siempre (Ley 1581 y políticas de WhatsApp)
  if (OPTOUT.test(q0)) {
    tag('baja'); ctx.optout = true; ctx.yes = null; ctx.await = null;
    const co = H.store.get('rey.co', {}); H.store.set('rey.co', { ...co, optin: false });
    return bot([['t', H.cat ? 'Listo. Este chat no guarda tu número ni te escribe. Si ya le habías escrito a El Rey por WhatsApp, responde BAJA en esa conversación.' : 'Listo. No te volveremos a escribir con mensajes comerciales. Si quieres retomar, aquí estoy.']], []);
  }
  const PH = raw.match(PHRE), phD = PH ? PH.slice(1).join('') : null;
  let rawR = PH ? raw.replace(PH[0], ' ') : raw;
  // 2. Sí o no a la última pregunta del bot (BOT-01)
  const pend = ctx.yes; ctx.yes = null;
  if (!PH && ctx.await !== 'phone' && pend) {
    if (YES.test(q0)) { tag('si'); return reply(pend) }
    if (NO.test(q0)) { tag('no'); const nq = nextQ(); return bot([['t', 'Listo' + N() + '. ' + (nq ? nq[0] : '¿Qué más te gustaría saber?')]], nq ? nq[1] : ['Medidas', 'Envío', 'Cuotas']) }
  }
  // 2b. Respuesta a "¿Con quién tengo el gusto?": cualquier forma natural de decir el nombre
  if (!PH && (ctx.slot === 'name' || (!ctx.name && /^ (con|habla|aqui|aca|te habla|le habla) [a-z]+( [a-z]+)? $/.test(q0) && !has(q0, / (mi|tu|su|el|la|los|las|un|una) /)))) { const nm = nameAnswer(rawR); if (nm) rawR = 'me llamo ' + nm.name + (nm.rest ? '. ' + nm.rest : '') }
  // 3. Nombre (se quita del texto para que el apellido no se lea como producto, comedor o municipio)
  const refused = has(q0, NONAME);
  const nmr = refused ? null : nameOf(rawR, !!PH || ctx.await === 'phone');
  if (nmr) rawR = rawR.replace(nmr.phrase, ' ');
  const q = norm(rawR);
  const nego = has(q, NEGO);
  const found = { p: productOf(q) || ordinal(q), cat: catOf(q), size: sizeOf(q), who: whoOf(q), budget: (PH || ctx.await === 'phone' || nego) ? null : budgetOf(q), dims: dimsOf(q), city: cityOf(q), out: null, dept: null };
  if (!found.city) { found.out = outOf(q); if (!found.out) found.dept = deptOf(q) }
  if (found.size) ctx.size = found.size; if (found.who) ctx.who = found.who; if (found.budget) ctx.budget = found.budget; if (found.dims) ctx.dims = found.dims;
  if (found.city) { ctx.city = found.city; ctx.cityOut = null; ctx.dept = null } else if (found.out) ctx.cityOut = found.out; else if (found.dept) ctx.dept = found.dept;
  const qty = q.match(/(\d+)\s*(habitaciones|cuartos|camas|alcobas|colchones|unidades|apartamentos|cabanas)/); if (qty && +qty[1] >= 2) ctx.qty = +qty[1];
  const dt = q.match(new RegExp('(\\d{1,2}) de (' + MONTHS + ')')); if (dt) ctx.date = dt[1] + ' de ' + dt[2];
  if (nmr) { ctx.name = nmr.name; ctx.askName = false }
  if (found.p) { ctx.last = found.p; ctx.need = group(found.p); like(found.p.id) }
  else if (found.cat) { if (ctx.last && group(ctx.last) !== found.cat) ctx.last = null; ctx.need = found.cat }
  const p = focus(), rc = recap(found), pre = rc ? [['t', rc]] : [];
  if (nmr && plain(q).length > 2) pre.unshift(['t', 'Un gusto, ' + H.esc(nmr.name) + '.']);
  // Repetir la misma respuesta parece un contestador: si se repite, se avanza (BOT-13)
  const say = (parts, ch) => {
    parts = parts.filter(x => x && x[1] !== '' && x[1] != null);
    const ids = parts.filter(x => x[0] === 'p').map(x => x[1].id + ':' + (x[2] ?? x[1].defSize ?? 0)).join(','), texts = parts.filter(x => x[0] === 't').map(x => plain(x[1]));
    const sig = ids || texts.join('|');
    if (sig && sig === ctx.lastSig) {
      const fresh = parts.filter(x => x[0] === 't' && !ctx.lastTexts.includes(plain(x[1])) && !/:\s*$/.test(plain(x[1])));
      const asks = fresh.some(x => /\?/.test(plain(x[1]))), nx = asks ? [null, ch] : step();
      ctx.lastSig = null; ctx.lastTexts = [];
      const lead = ids ? 'Las opciones de arriba siguen siendo las que mejor encajan con lo que me cuentas.' : 'Para no repetirte lo mismo' + N() + ':';
      const isQ = x => /\?/.test(plain(x[1]));
      return bot(asks ? pre.concat(fresh.filter(x => !isQ(x)), [['t', lead]], fresh.filter(isQ)) : pre.concat(fresh, [['t', lead + ' ' + nx[0]]]), nx[1]);
    }
    ctx.lastSig = sig; ctx.lastTexts = texts;
    return bot(pre.concat(parts), ch);
  };
  const askWhich = topic => say([['t', '¿De cuál producto te cuento ' + topic + '? Dime el nombre (por ejemplo Gran Duque, Venecia, Orión) o ábrelo en la tienda y te respondo con su ficha.']], ['Gran Duque', 'Sala Venecia', 'Comedor Orión']);
  const handoff = (intro, label) => { ctx.intent = ctx.intent === 'postventa' ? 'postventa' : 'asesor'; return say([['t', intro], ['h', waBtn(brief(), label || 'Abrir WhatsApp con mi consulta')]], ['Seguir aquí']) };

  const postNew = has(q, POST_STRONG) && !has(q, PEDIR);
  // Una queja no convierte en reclamo todo lo que el cliente pregunte después.
  const postCont = ctx.intent === 'postventa' && !postNew && !found.p && !found.cat && !found.city && !kindOf(q) && !has(q, PEDIR) && !has(q, /quiero (comprar|ver|un|una)|busco|seguir aqui|sigamos aqui|gracias|chao|adios|hasta luego|estafa|confia|pagar|pago|cuota|promo|envio|regal|mudo|mudanza|horario|donde (estan|quedan)|color|precio|cuanto (vale|cuesta)|carrito|asesor|persona/);
  // Va primero: la verdad sobre quién responde no depende del tema de la conversación.
  if (has(q, /eres (un |una )?(robot|bot|humana|humano|persona|real|maquina|ia\b)|hablo con (un |una )?(robot|bot|persona|humano|maquina)|eres de verdad|inteligencia artificial|eres virtual/)) { tag('robot'); return say([['t', 'Te respondo con la verdad' + N() + ': soy El Rey, el asesor <b>virtual</b> de la tienda. No soy una persona, pero conozco los productos, precios y condiciones reales de la tienda.'], ['t', 'Y cuando quieras, te paso con alguien del almacén con todo lo que hablamos escrito.']], ['Hablar con asesor', 'Seguir aquí']) }
  if (has(q, /fotos? (son |es )?(real|reales|verdader)|son (fotos )?reales|es real la foto|fotos? (hech|cread|editad|generad)/)) { tag('fotos'); return say([['t', 'Las fotos salen de los productos que maneja El Rey. En muchas limpiamos el fondo con edición digital, y donde puedes cambiar el color, el tono de la tela está ajustado como referencia.'], ['t', 'Si quieres verlo tal cual, pídele al asesor una foto o un video, o visítanos en Cerritos o en Cartago.']], ['Hablar con asesor', 'Cómo llegar']) }
  if (has(q, /factura(cion)? electronica|(dan|emiten|entregan|expiden|hacen) factura/)) { tag('factura'); return say([['t', 'La facturación te la confirma el asesor. Si necesitas la factura a nombre de una empresa, díselo desde el principio.']], ['Hablar con asesor', 'Seguir aquí']) }
  // Tipos de producto sin nombre propio (espaldares, tocadores, sillas de barra, mesas)
  const kd = !postNew && (ctx.intent !== 'proyecto' || ctx.projSent) && kindOf(q);
  if (kd && (!found.p || /^(cama-gran-duque-lujo|set-puff-mesa)$/.test(found.p.id))) {
    const l = P().filter(kd[1]);
    if (l.length) { tag('tipo ' + kd[2]); ctx.need = kd[3]; ctx.last = l.length === 1 ? l[0] : null; return say([['t', 'Esto es lo que tenemos en ' + kd[2] + ':'], ...l.slice(0, 3).map(x => ['p', x]), ['t', l.length > 3 ? 'Son ' + l.length + ' en total: los ves todos en la tienda, con el filtro de categoría.' : '']], ['Pedir cotización', 'Envío', 'Hablar con asesor']) }
  }
  // Modo catálogo: no se piden ni se guardan celulares, y ningún mensaje promete que alguien va a escribir.
  const catWa = (parts, txt, label, ch) => { ctx.await = null; return say(parts.concat([['h', waBtn(txt, label)]]), ch || ['Seguir aquí']) };
  if (H.cat) {
    // Venta apagada: pedir, comprar o cotizar abre WhatsApp con el producto que se está viendo (o con el resumen de la charla)
    if (H.vit && !postNew && !postCont && ctx.intent !== 'proyecto' && !has(q, /pensar|pienso|como (se )?(compr|pid|hago|hacer)/) && has(q, /^ ?(pedir|pedirlo|pedirla|hacer pedido) ?$|(quiero|puedo|como) pedir(lo|la)|pedir por whatsapp|pagar ahora|hacer (mi|un) pedido|finalizar compra|ir a pagar|quiero pagar|comprar ya|quiero comprarl|\blo quiero\b|\bla quiero\b|me lo llevo|me la llevo|listo compro|ver carrito|mi carrito/)) {
      tag('pedido'); const it = p || ctx.last || ctx.page;
      if (it) { const si = sizeIdx(it, isBed(it) ? ctx.size : null); like(it.id); return catWa([['t', 'Listo' + N() + '. El mensaje ya va escrito con <b>' + H.esc(it.name) + '</b>. Envíalo y un asesor te confirma ' + (isRefSize(it, si) ? 'precio, ' : '') + 'disponibilidad y entrega.']], quote(it, si), 'Pedir por WhatsApp', isBed(it) ? ['Medidas', 'Envío', 'Seguir aquí'] : ['Envío', 'Seguir aquí']) }
      if (ctx.need || ctx.options.length) return catWa([['t', 'Con gusto' + N() + '. Este es el resumen. Envíaselo a un asesor y te responde con precio, disponibilidad y entrega.'], ['h', summary()]], brief(), 'Pedir por WhatsApp');
      return say([['t', 'Primero elijamos tu producto. ¿Buscas colchón, sala o comedor?']], ['Quiero un colchón', 'Busco sala', 'Comedor']);
    }
    const post = postNew || postCont || has(q, POST_WEAK), proy = ctx.intent === 'proyecto' || has(q, /proyecto|hotel|hostal|airbnb|negocio|oficina|por volumen|al por mayor/);
    ctx.await = null;
    if (PH || (has(q0, /(mi )?(numero|celular|cel|whatsapp|telefono|tel) (es|seria)|llamame|llamenme|escribeme|escribanme|me pueden llamar/) && raw.replace(/\D/g, '').length >= 7)) { tag('celular'); return catWa([['t', 'Gracias' + N() + ', no hace falta que me des tu número: este chat no lo guarda. Si le escribes a un asesor con este botón, te responde ahí mismo.']], brief(), 'Escribirle a un asesor') }
    if (!post) {
      if (has(q, /cotizacion|cotizar|enviame|mandame|me lo mandas|me la mandas|enviarme|por whatsapp el resumen/) && !(proy && ctx.projTurns < 1)) { tag('cotizacion'); if (!ctx.intent) ctx.intent = 'cotizacion'; return catWa([['t', 'Con gusto' + N() + '. Este es el resumen. Envíaselo a un asesor y te responde con precio, disponibilidad y entrega.'], ['h', summary()]], brief(), 'Pedir cotización por WhatsApp') }
      if (has(q, /como compro|como (puedo|podria|se puede) (pedir|comprar|hacer (el |un |mi )?pedido)|como (hago|hacer|se hace|envio|mando) (el |un |mi )?pedido|como (se )?(compra|comprar|pido)/)) { tag('como comprar'); return say(H.vit ? [['t', 'Es sencillo: eliges el producto y la medida o el color, tocas el botón de WhatsApp y el mensaje sale escrito. Un asesor te confirma precio, disponibilidad, entrega y forma de pago.'], ['t', 'Por ahora la página no recibe pagos. Si prefieres verlos primero, te esperamos en Cerritos o en Cartago.']] : [['t', 'Es sencillo: agregas al carrito lo que te gusta, eliges tu municipio y envías el pedido por WhatsApp. Un asesor confirma disponibilidad, entrega y forma de pago.'], ['t', 'Los productos con precio por confirmar se cotizan desde su ficha. Y si prefieres verlos primero, te esperamos en Cerritos o en Cartago.']], ['Hacer mi pedido', 'Cómo llegar', 'Hablar con asesor']) }
      if (has(q, /contra ?entrega|pago al recibir|pagar (al recibir|cuando llegue|cuando me llegue)|efectivo|cuota|credito|addi|sistecredito|financ|\bpse\b|nequi|tarjeta|\bpagos?\b|como pago|medios de pago|formas? de pago|no me lo puedo gastar|pagar de a poco|pagar por partes/)) { tag('pagos'); const cod = has(q, /contra ?entrega|al recibir|cuando (me )?llegue|efectivo/), cu = has(q, /cuota|credito|addi|sistecredito|financ|de a poco|por partes|gastar/); return catWa([['t', cod ? 'Si se puede pagar al recibir, o en efectivo, te lo confirma el asesor antes de cerrar el pedido. Prefiero no prometértelo sin verificarlo.' : cu ? 'Las opciones de pago a cuotas te las confirma el asesor. No te voy a dar un valor de cuota que no tengo verificado.' : 'Los medios de pago te los confirma el asesor. Esta página no recibe pagos ni pide datos de tu tarjeta.'], ['t', 'Si quieres, pregúntale de una vez:']], brief(cod ? 'Hola El Rey, ¿puedo pagar al recibir o en efectivo?' : cu ? 'Hola El Rey, ¿qué opciones de pago a cuotas tienen?' : 'Hola El Rey, ¿qué medios de pago tienen?'), 'Preguntar por WhatsApp', ['Hacer mi pedido', 'Seguir aquí']) }
      if (has(q, /pagar ahora|hacer mi pedido|finalizar compra|ir a pagar|quiero pagar|comprar ya|\blo quiero\b|\bla quiero\b|me lo llevo|me la llevo|listo compro/) && !has(q, /pensar|pienso/)) {
        tag('pedido');
        if (!H.cart().length && p) { const si = sizeIdx(p, isBed(p) ? ctx.size : null); if (isRefSize(p, si)) return catWa([['t', '<b>' + H.esc(p.name) + '</b>' + (p.sizes.length > 1 ? ' en ' + H.esc(p.sizes[si].l) : '') + ' tiene precio por confirmar. Te lo cotiza un asesor por WhatsApp.']], quote(p, si), 'Cotizar por WhatsApp', ['Medidas', 'Seguir aquí']); H.addToCart(p.id, si, null, 1, 0, true); like(p.id) }
        if (!H.cart().length) return say([['t', 'Primero elijamos tu producto. ¿Buscas colchón, cama o sala?']], ['Quiero un colchón', 'Busco sala', 'Comedor']);
        ctx.intent = 'pagar'; H.go(H.url('checkout/'));
        return say([['t', 'Te llevé a tu pedido' + N() + '. Revisa los productos, elige tu municipio y envíalo por WhatsApp. El asesor confirma disponibilidad, entrega y forma de pago.']], ['¿Cuándo me llega?', 'Envío', 'Hablar con asesor']);
      }
      if (has(q, /ver carrito|mi carrito/)) { H.openCart(); return say([['t', 'Ahí tienes tu carrito. Cuando estés listo, lo envías por WhatsApp.']], ['Hacer mi pedido', 'Envío']) }
      if (has(q, /armar combo|\bcombo\b/)) { tag('combo'); const base = p || GD(), c = (base.combo || []).map(byId).filter(Boolean).slice(0, 2); return say([['t', 'Con <b>' + H.esc(base.name) + '</b> combinan estos. Si quieres llevar varios, el asesor te cotiza el conjunto:'], ...c.map(x => ['p', x])], ['Pedir cotización', 'Hacer mi pedido']) }
      if (nego && proy) { tag('negociacion'); return catWa([['t', 'Para proyectos, el descuento por volumen lo define el asesor en la cotización, según las cantidades. No te puedo dar un porcentaje desde aquí.']], brief('Hola El Rey, ¿qué descuento por volumen manejan?'), 'Preguntar por WhatsApp', ['Ver productos para proyectos', 'Seguir aquí']) }
      if (nego) { tag('negociacion'); const it = p || GD(), si = sizeIdx(it, isBed(it) ? ctx.size : null); return catWa([['t', 'Te entiendo, a todos nos gusta un mejor precio. ' + (isRefSize(it, si) ? '<b>' + H.esc(it.name) + '</b> tiene precio por confirmar.' : '<b>' + H.esc(it.name) + '</b> está en ' + priceOf(it, si) + (it.promo ? ' y ya es precio de promoción.' : '.')) + ' No te puedo prometer una rebaja desde aquí; eso lo ves directamente con el asesor.']], brief(), 'Hablar con un asesor', ['Envío', 'Seguir aquí']) }
      if (has(q, /confia|confiable|estafa|es seguro|seguro pagar|fraude|es real|legal|no confio|miedo|por internet|en linea es seguro|me roban/)) { tag('confianza'); const r = H.R.reviews; return say([['t', 'Pregunta muy válida. Somos <b>El Rey</b>, con almacén en la <b>vía Cerritos–Pereira, antes del Hotel Sonesta</b>, y en <b>Cartago, carrera 6 con calle 11</b>. Puedes visitarnos y ver los productos antes de comprar.'], ['t', '🔒 Esta página no recibe pagos ni pide datos de tu tarjeta. La compra se confirma con un asesor, y si compras a distancia tienes <b>5 días hábiles de retracto</b> (Ley 1480).'], ['t', '⭐ En Google nos dicen: <i>"' + H.esc(r[4].t) + '"</i> y <i>"' + H.esc(r[1].t) + '"</i>.']], ['Cómo llegar', 'Hablar con asesor', '¿Cómo compro?']) }
      if (has(q, /cuando (me |le |nos |les )?(llega|llegaria|llegan|entregan|entregarian|despachan|traen)|en cuantos dias|cuantos dias|cuanto (se )?(demora|tarda)|demora|tarda|en cuanto tiempo|tiempo de entrega|para cuando|que dia llega|la entrega/) || moodOf(q) === 'urgente') { tag('tiempo de entrega'); if (moodOf(q) === 'urgente') ctx.mood = 'urgente'; return catWa([['t', 'El día y la franja los acuerdas con el asesor, según tu municipio y la disponibilidad. No te voy a dar una fecha que no tengo verificada.'], ['t', ctx.city ? 'A ' + ctx.city + ' el envío ' + (free(ctx.city) ? 'es gratis.' : 'cuesta ' + H.money(H.R.ship.fee) + '.') : '']], brief('Hola El Rey, quiero saber en cuánto tiempo me llega un pedido' + (ctx.city ? ' a ' + ctx.city : '') + '.'), 'Preguntar la fecha por WhatsApp', ctx.city ? ['Hacer mi pedido', 'Seguir aquí'] : ['Pereira', 'Dosquebradas', 'Cartago', 'Armenia']) }
      if (has(q, /lo pienso|lo voy a pensar|pensarlo|quiero pensar|pensar(lo)? bien|luego miro|mas tarde|otro dia|consultarlo|hablarlo con|preguntarle a mi|mi pareja decide|no estoy segur|no se todavia|lo hablo/)) { tag('lo va a pensar'); return say([['t', 'Claro que sí. Las decisiones del hogar se toman con calma.'], ['t', (H.vit ? 'Esta conversación queda guardada' : 'Tu carrito y esta conversación quedan guardados') + ' en este navegador. Si quieren verlos en persona, los esperamos en Cerritos o en Cartago.'], ['t', '¿Hay una duda que te frene: la medida, la entrega o los medios de pago?']], ['La medida', 'La entrega', 'Medios de pago']) }
      if (has(q, /retracto|devolu|devolver|cambio|cambiarlo|arrepient|no me gusta/)) { tag('retracto'); return say([['t', 'Si compras a distancia, por ejemplo por WhatsApp, tienes <b>derecho de retracto de 5 días hábiles</b> desde la entrega para devolver el producto sin usar (Ley 1480 de 2011).'], ['t', 'Las condiciones de cambio por otros motivos pregúntaselas al asesor antes de comprar.']], ['Garantía', 'Hablar con asesor', 'Seguir aquí']) }
      if (has(q, /arman|armado|instala|subir|escalera|ascensor|piso alto|apartamento alto/)) return say([['t', 'Buena pregunta. Cuéntale al asesor en qué <b>piso</b> vives y si hay <b>ascensor</b>. Él te confirma si la entrega incluye subirlo o armarlo; prefiero no prometerte algo que no tengo verificado.']], ['Hablar con asesor', 'Envío']);
      if (has(q, /caro|costoso|mucha plata|no me alcanza/) && found.budget == null && p && p.sizes.every(s => s.ref)) { tag('precio'); return catWa([['t', 'El precio de <b>' + H.esc(p.name) + '</b> está por confirmar. Un asesor te dice el valor de hoy y si hay una opción más económica.']], quote(p, sizeIdx(p, null)), 'Preguntar el precio por WhatsApp', ['Seguir aquí']) }
      // Proyecto: la propuesta se ofrece una vez; después el chat vuelve a responder lo que le pregunten.
      const otroTema = has(q, /envio|domicilio|garantia|color|\btelas?\b|medida|cuanto mide|material|incluye|retracto|devol|direccion|ubicad|horario|tienda fisica|almacen|dolor|duele|fotos?\b|cuidado/);
      if (ctx.intent === 'proyecto' && !otroTema && (has(q, PRICE_RE) || (ctx.projTurns >= 1 && !ctx.projSent) || has(q, /propuesta|unidades|cantidad|habitaciones|proyecto/))) { tag('proyecto'); ctx.projSent = true; return catWa([['t', 'Perfecto' + N() + '. La propuesta la prepara un asesor por escrito, con productos, cantidades y entrega. Envíale este mensaje para que empiece con tus datos:'], ['h', summary()]], brief(), 'Enviar mi proyecto por WhatsApp', ['Ver productos para proyectos', 'Seguir aquí']) }
      if (has(q, /(mas barato|mas economico|algo (mas )?(economico|barato))/) && !found.cat && ctx.need && ctx.need !== 'sleep') { tag('mas barato'); return catWa([['t', 'Los precios de ' + (ctx.need === 'comedor' ? 'los comedores' : 'las salas') + ' están por confirmar. Un asesor te dice cuál es la opción más económica hoy.']], brief('Hola El Rey, ¿cuál es ' + (ctx.need === 'comedor' ? 'el comedor' : 'la sala') + ' más económica que tienen?'), 'Preguntar por WhatsApp') }
    }
  }

  // 4. Celular: en cualquier mensaje, antes de leer presupuestos (BOT-02)
  if (PH) {
    tag('celular');
    if (ctx.phone === phD) return say([['t', 'Ya tengo anotado el •••' + phD.slice(-4) + N() + '. ' + (H.preview ? 'En la versión real te escribimos por ahí.' : 'Te escribimos por WhatsApp desde la línea de El Rey.')]], ['Pagar ahora', 'Seguir aquí']);
    ctx.phone = phD; ctx.await = null; ctx.intent = ctx.intent || 'cotizacion';
    if (ctx.intent === 'proyecto' && !ctx.biz) { const b = rawR.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9&.' -]/g, ' ').replace(/\b(mi|el|numero|celular|cel|es|y|mi negocio es|se llama)\b/gi, ' ').replace(/\s+/g, ' ').trim(); if (b.length >= 3) ctx.biz = b.slice(0, 60) }
    const f = ctx.last || ctx.page; if (f) like(f.id);
    const co = H.store.get('rey.co', {}); H.store.set('rey.co', { ...co, nombre: co.nombre || ctx.name || '', cel: phD, optin: true, mun: co.mun || ctx.city || '' });
    H.track('Lead', { name: 'Cotización por WhatsApp desde el chat' });
    sendLead(); ctx.leadSent = !!ctx.name;
    const needName = !ctx.name; if (needName) { ctx.askName = true; ctx.nameAsked = true }
    return say([['t', 'Listo' + N() + '. Quedó anotado el •••' + phD.slice(-4) + '. Solo lo usamos para tu cotización y tu compra; si algún día escribes BAJA, no te volvemos a escribir.'], ['h', summary()],
      ['t', H.preview ? 'En la versión real te llegaría ahora mismo la cotización a tu WhatsApp desde la línea principal de El Rey, con fotos, precios y el link de pago. Un asesor de la sede más cercana la revisa y te escribe si hace falta algo.' : 'Te escribimos por WhatsApp desde la línea de El Rey con tu cotización.'],
      H.preview ? ['h', '<a class="btn sm dark" href="' + H.url('crm/') + '#chat-leads" data-bgo>Ver mi ficha en el CRM (demo) →</a>'] : null,
      needName ? ['t', '¿A nombre de quién la preparo?'] : null].filter(Boolean), needName ? [] : ['Pagar ahora', 'Seguir aquí']);
  }
  if (ctx.await === 'phone') {
    const d = raw.replace(/\D/g, '');
    if (has(q0, /prefiero no|no gracias|no quiero|mejor no|ahora no/)) { ctx.await = null; tag('sin celular'); return say([['t', 'Sin problema' + N() + '. Te dejo el resumen aquí mismo para que lo tengas a mano:'], ['h', summary()]], ['Pagar ahora', 'Seguir aquí']) }
    if (d.length >= 7) { tag('celular invalido'); return say([['t', 'Ese número no parece válido. Debe tener 10 dígitos y empezar por 3, por ejemplo 310 123 4567. ¿Me lo confirmas?']], ['Prefiero no darlo']) }
    if (nmr && plain(q).length <= 2) { tag('nombre'); return bot([['t', 'Gracias, ' + H.esc(nmr.name) + '. ¿Y a qué celular te la mando? (10 dígitos, empieza por 3)']], ['Prefiero no darlo']) }
    ctx.await = null;
  }
  if (has(q0, /(mi )?(numero|celular|cel|whatsapp|telefono|tel) (es|seria)|llamame|llamenme|escribeme|escribanme|me pueden llamar/) && raw.replace(/\D/g, '').length >= 7) {
    tag('celular invalido'); ctx.await = 'phone';
    return say([['t', 'Ese número no parece válido. Debe tener 10 dígitos y empezar por 3, por ejemplo 310 123 4567. ¿Me lo confirmas?']], ['Prefiero no darlo']);
  }
  // Nombre recibido
  if (nmr && restOf(q, found.city).length < 3) {
    tag('nombre');
    if (ctx.phone && !ctx.leadSent) { sendLead(); ctx.leadSent = true; return say([['t', 'Gracias, ' + H.esc(nmr.name) + '. Ya quedó tu cotización a tu nombre.']], ['Pagar ahora', 'Seguir aquí']) }
    const nq = nextQ(), cityAck = found.city ? (free(found.city) ? ' Anoté ' + found.city + ': allá el envío es gratis.' : ' Anoté ' + found.city + ': el envío allá cuesta ' + H.money(H.R.ship.fee) + '.') : '';
    pre.length = 0;
    return say([['t', vary(['Un gusto, ' + H.esc(nmr.name) + '.', 'Mucho gusto, ' + H.esc(nmr.name) + '.', 'Un gusto atenderte, ' + H.esc(nmr.name) + '.']) + cityAck], ['t', ctx.scen || ctx.need || ctx.intent ? (nq ? nq[0] : step()[0]) : 'Cuéntame, ¿qué te trae por aquí? Puede ser tu descanso, la sala o el comedor; lo que me cuentes me ayuda a recomendarte mejor.']], ctx.scen || ctx.need || ctx.intent ? (nq ? nq[1] : step()[1]) : ['Quiero un colchón', 'Busco sala', 'Comedor']);
  }
  if (!nmr && ctx.askName === true && !has(q0, /^ (hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|hey|ola|holi) $/)) ctx.askName = false;
  if (refused) { tag('sin nombre'); ctx.askName = 'no'; const nq = nextQ(); return say([['t', 'Sin problema, no hace falta.'], ['t', nq ? nq[0] : '¿En qué te ayudo?']], nq ? nq[1] : ['Quiero un colchón', 'Busco sala']) }

  // 5. Posventa y quejas: no se responden con venta (BOT-04)
  if (postNew || (has(q, POST_WEAK) && (ctx.intent === 'postventa' || has(q, /compr|garantia|pedido|hace (\d+|un|una|dos|tres) (dias|semanas|meses|mes)/))) || postCont) {
    tag('posventa'); const again = ctx.intent === 'postventa'; ctx.intent = 'postventa'; ctx.mood = 'queja';
    const txt = brief('Hola El Rey, necesito ayuda con una compra' + (ctx.name ? ' (soy ' + ctx.name + ')' : '') + '.');
    if (again) return say([['t', 'Anotado' + N() + '. Lo agregué a tu caso para servicio al cliente.'], ['t', has(q, /nadie me responde|no me responden|no me contestan|no me han respondido/) ? 'Lamento que no te hayan respondido. Con este botón el caso llega completo a servicio al cliente; si tienes el número de pedido o la factura, inclúyelo. Si prefieres, también te atienden en persona en los almacenes de Cerritos y Cartago.' : 'Si tienes a mano el número de pedido o la factura y fotos, envíalas en el mismo chat de WhatsApp.'], ['h', waBtn(txt, 'Enviar mi caso a servicio al cliente')]], ['Seguir aquí']);
    return say([['t', 'Gracias por contarnos' + N() + ', y lamento lo que pasó. Vamos a ayudarte a resolverlo: esto lo atiende directamente servicio al cliente.'], ['t', 'Te dejo el caso escrito para que no repitas nada. Si tienes a mano el número de pedido o la factura y fotos, envíalas en el mismo chat.'], ['h', waBtn(txt, 'Hablar con servicio al cliente')]], ['Seguir aquí']);
  }
  // 6. Sí suelto, sin pregunta pendiente: se avanza, no se responde "no sé"
  if (YES.test(q0) || /^ [^\w\s]+ $/.test(q0)) { tag('si'); const nx = step(); return say([['t', nx[0]]], nx[1]) }

  // Objeciones y ánimo (alimentan la ficha del CRM)
  OBJ.forEach(([k, re]) => { if (re.test(q) && !ctx.obj.includes(k)) ctx.obj.push(k) });
  const mood = moodOf(q); if (mood) ctx.mood = mood; ctx.pain = has(q, /dolor|duele|adolorid|hernia|lumbar|columna/);
  if (mood === 'frustrado') { tag('frustrado'); ctx.yes = 'Hablar con asesor'; return say([['t', 'Lamento la experiencia' + N() + '.'], ['t', 'Te paso con una persona del almacén ya mismo, con tu caso escrito para que no tengas que repetir nada. ¿Te parece?']], ['Sí, con una persona', 'Sigamos aquí']) }
  if (has(q, /sigamos aqui|seguir aqui/)) { tag('seguir'); const nx = step(); return say([['t', 'Sigo contigo' + N() + '. ' + nx[0]]], nx[1]) }
  if (has(q, /resumen|que llevas|que sabes de mi|lo que hablamos/)) { tag('resumen'); ctx.yes = 'Enviarme la cotización'; return say([['t', 'Esto es lo que tengo claro hasta ahora' + N() + ':'], ['h', summary()], ['t', H.cat ? '¿Se lo enviamos a un asesor para que te cotice?' : '¿Te lo envío por WhatsApp para que lo tengas a mano o lo revisen en familia?']], ['Enviarme la cotización', 'Seguir aquí']) }
  if (has(q, /cotizacion|cotizar|enviame|mandame|me lo mandas|me la mandas|enviarme|por whatsapp el resumen/) && ctx.intent !== 'proyecto' && !has(q, /proyecto|hotel|negocio/)) {
    tag('cotizacion');
    if (ctx.phone) return say([['t', 'Ya la tengo lista para el •••' + ctx.phone.slice(-4) + '. ' + (H.preview ? 'En la versión real te llega en segundos.' : 'Te escribimos por WhatsApp desde la línea de El Rey con tu cotización.')], ['h', summary()]], ['Pagar ahora', 'Seguir aquí']);
    ctx.await = 'phone';
    const ids = (ctx.liked.length ? ctx.liked : ctx.last ? [ctx.last.id] : ctx.options.length ? ctx.options : ctx.seen).slice(-2); ids.forEach(like);
    const it = H.cart().length ? 'lo que tienes en el carrito' : ids.length ? ids.map(id => byId(id).name).join(' y ') : 'las opciones que hablamos';
    return say([['t', 'Con gusto' + N() + '. Te armo la cotización con ' + H.esc(it) + ' y te la envío por WhatsApp desde la línea principal de El Rey.'], ['t', (ctx.name ? '¿A qué celular te la mando?' : '¿A qué celular te la mando y a nombre de quién?') + ' (10 dígitos, empieza por 3). Solo lo usamos para tu cotización y tu compra; si algún día escribes BAJA, no te volvemos a escribir.']], ['Prefiero no darlo']);
  }
  if (mood === 'urgente' && !found.p) { tag('urgente'); if (ctx.city) ctx.yes = 'Enviarme la cotización'; return say([['t', 'Te entiendo' + N() + ': hay cosas que no dan espera.'], ['t', 'Para ser claros: no te puedo prometer una fecha sin verificar inventario y ruta. Lo que sí hago es marcar tu caso como <b>urgente</b> para que un asesor te confirme hoy mismo si alcanzamos' + (ctx.city ? ' a ' + ctx.city : '') + (ctx.date ? ' para el ' + ctx.date : '') + '.'], ['t', ctx.city ? '¿Te envío la cotización por WhatsApp para que el asesor la tome de una?' : ctx.cityOut ? 'Para ' + ctx.cityOut + ' el asesor confirma primero si hay forma de entregar.' : QTXT.city()[0]]], ctx.city || ctx.cityOut ? ['Enviarme la cotización', 'Hablar con asesor'] : QTXT.city()[1]) }
  if (mood === 'indeciso') { tag('indeciso'); const nq = nextQ(); return say([['t', 'Es normal tener dudas con tantas opciones' + N() + '. Para eso estoy.'], ['t', 'Hagámoslo fácil: te hago un par de preguntas cortas y te digo cuál, con la razón. ' + (nq ? nq[0] : '¿Te muestro mi recomendación?')]], nq ? nq[1] : ['¿Cuál me conviene?']) }
  // Situaciones de vida que el cliente cuenta con sus palabras
  if (!has(q, /recog|llevan el viejo|retiran/) && ctx.intent !== 'proyecto') for (const [k, re] of SC_RE) if (re.test(q) && ctx.scen !== k && !(/^(papas|regalo)$/.test(k) && found.cat && found.cat !== 'sleep')) {
    tag('escenario ' + SCEN_SAVE(k)); ctx.scen = k;
    const parts = SC[k].run(q);
    if (ctx.pain && k !== 'espalda') parts.unshift(['t', HEALTH_NOTE]);
    if (has(q, /no (tan|muy) caro|economic|barat|no tengo mucho|no muy costoso|cuidar el bolsillo/) && ctx.need === 'sleep') { const c = cheapest(); if (c) { const i = parts.findIndex(x => x[0] === 'p'); parts.splice(i + 1, 0, ['t', 'Como mencionas que no quieres algo tan caro, te dejo también la opción más económica:'], ['p', c[0], c[1]]) } }
    return say(parts, SC[k].ch);
  }
  // Personas en la sala o el comedor (no aplica si habla del colchón o de un proyecto: BOT-09, BOT-21)
  const ppl = q.match(/somos (\d+)|(\d+) personas/);
  if (ppl && !found.p && !found.dims && ctx.need !== 'sleep' && ctx.intent !== 'proyecto' && found.cat !== 'sleep') {
    tag('personas'); const n = +(ppl[1] || ppl[2]); if (ctx.need === 'comedor') { const [parts, ch] = recommend(); const nq = nextQ(); return say(parts.concat(nq ? [['t', nq[0]]] : []), nq ? nq[1] : ch) }
    ctx.need = 'sala'; if (n >= 5) ctx.who = 'visitas'; else if (!ctx.who) ctx.who = 'familia';
    const [parts, ch] = recommend(), nq = nextQ();
    return say([['t', n >= 5 ? 'Con ' + n + ' personas conviene una esquinera o una sala amplia, para que nadie quede de pie.' : 'Para ' + n + ' personas, una sala de 3 puestos con poltronas o una esquinera compacta funciona muy bien.']].concat(parts, nq ? [['t', nq[0]]] : []), nq ? nq[1] : ch);
  }
  if (ppl && ctx.need === 'sleep' && !found.p && +(ppl[1] || ppl[2]) === 2 && !ctx.who) ctx.who = 'pareja';

  // Botones de navegación (frases exactas de los chips): van antes que las reglas por palabra clave
  if (has(q, /ver todas las novedades/)) { H.go(H.url('novedades/')); return say([['t', 'Te llevé a Novedades. Ahí está todo lo recién llegado al almacén.']], ['Cuotas', 'Envío']) }
  if (has(q, /ver productos para proyectos/)) { H.go(H.url('proyectos/')); return say([['t', 'Te llevé a Proyectos: ahí ves productos sugeridos y el formulario de cotización.']], ['Hablar con asesor']) }
  if (has(q, /ver colores en la foto/)) { const s = p && p.recolor ? p : byId('sala-venecia'); H.go(H.url('producto/' + s.id + '/')); return say([['t', 'Te abrí la ficha de <b>' + H.esc(s.name) + '</b>: toca los círculos de color y la foto cambia a esa tela.']], ['¿Puedo ver la tela real?']) }
  if (has(q, /tela real|muestra fisica|muestra de tela|muestras de tela/)) return say([['t', 'Claro: puedes pedirle al asesor una foto o un video de la tela real, o verla en el almacén.']], ['Hablar con asesor', 'Pagar ahora']);
  if (has(q, /es para mi casa|hogar completo|amoblar (mi casa|mi apartamento|la casa|toda)|todo el apartamento|toda la casa/)) { tag('hogar'); return say([['t', 'Con gusto. Podemos armarte un paquete completo: colchón y cama para las habitaciones, sala y comedor, con una sola entrega coordinada.'], ['t', 'Por ejemplo: Cama Gran Duque de Lujo + Sala Venecia + Comedor Orión. El valor final y los descuentos por volumen te los confirmamos en la cotización.' + (ctx.date ? ' Tengo presente tu fecha: ' + ctx.date + '.' : '')], ['h', '<a class="btn sm" href="' + H.url('proyectos/') + '#proj-form" data-bgo>Cotizar mi hogar →</a>']], ['Quiero un colchón', 'Busco sala', 'Hablar con asesor']) }

  // Fuera de cobertura y departamento sin municipio (BOT-16)
  if (found.out && !found.p && !has(q, PRICE_RE)) { tag('fuera de cobertura'); return say([['t', 'Por ahora entregamos en el Eje Cafetero y el norte del Valle; para <b>' + H.esc(found.out) + '</b> te confirma el asesor si hay forma de hacerte llegar el pedido.'], ['t', 'Si quieres, te paso con el asesor con tu consulta escrita para que lo revise.']], ['Hablar con asesor', 'Quiero un colchón', 'Busco sala']) }
  if (found.dept && !found.p && !found.cat && !found.size) { tag('departamento'); const c = QTXT.city(); return say([['t', c[0]]], c[1]) }
  // Contraentrega (BOT-15): antes de envío, porque contiene "entrega"
  if (has(q, /contra ?entrega|pago al recibir|pagar (al recibir|cuando llegue|cuando me llegue)|en efectivo|efectivo/)) { tag('contraentrega'); return say([['t', 'El pago contra entrega está <b>por confirmar</b>; en línea pagas con ' + H.R.kb.pay + '. Si lo necesitas así, te lo confirma el asesor.']], ['Hablar con asesor', 'Pagar a cuotas', '¿Es seguro pagar aquí?']) }
  // No encuentra lo que busca (botón de la tienda, BOT-17)
  if (has(q, /no encuentro|no lo encuentro|no la encuentro|ayudame a encontrar|no encontre/)) { tag('no encuentra'); const nq = nextQ(); return say([['t', 'Te ayudo a encontrarlo' + N() + '. ' + (nq ? nq[0] : '¿Qué buscas?')]], nq ? nq[1] : ['Quiero un colchón', 'Busco sala', 'Comedor']) }
  // Base cama gratis (BOT-19)
  if (has(q, /\bbase\b.{0,24}(gratis|de regalo|regalo|incluida)|(gratis|regalan|regalo).{0,16}\bbase\b|viene con (la )?base|incluye (la )?base|trae (la )?base/)) { tag('base gratis'); const gd = GD(); return say([['t', '🎁 La base cama gratis aplica solo en el <b>Colchón Gran Duque doble 140 × 190</b>, hasta agotar unidades.' + (found.size && found.size !== 'Doble' ? ' En ' + found.size.toLowerCase() + ' no aplica.' : '') + (ctx.page && ctx.page.id === 'cama-gran-duque-lujo' ? ' La Cama Gran Duque de Lujo es una cama completa con espaldar; lo que incluye exactamente te lo confirma su ficha o el asesor.' : '')], ['p', gd, sizeIdx(gd, 'Doble')]], ['Pagar ahora', 'Medidas', 'Hablar con asesor']) }
  // Proyecto con pregunta de precio: se cotiza por escrito
  const askProject = () => { if (H.cat) { ctx.projSent = true; return catWa([['t', 'El valor total, con el descuento por volumen, te lo da el asesor en una cotización escrita.']], brief(), 'Pedir la cotización por WhatsApp') } ctx.await = 'phone'; ctx.projTurns++; return say([['t', 'El valor total' + (ctx.qty ? ' de las ' + ctx.qty + ' unidades' : '') + ', con descuento por volumen, te lo damos en una cotización escrita.'], ['t', 'Para armarla: ¿me das el nombre del negocio y un celular (10 dígitos, empieza por 3)? Solo lo usamos para tu propuesta; si algún día escribes BAJA, no te volvemos a escribir.']], ['Prefiero no darlo', 'Hablar con asesor']) };
  // Medida que ningún colchón ni cama tiene en la página (king), sin nombrar un modelo
  if (found.size && !found.p && !(p && isBed(p) && !found.cat) && has(q, /colchon|\bcamas?\b|tienen|hay|manejan|venden|medida/) && !P().some(x => isBed(x) && x.sizes.some(s => s.l.startsWith(found.size)))) {
    tag('medida'); if (!ctx.need) ctx.need = 'sleep'; const g = GD();
    return say([['t', 'En la página no tenemos ' + found.size.toLowerCase() + '. Nuestros colchones vienen en ' + H.esc(g.sizes.map(s => s.l.split(' ')[0].toLowerCase()).join(', ')) + '; la más ancha es ' + H.esc(g.sizes[g.sizes.length - 1].l) + '. Pregúntale al asesor si se consigue por encargo.'], ['p', g, g.sizes.length - 1]], ['Hablar con asesor', 'Medidas', 'Envío']);
  }
  // Precio (BOT-03)
  if (has(q, PRICE_RE) && !(has(q, /envio|domicilio|flete|transporte/) && !found.p)) {
    tag('precio');
    if (ctx.intent === 'proyecto') return askProject();
    const f = found.p || (found.cat && p && group(p) !== found.cat ? null : p);
    if (f) {
      like(f.id); const sz = found.size || (isBed(f) ? ctx.size : null);
      if (sz && isBed(f)) {
        const i = f.sizes.findIndex(s => s.l.startsWith(sz));
        if (i >= 0) return say([['t', '<b>' + H.esc(f.name) + '</b> en ' + H.esc(f.sizes[i].l) + ': ' + priceOf(f, i) + '.'], ['p', f, i], ['t', f.id === 'colchon-gran-duque' && i !== 2 ? 'Ten en cuenta: la base cama gratis aplica en la medida doble 140 × 190.' : '']], ['Envío', 'Cuotas', 'Garantía']);
        const gd = GD(), gi = sizeIdx(gd, sz);
        return say([['t', '<b>' + H.esc(f.name) + '</b> viene en ' + H.esc(f.sizes.map(s => s.l.split(' ')[0].toLowerCase()).join(', ')) + '; otras medidas te las confirma el asesor.' + (gd.sizes[gi].l.startsWith(sz) ? ' En ' + sz.toLowerCase() + ' tenemos el Colchón Gran Duque, con precio por confirmar.' : '')], ['p', gd, gi]], ['Hablar con asesor', 'Medidas', 'Envío']);
      }
      if (f.sizes.length > 1) return say(measures(f, true).concat([['t', '¿Qué medida te interesa? Te digo cómo te queda en tu habitación.']]), ['Sencillo', 'Doble', 'Queen', 'Envío']);
      const v = realPrice(f, 0);
      return say([['t', '<b>' + H.esc(f.name) + '</b> (' + H.esc(f.sizes[0].l) + '): ' + priceOf(f, 0) + '.'], ['p', f], ['t', v ? scPay(v) : '']], ['Envío', 'Cuotas', 'Pagar ahora']);
    }
    if (!found.cat && !found.size && !found.who) {
      if (ctx.need) { const [parts, ch] = recommend(); return say(parts, ch) }
      if (H.cart().length) return say([['t', 'Esto es lo que llevas en el carrito, con precios:'], ['t', H.esc(H.cartText()).replace(/\n/g, '<br>')]], ['Pagar ahora', 'Envío', 'Cuotas']);
      return askWhich('el precio');
    }
  }
  // Más barato (BOT-14): de menor a mayor, sin justificar el más caro
  if (has(q, /mas barato|mas economico|algo (mas )?(economico|barato|baratico)|el economico|menor precio|el mas bajo|lo mas barato|mas baratico|(algo|cosas|opciones|productos) (barat|economic)|precio(s)? (bajo|comodo|economico)|no tan (caro|costoso)|que no sea (tan )?caro|que sea barato|lo mas economico/) && !has(q, /mas barato en|otro lado|otra tienda/)) {
    tag('mas barato'); if (found.cat) ctx.need = found.cat; else if (!ctx.need) ctx.need = p ? group(p) : 'sleep';
    const B = ctx.budget; ctx.budget = null; ctx.sortAsc = true; const [parts, ch] = recommend(); ctx.sortAsc = false; ctx.budget = B;
    const first = parts.find(x => x[0] === 'p'), nq = nextQ();
    return say([['t', 'Claro' + N() + '. Empecemos por lo que más cuida el bolsillo, sin sacrificar ' + (ctx.need === 'sleep' ? 'el descanso.' : 'la calidad.')]].concat(parts, [['t', first ? scPay(realPrice(first[1], first[2])) : ''], ['t', nq ? nq[0] : '']]), nq ? nq[1] : ch);
  }
  // Medida pedida sobre el producto que está mirando (BOT-19)
  if (found.size && !found.cat && !found.p && !found.who && !found.budget && !found.dims && p && isBed(p)) {
    tag('medida'); const i = p.sizes.findIndex(s => s.l.startsWith(found.size));
    if (i >= 0) return say([['t', '<b>' + H.esc(p.name) + '</b> en ' + H.esc(p.sizes[i].l) + ': ' + priceOf(p, i) + '.'], ['p', p, i], ['t', ctx.dims ? scFit(p, i, ctx.dims) : '¿Cuánto mide tu habitación? Te digo cómo te queda.']], ['Envío', 'Cuotas', 'Garantía']);
    const gd = GD(), gi = sizeIdx(gd, found.size);
    return say([['t', '<b>' + H.esc(p.name) + '</b> viene en ' + H.esc(p.sizes.map(s => s.l.split(' ')[0].toLowerCase()).join(', ')) + '.' + (gd.sizes[gi].l.startsWith(found.size) ? ' En ' + found.size.toLowerCase() + ' tenemos el <b>Colchón Gran Duque</b>, con precio por confirmar.' : ' En la página no tenemos ' + found.size.toLowerCase() + '; pregúntale al asesor si se consigue por encargo.')], ['p', gd.sizes[gi].l.startsWith(found.size) ? gd : p, gd.sizes[gi].l.startsWith(found.size) ? gi : p.sizes.length - 1]], ['Hablar con asesor', 'Medidas', 'Envío']);
  }
  if (has(q, /\bcunas?\b/) && ctx.intent === 'proyecto') { tag('cunas'); return say([['t', 'Para ser claros: en esta página no tenemos cunas; si hay en el almacén, te lo confirma el asesor en la misma cotización del proyecto.']], ['Hablar con asesor', 'Ver productos para proyectos']) }
  if (has(q, /no se (la|que|cual) medida|no se cuanto mide|no conozco la medida|no tengo la medida/)) { tag('no sabe medida'); return say([['t', 'Sin problema. La medida más común es la <b>doble (140 × 190)</b>; si la cama actual es más ancha, puede ser queen (160). El asesor la confirma contigo antes de despachar, sin dañar la sorpresa.'], ['t', found.city || ctx.city ? scShip(null, found.city || ctx.city) : ''], ['t', step()[0]]], step()[1]) }

  // Acciones directas
  if (has(q, /pagar ahora|finalizar compra|ir a pagar|quiero pagar|como compro|comprar ya|\blo quiero\b|\bla quiero\b|me lo llevo|me la llevo|listo compro/) && !has(q, /pensar|pienso/)) {
    tag('pagar');
    if (!H.cart().length && p) { const si = sizeIdx(p, isBed(p) ? ctx.size : null); if (isRefSize(p, si)) return say([['t', '<b>' + H.esc(p.name) + '</b> en ' + H.esc(p.sizes[si].l) + ' tiene precio por confirmar, así que no se puede pagar en línea todavía. Te lo cotiza un asesor por WhatsApp.'], ['h', waBtn(quote(p, si), 'Cotizar por WhatsApp')]], ['Medidas', 'Seguir aquí']); H.addToCart(p.id, si, null, 1, 0, true); like(p.id) }
    if (!H.cart().length) return say([['t', 'Primero elijamos tu producto. ¿Buscas colchón, cama o sala?']], ['Quiero un colchón', 'Busco sala', 'Comedor']);
    ctx.intent = 'pagar'; H.go(H.url('checkout/'));
    return say([['t', 'Perfecto' + N() + '. Te llevé al pago: son 3 pasos (tus datos, la entrega y el pago). Al elegir tu municipio te dice de una si el envío es gratis. Aquí sigo por si te surge una duda.']], ['¿Es seguro pagar aquí?', '¿Cuándo me llega?', 'Pagar a cuotas']);
  }
  if (has(q, /ver carrito|mi carrito/)) { H.openCart(); return say([['t', 'Ahí tienes tu carrito. Si llevas colchón y mueble, pagas una sola vez y cada marca recibe lo suyo con su factura.']], ['Pagar ahora', 'Armar combo']) }
  if (has(q, /armar combo|\bcombo\b/)) {
    tag('combo'); const base = p || GD(), all = (base.combo || []).map(byId).filter(Boolean), ok = all.filter(comboOk), c = (ok.length ? ok : all).slice(0, 2);
    return say([['t', 'Buena elección. Con <b>' + H.esc(base.name) + '</b> combinan estos. ' + (ok.length ? 'En la ficha marcas los complementos y te descontamos 5% en almohadas y complementos (el precio de los que dicen "por confirmar" te lo da el asesor):' : 'El 5% del combo aplica en almohadas y complementos; estos combinan bien aunque no llevan ese descuento:')], ...c.map(x => ['p', x]), ['t', scCombo(base, sizeIdx(base, isBed(base) ? ctx.size : null))]], ['Pagar ahora', 'Ver ficha de ' + base.name]);
  }
  if (has(q, /ver ficha de/)) { const t = productOf(q); if (t) { H.go(H.url('producto/' + t.id + '/')); return say([['t', 'Te abrí la ficha de <b>' + H.esc(t.name) + '</b>: ahí eliges medida, color y cantidad.']], ['Envío', 'Cuotas', 'Garantía']) } }
  if (has(q, /ver todas las promos|ver promociones/)) { H.go(H.url('promos/')); return say([['t', 'Te llevé a ' + H.R.campaign.shopT + '.']], ['Quiero un colchón', 'Busco sala']) }
  if (has(q, /ver novedades|novedad|que hay de nuevo|lo nuevo|recien llegad|que llego|lo ultimo/)) { const ns = P().filter(x => x.nuevo); return say([['t', 'Esto es lo último que llegó al almacén:'], ...ns.slice(0, 3).map(x => ['p', x])], ['Ver todas las novedades', 'Cuotas', 'Envío']) }
  // Proyectos (BOT-21): se guarda cantidad y se piden datos en el segundo turno, sin repetir
  if (has(q, /proyecto|hotel|hostal|airbnb|finca|negocio|empresa|oficina|consultorio|por volumen|al por mayor|mayorista|muchos colchones|varias camas|varios colchones/) || (ctx.intent === 'proyecto' && !(H.cat && ctx.projSent) && (ctx.qty && qty || found.cat || ppl))) {
    tag('proyecto'); const hot = has(q, /hotel|hostal|airbnb|finca/) || ctx.scen === 'proyecto-hotel';
    ctx.intent = 'proyecto'; ctx.scen = 'proyecto-' + (hot ? 'hotel' : 'negocio'); ctx.projTurns++;
    if (ctx.projTurns > 1 && !ctx.phone) {
      ctx.await = 'phone';
      return say([['t', 'Perfecto' + N() + '. Para armar la propuesta' + (ctx.qty ? ' de <b>' + ctx.qty + (found.size || ctx.size ? ' colchones ' + (found.size || ctx.size).toLowerCase() : ' unidades') + '</b>' : '') + (ctx.city ? ' con entrega en ' + ctx.city : '') + ' con descuento por volumen, la prepara un asesor por escrito.'], ['t', '¿Me das el nombre del negocio y un celular (10 dígitos, empieza por 3)? Solo lo usamos para tu propuesta; si algún día escribes BAJA, no te volvemos a escribir.']], ['Prefiero no darlo', 'Hablar con asesor']);
    }
    const nh = ctx.qty;
    return say([['t', 'Con gusto lo atendemos. Para ' + (hot ? 'hoteles, hostales y fincas' : 'negocios, consultorios y oficinas') + ' armamos una <b>propuesta a la medida</b>: productos, telas, cantidades y entrega coordinada, con cotización por escrito.'], ['t', hot ? (nh ? 'Para tus ' + nh + ' unidades te cotizamos los colchones Gran Duque (o la referencia que prefieras) en un solo paquete. ' : 'Te cotizamos colchones y camas en un solo paquete, y si quieres una sala para el lobby. ') + 'Los descuentos por volumen se confirman en la cotización.' : 'Por ejemplo, una sala de espera con una esquinera Imperial y un set de mesa auxiliar + puff. Los descuentos por volumen se confirman en la cotización.'], ['t', '¿Cuántas unidades necesitas y en qué municipio sería la entrega?']], ['Hablar con asesor', 'Ver productos para proyectos']);
  }
  if (has(q, ASESOR_RE) || (has(q, /\bwhatsapp\b/) && has(q, /hablar|escribir|pasame|pasar/))) { tag('asesor'); return handoff('Con gusto' + N() + '. Te paso con un asesor de la línea principal. Le dejo tu consulta escrita para que no tengas que repetir nada:') }

  // Saludo, agradecimiento, despedida
  if (has(q, /^ (hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|hey|que mas|quiubo|ola|holi)( (que tal|como estas|como esta|como va))? $/) || (has(q, /^ (hola|buenas|buenos dias|buenas tardes|buenas noches|buen dia|hey|ola|holi) /) && q.split(' ').length < 6 && !found.p && !found.cat)) {
    tag('saludo');
    if (!ctx.name && ctx.askName !== 'no') { ctx.askName = true; ctx.nameAsked = true; return say([['t', 'Hola. ¿Con quién tengo el gusto?']], []) }
    const nx = ctx.need || ctx.scen ? step() : QTXT.need(); return say([['t', (nmr ? '' : 'Hola' + N() + '. ') + nx[0]]], nx[1]);
  }
  if (has(q, / (gracias|muchas gracias|mil gracias|chevere|genial|super) /) && q.split(' ').length < 8 && !found.p && !/\?/.test(raw) && !has(q0, / (cuanto|que|como|donde|cuando) /)) { tag('gracias'); return say([['t', 'Con gusto' + N() + '. Aquí estoy para lo que necesites.']], ['Ver promos', 'Pagar ahora']) }
  if (has(q, / (chao|adios|hasta luego|nos vemos) /)) { tag('despedida'); return say([['t', 'Que estés muy bien' + N() + '. Cuando quieras seguimos' + (H.vit ? '' : '; tu carrito queda guardado') + '. También te esperamos en nuestros almacenes de Cerritos y Cartago.']], []) }

  // Salud y dolor (empatía sin promesas médicas)
  if (has(q, /dolor|espaldas?\b|columna|lumbar|hernia|cuello|me levanto cansad|duermo mal|insomnio|alergi|acaro|asma/)) {
    tag('descanso'); ctx.need = 'sleep'; const gd = GD();
    const allergy = has(q, /alergi|acaro|asma/);
    return say([['t', allergy ? 'Te entiendo, dormir con alergia es muy maluco. No tengo información verificada sobre tratamientos antialérgicos en nuestros colchones, así que prefiero no prometértelo: el asesor te confirma materiales exactos.' : 'Entiendo, levantarse con dolor afecta todo el día. No soy médico, así que si el dolor es fuerte o frecuente, vale la pena consultarlo con un profesional de salud.'],
      ['t', 'Lo que sí te puedo contar: si buscas buen soporte, mira el <b>Gran Duque</b>: sensación de firmeza, doble pillow top y 40 cm.'], ['p', gd, sizeIdx(gd, ctx.size)],
      ['t', 'Y para el cuello, la <b>almohada cervical</b> tiene forma de contorno. Te invitamos a probarlos en nuestros almacenes de Cerritos o Cartago. ' + (ctx.who ? '¿Cuánto mide tu habitación?' : '¿Duermes solo o en pareja?')]], ctx.who ? ['Mide 3 x 3 m', '¿Lo puedo probar?', 'Cuotas'] : ['Duermo solo', 'En pareja', '¿Lo puedo probar?']);
  }

  // Negociación (sobre el producto en foco: BOT-11)
  if (nego) {
    tag('negociacion'); const it = p || GD(), si = sizeIdx(it, isBed(it) ? ctx.size : null);
    return say([['t', 'Te entiendo, a todos nos gusta un mejor precio. <b>' + H.esc(it.name) + '</b> ' + (isRefSize(it, si) ? 'tiene precio por confirmar: el valor final te lo da el asesor y no te puedo prometer una rebaja.' : it.promo ? 'ya está en precio de promoción, así que no le podemos bajar más.' : 'ya tiene precio directo, sin intermediarios.')], ['t', 'Lo que sí te puedo dar: <b>5% en almohadas y complementos si armas combo</b>, envío gratis en 6 ciudades y pago a cuotas para que no se sienta en el bolsillo.'], ['t', scCombo(it, si)]], ['Armar combo', 'Pagar a cuotas', 'Hablar con asesor']);
  }
  // Competencia
  if (has(q, /otro lado|otra tienda|en otra parte|competencia|mas barato en|vi uno|me lo dan en|homecenter|falabella|alkosto|mercado libre/)) {
    tag('competencia');
    return say([['t', 'Comparar es lo correcto. Esto es lo que nos diferencia:'], ['t', '🏭 Colchones de fábrica, sin intermediarios<br>🛡️ El Gran Duque tiene 5 años de garantía<br>🎁 Base cama gratis en el Gran Duque doble (hasta agotar)<br>🚚 Envío gratis en 6 ciudades<br>📍 Almacén físico para probar antes de comprar'], ['t', 'Te invitamos a visitarnos en Cerritos o Cartago para comparar en persona y tomar la mejor decisión.']], ['Cómo llegar', 'Ver promos', 'Pagar ahora']);
  }
  // Precio caro / presupuesto
  if (has(q, /caro|costoso|muy alto|mucha plata|no me alcanza|esta duro|esta pesado|presupuesto|no tengo tanto|plata/) || (found.budget && !found.p)) {
    tag('presupuesto'); ctx.objections++;
    if (ctx.budget) {
      if (!ctx.need) ctx.need = p ? group(p) : 'sleep';
      const [parts] = recommend(), first = parts.find(x => x[0] === 'p'), honest = parts.some(x => x[0] === 't' && /Para ser claros/.test(x[1])), nx = step(), fv = first ? realPrice(first[1], first[2] ?? first[1].defSize ?? 0) : null;
      return say([['t', found.budget ? vary(['Perfecto, cuidemos ese presupuesto.', 'Listo, trabajemos con ese presupuesto.', 'Claro, ajustémonos a ese valor.']) : 'Te entiendo' + N() + ', es una compra importante y está bien cuidarla.'], ...parts, ['t', fv && !honest ? scPay(fv) : ''], ['t', nx[0]]], nx[1]);
    }
    const it = p && realPrice(p, sizeIdx(p, isBed(p) ? ctx.size : null)) ? p : GD(), si = sizeIdx(it, isBed(it) && it === p ? ctx.size : null), v = realPrice(it, si) || realPrice(GD(), 2);
    return say([['t', 'Te entiendo, es una compra importante y está bien pensarla. Es algo que vas a usar todos los días por años.'], ['t', scNight(it, si) || ('<b>' + H.esc(it.name) + '</b> está en ' + H.money(v) + '.')], ['t', scPay(v)], ['t', '¿Qué presupuesto te gustaría manejar? Te muestro lo mejor dentro de ese valor, sin presionarte. Si prefieres, te muestro de una lo más económico.']], ['Hasta 700 mil', 'Hasta 1 millón', 'Algo más económico', 'Pagar a cuotas']);
  }
  // Lo voy a pensar / consultar
  if (has(q, /lo pienso|lo voy a pensar|pensarlo|quiero pensar|pensar(lo)? bien|despues|luego miro|mas tarde|otro dia|consultarlo|hablarlo con|preguntarle a mi|mi pareja decide|no estoy segur|no se todavia|lo hablo/)) {
    tag('lo va a pensar'); ctx.objections++; ctx.yes = 'Enviarme la cotización';
    return say([['t', 'Claro que sí. Las decisiones del hogar se toman con calma.'], ['t', 'Te propongo algo: te envío el resumen por WhatsApp para que lo revisen juntos' + (p && p.promo ? '. Solo ten en cuenta que la promoción de ' + H.esc(p.name) + ' es hasta agotar unidades.' : '.')], ['t', 'Te pongo un ejemplo (imaginario):' + ex('Muchas parejas lo deciden en la noche, mirando juntas las fotos y el video en el celular. Al otro día ya saben qué quieren y solo preguntan por la entrega.')], ['t', '¿Te lo envío? Y si hay una duda que te frene (la medida, la entrega o el pago), la resolvemos ya mismo.']], ['Enviarme la cotización', 'La medida', 'La entrega', 'El pago']);
  }
  // Confianza / compra en línea
  if (has(q, /confia|confiable|estafa|es seguro|seguro pagar|fraude|es real|legal|no confio|miedo|por internet|en linea es seguro|me roban/)) {
    tag('confianza'); const r = H.R.reviews;
    return say([['t', 'Pregunta muy válida. Somos <b>El Rey</b>, con almacén físico en la <b>vía Cerritos–Pereira, antes del Hotel Sonesta</b>, y en <b>Cartago, carrera 6 con calle 11</b>. Puedes visitarnos cuando quieras.'], ['t', '🔒 El pago va por una pasarela certificada (no guardamos tu tarjeta), recibes factura electrónica y por ser compra en línea tienes <b>5 días hábiles de retracto</b> (Ley 1480).'], ['t', '⭐ En Google nos dicen: <i>"' + H.esc(r[4].t) + '"</i> y <i>"' + H.esc(r[1].t) + '"</i>.']], ['Pagar ahora', 'Hablar con asesor', 'Cómo llegar']);
  }
  // Calidad / durabilidad
  if (has(q, /se hunde|hundir|cuanto dura|vida util|calidad|se dana|resiste|aguanta|\bdura\b/)) {
    tag('durabilidad'); const it = p && isBed(p) ? p : GD();
    return say([['t', 'Te entiendo: nadie quiere un colchón que a los meses se hunda.'], ...warranty(it), ['t', spec(it, /peso/) ? 'Está recomendado para ' + H.esc(spec(it, /peso/)).toLowerCase() + '.' : ''], ['t', 'Te invitamos a probarlo en nuestros almacenes antes de decidir.']], ['¿Lo puedo probar?', 'Garantía', 'Pagar ahora']);
  }
  // Ortopédicos: no hay ninguno en la línea actual; se dice claro y se ofrece lo que sí hay
  if (has(q, /ortoped/)) { tag('ortopedico'); return say([['t', 'En la página no tenemos colchones ortopédicos ni semiortopédicos. Si buscas soporte firme, estos son los dos que te mostraría; el asesor te cuenta si en el almacén hay algo más.'], ['p', byId('colchon-imperio')], ['p', GD()]], ['¿Lo puedo probar?', 'Medidas', 'Hablar con asesor']) }
  // Firmeza
  if (has(q, /muy duro|muy firme|muy blando|blandito|suave|firmeza|firme|\bduro\b/)) {
    tag('firmeza'); const gd = GD(), pc = byId('colchon-imperio');
    return say([['t', 'La firmeza es muy personal, y está bien que lo preguntes. El <b>Gran Duque</b> tiene <b>sensación de firmeza</b> con doble pillow top: te sostiene y a la vez se siente acolchado arriba.'], ['t', 'Si lo prefieres más firme, el <b>Imperio</b> es totalmente firme, también con doble pillow top. La diferencia real se siente acostándose: ven y pruébalos en el almacén.'], ['p', gd], ['p', pc]], ['¿Lo puedo probar?', 'Medidas', 'Cuotas']);
  }
  // Tiempo de entrega (BOT-23)
  if (has(q, /cuando (me |le |nos |les )?(llega|llegaria|llegan|entregan|entregarian|despachan|traen)|en cuantos dias|cuantos dias|cuanto (se )?(demora|tarda)|demora|tarda|en cuanto tiempo|tiempo de entrega|para cuando|que dia llega/)) {
    tag('tiempo de entrega');
    return say([['t', 'Te entiendo, uno quiere estrenar ya. Apenas confirmas la compra, un asesor te escribe por WhatsApp para <b>agendar el día y la franja</b> (mañana o tarde).'], ['t', 'El plazo exacto depende del municipio y del inventario; no te voy a prometer una fecha que no tengo verificada. ' + (ctx.city ? 'A ' + ctx.city + ' el envío ' + (free(ctx.city) ? 'es gratis.' : 'cuesta ' + H.money(H.R.ship.fee) + '.') : ctx.cityOut ? 'Para ' + ctx.cityOut + ' el asesor confirma primero si hay forma de entregar.' : QTXT.city()[0])]], ctx.city || ctx.cityOut ? ['Enviarme la cotización', 'Hablar con asesor'] : QTXT.city()[1]);
  }
  // Ver / probar / sedes
  if (has(q, /lineas? de whatsapp|(numero|linea|telefono|celular|whatsapp)s? (de )?(el rey|ustedes|la tienda|el almacen|contacto|de atencion)|cual es (el|su) (numero|whatsapp|telefono)|verlo en persona|verlos en persona|ir a ver(los|las)?|puedo ir|podemos ir|pasar (por alla|a ver)|donde (estan|los encuentro|las encuentro)|en que parte|horario|a que hora (abren|cierran)|abren (hoy|el|los)|probar|probarlo|ir al almacen|visitar|tienda fisica|donde quedan|direccion|ubicacion|como llegar|sede|punto de venta|almacen/)) {
    tag('sedes');
    return say([['t', 'Claro. En El Rey puedes ver y probar camas, colchones y muebles (así lo cuenta un cliente en Google).'], ...H.R.stores.map(s => ['h', '<div class="pcard"><div><b>📍 ' + H.esc(s.city) + '</b><span class="small">' + H.esc(s.addr) + '</span><div class="acts"><a href="' + s.map + '" target="_blank" rel="noopener">Cómo llegar</a><a href="https://wa.me/' + s.wa + '" target="_blank" rel="noopener" data-wa>WhatsApp ' + s.waLabel + '</a></div></div></div>']), ['t', 'Los horarios te los confirma el asesor por WhatsApp. Te esperamos.']], ['Ver promos', 'Pagar ahora']);
  }
  // Retracto / devoluciones / cambios
  if (has(q, /retracto|devolu|devolver|cambio|cambiarlo|arrepient|no me gusta/)) { tag('retracto'); return say([['t', (H.cat ? 'Si compras a distancia, por WhatsApp, tienes' : 'Por ser compra en línea tienes') + ' <b>derecho de retracto de 5 días hábiles</b> desde la entrega para devolver el producto sin usar (Ley 1480 de 2011).'], ['t', 'Las condiciones de cambio por otros motivos te las da el asesor por escrito antes de despachar.']], ['Garantía', 'Pagar ahora', 'Hablar con asesor']) }
  // Instalación, armado, escaleras, colchón viejo
  if (has(q, /arman|armado|instala|subir|escalera|ascensor|piso alto|apartamento alto/)) return say([['t', 'Buena pregunta. ' + (H.cat ? 'Cuéntale al asesor el <b>piso y si hay ascensor</b>' : 'En el checkout te pedimos <b>piso y si hay ascensor</b>') + ' para que el equipo de entrega vaya preparado. Si incluye armado o subida por escaleras te lo confirma el asesor; prefiero no prometerte algo que no tengo verificado.']], ['Pagar ahora', 'Hablar con asesor']);
  if (has(q, /colchon viejo|recogen|llevan el viejo|retiran/)) return say([['t', 'No tengo confirmado si recogemos el colchón viejo. Te lo resuelve el asesor por WhatsApp en un momento.']], ['Hablar con asesor', 'Seguir aquí']);
  // Disponibilidad / horarios
  if (has(q, /hay (en )?(stock|existencia)|disponib|tienen el|lo tienen|agotad/)) {
    const fp = found.p || p, sz = found.size;
    if (sz && fp && isBed(fp) && fp.sizes.findIndex(s => s.l.startsWith(sz)) < 0) { tag('medida'); return say([['t', '<b>' + H.esc(fp.name) + '</b> viene en ' + H.esc(fp.sizes.map(s => s.l.split(' ')[0].toLowerCase()).join(', ')) + '. En la página no tenemos ' + sz.toLowerCase() + '; pregúntale al asesor si se consigue por encargo.']], ['Hablar con asesor', 'Medidas', 'Envío']) }
  }
  if (has(q, /hay (en )?(stock|existencia)|disponib|tienen el|lo tienen|agotad/)) return say([['t', 'La disponibilidad exacta cambia día a día, así que te la confirma el asesor antes de despachar.' + (p && p.promo ? ' La promo de ' + H.esc(p.name) + ' es hasta agotar unidades: si te interesa, conviene asegurarlo pronto.' : '')]], ['Hablar con asesor', 'Pagar ahora']);
  if (has(q, /horario|abren|cierran|a que hora|domingo|festivo/)) return say([['t', 'Los horarios de cada sede te los confirma el asesor por WhatsApp para darte el dato exacto del día.']], ['Hablar con asesor', 'Cómo llegar']);

  // Envío
  if (has(q, /envio|domicilio|\bentrega\b|entregan|llega a|despacho|transporte|flete|mandan|envian/) || (found.city && !found.p && !found.cat)) {
    tag('envio');
    if (ctx.city) {
      const pf = ctx.last || ctx.page, si = pf ? sizeIdx(pf, isBed(pf) ? ctx.size : null) : 0, v = pf ? realPrice(pf, si) : null, nq = nextQ(), cl = nq || CLOSE();
      return say([['t', free(ctx.city) ? 'El envío a <b>' + ctx.city + '</b> es <b>gratis</b>.' : 'A <b>' + ctx.city + '</b> llegamos con envío de <b>' + H.money(H.R.ship.fee) + '</b> (zona urbana; si es rural, entregamos en el casco urbano).'], ['t', pf && v ? 'Con el <b>' + H.esc(pf.name) + '</b> pagas <b>' + H.money(v + (free(ctx.city) ? 0 : H.R.ship.fee)) + '</b> con el envío incluido.' : ''], ['t', '' + (H.cat ? 'El día y la franja los acuerdas con el asesor cuando confirmas el pedido.' : 'Después de la compra un asesor te escribe para agendar el día y la franja' + (ctx.mood === 'urgente' ? '; como lo necesitas pronto, tu caso va marcado como urgente.' : '.'))], ['t', (ctx.options.length > 1 && !nq ? 'Si te gusta alguna de las opciones de arriba: ' + cl[0].charAt(0).toLowerCase() + cl[0].slice(1) : cl[0])]], cl[1]);
    }
    return say([['t', '🚚 ' + H.R.kb.delivery], ['t', QTXT.city()[0]]], QTXT.city()[1].concat(ctx.dept ? [] : ['Chinchiná']));
  }
  // Pagos (con el producto en foco o el del carrito: UI-02)
  if (has(q, /cuota|credito|addi|sistecredito|financ|pse|nequi|tarjeta|\bpagos?\b|como pago|no tengo tarjeta/)) {
    tag('pagos'); const cl = H.cart()[0], pp = p || (cl && byId(cl.id)), v = cl && !p ? realPrice(byId(cl.id), cl.size) : pp ? realPrice(pp, sizeIdx(pp, isBed(pp) ? ctx.size : null)) : null, noCard = has(q, /no tengo tarjeta|sin tarjeta/);
    return say([['t', '💳 Puedes pagar con <b>' + H.R.kb.pay + '</b>.'], ['t', noCard ? 'Sin tarjeta no hay problema: con <b>Addi o Sistecrédito</b> solicitas el crédito en línea, o pagas por PSE o Nequi.' : ''], ['t', noCard && pp ? 'Para <b>' + H.esc(pp.name) + '</b>, el plazo y la cuota con Addi o Sistecrédito los define la entidad al aprobar el crédito; lo solicitas en el paso de pago.' : v ? (pp ? 'Con el <b>' + H.esc(pp.name) + '</b>, h' : 'H') + scPay(v, noCard).replace('💳 Haciendo', 'aciendo') : pp ? '<b>' + H.esc(pp.name) + '</b> en esa medida tiene precio por confirmar; la cuota exacta te la da el asesor con la cotización.' : 'Si me dices qué producto te gusta, te hago la cuenta de cuánto te queda la cuota.'], ['t', 'Si llevas productos de las dos marcas, pagas una sola vez y cada una recibe lo suyo con su factura.']], H.cart().length ? ['Pagar ahora', '¿Es seguro pagar aquí?', 'Hablar con asesor'] : ['Pagar ahora', 'Quiero un colchón', 'Busco sala']);
  }
  // Garantía
  if (has(q, /garantia/)) { tag('garantia'); return p ? say(warranty(p), ['Pagar ahora', 'Cuidados', 'Hablar con asesor']) : say([['t', '🛡️ El <b>Gran Duque</b> tiene 5 años de garantía (no cubre el forro por humedad). En los demás productos la garantía es de fábrica y sus condiciones exactas te las confirma el asesor. ¿Cuál te interesa?']], ['Gran Duque', 'Sala Venecia', 'Comedor Orión']) }
  if (has(q, /cuidados|como (lo |la |se )?(cuido|cuida|cuidar)|cuidar(lo|la)|mantenimiento|limpiar|lavar/)) return p ? say([['t', spec(p, /cuidado/) ? 'Para el <b>' + H.esc(p.name) + '</b>: ' + H.esc(spec(p, /cuidado/)).toLowerCase() + '.' : 'Los cuidados específicos del <b>' + H.esc(p.name) + '</b> te los confirma el asesor según su tela o material.']], ['Garantía', 'Pagar ahora']) : askWhich('los cuidados');

  // Atributos del producto en conversación
  if (has(q, /color|tela|tono|que colores/)) { tag('colores'); return p ? say(colors(p), p.recolor ? ['Ver colores en la foto', 'Envío', 'Cuotas'] : ['Envío', 'Cuotas', 'Pagar ahora']) : (ctx.need === 'sala' || ctx.need === 'comedor' ? say([['t', '🎨 En Venecia, Boston, Roma y el comedor Orión tocas el color en la ficha y ves la foto con ese color. ¿Cuál te gusta?'], ['p', byId('sala-venecia')], ['p', byId('sala-boston')]], ['Ver colores en la foto']) : askWhich('los colores')) }
  if (has(q, /que incluye|incluye|trae|viene con|material|de que es|ficha|especificacion|caracteristica|altura|peso/)) { tag('ficha'); return p ? say(materials(p), ['Medidas', 'Garantía', 'Pagar ahora']) : askWhich('la ficha') }
  if (has(q, /medida|tamano|\bcabe\b|espacio|habitacion|cuarto|mide|dimension|largo|ancho|cual me conviene/) || found.dims) {
    tag('medidas');
    if (!p && ctx.need === 'sleep' && ctx.size && !has(q, /guia|que medida|cual medida/)) { const [parts, ch] = recommend(); return say(parts, ch) }
    if (p && isBed(p) && found.dims && ctx.measShown === p.id) {
      const si = sizeIdx(p, ctx.size || ctx.shownSize), qi = p.sizes.findIndex(s => s.l.startsWith('Queen')), nx = step();
      return say([['t', scFit(p, si, ctx.dims)], ['t', ctx.who === 'pareja' && qi >= 0 && qi !== si ? scFit(p, qi, ctx.dims) + ' (La queen tiene precio por confirmar.)' : ''], ['t', ctx.who === 'pareja' && !ctx.coupleShown ? scCouple() : ''], ['t', nx[0]]], nx[1]);
    }
    if (p) return say(measures(p).concat(isBed(p) && ctx.who === 'pareja' && !ctx.coupleShown ? [['t', scCouple()]] : []), ['Pagar ahora', 'Cuotas', 'Envío']);
    if (ctx.need === 'sala' || ctx.need === 'comedor') return say([['t', 'Las medidas exactas en centímetros de salas y comedores te las confirma el asesor. Si me dices el largo de la pared, te ayudo a elegir entre una sala de 2 o 3 puestos o una esquinera.']], ['Apartamento pequeño', 'Para recibir visitas', 'Hablar con asesor']);
    const gd = GD();
    return say([['t', '📏 Guía rápida de colchones:<br>• <b>Sencillo 100 × 190</b>: una persona o cuarto juvenil<br>• <b>Semidoble 120 × 190</b>: una persona con espacio de sobra<br>• <b>Doble 140 × 190</b>: pareja<br>• <b>Queen 160 × 190</b>: pareja que quiere más espacio, o con niños y mascotas<br>Si necesitas una más grande, pregúntale al asesor.'], ['t', ctx.dims ? scFit(gd, sizeIdx(gd, ctx.size || 'Doble'), ctx.dims) : 'Un truco: deja al menos 60 cm libres a los lados para caminar. ¿Cuánto mide tu habitación?']], ['Duermo solo', 'En pareja', 'Familia con niños']);
  }
  if (has(q, /apartamento pequeno|pequeno|poco espacio|apartaestudio|aparta estudio/)) { ctx.need = 'sala'; return say([['t', 'Para espacios compactos estas funcionan muy bien:'], ['p', byId('sala-roma')], ['p', byId('sofa-cama')], ['t', 'El sofá cama es un 2 × 1: sala de día y cama para la visita de noche.']], ['Ver colores', 'Cuotas', 'Hablar con asesor']) }
  if (has(q, /recibir visitas|recibo visitas|familia grande|muchas personas/)) { ctx.need = 'sala'; ctx.who = 'visitas'; const [parts, ch] = recommend(); return say(parts, ch) }

  // Producto mencionado sin pregunta concreta
  if (found.p) {
    tag('producto'); const si = isBed(found.p) ? sizeIdx(found.p, ctx.size) : undefined;
    return say([].concat(about(found.p, si), [['t', scNight(found.p, si ?? 0)], ['t', isBed(found.p) ? (ctx.size || ctx.who || ctx.asked.who ? '¿Te cuento la garantía o el envío?' : '¿Para quién es? ¿Duermes solo, en pareja o con niños? Así te digo la medida ideal.') : found.p.colors ? '¿Te cuento colores, qué incluye o el envío?' : '¿Te cuento qué incluye o el envío?']]), isBed(found.p) ? (ctx.size || ctx.who || ctx.asked.who ? ['Garantía', 'Envío', 'Cuotas', 'Pagar ahora'] : ['Duermo solo', 'En pareja', 'Algo más económico', 'Garantía']) : (found.p.colors ? ['Colores', '¿Qué incluye?', 'Envío', 'Cuotas'] : ['¿Qué incluye?', 'Envío', 'Cuotas', 'Pagar ahora']));
  }
  // Categoría con color o promoción ("la sala gris que tienen en promo"): se filtra antes de recomendar
  const colW = (q.match(/ (gris|grafito|marfil|arena|beige|crema|blanc[oa]|negr[oa]|azul|verde|oliva|petroleo|terracota|mostaza|cafe|marron|vino|rojo|rosado) /) || [])[1];
  if (found.cat && !found.p && (colW || has(q, /promo|oferta|descuento|rebaja/))) {
    const cw = colW && colW.replace(/^beige$|^crema$/, "arena").replace(/^blanc[oa]$/, "marfil").replace(/^negr[oa]$/, "grafito").replace(/^marron$|^cafe$/, "terracota");
    let pool = P().filter(x => group(x) === found.cat); const byCol = cw ? pool.filter(x => (x.colors || []).some(c => norm(c.id + " " + (c.name || "")).includes(" " + cw + " "))) : pool; const byPromo = has(q, /promo|oferta|descuento|rebaja/) ? byCol.filter(x => x.promo) : byCol;
    const pick = (byPromo.length ? byPromo : byCol.length ? byCol : pool).slice(0, 2);
    tag("necesidad " + found.cat);
    const note = cw && !byCol.length ? "No tengo " + NEED_TXT[found.cat] + " en " + colW + " en el catálogo en línea; te muestro las más cercanas." : has(q, /promo|oferta|descuento|rebaja/) && !byPromo.length ? "En este momento no hay " + NEED_TXT[found.cat] + (colW ? " en " + colW : "") + " en promoción; te muestro otras opciones." : (colW ? "Estas vienen en " + colW + (has(q, /promo|oferta|descuento|rebaja/) ? " y están en promoción" : "") : "Estas están en promoción") + N() + ":";
    return say([["t", note], ...pick.map(x => ["p", x]), ["t", colW ? "En la ficha tocas el color y ves la foto con ese color. ¿Cuál te llama más la atención?" : "¿Cuál te llama más la atención?"]], pick.map(x => x.name.replace(/^(Colchón|Sala|Comedor) /, "")).concat(["Hablar con asesor"]));
  }
  // Necesidad (categoría, medida, para quién, presupuesto)
  if (found.cat || found.size || found.who) {
    tag('necesidad ' + (found.cat || ctx.need || ''));
    if (!ctx.need) ctx.need = found.size || found.who === 'solo' || found.who === 'pareja' || found.who === 'uno' ? 'sleep' : found.who === 'visitas' ? 'sala' : null;
    if (ctx.need === 'sleep' && !ctx.who && !ctx.size && !ctx.budget && !ctx.asked.who) {
      const gd = GD();
      return say([['t', 'Perfecto. Te sugiero empezar por el <b>Gran Duque</b>: doble pillow top, 40 cm, sensación de firmeza y en medida doble <b>la base cama es gratis</b>.'], ['p', gd, sizeIdx(gd, 'Doble')], ['t', 'Para recomendarte bien: ¿duermes solo, en pareja o con niños o mascotas?']], ['Duermo solo', 'En pareja', 'Familia con niños', 'Algo más económico']);
    }
    // Después de recomendar, la conversación sigue con UNA pregunta (presupuesto o municipio) o con el cierre
    const [parts, ch] = recommend(), nx = ctx.need ? step() : null; return nx ? say(parts.concat([['t', nx[0]]]), nx[1]) : say(parts, ch);
  }
  if (has(q, /ver promos|promo|oferta|black|friday|navidad|temporada|gratis|descuento/)) { tag('promos'); const ps = P().filter(x => x.promo && (!ctx.need || group(x) === ctx.need)).slice(0, 3);
    if (!ps.length) return say([['t', 'En ' + NEED_TXT[ctx.need] + ' no tengo hoy una promoción publicada. Estas son las que están vigentes:'], ...P().filter(x => x.promo).slice(0, 2).map(x => ['p', x]), ['t', 'La base cama gratis del Gran Duque doble es hasta agotar unidades.']], ['Ver todas las promos', 'Hablar con asesor', 'Envío']);
    return say([['t', (has(q, /black|friday|navidad|ano nuevo/) ? 'Hoy tenemos estas promociones vigentes' : 'Estas son las promociones vigentes') + (ctx.need ? ' en ' + NEED_TXT[ctx.need] : '') + ':'], ...ps.map(x => ['p', x]), ['t', ctx.need === 'sleep' || !ctx.need ? 'La base cama gratis del Gran Duque doble es hasta agotar unidades.' : 'Las promociones son hasta agotar unidades.']], ['Ver todas las promos', 'Cuotas', 'Envío']) }

  if (has(q, /^ (si )?sigamos con eso $/)) { tag('seguir'); const nx = step(); return say([['t', 'Listo' + N() + '. ' + nx[0]]], nx[1]) }
  if (has(q, /^ (es )?otra cosa $/)) { tag('otra cosa'); ctx.miss = 0; return say([['t', 'Entendido' + N() + '. Cuéntamelo con tus palabras, como se lo dirías a alguien en el almacén, y te ayudo.']], ['Quiero un colchón', 'Busco sala', 'Tengo un problema con una compra', 'Hablar con asesor']) }
  // Explorar el catálogo sin una necesidad definida: mostrar lo más pedido y sondear
  if (has(q, /(que|q) (tienen|venden|hay|manejan|ofrecen|me ofreces|me recomiendas)|(ver|mirar|conocer|mostrar|muestrame|ensename|ensenar) (que hay|que tienen|opciones|productos|el catalogo|catalogo|lo que tienen|todo|algo)|muestrame opciones|que opciones|^ (catalogo|opciones|productos|ver todo|mirar|solo mirando|estoy mirando|estoy viendo) $|solo (estoy )?(mirando|viendo|curioseando)/)) {
    tag('explorar'); const pool = (ctx.need ? P().filter(x => group(x) === ctx.need) : P()).filter(x => x.promo || x.best || x.featured), conP = (pool.length ? pool : P()).filter(x => !isRefSize(x, x.defSize ?? 0)), pick = (conP.length ? conP : (ctx.need ? P().filter(x => group(x) === ctx.need) : P())).slice(0, 3);
    return say([['t', 'Con gusto' + N() + '. Mira estas opciones' + (ctx.need ? ' en ' + NEED_TXT[ctx.need] : '') + ':'], ...pick.map(x => ['p', x]), ['t', ctx.need ? step()[0] : 'Para mostrarte lo que de verdad te sirve: ¿estás buscando algo para tu descanso, la sala o el comedor?']], ctx.need ? step()[1] : ['Mi descanso', 'La sala', 'El comedor']);
  }
  // No entendido: aclarar según lo último que se preguntó (sondeo), y solo después de intentarlo, ofrecer una persona
  tag('sin respuesta'); return clarify(raw, q, say, handoff);
}

function clarify(raw, q, say, handoff) {
  ctx.miss = (ctx.missPrev || 0) + 1;
  const isQ = /\?/.test(raw) || has(q, /^ (que|como|cual|cuales|cuando|donde|cuanto|cuanta|quien|tienen|tiene|hay|venden|hacen|manejan|puedo|se puede|es posible|me pueden|aceptan|sirve|incluye) /);
  if (isQ) {
    ctx.yes = 'Hablar con asesor';
    return say([['t', 'Buena pregunta' + N() + '. Ese dato no lo tengo confirmado aquí y prefiero no darte algo incorrecto.'], ['t', 'Un asesor del almacén te lo responde con certeza. Te dejo tu pregunta ya escrita para que no tengas que repetirla:'], ['h', waBtn(brief('Hola El Rey, tengo una pregunta: ' + String(raw).slice(0, 200)), 'Preguntarle a un asesor')], ['t', '¿Mientras tanto te ayudo con algo más?']], ['Quiero un colchón', 'Busco sala', 'Envío', 'Cuotas']);
  }
  // Indeciso o pide guía: se sondea con una pregunta sencilla, no se aclara
  if (has(q, /no se|ayudame|asesorame|asesoreme|recomiendame|recomiendeme|que me recomiendas|no tengo idea|no estoy segur|por donde empiezo|no se por donde/)) {
    ctx.miss = 0; const nx = step();
    return say([['t', 'Claro' + N() + ', para eso estoy. Vamos paso a paso, sin afán.'], ['t', ctx.need ? nx[0] : 'Empecemos por lo básico: ¿qué te gustaría mejorar en casa? ¿Tu descanso, la sala o el comedor?']], ctx.need ? nx[1] : ['Mi descanso', 'La sala', 'El comedor']);
  }
  // Repite su nombre: se confirma y se sigue
  if (ctx.name && /^ (con |soy |habla |aqui )?/.test(q) && norm(ctx.name.split(' ')[0]).trim() === q.trim().split(' ').pop()) { ctx.miss = 0; const nx = step(); return say([['t', 'Sí, ' + ctx.name.split(' ')[0] + ', aquí sigo. ' + (ctx.need ? nx[0] : '¿En qué te ayudo? Puede ser tu descanso, la sala o el comedor.')]], ctx.need ? nx[1] : ['Mi descanso', 'La sala', 'El comedor']) }
  if (ctx.miss >= 3) { ctx.miss = 0; return handoff('Quiero que esto te quede resuelto' + N() + ', así que te paso con una persona del almacén. Le llega todo lo que hablamos para que no repitas nada.') }
  const sl = ctx.slot; ctx.slot = null;
  if (sl === 'name') { ctx.askName = 'no'; const nx = step(); return say([['t', 'Con gusto.'], ['t', ctx.need || ctx.intent ? nx[0] : 'Cuéntame, ¿qué te trae por aquí? Puede ser tu descanso, la sala o el comedor.']], ctx.need || ctx.intent ? nx[1] : ['Quiero un colchón', 'Busco sala', 'Comedor']) }
  if (sl === 'who') return say([['t', 'Te pregunto para acertar con la medida' + N() + ': ¿la cama es solo para ti, la compartes con tu pareja o es para alguien más (un hijo, un huésped)?']], ['Solo para mí', 'Con mi pareja', 'Para mi hijo', 'Para huéspedes']);
  if (sl === 'budget') { ctx.asked.budget = 1; return say([['t', 'Sin problema' + N() + ', no es obligatorio.'], ['t', 'Si tienes un tope aproximado (por ejemplo "hasta 1 millón"), te muestro solo lo que encaja. Si no, sigo con otras opciones.']], ['Hasta 1 millón', 'Hasta 2 millones', 'Muéstrame opciones']) }
  if (sl === 'city') { ctx.asked.city = 1; return say([['t', 'No alcancé a ubicar el municipio' + N() + '. ¿Me lo escribes de nuevo? Con eso te digo el costo del envío. Si prefieres, lo vemos después.']], ['Pereira', 'Dosquebradas', 'Cartago', 'Armenia']) }
  const ctxt = ctx.last ? ' Hasta ahora estamos viendo <b>' + H.esc(ctx.last.name) + '</b>.' : ctx.need ? ' Hasta ahora tengo que buscas algo para ' + NEED_TXT[ctx.need] + '.' : '';
  return say([['t', 'Quiero asegurarme de entenderte bien' + N() + '.' + ctxt], ['t', ctxt ? '¿Lo que me escribes tiene que ver con eso, o es otra cosa? Cuéntamelo con tus palabras.' : '¿Me cuentas un poco más? Por ejemplo, qué estás buscando o qué te gustaría resolver.']], ctx.need ? ['Sí, sigamos con eso', 'Es otra cosa', 'Hablar con asesor'] : ['Quiero un colchón', 'Busco sala', 'Tengo un problema con una compra', 'Hablar con asesor']);
}
function greet() {
  const r = H.route ? H.route() : location.pathname.replace(/^\/|\/$/g, ''), p = pageProduct();
  if (p) { ctx.last = p; ctx.page = p; ctx.need = group(p); return bot([['t', 'Hola, soy El Rey, el asesor virtual de la tienda. Veo que estás mirando <b>' + H.esc(p.name) + '</b>.'], ['t', isBed(p) ? '¿Te ayudo con la medida, la garantía o el envío?' : '¿Te ayudo con los colores, qué incluye o el envío?']], isBed(p) ? ['¿Qué medida me sirve?', 'Garantía', 'Envío', 'Cuotas'] : ['Colores', '¿Qué incluye?', 'Envío', 'Cuotas']) }
  if (/(^|\/)checkout$/.test(r)) return bot([['t', H.cat ? 'Revisa tu pedido, elige tu municipio y envíalo por WhatsApp. Si tienes una duda, te ayudo aquí.' : 'Estás a un paso. Si tienes dudas con el pago, las cuotas o la entrega, te ayudo aquí.']], ['¿Es seguro pagar aquí?', 'Pagar a cuotas', '¿Cuándo me llega?', 'Hablar con asesor']);
  if (/(^|\/)proyectos$/.test(r)) return bot([['t', 'Hola. ¿Tienes un proyecto para tu negocio, hotel o casa? Cuéntame qué espacio quieres amoblar y te oriento antes de cotizar.']], ['Es para un hotel', 'Es para un negocio', 'Es para mi casa']);
  const n = H.cart().length;
  if (n) return bot([['t', 'Hola de nuevo. Tienes ' + (n === 1 ? '1 producto' : n + ' productos') + ' en el carrito. ¿Te ayudo a terminar ' + (H.cat ? 'el pedido' : 'la compra') + ' o tienes alguna duda?']], ['Pagar ahora', '¿Es seguro pagar aquí?', 'Envío', 'Cuotas']);
  ctx.askName = true; ctx.nameAsked = true;
  return bot([['t', 'Hola, soy El Rey, el asesor virtual de Colchones y Muebles El Rey. Estoy aquí para ayudarte a elegir con calma.'], ['t', '¿Con quién tengo el gusto?']], []);
}
function openChat(q, helpers) {
  H = helpers || H; mount();
  document.getElementById('nudge')?.classList.remove('on');
  el.classList.add('on'); open = true; document.getElementById('chatBtn').style.display = 'none';
  if (!el.querySelector('.msg')) { H.track('ChatOpen', {}); if (q && /^sc:/.test(q)) { if (q === 'sc:hola') user(q); else bot([['t', 'Hola, soy El Rey, el asesor virtual de Colchones y Muebles El Rey.']]).then(() => user(q)) } else greet().then(() => { if (q) user(q) }) } else if (q) user(q);
  setTimeout(() => { scroll(); if (innerWidth > 600) el.querySelector('#chatIn').focus() }, 350);
}
function close() { if (!el) return; el.classList.remove('on'); open = false; document.getElementById('chatBtn').style.display = '' }
window.ReyBot = { open: openChat, close, isOpen: () => open, _reply: q => reply(q), _ctx: () => ctx };
})();
