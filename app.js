'use strict';
/* Mini Catálogo · Juano Labs · @diegx_xd_gl */
const $ = id => document.getElementById(id);
const LS = 'mini-catalogo-v2';
const TEMAS = [
  { n: 'Coral', a: '#ff5a5f', bg: '#fff7f3', tx: '#1d1412' }, { n: 'Menta', a: '#10b981', bg: '#f2fbf7', tx: '#0f1f18' },
  { n: 'Uva', a: '#7c3aed', bg: '#f7f4ff', tx: '#1a1330' }, { n: 'Noche', a: '#ffa53b', bg: '#111015', tx: '#f6f3ff' },
  { n: 'Cielo', a: '#0ea5e9', bg: '#f2f9ff', tx: '#0b1b2b' }, { n: 'Mono', a: '#111111', bg: '#ffffff', tx: '#111111' }
];
const DEMO = {
  tienda: 'Dulce Antojo', wa: '', ig: '', moneda: 'USD', lema: 'Postres caseros hechos con amor 🍰', tema: 0,
  prods: [
    { id: 1, nombre: 'Cheesecake de maracuyá', precio: '4.50', desc: 'Porción individual, base de galleta.', cat: 'Postres', foto: '', emoji: '🍰', agotado: false },
    { id: 2, nombre: 'Brownie con nuez', precio: '2.25', desc: 'Húmedo por dentro, crujiente por fuera.', cat: 'Postres', foto: '', emoji: '🍫', agotado: false },
    { id: 3, nombre: 'Café de especialidad', precio: '3.00', desc: 'Grano de Loja, filtrado.', cat: 'Bebidas', foto: '', emoji: '☕', agotado: false },
    { id: 4, nombre: 'Caja sorpresa x6', precio: '12.00', desc: 'Seis mini postres variados.', cat: 'Combos', foto: '', emoji: '🎁', agotado: true }
  ]
};
let st;
try { st = JSON.parse(localStorage.getItem(LS)) || structuredClone(DEMO); } catch { st = structuredClone(DEMO); }
let sig = Math.max(0, ...st.prods.map(p => p.id)) + 1;

/* ---------- editor ---------- */
['tienda', 'wa', 'ig', 'moneda', 'lema'].forEach(k => { $(k).value = st[k] || ''; $(k).addEventListener('input', () => { st[k] = $(k).value; cambio(); }); });
$('temas').replaceChildren(...TEMAS.map((t, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.background = 'linear-gradient(135deg,' + t.a + ' 50%,' + t.bg + ' 50%)';
  b.setAttribute('aria-label', 'Estilo ' + t.n); b.setAttribute('aria-pressed', String(i === st.tema));
  b.onclick = () => { st.tema = i; $('temas').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); cambio(); };
  return b;
}));

function campo(p, k, ph, cls, max) {
  const i = document.createElement('input'); i.className = 'in' + (cls ? ' ' + cls : ''); i.placeholder = ph; i.value = p[k] || ''; i.maxLength = max || 60;
  i.setAttribute('aria-label', ph); if (k === 'precio') i.inputMode = 'decimal';
  i.oninput = () => { p[k] = i.value; cambio(); }; return i;
}
function pintarProds() {
  $('prods').replaceChildren(...st.prods.map(p => {
    const d = document.createElement('div'); d.className = 'prod';
    const ph = document.createElement('label'); ph.className = 'ph'; ph.title = 'Cambiar foto';
    if (p.foto) ph.style.backgroundImage = 'url(' + p.foto + ')'; else ph.textContent = p.emoji || '📷';
    const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.className = 'sr';
    fi.onchange = () => fi.files[0] && comprimir(fi.files[0]).then(u => { p.foto = u; pintarProds(); cambio(); });
    ph.append(fi);
    const f = document.createElement('div'); f.className = 'f';
    f.append(campo(p, 'nombre', 'Nombre del producto'), campo(p, 'precio', 'Precio', '', 12), campo(p, 'desc', 'Descripción corta', 'wide', 90), campo(p, 'cat', 'Categoría', '', 20));
    const ag = document.createElement('label'); ag.className = 'row dim'; ag.style.fontSize = '.8rem';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!p.agotado; cb.onchange = () => { p.agotado = cb.checked; cambio(); };
    ag.append(cb, document.createTextNode('Agotado')); f.append(ag);
    const act = document.createElement('div'); act.className = 'act';
    const up = document.createElement('button'); up.type = 'button'; up.className = 'btn sm ghost'; up.textContent = '↑'; up.setAttribute('aria-label', 'Subir');
    up.onclick = () => { const i = st.prods.indexOf(p); if (i > 0) { st.prods.splice(i - 1, 0, st.prods.splice(i, 1)[0]); pintarProds(); cambio(); } };
    const x = document.createElement('button'); x.type = 'button'; x.className = 'btn sm ghost'; x.textContent = '✕'; x.setAttribute('aria-label', 'Eliminar');
    x.onclick = () => { st.prods.splice(st.prods.indexOf(p), 1); pintarProds(); cambio(); };
    act.append(up, x);
    d.append(ph, f, act); return d;
  }));
}
$('add').onclick = () => { st.prods.push({ id: sig++, nombre: '', precio: '', desc: '', cat: '', foto: '', emoji: '🛍️', agotado: false }); pintarProds(); cambio(); $('prods').lastElementChild.querySelector('input.in').focus(); };

