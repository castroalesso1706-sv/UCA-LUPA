const OPEN_CLASS = 'is-open';
const CLOSE_DELAY = 150;

export class NavDropdown {
  #item;
  #toggle;
  #hover;
  #closeTimer = null;
  #openedByHover = false;

  constructor(item, { hover = false } = {}) {
    this.#item = item;
    this.#toggle = item.querySelector('[aria-controls]');
    this.#hover = hover;
    this.#bindEvents();
  }

  get isOpen() {
    return this.#item.classList.contains(OPEN_CLASS);
  }

  open() {
    window.clearTimeout(this.#closeTimer);
    if (this.isOpen) return;

    this.#item.classList.add(OPEN_CLASS);
    this.#toggle.setAttribute('aria-expanded', 'true');

    if (this.#hover) document.addEventListener('pointerdown', this.#handleOutsidePointer);
  }

  close() {
    window.clearTimeout(this.#closeTimer);
    this.#openedByHover = false;
    if (!this.isOpen) return;

    this.#item.classList.remove(OPEN_CLASS);
    this.#toggle.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', this.#handleOutsidePointer);
  }

  #bindEvents() {
    this.#toggle.addEventListener('click', this.#handleToggleClick);
    this.#item.addEventListener('keydown', this.#handleKeydown);

    if (!this.#hover) return;

    this.#item.addEventListener('pointerenter', this.#handlePointerEnter);
    this.#item.addEventListener('pointerleave', this.#handlePointerLeave);
    this.#item.addEventListener('focusout', this.#handleFocusOut);
  }

  #handleToggleClick = () => {
    if (this.#openedByHover) {
      this.#openedByHover = false;
      return;
    }

    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  };

  #handleKeydown = (event) => {
    if (event.key !== 'Escape' || !this.isOpen) return;

    event.stopPropagation();
    this.close();
    this.#toggle.focus();
  };

  #handlePointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return;

    this.#openedByHover = !this.isOpen;
    this.open();
  };

  #handlePointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return;

    this.#closeTimer = window.setTimeout(() => this.close(), CLOSE_DELAY);
  };

  #handleFocusOut = (event) => {
    if (!this.#item.contains(event.relatedTarget)) this.close();
  };

  #handleOutsidePointer = (event) => {
    if (!this.#item.contains(event.target)) this.close();
  };
}
