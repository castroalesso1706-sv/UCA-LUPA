import { fetchJson } from '../../core/scripts/fetch-json.js';
import { initSummary } from './summary/summary.js';
import { initWallet } from './wallet/wallet.js';
import { initRedeem } from './redeem/redeem.js';
import { initMovements } from './movements/movements.js';

const ACCOUNT_URL = new URL('./data/account.json', import.meta.url);

async function initProfile() {
  const account = await fetchJson(ACCOUNT_URL);

  initSummary(
    {
      balanceCard: document.querySelector('[data-balance-card]'),
      tierCard: document.querySelector('[data-tier-card]'),
    },
    account,
  );

  const sections = [
    initWallet(document.querySelector('[data-profile]'), account, ACCOUNT_URL),
    initRedeem(document.querySelector('[data-redeem-list]'), account),
    initMovements(document.querySelector('[data-movements-body]')),
  ];

  sections.forEach((section) => section.catch((error) => console.error(error)));
}

initProfile().catch((error) => console.error(error));
