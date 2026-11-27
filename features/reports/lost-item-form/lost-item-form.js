import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { initFormFlow } from '../form-flow/form-flow.js';

const DATA_URLS = {
  locations: new URL('../../../shared/data/campus-locations.json', import.meta.url),
  colors: new URL('./data/colors.json', import.meta.url),
  storage: new URL('./data/storage-points.json', import.meta.url),
};

export async function initLostItemForm(root) {
  if (!root) return;

  const [locations, colors, storage] = await Promise.all([
    fetchJson(DATA_URLS.locations),
    fetchJson(DATA_URLS.colors),
    fetchJson(DATA_URLS.storage),
  ]);

  await initFormFlow(root, {
    detailField: 'title',
    fields: [
      { name: 'photos', type: 'images' },
      { name: 'title', type: 'text' },
      { name: 'location', type: 'select', placeholder: 'Seleccione ubicación...', options: locations },
      { name: 'date', type: 'date', placeholder: 'Seleccione la fecha...' },
      { name: 'description', type: 'text' },
      { name: 'color', type: 'select', placeholder: 'Selecciona el color...', options: colors, variant: 'swatches' },
      { name: 'storage', type: 'select', placeholder: 'Seleccione ubicación...', options: storage },
    ],
  });
}
