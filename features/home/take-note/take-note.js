import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { renderRichText } from '../../../core/scripts/render-rich-text.js';
import { setLinkHref } from '../../../core/scripts/external-link.js';

const DATA_URL = new URL('./data/notes.json', import.meta.url);
const ACTIVE_CLASS = 'is-active';
const NAVIGATION_KEYS = {
  ArrowRight: 1,
  ArrowLeft: -1,
};

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function createMedia({ type, src, alt }) {
  const media = createElement('div', `take-note__media take-note__media--${type}`);
  const image = createElement('img', 'take-note__image');

  image.src = new URL(src, DATA_URL).href;
  image.alt = alt;
  image.decoding = 'async';
  media.append(image);

  return media;
}

function createLinks(links) {
  const list = createElement('ul', 'take-note__links');

  list.append(
    ...links.map(({ label, href }) => {
      const item = createElement('li', 'take-note__links-item');
      const link = createElement('a', 'take-note__link');
      setLinkHref(link, href);
      link.textContent = label;
      item.append(link);
      return item;
    }),
  );

  return list;
}

function createPanel({ id, title, description, links, media }) {
  const panel = createElement('div', 'take-note__panel');
  const content = createElement('div', 'take-note__content');
  const heading = createElement('h3', 'take-note__title');
  const text = createElement('p', 'take-note__description');

  panel.id = `take-note-panel-${id}`;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', `take-note-tab-${id}`);
  panel.tabIndex = 0;

  heading.textContent = title;
  text.append(renderRichText(description));
  content.append(heading, text, createLinks(links));
  panel.append(content, createMedia(media));

  return panel;
}

function createTab({ id, tab }) {
  const button = createElement('button', 'take-note__tab');

  button.type = 'button';
  button.id = `take-note-tab-${id}`;
  button.textContent = tab;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', `take-note-panel-${id}`);

  return button;
}

class TakeNoteTabs {
  #tabs;
  #panels;

  constructor(root, notes) {
    const tabList = createElement('div', 'take-note__tablist');
    const panels = createElement('div', 'take-note__panels');

    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-label', 'Toma nota');

    this.#tabs = notes.map(createTab);
    this.#panels = notes.map(createPanel);

    tabList.append(...this.#tabs);
    panels.append(...this.#panels);
    root.replaceChildren(tabList, panels);

    this.#bindEvents(tabList);
    this.select(0);
  }

  select(index) {
    this.#tabs.forEach((tab, tabIndex) => {
      const isActive = tabIndex === index;
      tab.classList.toggle(ACTIVE_CLASS, isActive);
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      this.#panels[tabIndex].hidden = !isActive;
    });
  }

  #bindEvents(tabList) {
    this.#tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => this.select(index));
    });

    tabList.addEventListener('keydown', (event) => {
      const currentIndex = this.#tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      const total = this.#tabs.length;
      let nextIndex = null;

      if (event.key in NAVIGATION_KEYS) nextIndex = (currentIndex + NAVIGATION_KEYS[event.key] + total) % total;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = total - 1;
      if (nextIndex === null) return;

      event.preventDefault();
      this.select(nextIndex);
      this.#tabs[nextIndex].focus();
    });
  }
}

export async function initTakeNote(root) {
  if (!root) return null;

  const notes = await fetchJson(DATA_URL);
  return new TakeNoteTabs(root, notes);
}
