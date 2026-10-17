import type { Exercise } from './types.js';

/**
 * Labs for web, frontend and mobile courses. TypeScript runs on Node 24 (types are stripped);
 * the learner `export`s what the tests read through `sol`. HTML labs are checked as text.
 */
export const WEB_LABS: readonly Exercise[] = [
  {
    id: 'lab-html-css', track: 'lab', course: 'html-css', level: 2, language: 'html',
    skill_id: 'skl_web-development-html', domain_slug: 'web-development',
    title: 'آزمایشگاه: صفحه‌ی معنایی و دسترس‌پذیر',
    description:
      'یک صفحه‌ی HTML کامل بنویسید: `<html lang="fa" dir="rtl">`، یک `<header>` با `<nav>` شامل حداقل ۲ لینک، یک `<main>` با دقیقاً یک `<h1>`، یک تصویر با alt غیرخالی، یک `<footer>`، و متا تگ viewport برای موبایل. از `<div>` برای ساختار اصلی استفاده نکنید.',
    concept: 'HTML معنایی به مرورگر، موتور جست‌وجو و صفحه‌خوان می‌گوید هر بخش چیست. یک h1 در هر صفحه، alt برای تصویر و viewport برای موبایل، حداقل‌های هر صفحه‌ی حرفه‌ای‌اند.',
    starter: '<!doctype html>\n<html>\n<head>\n  <title>صفحه‌ی من</title>\n</head>\n<body>\n</body>\n</html>\n',
    tests: [
      { name: 'زبان و جهت', code: "assert.match(sol.html, /<html[^>]*lang=\"fa\"[^>]*dir=\"rtl\"|<html[^>]*dir=\"rtl\"[^>]*lang=\"fa\"/);" },
      { name: 'ساختار معنایی', code: "for (const t of ['header', 'nav', 'main', 'footer']) assert.match(sol.html, new RegExp('<' + t + '[\\\\s>]'), t);\nassert.equal((sol.html.match(/<h1[\\s>]/g) || []).length, 1);" },
      { name: 'لینک‌ها، تصویر و viewport', code: "assert.ok((sol.html.match(/<a\\s[^>]*href=/g) || []).length >= 2);\nassert.match(sol.html, /<img[^>]*alt=\"[^\"]+\"/);\nassert.match(sol.html, /<meta[^>]*name=\"viewport\"/);" },
    ],
    hints: ['<meta name="viewport" content="width=device-width, initial-scale=1"> را در head بگذارید.', 'لینک‌ها را داخل nav و nav را داخل header قرار دهید.'],
    solution:
      '<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>صفحه‌ی من</title>\n</head>\n<body>\n  <header>\n    <nav>\n      <a href="/">خانه</a>\n      <a href="/about">درباره</a>\n    </nav>\n  </header>\n  <main>\n    <h1>خوش آمدید</h1>\n    <img src="hero.png" alt="تصویر معرفی سایت">\n  </main>\n  <footer>© ۱۴۰۵</footer>\n</body>\n</html>\n',
  },
  {
    id: 'lab-ui-ux', track: 'lab', course: 'ui-ux', level: 3, language: 'html',
    skill_id: 'skl_web-development-accessibility-performance', domain_slug: 'web-development',
    title: 'آزمایشگاه: فرم دسترس‌پذیر و کاربرپسند',
    description:
      'یک فرم ثبت‌نام بسازید که اصول UX و دسترس‌پذیری را رعایت کند: هر input یک `<label for>` متصل داشته باشد، ایمیل `type="email"` و `autocomplete="email"`، رمز `type="password"` و `autocomplete="new-password"`، فیلدهای اجباری `required`، یک متن راهنما برای رمز که با `aria-describedby` به input وصل شده، و دکمه‌ی `<button type="submit">` با متن واضح (نه فقط «ارسال»).',
    concept: 'فرم بد بزرگ‌ترین دلیل رها کردن ثبت‌نام است. برچسب متصل، نوع درست input (کیبورد مناسب در موبایل)، autocomplete (پر شدن خودکار) و راهنمای قبل از خطا، تجربه را چند برابر بهتر می‌کنند و برای صفحه‌خوان هم لازم‌اند.',
    starter: '<form>\n  <input name="email">\n  <input name="password">\n  <button>ارسال</button>\n</form>\n',
    tests: [
      { name: 'برچسب‌های متصل', code: "const ids = [...sol.html.matchAll(/<input[^>]*id=\"([^\"]+)\"/g)].map((m) => m[1]);\nassert.ok(ids.length >= 2);\nfor (const id of ids) assert.match(sol.html, new RegExp('<label[^>]*for=\"' + id + '\"'), id);" },
      { name: 'نوع و autocomplete', code: "assert.match(sol.html, /type=\"email\"/); assert.match(sol.html, /autocomplete=\"email\"/);\nassert.match(sol.html, /type=\"password\"/); assert.match(sol.html, /autocomplete=\"new-password\"/);\nassert.ok((sol.html.match(/\\brequired\\b/g) || []).length >= 2);" },
      { name: 'راهنما و دکمه', code: "const d = sol.html.match(/aria-describedby=\"([^\"]+)\"/);\nassert.ok(d, 'aria-describedby');\nassert.match(sol.html, new RegExp('id=\"' + d[1] + '\"'));\nconst b = sol.html.match(/<button[^>]*type=\"submit\"[^>]*>([^<]+)<\\/button>/);\nassert.ok(b && b[1].trim() !== 'ارسال' && b[1].trim().length > 3);" },
    ],
    hints: ['<label for="email">ایمیل</label><input id="email" ...>', 'یک <p id="pw-help">حداقل ۸ نویسه</p> و aria-describedby="pw-help" روی input رمز.'],
    solution:
      '<form>\n  <label for="email">ایمیل</label>\n  <input id="email" name="email" type="email" autocomplete="email" required>\n  <label for="password">رمز عبور</label>\n  <input id="password" name="password" type="password" autocomplete="new-password" required aria-describedby="pw-help">\n  <p id="pw-help">حداقل ۸ نویسه، شامل یک عدد.</p>\n  <button type="submit">ساختن حساب کاربری</button>\n</form>\n',
  },
  {
    id: 'lab-javascript', track: 'lab', course: 'javascript', level: 4, language: 'typescript',
    skill_id: 'skl_web-development-async-apis', domain_slug: 'web-development',
    title: 'آزمایشگاه: async، تلاش دوباره و debounce',
    description:
      'دو تابع export کنید: `retry(fn, attempts)` یک تابع async را تا attempts بار اجرا کند و اولین نتیجه‌ی موفق را برگرداند؛ اگر همه شکست خوردند آخرین خطا را پرتاب کند. `debounce(fn, ms)` تابعی برگرداند که فقط بعد از ms میلی‌ثانیه سکوت، آخرین فراخوانی را اجرا کند.',
    concept: 'شبکه شکست می‌خورد؛ کد حرفه‌ای با تلاش دوباره کنار می‌آید. debounce جلوی صدها درخواست هنگام تایپ در جعبه‌ی جست‌وجو را می‌گیرد. هر دو بر async/await، کلوژر و setTimeout بنا شده‌اند — قلب جاوااسکریپت.',
    starter: 'export async function retry(fn, attempts) {\n}\n\nexport function debounce(fn, ms) {\n}\n',
    tests: [
      { name: 'تلاش دوباره تا موفقیت', code: "let n = 0;\nconst v = await sol.retry(async () => { n++; if (n < 3) throw new Error('fail'); return 'ok'; }, 5);\nassert.equal(v, 'ok'); assert.equal(n, 3);" },
      { name: 'پرتاب آخرین خطا', code: "await assert.rejects(sol.retry(async () => { throw new Error('boom'); }, 2), /boom/);" },
      { name: 'debounce', code: "const calls = [];\nconst d = sol.debounce((x) => calls.push(x), 30);\nd(1); d(2); d(3);\nawait new Promise((r) => setTimeout(r, 60));\nassert.deepEqual(calls, [3]);" },
    ],
    hints: ['حلقه‌ی for با try { return await fn() } catch (e) { last = e }.', 'در debounce یک متغیر timer نگه دارید و در هر فراخوانی clearTimeout کنید.'],
    solution:
      'export async function retry(fn, attempts) {\n  let last;\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (e) {\n      last = e;\n    }\n  }\n  throw last;\n}\n\nexport function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}\n',
  },
  {
    id: 'lab-typescript', track: 'lab', course: 'typescript', level: 4, language: 'typescript',
    skill_id: 'skl_frontend-testing-quality', domain_slug: 'frontend',
    title: 'آزمایشگاه: نوع‌دهی امن با Result و union',
    description:
      'یک نوع `Result<T> = { ok: true; value: T } | { ok: false; error: string }` تعریف کنید و دو تابع export کنید: `parseAge(input: string): Result<number>` که عدد صحیح بین ۰ و ۱۵۰ را بپذیرد وگرنه خطای "invalid age"؛ و `parseUser(raw: unknown): Result<{ name: string; age: number }>` که بررسی کند raw یک شیء با name رشته‌ای غیرخالی و age معتبر (با parseAge روی String(age)) است، وگرنه خطای مناسب ("invalid user" یا خطای age).',
    concept: 'به‌جای پرتاب خطا و امید به گرفتنش، نوع Result خطا را بخشی از قرارداد تابع می‌کند و TypeScript مجبورتان می‌کند هر دو حالت را بررسی کنید. unknown (نه any) یعنی داده‌ی بیرونی را تا اعتبارسنجی نکرده‌اید، باور نکنید.',
    starter: 'export type Result<T> = { ok: true; value: T } | { ok: false; error: string };\n\nexport function parseAge(input: string): Result<number> {\n}\n\nexport function parseUser(raw: unknown): Result<{ name: string; age: number }> {\n}\n',
    tests: [
      { name: 'سن معتبر و نامعتبر', code: "assert.deepEqual(sol.parseAge('39'), { ok: true, value: 39 });\nfor (const bad of ['-1', '200', 'abc', '3.5', '']) assert.deepEqual(sol.parseAge(bad), { ok: false, error: 'invalid age' }, bad);" },
      { name: 'کاربر معتبر', code: "assert.deepEqual(sol.parseUser({ name: 'لنا', age: 4 }), { ok: true, value: { name: 'لنا', age: 4 } });" },
      { name: 'کاربر نامعتبر', code: "assert.equal(sol.parseUser(null).ok, false);\nassert.equal(sol.parseUser({ name: '', age: 3 }).ok, false);\nassert.deepEqual(sol.parseUser({ name: 'a', age: 999 }), { ok: false, error: 'invalid age' });" },
    ],
    hints: ['/^\\d+$/.test(input) برای عدد صحیح.', 'typeof raw === "object" && raw !== null و بعد (raw as Record<string, unknown>).name.'],
    solution:
      "export type Result<T> = { ok: true; value: T } | { ok: false; error: string };\n\nexport function parseAge(input: string): Result<number> {\n  if (!/^\\d+$/.test(input)) return { ok: false, error: 'invalid age' };\n  const n = Number(input);\n  return n >= 0 && n <= 150 ? { ok: true, value: n } : { ok: false, error: 'invalid age' };\n}\n\nexport function parseUser(raw: unknown): Result<{ name: string; age: number }> {\n  if (typeof raw !== 'object' || raw === null) return { ok: false, error: 'invalid user' };\n  const r = raw as Record<string, unknown>;\n  if (typeof r.name !== 'string' || r.name.trim() === '') return { ok: false, error: 'invalid user' };\n  const age = parseAge(String(r.age));\n  if (!age.ok) return age;\n  return { ok: true, value: { name: r.name, age: age.value } };\n}\n",
  },
];
