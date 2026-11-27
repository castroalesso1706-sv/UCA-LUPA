import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';
import { createRewardCard } from '../../../shared/components/reward-card/reward-card.js';

const DATA_URL = new URL('./data/redeem.json', import.meta.url);

function createRedeemItem(reward, order, balance) {
  const item = document.createElement('li');

  item.className = 'redeem__item';
  item.append(createRewardCard(reward, { balance }));
  setRevealOrder(item, order % 2);

  return item;
}

export async function initRedeem(list, account) {
  if (!list) return;

  const rewards = await fetchJson(DATA_URL);
  const balance = account.balance.points;

  list.replaceChildren(...rewards.map((reward, index) => createRedeemItem(reward, index, balance)));
  observeReveal(list.children);
}
