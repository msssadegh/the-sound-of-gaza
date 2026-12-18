// ============================================================
// Supabase setup
// ============================================================
const SUPABASE_URL = 'https://bdbuabytpeitkuxxnrvd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_VzfdhGSblIzsHANlRKFvFQ_1qXnUeNo';
const supabaseClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

let data;
const langEl = document.getElementById('lang');

// تاریخ شروع جنگ (۷ اکتبر ۲۰۲۳)
const WAR_START = new Date('2023-10-07T00:00:00Z');

// ============================================================
// دیکشنری ترجمه‌ها
// ============================================================
const translations = {
  leaderboardTitles: {
    fa: "جدول امتیازات",
    en: "Leaderboard",
    ar: "لوحة المتصدرين",
    he: "טבלת המובילים"
  },
  leaderboardHeaders: {
    fa: { rank: "رتبه", player: "بازیکن", game: "بازی", score: "امتیاز", date: "تاریخ" },
    en: { rank: "Rank", player: "Player", game: "Game", score: "Score", date: "Date" },
    ar: { rank: "الرتبة", player: "اللاعب", game: "اللعبة", score: "النقاط", date: "التاريخ" },
    he: { rank: "דירוג", player: "שחקן", game: "משחק", score: "ניקוד", date: "תאריך" }
  },
  leaderboardEmpty: {
    fa: "هنوز امتیازی ثبت نشده است.",
    en: "No scores recorded yet.",
    ar: "لم يتم تسجيل أي نقاط بعد.",
    he: "עדיין לא נרשמו ניקודים."
  },
  leaderboardAll: {
    fa: "همه بازی‌ها",
    en: "All Games",
    ar: "جميع الألعاب",
    he: "כל המשחקים"
  },
  leaderboardSpam: {
    fa: "لطفاً کمی صبر کنید و دوباره تلاش کنید.",
    en: "Please wait a moment and try again.",
    ar: "يرجى الانتظار قليلاً والمحاولة مرة أخرى.",
    he: "אנא המתן רגע ונסה שוב."
  },
  sourceNames: {
    mehr: { fa: "مهر", en: "Mehr", ar: "مهر", he: "מהר" },
    defapress: { fa: "دفاع مقدس", en: "Defa Press", ar: "دفاع مقدس", he: "דפא פרס" },
    fars: { fa: "فارس", en: "Fars", ar: "فارس", he: "פארס" },
    javan: { fa: "جوان", en: "Javan", ar: "جوان", he: "ג'וואן" }
  },
  sourcesTitles: {
    fa: "منابع خبری", en: "News Sources", ar: "مصادر إخبارية", he: "מקורות חדשותיים"
  },
  newsTitles: {
    fa: "آخرین اخبار غزه", en: "Latest News from Gaza", ar: "آخر الأخبار من غزة", he: "חדשות אחרונות מעזה"
  },
  gameTitles: {
    fa: "مأموریت‌های میدانی", en: "Field Missions", ar: "مهام میدانیة", he: "משימות שטח"
  },
  articleTitles: {
    fa: "مقالات و اسناد", en: "Articles & Documents", ar: "مقالات ووثائق", he: "מאמרים ומסמכים"
  },
  counterLabels: {
    fa: { days: "روزهای جنگ", time: "مدت زمان جنگ", update: "آخرین به‌روزرسانی", help: "چطور کمک کنیم؟", d: "روز", h: "ساعت" },
    en: { days: "Days of War", time: "War Duration", update: "Last Update", help: "How to Help?", d: "days", h: "hours" },
    ar: { days: "أيام الحرب", time: "مدة الحرب", update: "آخر تحديث", help: "كيف نساعد؟", d: "يوم", h: "ساعة" },
    he: { days: "ימי המלחמה", time: "משך המלחמה", update: "עדכון אחרון", help: "איך לעזור?", d: "ימים", h: "שעות" }
  },
  gameNames: {
    game1: { fa: "جستجو در آوار", en: "Searching the Rubble", ar: "البحث في الأنقاض", he: "חיפוש בהריסות" },
    "game2-1": { fa: "کمپ‌دیوید (بخش ۱)", en: "Camp David (Part 1)", ar: "كامب ديفيد (الجزء 1)", he: "קמפ דייוויד (חלק 1)" },
    "game2-2": { fa: "کمپ‌دیوید (بخش ۲)", en: "Camp David (Part 2)", ar: "كامب ديفيد (الجزء 2)", he: "קמפ דייוויד (חלק 2)" },
    game3: { fa: "شب‌های بی‌خوابی", en: "Sleepless Nights", ar: "ليالٍ بلا نوم", he: "לילות בלי שינה" },
    game4: { fa: "زمستان غزه", en: "Winter of Gaza", ar: "شتاء غزة", he: "חורף בעזה" },
    game5: { fa: "نجات کودکان غزه — مقاومت", en: "Rescuing Gaza's Children — Resistance", ar: "إنقاذ أطفال غزة — المقاومة", he: "הצלת ילדי עזה — התנגדות" },
    game6: { fa: "سپیده — ام یاسین و یاسین", en: "Dawn — Umm Yaseen and Yaseen", ar: "الفجر — أم ياسين وياسين", he: "שחר — אם יאסין ויאסין" }
  },
  articleNames: {
    nakba: { fa: "نکبت ۱۹۴۸", en: "Nakba 1948", ar: "النكبة 1948", he: "הנכבה 1948" },
    intifada: { fa: "انتفاضه اول", en: "First Intifada", ar: "الانتفاضة الأولى", he: "האינתיפאדה הראשונה" },
    oslo: { fa: "توافقنامه اسلو", en: "Oslo Accords", ar: "اتفاق أوسلو", he: "הסכמי אוסלו" },
    sabra: { fa: "کشتار صبرا و شتیلا", en: "Sabra & Shatila", ar: "مجزرة صبرا وشاتيلا", he: "הטבח בסברה ושתילה" }
  }
};

