import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { getNewTabNotice, setLinkHref } from '../../../core/scripts/external-link.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';

const DATA_URL = new URL('./data/calls.json', import.meta.url);

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function createIcon(path) {
  const icon = createElement('img', 'call-card__icon');

  icon.src = new URL(path, DATA_URL).href;
  icon.alt = '';
  icon.width = 64;
  icon.height = 52;

  return icon;
}

function createLink({ label, href }) {
  const paragraph = createElement('p', 'call-card__more');
  const link = createElement('a', 'call-card__link');

  link.textContent = label;

  if (setLinkHref(link, href)) {
    const notice = createElement('span', 'visually-hidden');
    notice.textContent = getNewTabNotice();
    link.append(notice);
  }

  paragraph.append(link, '.');
  return paragraph;
}

function createCard({ title, description, icon, link }, order) {
  const item = createElement('li', 'calls__item');
  const card = createElement('article', 'call-card');
  const heading = createElement('h3', 'call-card__title');
  const text = createElement('p', 'call-card__description');

  heading.textContent = title;
  text.textContent = description;
  card.append(createIcon(icon), heading, text);

  if (link) card.append(createLink(link));

  setRevealOrder(item, order);
  item.append(card);

  return item;
}

export async function initCalls(root) {
  if (!root) return;

  const calls = await fetchJson(DATA_URL);

  root.replaceChildren(...calls.map(createCard));
  observeReveal(root.querySelectorAll('.calls__item'));
}
