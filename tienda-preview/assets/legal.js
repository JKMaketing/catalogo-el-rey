/* Páginas legales de El Rey (Colombia): términos, privacidad y garantías.
   Los datos de cada empresa salen de R.site (data.js). Mientras R.site.legalDraft sea true, cada página
   muestra el aviso de borrador y check-launch.cjs bloquea la salida en vivo.
   Base normativa citada: Ley 1480 de 2011 (Estatuto del Consumidor), modificada por la Ley 2439 de 2024 (comercio electrónico), Ley 1581 de 2012 y Decreto 1074 de 2015
   (protección de datos personales). Los textos deben revisarse con el abogado de El Rey antes de publicar. */
(() => {
'use strict';
let H;
const PC = 'por confirmar';
const v = x => !x || x === PC ? '<mark class="pc">' + PC + '</mark>' : H.esc(x);
/*#pago*/
const sellers = () => H.R.site.sellers;
const sellerRows = () => '<table class="ltable"><thead><tr><th>Marca</th><th>Razón social</th><th>NIT</th><th>Dirección</th><th>Contacto</th></tr></thead><tbody>' +
  sellers().map(s => '<tr><td><b>' + H.esc(s.name) + '</b></td><td>' + v(s.razon) + '</td><td>' + v(s.nit) + '</td><td>' + v(s.addr) + '</td><td>' + v(s.email) + '<br>' + v(s.phone) + '</td></tr>').join('') + '</tbody></table>';
/*#fin*/
const waLines = () => H.R.stores.map(s => H.esc(s.city) + ': WhatsApp ' + H.esc(s.waLabel)).join(' · ');
/*#pago*/
const draft = () => H.R.site.legalDraft ? '<div class="ldraft"><b>Borrador.</b> Este texto está pendiente de los datos de cada empresa y de la revisión jurídica de El Rey. No es la versión definitiva.</div>' : '';
const head = (t, k) => '<section class="shop-head"><div class="wrap"><div class="crumbs"><a href="' + H.url('') + '" data-link>Inicio</a> / ' + t + '</div><span class="kicker">' + k + '</span><h1 style="font-size:clamp(30px,4.2vw,50px)">' + t + '</h1><p class="small muted">Última actualización: ' + v(H.R.site.legalUpdated) + '</p></div></section>';
/*#fin*/
const nav = cur => '<nav class="lnav">' + [['terminos', 'Términos y condiciones'], ['privacidad', 'Privacidad y datos personales'], ['garantias', 'Garantías, cambios y retracto']]
  .map(([k, t]) => k === cur ? '<b>' + t + '</b>' : '<a href="' + H.url('legal/' + k + '/') + '" data-link>' + t + '</a>').join('') + '</nav>';
/*#pago*/
const doc = (cur, body) => '<section class="section" style="padding-top:20px"><div class="wrap legaldoc">' + nav(cur) + draft() + body + '</div></section>';
/*#fin*/

/*#pago*/
const TIENDA = {
  terminos: () => head('Términos y condiciones', 'Compras en línea') + doc('terminos',
    '<h2>1. Quién te vende</h2><p>En esta tienda venden dos empresas. Cada producto indica su marca; si tu carrito tiene productos de las dos, cada empresa recibe su parte del pago, despacha lo suyo y te entrega su propia factura electrónica.</p>' + sellerRows() +
    '<h2>2. Precios y disponibilidad</h2><p>Los precios están en pesos colombianos. Que el valor publicado incluya el IVA está ' + v(PC) + '. La disponibilidad se confirma antes de despachar. Si después de pagar un producto no está disponible, te ofrecemos otro equivalente o la devolución total de tu dinero.</p>' +
    '<h2>3. Pagos</h2><p>Medios de pago: ' + H.esc(H.R.kb.pay) + '. El pago se procesa en una pasarela certificada: El Rey no ve ni guarda los datos de tu tarjeta, y nunca te los pedimos por chat ni por WhatsApp.</p>' +
    '<h2>4. Entregas</h2><p>' + H.esc(H.R.kb.delivery) + '</p><p>Después de la compra, un asesor te escribe por WhatsApp para agendar el día y la franja de entrega. El plazo de entrega de tu municipio es ' + v(PC) + ' y te lo informamos antes de pagar. Si no acordamos un plazo, entregamos a más tardar en 30 días calendario desde el día siguiente a tu pedido. Si el producto no está disponible o no cumplimos el plazo, puedes cancelar la compra y te devolvemos todo tu dinero en un máximo de 15 días calendario.</p>' +
    '<h2>5. Derecho de retracto</h2><p>Por ser una compra a distancia, puedes retractarte dentro de los <b>5 días hábiles siguientes a la entrega</b> (artículo 47 de la Ley 1480 de 2011). El producto debe devolverse sin uso y en las mismas condiciones en que lo recibiste. Los costos de transporte de la devolución corren por tu cuenta, y te devolvemos el dinero en un máximo de <b>15 días calendario</b> desde que ejerces el retracto, entregas los datos completos para la devolución y devuelves el producto (Ley 2439 de 2024).</p><p>El retracto no aplica, entre otros casos que señala la ley, a los productos confeccionados según tus especificaciones o claramente personalizados (por ejemplo, telas, colores o medidas hechas a pedido).</p>' +
    '<h2>6. Reversión del pago</h2><p>Si pagaste con tarjeta, PSE u otro medio electrónico, puedes pedir la reversión del pago (artículo 51 de la Ley 1480 de 2011) en estos casos: fraude, operación no solicitada, producto no recibido, o producto que no corresponde a lo que pediste o que es defectuoso. Debes avisarnos dentro de los 5 días hábiles siguientes a que te enteres de la situación y presentar la misma solicitud a la entidad que emitió tu medio de pago.</p>' +
    '<h2>7. Garantía</h2><p>Todos los productos tienen garantía legal. Las condiciones de cada producto están en <a href="' + H.url('legal/garantias/') + '" data-link>Garantías, cambios y retracto</a>.</p>' +
    '<h2>8. Atención, peticiones, quejas y reclamos</h2><p>' + waLines() + ' · Correo: ' + v(sellers()[0].email) + '. Cada petición, queja o reclamo recibe un número de radicado con fecha y hora para que puedas hacerle seguimiento. Si no recibes respuesta satisfactoria, puedes acudir a la <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a>.</p>' +
    '<h2>9. Cambios a estos términos</h2><p>Podemos actualizar estos términos; la versión vigente es la publicada en esta página al momento de tu compra.</p>'),

  privacidad: () => head('Privacidad y datos personales', 'Ley 1581 de 2012') + doc('privacidad',
    '<h2>1. Responsables</h2><p>Cada empresa es responsable de los datos personales de las compras y consultas sobre sus productos:</p>' + sellerRows() +
    '<h2>2. Qué datos tratamos</h2><ul><li>Nombre, celular, correo y dirección de entrega.</li><li>Municipio, productos que te interesan y pedidos.</li><li>Las conversaciones con el asistente virtual y con los asesores.</li><li>Datos de navegación por medio de cookies y píxeles de medición.</li></ul>' +
    '<h2>3. Para qué los usamos</h2><ul><li>Gestionar tus pedidos, pagos, entregas y garantías.</li><li>Responder tus preguntas por la web y por WhatsApp, y enviarte las cotizaciones que pidas.</li><li>Con tu autorización, enviarte información de productos y promociones. Puedes darte de baja en cualquier momento escribiendo <b>BAJA</b>.</li><li>Medir y mejorar nuestra publicidad y la tienda.</li></ul>' +
    '<h2>4. Asistente virtual</h2><p>"El Rey" es un asistente virtual, no una persona. Lo que le escribes se guarda en la ficha de tu consulta para que un asesor pueda seguir la conversación sin que tengas que repetir nada.</p>' +
    '<h2>5. Quién más trata tus datos</h2><p>Proveedores tecnológicos que trabajan por encargo de El Rey y bajo contrato: alojamiento de la tienda, mensajería de WhatsApp, pasarela de pagos, inteligencia artificial del asistente y la agencia que administra la tienda y la publicidad. Solo usan los datos para prestar ese servicio.</p>' +
    '<h2>6. Tus derechos</h2><p>Puedes conocer, actualizar y rectificar tus datos; pedir prueba de la autorización; saber cómo los usamos; revocar la autorización o pedir que los eliminemos cuando no exista un deber legal de conservarlos; y presentar quejas ante la Superintendencia de Industria y Comercio.</p>' +
    '<h2>7. Cómo ejercerlos</h2><p>Escribe a ' + v(H.R.site.privacyEmail) + ' o a nuestras líneas de WhatsApp (' + waLines() + '). Respondemos las consultas en un máximo de 10 días hábiles y los reclamos en un máximo de 15 días hábiles, según la Ley 1581 de 2012.</p>' +
    '<h2>8. Cookies y píxeles</h2><p>Usamos Google Analytics y el píxel de Meta para saber qué anuncios y páginas funcionan. Las cookies de medición solo se activan si las aceptas. Puedes cambiar tu decisión en "Preferencias de cookies", al final de cada página, o borrarlas desde tu navegador.</p>' +
    '<h2>9. Vigencia</h2><p>Esta política rige desde su publicación. Los datos se conservan mientras sean necesarios para las finalidades descritas y para cumplir obligaciones legales.</p>'),

  garantias: () => head('Garantías, cambios y retracto', 'Compra tranquilo') + doc('garantias',
    '<h2>Garantía legal</h2><p>Todos nuestros productos tienen garantía legal según la Ley 1480 de 2011. Si un producto presenta un defecto cubierto, lo revisamos y lo reparamos sin costo. Si la falla se repite o no es posible repararlo, te lo cambiamos o te devolvemos el dinero, como indica la ley.</p>' +
    '<h2>Garantía por producto</h2><table class="ltable"><thead><tr><th>Producto</th><th>Garantía</th></tr></thead><tbody>' +
    H.R.products.map(p => '<tr><td>' + H.esc(p.name) + '</td><td>' + v(p.warranty || (p.specs.find(([k]) => /garant/i.test(k)) || [])[1]) + '</td></tr>').join('') + '</tbody></table>' +
    '<h2>Cómo pedir la garantía</h2><ol><li>Escríbenos por WhatsApp (' + waLines() + ') con tu número de pedido.</li><li>Envía fotos o un video del problema.</li><li>Un asesor agenda la revisión y te confirma la solución por escrito.</li></ol>' +
    '<h2>Cambios que no son por defecto</h2><p>Las condiciones para cambiar un producto que no presenta defecto (por ejemplo, por gusto o por medida) están ' + v(PC) + '.</p>' +
    '<h2>Retracto y reversión del pago</h2><p>Si compraste en línea, puedes retractarte dentro de los 5 días hábiles siguientes a la entrega. Las condiciones, las excepciones y cómo pedir la reversión del pago están en los <a href="' + H.url('legal/terminos/') + '" data-link>Términos y condiciones</a>.</p>')
};
/*#fin*/

// Modo catálogo: la página muestra productos y arma el mensaje de WhatsApp; la compra se cierra con un asesor.
// Solo dice lo que hoy es cierto y lo que ordena la ley. Cuando haya pagos en línea se usan los textos de TIENDA (revisados por el abogado).
const L = (k, t) => '<a href="' + H.url('legal/' + k + '/') + '" data-link>' + t + '</a>';
const SIC = '<a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a>';
const top = (t, k) => '<section class="shop-head"><div class="wrap"><div class="crumbs"><a href="' + H.url('') + '" data-link>Inicio</a> / ' + t + '</div><span class="kicker">' + k + '</span><h1 style="font-size:clamp(30px,4.2vw,50px)">' + t + '</h1></div></section>';
const page = (cur, body) => '<section class="section" style="padding-top:20px"><div class="wrap legaldoc">' + nav(cur) + body + '</div></section>';
const CATALOGO = {
  terminos: () => top('Términos y condiciones', 'Cómo comprar') + page('terminos',
    '<h2>1. Qué es esta página</h2><p>Aquí conoces los productos de Colchones El Rey y Muebles El Rey, sus precios publicados y nuestros almacenes. Esta página no recibe pagos. ' + (H.R.vitrina ? 'El botón de WhatsApp prepara un mensaje' : 'El carrito arma un mensaje de WhatsApp') + ' con lo que elegiste, y la compra se cierra con un asesor o en el almacén.</p>' +
    '<h2>2. Pedidos</h2><p>Cuando envías tu pedido por WhatsApp, un asesor te confirma la disponibilidad, el valor total, la entrega y la forma de pago. El pedido queda en firme cuando tú y el asesor están de acuerdo en esas condiciones.</p>' +
    '<h2>3. Precios</h2><p>Los precios están en pesos colombianos. Los productos que dicen “' + (H.R.vitrina ? 'Precio por WhatsApp' : 'Precio por confirmar') + '” se cotizan por WhatsApp o en el almacén. Las promociones son válidas hasta agotar unidades.</p>' +
    '<h2>4. Colores y medidas</h2><p>Algunas fotos muestran la tela con el color ajustado como referencia, y el tono puede variar según tu pantalla. Antes de comprar puedes pedir la muestra física en el almacén, o una foto de la tela por WhatsApp, y confirmar las medidas con el asesor.</p>' +
    '<h2>5. Entregas</h2><p>' + H.esc(H.R.kb.delivery) + ' El día y la franja se acuerdan con el asesor.</p>' +
    '<h2>6. Derecho de retracto</h2><p>Si compras a distancia, por ejemplo por WhatsApp, puedes retractarte dentro de los <b>5 días hábiles siguientes a la entrega</b> (artículo 47 de la Ley 1480 de 2011). El producto se devuelve sin uso y en las mismas condiciones en que lo recibiste, y el transporte de la devolución corre por tu cuenta. El retracto no aplica, entre otros casos que señala la ley, a los productos hechos según tus especificaciones o claramente personalizados.</p>' +
    '<h2>7. Garantía</h2><p>Todos los productos tienen garantía legal. Mira ' + L('garantias', 'Garantías, cambios y retracto') + '.</p>' +
    '<h2>8. Peticiones, quejas y reclamos</h2><p>' + waLines() + '. También puedes acercarte a los almacenes. Si no quedas conforme con la respuesta, puedes acudir a la ' + SIC + '.</p>'),

  privacidad: () => top('Privacidad y datos personales', 'Ley 1581 de 2012') + page('privacidad',
    '<h2>1. Lo que pasa en esta página</h2><p>Esta página no te pide crear una cuenta, no recibe pagos y no envía tus datos a El Rey. ' + (H.R.vitrina ? 'El municipio que eliges,' : 'Lo que agregas al carrito, el municipio que eliges,') + ' los productos que visitas y lo que conversas con el asistente virtual se guarda solo en tu navegador, para que no lo pierdas al cambiar de página. Puedes borrarlo cuando quieras desde tu navegador.</p>' +
    '<h2>2. Cookies y medición</h2><p>' + (H.R.site.measurement.gtm ? 'Usamos Google Analytics y el píxel de Meta para saber qué productos interesan y qué anuncios funcionan. Solo se activan si tocas “Aceptar” en el aviso de cookies; si eliges “Solo necesarias”, no se activan. Google y Meta reciben las páginas y los productos que miras, lo que buscas y si abriste WhatsApp, junto con datos técnicos de tu navegador. No les enviamos tu nombre, tu celular ni el texto de tus mensajes. Puedes cambiar tu decisión en “Preferencias de cookies”, al final de cada página.' : 'Hoy esta página no usa cookies de publicidad ni de analítica. Si más adelante las usamos, te pediremos permiso antes.') + ' El servidor donde está alojada la página puede registrar datos técnicos de cada visita, como la dirección IP y la hora, por seguridad.</p>' +
    '<h2>3. Asistente virtual</h2><p>“El Rey” es un asistente virtual, no una persona. Responde con la información publicada en esta página. Por favor, no escribas en el chat datos sensibles, documentos ni datos de tarjetas.</p>' +
    '<h2>4. Cuando nos escribes por WhatsApp</h2><p>Los botones de WhatsApp abren una conversación con el mensaje ya escrito; tú decides si lo envías. A partir de ahí, El Rey conoce tu número, tu nombre de perfil y lo que nos cuentes, y lo usa para responderte, cotizar, entregar tu pedido y atender la garantía. WhatsApp trata los datos según sus propias políticas.</p>' +
    '<h2>5. Tus derechos</h2><p>Puedes conocer, actualizar y rectificar tus datos; pedir prueba de la autorización; saber cómo los usamos; revocar la autorización o pedir que los eliminemos cuando no exista un deber legal de conservarlos; y presentar quejas ante la ' + SIC + '.</p>' +
    '<h2>6. Cómo ejercerlos</h2><p>Escríbenos a nuestras líneas (' + waLines() + ') o acércate a los almacenes. La ley da un máximo de 10 días hábiles para responder consultas y de 15 días hábiles para responder reclamos.</p>'),

  garantias: () => top('Garantías, cambios y retracto', 'Compra tranquilo') + page('garantias',
    '<h2>Garantía legal</h2><p>Todos nuestros productos tienen garantía legal según la Ley 1480 de 2011. Si un producto presenta un defecto cubierto, se repara sin costo. Si la falla se repite o no es posible repararlo, puedes pedir el cambio o la devolución del dinero, como indica la ley.</p>' +
    '<h2>Garantías publicadas</h2><table class="ltable"><thead><tr><th>Producto</th><th>Garantía</th></tr></thead><tbody>' +
    H.R.products.map(p => [p, p.warranty || (p.specs.find(([k]) => /garant/i.test(k)) || [])[1]]).filter(([, g]) => g && !/por confirmar/i.test(g)).map(([p, g]) => '<tr><td>' + H.esc(p.name) + '</td><td>' + H.esc(g) + '</td></tr>').join('') + '</tbody></table>' +
    '<p>En los demás productos, el asesor te informa por escrito el tiempo y la cobertura de la garantía antes de la compra.</p>' +
    '<h2>Cómo pedir la garantía</h2><ol><li>Escríbenos por WhatsApp (' + waLines() + ') con tu factura o los datos de tu compra.</li><li>Envía fotos o un video del problema.</li><li>Un asesor agenda la revisión contigo.</li></ol>' +
    '<h2>Cambios que no son por defecto</h2><p>Si quieres cambiar un producto que no tiene defecto, por ejemplo por gusto o por medida, pregunta las condiciones al asesor antes de comprar.</p>' +
    '<h2>Retracto</h2><p>Si compraste a distancia, puedes retractarte dentro de los 5 días hábiles siguientes a la entrega. Las condiciones y excepciones están en los ' + L('terminos', 'Términos y condiciones') + '.</p>')
};
const pages = () => H && H.R.catalogo || window.REY && window.REY.catalogo ? CATALOGO : TIENDA;

window.ReyLegal = { has: k => !!pages()[k], render: (k, helpers) => { H = helpers; const p = pages()[k]; return p ? p() : '' } };
})();
