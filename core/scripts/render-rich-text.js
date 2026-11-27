const INLINE_STYLES = new Set(['strong', 'em']);

export function renderRichText(content) {
  const fragment = document.createDocumentFragment();
  const segments = typeof content === 'string' ? [{ text: content }] : content;

  segments.forEach(({ text, style }) => {
    if (!INLINE_STYLES.has(style)) {
      fragment.append(text);
      return;
    }

    const element = document.createElement(style);
    element.textContent = text;
    fragment.append(element);
  });

  return fragment;
}

export function toPlainText(content) {
  return typeof content === 'string' ? content : content.map(({ text }) => text).join('');
}
