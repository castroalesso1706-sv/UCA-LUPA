const DEFAULT_DURATION = 1600;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const numberFormatter = new Intl.NumberFormat('en-US');

function easeOutCubic(progress) {
  return 1 - (1 - progress) ** 3;
}

export function formatNumber(value) {
  return numberFormatter.format(value);
}

export function animateCount(element, target, { duration = DEFAULT_DURATION, prefix = '' } = {}) {
  const render = (value) => {
    element.textContent = `${prefix}${formatNumber(value)}`;
  };

  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
    render(target);
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let startTime = null;

    const tick = (now) => {
      startTime ??= now;
      const progress = Math.min(Math.max((now - startTime) / duration, 0), 1);
      render(Math.round(target * easeOutCubic(progress)));

      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };

    window.requestAnimationFrame(tick);
  });
}
