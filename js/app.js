const $ = (s, base = document) => base.querySelector(s);
const soles = n => `S/ ${n}`;
let telefono = '';

// Sin número, WhatsApp abre y deja elegir el contacto.
const enlaceWa = mensaje => `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
const pedido = (p, sabor) => enlaceWa(`Hola, quiero pedir ${p.pedido}${sabor ? ` sabor ${sabor.toLowerCase()}` : ''} (${soles(p.precio)}).`);

const producto = p => `
  <li class="producto" id="${p.id}">
    <img src="${p.imagen}" alt="${p.alt}" width="900" height="900" loading="lazy">
    <div class="producto-texto">
      <h3>${p.nombre}</h3>
      <p>${p.texto}</p>
      <p class="datos">${p.datos.map(d => `<span>${d}</span>`).join('')}</p>
      ${p.sabores ? `
      <label>Sabor
        <select>${p.sabores.map(s => `<option>${s}</option>`).join('')}</select>
      </label>` : ''}
      <div class="compra">
        <strong class="precio">${soles(p.precio)}</strong>
        <a class="boton" target="_blank" rel="noopener" href="${pedido(p, p.sabores?.[0])}" aria-label="Pedir ${p.nombre}">Pedir</a>
      </div>
    </div>
  </li>`;

const visual = {
  'Té': '<img src="img/mini-te.jpg" alt="" loading="lazy">',
  'Batido': '<img src="img/mini-batido.jpg" alt="" loading="lazy">',
  'Proteína': '<svg><use href="#i-proteina"/></svg>',
  'Aloe': '<svg><use href="#i-aloe"/></svg>',
  'Fibra activa': '<svg><use href="#i-fibra"/></svg>'
};

const combo = c => `
  <li class="combo">
    <div class="combo-fotos" aria-hidden="true">${c.incluye.map(i => visual[i]).join('')}</div>
    <p class="para">${c.para}</p>
    <h3>${c.nombre}</h3>
    <p>${c.incluye.join(' + ')}</p>
    <div class="compra">
      <strong class="precio">${soles(c.precio)}</strong>
      <a class="boton" target="_blank" rel="noopener" aria-label="Pedir combo ${c.nombre}"
        href="${enlaceWa(`Hola, quiero pedir el combo ${c.nombre}: ${c.incluye.join(' + ')} (${soles(c.precio)}).`)}">Pedir</a>
    </div>
  </li>`;

async function iniciar() {
  const r = await fetch('datos/productos.json');
  if (!r.ok) throw new Error(`productos.json: ${r.status}`);
  const d = await r.json();

  telefono = d.local.whatsapp.replace(/\D/g, '');
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = enlaceWa(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $('#mapa').src = `https://www.google.com/maps?ll=${d.local.coordenadas}&z=17&hl=es&output=embed`;
  document.querySelectorAll('.como-llegar').forEach(a => { a.href = `https://www.google.com/maps/dir/?api=1&destination=${d.local.coordenadas}`; });
  $('#horario').innerHTML = d.local.horario.join('<br>');

  $('#lista-productos').innerHTML = d.productos.map(producto).join('');
  d.productos.filter(p => p.sabores).forEach(p => {
    const ficha = $(`#${p.id}`);
    $('select', ficha).addEventListener('change', e => { $('.boton', ficha).href = pedido(p, e.target.value); });
  });
  $('#lista-combos').innerHTML = d.combos.map(combo).join('');
  $('#precio-extra').textContent = soles(d.extras.precio);
  $('#lista-extras').innerHTML = d.extras.lista.map(e => `
    <li><a target="_blank" rel="noopener" href="${enlaceWa(`Hola, quiero agregar un extra: ${e.nombre} (${soles(d.extras.precio)}).`)}">
      <strong>${e.nombre}</strong><span>${e.texto}</span></a></li>`).join('');
}

iniciar().catch(e => {
  console.error(e);
  $('#lista-productos').innerHTML = '<li>No pudimos cargar el menú. Recarga la página.</li>';
});
