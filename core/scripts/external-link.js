const NEW_TAB_NOTICE = ' (se abre en una pestaña nueva)';

export function isExternalUrl(href) {
  const url = new URL(href, window.location.href);
  return url.protocol.startsWith('http') && url.origin !== window.location.origin;
}

export function setLinkHref(link, href) {
  if (!href) return false;

  link.href = href;

  if (!isExternalUrl(href)) return false;

  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return true;
}

export function getNewTabNotice() {
  return NEW_TAB_NOTICE;
}
