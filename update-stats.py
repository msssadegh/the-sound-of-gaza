import urllib.request
import json
import re
from datetime import datetime

# آدرس API ویکی‌پدیا
WIKI_URL = "https://en.wikipedia.org/w/api.php?action=parse&page=Casualties_of_the_Gaza_war&prop=wikitext&format=json"

def fetch_wiki_data():
    print("در حال دریافت داده از ویکی‌پدیا...")
    req = urllib.request.Request(WIKI_URL, headers={'User-Agent': 'GazaMonitorBot/1.0 (test@example.com)'})
    
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            wikitext = data['parse']['wikitext']['*']
            return wikitext
    except Exception as e:
        print(f"خطا در دریافت داده: {e}")
        return None

def extract_numbers(text):
    stats = {
        "killed": 0,
        "injured": 0,
        "children": 0,
        "women": 0
    }

    # تابع کمکی برای تمیز کردن و تبدیل امن اعداد
    def safe_int(val):
        if not val: return 0
        val = val.strip().replace(',', '').replace('+', '')
        try:
            return int(val)
        except ValueError:
            return 0

    # پیدا کردن الگوی killed
    killed_match = re.search(r'\|\s*killed\s*=\s*([\d,]+)', text, re.IGNORECASE)
    if killed_match:
        stats["killed"] = safe_int(killed_match.group(1))

    # پیدا کردن الگوی injured
    injured_match = re.search(r'\|\s*injured\s*=\s*([\d,]+)', text, re.IGNORECASE)
    if injured_match:
        stats["injured"] = safe_int(injured_match.group(1))

    # پیدا کردن الگوی children (جستجوی هوشمندانه‌تر)
    children_match = re.search(r'([\d,]{3,})\s*(?:children|minors)', text, re.IGNORECASE)
    if children_match:
        stats["children"] = safe_int(children_match.group(1))

    # پیدا کردن الگوی women (جستجوی هوشمندانه‌تر)
    women_match = re.search(r'([\d,]{3,})\s*women', text, re.IGNORECASE)
    if women_match:
        stats["women"] = safe_int(women_match.group(1))

    return stats

def update_json():
    wikitext = fetch_wiki_data()
    if not wikitext:
        return

    new_stats = extract_numbers(wikitext)
    
    # اگر هیچ داده‌ای برای کشته‌ها پیدا نشد، متوقف شو
    if new_stats["killed"] == 0:
        print("داده معتبری برای آمار کشته‌ها در ویکی‌پدیا یافت نشد. عملیات لغو شد.")
        return

    print(f"داده‌های استخراج شده: {new_stats}")

    try:
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
    except FileNotFoundError:
        print("فایل gaza-stats.json پیدا نشد!")
        return

    # به‌روزرسانی اعداد و تاریخ
    data['updated'] = datetime.now().strftime('%Y-%m-%d')
    
    # جایگزینی امن: اگر عدد جدید بزرگتر یا مساوی بود یا حداقل معتبر بود
    if new_stats["killed"] > 0 and new_stats["killed"] >= data['stats']['killed']:
        data['stats']['killed'] = new_stats["killed"]
    if new_stats["injured"] > 0 and new_stats["injured"] >= data['stats']['injured']:
        data['stats']['injured'] = new_stats["injured"]
    if new_stats["children"] > 0:
        data['stats']['children'] = new_stats["children"]
    if new_stats["women"] > 0:
        data['stats']['women'] = new_stats["women"]

    # ذخیره فایل
    with open('gaza-stats.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("✅ فایل gaza-stats.json با موفقیت به‌روزرسانی شد.")

if __name__ == "__main__":
    update_json()
