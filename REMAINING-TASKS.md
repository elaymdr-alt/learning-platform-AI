# REMAINING-TASKS — کارهای باقی‌مانده (بر اساسbaseline `858e061`, Oct 13, 2026)

> **مخلص به فارسی:** این فایل «پیشخوان کنترل» است. Cline بعد از هر میکروتسک همین‌جا وضعیت را علامت می‌زند و commit می‌کند. متن پرامپت‌های اجرایی در `CLINE-TASKS.md`. هر commit با شناسه‌ی تسک شروع می‌شود، مثلاً `[E2.2]`, پس با `git log --oneline` پیشرفت را می‌بینید.
>
> **وضعیت تیک‌گذاری:** `[]` = انجام‌نشد، `[x]` = انجام‌شده، `[?]` = منتظر تصمیم مالک، `[~]` = در جریان.

---

## 🚦 فرمول اولویت‌بندی

هر ردیف: `[ID] ` + `اولویت` + `یک‌بار مورد بررسی حتمی` + `توضیح کوتاه` + `هزینه + نیاز به تصمیم مالک؟`

| نفر | اولویت | تکمیلش | توضیح کوتاه | هزینه | تصمیم مالک؟ |
|---|---|---|---|---|---|
| E2 | ابتکار | `[]` | فرانت‌اند Discover با DomainCard و i18n `explore.*` | کم | خیر |
| E3 | هاک | `[]` | لایه‌ی سشن آموزش (ExplanationView, WorkedExampleView) + i18n `learn.*` | کم | خیر |
| E4 | مشکل‌ساز | `[]` | نمونه‌های تکمیلی E3 مقبول و تکمیلی | کم | خیر |
| E5 | مورد‌نظر | `[]` | Practice / Teacher Session UI (hub + stream) | متوسط | بله (UI concept style) |
| E6 | مورد‌نظر | `[]` | MonitorService + Deterministic Fallback (E6.1/E6.2) | متوسط | بله (needs model decision) |
| E7 | اولویت‌یابی | `[]` | محتوا برای ۲۵ دامنه کاسته‌شده (۹ دست‌نویس 작업도) | کم-متوسط | خیر (اجرایی) |
| E8 | 운영비용 | `[]` | CI build + code-splitting + root cleanup + refresh phase-status | کم | خیر |
| E9 | حافظه | `[]` | Worker: `detect_missed_learning` + Notification delivery (مالک تصمیم) | کم/متوسط | بله (E9.2) |

---

## 🌐 E1 — بک‌اند API: لایه‌ی API برای لوب‌ی یادگیری

> **وضعیت فعلی:** تمام تسک‌های E1 به‌روزرسانی شده‌اند و تست دارند.
> (این کار را با `[]`-گذاری رد می‌کنیم؛ دوباره چک نخواهیم کرد.)

| ID | تسک | فایل‌ها | وضعیت فعلی | کامیت‌ها |
|---|---|---|---|---|
| E1.1 | `useDomainsQuery` — `DomainSummary` + hook | `apps/web/src/lib/queries.ts`, `queries.test.tsx` | `[x]` done | `[E1.1]` |
| E1.2 | `useEnrollMutation` + `DomainPlan` | `queries.ts`, `queries.test.tsx` | `[x]` done | `[E1.2]` |
| E1.3 | `usePlanQuery` (404 → null) | `queries.ts`, `queries.test.tsx` | `[x]` done | `[E1.3]` |
| E1.4 | `useNextStepMutation` + Activity model | `queries.ts`, `queries.test.tsx` | `[x]` done | `[E1.4]` |
| E1.5 | `useSubmitAnswerMutation` + URL encode | `queries.ts`, `queries.test.tsx` | `[x]` done | `[E1.5]` |

**یادداشت:** تمامی E1 اضافه شدن و تست‌های آن را پاس کرده‌اند. لیست این بخش را در این فایل نگه می‌داریم؛ نباید دوباره تکرار شود.

---