function comprimir(file) {
  return new Promise((res, rej) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const s = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .78));
    };
    im.onerror = rej; im.src = u;
  });
}

/* ---------- guardar ---------- */
let t;
function cambio() {
  clearTimeout(t);
  t = setTimeout(() => {
    try { localStorage.setItem(LS, JSON.stringify(st)); } catch { JL.toast('Demasiadas fotos para guardar en el navegador; descarga un respaldo.'); }
    $('preview').srcdoc = generar();
  }, 200);
}
$('exportar').onclick = () => JL.download(new Blob([JSON.stringify(st)], { type: 'application/json' }), 'respaldo-' + slug(st.tienda) + '.json');
$('importar').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(x => { const d = JSON.parse(x); if (!Array.isArray(d.prods)) throw 0; localStorage.setItem(LS, JSON.stringify(d)); location.reload(); })
    .catch(() => JL.toast('Ese archivo no es un respaldo válido'));
};

/* ---------- generar la tienda ---------- */
const slug = s => (s || 'tienda').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tienda';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function generar() {
  const T = TEMAS[st.tema] || TEMAS[0];
  const datos = {
    tienda: st.tienda || 'Mi tienda', wa: (st.wa || '').replace(/\D/g, ''), moneda: st.moneda || 'USD',
    prods: st.prods.filter(p => p.nombre).map(p => ({ id: p.id, n: p.nombre, p: Math.round((parseFloat(String(p.precio).replace(',', '.')) || 0) * 100), d: p.desc, c: p.cat || 'Productos', f: p.foto, e: p.emoji || '🛍️', x: !!p.agotado }))
  };
  const json = JSON.stringify(datos).replace(/</g, '\\u003c').replace(new RegExp('[' + String.fromCharCode(0x2028, 0x2029) + ']', 'g'), '');
  const ig = (st.ig || '').replace(/^@/, '').trim();
  const igOk = /^[\w.]{1,30}$/.test(ig);
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(datos.tienda) + '</title>' +
  '<meta name="description" content="' + esc(st.lema) + '"><style>' +
  ':root{--a:' + T.a + ';--bg:' + T.bg + ';--tx:' + T.tx + '}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
  'header{padding:28px 18px 14px;text-align:center}h1{margin:0;font-size:30px;letter-spacing:-.03em}header p{margin:6px 0 0;opacity:.75}' +
  '.ig{display:inline-block;margin-top:10px;font-weight:700;color:var(--a);text-decoration:none}' +
  '.bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:10px 14px;display:grid;gap:8px;box-shadow:0 6px 14px -12px #0006}' +
  '.bar input{width:100%;padding:11px 14px;border-radius:12px;border:1px solid #8884;background:transparent;color:inherit;font:inherit}' +
  '.cats{display:flex;gap:6px;overflow-x:auto}.cats button{flex:0 0 auto;padding:7px 13px;border-radius:99px;border:1px solid #8885;background:none;color:inherit;font:600 14px inherit;cursor:pointer}' +
  '.cats button.on{background:var(--a);border-color:var(--a);color:#fff}' +
  'main{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;padding:12px 12px 120px;max-width:980px;margin:auto}' +
  '.p{border-radius:18px;overflow:hidden;background:#8881;display:flex;flex-direction:column}.p .im{aspect-ratio:1;background:#8882 center/cover;display:grid;place-items:center;font-size:54px}' +
  '.p .b{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.p h3{margin:0;font-size:15px}.p small{opacity:.7;font-size:12.5px}' +
  '.p .r{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:6px}.p .pr{font-weight:800}' +
  '.p button{border:0;border-radius:10px;background:var(--a);color:#fff;font:700 14px inherit;padding:7px 12px;cursor:pointer}.p.x{opacity:.55}.p.x button{background:#888}' +
  '.cart{position:fixed;left:12px;right:12px;bottom:12px;max-width:560px;margin:auto;background:var(--a);color:#fff;border-radius:18px;padding:14px 16px;display:none;align-items:center;justify-content:space-between;gap:10px;box-shadow:0 18px 40px -14px #000a;font-weight:700}' +
  '.cart.on{display:flex}.cart a{background:#fff;color:#111;text-decoration:none;border-radius:12px;padding:10px 14px;font-weight:800}.cart button{background:none;border:0;color:#fff;font:inherit;text-decoration:underline;cursor:pointer}' +
  'footer{text-align:center;font-size:12px;opacity:.6;padding:0 0 110px}footer a{color:inherit}' +
  '</style></head><body><header><h1>' + esc(datos.tienda) + '</h1>' + (st.lema ? '<p>' + esc(st.lema) + '</p>' : '') +
  (igOk ? '<a class="ig" href="https://www.instagram.com/' + esc(ig) + '/" target="_blank" rel="noopener">@' + esc(ig) + '</a>' : '') + '</header>' +
  '<div class="bar"><input id="q" placeholder="Buscar…" aria-label="Buscar productos"><div class="cats" id="cats"></div></div><main id="grid"></main>' +
  '<div class="cart" id="cart"><span id="ct"></span><span><button id="vaciar">Vaciar</button> <a id="pedir" target="_blank" rel="noopener">Pedir por WhatsApp</a></span></div>' +
  '<footer>Catálogo creado gratis con <a href="https://juanogloja.github.io/mini-catalogo/" target="_blank" rel="noopener">Mini Catálogo</a> · @diegx_xd_gl</footer>' +
  '<script>"use strict";const D=' + json + ';const $=i=>document.getElementById(i);const fm=c=>new Intl.NumberFormat("es",{style:"currency",currency:D.moneda}).format(c/100);' +
  'let cat="Todo",cart={};const cats=["Todo",...new Set(D.prods.map(p=>p.c))];' +
  'function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}' +
  'function pc(){$("cats").replaceChildren(...cats.map(c=>{const b=el("button",c===cat?"on":"",c);b.onclick=()=>{cat=c;pc();pg()};return b}))}' +
  'function pg(){const q=$("q").value.toLowerCase();$("grid").replaceChildren(...D.prods.filter(p=>(cat==="Todo"||p.c===cat)&&(p.n+" "+(p.d||"")).toLowerCase().includes(q)).map(p=>{' +
  'const d=el("article","p"+(p.x?" x":"")),im=el("div","im");if(p.f)im.style.backgroundImage="url("+p.f+")";else im.textContent=p.e;' +
  'const b=el("div","b");b.append(el("h3","",p.n));if(p.d)b.append(el("small","",p.d));const r=el("div","r");r.append(el("span","pr",fm(p.p)));' +
  'const bt=el("button","",p.x?"Agotado":(cart[p.id]?"+1 ("+cart[p.id]+")":"Agregar"));bt.disabled=p.x;bt.onclick=()=>{cart[p.id]=(cart[p.id]||0)+1;pg();pk()};r.append(bt);b.append(r);d.append(im,b);return d}))}' +
  'function pk(){const it=D.prods.filter(p=>cart[p.id]);const n=it.reduce((a,p)=>a+cart[p.id],0),t=it.reduce((a,p)=>a+cart[p.id]*p.p,0);$("cart").classList.toggle("on",n>0);' +
  '$("ct").textContent=n+" producto"+(n>1?"s":"")+" · "+fm(t);const msg="¡Hola "+D.tienda+"! Quiero pedir:\\n"+it.map(p=>"• "+cart[p.id]+" x "+p.n+" ("+fm(p.p*cart[p.id])+")").join("\\n")+"\\n\\nTotal: "+fm(t);' +
  '$("pedir").href="https://wa.me/"+D.wa+"?text="+encodeURIComponent(msg)}' +
  '$("vaciar").onclick=()=>{cart={};pg();pk()};$("q").oninput=pg;pc();pg();pk();<\/script></body></html>';
}
$('descargar').onclick = () => {
  if (!st.prods.some(p => p.nombre)) return JL.toast('Añade al menos un producto');
  if (!(st.wa || '').replace(/\D/g, '')) JL.toast('Ojo: sin número de WhatsApp los pedidos no te llegarán');
  JL.download(new Blob([generar()], { type: 'text/html' }), slug(st.tienda) + '.html'); JL.confetti(80);
};

pintarProds(); cambio();
