import urllib.request
import json
import re
from datetime import datetime
import xml.etree.ElementTree as ET

# لینک گوگل نیوز برای دریافت اخبار تلفات
GOOGLE_NEWS_STATS = "https://news.google.com/rss/search?q=Gaza+death+toll+when:2d&hl=en-US&gl=US&ceid=US:en"
# لینک گوگل نیوز برای دریافت آخرین اخبار عمومی غزه
GOOGLE_NEWS_HEADLINES = "https://news.google.com/rss/search?q=Gaza+when:1d&hl=en-US&gl=US&ceid=US:en"

def fetch_url(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=15) as response:
        return response.read().decode('utf-8', errors='ignore')

def get_news_stats():
    print("در حال جستجوی آمار از Google News...")
    stats = {"killed": 0, "injured": 0}
    try:
        xml_data = fetch_url(GOOGLE_NEWS_STATS)
        root = ET.fromstring(xml_data)
        for item in root.iter('item'):
            title = item.find('title').text if item.find('title') is not None else ""
            if "death toll" in title.lower() or "killed" in title.lower():
                killed_match = re.search(r'([\d,]+)\s*(?:killed|deaths|dead)', title, re.IGNORECASE)
                if killed_match:
                    stats["killed"] = int(killed_match.group(1).replace(',', ''))
                    if stats["killed"] > 0: break
    except Exception as e:
        print(f"خطا در آمار: {e}")
    return stats

def get_latest_news():
    print("در حال دریافت اخبار برای داشبورد...")
    news_list = []
    try:
        xml_data = fetch_url(GOOGLE_NEWS_HEADLINES)
        root = ET.fromstring(xml_data)
        
        for item in root.iter('item'):
            title = item.find('title').text if item.find('title') is not None else ""
            link = item.find('link').text if item.find('link') is not None else ""
            pub_date = item.find('pubDate').text if item.find('pubDate') is not None else ""
            
            if title and link:
                # تمیز کردن نام منبع از انتهای تیتر (مثلاً - Reuters)
                clean_title = re.sub(r'\s*-\s*[^-]+$', '', title)
                
                news_list.append({
                    "title": clean_title.strip(),
                    "link": link,
                    "date": pub_date
                })
            
            # فقط ۵ خبر اول را می‌خواهیم
            if len(news_list) >= 5:
                break
    except Exception as e:
        print(f"خطا در دریافت اخبار: {e}")
    return news_list

def update_all():
    stats = get_news_stats()
    news = get_latest_news()
    
    # ۱. آپدیت فایل آمار
    try:
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        data['updated'] = datetime.now().strftime('%Y-%m-%d')
        if stats["killed"] > 0 and stats["killed"] >= data['stats']['killed']:
            data['stats']['killed'] = stats["killed"]
        with open('gaza-stats.json', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("✅ فایل gaza-stats.json آپدیت شد.")
    except Exception as e:
        print(f"خطا در آپدیت آمار: {e}")

    # ۲. ساخت فایل جدید اخبار
    if news:
        with open('news.json', 'w', encoding='utf-8') as f:
            json.dump(news, f, ensure_ascii=False, indent=2)
        print("✅ فایل news.json با موفقیت ساخته شد.")
    else:
        print("⚠️ خبری برای ذخیره پیدا نشد.")

if __name__ == "__main__":
    update_all()
