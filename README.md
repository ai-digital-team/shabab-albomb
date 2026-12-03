# داشبورد شباب البومب

## تشغيل أرقام المشاهدات واللايكات
1. من Google Cloud اعمل مفتاح YouTube Data API v3 (اقفله على YouTube Data API v3 بس).
2. في الريبو: Settings ← Secrets and variables ← Actions ← New repository secret
   - الاسم: `YT_API_KEY`
   - القيمة: المفتاح
3. Settings ← Actions ← General ← Workflow permissions ← اختار **Read and write permissions** ← Save.
4. تبويب Actions ← "تحديث أرقام يوتيوب" ← Run workflow (أول مرة يدوي، وبعد كده بيشتغل لوحده كل يوم).

بعدها هيظهر ملف `stats.json` في الريبو والأرقام هتظهر في الصفحة.

## إضافة موسم
في `index.html` جوه `SEASONS` ضيف الموسم بكود البلاي ليست وحلقاته `["كود الفيديو", "اسم الحلقة"]`،
والبوستر في فولدر `posters`.
