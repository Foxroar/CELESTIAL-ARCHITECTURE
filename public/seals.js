// Remember only the caption preference, never the selected view or chart.
const control = document.querySelector('#seal-captions');
const navigation = document.querySelector('.workspace-nav.seals');
const key = 'celestial-architecture.seal-labels.v1';

function showCaptions(show) {
  navigation.classList.toggle('symbols-only', !show);
  control.setAttribute('aria-pressed', String(show));
  control.title = show ? 'Hide symbol labels' : 'Show symbol labels';
}

let captions = true;
try { captions = localStorage.getItem(key) !== 'off'; } catch { /* Session only. */ }
showCaptions(captions);
control.hidden = false;
control.addEventListener('click', () => {
  captions = !captions;
  showCaptions(captions);
  try { localStorage.setItem(key, captions ? 'on' : 'off'); } catch { /* Still usable. */ }
});
