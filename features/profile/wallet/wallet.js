import { fetchJson } from '../../../core/scripts/fetch-json.js';

const BONUS_URL = new URL('./data/bonus.json', import.meta.url);

function renderMember(root, { name, card, qr }, tierName, accountUrl) {
  const qrUrl = new URL(qr, accountUrl).href;
  const qrAlt = `Código QR de ${name} para caja`;

  root.querySelectorAll('[data-member-qr]').forEach((image) => {
    image.src = qrUrl;
    image.alt = qrAlt;
  });

  root.querySelectorAll('[data-member-name]').forEach((element) => {
    element.textContent = name;
  });

  root.querySelector('[data-member-meta]').textContent = `${card} · Nivel ${tierName}`;
}

function renderBonus(section, { title, description }) {
  section.querySelector('[data-bonus-title]').textContent = title;
  section.querySelector('[data-bonus-description]').textContent = description;
}

function bindDialog(root) {
  const dialog = root.querySelector('[data-qr-dialog]');
  const openButton = root.querySelector('[data-qr-open]');

  if (!dialog || !openButton) return;

  openButton.addEventListener('click', () => dialog.showModal());

  dialog.querySelectorAll('[data-qr-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

export async function initWallet(root, account, accountUrl) {
  if (!root) return;

  renderMember(root, account.member, account.tier.name, accountUrl);
  bindDialog(root);

  const bonusSection = root.querySelector('[data-bonus]');
  if (bonusSection) renderBonus(bonusSection, await fetchJson(BONUS_URL));
}
