import { fetchJson } from '../../core/scripts/fetch-json.js';
import { createStore } from '../../core/scripts/create-store.js';
import { initSidebar } from './sidebar/sidebar.js';
import { initGallery, EMPTY_FILTERS } from './gallery/gallery.js';

const DATA_URLS = {
  categories: new URL('./data/categories.json', import.meta.url),
  locations: new URL('../../shared/data/campus-locations.json', import.meta.url),
  faculties: new URL('./data/faculties.json', import.meta.url),
};

async function initLostItems() {
  const [categories, locations, faculties] = await Promise.all([
    fetchJson(DATA_URLS.categories),
    fetchJson(DATA_URLS.locations),
    fetchJson(DATA_URLS.faculties),
  ]);

  const catalog = { categories, locations, faculties, dataUrl: DATA_URLS.categories };
  const store = createStore(EMPTY_FILTERS);

  initSidebar(document.querySelector('[data-lost-sidebar]'), store, catalog);
  await initGallery(document.querySelector('[data-lost-gallery]'), store, catalog);
}

initLostItems().catch((error) => console.error(error));
