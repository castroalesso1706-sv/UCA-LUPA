const OPEN_CLASS = 'is-open';
const ABOVE_CLASS = 'is-above';
const ACTIVE_CLASS = 'is-active';
const TYPEAHEAD_RESET = 600;
const VIEWPORT_MARGIN = 16;

let instanceCount = 0;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createSwatch(swatch, className) {
  const element = createElement('span', className);
  element.setAttribute('aria-hidden', 'true');
  element.style.setProperty('--swatch', swatch);
  return element;
}

export class CustomSelect {
  #root;
  #options;
  #placeholder;
  #variant;
  #onChange;
  #input;
  #trigger;
  #valueLabel;
  #triggerSwatch;
  #list;
  #optionElements = [];
  #selectedIndex = -1;
  #activeIndex = -1;
  #typeahead = '';
  #typeaheadTimer = null;

  constructor(root, { name, placeholder, options, labelledBy, variant = 'list', onChange } = {}) {
    instanceCount += 1;

    this.#root = root;
    this.#options = options;
    this.#placeholder = placeholder;
    this.#variant = variant;
    this.#onChange = onChange;

    this.#render(name, labelledBy, `custom-select-${instanceCount}`);
    this.#bindEvents();
  }

  get value() {
    return this.#input.value;
  }

  get selectedOption() {
    return this.#options[this.#selectedIndex] ?? null;
  }

  focus() {
    this.#trigger.focus();
  }

  reset() {
    this.#selectIndex(-1, { notify: false });
  }