## 🔍 E2 — Explore / Discover Page


---

## 📖 E3 — Learning Session Views

| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|---|
| E3.1 | i18n `learn.*` (۲۹ کلید) به `en.ts` و `fa.ts` | `apps/web/src/lib/i18n/en.ts`, `fa.ts` | `[]` | `[]` | `[E3.1] i18n learn keys` |
| E3.2 | `ExplanationView` (text + bullets) + ۲ تست | `apps/web/src/components/ExplanationView.tsx` | `[]` | `[]` | `[E3.2] ExplanationView` |
| E3.3 | `WorkedExampleView` (example + explanation) + ۲ تست | `apps/web/src/components/WorkedExampleView.tsx` | `[]` | `[]` | `[E3.3] WorkedExampleView` |

---

## 🎯 E5 — Practice / Teacher Session UI

| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|---|
| E5.1 | ورودی (میکوه‌ب) رابط کاربری Practice/Teacher Session (hub، معماری استریمینگ پخش درحضان) | `apps/web/src/pages/PracticePage.tsx`, `PracticePage.test.tsx` | `[]` | `[]` | `[E5.1] Practice page` |
| E5.2 | استریمینگ پخش درحضان (SSE) برای سشن‌های تمرین | `apps/web/src/lib/queries.ts`, `api/src/app.ts` | `[]` | `[]` | `[E5.2] Practice streaming` |
| E5.3 | رابط کاربری جزئیات عملیات (activity details، feedback) | `apps/web/src/components/`, `api/src/routes/` | `[]` | `[]` | `[E5.3] Practice detail UI` |

**نکته:** این تسک‌ها نیازمند تصمیم مالک در مورد چیدار UI است (مثلاً حالت ویدیویی، فرم، یا همرفت با نمونه‌ی E3/E4).

---

## 📊 E6 — MonitorService & Deterministic Fallback

| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|---|
| E6.1 | `MonitorService` (ترgel، اقدام، روند، محدودیت‌ها) | `packages/agent-runtime/src/monitor.ts`, `monitor.test.ts` | `[]` | `[]` | `[E6.1] MonitorService` |
| E6.2 | Deterministic Fallback (هنگامی خطای مدل و بی‌پایه‌بودن مدل، تصمیم deterministic استفاده کن) | `packages/intelligence/src/engine.ts`, `inteligence.test.ts` | `[]` | `[]` | `[E6.2] Deterministic fallback` |

**نکته:** این تسک‌ها نیازمند درک اینکه چه زمانی مدل به‌دست می‌آید و چه زمانی fallback را بکار می‌گیریم. مدل/provider هنوز تایید نشده است.

---

## 📝 E7 — محتوا برای دامنه‌ها

| ID | تسک | توضیح | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|
| E7.1 | محتوا برای ۹ دامنه دست‌نویس (Python، Mathematics) | ۹ دامنه نوشته‌شده نصب‌شده است؛ این تسک تکمیلش را به‌روزرسانی می‌کند. | `[]` | `[E7.1] Complete 9 hand-written domains` |
| E7.2 | محتوا برای ۲۵ دامنه پیش‌نویس | این دوازده دامنه هنوز پر نیستند. | `[]` | `[E7.2] Draft 25 domains` |



---

## 🚀 E8 — بهبود وب‌اپ

| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|---|
| E8.1 | CI build برای `apps/web` (vite build در workflow اضافه کن) | `.github/workflows/ci.yml` | `[]` | `[]` | `[E8.1] Add web build to CI` |
| E8.2 | Code splitting — lazy-load pages با `React.lazy` + `<Suspense>` | `apps/web/src/App.tsx`, `api-client.ts` | `[]` | `[]` | `[E8.2] Route code-splitting` |
| E8.3 | Split routes + auth-store import (delete dynamic import) | `apps/web/src/App.tsx`, `api-client.ts` | `[]` | `[]` | `[E8.3] Split routes` |
| E8.4 | اصلاح import `auth-store` + کد‌اسپلیت | `apps/web/src/App.tsx`, `api-client.ts` | `[]` | `[]` | `[E8.4] Fix auth-store import` |
| E8.5 | Root cleanup — move specs + archive old reports | `docs/specs/`, `docs/archive/` | `[]` | `[]` | `[E8.5] Move specs & archive` |
| E8.6 | refresh `docs/phase-status.md` (row updates for E2-E5) | `docs/phase-status.md` | `[]` | `[]` | `[E8.6] Refresh phase-status` |

