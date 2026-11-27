import { initOverview } from './overview/overview.js';

const SECTIONS = [
  { selector: '[data-reports-overview]', init: initOverview },
];

function initReports() {
  SECTIONS.forEach(({ selector, init }) => {
    init(document.querySelector(selector)).catch((error) => console.error(error));
  });
}

initReports();
