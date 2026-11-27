export function createIconBadge(iconUrl, tone, className = '') {
  const badge = document.createElement('span');

  badge.className = `icon-badge icon-badge--${tone} ${className}`.trim();
  badge.setAttribute('aria-hidden', 'true');
  badge.style.setProperty('--icon-url', `url("${iconUrl}")`);

  return badge;
}
