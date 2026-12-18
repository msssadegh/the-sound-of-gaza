// ============================================================
// سیستم ثبت امتیاز مشترک برای همه بازی‌ها
// ============================================================
(function() {
  const SUPABASE_URL = 'https://bdbuabytpeitkuxxnrvd.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_VzfdhGSblIzsHANlRKFvFQ_1qXnUeNo';
  const LB_RATE_KEY = 'lb_last_submit';
  const LB_RATE_MS = 15000;

  // نام بازی‌ها به ۴ زبان
  const GAME_NAMES = {
    'game1': { fa: 'جستجو در آوار', en: 'Searching the Rubble', ar: 'البحث في الأنقاض', he: 'חיפוש בהריסות' },
    'game2-1': { fa: 'کمپ‌دیوید (بخش ۱)', en: 'Camp David (Part 1)', ar: 'كامب ديفيد (الجزء 1)', he: 'קמפ דייוויד (חלק 1)' },
    'game2-2': { fa: 'کمپ‌دیوید (بخش ۲)', en: 'Camp David (Part 2)', ar: 'كامب ديفيد (الجزء 2)', he: 'קמפ דייוויד (חלק 2)' },
    'game3': { fa: 'شب‌های بی‌خوابی', en: 'Sleepless Nights', ar: 'ليالٍ بلا نوم', he: 'לילות בלי שינה' },
    'game4': { fa: 'زمستان غزه', en: 'Winter of Gaza', ar: 'شتاء غزة', he: 'חורף בעזה' },
    'game5': { fa: 'نجات کودکان غزه — مقاومت', en: "Rescuing Gaza's Children — Resistance", ar: 'إنقاذ أطفال غزة — المقاومة', he: 'הצלת ילדי עזה — התנגדות' },
    'game6': { fa: 'سپیده — ام یاسین و یاسین', en: 'Dawn — Umm Yaseen and Yaseen', ar: 'الفجر — أم ياسين وياسين', he: 'שחר — אם יאסין ויאסין' }
  };

  // پیام‌های چندزبانه
  const MESSAGES = {
    promptName: {
      fa: 'نام خود را وارد کنید (حداکثر ۳۰ کاراکتر):',
      en: 'Enter your name (max 30 chars):',
      ar: 'أدخل اسمك (30 حرفًا كحد أقصى):',
      he: 'הזן את שמך (עד 30 תווים):'
    },
    success: {
      fa: 'امتیاز شما ثبت شد!',
      en: 'Your score was recorded!',
      ar: 'تم تسجيل نقاطك!',
      he: 'הניקוד שלך נרשם!'
    },
    spam: {
      fa: 'لطفاً کمی صبر کنید و دوباره تلاش کنید.',
      en: 'Please wait a moment and try again.',
      ar: 'يرجى الانتظار قليلاً والمحاولة مرة أخرى.',
      he: 'אנא המתן רגע ונסה שוב.'
    },
    error: {
      fa: 'خطا در ثبت امتیاز',
      en: 'Error submitting score',
      ar: 'خطأ في تسجيل النقاط',
      he: 'שגיאה ברישום הניקוד'
    },
    noSupabase: {
      fa: 'اتصال به سرور برقرار نشد.',
      en: 'Could not connect to server.',
      ar: 'تعذر الاتصال بالخادم.',
      he: 'לא ניתן להתחבר לשרת.'
    }
  };

  function getLang() {
    // ۱. از URL
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang && ['fa', 'en', 'ar', 'he'].includes(urlLang)) return urlLang;

    // ۲. از localStorage
    try {
      const saved = localStorage.getItem('game_lang');
      if (saved && ['fa', 'en', 'ar', 'he'].includes(saved)) return saved;
    } catch (e) {}

    // ۳. پیش‌فرض
    return 'en';
  }

  function getMsg(key) {
    const lang = getLang();
    return (MESSAGES[key] && MESSAGES[key][lang]) || MESSAGES[key].en;
  }

  // ثبت امتیاز
  window.submitGameScore = async function(gameId, score) {
    const lang = getLang();

    // چک Rate Limit
    try {
      const last = localStorage.getItem(LB_RATE_KEY);
      if (last && Date.now() - parseInt(last, 10) < LB_RATE_MS) {
        alert(getMsg('spam'));
        return false;
      }
    } catch (e) {}

    // گرفتن نام
    const playerName = prompt(getMsg('promptName')) || 'Anonymous';
    const cleanName = String(playerName).replace(/[<>]/g, '').trim().slice(0, 30) || 'Anonymous';

    // چک کتابخانه Supabase
    if (!window.supabase || !window.supabase.createClient) {
      alert(getMsg('noSupabase'));
      return false;
    }

    try {
      const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      const { error } = await client.from('game_scores').insert([{
        player_name: cleanName,
        game_name: gameId,
        score: Math.max(0, Math.min(1000000, Math.floor(Number(score) || 0))),
        lang: lang
      }]);

      if (error) {
        if (error.message && error.message.includes('Spam detected')) {
          alert(getMsg('spam'));
        } else {
          alert(getMsg('error') + ': ' + error.message);
        }
        return false;
      }

      try { localStorage.setItem(LB_RATE_KEY, String(Date.now())); } catch (e) {}
      alert(getMsg('success'));
      return true;
    } catch (e) {
      console.error('Submit error:', e);
      alert(getMsg('error'));
      return false;
    }
  };

  // نام بازی به زبان فعلی
  window.getGameName = function(gameId) {
    const lang = getLang();
    return (GAME_NAMES[gameId] && GAME_NAMES[gameId][lang]) || GAME_NAMES[gameId]?.en || gameId;
  };
})();
