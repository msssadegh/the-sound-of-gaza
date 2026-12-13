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
      a.target = '_blank'; // باز شدن در تب جدید
      a.textContent = item.title;
      li.appendChild(a);
      list.appendChild(li);
    });

    // تغییر متن عنوان اخبار بر اساس زبان انتخاب شده
    const lang = document.getElementById('lang').value;
    const newsTitles = {
      fa: "آخرین اخبار غزه",
      en: "Latest News from Gaza",
      ar: "آخر الأخبار من غزة",
      he: "חדשות אחרונות מעזה"
    };
    document.getElementById('news-title').textContent = newsTitles[lang];
    
  } catch (e) {
    console.log("خطا در لود اخبار", e);
  }
}

// در تابع render که قبلا نوشتیم، در انتهای آن این خط را اضافه کنید تا با تغییر زبان، عنوان اخبار هم عوض شود:
// loadNews();

// و در انتهای فایل، در کنار load(); این را بنویسید:
loadNews();
