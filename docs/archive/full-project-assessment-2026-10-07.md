> **⚠️ ARCHIVED — historical snapshot, not a live document.**
> Taken 2026-10-07 at commit `8476014`. Several statements below were true only for
> that moment and are known to be wrong now. In particular it reports `apps/web` as
> built with **Next.js 16.4**; the very next commit (`c3a8ac5`, "remove Next.js
> leftovers") removed Next.js and returned the app to Vite, and the frontend has since
> grown into a tested Vite + React 19 SPA. Its counts (301 tests, "frontend ~5%") and
> its phase table are also superseded.
> For the current state read [`../phase-status.md`](../phase-status.md) and the root
> `README.md`.

# گزارش ارزیابی جامع پروژه — learning-platform-AI
**تاریخ گزارش:** ۲۰۲۶-۱۰-۰۷ (امروز) — ساعت ۱۱:۴۰ UTC
**شاخه:** `main` — آخرین کامیت `8476014 ui` — `npm run verify: ✅ 301/301`
**ارزیاب:** بررسی میدانی کد، مستندات، تست‌ها و وضعیت git
**مرجع:** `docs/phase-status.md` | `plans/2026-09-20-web-app-foundation.md` | `ADR-0006`

---

## ۱. خلاصه اجرایی
پروژه از نظر **Backend و هسته Deterministic یک نمونه حرفه‌ای و کامل است.** فازهای 01 تا 13 اسکافولد شده و هسته‌ی قطعی (decision, learner-state, curriculum, teaching-loop, orchestration, governance, evaluation) با 301 تست پوشش داده شده.

**اما برای محصول قابل عرضه:**
- **فرانت‌اند:** ~5% — `apps/web` با Next.js 16.4 ساخته شده ولی هنوز صفحه پیش‌فرض Vercel است، هیچ اتصالی به `NovaLearn` ندارد.
- **زیرساخت تولید:** ~40% — PostgreSQL فقط روی Docker لوکال فعال است، staging/prod DB ندارند، بکاپ تمرین نشده.
- **هوش مصنوعی:** 0% واقعی — همه مسیرهای AI روی `stub` هستند (عمدی، مسدود به ADR-0006).

> **یک جمله:** بک‌اند آماده‌ی اتصال به UI است، اما بدون P0 امنیتی و P1 فرانت‌اند محصول قابل تحویل نیست.

## ۲. وضعیت فازها (میدانی 2026-10-07)

| فاز | موضوع | وضعیت | نکته |
|---|---|---|---|
| 01 | تصمیم تطبیقی | Implemented | `priority.ts`+`engine.ts` کامل؛ ایونت `ReplanningTriggered` فقط contract |
| 02 | Curriculum & Path | Implemented | `review.ts`/`pacing` با 8 تست retention |
| 03 | Teaching Flow | Implemented بدون UI | `enroll→answer` روی HTTP کار می‌کند، UX بصری Deferred |
| 04 | Learner State | Implemented | snapshot append-only + retention/decay |
| 05 | Decision Engine | Implemented | پوشش کامل |
| 06 | Orchestration | Implemented (4/11) | سویپر `workflow_recovery` فعال؛ 7 workflow wire نشده |
| 07 | Data / Persistence | Implemented (Memory+Postgres لوکال) | مایگریشن 0001-0005؛ **شکاف: `purgeLearner` جداول هویتی را پاک نمی‌کند** |
| 08 | Agent Runtime | Implemented (Deterministic) | 34 Agent + گیت‌وی least-privilege؛ تولید واقعی مسدود |
| 09 | Tech Stack | Implemented | Node 22 + TS 7 + pnpm monorepo |
| 10 | Implementation Arch | Implemented | CI شامل `financial gate` (3 approved) |
| 11 | Evaluation & Safety | Implemented | `ShadowEvaluator`+`release gate`؛ دیتاست فقط `recommendation.json` |
| 12 | Deployment & SRE | Implemented (local only) | concurrency تست شده، SLO روی کاغذ |
| 13 | MLOps / Governance | Implemented | `ExperimentationService` کامل ولی بدون experiment زنده |

## ۳. کارهای باقی‌مانده — سورت‌شده بر اولویت

### 🔴 P0 — بحرانی / امنیتی (قبل از هر دیتای واقعی)

| # | کار | فایل/فاز | تلاش |
|---|---|---|---|
| P0-1 | بستن بای‌پس `x-learner-id` — افزودن `LPA_ALLOW_LEGACY_HEADER=false` برای prod | `apps/api/src/app.ts:572` | 1 روز |
| P0-2 | تکمیل `purgeLearner` برای `app_user/learner_profile/user_credential/auth_session` | `packages/persistence` | 1.5 روز |
| P0-3 | کامیت تغییرات نیمه‌کاره `apps/web` | git status | 10 دقیقه |

### 🟠 P1 — مسدودکننده محصول (بدون این محصولی برای نمایش ندارید) — `MT-E5`

| # | کار | وابستگی | تلاش |
|---|---|---|---|
| P1-1 | اعمال Design Tokens `NovaLearn` — `globals.css` الان `#ffffff/#171717 + Geist` است، باید `#0A0908 / #F5F1E8 / accent #C9A227 + Playfair/Inter + glass blur:12px` شود | P0 | 0.5 روز |
| P1-2 | رفع واگرایی Vite vs Next.js — پلن `Vite 8.3 + React 19 SPA + TanStack Query + Zustand` می‌خواهد ولی `apps/web` با `Next.js 16.4` ساخته شده؛ تصمیم معماری لازم است | — | 2 ساعت |
| P1-3 | اجرای Task 1 تا 9 پلن وب: `api-client` → `auth-store` (Zustand) → `Button/TextField/Card/Spinner` → `Signup/Login + Zod` → `App Shell` → `Dashboard (mastery/next-action/evidence)` → `ProtectedRoute + ErrorBoundary` | P1-1, P1-2 | 6–8 روز |
| P1-4 | اتصال احراز هویت واقعی — فقط `Authorization: Bearer <token>` (حذف `x-learner-id` از فرانت) — E2E: `signup → login → /v1/auth/me → dashboard` | P1-3 | 1 روز |

### 🟡 P2 — آمادگی تولید — `MT-E6`

| # | کار | تلاش |
|---|---|---|
| P2-1 | Provision پایگاه داده staging/production + فعال‌سازی `LPA_PERSISTENCE_ADAPTER=postgres` | 2 روز + هزینه هاست |
| P2-2 | تمرین Backup/Restore (MT-E6-06/07) — الان فقط روی Docker لوکال تست شده | 1 روز |
| P2-3 | فعال‌سازی درست `ops/docker-compose.yml` — سرویس `postgres` الان کامنت است | 0.5 روز |
| P2-4 | مانیتورینگ و SLO (MT-E6-04/05) — داشبورد + هشدار `dead_letter_rate <0.5%`, `p95 <400ms` | 3 روز |
| P2-5 | Soak/Load تست روی محیط دیپلوی‌شده (MT-E7-01) — الان فقط `load.test.ts` درون-پردازه‌ای | 2 روز |

### 🔵 P3 — هوش مصنوعی (مسدود به تایید مالی ADR-0006)

| تصمیم | چه چیزی را باز می‌کند | هزینه |
|---|---|---|
| `prv_model-provider` | تولید محتوای Teacher Agent، تولید سوال ارزیابی (E3, E4-01/02) | توکن / ماه |
| `prv_vector-store` (pgvector HNSW) | Retrieval معنایی فراتر از keyword | Embed + Storage |
| `prv_observability-otlp` | Export تریس به OTLP collector | هاست |
| `prv_workflow-runtime` | ارکستریتور منیج‌شده (فعلاً In-Process کافی است) | — |

> بدون تایید `prv_model-provider` هیچکدام از E3/E4 قابل شروع صادقانه نیست — Stub باقی می‌ماند.

### ⚪ P4 — بهبود و بدهی فنی (بعد از عرضه اولیه)

| # | کار | توضیح |
|---|---|---|
| P4-1 | انتشار 18 Domain Event ساخته‌نشده | از 25 ایونت `contracts/src/events.ts` فقط 7 تا در runtime ساخته می‌شود؛ بقیه مثل `LearningDecisionCreated` فقط schema |
| P4-2 | Wire کردن 7 workflow باقی‌مانده | فاز 06: 4/11 wire شده |
| P4-3 | ثبت اولین Experiment روی ترافیک زنده | `ExperimentationService` تست‌شده ولی `no experiment registered at boot` |
| P4-4 | تکمیل دیتاست‌های ارزیابی | الان فقط `recommendation.json` |

---

## ۴. نقشه راه پیشنهادی (2 هفته آینده)

**هفته 1: ببند و بساز**
- روز 1: P0-1, P0-2, P0-3 + P1-1, P1-2 (تصمیم Vite/Next)
- روز 2–5: P1-3 (Task 1–6 پلن وب — تا Auth Pages)

**هفته 2: محصول قابل دمو**
- روز 6–8: P1-3 ادامه (App Shell + Dashboard با داده واقعی)
- روز 9: P1-4 + دمو `signup → dashboard → next-action`
- روز 10: P2-1 تا P2-3 (DB staging + backup rehearsal)

بعد از آن: تصمیم مالی P3، سپس P2-4/P2-5 و P4.

**معیار سلامت در هر قدم:** `npm run verify` باید سبز بماند (الان 301 تست).

---

## ۵. پیوست — شواهد میدانی 2026-10-07

- `npm run typecheck` → clean
- `npm run test` → 29 فایل، 301 تست، 4.06s
- `git status` → modified: `apps/web/package.json`, `apps/web/src/app/layout.tsx` (کامیت نشده)
- `ops/docker-compose.yml` → سرویس postgres کامنت
- `design-system/novalearn/MASTER.md` → پالت `#0A0908 / #F5F1E8 / #C9A227` اعمال نشده
- `packages/platform/src/technology-decisions.ts` → فقط 3 تصمیم `approved`

---
*این گزارش به عنوان سند مرجع سورت‌شده در ریشه پروژه ذخیره شد — تاریخ فایل 2026-10-07*
