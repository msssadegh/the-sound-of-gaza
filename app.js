let data;
const langEl = document.getElementById('lang');

async function load() {
  data = await fetch('gaza-stats.json').then(r => r.json());
  render(langEl.value);
}

function render(lang) {
  const t = data.i18n[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === 'fa' || lang === 'ar') ? 'rtl' : 'ltr';
  document.title = t.title + ' | Gaza Monitor';
  document.getElementById('title').textContent = t.title;
  document.getElementById('killed-label').textContent = t.killed;
  document.getElementById('injured-label').textContent = t.injured;
  document.getElementById('children-label').textContent = t.children;
  document.getElementById('women-label').textContent = t.women;
  document.getElementById('killed').textContent = data.stats.killed.toLocaleString(lang);
  document.getElementById('injured').textContent = data.stats.injured.toLocaleString(lang);
  document.getElementById('children').textContent = data.stats.children.toLocaleString(lang);
  document.getElementById('women').textContent = data.stats.women.toLocaleString(lang);
  document.getElementById('source').textContent = t.source;
  document.getElementById('updated').textContent = t.updated + ': ' + data.updated;
}

langEl.addEventListener('change', () => render(langEl.value));
load();