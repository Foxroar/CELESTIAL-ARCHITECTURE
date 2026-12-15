const minimumYear = 1900;
const pad = (value) => String(value).padStart(2, '0');

export function calendarMonth(year, month, limit) {
  const prefix = year + '-' + pad(month);
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { firstWeekday, days: Array.from({ length }, (_, index) => {
    const day = index + 1;
    const value = prefix + '-' + pad(day);
    return { day, value, disabled: value > limit };
  }) };
}

export function bindBirthDate(root, input) {
  const month = root.querySelector('[data-birth-month]');
  const year = root.querySelector('[data-birth-year]');
  const days = root.querySelector('[data-birth-days]');
  const selected = root.querySelector('[data-birth-selected]');
  const compactMonth = root.querySelector('[data-compact-month]');
  const compactDay = root.querySelector('[data-compact-day]');
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  input.max = currentYear + '-' + pad(currentMonth) + '-' + pad(now.getDate());
  const doc = root.ownerDocument;
  const locale = doc.documentElement.lang || undefined;
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });

  function option(value, label, disabled = false) {
    const node = new doc.defaultView.Option(label, value);
    node.disabled = disabled;
    return node;
  }

  let activeMonth = currentMonth;
  const yearHelp = root.querySelector('#birth-year-help');
  yearHelp.textContent = 'Enter a year from ' + minimumYear + ' to ' + currentYear + '.';
  for (let m = 1; m <= 12; m += 1) {
    const label = monthFormat.format(Date.UTC(2000, m - 1, 1));
    const button = doc.createElement('button');
    button.type = 'button';
    button.dataset.month = m;
    button.textContent = label.slice(0, 3);
    button.setAttribute('aria-label', label);
    month.append(button);
    compactMonth.add(option(m, label));
  }

  function draw() {
    const y = Number(year.value);
    const valid = /^\d{4}$/.test(year.value) && y >= minimumYear && y <= currentYear;
    year.setAttribute('aria-invalid', String(Boolean(year.value) && !valid));
    const lastMonth = y === currentYear ? currentMonth : 12;
    activeMonth = Math.min(activeMonth, lastMonth);
    for (const button of month.children) {
      button.disabled = !valid || Number(button.dataset.month) > lastMonth;
      button.setAttribute('aria-pressed', String(valid && Number(button.dataset.month) === activeMonth));
    }
    const { firstWeekday, days: dates } = valid ? calendarMonth(y, activeMonth, input.max) : {firstWeekday: 0, days: []};
    compactMonth.disabled = !valid;
    for (const item of compactMonth.options) item.disabled = Number(item.value) > lastMonth;
    compactMonth.value = activeMonth;
    compactDay.disabled = !valid;
    compactDay.replaceChildren(option('', 'Choose day'), ...dates.map(({ day, value, disabled }) => option(value, day, disabled)));
    compactDay.value = input.value;
    days.replaceChildren();
    for (let i = 0; i < firstWeekday; i += 1) {
      const gap = doc.createElement('span');
      gap.setAttribute('aria-hidden', 'true');
      days.append(gap);
    }
    for (const { day, value, disabled } of dates) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.dataset.date = value;
      button.textContent = day;
      button.setAttribute('aria-label', format.format(new Date(value)));
      button.setAttribute('aria-pressed', String(input.value === value));
      button.disabled = disabled;
      days.append(button);
    }
    selected.textContent = input.value ? format.format(input.valueAsDate) : valid ? 'Choose your birth day.' : 'Enter your birth year to choose a month and day.';
  }

  function chooseDate(value) {
    input.value = value;
    compactDay.value = value;
    for (const day of days.querySelectorAll('button')) day.setAttribute('aria-pressed', String(day.dataset.date === value));
    selected.textContent = value ? format.format(input.valueAsDate) : 'Choose your birth day.';
    input.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
  }

  days.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-date]');
    if (button && !button.disabled) chooseDate(button.dataset.date);
  });
  compactDay.addEventListener('change', () => chooseDate(compactDay.value));
  compactMonth.addEventListener('change', () => {
    activeMonth = Number(compactMonth.value);
    changeCalendar();
  });

  function changeCalendar() {
    if (input.value) {
      input.value = '';
      input.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
    }
    draw();
  }
  month.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-month]');
    if (!button || button.disabled || Number(button.dataset.month) === activeMonth) return;
    activeMonth = Number(button.dataset.month);
    changeCalendar();
  });
  year.addEventListener('input', changeCalendar);

  function reset() {
    const [y, m] = input.value.split('-').map(Number);
    year.value = y || '';
    activeMonth = m || 1;
    draw();
  }

  reset();
  return {
    reset,
    focus() { (days.querySelector('[aria-pressed="true"]') ?? year).focus({ preventScroll: true }); },
  };
}
