/* Catálogo, sedes, reseñas y conocimiento de marca · Preview eCommerce El Rey
   ref:true = precio de referencia del preview (no publicado por El Rey). Los demás vienen de piezas reales del cliente. */
window.REY = (() => {
  const C = 'colchones', M = 'muebles';
  const FABRICS = {
    gris:    { name: 'Gris perla',      hex: '#9a9a98' },
    marfil:  { name: 'Marfil',          hex: '#e8dfcf' },
    arena:   { name: 'Arena',           hex: '#cdb58f' },
    petroleo:{ name: 'Azul petróleo',   hex: '#2f5866' },
    oliva:   { name: 'Verde oliva',     hex: '#727a4f' },
    terracota:{name: 'Terracota',       hex: '#b0593b' },
    mostaza: { name: 'Mostaza',         hex: '#c9952d' },
    grafito: { name: 'Grafito',         hex: '#4a4a4c' }
  };
  const fab = (...k) => k.map(x => ({ id: x, ...FABRICS[x] }));

  // Fuentes: piezas publicadas por El Rey (Instagram/archivo), etiqueta del Gran Duque y lo que se ve en las fotos.
  // ref:true = precio de referencia del preview, sin publicación de El Rey. "por confirmar" = dato que falta validar con El Rey.
  // nuevo:true = llegó al archivo de contenido más reciente (sept–oct 2026): se muestra en Novedades.
  const products = [
    // ───────── COLCHONES EL REY ─────────
    { id: 'colchon-gran-duque', brand: C, cat: 'colchones', room: 'habitacion', name: 'Colchón Gran Duque', tagline: 'Doble pillow top · 40 cm · sensación de firmeza',
      price: 1100000, badge: 'Base cama GRATIS', promo: true, bestseller: true, imgs: ['gd-45', 'gd-cat2', 'gd-cat1', 'gd-cat3', 'gd-hogar'], feedImg: 'gd-45', // foto sin logo encima para Meta y Google
      sizes: [{ l: 'Sencillo 100 × 190', p: 890000, ref: true }, { l: 'Semidoble 120 × 190', p: 990000, ref: true }, { l: 'Doble 140 × 190', p: 1100000 }, { l: 'Queen 160 × 190', p: 1390000, ref: true }], defSize: 2,
      desc: 'El colchón destacado de El Rey. Doble pillow top, 40 cm de altura y una firmeza que te sostiene toda la noche. En medida doble te llevas la base cama 140 × 190 GRATIS, hasta agotar unidades.',
      specs: [['Altura', '40 cm'], ['Confort', 'Doble pillow top · sensación de firmeza'], ['Peso recomendado', 'Hasta 140 kg por persona (1,40 × 1,90)'], ['Garantía', '5 años (no cubre el forro por humedad)'], ['Cuidado', 'Rotar cada 30 días · no saltar sobre él'], ['Fabricación', '2026 · modelo Super Pillow']],
      warranty: '5 años (no cubre el forro por humedad)', firmness: 'firme',
      combo: ['almohada-viscoelastica', 'cama-gran-duque-lujo'] },
    // Imperio: datos y fotos de los videos publicados por El Rey en 2025 (sept. y oct.). Precio, garantía y tela vigente: por confirmar.
    { id: 'colchon-imperio', brand: C, cat: 'colchones', room: 'habitacion', name: 'Colchón Imperio', tagline: 'Doble pillow top · 30 cm · totalmente firme',
      price: 0, bestseller: true, imgs: ['imperio-45', 'imperio-cat1', 'imperio-det'],
      sizes: [{ l: 'Sencillo 100 × 190', p: 0, ref: true }, { l: 'Semidoble 120 × 190', p: 0, ref: true }, { l: 'Doble 140 × 190', p: 0, ref: true }, { l: 'Queen 160 × 190', p: 0, ref: true }], defSize: 2,
      desc: 'Colchón en casata con doble pillow top, 30 cm de altura y una sensación totalmente firme. Para quien quiere sentirse sostenido desde el primer momento.',
      specs: [['Altura', '30 cm'], ['Tipo', 'Colchón en casata con doble pillow top'], ['Confort', 'Totalmente firme'], ['Base cama de la foto', 'Se confirma con el asesor si va incluida'], ['Garantía', 'Por confirmar con el asesor'], ['Precio', 'Por confirmar con el asesor']],
      firmness: 'firme',
      combo: ['almohada-viscoelastica'] },
    { id: 'cama-gran-duque-lujo', brand: C, cat: 'colchones', room: 'habitacion', name: 'Gran Duque de Lujo', tagline: 'Cama con espaldar tapizado + colchón Gran Duque',
      price: 1690000, badge: 'Precio especial', promo: true, bestseller: true, nuevo: true, imgs: ['gd-lujo-45', 'gd-lujo-cat3', 'gd-lujo-cat1', 'gd-lujo-cat2', 'gd-cat3'],
      sizes: [{ l: 'Sencillo 100 × 190', p: 0, ref: true }, { l: 'Semidoble 120 × 190', p: 0, ref: true }, { l: 'Doble 140 × 190', p: 1690000 }, { l: 'Queen 160 × 190', p: 0, ref: true }], defSize: 2,
      desc: 'La cama con espaldar tapizado y el colchón Gran Duque en una sola compra. En medida doble, a precio especial. Así como lo lees: tu habitación queda lista.',
      specs: [['Incluye', 'Cama con espaldar tapizado + colchón Gran Duque de la misma medida'], ['Espaldar', 'Tapizado en diseño chevron (según la foto)'], ['Colchón', 'Doble pillow top · 40 cm · sensación de firmeza'], ['Garantía del colchón', '5 años (no cubre el forro por humedad)']],
      warranty: '5 años en el colchón Gran Duque (no cubre el forro por humedad)', firmness: 'firme',
      combo: ['almohada-viscoelastica'] },
    { id: 'almohada-viscoelastica', brand: C, cat: 'almohadas', room: 'habitacion', name: 'Almohada Cervical', tagline: 'Forma de contorno para el cuello',
      price: 89000, imgs: ['almohada-cat1'],
      sizes: [{ l: 'Estándar', p: 89000, ref: true }], defSize: 0,
      desc: 'Almohada de contorno que acompaña la curva del cuello. El complemento que remata un colchón nuevo.',
      specs: [['Forma', 'Cervical / contorno (según la foto)'], ['Material y medidas', 'Por confirmar con el asesor'], ['Precio', 'De referencia · por confirmar']],
      combo: ['colchon-gran-duque'] },

    // ───────── MUEBLES EL REY ─────────
    { id: 'sala-venecia', brand: M, cat: 'salas', room: 'sala', name: 'Sala Venecia', tagline: 'Sofá 3 puestos + 2 poltronas',
      price: 2500000, badge: 'Promoción', promo: true, bestseller: true, imgs: ['venecia-cat2', 'venecia', 'venecia-hogar'], recolor: true, recolorImg: 'venecia',
      colors: fab('gris', 'marfil', 'arena', 'petroleo', 'oliva', 'terracota'),
      sizes: [{ l: 'Juego como en la foto', p: 2500000 }], defSize: 0,
      desc: 'Curvas suaves y tela aspecto terciopelo: un sofá de 3 puestos y dos poltronas para recibir visitas con comodidad.',
      specs: [['Composición (según la foto)', 'Sofá de 3 puestos + 2 poltronas · la mesa de centro se confirma con el asesor'], ['Tela', 'Aspecto terciopelo · muestras en el almacén'], ['Precio', 'Promoción publicada por El Rey · vigencia por confirmar']],
      combo: ['set-puff-mesa', 'comedor-orion', 'colchon-gran-duque'] },
    { id: 'sala-boston', brand: M, cat: 'salas', room: 'sala', name: 'Sala Boston en L', tagline: 'Esquinera en L + puff',
      price: 2890000, bestseller: true, imgs: ['boston-cat1', 'boston-cat3', 'boston-cat4'], recolor: true,
      colors: fab('grafito', 'gris', 'marfil', 'petroleo', 'oliva', 'mostaza'),
      sizes: [{ l: 'Esquinera en L + puff', p: 2890000, ref: true }], defSize: 0,
      desc: 'Esquinera amplia para que quepa toda la familia, con puff a juego y respaldo acanalado.',
      specs: [['Composición (según la foto)', 'Esquinera en L + puff'], ['Tela', 'Texturizada aspecto terciopelo'], ['Orientación y medidas', 'Por confirmar con el asesor'], ['Precio', 'De referencia · por confirmar']],
      combo: ['comedor-orion'] },
    { id: 'sala-roma', brand: M, cat: 'salas', room: 'sala', name: 'Sala Roma', tagline: 'Sofá 2 puestos + 2 poltronas',
      price: 2390000, imgs: ['roma-cat2', 'roma-cat1', 'roma-cat3', 'roma-cat4'], recolor: true,
      colors: fab('marfil', 'arena', 'gris', 'petroleo', 'terracota', 'oliva'),
      sizes: [{ l: 'Sofá 2 puestos + 2 poltronas', p: 2390000, ref: true }], defSize: 0,
      desc: 'Líneas acanaladas y poltronas envolventes para apartamentos donde cada metro cuenta.',
      specs: [['Composición (según la foto)', 'Sofá de 2 puestos + 2 poltronas'], ['Detalle', 'Respaldo acanalado'], ['Patas', 'Madera (según la foto)'], ['Precio', 'De referencia · por confirmar']],
      combo: ['set-puff-mesa', 'comedor-nordico'] },
    { id: 'sala-capriani', brand: M, cat: 'salas', room: 'sala', name: 'Sala Capriani', tagline: 'Sofá 3 puestos + 2 poltronas capitoneadas',
      price: 2990000, imgs: ['capriani-cat5', 'capriani-cat1', 'capriani-cat2', 'capriani-cat4'],
      colors: fab('marfil', 'arena', 'gris'),
      sizes: [{ l: 'Sofá 3 puestos + 2 poltronas', p: 2990000, ref: true }], defSize: 0,
      desc: 'Capitoneado clásico, cojines generosos y un tono claro que ilumina la sala.',
      specs: [['Composición (según la foto)', 'Sofá de 3 puestos + 2 poltronas'], ['Estilo', 'Clásico capitoneado'], ['Tela', 'Por confirmar con el asesor'], ['Precio', 'De referencia · por confirmar']],
      combo: ['set-puff-mesa', 'comedor-orion'] },
    { id: 'sala-vancouver', brand: M, cat: 'salas', room: 'sala', name: 'Sala Vancouver', tagline: 'Sofá + 2 poltronas',
      price: 3500000, imgs: ['vancouver-cat4', 'vancouver-cat3', 'vancouver-cat1', 'vancouver-cat2'],
      colors: fab('marfil', 'arena', 'gris'),
      sizes: [{ l: 'Juego como en la foto', p: 3500000 }], defSize: 0,
      desc: 'Envolvente, cálida y hecha para recibir visitas. Un diseño que se ve en hogares de Pereira y Dosquebradas.',
      specs: [['Composición (según la foto)', 'Sofá + 2 poltronas'], ['Estilo', 'Contemporáneo'], ['Precio', 'Publicado por El Rey · vigencia por confirmar']],
      combo: ['set-puff-mesa', 'comedor-orion'] },
    { id: 'sala-imperial', brand: M, cat: 'salas', room: 'sala', name: 'Sala Imperial', tagline: 'Esquinera envolvente + puff',
      price: 1900000, badge: 'Precio especial', promo: true, bestseller: true, imgs: ['imperial-cat2', 'imperial-cat1'],
      colors: fab('marfil', 'gris', 'grafito'),
      sizes: [{ l: 'Esquinera + puff', p: 1900000 }], defSize: 0,
      desc: 'Mucha sala en un solo juego: esquinera envolvente con puff.',
      specs: [['Composición (según la foto)', 'Esquinera + puff'], ['Tela', 'Aspecto terciopelo · en la foto: crema'], ['Precio', 'Publicado por El Rey · vigencia por confirmar']],
      combo: ['set-puff-mesa', 'colchon-gran-duque'] },
    { id: 'sala-nube', brand: M, cat: 'salas', room: 'sala', name: 'Sala Nube', tagline: 'Modular capitoneado tipo cloud',
      price: 3900000, bestseller: true, imgs: ['nube-cat1'],
      colors: fab('gris', 'marfil'),
      sizes: [{ l: 'Sofá + poltrona + puff', p: 3900000 }], defSize: 0,
      desc: 'La tendencia cloud: módulos mullidos que te abrazan. Para que la sala sea el mejor lugar de la casa.',
      specs: [['Composición (según la foto)', 'Sofá + poltrona + puff'], ['Tela', 'Tipo bouclé'], ['Precio', 'Publicado por El Rey · vigencia por confirmar']],
      combo: ['set-puff-mesa', 'colchon-gran-duque'] },
    { id: 'sofa-cama', brand: M, cat: 'salas', room: 'sala', name: 'Sofá Cama', tagline: 'Sofá de día, cama de noche',
      price: 1590000, nuevo: true, imgs: ['sofacama-cat1'],
      colors: fab('marfil', 'gris'),
      sizes: [{ l: 'Dos puestos', p: 1590000, ref: true }], defSize: 0,
      desc: 'Perfecto para apartamentos y visitas: de día es sala y de noche se abre como cama.',
      specs: [['Uso', 'Sofá de día, cama de noche'], ['Mecanismo y medidas abierto', 'Por confirmar con el asesor'], ['Precio', 'De referencia · por confirmar']],
      combo: ['almohada-viscoelastica', 'set-puff-mesa'] },
    { id: 'comedor-orion', brand: M, cat: 'comedores', room: 'comedor', name: 'Comedor Orión', tagline: 'Mesa efecto mármol + 4 sillas',
      price: 1890000, bestseller: true, nuevo: true, imgs: ['orion-cat2', 'orion-cat4', 'orion-cat1', 'orion-cat3'], recolor: true, recolorImg: 'orion-cat4',
      colors: fab('gris', 'grafito', 'marfil', 'oliva', 'terracota'),
      sizes: [{ l: '4 puestos', p: 1890000, ref: true }], defSize: 0,
      desc: 'Mesa con cubierta efecto mármol y sillas tapizadas de líneas nórdicas. Para comidas largas y conversaciones mejores.',
      specs: [['Mesa', 'Cubierta efecto mármol'], ['Sillas', 'Tapizadas, patas metálicas negras'], ['Puestos', '4 (como en la foto) · otras opciones por confirmar'], ['Precio', 'De referencia · por confirmar']],
      combo: ['sala-venecia', 'set-puff-mesa'] },
    { id: 'comedor-nordico', brand: M, cat: 'comedores', room: 'comedor', name: 'Comedor Nórdico', tagline: 'Mesa efecto mármol + sillas con patas de madera',
      price: 1590000, nuevo: true, imgs: ['nordico-cat2', 'nordico-cat1'],
      colors: fab('marfil', 'gris'),
      sizes: [{ l: 'Juego como en la foto', p: 1590000, ref: true }], defSize: 0,
      desc: 'Sillas envolventes con patas de madera y una cubierta clara que agranda el espacio.',
      specs: [['Mesa', 'Cubierta efecto mármol (según la foto)'], ['Sillas', 'Tapizadas, patas de madera'], ['Puestos', 'Por confirmar con el asesor'], ['Precio', 'De referencia · por confirmar']],
      combo: ['sala-roma'] },
    { id: 'set-puff-mesa', brand: M, cat: 'complementos', room: 'sala', name: 'Set Mesa Auxiliar + Puff', tagline: 'Mesa dorada + puff tapizado',
      price: 490000, imgs: ['puff-cat2', 'puff-cat1'],
      colors: fab('gris', 'marfil'),
      sizes: [{ l: 'Set', p: 490000, ref: true }], defSize: 0,
      desc: 'El detalle que hace que tu sala se vea de revista.',
      specs: [['Incluye (según la foto)', 'Mesa auxiliar dorada + puff tapizado'], ['Precio', 'De referencia · por confirmar']],
      combo: ['sala-venecia', 'sala-boston'] },

    // ───────── CATÁLOGO DE FOTOS (dic 2026) · precio por confirmar; nombres descriptivos donde el catálogo no trae nombre comercial ─────────
    { id: "base-cama-pata-cono-negra", brand: C, cat: 'camas', room: 'habitacion', name: "Base Cama Pata Cono", tagline: "Base tapizada con patas de madera tipo cono",
      price: 0, catalogo: true, imgs: ["c-base-cama-pata-cono-negra-1","c-base-cama-pata-cono-negra-2","c-base-cama-pata-cono-negra-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Base cama tapizada con patas de madera en forma de cono. Las medidas disponibles te las confirma el asesor.",
      specs: [["Color","Oscuro (según la foto; el catálogo la nombra negra)"],["Patas","Madera tipo cono"],["Colchón de la foto","Se vende aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "cama-nube", brand: C, cat: 'camas', room: 'habitacion', name: "Cama Nube", tagline: "Cama tapizada con capitoneado en canales",
      price: 0, catalogo: true, imgs: ["c-cama-nube-3","c-cama-nube-1","c-cama-nube-2","c-cama-nube-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espaldar alto y base envolvente con canales mullidos, en el estilo cloud de la sala Nube.",
      specs: [["Tapizado","Canales capitoneados · tono crema (según la foto)"],["Colchón de la foto","Se vende aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "cama-tapizada", brand: C, cat: 'camas', room: 'habitacion', name: "Cama Tapizada de Paneles", tagline: "Espaldar de dos paneles + base tapizada",
      price: 0, catalogo: true, imgs: ["c-cama-tapizada-1","c-cama-tapizada-3","c-cama-tapizada-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Cama tapizada de líneas limpias con espaldar de dos paneles. Sobria y fácil de combinar.",
      specs: [["Tapizado","Tono crema (según la foto)"],["Colchón de la foto","Se vende aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "cama-tapizada-alas", brand: C, cat: 'camas', room: 'habitacion', name: "Cama Tapizada con Alas", tagline: "Espaldar con alas laterales + base tapizada",
      price: 0, catalogo: true, imgs: ["c-cama-tapizada-alas-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espaldar con alas que enmarcan la cama y base tapizada a juego.",
      specs: [["Tapizado","Gris (según la foto)"],["Colchón de la foto","Se vende aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-1", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Geométrico con Marco Metálico", tagline: "Espaldar tapizado con figuras en rombo",
      price: 0, catalogo: true, imgs: ["c-espaldar-1-1","c-espaldar-1-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espaldar tapizado con figuras geométricas y detalles metálicos. Le da carácter a la habitación.",
      specs: [["Diseño","Rombos con detalles metálicos (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-2", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Canales con Filetes Dorados", tagline: "Espaldar en canales verticales con filetes dorados",
      price: 0, catalogo: true, imgs: ["c-espaldar-2-1","c-espaldar-2-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Canales verticales tapizados con filetes dorados que estilizan la pared.",
      specs: [["Diseño","Canales verticales con filetes dorados (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-3", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Paneles con Marco Metálico", tagline: "Paneles tapizados en ángulo con marco metálico",
      price: 0, catalogo: true, imgs: ["c-espaldar-3-1","c-espaldar-3-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Paneles tapizados en ángulo dentro de un marco metálico. Moderno y llamativo.",
      specs: [["Diseño","Paneles en ángulo con marco metálico (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-4", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Chevron Claro", tagline: "Espaldar tapizado en chevron con filetes metálicos",
      price: 0, catalogo: true, imgs: ["c-espaldar-4-1","c-espaldar-4-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Diseño chevron en tono claro con filetes metálicos. Ilumina la habitación.",
      specs: [["Diseño","Chevron con filetes metálicos (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-6", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Diagonal Mostaza", tagline: "Espaldar tapizado con canales en diagonal",
      price: 0, catalogo: true, imgs: ["c-espaldar-6-1","c-espaldar-6-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Canales en diagonal y filetes dorados en un tono mostaza que se roba la mirada.",
      specs: [["Diseño","Canales en diagonal con filetes dorados (según la foto)"],["Color","Mostaza (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-7", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Chevron con Canales", tagline: "Espaldar alto en chevron con canales laterales",
      price: 0, catalogo: true, imgs: ["c-espaldar-7-1","c-espaldar-7-2","c-espaldar-7-3","c-espaldar-7-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espaldar alto con chevron central y canales laterales, en tono claro.",
      specs: [["Diseño","Chevron central con canales (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-nube-2", brand: M, cat: 'salas', room: 'sala', name: "Sala Nube 2.0", tagline: "Modular tipo cloud en bouclé",
      price: 0, catalogo: true, imgs: ["c-sala-nube-2-0-5","c-sala-nube-2-0-1","c-sala-nube-2-0-2","c-sala-nube-2-0-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Módulos mullidos tipo cloud en tela clara, para armar la sala a tu medida.",
      specs: [["Composición (según la foto)","Módulos de sofá + puff"],["Tela","Tipo bouclé, tono blanco (según la foto)"],["Medidas y configuraciones","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sofa-cama-nube", brand: M, cat: 'salas', room: 'sala', name: "Sofá Cama Nube", tagline: "Sofá cama con capitoneado en canales",
      price: 0, catalogo: true, imgs: ["c-sofa-cama-nube-1","c-sofa-cama-nube-2","c-sofa-cama-nube-3","c-sofa-cama-nube-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá de día y cama de noche, con canales mullidos en el respaldo y el asiento.",
      specs: [["Uso","Sofá de día, cama de noche"],["Tela","Gris (según la foto)"],["Mecanismo y medidas abierto","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sofa-cama-carrito", brand: M, cat: 'salas', room: 'sala', name: "Sofá Cama Carrito", tagline: "Sofá cama de brazos rectos",
      price: 0, catalogo: true, imgs: ["c-sofa-cama-carrito-4","c-sofa-cama-carrito-1","c-sofa-cama-carrito-2","c-sofa-cama-carrito-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá cama de líneas rectas con respaldo acanalado. Práctico para apartamentos y visitas.",
      specs: [["Uso","Sofá de día, cama de noche"],["Tela","Gris oscuro (según la foto)"],["Mecanismo y medidas abierto","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-bruma", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Bruma", tagline: "Mesa efecto mármol con vetas doradas + 4 sillas",
      price: 0, catalogo: true, imgs: ["c-comedor-bruma-1","c-comedor-bruma-2","c-comedor-bruma-3","c-comedor-bruma-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Cubierta efecto mármol con vetas doradas y sillas envolventes con patas de madera.",
      specs: [["Mesa","Cubierta efecto mármol con vetas doradas (según la foto)"],["Sillas","Tapizadas, patas de madera"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-bruma-redondo", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Bruma Redondo", tagline: "Mesa redonda efecto mármol + 4 sillas",
      price: 0, catalogo: true, imgs: ["c-comedor-bruma-redondo-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "La versión redonda del Bruma: mesa efecto mármol y sillas envolventes con patas de madera.",
      specs: [["Mesa","Redonda, efecto mármol (según la foto)"],["Sillas","Tapizadas, patas de madera"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-montana", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Montaña", tagline: "Mesa con base acanalada + 4 sillas",
      price: 0, catalogo: true, imgs: ["c-comedor-montana-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de cubierta clara sobre base acanalada y sillas tapizadas de líneas curvas.",
      specs: [["Mesa","Cubierta clara con base acanalada (según la foto)"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-flor-morado", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Flor", tagline: "Mesa en vidrio y madera + 4 sillas de madera",
      price: 0, catalogo: true, imgs: ["c-comedor-flor-morado-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa con cubierta en vidrio y sillas de madera de espaldar alto.",
      specs: [["Mesa","Cubierta en vidrio, estructura en madera (según la foto)"],["Sillas","Madera, asiento tapizado"],["Tapizado","Morado según el catálogo · por confirmar"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-romano-2", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Romano", tagline: "Mesa clara + 4 sillas tapizadas",
      price: 0, catalogo: true, imgs: ["c-comedor-romano-2-1","c-comedor-romano-2-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de cubierta clara con base central y sillas tapizadas de espaldar alto.",
      specs: [["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-romano-irlandes", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Romano Irlandés", tagline: "Mesa clara + 4 sillas tapizadas",
      price: 0, catalogo: true, imgs: ["c-comedor-romano-irlandes-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de cubierta clara y sillas tapizadas de espaldar alto, en tonos grises.",
      specs: [["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-diamante", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Diamante", tagline: "Mesa clara + 4 sillas capitoneadas en rombo",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-diamante-1","c-comedor-cuadrado-diamante-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sillas con capitoneado en rombo y una mesa de cubierta clara.",
      specs: [["Sillas","Capitoneado en rombo (según la foto)"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-ahorrador-de-espacio", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Ahorrador de Espacio", tagline: "Mesa + 4 sillas que se recogen bajo la mesa",
      price: 0, catalogo: true, imgs: ["c-comedor-ahorrador-de-espacio-1","c-comedor-ahorrador-de-espacio-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Pensado para espacios pequeños: las sillas se recogen bajo la mesa cuando no se usan.",
      specs: [["Sillas","Se recogen bajo la mesa (según la foto)"],["Puestos","4 (como en la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-6-puestos-octagonal", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Octagonal 6 Puestos", tagline: "Mesa octagonal con base acanalada + 6 sillas",
      price: 0, catalogo: true, imgs: ["c-comedor-6-puestos-octagonal-2","c-comedor-6-puestos-octagonal-1","c-comedor-6-puestos-octagonal-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa octagonal de cubierta clara sobre base acanalada y seis sillas envolventes.",
      specs: [["Mesa","Octagonal, base acanalada (según la foto)"],["Puestos","6 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-6-puestos-mesa-blanca-sillas-beige", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Blanco 6 Puestos", tagline: "Mesa blanca + 6 sillas beige envolventes",
      price: 0, catalogo: true, imgs: ["c-comedor-6-puestos-mesa-blanca-sillas-beige-2","c-comedor-6-puestos-mesa-blanca-sillas-beige-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa blanca sobre base acanalada y seis sillas beige de respaldo envolvente.",
      specs: [["Mesa","Blanca, base acanalada (según la foto)"],["Puestos","6 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-6-puestos-madera", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor de Madera 6 Puestos", tagline: "Mesa de madera + 6 sillas de madera",
      price: 0, catalogo: true, imgs: ["c-comedor-6-puestos-madera-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa rectangular de madera y seis sillas de madera con asiento tapizado.",
      specs: [["Mesa","Madera, rectangular (según la foto)"],["Puestos","6 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-mesa-blanca-sillas-boucle", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Blanco Sillas Bouclé", tagline: "Mesa blanca + 4 sillas tipo bouclé",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-mesa-blanca-sillas-boucle-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa blanca sobre base acanalada y sillas tipo bouclé con brazos de madera.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-1", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor de Madera Sillas Poltrona", tagline: "Mesa de madera + 4 sillas tipo poltrona",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-1-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de madera y sillas tipo poltrona tapizadas, para comer con comodidad de sala.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-4", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Base en X", tagline: "Mesa clara con base en X + 4 sillas",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-4-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de cubierta clara sobre base en X y sillas tapizadas con canales.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-5", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Clásico 4 Puestos", tagline: "Mesa de madera + 4 sillas de espaldar alto",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-5-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de madera y sillas tapizadas de espaldar alto, un clásico que no pasa de moda.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-cuadrado-8", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor de Madera Sillas Envolventes", tagline: "Mesa de madera + 4 sillas de madera envolventes",
      price: 0, catalogo: true, imgs: ["c-comedor-cuadrado-8-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de madera y sillas envolventes de madera con asiento tapizado.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-1", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Abanico", tagline: "Mesa redonda + 4 sillas con respaldo en abanico",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-1-1","c-comedor-circular-1-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda sobre base cilíndrica y sillas con respaldo en abanico.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-2", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Sillas de Madera", tagline: "Mesa redonda + 4 sillas de madera tapizadas",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-2-1","c-comedor-circular-2-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda de cubierta clara y sillas de madera con asiento y espaldar tapizados.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-3", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo de Madera", tagline: "Mesa redonda de madera + 4 sillas tapizadas",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-3-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda de madera con base de listones y sillas tapizadas en tono claro.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-4", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Patas Cruzadas", tagline: "Mesa redonda + 4 sillas con patas cruzadas",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-4-1","c-comedor-circular-4-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda sobre base acanalada y sillas tapizadas con patas de madera cruzadas.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-5", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Brazos Curvos", tagline: "Mesa redonda + 4 sillas con brazos de madera",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-5-1","c-comedor-circular-5-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda de cubierta clara y sillas con brazos curvos de madera.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-circular-sillas-capitone-blancas", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Capitoneado Claro", tagline: "Mesa redonda + 4 sillas capitoneadas",
      price: 0, catalogo: true, imgs: ["c-comedor-circular-sillas-capitone-blancas-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda y sillas claras con capitoneado en rombo.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-redondo-madera-4-puestos", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Sillas Envolventes", tagline: "Mesa redonda + 4 sillas de madera envolventes",
      price: 0, catalogo: true, imgs: ["c-comedor-redondo-madera-4-puestos-1","c-comedor-redondo-madera-4-puestos-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda de cubierta clara y sillas envolventes de madera con tapizado claro.",
      specs: [["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "comedor-redondo-marmol-sillas-capitone", brand: M, cat: 'comedores', room: 'comedor', name: "Comedor Redondo Efecto Mármol", tagline: "Mesa redonda efecto mármol + 4 sillas capitoneadas",
      price: 0, catalogo: true, imgs: ["c-comedor-redondo-marmol-sillas-capitone-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda efecto mármol y sillas con capitoneado en rombo.",
      specs: [["Mesa","Efecto mármol (según la foto)"],["Puestos","4 (como en la foto)"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "silla-orion", brand: M, cat: 'sillas', room: 'comedor', name: "Silla Orión", tagline: "Silla tapizada con patas metálicas negras",
      price: 0, catalogo: true, imgs: ["c-silla-orion-3","c-silla-orion-1","c-silla-orion-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "La silla del comedor Orión, por unidad: tapizado acanalado y patas metálicas negras.",
      specs: [["Patas","Metálicas negras (según la foto)"],["Venta","Por unidad · por confirmar"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "mesa-mini-bali", brand: M, cat: 'complementos', room: 'sala', name: "Mesa Mini Bali", tagline: "Mesa redonda con base acanalada",
      price: 0, catalogo: true, imgs: ["c-mesa-mini-bali-1","c-mesa-mini-bali-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa redonda de cubierta clara con base acanalada. Funciona como mesa de centro o auxiliar.",
      specs: [["Medidas","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espaldar-5", brand: C, cat: 'espaldares', room: 'habitacion', name: "Espaldar Paneles con Filetes Cobre", tagline: "Paneles tapizados con filetes metálicos tono cobre",
      price: 0, catalogo: true, imgs: ["c-espaldar-5-1","c-espaldar-5-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Paneles tapizados en tono claro, unidos por filetes metálicos que dibujan una silueta geométrica.",
      specs: [["Diseño","Paneles con filetes metálicos tono cobre (según la foto)"],["Base y colchón de la foto","Se venden aparte · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "mesa-platillos", brand: M, cat: 'complementos', room: 'sala', name: "Mesa Platillos", tagline: "Mesa de centro con dos cubiertas a distinta altura",
      price: 0, catalogo: true, imgs: ["c-mesa-platillos-1","c-mesa-platillos-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Dos cubiertas claras a distinta altura sobre una misma base. Una mesa de centro que se vuelve protagonista.",
      specs: [["Diseño","Dos cubiertas a distinta altura (según la foto)"],["Medidas","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "espejo-ovalado-led", brand: M, cat: 'tocadores', room: 'habitacion', name: "Espejo Ovalado con Luz LED", tagline: "Espejo de cuerpo entero con luz en el borde",
      price: 0, catalogo: true, imgs: ["c-espejo-ovalado-led-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espejo alto de forma ovalada con luz en todo el contorno. Ilumina y hace ver más amplia la habitación.",
      specs: [["Luz","En el contorno del espejo (según la foto)"],["Instalación","Por confirmar con el asesor"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "mesa-de-centro-venturi", brand: M, cat: 'complementos', room: 'sala', name: "Mesa de Centro Venturi", tagline: "Mesa redonda blanca de patas delgadas",
      price: 0, catalogo: true, imgs: ["c-mesa-de-centro-venturi-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Mesa de centro redonda en tono blanco brillante, con patas delgadas que la hacen ver ligera.",
      specs: [["Cubierta","Redonda, tono blanco (según la foto)"],["Medidas","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "nochero-madera", brand: M, cat: 'complementos', room: 'habitacion', name: "Nochero Tono Madera", tagline: "Nochero de dos cajones",
      price: 0, catalogo: true, imgs: ["c-nochero-madera-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Nochero de dos cajones amplios en tono madera. Líneas rectas que combinan con cualquier cama.",
      specs: [["Cajones","2 (según la foto)"],["Material","Por confirmar con el asesor"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sofa-sillas-auxiliares-grandes", brand: M, cat: 'salas', room: 'sala', name: "Sala con Poltronas Grandes", tagline: "Sofá + 2 poltronas grandes",
      price: 0, catalogo: true, imgs: ["c-sofa-sillas-auxiliares-grandes-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá acompañado de dos poltronas amplias y envolventes, en tono claro.",
      specs: [["Composición (según la foto)","Sofá + 2 poltronas · la mesa de centro se confirma con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "gran-duque-promo-espaldar", brand: C, cat: 'camas', room: 'habitacion', name: "Cama Gran Duque con Espaldar en Bloques", tagline: "Espaldar en bloques + base cama + colchón",
      price: 0, catalogo: true, imgs: ["c-gran-duque-promo-espaldar-3","c-gran-duque-promo-espaldar-1","c-gran-duque-promo-espaldar-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Espaldar tapizado en bloques de distintos tamaños, con base cama y colchón Gran Duque. La habitación completa en un solo juego.",
      specs: [["Composición (según la foto)","Espaldar + base cama + colchón · lo que incluye el precio se confirma con el asesor"],["Espaldar","Tapizado en bloques (según la foto)"],["Colores","Varían en las fotos · disponibilidad por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-crema-poltronas-puff", brand: M, cat: 'salas', room: 'sala', name: "Sala Crema con Poltrona y Puff", tagline: "Sofá + poltrona + puff en tono crema",
      price: 0, catalogo: true, imgs: ["c-sala-crema-poltronas-puff-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá, poltrona curva y puff de forma orgánica en tono crema, para una sala luminosa.",
      specs: [["Composición (según la foto)","Sofá + poltrona + puff · piezas exactas por confirmar"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-curva-beige", brand: M, cat: 'salas', room: 'sala', name: "Sofá Curvo Beige", tagline: "Sofá de líneas curvas",
      price: 0, catalogo: true, imgs: ["c-sala-curva-beige-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá de espaldar curvo en tono beige. Suaviza la sala y reúne a todos frente a frente.",
      specs: [["Composición (según la foto)","Sofá curvo"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-alemana-gris", brand: M, cat: 'salas', room: 'sala', name: "Sala Alemana", tagline: "Sofá con chaise, baúl y cama",
      price: 0, catalogo: true, imgs: ["c-sala-alemana-gris-2","c-sala-alemana-gris-1","c-sala-alemana-gris-3","c-sala-alemana-gris-4"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Un sofá que hace de todo: chaise para estirarte, baúl para guardar y cama para las visitas.",
      specs: [["Composición (según la foto)","Sofá con chaise"],["Funciones (según la foto)","Baúl en la chaise y asiento que se extiende como cama"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-alfa", brand: M, cat: 'salas', room: 'sala', name: "Sala Alfa", tagline: "Esquinera con portavasos + puff",
      price: 0, catalogo: true, imgs: ["c-sala-alfa-3","c-sala-alfa-4","c-sala-alfa-1","c-sala-alfa-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Esquinera amplia con portavasos en los brazos y puff a juego. Hecha para ver películas en familia.",
      specs: [["Composición (según la foto)","Esquinera + puff"],["Detalle","Portavasos en los brazos (según la foto)"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-belinda", brand: M, cat: 'salas', room: 'sala', name: "Sala Belinda", tagline: "Sofá + 2 poltronas en canales",
      price: 0, catalogo: true, imgs: ["c-sala-belinda-1","c-sala-belinda-3","c-sala-belinda-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá y poltronas de brazos redondeados con tapizado en canales verticales.",
      specs: [["Composición (según la foto)","Sofá + 2 poltronas"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-florencia", brand: M, cat: 'salas', room: 'sala', name: "Sala Florencia", tagline: "Esquinera en L",
      price: 0, catalogo: true, imgs: ["c-sala-florencia-1","c-sala-florencia-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Esquinera en L de líneas limpias, para aprovechar cada rincón de la sala.",
      specs: [["Composición (según la foto)","Esquinera en L"],["Versiones","El acabado cambia entre las fotos · se confirma con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-luna-dos-auxiliares", brand: M, cat: 'salas', room: 'sala', name: "Sala Luna con 2 Poltronas", tagline: "Sofá curvo + 2 poltronas",
      price: 0, catalogo: true, imgs: ["c-sala-luna-dos-auxiliares-4","c-sala-luna-dos-auxiliares-2","c-sala-luna-dos-auxiliares-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "El sofá curvo Luna con dos poltronas envolventes, en tono beige.",
      specs: [["Composición (según la foto)","Sofá curvo + 2 poltronas"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-luxury", brand: M, cat: 'salas', room: 'sala', name: "Sala Luxury", tagline: "Sofá + 2 poltronas envolventes",
      price: 0, catalogo: true, imgs: ["c-sala-luxury-2","c-sala-luxury-3","c-sala-luxury-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá de tapizado acanalado con dos poltronas envolventes a juego.",
      specs: [["Composición (según la foto)","Sofá + 2 poltronas"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-luna-con-puff", brand: M, cat: 'salas', room: 'sala', name: "Sala Luna con Puff", tagline: "Sofá curvo + poltrona + puff",
      price: 0, catalogo: true, imgs: ["c-sala-luna-con-puff-1","c-sala-luna-con-puff-4","c-sala-luna-con-puff-2","c-sala-luna-con-puff-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Curvas suaves de principio a fin: sofá, poltrona y un puff que también sirve de asiento extra.",
      specs: [["Composición (según la foto)","Sofá curvo + poltrona + puff"],["Colores","Varían en las fotos · disponibilidad por confirmar"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-oslo", brand: M, cat: 'salas', room: 'sala', name: "Sala Oslo", tagline: "Esquinera con chaise en canales",
      price: 0, catalogo: true, imgs: ["c-sala-oslo-1","c-sala-oslo-3","c-sala-oslo-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Esquinera con chaise y tapizado en canales anchos. Mullida y con mucha presencia.",
      specs: [["Composición (según la foto)","Esquinera con chaise"],["Colores","Varían en las fotos · disponibilidad por confirmar"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-sofia", brand: M, cat: 'salas', room: 'sala', name: "Sala Sofía", tagline: "Sofá + 2 poltronas",
      price: 0, catalogo: true, imgs: ["c-sala-sofia-1","c-sala-sofia-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá y dos poltronas de respaldo curvo en tono claro. Una sala clásica y acogedora.",
      specs: [["Composición (según la foto)","Sofá + 2 poltronas"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sala-tres-modulos", brand: M, cat: 'salas', room: 'sala', name: "Sala Tres Módulos", tagline: "Esquinera modular + puff",
      price: 0, catalogo: true, imgs: ["c-sala-tres-modulos-2","c-sala-tres-modulos-4","c-sala-tres-modulos-3","c-sala-tres-modulos-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Esquinera de tres módulos con puff a juego. Se acomoda a la forma de tu sala.",
      specs: [["Composición (según la foto)","Esquinera de 3 módulos + puff"],["Colores","Varían en las fotos · disponibilidad por confirmar"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "silla-auxiliar-bonety", brand: M, cat: 'sillas', room: 'sala', name: "Silla Auxiliar Bonety", tagline: "Silla tapizada de respaldo en concha",
      price: 0, catalogo: true, imgs: ["c-silla-auxiliar-bonety-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Silla auxiliar tapizada con respaldo en forma de concha. Ideal para la sala o un rincón de lectura.",
      specs: [["Respaldo","En concha, tapizado (según la foto)"],["Venta","Por unidad · por confirmar"],["Medidas","Por confirmar con el asesor"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "silla-comedor-verde-agua", brand: M, cat: 'sillas', room: 'comedor', name: "Silla de Comedor Verde Agua", tagline: "Silla tapizada con brazos y estructura tono madera",
      price: 0, catalogo: true, imgs: ["c-silla-comedor-verde-agua-2","c-silla-comedor-verde-agua-1","c-silla-comedor-verde-agua-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Silla con brazos, respaldo curvo tapizado en verde agua y estructura tono madera.",
      specs: [["Color","Verde agua (según la foto)"],["Venta","Por unidad · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "silla-barra-madera", brand: M, cat: 'sillas', room: 'comedor', name: "Silla de Barra Tono Madera", tagline: "Silla de barra tapizada con patas tono madera",
      price: 0, catalogo: true, imgs: ["c-silla-barra-madera-1","c-silla-barra-madera-2","c-silla-barra-madera-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Asiento y respaldo tapizados en tono claro sobre patas tono madera, con descansapiés.",
      specs: [["Asiento y respaldo","Tapizados, tono claro (según la foto)"],["Venta","Por unidad · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "silla-barra-patas-rojas", brand: M, cat: 'sillas', room: 'comedor', name: "Silla de Barra Patas Rojizas", tagline: "Silla de barra tapizada con patas en tono rojizo",
      price: 0, catalogo: true, imgs: ["c-silla-barra-patas-rojas-1","c-silla-barra-patas-rojas-2","c-silla-barra-patas-rojas-3"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Silla de barra con respaldo curvo tapizado y patas oscuras de tono rojizo, con descansapiés.",
      specs: [["Patas","Tono rojizo oscuro (según la foto)"],["Venta","Por unidad · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "sofa-albah", brand: M, cat: 'salas', room: 'sala', name: "Sofá Albah", tagline: "Sofá con brazos y base acanalados",
      price: 0, catalogo: true, imgs: ["c-sofa-albah-1","c-sofa-albah-2"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Sofá de brazos anchos con acanalado vertical en los costados y la base.",
      specs: [["Composición (según la foto)","Sofá de 2 cojines de asiento"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "tocador-blanco-vidrio", brand: M, cat: 'tocadores', room: 'habitacion', name: "Tocador Blanco con Vidrio", tagline: "Tocador con cajonera, espejo y silla",
      price: 0, catalogo: true, imgs: ["c-tocador-blanco-vidrio-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Tocador blanco con cubierta de vidrio oscuro y cajonera lateral, para tener todo en su lugar.",
      specs: [["Composición (según la foto)","Tocador con cajonera · espejo y silla por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "tocador-espejo-redondo-led", brand: M, cat: 'tocadores', room: 'habitacion', name: "Tocador con Espejo Redondo LED", tagline: "Tocador de bordes curvos con espejo iluminado",
      price: 0, catalogo: true, imgs: ["c-tocador-espejo-redondo-led-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Tocador de bordes curvos con espejo redondo iluminado y cajones a un lado.",
      specs: [["Espejo","Redondo, con luz (según la foto)"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] },
    { id: "tocador-pequeno", brand: M, cat: 'tocadores', room: 'habitacion', name: "Tocador Compacto", tagline: "Tocador con espejo, repisas y puff",
      price: 0, catalogo: true, imgs: ["c-tocador-pequeno-1"],
      sizes: [{ l: 'Como en la foto', p: 0, ref: true }], defSize: 0,
      desc: "Tocador blanco para espacios pequeños, con espejo, repisas laterales, cajones y puff.",
      specs: [["Composición (según la foto)","Tocador + espejo + puff · por confirmar"],["Medidas","Por confirmar con el asesor"],["Nombre comercial","Por confirmar con El Rey"],["Fotos","Catálogo de El Rey editado a fondo blanco"],["Precio","Por confirmar con el asesor"]] }
  ];

  const ship = {
    free: ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal', 'Manizales', 'Armenia', 'Cartago'],
    fee: 40000,
    depts: {
      'Risaralda': ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal', 'La Virginia', 'Marsella', 'Belén de Umbría', 'Apía', 'Balboa', 'Guática', 'La Celia', 'Mistrató', 'Pueblo Rico', 'Quinchía', 'Santuario'],
      'Quindío': ['Armenia', 'Buenavista', 'Calarcá', 'Circasia', 'Córdoba', 'Filandia', 'Génova', 'La Tebaida', 'Montenegro', 'Pijao', 'Quimbaya', 'Salento'],
      'Caldas': ['Manizales', 'Aguadas', 'Anserma', 'Aranzazu', 'Belalcázar', 'Chinchiná', 'Filadelfia', 'La Merced', 'Marmato', 'Neira', 'Pácora', 'Palestina', 'Riosucio', 'Risaralda', 'Salamina', 'San José', 'Supía', 'Villamaría', 'Viterbo'],
      'Valle del Cauca (norte)': ['Cartago', 'Alcalá', 'Ansermanuevo', 'Argelia', 'Bolívar', 'El Águila', 'El Cairo', 'El Dovio', 'La Unión', 'La Victoria', 'Obando', 'Roldanillo', 'Toro', 'Ulloa', 'Versalles', 'Zarzal']
    }
  };

  const stores = [
    { city: 'Pereira · Cerritos', addr: 'Vía Cerritos–Pereira, antes del Hotel Sonesta', wa: '573206777716', waLabel: '320 677 7716', map: 'https://maps.google.com/?cid=14057671815827023160' },
    { city: 'Cartago', addr: 'Carrera 6 con calle 11', wa: '573128768221', waLabel: '312 876 8221', map: 'https://maps.google.com/?q=Carrera+6+con+calle+11+Cartago' }
  ];

  // Reseñas reales de Google (ficha "Colchones El Rey | Punto de Venta | Cerritos"), textuales, consultadas el 20-nov-2026.
  const reviews = [
    { n: 'César Augusto M.', t: 'Excelente empresa excelente servicios productos de gran calidad súper recomendado', w: 'Hace 4 meses', g: 'Local Guide' },
    { n: 'Juan Guillermo G.', t: 'Muy buenos productos, son muy amables y los precios muy competitivos', w: 'Hace un año', g: 'Local Guide' },
    { n: 'Yeison S.', t: 'Buena atención, dejan ver y probar las camas, colchones y muebles', w: 'Hace un año' },
    { n: 'Luis Vargas G.', t: 'Muy buena atención, excelentes colchones y buenos precios', w: 'Hace 7 años', g: 'Local Guide' },
    { n: 'Jesús Antonio P.', t: 'Cumplimiento y calidad', w: 'Hace 11 meses' },
    { n: 'Yarledy S.', t: 'Me encantan. Super recomendado', w: 'Hace 3 años' },
    { n: 'Víctor V.', t: 'Productos de mucha calidad', w: 'Hace un año', g: 'Local Guide' },
    { n: 'Bernardo J.', t: 'excelentes colchones', w: 'Hace un año' }
  ];
  const reviewsUrl = 'https://maps.google.com/?cid=14057671815827023160';

  // Hogares (fotos del archivo del cliente) con puntos "compra el look" en % sobre la imagen 16:9
  const homes = [
    { img: 'h-vancouver', place: 'Pereira', title: 'Una sala para recibir', spots: [{ x: 50, y: 58, id: 'sala-vancouver' }] },
    { img: 'h-orion', place: 'Eje Cafetero', title: 'Comidas largas, mejores conversaciones', spots: [{ x: 48, y: 62, id: 'comedor-orion' }] },
    { img: 'h-gd', place: 'Eje Cafetero', title: 'Una habitación para descansar', spots: [{ x: 52, y: 62, id: 'colchon-gran-duque' }, { x: 30, y: 40, id: 'almohada-viscoelastica' }] },
    { img: 'h-roma', place: 'Eje Cafetero', title: 'Luz, vista y calma', spots: [{ x: 45, y: 60, id: 'sala-roma' }] },
    { img: 'h-venecia', place: 'Eje Cafetero', title: 'Terciopelo que invita a quedarse', spots: [{ x: 40, y: 62, id: 'sala-venecia' }] },
    { img: 'h-capriani', place: 'Eje Cafetero', title: 'Clásico que nunca falla', spots: [{ x: 55, y: 60, id: 'sala-capriani' }] }
  ];

  // Landings para pauta (subpáginas)
  const landings = {
    'colchones-pereira': { sede: 0, offer: { id: 'colchon-gran-duque', t: 'Gran Duque doble + base cama GRATIS' }, wa: 'Hola El Rey, vi los colchones en Pereira y quiero asesoría', kicker: 'COLCHONES EN PEREIRA', h: 'En Pereira preferimos dormir como se debe.', p: 'Fábrica y punto de venta en la vía Cerritos. Envío gratis en Pereira y Dosquebradas.', img: 'h-gd', filter: p => p.brand === C, city: 'Pereira' },
    'colchones-cartago': { sede: 1, offer: { id: 'colchon-gran-duque', t: 'Gran Duque doble + base cama GRATIS' }, wa: 'Hola El Rey, vi los colchones en Cartago y quiero asesoría', kicker: 'COLCHONES EN CARTAGO', h: 'Colchones El Rey en Cartago.', p: 'Visítanos en la carrera 6 con calle 11 o escríbenos por WhatsApp: envío gratis en Cartago.', img: 'h-almacen', filter: p => p.brand === C, city: 'Cartago' },
    'salas-eje-cafetero': { wa: 'Hola El Rey, quiero asesoría para elegir una sala', kicker: 'SALAS EN EL EJE CAFETERO', h: 'La sala que tu casa estaba esperando.', p: 'Elige el color en la foto, recíbela en casa y conócela en Cerritos o Cartago.', img: 'h-venecia', filter: p => p.cat === 'salas' },
    'habitacion': { offer: { id: 'colchon-gran-duque', t: 'Gran Duque doble + base cama GRATIS' }, wa: 'Hola El Rey, quiero asesoría para elegir colchón', kicker: 'HABITACIÓN', h: 'Todo para tu habitación.', p: 'Colchones, camas y almohadas para dormir mejor cada noche.', img: 'h-gd', filter: p => p.room === 'habitacion' },
    'sala': { wa: 'Hola El Rey, quiero asesoría para elegir una sala', kicker: 'SALA', h: 'La vida pasa en la sala. Hazle espacio.', p: 'Salas, esquineras y complementos en telas que eliges desde tu celular.', img: 'h-vancouver', filter: p => p.room === 'sala' },
    'comedor': { wa: 'Hola El Rey, quiero asesoría para elegir un comedor', kicker: 'COMEDOR', h: 'Que nadie se quiera levantar de la mesa.', p: 'Comedores con cubierta efecto mármol y sillas tapizadas.', img: 'h-orion', filter: p => p.room === 'comedor' },
    'apartamento-nuevo': { offer: { id: 'colchon-gran-duque', t: 'Empieza por el descanso: Gran Duque doble + base GRATIS' }, wa: 'Hola El Rey, estreno apartamento y quiero asesoría para amoblarlo', kicker: 'ESTRENAS APARTAMENTO', h: 'Amuebla tu apartamento nuevo en una sola compra.', p: 'Colchón, sala y comedor con envío gratis en 6 ciudades y un asesor que te acompaña.', img: 'h-roma', filter: p => p.bestseller }
  };

  // Base de conocimiento del asistente
  const kb = {
    slogan: 'Colchones El Rey · colchones y muebles de fábrica en el Eje Cafetero',
    pay: 'Tarjeta débito/crédito, PSE, Nequi y crédito con Addi o Sistecrédito',
    credit: 'Addi y Sistecrédito',
    warrantyGD: '5 años de garantía en el Gran Duque (no cubre el forro por humedad)',
    delivery: 'Envío GRATIS en Pereira, Dosquebradas, Santa Rosa de Cabal, Manizales, Armenia y Cartago; +$40.000 en 55 municipios del Eje Cafetero y norte del Valle. Solo zonas urbanas; en zona rural entregamos en el casco urbano.'
  };

  // Campaña de temporada: se cambia aquí y se actualizan portada, menú, tienda y metadatos.
  // end = fecha real del evento (solo para el conteo). hasta = día en que la página pasa sola a los textos permanentes (SIEMPRE).
  // La campaña de Navidad y el inicio anterior están en borradores/2026-12-23-diseno-v1-antes-del-estreno/.
  const campaign = {
    nav: 'Estrena 2027', tab: 'Estrena 2027', kicker: 'Bienvenido, 2027', num: '2027',
    hero: { k: 'Estrenamos página web', h: 'El Rey estrena página web para darle la bienvenida al <span class="sr">2027</span>', p: 'Colchones de fábrica, camas, salas y comedores en un solo lugar. Elige y escríbenos por WhatsApp con el mensaje ya listo.' },
    shopT: 'Estrena 2027 con El Rey', shopK: 'Promociones vigentes',
    shopP: 'Base cama gratis con el Gran Duque doble y precio especial en el Gran Duque de Lujo. Hasta agotar unidades.',
    tag: 'Hasta agotar unidades · un asesor te confirma por WhatsApp',
    label: 'Faltan para el 2027', end: '2027-01-01T00:00:00-05:00', after: 'Feliz 2027. Promociones hasta agotar unidades.', hasta: '2027-02-01T00:00:00-05:00',
    cta: 'Ver las promociones →', items: ['colchon-gran-duque', 'cama-gran-duque-lujo'],
    cierre: { k: 'Bienvenido, 2027', h: 'Que este año empiece en una casa donde provoque quedarse.', p: 'Cuéntanos qué quieres renovar primero y un asesor te acompaña de principio a fin.' },
    seo: { t: 'Estrena 2027 · Promociones en colchones | El Rey', d: 'Colchón Gran Duque doble con base cama gratis y Gran Duque de Lujo con precio especial, hasta agotar unidades. Pide por WhatsApp en Pereira y Cartago.' }
  };

  // Configuración de producción. Lo que diga 'por confirmar' lo entrega El Rey (GUIA_DESARROLLO.md, sección 6).
  // check-launch.cjs bloquea la salida en vivo mientras quede algo pendiente aquí.
  const site = {
    // Interruptor de la venta. 'apagada' = vitrina: se ve todo el catálogo y cada botón abre WhatsApp con el mensaje listo (sin carrito ni pagos).
    // 'pedido' = el carrito arma el pedido y lo envía por WhatsApp. Para cobrar en línea: 'pedido' y payments: 'real' (fase 4).
    ventas: 'apagada',
    measurement: { gtm: 'GTM-5Z9SQHM5', ga4: 'G-D62B85KYF0', metaPixel: '3012708872395875' },
    api: '',                // Base del orquestador, p. ej. '/api/v1' (pedidos, leads y chat; ver backend/API.md). Vacío = reglas y simulación.
    turnstileKey: '',       // Clave pública de Cloudflare Turnstile (antibots en leads, pedidos y chat)
    gatewayHost: '',        // Dominio de la pasarela: solo se redirige a pagos en ese dominio
    gateway: '',            // Nombre de la pasarela que se muestra en el checkout (D1)
    splitMode: 'A',         // 'A' un pago dividido entre las dos empresas · 'B' dos pagos seguidos
    payMethods: ['tarjeta', 'pse', 'nequi', 'addi', 'siste'], // los que habilite la pasarela (D1)
    payMethodsConfirmed: false,
    comboOff: 0.05,         // descuento en almohadas y complementos comprados con otro producto
    comboConfirmed: false,  // true cuando El Rey confirme el descuento del combo
    stockConfirmed: false,  // true cuando El Rey confirme disponibilidad: solo así se publican los catálogos de Meta y Google
    social: ['https://www.instagram.com/colchones_elrey/', 'https://www.facebook.com/111783794985516'],
    payments: 'simulado',   // 'simulado' | 'real' (fase 4)
    legalDraft: true,       // false cuando El Rey y su abogado aprueben los textos legales
    legalUpdated: 'por confirmar',
    privacyEmail: 'por confirmar',
    sellers: [
      { brand: 'colchones', name: 'Colchones El Rey', razon: 'por confirmar', nit: 'por confirmar', addr: 'Vía Cerritos–Pereira, antes del Hotel Sonesta', email: 'por confirmar', phone: '320 677 7716' },
      { brand: 'muebles', name: 'Muebles El Rey', razon: 'por confirmar', nit: 'por confirmar', addr: 'por confirmar', email: 'por confirmar', phone: 'por confirmar' }
    ]
  };

  // Salas y comedores: la medida en cm es la duda número uno; mientras El Rey la confirma, se muestra como pendiente.
  products.forEach(p => { if (['salas', 'comedores'].includes(p.cat) && !p.specs.some(([k]) => /medid/i.test(k))) p.specs.push(['Medidas (ancho × fondo × alto)', 'Por confirmar con el asesor']) });

  // Cuando termina la campaña de temporada, la tienda pasa sola a estas promociones permanentes (mismas ofertas ya publicadas, sin fecha).
  const SIEMPRE = {
    evergreen: true, nav: 'Promociones', tab: 'Promociones', kicker: 'Promociones El Rey', shopT: 'Promociones El Rey', shopK: 'Promociones',
    shopP: 'Precios especiales y base cama gratis. Hasta agotar unidades.',
    hero: { k: 'El Rey · Eje Cafetero', h: 'Colchones de fábrica y <em>muebles para tu hogar.</em>', p: 'Todo nuestro catálogo en un solo lugar. Elige tu medida o tu color y escríbenos por WhatsApp con el mensaje ya listo.' },
    cierre: { k: 'Estamos para ayudarte', h: 'Cuéntanos qué quieres renovar primero.', p: 'Un asesor te acompaña de principio a fin, por WhatsApp o en el almacén.' },
    tag: 'Hasta agotar unidades', label: '', end: campaign.end, hasta: campaign.hasta, after: 'Promociones vigentes hasta agotar unidades.', cta: 'Ver las promociones →', items: campaign.items,
    seo: { t: 'Promociones en colchones y camas | El Rey', d: 'Colchón Gran Duque doble con base cama gratis y Gran Duque de Lujo con precio especial. Envío gratis en 6 ciudades del Eje Cafetero.' }
  };
  // Modo catálogo: producción sin pasarela (payments distinto de 'real'). El pedido se envía por WhatsApp y nada se cobra en la página.
  // Solo se muestran precios firmes; los demás quedan "Precio por confirmar" y se cotizan.
  // Con la venta apagada (site.ventas) el modo catálogo aplica también en el preview.
  const vitrina = site.ventas === 'apagada' && site.payments !== 'real';
  const catalogo = vitrina || (window.REY_ENV === 'prod' && site.payments !== 'real');
  // La página se vuelve a pintar en el teléfono al cargar: aunque nadie la publique de nuevo, el día "hasta" cambia sola a los textos permanentes.
  const activa = Date.now() < new Date(campaign.hasta).getTime() ? campaign : SIEMPRE;

  // SEO: un título (≤ 60 caracteres) y una descripción (≤ 160) por página. Los usan build.cjs y app.js: una sola fuente.
  const seo = {
    '': { t: 'Colchones y Muebles El Rey | Pereira y Cartago', d: 'Estrenamos página: todo el catálogo de colchones, camas, salas y comedores El Rey. Elige y pide por WhatsApp. Almacenes en Cerritos y Cartago.' },
    'tienda': { t: 'Catálogo de colchones, camas, salas y comedores | El Rey', d: 'Todo el catálogo El Rey: colchones, camas, salas y comedores. Filtra por medida, color y espacio, y pide por WhatsApp. Envío gratis en 6 ciudades.' },
    'colchones': { t: 'Colchones y camas en Pereira y Cartago | Colchones El Rey', d: 'Colchones de fábrica, camas tapizadas, espaldares y almohadas. Conoce el Gran Duque, el Imperio y el Gran Duque de Lujo. Envío gratis en 6 ciudades.' },
    'muebles': { t: 'Salas y comedores en Pereira y Cartago | Muebles El Rey', d: 'Salas, esquineras, sofá camas y comedores de 4 y 6 puestos. Mira el color de la tela en la foto y pide asesoría por WhatsApp.' },
    'muebles/salas': { t: 'Salas, esquineras y sofá camas | Muebles El Rey Pereira', d: 'Salas Venecia, Boston, Roma, Capriani, Vancouver, Imperial y Nube, más sofá camas. Mira los colores en la foto y conócelas en Cerritos o Cartago.' },
    'muebles/comedores': { t: 'Comedores de 4 y 6 puestos | Muebles El Rey Pereira', d: 'Comedores redondos, cuadrados y de 6 puestos en madera o efecto mármol: Orión, Bruma, Montaña, Romano y más. Envío gratis en 6 ciudades del Eje Cafetero.' },
    'promos': activa.seo,
    'novedades': { t: 'Novedades en camas, salas y comedores | El Rey', d: 'Lo último que llegó al almacén El Rey: camas, sofá camas y comedores. Míralos en línea y conócelos en Cerritos (Pereira) o en Cartago.' },
    'hogares': { t: 'Ideas para tu sala, comedor y habitación | El Rey', d: 'Inspírate con ambientes de sala, comedor y habitación. Toca un producto en la foto para ver sus colores y detalles en la tienda El Rey.' },
    'proyectos': { t: 'Colchones y muebles para hoteles y negocios | El Rey', d: 'Colchones, camas, salas y comedores por volumen para hoteles, oficinas, fincas y hogares del Eje Cafetero. Pide tu cotización por escrito.' },
    'colchones-pereira': { t: 'Colchones en Pereira con envío gratis | Colchones El Rey', d: 'Visítanos en la vía Cerritos–Pereira, antes del Hotel Sonesta, o pide por WhatsApp. Envío gratis en Pereira y Dosquebradas y asesoría para elegir tu medida.' },
    'colchones-cartago': { t: 'Colchones en Cartago, Valle | Colchones El Rey', d: 'Visítanos en la carrera 6 con calle 11 o pide por WhatsApp con envío gratis en Cartago. Colchones, camas y almohadas con asesoría.' },
    'salas-eje-cafetero': { t: 'Salas y esquineras en el Eje Cafetero | Muebles El Rey', d: 'Elige el color de tu sala en la foto y recíbela en casa, o conócela en Cerritos o Cartago. Envío gratis en 6 ciudades del Eje Cafetero.' },
    'habitacion': { t: 'Camas, colchones y espaldares para tu cuarto | El Rey', d: 'Colchones, camas tapizadas, espaldares y almohadas para armar tu habitación completa. Envío gratis en 6 ciudades y asesoría por WhatsApp.' },
    'sala': { t: 'Salas, sofás y mesas para tu hogar | Muebles El Rey', d: 'Salas, esquineras, sofá camas y complementos en telas que eliges desde tu celular. Envío gratis en 6 ciudades del Eje Cafetero.' },
    'comedor': { t: 'Comedores para tu hogar | Muebles El Rey Pereira', d: 'Comedores con cubierta efecto mármol o madera y sillas tapizadas, de 4 y 6 puestos. Envío gratis en 6 ciudades del Eje Cafetero.' },
    'apartamento-nuevo': { t: 'Amobla tu apartamento: colchón, sala y comedor | El Rey', d: 'Colchón, sala y comedor en una sola compra para estrenar apartamento. Envío gratis en 6 ciudades del Eje Cafetero y asesoría por WhatsApp.' },
    'checkout': { t: 'Finalizar compra | El Rey', d: 'Compra segura en pocos pasos.' },
    'checkout/resultado': { t: 'Resultado de tu pago | El Rey', d: 'Estado de tu pedido.' },
    'legal/terminos': { t: 'Términos y condiciones | El Rey', d: 'Quién te vende, precios, pagos, entregas, derecho de retracto y reversión del pago en la tienda en línea de Colchones El Rey y Muebles El Rey.' },
    'legal/privacidad': { t: 'Privacidad y datos personales | El Rey', d: 'Cómo tratamos tus datos personales según la Ley 1581 de 2012 y cómo ejercer tus derechos en Colchones El Rey y Muebles El Rey.' },
    'legal/garantias': { t: 'Garantías, cambios y retracto | El Rey', d: 'Garantía de cada producto El Rey, cómo pedirla, cambios y derecho de retracto en compras en línea.' }
  };
  // Precio firme = publicado por El Rey y sin "vigencia por confirmar". Solo este precio va a títulos, datos estructurados y catálogos.
  const firm = (p, i) => { const s = p.sizes[i], v = ((p.specs || []).find(([k]) => /^precio$/i.test(k)) || [])[1]; return !!s && !s.ref && !(v && /por confirmar/i.test(v)) };
  const seoProduct = p => {
    const b = p.brand === 'colchones' ? 'Colchones El Rey' : 'Muebles El Rey', i = p.defSize || 0;
    const opts = [firm(p, i) && p.name + ' · $' + p.sizes[i].p.toLocaleString('es-CO') + ' | ' + b, p.name + ' en Pereira y Cartago | ' + b, p.name + ' en Pereira | ' + b, p.name + ' | ' + b, p.name + ' | El Rey'].filter(Boolean);
    let d = ''; for (const x of [p.tagline + '.', ...p.desc.split(/(?<=\.) /).slice(0, 2), 'Envío gratis en 6 ciudades del Eje Cafetero.', 'Asesoría por WhatsApp.']) if ((d + ' ' + x).trim().length <= 160) d = (d + ' ' + x).trim();
    return { t: opts.find(x => x.length <= 60) || opts[opts.length - 1], d };
  };

  if (catalogo) {
    products.forEach(p => {
      p.sizes.forEach((s, i) => { if (!firm(p, i)) { s.ref = true; s.p = 0 } });
      const real = p.sizes.filter(s => !s.ref);
      if (!real.length) { p.price = 0; p.promo = false; p.badge = '' }
      p.specs = p.specs.filter(([k]) => !/^(precio|nombre comercial|fotos)$/i.test(k));
    });
    site.comboOff = 0;
    activa.items = activa.items.filter(id => products.some(p => p.id === id && p.price));
    kb.pay = 'los medios de pago que te confirma el asesor';
    seo.checkout = { t: 'Tu pedido | El Rey', d: 'Revisa tu pedido y envíalo por WhatsApp a un asesor de El Rey.' };
    seo['legal/terminos'].d = 'Cómo hacer tu pedido, precios, entregas, garantía y derecho de retracto en Colchones El Rey y Muebles El Rey.';
    seo['legal/privacidad'].d = 'Qué pasa con tus datos en esta página y cómo ejercer tus derechos según la Ley 1581 de 2012 en Colchones El Rey y Muebles El Rey.';
    seo['legal/garantias'].d = 'Garantía de los productos El Rey, cómo pedirla, cambios y derecho de retracto en compras a distancia.';
  }

  return { products, ship, stores, reviews, reviewsUrl, homes, landings, kb, FABRICS, campaign: activa, site, seo, seoProduct, firm, catalogo, vitrina };
})();
