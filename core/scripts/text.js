const DIACRITICS_PATTERN = /[̀-ͯ]/g;

export function normalizeText(value) {
  return value.normalize('NFD').replace(DIACRITICS_PATTERN, '').toLowerCase().trim();
}

export function debounce(callback, delay) {
  let timerId = null;

  return (...args) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => callback(...args), delay);
  };
}
