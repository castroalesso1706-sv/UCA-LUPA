import { loadTemplate } from '../../../core/scripts/load-template.js';
import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { getNewTabNotice, setLinkHref } from '../../../core/scripts/external-link.js';

const TEMPLATE_URL = new URL('./footer.html', import.meta.url);
const DATA_URL = new URL('./data/footer.json', import.meta.url);

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function createImage(path, alt) {
  const image = createElement('img', '');
  image.src = new URL(path, DATA_URL).href;
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  return image;
}

function createAccreditation({ name, image, href }) {
  const item = createElement('li', 'footer__accreditation');
  const link = createElement('a', 'footer__accreditation-link');
  const logo = createImage(image, name);

  logo.className = 'footer__accreditation-logo';
  setLinkHref(link, href);
  link.title = name;
  link.append(logo);
  item.append(link);

  return item;
}

function createLegalLink({ label, href }) {
  const item = createElement('li', 'footer__legal-item');
  const link = createElement('a', 'footer__legal-link');

  link.textContent = label;

  if (setLinkHref(link, href)) {
    const notice = createElement('span', 'visually-hidden');
    notice.textContent = getNewTabNotice();
    link.append(notice);
  }

  item.append(link);

  return item;
}

function createSocialLink({ label, href, icon }) {
  const item = createElement('li', 'footer__social-item');
  const link = createElement('a', 'footer__social-link');
  const image = createImage(icon, '');

  image.className = 'footer__social-icon';
  link.title = label;
  link.setAttribute('aria-label', setLinkHref(link, href) ? `${label}${getNewTabNotice()}` : label);
  link.append(image);
  item.append(link);

  return item;
}

function fillLink(link, { label, href }) {
  setLinkHref(link, href);
  link.textContent = label;
}

function renderFooter(content, { accreditations, legalLinks, socialLinks, institution }) {
  content.querySelector('[data-footer-accreditations]').append(...accreditations.map(createAccreditation));
  content.querySelector('[data-footer-legal]').append(...legalLinks.map(createLegalLink));
  content.querySelector('[data-footer-social]').append(...socialLinks.map(createSocialLink));

  content.querySelector('[data-footer-name]').textContent = institution.name;
  content.querySelector('[data-footer-address]').textContent = institution.address;
  content.querySelector('[data-footer-schedule]').textContent = institution.schedule;
  fillLink(content.querySelector('[data-footer-phone]'), institution.phone);
  fillLink(content.querySelector('[data-footer-email]'), institution.email);
}

async function mountFooter(host) {
  const [content, data] = await Promise.all([loadTemplate(TEMPLATE_URL), fetchJson(DATA_URL)]);

  renderFooter(content, data);
  host.replaceChildren(content);
}

const footerHost = document.querySelector('[data-footer]');

if (footerHost) {
  mountFooter(footerHost).catch((error) => console.error(error));
}
