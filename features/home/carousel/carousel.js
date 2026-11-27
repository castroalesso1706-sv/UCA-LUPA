import { fetchJson } from '../../../core/scripts/fetch-json.js';

const DATA_URL = new URL('./data/carousel.json', import.meta.url);
const DEFAULT_INTERVAL = 5000;
const SWIPE_THRESHOLD = 40;
const ACTIVE_CLASS = 'is-active';
const MOBILE_MEDIA = '(max-width: 640px)';

function createElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function resolveImagePath(path) {
  return path ? new URL(path, DATA_URL).href : null;
}

function toSlideItem({ id, name, src, srcMobile, position, mobilePosition, duration }) {
  return {
    id,
    name,
    src: resolveImagePath(src),
    srcMobile: resolveImagePath(srcMobile),
    position: position ?? 'center',
    mobilePosition: mobilePosition ?? position ?? 'center',
    duration: duration ?? null,
  };
}

class Carousel {
  #root;
  #items;
  #interval;
  #slides = [];
  #dots = [];
  #currentIndex = 0;
  #timerId = null;
  #isHovered = false;
  #hasKeyboardFocus = false;
  #swipeStartX = null;

  constructor(root, { items = [], interval = DEFAULT_INTERVAL, label = 'Carrusel de imágenes' } = {}) {
    this.#root = root;
    this.#items = items;
    this.#interval = interval;
    this.#render(label);

    if (this.#items.length > 1) {
      this.#bindEvents();
      this.#schedule();
    }
  }

  next() {
    this.goTo(this.#currentIndex + 1);
  }

  previous() {
    this.goTo(this.#currentIndex - 1);
  }

  goTo(index) {
    const total = this.#slides.length;
    if (total === 0) return;

    this.#setActive((index + total) % total);
    this.#schedule();
  }

  #render(label) {
    this.#root.classList.add('carousel');
    this.#root.setAttribute('role', 'region');
    this.#root.setAttribute('aria-roledescription', 'carrusel');
    this.#root.setAttribute('aria-label', label);

    if (this.#items.length === 0) {
      this.#root.classList.add('carousel--empty');
      return;
    }

    const stage = createElement('div', 'carousel__stage');
    const viewport = createElement('div', 'carousel__viewport');
    this.#slides = this.#items.map((item, index) => this.#createSlide(item, index));
    viewport.append(...this.#slides);
    stage.append(viewport);
    this.#root.replaceChildren(stage);

    if (this.#items.length > 1) {
      stage.append(
        this.#createControl('prev', 'Imagen anterior', () => this.previous()),
        this.#createControl('next', 'Imagen siguiente', () => this.next()),
      );
      this.#root.append(this.#createDots());
    }

    this.#setActive(0);
  }

  #createSlide({ name, src, srcMobile, position, mobilePosition }, index) {
    const slide = createElement('div', 'carousel__slide');
    const image = createElement('img', 'carousel__image');

    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositiva');
    slide.setAttribute('aria-label', `${index + 1} de ${this.#items.length}`);

    image.dataset.src = src;
    image.alt = name;
    image.width = 2000;
    image.height = 525;
    image.decoding = 'async';
    image.fetchPriority = index === 0 ? 'high' : 'auto';
    image.addEventListener('error', () => this.#showFallback(slide, name), { once: true });

    slide.style.setProperty('--slide-position', position);
    slide.style.setProperty('--slide-mobile-position', mobilePosition);
    slide.append(srcMobile ? this.#createPicture(image, srcMobile) : image);
    return slide;
  }

  #createPicture(image, srcMobile) {
    const picture = createElement('picture', 'carousel__picture');
    const source = document.createElement('source');

    source.media = MOBILE_MEDIA;
    source.srcset = srcMobile;
    picture.append(source, image);

    return picture;
  }

  #loadSlide(index) {
    const image = this.#slides[index]?.querySelector('.carousel__image');
    if (!image?.dataset.src) return;

    image.src = image.dataset.src;
    delete image.dataset.src;
  }

  #showFallback(slide, name) {
    const caption = createElement('span', 'carousel__fallback-text');
    caption.textContent = name;
    slide.classList.add('carousel__slide--fallback');
    slide.replaceChildren(caption);
  }

  #createControl(direction, label, onClick) {
    const button = createElement('button', `carousel__control carousel__control--${direction}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.addEventListener('click', onClick);
    return button;
  }

  #createDots() {
    const container = createElement('div', 'carousel__dots');

    this.#dots = this.#items.map((item, index) => {
      const dot = createElement('button', 'carousel__dot');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Ir a la imagen ${index + 1}: ${item.name}`);
      dot.addEventListener('click', () => this.goTo(index));
      return dot;
    });

    container.append(...this.#dots);
    return container;
  }

  #setActive(index) {
    this.#slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === index;
      slide.classList.toggle(ACTIVE_CLASS, isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    this.#dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle(ACTIVE_CLASS, isActive);
      dot.toggleAttribute('aria-current', isActive);
    });

    this.#currentIndex = index;
    this.#loadSlide(index);
    this.#loadSlide((index + 1) % this.#slides.length);
  }

  #shouldPause() {
    return this.#isHovered || this.#hasKeyboardFocus || document.hidden;
  }

  #schedule() {
    window.clearTimeout(this.#timerId);
    this.#timerId = null;

    if (this.#slides.length < 2 || this.#shouldPause()) return;

    const delay = this.#items[this.#currentIndex]?.duration ?? this.#interval;
    this.#timerId = window.setTimeout(() => this.next(), delay);
  }

  #bindEvents() {
    this.#root.addEventListener('pointerenter', this.#handlePointerEnter);
    this.#root.addEventListener('pointerleave', this.#handlePointerLeave);
    this.#root.addEventListener('pointerdown', this.#handleSwipeStart);
    this.#root.addEventListener('pointerup', this.#handleSwipeEnd);
    this.#root.addEventListener('pointercancel', this.#resetSwipe);
    this.#root.addEventListener('focusin', this.#handleFocusIn);
    this.#root.addEventListener('focusout', this.#handleFocusOut);
    this.#root.addEventListener('keydown', this.#handleKeydown);
    document.addEventListener('visibilitychange', () => this.#schedule());
  }

  #handlePointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return;
    this.#isHovered = true;
    this.#schedule();
  };

  #handlePointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return;
    this.#isHovered = false;
    this.#schedule();
  };

  #handleSwipeStart = (event) => {
    if (event.pointerType === 'mouse' || event.target.closest('button')) return;
    this.#swipeStartX = event.clientX;
  };

  #handleSwipeEnd = (event) => {
    if (this.#swipeStartX === null) return;

    const distance = event.clientX - this.#swipeStartX;
    this.#resetSwipe();

    if (Math.abs(distance) < SWIPE_THRESHOLD) return;

    if (distance > 0) {
      this.previous();
    } else {
      this.next();
    }
  };

  #resetSwipe = () => {
    this.#swipeStartX = null;
  };

  #handleFocusIn = (event) => {
    if (!event.target.matches(':focus-visible')) return;
    this.#hasKeyboardFocus = true;
    this.#schedule();
  };

  #handleFocusOut = (event) => {
    if (this.#root.contains(event.relatedTarget)) return;
    this.#hasKeyboardFocus = false;
    this.#schedule();
  };

  #handleKeydown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previous();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }
  };
}

export async function initCarousel(root) {
  if (!root) return null;

  const items = await fetchJson(DATA_URL);
  return new Carousel(root, { items: items.map(toSlideItem), label: 'Destacados de la UCA' });
}
