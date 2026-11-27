import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { animateCount, formatNumber } from '../../../shared/components/count-up/count-up.js';
import { createIconBadge } from '../../../shared/components/icon-badge/icon-badge.js';
import { createProgressBar, startProgressBar } from '../../../shared/components/progress-bar/progress-bar.js';
import { onceVisible } from '../../../shared/components/reveal/reveal.js';

const DATA_URL = new URL('./data/points.json', import.meta.url);
const ICON_URL = new URL('./images/icon-lupa.svg', import.meta.url).href;
const ANIMATED_CLASS = 'is-animated';
const HIGHLIGHT_CLASS = 'is-highlighted';
const BALANCE_DELAY = 250;
const BALANCE_DURATION = 1800;
const EARNED_DURATION = 900;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createAnimatedValue(className, finalText) {
  const wrapper = createElement('span', className);
  const visual = createElement('span', `${className}-visual`, '0');
  const accessible = createElement('span', 'visually-hidden', finalText);

  visual.setAttribute('aria-hidden', 'true');
  wrapper.append(visual, accessible);

  return { wrapper, visual };
}

function createHeader({ program, level }) {
  const header = createElement('div', 'points-card__header');
  const brand = createElement('p', 'points-card__brand');

  brand.append(createIconBadge(ICON_URL, 'yellow', 'points-card__icon'), program);
  header.append(brand, createElement('span', 'points-card__badge', level));

  return header;
}

function createProgress({ progress, points, goal }) {
  const bar = createProgressBar({ value: progress, label: `Progreso hacia ${goal.reward}` });
  const remaining = Math.max(goal.points - points, 0);

  bar.classList.add('points-card__progress');

  const caption = createElement(
    'p',
    'points-card__goal',
    `Te faltan ${formatNumber(remaining)} puntos para ${goal.reward}`,
  );

  return [bar, caption];
}

function renderCard(card, data) {
  const balance = createElement('p', 'points-card__balance');
  const balanceValue = createAnimatedValue('points-card__value', `${formatNumber(data.points)} puntos`);
  const latest = createElement('div', 'points-card__latest');
  const earned = createElement('p', 'points-card__earned');
  const earnedValue = createAnimatedValue('points-card__earned-value', `+${formatNumber(data.latest.points)} puntos`);

  balanceValue.visual.textContent = '0';
  earnedValue.visual.textContent = '+0';
  balance.append(balanceValue.wrapper, createElement('span', 'points-card__unit', 'puntos'));
  earned.append(earnedValue.wrapper, createElement('span', 'points-card__earned-unit', 'puntos'));
  latest.append(createElement('p', 'points-card__latest-label', data.latest.label), earned);

  const [progressBar, goalCaption] = createProgress(data);

  card.replaceChildren(createHeader(data), balance, progressBar, goalCaption, latest);

  return { balance: balanceValue.visual, earned: earnedValue.visual, earnedBlock: earned, progressBar };
}

function playAnimation(card, targets, data) {
  card.classList.add(ANIMATED_CLASS);
  startProgressBar(targets.progressBar);

  window.setTimeout(async () => {
    await animateCount(targets.balance, data.points, { duration: BALANCE_DURATION });
    await animateCount(targets.earned, data.latest.points, { duration: EARNED_DURATION, prefix: '+' });
    targets.earnedBlock.classList.add(HIGHLIGHT_CLASS);
  }, BALANCE_DELAY);
}

export async function initRewardsHero(card) {
  if (!card) return;

  const data = await fetchJson(DATA_URL);
  const targets = renderCard(card, data);

  onceVisible(card, () => playAnimation(card, targets, data));
}
