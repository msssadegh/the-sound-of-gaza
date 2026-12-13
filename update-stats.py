import urllib.request
import json
import re
from datetime import datetime
import xml.etree.ElementTree as ET

# ۱. دریافت داده از ReliefWeb (برای تاریخ و منبع OCHA)
RELIEFWEB_API = "https://api.reliefweb.int/v1/reports?appname=gaza-monitor&query[value]=Gaza&query[fields][]=title&filter[field]=source.name&filter[value]=OCHA&limit=1&sort[]=date:desc"

# ۲. دریافت داده از شینهوا (برای اعداد)
XINHUA_RSS = "http://www.xinhuanet.com/english/rss/worldrss.xml"

def get_ocha_date():
    """گرفتن تاریخ آخرین گزارش OCHA از ReliefWeb"""
    print("در حال دریافت تاریخ از ReliefWeb (OCHA)...")
    try:
        req = urllib.request.Request(RELIEFWEB_API, headers={'User-Agent': 'GazaMonitorBot/3.0'})
        with urllib.request.urlopen(req, timeout=10) as response:
            data = json.loads(response.read().decode())
            if data.get('data'):
                date_str = data['data'][0]['fields'].get('date', {}).get('created', '')
                if date_str:
                    return datetime.fromtimestamp(date_str).strftime('%Y-%m-%d')
    except Exception as e:
        print(f"⚠️ خطا در ReliefWeb: {e}")
    return datetime.now().strftime('%Y-%m-%d')

def get_xinhua_stats():
    """جستجوی خبرگزاری شینهوا برای پیدا کردن آمار غزه"""
    print("در حال جستجوی اخبار شینهوا...")
    stats = {"killed": 0, "injured": 0}
    
    try:
        req = urllib.request.Request(XINHUA_RSS, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as response:
            xml_data = response.read().decode('utf-8', errors='ignore')
            
            # پارس کردن RSS
            root = ET.fromstring(xml_data)
            
            # جستجو در عنوان و توضیحات تمام اخبار
            for item in root.iter('item'):
                title = item.find('title').text if item.find('title') is not None else ""
                desc = item.find('description').text if item.find('description') is not None else ""
                content = title + " " + desc
                
                # اگر خبر مربوط به غزه بود
                if "Gaza" in content or "gaza" in content:
                    print(f"خبر پیدا شد: {title[:50]}...")
                    
                    # الگوی پیدا کردن کشته‌شدگان (مثلاً "killed 45,000" یا "death toll to 45,000")
                    killed_match = re.search(r'(?:killed|deaths|death toll)[^\d]*([\d,]+)', content, re.IGNORECASE)
                    if killed_match:
                        stats["killed"] = int(killed_match.group(1).replace(',', ''))
                    
                    # الگوی پیدا کردن مجروحان (مثلاً "injured 100,000")
                    injured_match = re.search(r'(?:injured|wounded)[^\d]*([\d,]+)', content, re.IGNORECASE)
                    if injured_match:
                        stats["injured"] = int(injured_match.group(1).replace(',', ''))
                    
                    # اگر عدد کشته شدگان پیدا شد، از حلقه خارج شو
                    if stats["killed"] > 0:
                        break
    except Exception as e:
        print(f"⚠️ خطا در شینهوا: {e}")
        
    return stats

def update_json():
    # ۱. گرفتن تاریخ از سازمان ملل
    ocha_date = get_ocha_date()
    
    # ۲. گرفتن اعداد از شینهوا
    news_stats = get_xinhua_stats()
    
    print(f"اعداد استخراج شده از اخبار: {news_stats}")

    try:
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
    except FileNotFoundError:
        print("❌ فایل gaza-stats.json پیدا نشد!")
        return

    # به‌روزرسانی تاریخ
    data['updated'] = ocha_date
    
    # اگر عدد جدید از شینهوا پیدا شد، جایگزین کن
    if news_stats["killed"] > 0 and news_stats["killed"] >= data['stats']['killed']:
        data['stats']['killed'] = news_stats["killed"]
        print(f"✅ آمار کشته‌شدگان به {news_stats['killed']} به‌روز شد.")
        
    if news_stats["injured"] > 0 and news_stats["injured"] >= data['stats']['injured']:
        data['stats']['injured'] = news_stats["injured"]
        print(f"✅ آمار مجروحان به {news_stats['injured']} به‌روز شد.")

    # به‌روزرسانی منبع در هر ۴ زبان
    data['i18n']['fa']['source'] = "منبع: شینهوا / OCHA"
    data['i18n']['en']['source'] = "Source: Xinhua / OCHA"
    data['i18n']['ar']['source'] = "المصدر: شينخوا / OCHA"
    data['i18n']['he']['source'] = "מקור: שינחואה / OCHA"

    # ذخیره فایل
    with open('gaza-stats.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("✅ عملیات پایان یافت.")

if __name__ == "__main__":
    update_json()
