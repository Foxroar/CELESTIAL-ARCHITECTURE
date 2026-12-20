const minimumLength = 3;
const debounceMs = 250;

export function bindBirthplaceSuggestions({ input, list, status, lookup, onEdit, onSelect }) {
  let controller;
  let timer;
  let choices = [];
  let activeIndex = -1;

  function hide() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
    for (const option of list.children) option.setAttribute('aria-selected', 'false');
  }

  function reset() {
    clearTimeout(timer);
    controller?.abort();
    controller = undefined;
    choices = [];
    list.replaceChildren();
    status.textContent = '';
    hide();
  }

  function open() {
    if (!choices.length) return;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function pick(index) {
    const place = choices[index];
    if (!place) return;
    reset();
    input.value = place.label;
    status.textContent = 'Selected ' + place.label + '.';
    onSelect(place);
  }

  function highlight(index) {
    activeIndex = (index + choices.length) % choices.length;
    for (const [i, option] of [...list.children].entries()) {
      option.setAttribute('aria-selected', String(i === activeIndex));
    }
    const option = list.children[activeIndex];
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView?.({ block: 'nearest' });
  }

  input.addEventListener('input', (event) => {
    if (event.isComposing) return;
    reset();
    onEdit();
    const query = input.value.trim();
    if (query.length < minimumLength) return;
    timer = setTimeout(async () => {
      const request = new AbortController();
      controller = request;
      status.textContent = 'Searching for birthplaces…';
      try {
        const { places } = await lookup(query, request.signal);
        if (request.signal.aborted) return;
        choices = places;
        for (const [i, place] of choices.entries()) {
          const item = input.ownerDocument.createElement('li');
          item.id = list.id + '-' + i;
          item.setAttribute('role', 'option');
          item.setAttribute('aria-selected', 'false');
          item.textContent = place.label;
          item.addEventListener('click', () => pick(i));
          list.append(item);
        }
        if (input.ownerDocument.activeElement === input) open();
        status.textContent = choices.length
          ? 'Choose a matching birthplace.'
          : 'No matching birthplace. Check the spelling or postal code, or search your birth town and country. Manual time-zone entry is also available.';
      } catch (error) {
        if (!request.signal.aborted) status.textContent = error.message;
      } finally {
        if (controller === request) controller = undefined;
      }
    }, debounceMs);
  });

  input.addEventListener('focus', open);
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (!list.hidden && event.key === 'Escape') event.preventDefault();
      hide();
      return;
    }
    if (!choices.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open();
      const next = event.key === 'ArrowDown' ? activeIndex + 1 : activeIndex < 0 ? choices.length - 1 : activeIndex - 1;
      highlight(next);
    } else if (event.key === 'Enter' && !list.hidden && (activeIndex >= 0 || choices.length === 1)) {
      event.preventDefault();
      pick(Math.max(activeIndex, 0));
    }
  });
  list.addEventListener('mousedown', (event) => event.preventDefault());
  input.ownerDocument.addEventListener('pointerdown', (event) => {
    if (event.target !== input && !list.contains(event.target)) hide();
  });

  return { hide, reset };
}
