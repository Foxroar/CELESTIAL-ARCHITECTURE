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

  let activeMonth = currentMonth;
  const yearHelp = root.querySelector('#birth-year-help');
  yearHelp.textContent = 'Choose your year, month and day, then Next.';
  const yearToggle = root.querySelector('[data-year-toggle]');
  const yearPanel = root.querySelector('#birth-years');
  const yearOptions = root.querySelector('[data-year-options]');
  const earlier = root.querySelector('[data-year-earlier]');
  const later = root.querySelector('[data-year-later]');
  let firstYear = Math.floor(currentYear / 10) * 10;
  let rotation = 0;
  let dragStart;
  let suppressClick = false;
  const orbit = root.querySelector('.year-orbit');
  const decadePicker = root.querySelector('.year-decade-jump');
  const positionYears = () => {
    for (const button of yearOptions.children) {
      const angle = (Number(button.dataset.year) - firstYear) * Math.PI / 5 + rotation;
      button.style.left = (50 + Math.sin(angle) * 40) + '%';
      button.style.top = (50 - Math.cos(angle) * 40) + '%';
    }
    orbit.style.setProperty('--dial-turn', rotation + 'rad');
  };
  const pointerAngle = (event) => {
    const rect = orbit.getBoundingClientRect();
    return Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2);
  };
  orbit.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    suppressClick = false;
    dragStart = { id: event.pointerId, angle: pointerAngle(event), moved: false };
    if (!event.target.closest('[data-year]')) orbit.setPointerCapture(event.pointerId);

  });
  orbit.addEventListener('pointermove', (event) => {
    if (!dragStart || dragStart.id !== event.pointerId) return;
    const angle = pointerAngle(event);
    const delta = Math.atan2(Math.sin(angle - dragStart.angle), Math.cos(angle - dragStart.angle));
    dragStart.angle = angle;
    if (Math.abs(delta) > .03) dragStart.moved = true;
    if (!dragStart.moved) return;
    rotation += delta;
    const stepAngle = Math.PI / 5;
    const steps = Math.trunc(rotation / stepAngle);
    if (steps) {
      const previous = firstYear;
      firstYear = Math.max(minimumYear, Math.min(Math.floor(currentYear / 10) * 10, firstYear - steps));
      if (firstYear !== previous) {
        rotation += (firstYear - previous) * stepAngle;
        drawYears();
      } else rotation = Math.max(-stepAngle + .01, Math.min(stepAngle - .01, rotation));
    }
    positionYears();
  });
  function endDrag(event) {
    if (!dragStart || dragStart.id !== event.pointerId) return;
    suppressClick = dragStart.moved;
    if (orbit.hasPointerCapture(event.pointerId)) orbit.releasePointerCapture(event.pointerId);
    if (suppressClick) setTimeout(() => { suppressClick = false; }, 0);
    dragStart = undefined;
  }
  orbit.addEventListener('pointerup', endDrag);
  orbit.addEventListener('pointercancel', endDrag);
  function drawYears() {
    const last = Math.min(currentYear, firstYear + 9);
    root.querySelector('[data-year-range]').textContent = firstYear + '–' + last;
    earlier.disabled = firstYear === minimumYear;
    later.disabled = last >= currentYear;
    root.querySelector('[data-year-decade]').textContent = firstYear + '–' + last;
    yearOptions.replaceChildren();
    for (let y = firstYear; y <= last; y += 1) {
      const button = doc.createElement('button');
      button.type = 'button'; button.dataset.year = y; button.textContent = y;
      button.setAttribute('aria-pressed', String(String(y) === year.value));

      yearOptions.append(button);
    }
    positionYears();
  }
  const decades = root.querySelector('[data-year-decades]');
  for (let decade = minimumYear; decade <= currentYear; decade += 10) {
    const button = doc.createElement('button');
    button.type = 'button'; button.textContent = decade + 's';
    button.addEventListener('click', () => { firstYear = decade; rotation = 0; drawYears(); decadePicker.open = false; orbit.querySelector('[data-year]')?.focus({ preventScroll: true }); });
    decades.append(button);
  }
  yearToggle.addEventListener('click', () => {
    yearPanel.hidden = !yearPanel.hidden;
    yearToggle.setAttribute('aria-expanded', String(!yearPanel.hidden));
    if (!yearPanel.hidden) { decadePicker.open = true; drawYears(); }
  });
  earlier.addEventListener('click', () => { firstYear = Math.max(minimumYear, firstYear - 10); rotation = 0; drawYears(); });
  later.addEventListener('click', () => { firstYear = Math.min(Math.floor(currentYear / 10) * 10, firstYear + 10); rotation = 0; drawYears(); });
  yearOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-year]');
    if (suppressClick) { suppressClick = false; return; }
    if (!button) return;
    year.value = button.dataset.year;
    yearPanel.hidden = true;
    decadePicker.open = false;
    yearToggle.setAttribute('aria-expanded', 'false');
    changeCalendar();
    yearToggle.focus({ preventScroll: true });
  });
  for (let m = 1; m <= 12; m += 1) {
    const label = monthFormat.format(Date.UTC(2000, m - 1, 1));
    const button = doc.createElement('button');
    button.type = 'button';
    button.dataset.month = m;
    button.textContent = label.slice(0, 3);
    button.setAttribute('aria-label', label);
    month.append(button);
  }

  function draw() {
    yearToggle.textContent = year.value || "Choose year";
    yearToggle.setAttribute("aria-label", "Birth year: " + (year.value || "choose year"));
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
    selected.textContent = input.value ? format.format(input.valueAsDate) : valid ? 'Choose your birth day.' : 'Choose your birth year to choose a month and day.';
  }

  days.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-date]');
    if (!button || button.disabled) return;
    input.value = button.dataset.date;
    for (const day of days.querySelectorAll('button')) day.setAttribute('aria-pressed', String(day === button));
    selected.textContent = format.format(input.valueAsDate);
    input.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
  });
  function changeCalendar() {
    if (input.value) {
      const day = Number(input.value.split('-')[2]);
      const y = Number(year.value);
      const m = activeMonth;
      const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const candidate = y + '-' + pad(m) + '-' + pad(day);
      input.value = day <= lastDay && candidate <= input.max ? candidate : '';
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


  function reset() {
    const [y, m] = input.value.split('-').map(Number);
    year.value = y || '';
    activeMonth = m || 1;
    firstYear = Math.floor((y || currentYear) / 10) * 10;
    rotation = 0;
    yearPanel.hidden = true;
    decadePicker.open = false;
    yearToggle.setAttribute('aria-expanded', 'false');
    draw();
  }

  reset();
  return {
    reset,
    focus() { (days.querySelector('[aria-pressed="true"]') ?? yearToggle).focus({ preventScroll: true }); },
  };
}
