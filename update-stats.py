import urllib.request
import json
import re
from datetime import datetime
import xml.etree.ElementTree as ET

RELIEFWEB_API = "https://api.reliefweb.int/v1/reports?appname=gaza-monitor&query[value]=Gaza&filter[field]=source.name&filter[value]=OCHA&limit=1&sort[]=date:desc"
XINHUA_RSS = "http://www.xinhuanet.com/english/rss/worldrss.xml"

def get_ocha_date():
    print("۱. دریافت تاریخ از ReliefWeb...")
    try:
        req = urllib.request.Request(RELIEFWEB_API, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as response:
            data = json.loads(response.read().decode())
            if data.get('data'):
                date_str = data['data'][0]['fields'].get('date', {}).get('created', '')
                if date_str:
                    return datetime.fromtimestamp(date_str).strftime('%Y-%m-%d')
    except Exception as e:
        print(f"خطا در ReliefWeb: {e}")
    return datetime.now().strftime('%Y-%m-%d')

def get_xinhua_stats():
    print("۲. دریافت اخبار از شینهوا...")
    stats = {"killed": 0, "injured": 0}
    
    try:
        req = urllib.request.Request(XINHUA_RSS, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as response:
            xml_data = response.read().decode('utf-8', errors='ignore')
            root = ET.fromstring(xml_data)
            
            news_found = 0
            for item in root.iter('item'):
                title = item.find('title').text if item.find('title') is not None else ""
                desc = item.find('description').text if item.find('description') is not None else ""
                content = title + " " + desc
                
                if "gaza" in content.lower() or "palestin" in content.lower():
                    news_found += 1
                    print(f"   - خبر مرتبط پیدا شد: {title[:60]}...")
                    
                    # چاپ خلاصه‌ای از متن برای دیباگ
                    print(f"     متن خلاصه: {desc[:100]}...")
                    
                    killed_match = re.search(r'(?:killed|deaths|death toll)[^\d]*([\d,]+)', content, re.IGNORECASE)
                    if killed_match:
                        stats["killed"] = int(killed_match.group(1).replace(',', ''))
                        print(f"     🔴 کشته‌شدگان در این خبر: {stats['killed']}")
                    
                    injured_match = re.search(r'(?:injured|wounded)[^\d]*([\d,]+)', content, re.IGNORECASE)
                    if injured_match:
                        stats["injured"] = int(injured_match.group(1).replace(',', ''))
                        print(f"     🔵 مجروحان در این خبر: {stats['injured']}")
                    
                    if stats["killed"] > 0:
                        break
            
            if news_found == 0:
                print("   ⚠️ هیچ خبری درباره غزه در فید فعلی شینهوا یافت نشد.")
                
    except Exception as e:
        print(f"خطا در شینهوا: {e}")
        
    return stats

def update_json():
    print("--- شروع عملیات ---")
    ocha_date = get_ocha_date()
    news_stats = get_xinhua_stats()
    
    print("\n--- نتیجه نهایی ---")
    print(f"تاریخ OCHA: {ocha_date}")
    print(f"آمار از شینهوا: {news_stats}")

    with open('gaza-stats.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    print(f"آمار فعلی در فایل JSON: کشته={data['stats']['killed']}, مجروح={data['stats']['injured']}")

    data['updated'] = ocha_date
    
    if news_stats["killed"] > 0 and news_stats["killed"] >= data['stats']['killed']:
        data['stats']['killed'] = news_stats["killed"]
        print("✅ کشته‌شدگان آپدیت شد.")
        
    if news_stats["injured"] > 0 and news_stats["injured"] >= data['stats']['injured']:
        data['stats']['injured'] = news_stats["injured"]
        print("✅ مجروحان آپدیت شد.")

    data['i18n']['fa']['source'] = "منبع: شینهوا / OCHA"
    data['i18n']['en']['source'] = "Source: Xinhua / OCHA"

    with open('gaza-stats.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("--- پایان ---")

if __name__ == "__main__":
    update_json()
