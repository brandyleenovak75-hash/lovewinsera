// Read the current published indexes, so all views reflect the same deployment.
const embed = document.body.classList.contains('embed');
const loadIndex = async (path) => {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return new DOMParser().parseFromString(await response.text(), 'text/html');
};
const absolute = (value, base) => new URL(value, new URL(base, location.origin)).href;
function makeLink(item, className) {
  const link = document.createElement('a');
  link.className = className;
  link.href = item.url;
  if (embed) { link.target = '_blank'; link.rel = 'noopener'; }
  if (item.image) {
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.alt || '';
    link.append(image);
  }
  const details = document.createElement('div');
  details.className = 'details';
  const title = document.createElement('h3');
  title.textContent = item.title;
  details.append(title);
  if (item.description) {
    const description = document.createElement('p');
    description.textContent = item.description;
    details.append(description);
  }
  const cta = document.createElement('span');
  cta.className = 'cta';
  cta.textContent = item.cta;
  details.append(cta);
  link.append(details);
  return link;
}
function showFeature(id, item) {
  document.getElementById(id).replaceWith(Object.assign(makeLink(item, 'feature-link'), { id }));
}
function showTiles(id, items) {
  const tiles = document.getElementById(id);
  if (tiles) tiles.replaceChildren(...items.map(item => makeLink(item, 'tile')));
}
async function blog() {
  const path = '/blog/';
  const index = await loadIndex(path);
  const articles = [...index.querySelectorAll('#index .grid article.card > a')].map(card => ({
    title: card.querySelector('h2').textContent.trim(),
    image: card.querySelector('img') ? absolute(card.querySelector('img').getAttribute('src'), path) : null,
    alt: card.querySelector('img')?.alt,
    description: card.querySelector('time')?.textContent.trim() || '',
    url: absolute(card.getAttribute('href'), path), cta: 'Read article →'
  }));
  if (!articles.length) return;
  showFeature('latest-article', articles[0]);
  showTiles('article-tiles', articles.slice(1));
}
async function shop() {
  const path = '/storefront/';
  const index = await loadIndex(path);
  const offerings = [];
  // The existing jewelry list is also the source of truth for sold status.
  const script = [...index.scripts].find(element => element.textContent.includes('const products='));
  const products = script?.textContent.match(/const products\s*=\s*(\[[\s\S]*?\]);/);
  if (products) {
    for (const product of JSON.parse(products[1])) {
      if (product.sold) continue;
      offerings.push({ title: product.name, image: absolute(product.image, path),
        description: `Jewelry · Piece ${String(product.id).padStart(3, '0')}`,
        url: absolute('#jewelry', path), cta: 'Explore jewelry →', added: product.added || '9999-12-31' });
    }
  }
  for (const card of index.querySelectorAll('#merch article, #moves .move-options article, #digital article')) {
    const button = card.querySelector('a.button');
    const title = card.querySelector('h3');
    if (!button || !title || card.querySelector('.sold-label') || card.dataset.sold === 'true') continue;
    const image = card.querySelector('img');
    offerings.push({ title: title.textContent.trim(), image: image ? absolute(image.getAttribute('src'), path) : null,
      alt: image?.alt, description: card.querySelector('p')?.textContent.trim(),
      url: absolute(`#${card.closest('.department-view').id}`, path), cta: 'Explore offering →',
      added: card.dataset.added || '9999-12-31' });
  }
  offerings.sort((a, b) => b.added.localeCompare(a.added));
  if (offerings.length) showFeature('latest-offering', offerings[0]);
  const departments = [...index.querySelectorAll('.department-card')].map(card => ({
    title: card.querySelector('h2').textContent.trim(),
    image: card.querySelector('img') ? absolute(card.querySelector('img').getAttribute('src'), path) : null,
    description: card.querySelector('p')?.textContent.trim(),
    url: absolute(card.getAttribute('href'), path), cta: card.querySelector('.department-cta').textContent.trim()
  }));
  showTiles('department-tiles', departments);
}
if (document.getElementById('latest-article')) blog().catch(console.error);
if (document.getElementById('latest-offering')) shop().catch(console.error);
