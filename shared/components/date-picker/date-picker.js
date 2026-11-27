const OPEN_CLASS = 'is-open';
const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const WEEKDAYS = [
  { short: 'L', long: 'lunes' },
  { short: 'M', long: 'martes' },
  { short: 'M', long: 'miércoles' },
  { short: 'J', long: 'jueves' },
  { short: 'V', long: 'viernes' },
  { short: 'S', long: 'sábado' },
  { short: 'D', long: 'domingo' },
];
const KEY_OFFSETS = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

let instanceCount = 0;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function addMonths(date, months) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

function isSameDay(first, second) {
  return Boolean(first && second) && first.getTime() === second.getTime();
}

function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function toDisplayDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function toLongDate(date) {
  return `${date.getDate()} de ${MONTH_NAMES[date.getMonth()]} de ${date.getFullYear()}`;
}

export class DatePicker {
  #root;
  #placeholder;
  #maxDate;
  #onChange;
  #input;
  #trigger;
  #valueLabel;
  #popover;
  #title;
  #grid;
  #previousButton;
  #nextButton;
  #selectedDate = null;
  #focusedDate;

  constructor(root, { name, placeholder, labelledBy, maxDate = new Date(), onChange } = {}) {
    instanceCount += 1;

    this.#root = root;
    this.#placeholder = placeholder;
    this.#maxDate = startOfDay(maxDate);
    this.#focusedDate = this.#maxDate;
    this.#onChange = onChange;

    this.#render(name, labelledBy, `date-picker-${instanceCount}`);
    this.#bindEvents();
  }

  get value() {
    return this.#input.value;
  }

  get displayValue() {
    return this.#selectedDate ? toDisplayDate(this.#selectedDate) : '';
  }

  focus() {
    this.#trigger.focus();
  }

  reset() {
    this.#selectedDate = null;
    this.#focusedDate = this.#maxDate;
    this.#input.value = '';
    this.#valueLabel.textContent = this.#placeholder;
    this.#valueLabel.classList.add('form-control__placeholder');
  }

