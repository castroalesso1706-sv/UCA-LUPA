import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';

const DATA_URL = new URL('./data/gallery.json', import.meta.url);
const LOADED_CLASS = 'is-loaded';

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function createImage({ name, src, width, height }, isPriority) {
  const image = createElement('img', 'gallery__image');

  image.src = new URL(src, DATA_URL).href;
  image.alt = name;
  image.width = width;
  image.height = height;
  image.decoding = 'async';
  image.loading = isPriority ? 'eager' : 'lazy';
  image.fetchPriority = isPriority ? 'high' : 'auto';

  if (image.complete) {
    image.classList.add(LOADED_CLASS);
  } else {
    image.addEventListener('load', () => image.classList.add(LOADED_CLASS), { once: true });
  }

  return image;
}

function createItem(item, order, isPriority) {
  const listItem = createElement('li', 'gallery__item');
  const frame = createElement('div', 'gallery__frame');

  listItem.style.setProperty('--item-ratio', `${item.width} / ${item.height}`);
  listItem.style.setProperty('--item-grow', (item.width / item.height).toFixed(4));
  setRevealOrder(listItem, order);

  frame.append(createImage(item, isPriority));
  listItem.append(frame);

  return listItem;
}

function createRow({ label, layout, items }, rowIndex) {
  const row = createElement('ul', `gallery__row gallery__row--${layout}`);

  row.setAttribute('aria-label', label);
  if (layout !== 'full') row.classList.add('container', 'container--wide');

  row.append(...items.map((item, index) => createItem(item, index, rowIndex === 0)));
  return row;
}

export async function initGallery(root) {
  if (!root) return;

  const rows = await fetchJson(DATA_URL);

  root.replaceChildren(...rows.map(createRow));
  observeReveal(root.querySelectorAll('.gallery__item'));
}
