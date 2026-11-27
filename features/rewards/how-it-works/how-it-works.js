import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';
import { createIconBadge } from '../../../shared/components/icon-badge/icon-badge.js';

const DATA_URL = new URL('./data/steps.json', import.meta.url);

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createStep({ title, description, icon, tone }, order) {
  const item = createElement('li', 'step');
  const body = createElement('div', 'step__body');

  body.append(createElement('h3', 'step__title', title), createElement('p', 'step__description', description));
  item.append(createIconBadge(new URL(icon, DATA_URL).href, tone, 'step__icon'), body);
  setRevealOrder(item, order);

  return item;
}

export async function initHowItWorks(list) {
  if (!list) return;

  const steps = await fetchJson(DATA_URL);

  list.replaceChildren(...steps.map(createStep));
  observeReveal(list.children);
}
