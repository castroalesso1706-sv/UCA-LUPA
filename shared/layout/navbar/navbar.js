import { loadTemplate } from '../../../core/scripts/load-template.js';
import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { setLinkHref } from '../../../core/scripts/external-link.js';
import { NavDropdown } from './nav-dropdown.js';

const TEMPLATE_URL = new URL('./navbar.html', import.meta.url);
const DATA_URL = new URL('./data/navbar.json', import.meta.url);
const ROOT_URL = new URL('../../../', import.meta.url);
const DESKTOP_MEDIA = window.matchMedia('(min-width: 1025px)');
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled])';
const OPEN_CLASS = 'is-open';
const SCROLL_LOCK_CLASS = 'is-scroll-locked';

const MENU_CLASSES = {
  desktop: {
    item: 'nav__item',
    link: 'nav__link',
    submenu: 'nav__link--has-submenu',
    dropdown: 'nav__item--dropdown',
    panel: 'nav__submenu',
  },
  drawer: {
    item: 'drawer__nav-item',
    link: 'drawer__nav-link',
    submenu: 'drawer__nav-link--has-submenu',
    dropdown: 'drawer__nav-item--dropdown',
    panel: 'drawer__submenu',
  },
};

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function setNavHref(link, href) {
  if (!href) return;

  const url = new URL(href, ROOT_URL);
  link.href = url.href;

  if (url.pathname === window.location.pathname) link.setAttribute('aria-current', 'page');
}

function createIcon(path) {
  const icon = document.createElement('img');
  icon.src = new URL(path, DATA_URL).href;
  icon.alt = '';
  icon.width = 22;
  icon.height = 22;
  return icon;
}

function createSubmenu(items, panelClass, panelId) {
  const panel = createElement('div', panelClass);
  const list = createElement('ul', `${panelClass}-list`);

  panel.id = panelId;
  list.append(
    ...items.map(({ label, href }) => {
      const item = createElement('li', `${panelClass}-item`);
      const link = createElement('a', `${panelClass}-link`);
      setNavHref(link, href);
      link.textContent = label;
      item.append(link);
      return item;
    }),
  );
  panel.append(list);

  return panel;
}

function createDropdownItem({ id, label, submenu }, variant) {
  const classes = MENU_CLASSES[variant];
  const item = createElement('li', `${classes.item} ${classes.dropdown}`);
  const toggle = createElement('button', `${classes.link} ${classes.submenu}`);
  const panelId = `${variant}-submenu-${id}`;

  toggle.type = 'button';
  toggle.textContent = label;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', panelId);
  item.dataset.dropdown = variant;
  item.append(toggle, createSubmenu(submenu, classes.panel, panelId));

  return item;
}

function createMenuItem(item, variant) {
  if (item.submenu?.length) return createDropdownItem(item, variant);

  const classes = MENU_CLASSES[variant];
  const listItem = createElement('li', classes.item);
  const link = createElement('a', classes.link);

  setNavHref(link, item.href);
  link.textContent = item.label;
  link.classList.toggle(classes.submenu, item.hasSubmenu);
  listItem.append(link);

  return listItem;
}

function createDesktopQuickLink({ label, href, icon }) {
  const item = createElement('li', 'quick-links__item');
  const link = createElement('a', 'quick-links__link');

  setLinkHref(link, href);
  link.title = label;
  link.setAttribute('aria-label', label);
  link.append(createIcon(icon));
  item.append(link);

  return item;
}

function createDrawerQuickLink({ label, href, icon }) {
  const item = createElement('li', 'drawer__quick-item');
  const link = createElement('a', 'drawer__quick-link');
  const iconWrapper = createElement('span', 'drawer__quick-icon');
  const text = createElement('span', 'drawer__quick-label');

  setLinkHref(link, href);
  iconWrapper.append(createIcon(icon));
  text.textContent = label;
  link.append(iconWrapper, text);
  item.append(link);

  return item;
}

const QUICK_LINK_FACTORIES = {
  desktop: createDesktopQuickLink,
  drawer: createDrawerQuickLink,
};

function renderMenu(scope, items) {
  scope.querySelectorAll('[data-nav-list]').forEach((list) => {
    const variant = list.dataset.navList;
    list.append(...items.map((item) => createMenuItem(item, variant)));
  });
}

function renderQuickLinks(scope, items) {
  scope.querySelectorAll('[data-quick-links]').forEach((list) => {
    const factory = QUICK_LINK_FACTORIES[list.dataset.quickLinks];
    list.append(...items.map(factory));
  });
}

class NavbarDrawer {
  #drawer;
  #menuToggle;
  #searchToggle;
  #searchInput;
  #returnFocusTo = null;

  constructor(root) {
    this.#drawer = root.querySelector('[data-drawer]');
    this.#menuToggle = root.querySelector('[data-drawer-toggle]');
    this.#searchToggle = root.querySelector('[data-drawer-search]');
    this.#searchInput = root.querySelector('[data-drawer-search-input]');
    this.#bindEvents(root);
  }

  get isOpen() {
    return this.#drawer.classList.contains(OPEN_CLASS);
  }

  open(focusTarget) {
    if (this.isOpen) return;

    this.#returnFocusTo = document.activeElement;
    this.#drawer.inert = false;
    this.#drawer.classList.add(OPEN_CLASS);
    this.#menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add(SCROLL_LOCK_CLASS);
    document.addEventListener('keydown', this.#handleKeydown);

    const target = focusTarget ?? this.#getFocusableElements()[0];
    window.requestAnimationFrame(() => target?.focus());
  }

  close() {
    if (!this.isOpen) return;

    this.#drawer.classList.remove(OPEN_CLASS);
    this.#drawer.inert = true;
    this.#menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove(SCROLL_LOCK_CLASS);
    document.removeEventListener('keydown', this.#handleKeydown);
    this.#returnFocusTo?.focus();
    this.#returnFocusTo = null;
  }

  #bindEvents(root) {
    this.#menuToggle.addEventListener('click', () => this.open());
    this.#searchToggle.addEventListener('click', () => this.open(this.#searchInput));

    root.querySelectorAll('[data-drawer-close]').forEach((element) => {
      element.addEventListener('click', () => this.close());
    });

    DESKTOP_MEDIA.addEventListener('change', (event) => {
      if (event.matches) this.close();
    });
  }

  #getFocusableElements() {
    return [...this.#drawer.querySelectorAll(FOCUSABLE_SELECTOR)];
  }

  #handleKeydown = (event) => {
    if (event.key === 'Escape') {
      this.close();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = this.#getFocusableElements();
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
}

async function mountNavbar(host) {
  const [content, data] = await Promise.all([loadTemplate(TEMPLATE_URL), fetchJson(DATA_URL)]);

  renderMenu(content, data.menu);
  renderQuickLinks(content, data.quickLinks);
  host.replaceChildren(content);

  host.querySelectorAll('[data-dropdown]').forEach((item) => {
    new NavDropdown(item, { hover: item.dataset.dropdown === 'desktop' });
  });

  return new NavbarDrawer(host);
}

const navbarHost = document.querySelector('[data-navbar]');

if (navbarHost) {
  mountNavbar(navbarHost).catch((error) => console.error(error));
}
