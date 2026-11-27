import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';
import { createRewardCard } from '../../../shared/components/reward-card/reward-card.js';

const DATA_URL = new URL('./data/rewards.json', import.meta.url);

function createCatalogItem(reward, order) {
  const item = document.createElement('li');

  item.className = 'catalog__item';
  item.append(createRewardCard(reward));
  setRevealOrder(item, order);

  return item;
}

export async function initCatalog(list) {
  if (!list) return;

  const rewards = await fetchJson(DATA_URL);

  list.replaceChildren(...rewards.map(createCatalogItem));
  observeReveal(list.children);
}
