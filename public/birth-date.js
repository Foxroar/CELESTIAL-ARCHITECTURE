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
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  input.max = currentYear + '-' + pad(currentMonth) + '-' + pad(now.getDate());
  const doc = root.ownerDocument;
  const locale = doc.documentElement.lang || undefined;
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });

  function option(select, value, text) {
    const item = doc.createElement('option');
    item.value = value;
    item.textContent = text;
    select.append(item);
  }

  for (let m = 1; m <= 12; m += 1) option(month, m, monthFormat.format(Date.UTC(2000, m - 1, 1)));
  for (let y = currentYear; y >= minimumYear; y -= 1) option(year, y, y);

  function draw() {
    const lastMonth = Number(year.value) === currentYear ? currentMonth : 12;
    for (const item of month.options) item.disabled = Number(item.value) > lastMonth;
    if (Number(month.value) > lastMonth) month.value = lastMonth;
    const { firstWeekday, days: dates } = calendarMonth(Number(year.value), Number(month.value), input.max);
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
    selected.textContent = input.value ? format.format(input.valueAsDate) : 'Choose your birth date.';
  }

  days.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-date]');
    if (!button || button.disabled) return;
    input.value = button.dataset.date;
    for (const day of days.querySelectorAll('button')) day.setAttribute('aria-pressed', String(day === button));
    selected.textContent = format.format(input.valueAsDate);
    input.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
  });
  month.addEventListener('change', draw);
  year.addEventListener('change', draw);

  function reset() {
    const [y, m] = input.value.split('-').map(Number);
    year.value = y || currentYear;
    month.value = m || currentMonth;
    draw();
  }

  reset();
  return {
    reset,
    focus() { (days.querySelector('[aria-pressed="true"]') ?? year).focus({ preventScroll: true }); },
  };
}