// ============================================================
// توابع اصلی
// ============================================================
async function load() {
  data = await fetch('gaza-stats.json').then(r => r.json());
  render(langEl.value);
}

function formatNumber(num, lang) {
  if (num === null || num === undefined || num === 0) return '—';
  return num.toLocaleString(lang);
}

function updateLiveCounter(lang) {
  const now = new Date();
  const diffMs = now - WAR_START;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const labels = translations.counterLabels[lang] || translations.counterLabels.en;

  document.getElementById('war-days-label').textContent = labels.days;
  document.getElementById('war-days').textContent = days.toLocaleString(lang);

  document.getElementById('war-time-label').textContent = labels.time;
  document.getElementById('war-time').textContent = `${days} ${labels.d} ${hours} ${labels.h}`;

  document.getElementById('last-update-label').textContent = labels.update;
  document.getElementById('last-update').textContent = data.updated || '—';

  document.getElementById('help-title').textContent = labels.help;
}

function updateGameLinks() {
  const lang = langEl.value;
  document.querySelectorAll('.game-card, .article-card').forEach(card => {
    const href = card.getAttribute('href');
    if (!href) return;
    const cleanHref = href.split('?')[0];
    card.setAttribute('href', `${cleanHref}?lang=${lang}`);
  });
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

  document.getElementById('news-title').textContent = translations.newsTitles[lang] || translations.newsTitles.en;
  document.getElementById('games-title').textContent = translations.gameTitles[lang] || translations.gameTitles.en;

  const articlesTitle = document.getElementById('articles-title');
  if (articlesTitle) {
    articlesTitle.textContent = translations.articleTitles[lang] || translations.articleTitles.en;
  }

  const sourcesTitle = document.getElementById('sources-title');
  if (sourcesTitle) {
    sourcesTitle.textContent = translations.sourcesTitles[lang] || translations.sourcesTitles.en;
  }

  document.querySelectorAll('[data-source-name]').forEach(el => {
    const key = el.dataset.sourceName;
    if (translations.sourceNames && translations.sourceNames[key]) {
      el.textContent = translations.sourceNames[key][lang] || translations.sourceNames[key].en;
    }
  });

  document.querySelectorAll('[data-game-name]').forEach(el => {
    const key = el.dataset.gameName;
    if (translations.gameNames && translations.gameNames[key]) {
      el.textContent = translations.gameNames[key][lang] || translations.gameNames[key].en;
    }
  });

  document.querySelectorAll('[data-article-name]').forEach(el => {
    const key = el.dataset.articleName;
    if (translations.articleNames && translations.articleNames[key]) {
      el.textContent = translations.articleNames[key][lang] || translations.articleNames[key].en;
    }
  });

  // لیدربورد
  const lbTitle = document.getElementById('leaderboard-title');
  if (lbTitle) lbTitle.textContent = translations.leaderboardTitles[lang] || translations.leaderboardTitles.en;
  const lbHeaders = translations.leaderboardHeaders[lang] || translations.leaderboardHeaders.en;
  const lbName = document.getElementById('lb-th-name');
  const lbGame = document.getElementById('lb-th-game');
  const lbScore = document.getElementById('lb-th-score');
  const lbDate = document.getElementById('lb-th-date');
  if (lbName) lbName.textContent = lbHeaders.player;
  if (lbGame) lbGame.textContent = lbHeaders.game;
  if (lbScore) lbScore.textContent = lbHeaders.score;
  if (lbDate) lbDate.textContent = lbHeaders.date;
  const lbFilter = document.getElementById('lb-game-filter');
  if (lbFilter) lbFilter.options[0].textContent = translations.leaderboardAll[lang] || translations.leaderboardAll.en;

  updateGameLinks();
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

// ============================================================
// لیدربورد
// ============================================================
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function sanitizePlayerName(name) {
  return String(name).replace(/[<>]/g, '').trim().slice(0, 30) || 'Anonymous';
}

const LB_RATE_KEY = 'lb_last_submit';
const LB_RATE_MS = 15000;

function canSubmitScore() {
  try {
    const last = localStorage.getItem(LB_RATE_KEY);
    if (!last) return true;
    return Date.now() - parseInt(last, 10) > LB_RATE_MS;
  } catch (e) { return true; }
}

function markSubmitted() {
  try { localStorage.setItem(LB_RATE_KEY, String(Date.now())); } catch (e) {}
}

async function loadLeaderboard() {
  const tbody = document.getElementById('leaderboard-body');
  if (!tbody) return;

  if (!supabaseClient) {
    tbody.innerHTML = '<tr><td colspan="5" class="lb-empty">Supabase not initialized</td></tr>';
    return;
  }

  const filterEl = document.getElementById('lb-game-filter');
  const filter = filterEl ? filterEl.value : 'all';
  const lang = langEl.value;

  tbody.innerHTML = '<tr><td colspan="5" class="lb-empty">Loading...</td></tr>';

  try {
    let query = supabaseClient
      .from('game_scores')
      .select('*')
      .order('score', { ascending: false })
      .limit(20);

    if (filter !== 'all') query = query.eq('game_name', filter);

    const { data: rows, error } = await query;
    if (error) throw error;

    if (!rows || rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="lb-empty">${translations.leaderboardEmpty[lang] || translations.leaderboardEmpty.en}</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((row, i) => {
      const gameKey = row.game_name;
      const gameName = translations.gameNames[gameKey]
        ? (translations.gameNames[gameKey][lang] || translations.gameNames[gameKey].en)
        : gameKey;
      return `
        <tr>
          <td class="lb-rank">${i + 1}</td>
          <td>${escapeHtml(row.player_name)}</td>
          <td>${escapeHtml(gameName)}</td>
          <td><strong>${row.score}</strong></td>
          <td>${new Date(row.created_at).toLocaleDateString(lang)}</td>
        </tr>
      `;
    }).join('');
  } catch (e) {
    console.error('Leaderboard error:', e);
    tbody.innerHTML = `<tr><td colspan="5" class="lb-empty">Error: ${escapeHtml(e.message || 'unknown')}</td></tr>`;
  }
}

window.submitGameScore = async function(gameName, playerName, score) {
  if (!supabaseClient) return false;

  if (!canSubmitScore()) {
    const lang = langEl.value;
    alert(translations.leaderboardSpam[lang] || translations.leaderboardSpam.en);
    return false;
  }

  try {
    const cleanName = sanitizePlayerName(playerName);
    const cleanScore = Math.max(0, Math.min(1000000, Math.floor(Number(score) || 0)));

    const { error } = await supabaseClient.from('game_scores').insert([{
      player_name: cleanName,
      game_name: gameName,
      score: cleanScore,
      lang: langEl.value
    }]);

    if (error) {
      if (error.message && error.message.includes('Spam detected')) {
        const lang = langEl.value;
        alert(translations.leaderboardSpam[lang] || translations.leaderboardSpam.en);
      }
      throw error;
    }

    markSubmitted();
    loadLeaderboard();
    return true;
  } catch (e) {
    console.error('Error submitting score:', e);
    return false;
  }
};

// ============================================================
// راه‌اندازی اولیه
// ============================================================
langEl.value = 'en';

langEl.addEventListener('change', () => render(langEl.value));
load();
loadNews();

setInterval(() => {
  if (data) updateLiveCounter(langEl.value);
}, 60000);

const lbFilterEl = document.getElementById('lb-game-filter');
if (lbFilterEl) lbFilterEl.addEventListener('change', loadLeaderboard);

// صبر کن تا کتابخانه Supabase لود شود
function initLeaderboard() {
  if (window.supabase && window.supabase.createClient) {
    loadLeaderboard();
  } else {
    setTimeout(initLeaderboard, 300);
  }
}
initLeaderboard();
