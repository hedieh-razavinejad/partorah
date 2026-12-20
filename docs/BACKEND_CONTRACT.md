# مستند اتصال بک‌اند به فرانت‌اند پرتوراه

## ۱. معماری داده
```
View / Component
   ↓ خواندن: composables/useData.js → services/dataStore.js   | نوشتن: services/repositories/index.js
Repository (repositoryFor(table), sessionRepository, questionRepository, settingsRepository)
   ↓ انتخاب Adapter فقط در repositories/index.js
localAdapter (نمایشی، localStorage)   یا   apiAdapter (REST، services/api/)
```
- صفحه‌ها و کامپوننت‌ها هیچ‌جا `db.js`، `records.js` یا `localStorage` را import نمی‌کنند.
- حالت **local** (پیش‌فرض): `dataStore` همان دادهٔ محلی را می‌خواند.
- حالت **api**: `hydrate()` بعد از ورود (در گارد router) همهٔ جدول‌ها را با `getAll` می‌خواند و در حافظهٔ نهان می‌گذارد؛ بعد از هر نوشتن موفق، همان جدول دوباره خوانده می‌شود.

## ۲. تنظیم محیط (`.env`، نمونه: `.env.example`)
| متغیر | مقدار |
|---|---|
| `VITE_DATA_MODE` | `local` (پیش‌فرض) یا `api` |
| `VITE_API_BASE_URL` | مثل `https://api.example.com/v1` (بدون `/` آخر). در حالت api بدون آن، خطای `API_NOT_CONFIGURED` |
| `VITE_API_TIMEOUT_MS` | مهلت هر درخواست، پیش‌فرض ۱۵۰۰۰ |

نکتهٔ مهم: **احراز هویت هنوز نمایشی است** (`services/auth.js`). برای حالت api باید ورود واقعی جایگزین شود و
`setAuthTokenProvider(() => token)` از `services/api/client.js` صدا زده شود تا هدر `Authorization: Bearer …` ارسال شود.

## ۳. متدهای Repository (همه Promise)
| متد | ورودی | خروجی |
|---|---|---|
| `getAll(query?)` | – | آرایهٔ رکوردها |
| `getById(id)` | شناسه | رکورد یا `null` |
| `create(payload)` | رکورد بدون id | رکورد ساخته‌شده (با `id`) |
| `update(id, payload)` | جایگزینی/ادغام کامل فیلدها (با اعتبارسنجی) | رکورد |
| `patch(id, partial)` | فقط فیلدهای تغییرکرده (مثل `status`, `done`) بدون بررسی تداخل | رکورد |
| `remove(id)` | شناسه | `null` |
`sessionRepository` و `questionRepository`: `create(learningId,payload)`, `update(learningId,id,payload)`, `patch(...)`, `remove(learningId,id)`.
`settingsRepository`: `get()`, `update(patch)`, `getDayColors()`, `setDayColor(date, color|null)`.

## ۴. Endpointها
جدول‌ها: `courses classes exams assignments projects tasks events skills resources learning notes entries`
- `GET /{t}` → `[...]` | `GET /{t}/{id}` → رکورد (۴۰۴ اگر نبود) | `POST /{t}` → رکورد | `PUT /{t}/{id}` → رکورد | `PATCH /{t}/{id}` → رکورد | `DELETE /{t}/{id}` → ۲۰۴
- فرزندان `learning`: `POST /learning/{id}/{sessions|questions}`، `PUT|PATCH|DELETE /learning/{id}/{sessions|questions}/{childId}` (رکورد فرزند / ۲۰۴)
- `GET /settings` → آبجکت، `PATCH /settings` (ادغام سطح‌بالا) → آبجکت
- `GET /day-colors` → `{ "YYYY-MM-DD": "#hex" }`، `PUT /day-colors/{date}` با `{color}`، `DELETE /day-colors/{date}`
- احراز هویت (فعلاً استفاده نمی‌شود): `/auth/request-code`, `/auth/verify`, `/auth/logout`, `/me`

## ۵. قرارداد پاسخ
- موفقیت: JSON ساده بدون envelope. رکورد باید `id` داشته باشد؛ فهرست باید آرایه باشد؛ در غیر این صورت فرانت `INVALID_RESPONSE` می‌دهد.
- `204` برای حذف؛ بدنهٔ خالی مجاز است.
- شناسه‌ها در این نسخه **عدد صحیح** فرض می‌شوند (مسیرها `Number(route.params.id)` می‌کنند).
- فیلدهای سمت کلاینت `createdAt/updatedAt/archivedAt` را سرور مدیریت کند (فرانت می‌فرستد ولی نباید معتبر دانسته شود).

