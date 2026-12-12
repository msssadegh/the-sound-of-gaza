import json
import urllib.request
import re
from datetime import datetime

# دریافت گزارش‌های اخیر غزه از ReliefWeb
url = "https://api.reliefweb.int/v1/reports?appname=gaza-monitor&filter[field]=source.name&filter[value]=OCHA&filter[field]=title&filter[value]=Gaza&limit=1&sort[]=date:desc"

try:
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode())
    
    if data.get('data'):
        report = data['data'][0]
        title = report['fields'].get('title', '')
        date = report['fields'].get('date', {}).get('created', '')
        
        # استخراج اعداد از متن گزارش (اگر در دسترس باشد)
        # این بخش نیاز به تنظیم دقیق‌تر دارد
        print(f"آخرین گزارش: {title}")
        print(f"تاریخ: {date}")
        
        # به‌روزرسانی فایل JSON
        with open('gaza-stats.json', 'r', encoding='utf-8') as f:
            stats = json.load(f)
        
        stats['updated'] = datetime.now().strftime('%Y-%m-%d')
        stats['source_note'] = f"آخرین گزارش OCHA: {title}"
        
        with open('gaza-stats.json', 'w', encoding='utf-8') as f:
            json.dump(stats, f, ensure_ascii=False, indent=2)
        
        print("✅ فایل gaza-stats.json به‌روز شد")
    else:
        print("❌ گزارشی یافت نشد")
        
except Exception as e:
    print(f"❌ خطا: {e}")
