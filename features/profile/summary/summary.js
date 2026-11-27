import { animateCount, formatNumber } from '../../../shared/components/count-up/count-up.js';
import { createProgressBar, startProgressBar } from '../../../shared/components/progress-bar/progress-bar.js';
import { onceVisible } from '../../../shared/components/reveal/reveal.js';

const COUNT_DELAY = 250;
const COUNT_DURATION = 1800;

function animateCard(card, bar, valueElement, target) {
  onceVisible(card, () => {
    startProgressBar(bar);
    window.setTimeout(() => animateCount(valueElement, target, { duration: COUNT_DURATION }), COUNT_DELAY);
  });
}

function renderBalance(card, { points, progress, goal }) {
  const bar = createProgressBar({ value: progress, label: `Progreso hacia ${goal.reward}`, variant: 'gold-dark' });
  const remaining = Math.max(goal.points - points, 0);

  bar.classList.add('balance-card__progress');
  card.querySelector('[data-balance-progress]').replaceWith(bar);
  card.querySelector('[data-balance-label]').textContent = `${formatNumber(points)} puntos`;
  card.querySelector('[data-balance-goal]').textContent =
    `Te faltan ${formatNumber(remaining)} puntos para ${goal.reward} (${formatNumber(goal.points)} puntos).`;

  animateCard(card, bar, card.querySelector('[data-balance-value]'), points);
}

function renderTier(card, { name, yearPoints, next }) {
  const progress = (yearPoints / next.points) * 100;
  const remaining = Math.max(next.points - yearPoints, 0);
  const bar = createProgressBar({ value: progress, label: `Progreso hacia el nivel ${next.name}`, variant: 'navy' });

  bar.classList.add('tier-card__progress');
  card.querySelector('[data-tier-progress]').replaceWith(bar);
  card.querySelector('[data-tier-name]').textContent = name;
  card.querySelector('[data-tier-label]').textContent = `${formatNumber(yearPoints)} puntos`;
  card.querySelector('[data-tier-target]').textContent = `${formatNumber(next.points)} · ${next.name}`;
  card.querySelector('[data-tier-hint]').textContent = `Te faltan ${formatNumber(remaining)} puntos para ${next.benefit}.`;

  animateCard(card, bar, card.querySelector('[data-tier-points]'), yearPoints);
}

export function initSummary({ balanceCard, tierCard }, account) {
  if (balanceCard) renderBalance(balanceCard, account.balance);
  if (tierCard) renderTier(tierCard, account.tier);
}