## ۶. قالب خطا
وضعیت HTTP مناسب + بدنه `{ "code": "VAL-03", "message": "متن فارسی قابل نمایش", "field": "end" }` (`field` اختیاری؛ فرم‌ها خطا را کنار همان فیلد نشان می‌دهند).
کلاینت همیشه `ApiError{status, code, message, field}` می‌سازد؛ Adapter محلی هم همین شکل را می‌دهد.
| وضعیت | رفتار فرانت |
|---|---|
| ۴۰۱ | `code=UNAUTHORIZED`؛ نشست پاک و کاربر به صفحهٔ ورود (با بازگشت به صفحهٔ فعلی) برده می‌شود |
| ۴۰۹ | تداخل زمانی/تکراری؛ `message` نمایش داده می‌شود |
| ۴۲۲ | خطای اعتبارسنجی؛ `message` و `field` |
| ۴۰۴ | `getById` → `null`؛ بقیه خطا |
| شبکه/Timeout/پاسخ نامعتبر | کدهای `NETWORK`, `TIMEOUT`, `INVALID_RESPONSE` با پیام فارسی |
کدهای اعتبارسنجی فعلی (برای هم‌خوانی): `VAL, VAL-01` الزامی، `VAL-02` بازهٔ عددی، `VAL-03` بازهٔ زمانی/نیمه‌شب، `VAL-04` تاریخ نامعتبر، `VAL-05` ساعت نامعتبر، `CNF-01..03` تداخل، `DATA` ناموجود/ناشناخته، `STORAGE_*` فقط محلی.

## ۷. قواعد داده‌ای که سرور هم باید اعمال کند
- تاریخ `YYYY-MM-DD` میلادی (نمایش شمسی فقط در UI)، ساعت `HH:MM` ۲۴ساعته.
- **سیاست نیمه‌شب (MVP):** فعالیتی که از ۲۴:۰۰ عبور کند رد می‌شود (ساعت پایان > شروع، شروع+مدت ≤ ۱۴۴۰ دقیقه).
- روز هفته کلاس: `0=شنبه … 6=جمعه`. کلاس هفتگی با `from`/`until` (اختیاری، هر دو سر شامل)؛ رویداد سالانه `yearly:'1'` بر اساس روز و ماه شمسی (۳۰ اسفند در سال غیرکبیسه رخداد ندارد).
- تداخل: کلاس هفتگی، امتحان، رویداد (تک‌بار/سالانه)، جلسهٔ یادگیری؛ رویداد `cancelled` مستثناست؛ مقایسه با رخدادهای تکراری فقط برای تاریخ‌های امروز به بعد.
- حذف درس/پروژه/مهارت: وابسته‌ها (کلاس، امتحان، تکلیف) حذف و ارجاع‌های اختیاری خالی می‌شود (`entries` مالک‌دار هم همراه مالک).
- فرمول پیشرفت داشبورد: `docs` در `src/services/progress.js` (انجام‌شده ÷ کل؛ تکلیف/امتحان/پروژه/مطالعه برای تحصیلی؛ وظیفه/پروژه/یادگیری برای کاری؛ کار شخصی).
- «برنامه من» از روی همین جدول‌ها در فرانت ساخته می‌شود؛ پیشنهاد: `GET /plan?from=&to=` در آینده.
- آپلود فایل: فعلاً فقط نام و حجم ذخیره می‌شود؛ آپلود واقعی لازم است.
- اعتبارسنجی و امنیت سمت سرور بر عهدهٔ بک‌اند است؛ فرانت فقط تجربهٔ کاربر را بهتر می‌کند.

## ۸. ورود، حالت آزمایشی و دسترسی داخلی (مرحلهٔ تجربهٔ عمومی)
- مسیرهای عمومی: `/` فرود، `/welcome` خوش‌آمد، `/login`، `/register`، `/about`، `/guide`، `/contact`. فقط `/`، `/welcome`، `/login`، `/register` کاربر واردشده را به `/dashboard` می‌برند.
- **ورود/ثبت‌نام هنوز نمایشی است** (`services/auth.js`: کد روی صفحه). بک‌اند باید `POST /auth/request-code`, `POST /auth/verify` (خروجی: توکن و کاربر)، `POST /auth/logout` و `GET /me` را بدهد و `setAuthTokenProvider` وصل شود.
- **حالت آزمایشی:** `auth.startDemo()` فقط حساب نمایشی را بدون OTP باز می‌کند و داده‌اش جدا (کلید ذخیرهٔ خودش) است. در نسخهٔ واقعی باید سرور یک حساب/نشست demo محدود بدهد (مثلاً `POST /auth/demo`) که نوشتن‌هایش در فضای جدا و قابل بازنشانی باشد و به داده واقعی دسترسی نداشته باشد.
- **مدیریت محصول:** مسیر `/internal/product` (قدیمی: `/admin/users` → redirect). گارد فرانت فقط `role==='admin'` را بررسی می‌کند؛ این **امنیت نیست**. سرور باید برای همهٔ APIهای مدیریتی مجوز نقش را بررسی کند. شمارهٔ مدیر ثابت در `constants/app.js` فقط برای دمو است و باید حذف شود. هیچ دکمه یا گزینه‌ای برای مدیر در صفحه‌های عمومی نیست.
