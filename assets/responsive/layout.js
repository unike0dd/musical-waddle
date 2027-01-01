import mobile from './mobile.js';
import tablet from './tablet.js';
import laptop from './laptop.js';

const root = document.documentElement;
const profiles = [mobile, tablet, laptop];

// Use CSS pixels so zoom, split windows and rotation follow the same rules.
function updateLayout() {
  const width = window.innerWidth;
  const profile = profiles.find(item => width <= item.maxWidth);
  if (root.dataset.screen !== profile.name) {
    root.dataset.screen = profile.name;
    root.style.setProperty('--screen-gutter', profile.gutter);
    root.style.setProperty('--screen-gap', profile.gap);
  }
  updateNavigation();
}

let frame;
function scheduleLayout() {
  if (!frame) {
    frame = requestAnimationFrame(() => {
      frame = null;
      updateLayout();
    });
  }
}

window.addEventListener('resize', scheduleLayout);
window.addEventListener('pageshow', scheduleLayout);

// Talent rebuilds the shortcuts after each page change. Look up the current
// row on resize, without rerendering the workspace or moving page focus.
function updateNavigation() {
  const row = document.getElementById('quick');
  if (!row || row.scrollWidth <= row.clientWidth) return;
  const active = row.querySelector('[aria-current="page"]');
  if (!active) return;
  const tab = active.getBoundingClientRect();
  const bounds = row.getBoundingClientRect();
  if (tab.left < bounds.left || tab.right > bounds.right) {
    row.scrollLeft += (tab.left + tab.right - bounds.left - bounds.right) / 2;
  }
}

updateLayout();
