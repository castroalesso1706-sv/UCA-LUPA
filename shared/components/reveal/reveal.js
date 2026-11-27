const REVEAL_CLASS = 'reveal';
const VISIBLE_CLASS = 'is-visible';
const OBSERVER_OPTIONS = {
  rootMargin: '0px 0px -8% 0px',
  threshold: 0.12,
};

export function observeReveal(elements) {
  const items = [...elements];

  if (!('IntersectionObserver' in window)) {
    items.forEach((element) => element.classList.add(VISIBLE_CLASS));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add(VISIBLE_CLASS);
      observer.unobserve(entry.target);
    });
  }, OBSERVER_OPTIONS);

  items.forEach((element) => {
    element.classList.add(REVEAL_CLASS);
    observer.observe(element);
  });
}

export function onceVisible(element, callback, threshold = 0.35) {
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;

    observer.disconnect();
    callback();
  }, { threshold });

  observer.observe(element);
}

export function setRevealOrder(element, order) {
  element.style.setProperty('--reveal-order', String(order));
}
