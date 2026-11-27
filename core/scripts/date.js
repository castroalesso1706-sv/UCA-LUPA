const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const MONTH_ABBREVIATIONS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

export function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return { year, month, day };
}

export function getMonthAbbreviation(isoDate) {
  return MONTH_ABBREVIATIONS[parseIsoDate(isoDate).month - 1];
}

export function formatNumericDate(isoDate) {
  const { year, month, day } = parseIsoDate(isoDate);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

export function formatLongDate(isoDate) {
  const { year, month, day } = parseIsoDate(isoDate);
  return `${day} de ${MONTH_NAMES[month - 1]} de ${year}`;
}

export function formatDayMonth(isoDate) {
  const { month, day } = parseIsoDate(isoDate);
  return `${day} ${MONTH_ABBREVIATIONS[month - 1].toLowerCase()}`;
}
