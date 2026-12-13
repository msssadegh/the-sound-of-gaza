import urllib.request
import json
import re
from datetime import datetime
import xml.etree.ElementTree as ET

GOOGLE_NEWS_STATS = "https://news.google.com/rss/search?q=Gaza+death+toll+when:2d&hl=en-US&gl=US&ceid=US:en"
GOOGLE_NEWS_HEADLINES = "https://news.google.com/rss/search?q=Gaza+when:1d&hl=en-US&gl=US&ceid=US:en"

def fetch_url(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=15) as response:
        return response.read().decode('utf-8', errors='ignore')

def get_news_stats():
    print("در حال جستجوی آمار...")
    stats = {"killed": None, "injured": None}
    try:
        xml_data = fetch_url(GOOGLE_NEWS_STATS)
        root = ET.fromstring(xml_data)
        for item in root.iter('item'):
            title = item.find('title').text if item.find('title') is not None else ""
            
            # جستجوی کشته شدگان
            if not stats["killed"]:
                killed_match = re.search(r'([\d,]+)\s*(?:killed|deaths|dead)', title, re.IGNORECASE)
                if killed_match:
                    stats["killed"] = int(killed_match.group(1).replace(',', ''))
                    print(f"🔴 کشته‌شدگان: {stats['killed']}")
            
            # جستجوی مجروحان
            if not stats["injured"]:
                injured_match = re.search(r'([\d,]+)\s*(?:injured|wounded)', title, re.IGNORECASE)
                if injured_match:
                    stats["injured"] = int(injured_match.group(1).replace(',', ''))
                    print(f"🔵 مجروحان: {stats['injured']}")
            
            if stats["killed"] and stats["injured"]:
                break
    except Exception as e:
        print(f"خطا در آمار: {e}")
    return stats

def get_latest_news():
    print("در حال دریافت اخبار...")
    news_list = []
    try:
        xml_data = fetch_url(GOOGLE_NEWS_HEADLINES)
        root = ET.fromstring(xml_data)
        
        for item in root.iter('item'):
            title = item.find('title').text if item.find('title') is not None else ""
            link = item.find('link').text if item.find('link') is not None else ""
            
            if title and link:
                clean_title = re.sub(r'\s*-\s*[^-]+$', '', title)
                news_list.append({
                    "title": clean_title.strip(),
                    "link": link
                })
            if len(news_list) >= 5:
                break
    except Exception as e:
        print(f"خطا در دریافت اخبار: {e}")
    return news_list

def update_all():
    stats = get_news_stats()
    news = get_latest_news()
    
    # آپدیت فایل JSON
    try:
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        data['updated'] = datetime.now().strftime('%Y-%m-%d')
        
        # اگر عدد جدید پیدا شد، جایگزین کن. اگر پیدا نشد، آن را None (خالی) کن
        if stats["killed"] and stats["killed"] >= data['stats'].get('killed', 0):
            data['stats']['killed'] = stats["killed"]
        elif not data['stats'].get('killed'): 
            data['stats']['killed'] = None

        if stats["injured"] and stats["injured"] >= data['stats'].get('injured', 0):
            data['stats']['injured'] = stats["injured"]
        elif not data['stats'].get('injured'):
            data['stats']['injured'] = None

        # کودکان و زنان را چون منبع دقیقی نداریم، خالی می‌کنیم تا آمار اشتباه نشان داده نشود
        data['stats']['children'] = None
        data['stats']['women'] = None

        with open('gaza-stats.json', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("✅ فایل آمار آپدیت شد.")
    except Exception as e:
        print(f"خطا در آپدیت آمار: {e}")

    if news:
        with open('news.json', 'w', encoding='utf-8') as f:
            json.dump(news, f, ensure_ascii=False, indent=2)
        print("✅ فایل اخبار آپدیت شد.")

if __name__ == "__main__":
    update_all()