  open() {
    if (this.#isOpen()) return;

    this.#list.hidden = false;
    this.#root.classList.add(OPEN_CLASS);
    this.#trigger.setAttribute('aria-expanded', 'true');
    this.#placeList();
    this.#setActive(this.#selectedIndex >= 0 ? this.#selectedIndex : 0);
    document.addEventListener('pointerdown', this.#handleOutsidePointer);
  }

  close() {
    if (!this.#isOpen()) return;

    this.#list.hidden = true;
    this.#root.classList.remove(OPEN_CLASS, ABOVE_CLASS);
    this.#trigger.setAttribute('aria-expanded', 'false');
    this.#trigger.removeAttribute('aria-activedescendant');
    document.removeEventListener('pointerdown', this.#handleOutsidePointer);
  }

  #isOpen() {
    return this.#trigger.getAttribute('aria-expanded') === 'true';
  }

  #render(name, labelledBy, id) {
    this.#root.classList.add('custom-select', `custom-select--${this.#variant}`);

    this.#input = createElement('input', '');
    this.#input.type = 'hidden';
    this.#input.name = name;

    this.#trigger = createElement('button', 'form-control custom-select__trigger');
    this.#trigger.type = 'button';
    this.#trigger.id = `${id}-trigger`;
    this.#trigger.setAttribute('role', 'combobox');
    this.#trigger.setAttribute('aria-haspopup', 'listbox');
    this.#trigger.setAttribute('aria-expanded', 'false');
    this.#trigger.setAttribute('aria-controls', `${id}-list`);
    this.#trigger.setAttribute('aria-labelledby', `${labelledBy} ${id}-value`);

    this.#triggerSwatch = createSwatch('transparent', 'custom-select__swatch');
    this.#triggerSwatch.hidden = true;
    this.#valueLabel = createElement('span', 'custom-select__value form-control__placeholder', this.#placeholder);
    this.#valueLabel.id = `${id}-value`;
    this.#trigger.append(this.#triggerSwatch, this.#valueLabel);

    this.#list = createElement('ul', 'custom-select__list');
    this.#list.id = `${id}-list`;
    this.#list.hidden = true;
    this.#list.setAttribute('role', 'listbox');
    this.#list.setAttribute('aria-labelledby', labelledBy);

    this.#optionElements = this.#options.map((option, index) => this.#createOption(option, index, id));
    this.#list.append(...this.#optionElements);

    this.#root.replaceChildren(this.#input, this.#trigger, this.#list);
  }

  #createOption({ label, swatch }, index, id) {
    const option = createElement('li', 'custom-select__option');

    option.id = `${id}-option-${index}`;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    option.dataset.index = String(index);

    if (this.#variant === 'swatches') {
      option.title = label;
      option.setAttribute('aria-label', label);
      option.append(createSwatch(swatch, 'custom-select__dot'));
      return option;
    }

    if (swatch) option.append(createSwatch(swatch, 'custom-select__swatch'));
    option.append(label);
    return option;
  }

  #bindEvents() {
    this.#trigger.addEventListener('click', () => {
      if (this.#isOpen()) {
        this.close();
      } else {
        this.open();
      }
    });

    this.#trigger.addEventListener('keydown', this.#handleKeydown);

    this.#list.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (!option) return;

      this.#selectIndex(Number(option.dataset.index));
      this.close();
      this.#trigger.focus();
    });

    this.#list.addEventListener('pointermove', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) this.#setActive(Number(option.dataset.index));
    });
  }

  #handleKeydown = (event) => {
    const { key } = event;
    const isOpen = this.#isOpen();
    const lastIndex = this.#options.length - 1;

    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        event.preventDefault();
        this.open();
      }
      return;
    }

    const step = this.#variant === 'swatches' ? this.#getColumns() : 1;
    const moves = {
      ArrowDown: this.#activeIndex + step,
      ArrowUp: this.#activeIndex - step,
      ArrowRight: this.#activeIndex + 1,
      ArrowLeft: this.#activeIndex - 1,
      Home: 0,
      End: lastIndex,
    };

    if (key in moves) {
      event.preventDefault();
      this.#setActive(Math.min(Math.max(moves[key], 0), lastIndex));
      return;
    }

    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      this.#selectIndex(this.#activeIndex);
      this.close();
      return;
    }

    if (key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }

    if (key === 'Tab') {
      this.close();
      return;
    }

    if (key.length === 1) this.#handleTypeahead(key);
  };

  #handleTypeahead(character) {
    window.clearTimeout(this.#typeaheadTimer);
    this.#typeahead += character.toLowerCase();
    this.#typeaheadTimer = window.setTimeout(() => {
      this.#typeahead = '';
    }, TYPEAHEAD_RESET);

    const match = this.#options.findIndex(({ label }) => label.toLowerCase().startsWith(this.#typeahead));
    if (match >= 0) this.#setActive(match);
  }

  #getColumns() {
    const [first] = this.#optionElements;
    if (!first) return 1;

    const top = first.offsetTop;
    const columns = this.#optionElements.findIndex((option) => option.offsetTop !== top);
    return columns > 0 ? columns : this.#optionElements.length;
  }

  #setActive(index) {
    this.#optionElements[this.#activeIndex]?.classList.remove(ACTIVE_CLASS);
    this.#activeIndex = index;

    const option = this.#optionElements[index];
    if (!option) return;

    option.classList.add(ACTIVE_CLASS);
    option.scrollIntoView({ block: 'nearest' });
    this.#trigger.setAttribute('aria-activedescendant', option.id);
  }

  #selectIndex(index, { notify = true } = {}) {
    this.#optionElements[this.#selectedIndex]?.setAttribute('aria-selected', 'false');
    this.#selectedIndex = index;

    const option = this.#options[index];

    if (!option) {
      this.#input.value = '';
      this.#valueLabel.textContent = this.#placeholder;
      this.#valueLabel.classList.add('form-control__placeholder');
      this.#triggerSwatch.hidden = true;
      return;
    }

    this.#optionElements[index].setAttribute('aria-selected', 'true');
    this.#input.value = option.value;
    this.#valueLabel.textContent = option.label;
    this.#valueLabel.classList.remove('form-control__placeholder');
    this.#triggerSwatch.hidden = !option.swatch;
    if (option.swatch) this.#triggerSwatch.style.setProperty('--swatch', option.swatch);

    if (notify) this.#onChange?.(option);
  }

  #placeList() {
    const triggerRect = this.#trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - triggerRect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = triggerRect.top - VIEWPORT_MARGIN;
    const listHeight = this.#list.offsetHeight;

    this.#root.classList.toggle(ABOVE_CLASS, listHeight > spaceBelow && spaceAbove > spaceBelow);
  }

  #handleOutsidePointer = (event) => {
    if (!this.#root.contains(event.target)) this.close();
  };
}
