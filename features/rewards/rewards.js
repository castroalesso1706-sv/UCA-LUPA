import { initRewardsHero } from './hero/hero.js';
import { initHowItWorks } from './how-it-works/how-it-works.js';
import { initCatalog } from './catalog/catalog.js';
import { initLevels } from './levels/levels.js';

const SECTIONS = [
  { selector: '[data-points-card]', init: initRewardsHero },
  { selector: '[data-rewards-steps]', init: initHowItWorks },
  { selector: '[data-rewards-catalog]', init: initCatalog },
  { selector: '[data-rewards-levels]', init: initLevels },
];

function initRewards() {
  SECTIONS.forEach(({ selector, init }) => {
    init(document.querySelector(selector)).catch((error) => console.error(error));
  });
}

initRewards();
