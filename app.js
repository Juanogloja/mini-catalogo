'use strict';
const by = id => document.getElementById(id);
const products = [];
let lastRemoved = null;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
function parsePrice(input) {
  const normalized = input.trim();
  if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(normalized)) return null;
  const [units, cents = '00'] = normalized.split(/[.,]/);
  return Number(units) * 100 + Number(cents.padEnd(2, '0'));
}
function whatsapp(raw) {
  if (!raw.trim()) return '';
  if (!/^\+?[\d .()-]+$/.test(raw.trim())) return null;
  let number = raw.replace(/\D/g, '');
  if (/^09\d{8}$/.test(number)) number = '593' + number.slice(1);
  return /^[1-9]\d{7,14}$/.test(number) ? 'https://wa.me/' + number : null;
}
const businessName = () => by('business').value.trim() || 'My Catalog';
const status = message => { by('status').textContent = message; };
function render() {
  by('preview-name').textContent = businessName();
  by('empty').hidden = products.length > 0;
  by('download').disabled = by('copy').disabled = products.length === 0;
  const undo = by('undo-remove');
  if (undo) {
    undo.hidden = undo.disabled = !lastRemoved;
    if (lastRemoved) undo.setAttribute('aria-label', 'Undo removal of ' + lastRemoved.item.name);
  }
  const list = by('products');
  list.replaceChildren();
  products.forEach((item, index) => {
    const row = document.createElement('li');
    const info = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = item.name;
    info.append(name);
    if (item.description) {
      const description = document.createElement('div');
      description.textContent = item.description;
      info.append(description);
    }
    const price = document.createElement('span');
    price.textContent = money.format(item.cents / 100);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + item.name);
    remove.addEventListener('click', () => {
      const removed = products.splice(index, 1)[0];
      lastRemoved = { item: removed, index };
      render(); status('Removed ' + removed.name + '. You can undo this.');
      const control = list.children[Math.min(index, list.children.length - 1)]?.querySelector('button');
      (control || by('product')).focus();
    });
    row.append(info, price, remove);
    list.append(row);
  });
}
function makeCatalog(name, entries, contact) {
  const list = entries.map(item => '<li><div><strong>' + escapeHtml(item.name) + '</strong>' + (item.description ? '<p>' + escapeHtml(item.description) + '</p>' : '') + '</div><span>' + escapeHtml(money.format(item.cents / 100)) + '</span></li>').join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>' + escapeHtml(name) + '</title><style>*{box-sizing:border-box}body{margin:0;padding:2rem 1rem;background:#f7f4ff;color:#241742;font:1rem system-ui,sans-serif}main{max-width:42rem;margin:auto}h1{font-size:clamp(2rem,7vw,4rem);overflow-wrap:anywhere}ul{list-style:none;padding:0;display:grid;gap:.75rem}li{padding:1rem;border-radius:1rem;background:white;display:flex;align-items:start;justify-content:space-between;gap:1rem}li div{min-width:0;overflow-wrap:anywhere}li span{flex:none;font-weight:700}li p{margin:.3rem 0 0}a{display:inline-block;padding:.7rem 1rem;background:#241742;color:white;border-radius:.65rem;text-decoration:none}</style></head><body><main><header><p>CATALOG</p><h1>' + escapeHtml(name) + '</h1></header><ul>' + list + '</ul>' + (contact ? '<a rel="noopener noreferrer" href="' + escapeHtml(contact) + '">Ask on WhatsApp</a>' : '') + '</main></body></html>';
}
by('entry').addEventListener('submit', event => {
  event.preventDefault();
  const name = by('product').value.trim();
  const cents = parsePrice(by('price').value);
  if (!name || cents === null) { status('Enter a product name and a valid price, such as 12.50.'); (name ? by('price') : by('product')).focus(); return; }
  products.push({name, cents, description: by('description').value.trim()});
  by('entry').reset(); render(); status('Product added.'); by('product').focus();
});
by('undo-remove')?.addEventListener('click', () => {
  if (!lastRemoved) return;
  const { item, index } = lastRemoved;
  lastRemoved = null;
  products.splice(index, 0, item);
  render();
  status('Restored ' + item.name + '.');
  (by('products').children[index]?.querySelector('button') || by('product')).focus();
});
by('business').addEventListener('input', () => { by('preview-name').textContent = businessName(); });
function exportContact() {
  const contact = whatsapp(by('whatsapp').value);
  if (contact === null) { status('Check the WhatsApp number or leave the field blank.'); by('whatsapp').focus(); }
  return contact;
}
by('download').addEventListener('click', () => {
  const contact = exportContact();
  if (contact === null || !products.length) return;
  const file = new Blob([makeCatalog(businessName(), products, contact)], {type:'text/html;charset=utf-8'});
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = 'catalog.html'; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status('HTML catalog downloaded.');
});
by('copy').addEventListener('click', async () => {
  const contact = exportContact();
  if (contact === null || !products.length) return;
  const content = [businessName(), '', ...products.map(item => item.name + ' · ' + money.format(item.cents / 100) + (item.description ? '\n' + item.description : '')), ...(contact ? ['', 'WhatsApp: ' + contact] : [])].join('\n');
  try {
    await navigator.clipboard.writeText(content);
    status('Catalog copied as plain text.');
  } catch {
    let textarea = by('copy-content');
    if (!textarea) { textarea = document.createElement('textarea'); textarea.id = 'copy-content'; textarea.rows = 8; textarea.readOnly = true; textarea.setAttribute('aria-label', 'Catalog text ready to copy'); by('status').after(textarea); }
    textarea.value = content; textarea.focus(); textarea.select();
    status('The catalog text is selected. Copy it manually.');
  }
});
render();