  open() {
    if (!this.#popover.hidden) return;

    this.#focusedDate = this.#selectedDate ?? this.#maxDate;
    this.#popover.hidden = false;
    this.#root.classList.add(OPEN_CLASS);
    this.#trigger.setAttribute('aria-expanded', 'true');
    this.#renderMonth();
    this.#focusDay();
    document.addEventListener('pointerdown', this.#handleOutsidePointer);
  }

  close({ restoreFocus = true } = {}) {
    if (this.#popover.hidden) return;

    this.#popover.hidden = true;
    this.#root.classList.remove(OPEN_CLASS);
    this.#trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', this.#handleOutsidePointer);
    if (restoreFocus) this.#trigger.focus();
  }

  #render(name, labelledBy, id) {
    this.#root.classList.add('date-picker');

    this.#input = createElement('input', '');
    this.#input.type = 'hidden';
    this.#input.name = name;

    this.#trigger = createElement('button', 'form-control date-picker__trigger');
    this.#trigger.type = 'button';
    this.#trigger.setAttribute('aria-haspopup', 'dialog');
    this.#trigger.setAttribute('aria-expanded', 'false');
    this.#trigger.setAttribute('aria-controls', `${id}-popover`);
    this.#trigger.setAttribute('aria-labelledby', `${labelledBy} ${id}-value`);

    this.#valueLabel = createElement('span', 'date-picker__value form-control__placeholder', this.#placeholder);
    this.#valueLabel.id = `${id}-value`;
    this.#trigger.append(this.#valueLabel, createElement('span', 'date-picker__icon'));

    this.#popover = createElement('div', 'date-picker__popover');
    this.#popover.id = `${id}-popover`;
    this.#popover.hidden = true;
    this.#popover.setAttribute('role', 'dialog');
    this.#popover.setAttribute('aria-modal', 'false');
    this.#popover.setAttribute('aria-labelledby', `${id}-title`);

    const header = createElement('div', 'date-picker__header');
    this.#previousButton = createElement('button', 'date-picker__nav date-picker__nav--previous');
    this.#previousButton.type = 'button';
    this.#previousButton.setAttribute('aria-label', 'Mes anterior');
    this.#nextButton = createElement('button', 'date-picker__nav date-picker__nav--next');
    this.#nextButton.type = 'button';
    this.#nextButton.setAttribute('aria-label', 'Mes siguiente');
    this.#title = createElement('p', 'date-picker__title');
    this.#title.id = `${id}-title`;
    this.#title.setAttribute('aria-live', 'polite');
    header.append(this.#previousButton, this.#title, this.#nextButton);

    const table = createElement('table', 'date-picker__table');
    const head = createElement('thead', '');
    const headRow = createElement('tr', '');
    headRow.append(
      ...WEEKDAYS.map(({ short, long }) => {
        const cell = createElement('th', 'date-picker__weekday', short);
        cell.scope = 'col';
        cell.abbr = long;
        return cell;
      }),
    );
    head.append(headRow);
    this.#grid = createElement('tbody', '');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-labelledby', `${id}-title`);
    table.append(head, this.#grid);

    const footer = createElement('div', 'date-picker__footer');
    const todayButton = createElement('button', 'date-picker__today', 'Hoy');
    todayButton.type = 'button';
    todayButton.dataset.today = '';
    footer.append(todayButton);

    this.#popover.append(header, table, footer);
    this.#root.replaceChildren(this.#input, this.#trigger, this.#popover);
  }

  #bindEvents() {
    this.#trigger.addEventListener('click', () => {
      if (this.#popover.hidden) {
        this.open();
      } else {
        this.close();
      }
    });

    this.#trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.open();
      }
    });

    this.#previousButton.addEventListener('click', () => this.#moveFocus(addMonths(this.#focusedDate, -1), false));
    this.#nextButton.addEventListener('click', () => this.#moveFocus(addMonths(this.#focusedDate, 1), false));

    this.#popover.addEventListener('click', (event) => {
      if (event.target.closest('[data-today]')) {
        this.#select(this.#maxDate);
        return;
      }

      const day = event.target.closest('[data-date]');
      if (day && !day.disabled) this.#select(new Date(`${day.dataset.date}T00:00:00`));
    });

    this.#popover.addEventListener('keydown', this.#handleKeydown);
  }

  #handleKeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }

    if (!event.target.closest('[data-date]')) return;

    const moves = {
      ...Object.fromEntries(Object.entries(KEY_OFFSETS).map(([key, offset]) => [key, () => addDays(this.#focusedDate, offset)])),
      PageUp: () => addMonths(this.#focusedDate, -1),
      PageDown: () => addMonths(this.#focusedDate, 1),
      Home: () => addDays(this.#focusedDate, -((this.#focusedDate.getDay() + 6) % 7)),
      End: () => addDays(this.#focusedDate, 6 - ((this.#focusedDate.getDay() + 6) % 7)),
    };

    if (event.key in moves) {
      event.preventDefault();
      this.#moveFocus(moves[event.key](), true);
    }
  };

  #moveFocus(date, focusDay) {
    this.#focusedDate = date > this.#maxDate ? this.#maxDate : date;
    this.#renderMonth();
    if (focusDay) this.#focusDay();
  }

  #focusDay() {
    this.#grid.querySelector('[tabindex="0"]')?.focus();
  }

  #select(date) {
    this.#selectedDate = startOfDay(date);
    this.#input.value = toIsoDate(this.#selectedDate);
    this.#valueLabel.textContent = toDisplayDate(this.#selectedDate);
    this.#valueLabel.classList.remove('form-control__placeholder');
    this.close();
    this.#onChange?.(this.#input.value);
  }

  #renderMonth() {
    const year = this.#focusedDate.getFullYear();
    const month = this.#focusedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (firstDay.getDay() + 6) % 7;
    const today = startOfDay(new Date());

    this.#title.textContent = `${MONTH_NAMES[month]} ${year}`;
    this.#nextButton.disabled = year === this.#maxDate.getFullYear() && month >= this.#maxDate.getMonth();

    const rows = [];
    let row = createElement('tr', '');

    for (let blank = 0; blank < offset; blank += 1) row.append(createElement('td', 'date-picker__cell'));

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
      const date = new Date(year, month, dayNumber);
      const cell = createElement('td', 'date-picker__cell');
      const button = createElement('button', 'date-picker__day', String(dayNumber));

      button.type = 'button';
      button.dataset.date = toIsoDate(date);
      button.tabIndex = isSameDay(date, this.#focusedDate) ? 0 : -1;
      button.disabled = date > this.#maxDate;
      button.setAttribute('aria-label', toLongDate(date));
      button.classList.toggle('is-today', isSameDay(date, today));
      button.classList.toggle('is-selected', isSameDay(date, this.#selectedDate));
      if (isSameDay(date, this.#selectedDate)) button.setAttribute('aria-pressed', 'true');

      cell.append(button);
      row.append(cell);

      if (row.children.length === 7) {
        rows.push(row);
        row = createElement('tr', '');
      }
    }

    if (row.children.length) {
      while (row.children.length < 7) row.append(createElement('td', 'date-picker__cell'));
      rows.push(row);
    }

    this.#grid.replaceChildren(...rows);
  }

  #handleOutsidePointer = (event) => {
    if (!this.#root.contains(event.target)) this.close({ restoreFocus: false });
  };
}
