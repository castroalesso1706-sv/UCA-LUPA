import { initLostItemForm } from './lost-item-form/lost-item-form.js';

initLostItemForm(document.querySelector('[data-publish]')).catch((error) => console.error(error));
