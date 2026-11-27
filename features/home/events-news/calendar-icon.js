import { getMonthAbbreviation, parseIsoDate } from '../../../core/scripts/date.js';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function createSvgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function createText(className, y, content) {
  const text = createSvgElement('text', { class: className, x: '24', y, 'text-anchor': 'middle' });
  text.textContent = content;
  return text;
}

export function createCalendarIcon(isoDate) {
  const svg = createSvgElement('svg', {
    class: 'calendar-icon',
    viewBox: '0 0 48 54',
    width: '48',
    height: '54',
    'aria-hidden': 'true',
    focusable: 'false',
  });

  svg.append(
    createSvgElement('rect', { class: 'calendar-icon__sheet', x: '1', y: '6', width: '46', height: '47', rx: '4' }),
    createSvgElement('path', { class: 'calendar-icon__header', d: 'M1 10a4 4 0 0 1 4-4h38a4 4 0 0 1 4 4v8H1z' }),
    createSvgElement('rect', { class: 'calendar-icon__ring', x: '11', y: '1.5', width: '5', height: '10', rx: '2.5' }),
    createSvgElement('rect', { class: 'calendar-icon__ring', x: '32', y: '1.5', width: '5', height: '10', rx: '2.5' }),
    createText('calendar-icon__day', '38', String(parseIsoDate(isoDate).day)),
    createText('calendar-icon__month', '48', getMonthAbbreviation(isoDate)),
  );

  return svg;
}
