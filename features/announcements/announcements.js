import { initGallery } from './gallery/gallery.js';
import { initCalls } from './calls/calls.js';

const SECTIONS = [
  { selector: '[data-announcements-gallery]', init: initGallery },
  { selector: '[data-announcements-calls]', init: initCalls },
];

function initAnnouncements() {
  SECTIONS.forEach(({ selector, init }) => {
    init(document.querySelector(selector)).catch((error) => console.error(error));
  });
}

initAnnouncements();