---

## 🛡️ E9 — Guardian Jobs

| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | کامیت پیشنهادی |
|---|---|---|---|---|---|
| E9.1 | Worker job: `detect_missed_learning` (idempotent per learner per day) | `apps/worker/src/jobs.ts`, `jobs.test.ts` | `[]` | `[]` | `[E9.1] detect_missed_learning` |
| E9.2 | Notification delivery (مالک تصمیم) | `apps/worker/src/jobs.ts` | `[]` | `[]` | `[E9.2] notification delivery` |

**نکته:** E9.2 نیازمند تصمیم مالک است (ایمیل/پیام‌رسان سیستم پولی است). تا آن زمان، فقط E9.1 را پیاده‌سازی می‌کنیم.

---

## ⚠️ بدهی‌های پذیرفته‌شده (nothing new)

این موارد ناتمونِ برنامه‌ریزی‌نشده‌اند، نه کارهای خراب:

| موضوع | وضعیت فعلی | اولویت |
|---|---|---|
| Deployment / staging / production | ⏳ only local | متوسط |
| Backup / restore rehearsal | ⏳ none | کمی‌ |
| Payment / subscription | ❌ نبوده | بالا (مالک) |
| Upstream `x-learner-id` bypass | ⚠️ default off (`LPA_ENV=local`) | پذیرفته‌شده |
| Email enumeration in signup (S-2) | 🟡 silently accepted | بسیار بالا (مالک) |
| Rate-limiting on `/v1/auth/*` | 🟡 none | متوسط |

---

## 📋 نکات اجرایی

1. **تمام تسک‌ها باید تست‌های خودشان را نصب کنند** (a test that fails without your change).  
2. **رفع کردن `npm run verify` سبز بودن** قبل از commit.  
3. **نوشتن `README.md`** یا به‌روزرسانیِ آن، اگر تسک‌ها سطح‌هایی از UI را تغییر می‌دهند.  
4. **سپس کاری کنیم** — هر کامیت مستقل، شناسه‌ی تسک را دارد.  
5. **پایان کار**: وقتی هیچ ردیفی با `[]` ماند و تمامی بدهی‌های موجود ثبت شوند، کار تمام می‌شود.


| ID | تسک | فایل‌ها | قبلا | وضعیت فعلی | لازم | کامیت پیشنهادی |
|---|---|---|---|---|---|---|
| E2.1 | i18n `explore.*` (۱۰ کلید) به `en.ts` و `fa.ts` | `apps/web/src/lib/i18n/en.ts`, `fa.ts` | `[]` | `[]` | `[]` | `[E2.1] i18n explore keys` |
| E2.2 | `DomainCard` (برترجم‌شده، badge «Enrolled», button/link) | `apps/web/src/components/DomainCard.tsx`, `DomainCard.test.tsx` | `[]` | `[]` | `[]` | `[E2.2] DomainCard component` |
| E2.3 | `ExplorePage` (search, filter, error/empty/loading states, link to Continue) | `apps/web/src/pages/ExplorePage.tsx`, `ExplorePage.test.tsx` | `[]` | `[]` | `[]` | `[E2.3] ExplorePage` |
| E2.4 | پوشش فارسی Explore در `persian.test.tsx` + route test | `persian.test.tsx`, `App.test.tsx` | `[]` | `[]` | `[]` | `[E2.4] Persian coverage` |

**قبلا کامیت شد:** E1.1, E1.2, E1.3, E1.4, E1.5
