import { formatNumber } from '../count-up/count-up.js';
import { createIconBadge } from '../icon-badge/icon-badge.js';

const ICON_URL = new URL('./images/icon-cup.svg', import.meta.url).href;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createCost(points) {
  const cost = createElement('div', 'reward-card__cost');
  const amount = createElement('p', 'reward-card__amount');

  amount.append(
    createElement('span', 'reward-card__points', formatNumber(points)),
    createElement('span', 'reward-card__points-label', 'puntos'),
  );
  cost.append(amount, createIconBadge(ICON_URL, 'glass', 'reward-card__icon'));

  return cost;
}

function createAction(title, missingPoints) {
  const button = createElement('button', 'button button--block reward-card__action');

  button.type = 'button';

  if (missingPoints > 0) {
    button.disabled = true;
    button.classList.add('reward-card__action--locked');
    button.textContent = `Te faltan ${formatNumber(missingPoints)} puntos`;
    return button;
  }

  button.classList.add('button--outline');
  button.textContent = 'Canjear';
  button.setAttribute('aria-label', `Canjear ${title}`);
  return button;
}

export function createRewardCard({ points, tag, title, description }, { balance = Infinity } = {}) {
  const card = createElement('article', 'reward-card');
  const body = createElement('div', 'reward-card__body');

  body.append(
    createElement('span', 'reward-card__tag', tag),
    createElement('h3', 'reward-card__title', title),
    createElement('p', 'reward-card__description', description),
    createAction(title, points - balance),
  );
  card.append(createCost(points), body);

  return card;
}
