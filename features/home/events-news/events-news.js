import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { formatLongDate, formatNumericDate } from '../../../core/scripts/date.js';
import { renderRichText } from '../../../core/scripts/render-rich-text.js';
import { setLinkHref } from '../../../core/scripts/external-link.js';
import { createCalendarIcon } from './calendar-icon.js';

const EVENTS_URL = new URL('./data/events.json', import.meta.url);
const NEWS_URL = new URL('./data/news.json', import.meta.url);

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function createLink(className, href, content) {
  const link = createElement('a', className);
  setLinkHref(link, href);
  link.append(renderRichText(content));
  return link;
}

function groupEventsByDate(events) {
  const groups = new Map();

  [...events]
    .sort((first, second) => first.date.localeCompare(second.date))
    .forEach((event) => {
      if (!groups.has(event.date)) groups.set(event.date, []);
      groups.get(event.date).push(event);
    });

  return [...groups.entries()].map(([date, items]) => ({ date, items }));
}

function createEventGroup({ date, items }) {
  const group = createElement('li', 'events-list__group');
  const time = createElement('time', 'events-list__date');
  const label = createElement('span', 'visually-hidden');
  const list = createElement('ul', 'events-list__items');

  time.dateTime = date;
  label.textContent = formatLongDate(date);
  time.append(createCalendarIcon(date), label);

  list.append(
    ...items.map(({ title, href }) => {
      const item = createElement('li', 'events-list__item');
      item.append(createLink('events-list__link', href, title));
      return item;
    }),
  );

  group.append(time, list);
  return group;
}

function createNewsMedia(image) {
  const media = createElement('div', 'news-card__media');
  const picture = createElement('img', 'news-card__image');

  picture.src = new URL(image, NEWS_URL).href;
  picture.alt = '';
  picture.loading = 'lazy';
  picture.decoding = 'async';
  media.append(picture);

  return media;
}

function createNewsCard({ category, title, date, href, image, layout }) {
  const card = createElement('li', `news-card news-card--${layout}`);
  const body = createElement('div', 'news-card__body');
  const categoryLabel = createElement('p', 'news-card__category');
  const heading = createElement('h3', 'news-card__title');
  const time = createElement('time', 'news-card__date');

  categoryLabel.textContent = category;
  heading.append(createLink('news-card__link', href, title));
  time.dateTime = date;
  time.textContent = formatNumericDate(date);
  body.append(categoryLabel, heading, time);

  if (image) card.append(createNewsMedia(image));
  card.append(body);

  return card;
}

export async function initEventsNews(root) {
  if (!root) return;

  const eventsList = root.querySelector('[data-events-list]');
  const newsList = root.querySelector('[data-news-list]');
  const [events, news] = await Promise.all([fetchJson(EVENTS_URL), fetchJson(NEWS_URL)]);

  eventsList.replaceChildren(...groupEventsByDate(events).map(createEventGroup));
  newsList.replaceChildren(...news.map(createNewsCard));
}
