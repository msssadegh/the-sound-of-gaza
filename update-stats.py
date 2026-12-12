import urllib.request
import json
import re
from datetime import datetime

# آدرس API ویکی‌پدیا برای دریافت متن صفحه تلفات غزه
WIKI_URL = "https://en.wikipedia.org/w/api.php?action=parse&page=Casualties_of_the_Gaza_war&prop=wikitext&format=json"

def fetch_wiki_data():
    print("در حال دریافت داده از ویکی‌پدیا...")
    req = urllib.request.Request(WIKI_URL, headers={'User-Agent': 'GazaMonitorBot/1.0'})
    
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            wikitext = data['parse']['wikitext']['*']
            return wikitext
    except Exception as e:
        print(f"خطا در دریافت داده: {e}")
        return None

def extract_numbers(text):
    # این الگوها سعی می‌کنند اعداد را از اینفوباکس ویکی‌پدیا پیدا کنند
    # معمولاً اعداد در قالب | killed = 45,000 نوشته می‌شوند
    
    stats = {
        "killed": 0,
        "injured": 0,
        "children": 0,
        "women": 0
    }

    # پیدا کردن الگوی killed
    killed_match = re.search(r'\|\s*killed\s*=\s*([\d,]+)', text, re.IGNORECASE)
    if killed_match:
        stats["killed"] = int(killed_match.group(1).replace(',', ''))

    # پیدا کردن الگوی injured
    injured_match = re.search(r'\|\s*injured\s*=\s*([\d,]+)', text, re.IGNORECASE)
    if injured_match:
        stats["injured"] = int(injured_match.group(1).replace(',', ''))

    # پیدا کردن الگوی children (ممکن است در متن باشد)
    children_match = re.search(r'([\d,]+)\s*(?:children|minors)', text, re.IGNORECASE)
    if children_match:
        stats["children"] = int(children_match.group(1).replace(',', ''))

    # پیدا کردن الگوی women
    women_match = re.search(r'([\d,]+)\s*women', text, re.IGNORECASE)
    if women_match:
        stats["women"] = int(women_match.group(1).replace(',', ''))

    return stats

def update_json():
    wikitext = fetch_wiki_data()
    if not wikitext:
        return

    new_stats = extract_numbers(wikitext)
    
    # اگر هیچ داده‌ای پیدا نشد، متوقف شو تا داده‌های قبلی خراب نشوند
    if new_stats["killed"] == 0:
        print("داده معتبری در ویکی‌پدیا یافت نشد. عملیات لغو شد.")
        return

    print(f"داده‌های استخراج شده: {new_stats}")

    # خواندن فایل JSON فعلی
    try:
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
    except FileNotFoundError:
        print("فایل gaza-stats.json پیدا نشد!")
        return

    # به‌روزرسانی اعداد و تاریخ
    data['updated'] = datetime.now().strftime('%Y-%m-%d')
    
    # اگر اعداد جدید بزرگتر از قبلی بودند (یعنی آپدیت واقعی)، جایگزین کن
    # (اعداد تلفات معمولاً کاهش نمی‌یابند)
    if new_stats["killed"] >= data['stats']['killed']:
        data['stats']['killed'] = new_stats["killed"]
    if new_stats["injured"] >= data['stats']['injured']:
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
