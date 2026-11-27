import { initCarousel } from './carousel/carousel.js';
import { initEventsNews } from './events-news/events-news.js';
import { initTakeNote } from './take-note/take-note.js';

const SECTIONS = [
  { selector: '[data-home-carousel]', init: initCarousel },
  { selector: '[data-events-news]', init: initEventsNews },
  { selector: '[data-take-note]', init: initTakeNote },
];

function initHome() {
  SECTIONS.forEach(({ selector, init }) => {
    init(document.querySelector(selector)).catch((error) => console.error(error));
  });
}

initHome();
