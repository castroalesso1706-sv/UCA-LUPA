import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { initFormFlow } from '../form-flow/form-flow.js';

const DATA_URLS = {
  locations: new URL('../../../shared/data/campus-locations.json', import.meta.url),
  categories: new URL('./data/categories.json', import.meta.url),
  urgency: new URL('./data/urgency-levels.json', import.meta.url),
};

export async function initCampusReportForm(root) {
  if (!root) return;

  const [locations, categories, urgency] = await Promise.all([
    fetchJson(DATA_URLS.locations),
    fetchJson(DATA_URLS.categories),
    fetchJson(DATA_URLS.urgency),
  ]);

  await initFormFlow(root, {
    detailField: 'title',
    fields: [
      { name: 'photos', type: 'images' },
      { name: 'title', type: 'text' },
      { name: 'location', type: 'select', placeholder: 'Seleccione ubicación...', options: locations },
      { name: 'date', type: 'date', placeholder: 'Seleccione la fecha...' },
      { name: 'description', type: 'text' },
      { name: 'category', type: 'select', placeholder: 'Seleccione una categoría...', options: categories },
      { name: 'urgency', type: 'select', placeholder: 'Seleccione el nivel de urgencia...', options: urgency },
    ],
  });
}
