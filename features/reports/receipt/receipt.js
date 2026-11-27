import { loadTemplate } from '../../../core/scripts/load-template.js';

const TEMPLATE_URL = new URL('./receipt.html', import.meta.url);
const FOLIO_MIN = 100000;
const FOLIO_RANGE = 900000;

function pad(value) {
  return String(value).padStart(2, '0');
}

export function createFolio() {
  return `UCA - ${FOLIO_MIN + Math.floor(Math.random() * FOLIO_RANGE)}`;
}

export function formatDateTime(date) {
  const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  return `${day} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export async function mountReceipt(container) {
  container.replaceChildren(await loadTemplate(TEMPLATE_URL));
}

export function renderReceipt(root, { folio, submittedAt, reporter, detail }) {
  const values = {
    folio,
    date: formatDateTime(submittedAt),
    name: reporter.name,
    carnet: reporter.carnet,
    faculty: reporter.faculty,
    detail,
  };

  Object.entries(values).forEach(([key, value]) => {
    const target = root.querySelector(`[data-receipt="${key}"]`);
    if (target) target.textContent = value;
  });
}
