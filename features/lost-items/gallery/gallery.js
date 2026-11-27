import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { normalizeText } from '../../../core/scripts/text.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';

const ITEMS_URL = new URL('./data/items.json', import.meta.url);
const PAGE_SIZE = 12;
const COLUMNS = 4;
export const EMPTY_FILTERS = { query: '', category: null, location: null, faculty: null };

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createLabeledLine(className, hiddenLabel, ...content) {
  const line = createElement('p', className);
  line.append(createElement('span', 'visually-hidden', hiddenLabel), ...content);
  return line;
}

function createCard(item, order) {
  const card = createElement('li', 'lost-card');
  const media = createElement('div', 'lost-card__media');
  const image = createElement('img', 'lost-card__image');
  const swatch = createElement('span', 'lost-card__swatch');

  image.src = new URL(item.image, ITEMS_URL).href;
  image.alt = item.name;
  image.width = 640;
  image.height = 640;
  image.loading = 'lazy';
  image.decoding = 'async';
  media.append(image);

  swatch.setAttribute('aria-hidden', 'true');
  swatch.style.setProperty('--swatch', item.color.swatch);

  card.append(
    media,
    createElement('h3', 'lost-card__name', item.name),
    createLabeledLine('lost-card__color', 'Color: ', swatch, item.color.label),
    createLabeledLine('lost-card__location', 'Ubicación: ', item.locationLabel),
  );
  setRevealOrder(card, order % COLUMNS);

  return card;
}

function enrichItems(items, { categories, locations }) {
  const categoryLabels = new Map(categories.map(({ id, label }) => [id, label]));
  const locationLabels = new Map(locations.map(({ id, label }) => [id, label]));

  return items.map((item) => {
    const locationLabel = locationLabels.get(item.location) ?? '';
    const categoryLabel = categoryLabels.get(item.category) ?? '';

    return {
      ...item,
      locationLabel,
      searchText: normalizeText([item.name, item.color.label, locationLabel, categoryLabel].join(' ')),
    };
  });
}

function matchesFilters(item, { query, category, location, faculty }) {
  if (category && item.category !== category) return false;
  if (location && item.location !== location) return false;
  if (faculty && item.faculty !== faculty) return false;

  const normalizedQuery = normalizeText(query);
  return !normalizedQuery || item.searchText.includes(normalizedQuery);
}

export async function initGallery(root, store, catalog) {
  if (!root) return;

  const grid = root.querySelector('[data-lost-grid]');
  const summary = root.querySelector('[data-lost-summary]');
  const empty = root.querySelector('[data-lost-empty]');
  const moreButton = root.querySelector('[data-lost-more]');
  const resetButton = root.querySelector('[data-lost-reset]');

  const items = enrichItems(await fetchJson(ITEMS_URL), catalog);
  let filtered = [];
  let visibleCount = 0;

  const updateMeta = () => {
    const total = filtered.length;
    const noun = total === 1 ? 'objeto' : 'objetos';

    summary.textContent = total ? `Mostrando ${visibleCount} de ${total} ${noun}` : '';
    empty.hidden = total > 0;
    moreButton.hidden = visibleCount >= total;
  };

  const showNextPage = () => {
    const nextItems = filtered.slice(visibleCount, visibleCount + PAGE_SIZE);
    const cards = nextItems.map(createCard);

    grid.append(...cards);
    observeReveal(cards);
    visibleCount += nextItems.length;
    updateMeta();

    return cards;
  };

  const applyFilters = (state) => {
    filtered = items.filter((item) => matchesFilters(item, state));
    visibleCount = 0;
    grid.replaceChildren();
    showNextPage();
  };

  moreButton.addEventListener('click', () => {
    const [firstNewCard] = showNextPage();
    firstNewCard?.setAttribute('tabindex', '-1');
    firstNewCard?.focus({ preventScroll: true });
  });

  resetButton.addEventListener('click', () => store.update(EMPTY_FILTERS));

  store.subscribe(applyFilters);
  applyFilters(store.getState());
}
