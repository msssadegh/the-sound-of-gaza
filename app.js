let data;
const langEl = document.getElementById('lang');

// تاریخ شروع جنگ (۷ اکتبر ۲۰۲۳)
const WAR_START = new Date('2023-10-07T00:00:00Z');

// دیکشنری ترجمه‌ها
const translations = {
  newsTitles: {
    fa: "آخرین اخبار غزه",
    en: "Latest News from Gaza",
    ar: "آخر الأخبار من غزة",
    he: "חדשות אחרונות מעזה"
  },
  gameTitles: {
    fa: "مأموریت‌های میدانی",
    en: "Field Missions",
    ar: "مهام میدانیة",
    he: "משימות שטח"
  },
  counterLabels: {
    fa: { days: "روزهای جنگ", time: "مدت زمان جنگ", update: "آخرین به‌روزرسانی", help: "چطور کمک کنیم؟", d: "روز", h: "ساعت" },
    en: { days: "Days of War", time: "War Duration", update: "Last Update", help: "How to Help?", d: "days", h: "hours" },
    ar: { days: "أيام الحرب", time: "مدة الحرب", update: "آخر تحديث", help: "كيف نساعد؟", d: "يوم", h: "ساعة" },
    he: { days: "ימי המלחמה", time: "משך המלחמה", update: "עדכון אחרון", help: "איך לעזור?", d: "ימים", h: "שעות" }
  }
};

async function load() {
  data = await fetch('gaza-stats.json').then(r => r.json());
  render(langEl.value);
}

function formatNumber(num, lang) {
  if (num === null || num === undefined || num === 0) return '—';
  return num.toLocaleString(lang);
}

// محاسبه روزهای جنگ و زمان گذشته
function updateLiveCounter(lang) {
  const now = new Date();
  const diffMs = now - WAR_START;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const labels = translations.counterLabels[lang] || translations.counterLabels.en;

  document.getElementById('war-days-label').textContent = labels.days;
  document.getElementById('war-days').textContent = days.toLocaleString(lang);

  document.getElementById('war-time-label').textContent = labels.time;
  document.getElementById('war-time').textContent = `${days} ${labels.d} و ${hours} ${labels.h}`;

  document.getElementById('last-update-label').textContent = labels.update;
  document.getElementById('last-update').textContent = data.updated || '—';

  document.getElementById('help-title').textContent = labels.help;
}

function render(lang) {
  const t = data.i18n[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === 'fa' || lang === 'ar' || lang === 'he') ? 'rtl' : 'ltr';
  document.title = t.title + ' | Gaza Monitor';
  document.getElementById('title').textContent = t.title;

  document.getElementById('killed-label').textContent = t.killed;
  document.getElementById('injured-label').textContent = t.injured;
  document.getElementById('children-label').textContent = t.children;
  document.getElementById('women-label').textContent = t.women;

  document.getElementById('killed').textContent = formatNumber(data.stats.killed, lang);
  document.getElementById('injured').textContent = formatNumber(data.stats.injured, lang);
  document.getElementById('children').textContent = formatNumber(data.stats.children, lang);
  document.getElementById('women').textContent = formatNumber(data.stats.women, lang);

  document.getElementById('source').textContent = t.source;
  document.getElementById('updated').textContent = t.updated + ': ' + data.updated;

  // عناوین بخش‌ها
  document.getElementById('news-title').textContent = translations.newsTitles[lang] || translations.newsTitles.en;
  document.getElementById('games-title').textContent = translations.gameTitles[lang] || translations.gameTitles.en;

  // شمارنده زنده
  updateLiveCounter(lang);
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
langEl.value = 'en';  // زبان پیش‌فرض انگلیسی
langEl.addEventListener('change', () => render(langEl.value));
load();
loadNews();

// به‌روزرسانی شمارنده هر ۶۰ ثانیه
setInterval(() => {
  if (data) updateLiveCounter(langEl.value);
}, 60000);
