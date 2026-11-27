import { debounce } from '../../../core/scripts/text.js';
import { createIconBadge } from '../../../shared/components/icon-badge/icon-badge.js';

const MOBILE_MEDIA = window.matchMedia('(max-width: 860px)');
const ACTIVE_CLASS = 'is-active';
const COLLAPSED_CLASS = 'is-collapsed';
const SEARCH_DELAY = 180;
const DEFAULT_FACULTY_LABEL = 'Selecciona tu facultad';
const ALL_CATEGORIES_LABEL = 'Inicio';

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setExpanded(toggle, panel, expanded) {
  toggle.setAttribute('aria-expanded', String(expanded));
  panel.hidden = !expanded;
}

function createCategoryItem({ id, label, icon }, dataUrl) {
  const entry = createElement('li', 'lost-menu__entry');
  const button = createElement('button', 'lost-menu__item');

  button.type = 'button';
  button.dataset.category = id;
  button.append(createIconBadge(new URL(icon, dataUrl).href, 'neutral', 'lost-menu__icon'), label);
  entry.append(button);

  return entry;
}

function createLocationItem({ id, label }) {
  const item = createElement('li', 'lost-filters__item');
  const button = createElement('button', 'lost-filters__option', label);

  button.type = 'button';
  button.dataset.location = id;
  item.append(button);

  return item;
}

function createFacultyItem({ id, label, available }) {
  const item = createElement('li', 'lost-faculty__item');
  const button = createElement('button', 'lost-faculty__option', label);

  button.type = 'button';
  button.dataset.faculty = id;

  button.disabled = !available;

  item.append(button);
  return item;
}

export function initSidebar(root, store, { categories, locations, faculties, dataUrl }) {
  if (!root) return;

  const searchForm = root.querySelector('[data-lost-search]');
  const searchInput = root.querySelector('[data-lost-search-input]');
  const facultyToggle = root.querySelector('[data-faculty-toggle]');
  const facultyList = root.querySelector('[data-faculty-list]');
  const nav = root.querySelector('[data-lost-nav]');
  const menuToggle = root.querySelector('[data-menu-toggle]');
  const menuCurrent = root.querySelector('[data-menu-current]');
  const menu = root.querySelector('[data-lost-menu]');
  const allButton = root.querySelector('[data-category-all]');
  const filtersToggle = root.querySelector('[data-filters-toggle]');
  const filtersPanel = root.querySelector('[data-filters-panel]');
  const locationsToggle = root.querySelector('[data-locations-toggle]');
  const locationList = root.querySelector('[data-location-list]');

  const categoryLabels = new Map(categories.map(({ id, label }) => [id, label]));
  const facultyLabels = new Map(faculties.map(({ id, label }) => [id, label]));

  menu.append(...categories.map((category) => createCategoryItem(category, dataUrl)));
  locationList.append(...locations.map(createLocationItem));
  facultyList.append(createFacultyItem({ id: '', label: 'Todas las facultades', available: true }), ...faculties.map(createFacultyItem));

  const setMenuCollapsed = (collapsed) => {
    nav.classList.toggle(COLLAPSED_CLASS, collapsed);
    menuToggle.setAttribute('aria-expanded', String(!collapsed));
  };

  const collapseMenuOnMobile = () => {
    if (!MOBILE_MEDIA.matches) return;
    setMenuCollapsed(true);
    document.querySelector('[data-lost-gallery]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sync = ({ query, category, location, faculty }) => {
    if (searchInput.value !== query && document.activeElement !== searchInput) searchInput.value = query;

    allButton.classList.toggle(ACTIVE_CLASS, !category);
    allButton.toggleAttribute('aria-current', !category);

    menu.querySelectorAll('[data-category]').forEach((button) => {
      const isActive = button.dataset.category === category;
      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.toggleAttribute('aria-current', isActive);
    });

    locationList.querySelectorAll('[data-location]').forEach((button) => {
      const isActive = button.dataset.location === location;
      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    facultyList.querySelectorAll('[data-faculty]').forEach((button) => {
      const isActive = button.dataset.faculty === (faculty ?? '');
      button.classList.toggle(ACTIVE_CLASS, isActive && Boolean(faculty));
      button.setAttribute('aria-pressed', String(isActive));
    });

    facultyToggle.textContent = faculty ? facultyLabels.get(faculty) : DEFAULT_FACULTY_LABEL;
    menuCurrent.textContent = category ? categoryLabels.get(category) : ALL_CATEGORIES_LABEL;
  };

  searchForm.addEventListener('submit', (event) => event.preventDefault());
  searchInput.addEventListener('input', debounce(() => store.update({ query: searchInput.value }), SEARCH_DELAY));

  facultyToggle.addEventListener('click', () => {
    setExpanded(facultyToggle, facultyList, facultyList.hidden);
  });

  facultyList.addEventListener('click', (event) => {
    const option = event.target.closest('[data-faculty]');
    if (!option || option.disabled) return;

    store.update({ faculty: option.dataset.faculty || null });
    setExpanded(facultyToggle, facultyList, false);
    facultyToggle.focus();
  });

  menuToggle.addEventListener('click', () => {
    if (!MOBILE_MEDIA.matches) return;
    setMenuCollapsed(!nav.classList.contains(COLLAPSED_CLASS));
  });

  allButton.addEventListener('click', () => {
    store.update({ category: null, location: null, query: '' });
    collapseMenuOnMobile();
  });

  filtersToggle.addEventListener('click', () => {
    const expanded = filtersPanel.hidden;
    setExpanded(filtersToggle, filtersPanel, expanded);
    filtersToggle.classList.toggle(ACTIVE_CLASS, expanded);
  });

  locationsToggle.addEventListener('click', () => {
    setExpanded(locationsToggle, locationList, locationList.hidden);
  });

  locationList.addEventListener('click', (event) => {
    const option = event.target.closest('[data-location]');
    if (!option) return;

    const { location } = store.getState();
    store.update({ location: location === option.dataset.location ? null : option.dataset.location });
    collapseMenuOnMobile();
  });

  menu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-category]');
    if (!option) return;

    store.update({ category: option.dataset.category });
    collapseMenuOnMobile();
  });

  MOBILE_MEDIA.addEventListener('change', (event) => setMenuCollapsed(event.matches));

  setMenuCollapsed(MOBILE_MEDIA.matches);
  store.subscribe(sync);
  sync(store.getState());
}
