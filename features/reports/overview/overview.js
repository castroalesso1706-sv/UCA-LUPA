import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { renderRichText } from '../../../core/scripts/render-rich-text.js';
import { setLinkHref } from '../../../core/scripts/external-link.js';
import { observeReveal, setRevealOrder } from '../../../shared/components/reveal/reveal.js';

const DATA_URL = new URL('./data/reports.json', import.meta.url);

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createMedia({ id, title, subtitle, href, image, imageAlt }) {
  const link = createElement('a', 'report-section__media');
  const picture = createElement('img', 'report-section__image');
  const label = createElement('div', 'report-section__label');
  const heading = createElement('h3', 'report-section__title', title);

  setLinkHref(link, href);
  picture.src = new URL(image, DATA_URL).href;
  picture.alt = imageAlt;
  picture.width = 1200;
  picture.height = 450;
  picture.decoding = 'async';

  heading.id = `report-title-${id}`;
  label.append(heading, createElement('p', 'report-section__subtitle', subtitle));
  link.append(picture, label);

  return link;
}

function createAction({ title, href }) {
  const action = createElement('a', 'button report-section__action', 'Más información');

  setLinkHref(action, href);
  action.setAttribute('aria-label', `Más información sobre ${title}`);

  return action;
}

function createDetails({ intro, lead, items }) {
  const details = createElement('div', 'report-section__details');
  const introText = createElement('p', 'report-section__text');
  const list = createElement('ul', 'report-section__list');

  introText.append(renderRichText(intro));
  list.append(
    ...items.map(({ term, description }) => {
      const item = createElement('li', 'report-section__item');
      item.append(createElement('strong', 'report-section__term', `${term}:`), ` ${description}`);
      return item;
    }),
  );

  details.append(introText, createElement('p', 'report-section__text', lead), list);
  return details;
}

function createReportSection(report, order) {
  const section = createElement('article', `report-section report-section--${report.tone}`);

  section.setAttribute('aria-labelledby', `report-title-${report.id}`);
  section.append(createMedia(report), createAction(report), createDetails(report));
  setRevealOrder(section, order);

  return section;
}

export async function initOverview(grid) {
  if (!grid) return;

  const reports = await fetchJson(DATA_URL);

  grid.replaceChildren(...reports.map(createReportSection));
  observeReveal(grid.children);
}
