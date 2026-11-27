import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';

const DATA_URL = new URL('./data/levels.json', import.meta.url);

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createLevelCard({ name, range, featured, benefits }, order) {
  const item = createElement('li', 'levels__item');
  const card = createElement('article', 'level-card');
  const header = createElement('div', 'level-card__header');
  const list = createElement('ul', 'level-card__benefits');

  card.classList.toggle('level-card--featured', featured);
  header.append(createElement('h3', 'level-card__name', name), createElement('p', 'level-card__range', range));
  list.append(...benefits.map((benefit) => createElement('li', 'level-card__benefit', benefit)));

  card.append(header, list);
  item.append(card);
  setRevealOrder(item, order);

  return item;
}

export async function initLevels(list) {
  if (!list) return;

  const levels = await fetchJson(DATA_URL);

  list.replaceChildren(...levels.map(createLevelCard));
  observeReveal(list.children);
}
