let data;
const langEl = document.getElementById('lang');

// دیکشنری برای ترجمه عنوان اخبار
const newsTitles = {
  fa: "آخرین اخبار غزه",
  en: "Latest News from Gaza",
  ar: "آخر الأخبار من غزة",
  he: "חדשות אחרונות מעזה"
};
// دیکشنری برای ترجمه عنوان بازی‌ها
const gameTitles = {
  fa: "مأموریت‌های میدانی",
  en: "Field Missions",
  ar: "مهام میدانیة",
  he: "משימות שטח"
};
async function load() {
  data = await fetch('gaza-stats.json').then(r => r.json());
  render(langEl.value);
}

function formatNumber(num, lang) {
  // اگر عدد خالی یا صفر بود، خط تیره نشان بده
  if (num === null || num === undefined || num === 0) return '—';
  return num.toLocaleString(lang);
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

  // استفاده از تابع فرمت‌کننده برای خالی گذاشتن اعداد نامعلوم
  document.getElementById('killed').textContent = formatNumber(data.stats.killed, lang);
  document.getElementById('injured').textContent = formatNumber(data.stats.injured, lang);
  document.getElementById('children').textContent = formatNumber(data.stats.children, lang);
  document.getElementById('women').textContent = formatNumber(data.stats.women, lang);
  
  document.getElementById('source').textContent = t.source;
  document.getElementById('updated').textContent = t.updated + ': ' + data.updated;

  // تغییر عنوان بخش اخبار بر اساس زبان
  const newsTitleEl = document.getElementById('news-title');
  if (newsTitleEl) {
    newsTitleEl.textContent = newsTitles[lang] || newsTitles.en;
  };
    // تغییر عنوان بخش بازی‌ها بر اساس زبان
  const gamesTitleEl = document.getElementById('games-title');
  if (gamesTitleEl) {
    gamesTitleEl.textContent = gameTitles[lang] || gameTitles.en;
  }
}

async function loadNews() {
  try {
    const res = await fetch('news.json');
    const news = await res.json();
    const list = document.getElementById('news-list');
    list.innerHTML = '';
    
    news.forEach(item => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.link;
      a.target = '_blank';
      a.textContent = item.title;
      li.appendChild(a);
      list.appendChild(li);
    });
  } catch (e) {
    console.log("خطا در لود اخبار", e);
  }
}

langEl.addEventListener('change', () => render(langEl.value));
load();
loadNews();
