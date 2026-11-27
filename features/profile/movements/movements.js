import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { formatDayMonth, formatLongDate } from '../../../core/scripts/date.js';
import { formatNumber } from '../../../shared/components/count-up/count-up.js';

const DATA_URL = new URL('./data/movements.json', import.meta.url);
const MINUS_SIGN = '−';

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatPoints(points) {
  const sign = points >= 0 ? '+' : MINUS_SIGN;
  return `${sign}${formatNumber(Math.abs(points))}`;
}

function createCell(className, content) {
  const cell = createElement('td', `movements__cell ${className}`);
  cell.append(content);
  return cell;
}

function createRow({ date, channel, description, points }) {
  const row = createElement('tr', 'movements__row');
  const time = createElement('time', 'movements__date', formatDayMonth(date));
  const badge = createElement('span', `movements__channel movements__channel--${channel.id}`, channel.label);
  const amount = createElement('span', 'movements__points', formatPoints(points));

  time.dateTime = date;
  time.title = formatLongDate(date);
  amount.classList.add(points >= 0 ? 'movements__points--earned' : 'movements__points--spent');

  row.append(
    createCell('movements__cell--date', time),
    createCell('movements__cell--channel', badge),
    createCell('movements__cell--description', description),
    createCell('movements__cell--points', amount),
  );

  return row;
}

export async function initMovements(body) {
  if (!body) return;

  const movements = await fetchJson(DATA_URL);
  body.replaceChildren(...movements.map(createRow));
}
