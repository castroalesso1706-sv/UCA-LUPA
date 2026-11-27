import { initCampusReportForm } from './campus-report-form/campus-report-form.js';

initCampusReportForm(document.querySelector('[data-publish]')).catch((error) => console.error(error));
