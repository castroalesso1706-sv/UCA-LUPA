const ACTIVE_CLASS = 'is-active';

export function createProgressBar({ value, label, variant = 'gold' }) {
  const bar = document.createElement('div');
  const fill = document.createElement('span');
  const clampedValue = Math.min(Math.max(value, 0), 100);

  bar.className = `progress-bar progress-bar--${variant}`;
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', String(Math.round(clampedValue)));
  bar.setAttribute('aria-label', label);
  bar.style.setProperty('--progress', `${clampedValue}%`);

  fill.className = 'progress-bar__fill';
  bar.append(fill);

  return bar;
}

export function startProgressBar(bar) {
  bar.classList.add(ACTIVE_CLASS);
}
