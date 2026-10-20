import type { Exercise } from './types.js';

/**
 * Academy labs, group 3 — the web track: html-css, javascript, typescript, react,
 * ui-ux (20 labs, four per course, levels 2–5).
 *
 * The HTML labs are checked by tests against the markup the learner writes, so
 * every assertion is about structure a browser or a screen reader would actually
 * see: landmarks, labels, heading order, ARIA state. The TypeScript labs are pure
 * logic — no DOM, no timers, no network — so they run in milliseconds and cannot
 * flake.
 */
export const WEB_LABS_3: readonly Exercise[] = [
  // -------------------------------------------------------------- html-css ---
  {
    id: 'lab-html-css-2',
    track: 'lab',
    course: 'html-css',
    level: 2,
    language: 'html',
    skill_id: 'skl_web-development-html',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: اسکلت معنایی یک صفحه',
    description:
      'یک صفحه‌ی کامل HTML بنویسید که ساختار سند را رعایت کند: `<!DOCTYPE html>`، `lang="fa"`، `dir="rtl"`، `charset`، یک `title`، و بدنه‌ای که از `header`، `nav`، `main` و `footer` تشکیل شده باشد. داخل `main` باید یک `h1` باشد و پیوند «رفتن به محتوا» (`href="#main"`) به‌عنوان اولین عنصر بدنه، و `main` باید `id="main"` داشته باشد.',
    concept:
      'HTML معنایی یعنی هر ناحیه از صفحه با عنصری نام‌گذاری شود که نقشش را می‌گوید، نه با `div`. همین نام‌گذاری است که صفحه‌خوان را قادر می‌کند فهرست ناحیه‌ها را بخواند و کاربر با یک کلید بین آن‌ها بپرد. پیوند پرش به محتوا هم برای کاربر صفحه‌خوان و هم برای کاربر کیبورد تفاوت واقعی می‌سازد: بدون آن، هر بار باید از کل منو عبور کند.',
    starter: '<!DOCTYPE html>\n<html>\n  <body>\n    <div id="app"></div>\n  </body>\n</html>\n',
    tests: [
      { name: 'اعلام نوع سند و زبان', code: "assert.match(sol.html, /<!doctype html>/i);\nassert.match(sol.html, /lang=\"fa\"/);" },
      { name: 'جهت راست‌به‌چپ و کدگذاری', code: "assert.match(sol.html, /dir=\"rtl\"/);\nassert.match(sol.html, /charset=\"utf-8\"/i);" },
      { name: 'عنوان صفحه', code: "assert.match(sol.html, /<title>[^<]+<\\/title>/i);" },
      {
        name: 'ناحیه‌های اصلی صفحه',
        code: "for (const tag of ['header', 'nav', 'main', 'footer']) {\n  assert.match(sol.html, new RegExp('<' + tag + '[\\\\s>]', 'i'), tag);\n}",
      },
      { name: 'یک h1 داخل main', code: "assert.match(sol.html, /<main[^>]*>[\\s\\S]*<h1[\\s>]/i);" },
      {
        name: 'پیوند پرش به محتوا',
        code: "assert.match(sol.html, /href=\"#main\"/i);\nassert.match(sol.html, /<main[^>]*id=\"main\"/i);",
      },
    ],
    hints: [
      'ترتیب طبیعی سند: `header` (شامل `nav`)، بعد `main`، بعد `footer`.',
      'پیوند پرش را قبل از `header` بگذارید تا اولین چیزی باشد که با Tab گرفته می‌شود.',
      '`<main id="main">` هم مقصد پیوند است و هم ناحیه‌ی محتوای اصلی را اعلام می‌کند.',
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <title>درس امروز</title>\n  </head>\n  <body>\n    <a href="#main">رفتن به محتوا</a>\n    <header>\n      <p>نوآلرن</p>\n      <nav aria-label="منوی اصلی">\n        <ul>\n          <li><a href="/app/today">امروز</a></li>\n          <li><a href="/app/courses">دوره‌ها</a></li>\n        </ul>\n      </nav>\n    </header>\n    <main id="main">\n      <h1>امروز چه یاد می‌گیریم؟</h1>\n      <p>یک درس کوتاه، یک تمرین، یک مرور.</p>\n    </main>\n    <footer>\n      <p>ساخته‌شده برای یادگیری شخصی</p>\n    </footer>\n  </body>\n</html>\n',
  },
  {
    id: 'lab-html-css-3',
    track: 'lab',
    course: 'html-css',
    level: 3,
    language: 'html',
    skill_id: 'skl_web-development-accessibility-performance',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: فرم قابل استفاده برای همه',
    description:
      'یک فرم ثبت‌نام بنویسید که هر ورودی‌اش `label` متصل با `for`/`id` داشته باشد، فیلدهای هم‌خانواده در `fieldset` با `legend` گروه شوند، فیلدهای اجباری `required` باشند، نوع ورودی‌ها درست باشد (`email`، `tel`)، و دکمه‌ی ارسال `type="submit"` باشد. هر فیلد باید `name` داشته باشد.',
    concept:
      'برچسب فقط متن تزئینی نیست: با `for`/`id` پیوند می‌خورد و کلیک روی متن، فوکوس را به ورودی می‌برد؛ صفحه‌خوان هم نام فیلد را از همان می‌خواند. `placeholder` جای برچسب را نمی‌گیرد چون با تایپ کردن محو می‌شود. `fieldset`/`legend` هم گروه را معنا می‌دهد — «اطلاعات تماس» — که بدون آن، کاربر صفحه‌خوان فقط سه ورودی بی‌ربط می‌شنود.',
    starter: '<form>\n  <input placeholder="نام" />\n  <input placeholder="ایمیل" />\n  <button>ارسال</button>\n</form>\n',
    tests: [
      {
        name: 'هر ورودی برچسب متصل دارد',
        code: "const ids = [...sol.html.matchAll(/<input[^>]*id=\"([^\"]+)\"/gi)].map((m) => m[1]);\nassert.ok(ids.length >= 3, 'سه ورودی لازم است');\nfor (const id of ids) {\n  assert.match(sol.html, new RegExp('for=\"' + id + '\"'), 'برچسب برای ' + id);\n}",
      },
      { name: 'نوع ورودی درست است', code: "assert.match(sol.html, /type=\"email\"/i);\nassert.match(sol.html, /type=\"tel\"/i);" },
      { name: 'گروه‌بندی با fieldset و legend', code: "assert.match(sol.html, /<fieldset[\\s>]/i);\nassert.match(sol.html, /<legend[\\s>]/i);" },
      { name: 'فیلد اجباری', code: "assert.match(sol.html, /<input[^>]*required/i);" },
      { name: 'دکمه‌ی ارسال و نام فیلدها', code: "assert.match(sol.html, /<button[^>]*type=\"submit\"/i);\nconst names = [...sol.html.matchAll(/<input[^>]*name=\"([^\"]+)\"/gi)];\nassert.equal(names.length, [...sol.html.matchAll(/<input/gi)].length);" },
    ],
    hints: [
      'برای هر ورودی یک `id` یکتا بگذارید و همان را در `for` برچسب تکرار کنید.',
      'فیلدهای تماس را در `<fieldset><legend>اطلاعات تماس</legend>…</fieldset>` بگذارید.',
      '`<button type="submit">` را صریح بنویسید؛ دکمه‌ی بدون `type` داخل فرم هم submit است اما نیت را نشان نمی‌دهد.',
    ],
    solution:
      '<form action="/signup" method="post">\n  <fieldset>\n    <legend>اطلاعات حساب</legend>\n    <p>\n      <label for="name">نام</label>\n      <input id="name" name="name" type="text" required />\n    </p>\n    <p>\n      <label for="email">ایمیل</label>\n      <input id="email" name="email" type="email" required />\n    </p>\n  </fieldset>\n  <fieldset>\n    <legend>اطلاعات تماس</legend>\n    <p>\n      <label for="phone">تلفن</label>\n      <input id="phone" name="phone" type="tel" />\n    </p>\n  </fieldset>\n  <button type="submit">ثبت‌نام</button>\n</form>\n',
  },
  {
    id: 'lab-html-css-4',
    track: 'lab',
    course: 'html-css',
    level: 4,
    language: 'html',
    skill_id: 'skl_web-development-css',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: شبکه‌ی واکنش‌گرا با Grid',
    description:
      'یک بخش کارت‌ها بسازید که با CSS Grid چیده شود: ظرفی با `display: grid`، `grid-template-columns: repeat(auto-fit, minmax(...))` و `gap`، و یک `@media` که در عرض کم تعداد ستون‌ها را تغییر دهد. کارت‌ها باید `figure`/`figcaption` یا `article` با سرتیتر باشند و CSS در همان فایل با `<style>` باشد.',
    concept:
      '`auto-fit` + `minmax` یعنی مرورگر خودش تعداد ستون‌ها را از عرض موجود حساب می‌کند، پس یک قاعده به‌جای پنج نقطه‌ی شکست کار می‌کند. `@media` هم برای تغییراتی است که Grid نمی‌تواند استنتاج کند، مثل تغییر اندازه‌ی فونت یا فاصله. تفاوت `auto-fit` و `auto-fill` دقیقاً در همین است: `auto-fit` ستون‌های خالی را جمع می‌کند تا کارت‌ها کشیده شوند، `auto-fill` آن‌ها را نگه می‌دارد.',
    starter: '<div class="cards">\n  <div>کارت</div>\n</div>\n',
    tests: [
      { name: 'ظرف شبکه', code: "assert.match(sol.html, /display:\\s*grid/i);" },
      { name: 'ستون‌های خودتنظیم', code: "assert.match(sol.html, /grid-template-columns:\\s*repeat\\(\\s*auto-fit/i);\nassert.match(sol.html, /minmax\\(/i);" },
      { name: 'فاصله بین کارت‌ها', code: "assert.match(sol.html, /gap:/i);" },
      { name: 'نقطه‌ی شکست', code: "assert.match(sol.html, /@media[^{]*max-width/i);" },
      {
        name: 'کارت‌ها معنایی‌اند',
        code: "assert.ok(/<article[\\s>]/i.test(sol.html) || /<figure[\\s>]/i.test(sol.html), 'article یا figure لازم است');\nassert.ok(/<h2[\\s>]/i.test(sol.html) || /<figcaption[\\s>]/i.test(sol.html), 'سرتیتر یا figcaption لازم است');",
      },
      { name: 'استایل در همان فایل', code: "assert.match(sol.html, /<style[\\s>]/i);" },
    ],
    hints: [
      'الگوی پایه: `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));`.',
      '`gap` را روی ظرف بگذارید، نه روی هر کارت؛ margin تکراری راه دیرتر فهمیدن باگ است.',
      'در `@media (max-width: 40rem)` می‌توانید `grid-template-columns: 1fr` بگذارید تا تک‌ستونی شود.',
    ],
    solution:
      '<style>\n  .cards {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));\n    gap: 1.5rem;\n  }\n  article {\n    border: 1px solid #c9a227;\n    border-radius: 1rem;\n    padding: 1.5rem;\n  }\n  @media (max-width: 40rem) {\n    .cards {\n      grid-template-columns: 1fr;\n      gap: 1rem;\n    }\n  }\n</style>\n<section aria-labelledby="cards-title">\n  <h2 id="cards-title">دوره‌های پیشنهادی</h2>\n  <div class="cards">\n    <article>\n      <h3>پایتون</h3>\n      <p>از صفر تا کلاس و ژنراتور.</p>\n    </article>\n    <article>\n      <h3>SQL</h3>\n      <p>پرس‌وجو، پیوند و تراکنش.</p>\n    </article>\n    <article>\n      <h3>React</h3>\n      <p>حالت، افکت و کاهش‌دهنده.</p>\n    </article>\n  </div>\n</section>\n',
  },
  {
    id: 'lab-html-css-5',
    track: 'lab',
    course: 'html-css',
    level: 5,
    language: 'html',
    skill_id: 'skl_web-development-html',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: جدول داده و تصویر توضیح‌دار',
    description:
      'یک جدول داده بسازید که `caption` داشته باشد، سرستون‌ها `th scope="col"` و سرسطرها `th scope="row"` باشند، و یک تصویر با `figure`/`figcaption` و `alt` معنادار (نه خالی، نه نام فایل) اضافه کنید. ترتیب سرتیترها نباید از h1 به h3 بپرد.',
    concept:
      'جدول بدون `scope` برای صفحه‌خوان فقط مجموعه‌ای از عدد است؛ با `scope` هر خانه می‌تواند بگوید «ستون: نرخ، سطر: فروردین». `caption` هم عنوان جدول است و باید بخشی از خود جدول باشد، نه یک پاراگراف بالای آن. `alt` هم جایگزین تصویر است برای کسی که آن را نمی‌بیند: «نمودار رشد» چیزی نمی‌گوید، «نمودار رشد درآمد سه ماه، صعودی» می‌گوید.',
    starter: '<table>\n  <tr><td>ماه</td><td>درآمد</td></tr>\n  <tr><td>فروردین</td><td>120</td></tr>\n</table>\n<img src="chart.png" alt="chart.png" />\n',
    tests: [
      { name: 'عنوان جدول', code: "assert.match(sol.html, /<caption[\\s>]/i);" },
      { name: 'سرستون با scope', code: "assert.match(sol.html, /<th[^>]*scope=\"col\"/i);" },
      { name: 'سرسطر با scope', code: "assert.match(sol.html, /<th[^>]*scope=\"row\"/i);" },
      {
        name: 'تصویر با متن جانشین معنادار',
        code: "const alt = /<img[^>]*alt=\"([^\"]*)\"/i.exec(sol.html);\nassert.ok(alt, 'alt لازم است');\nassert.ok(alt[1].length >= 10, 'alt باید توضیح بدهد، نه نام فایل');\nassert.ok(!/\\.(png|jpg|jpeg|svg)/i.test(alt[1]), 'نام فایل مجاز نیست');",
      },
      { name: 'figure و figcaption', code: "assert.match(sol.html, /<figure[\\s>]/i);\nassert.match(sol.html, /<figcaption[\\s>]/i);" },
      {
        name: 'ترتیب سرتیترها نمی‌پرد',
        code: "const levels = [...sol.html.matchAll(/<h([1-6])[\\s>]/gi)].map((m) => Number(m[1]));\nfor (let i = 1; i < levels.length; i += 1) {\n  assert.ok(levels[i] - levels[i - 1] <= 1, 'پرش سرتیتر: ' + levels.join(','));\n}",
      },
    ],
    hints: [
      '`<caption>` باید اولین فرزند `<table>` باشد.',
      'سرستون: `<th scope="col">ماه</th>`؛ سرسطر: `<th scope="row">فروردین</th>`.',
      'برای alt بنویسید چه چیزی نشان داده می‌شود و چه نتیجه‌ای دارد؛ نام فایل تکرار اطلاعات بی‌فایده است.',
    ],
    solution:
      '<h1>گزارش درآمد</h1>\n<table>\n  <caption>درآمد سه ماه نخست، به میلیون تومان</caption>\n  <thead>\n    <tr>\n      <th scope="col">ماه</th>\n      <th scope="col">درآمد</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <th scope="row">فروردین</th>\n      <td>120</td>\n    </tr>\n    <tr>\n      <th scope="row">اردیبهشت</th>\n      <td>145</td>\n    </tr>\n  </tbody>\n</table>\n<figure>\n  <img src="chart.png" alt="نمودار ستونی درآمد سه ماه، روند صعودی از ۱۲۰ به ۱۶۰" />\n  <figcaption>روند درآمد در سه ماه نخست سال.</figcaption>\n</figure>\n',
  },

  // ------------------------------------------------------------- javascript ---
  {
    id: 'lab-javascript-2',
    track: 'lab',
    course: 'javascript',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: گروه‌بندی و یکتاسازی با متدهای آرایه',
    description:
      'دو تابع بنویسید. `groupBy(items, keyOf)` آرایه را به شیئی از آرایه‌ها گروه‌بندی کند که کلیدش مقدار بازگشتی `keyOf` است. `uniqueBy(items, keyOf)` اولین عضو هر کلید را نگه دارد و ترتیب را حفظ کند. هیچ‌کدام نباید آرایه‌ی ورودی را تغییر بدهند.',
    concept:
      '`reduce` و `Map` دو ابزار اصلی داده در جاوااسکریپت‌اند: `reduce` وقتی خروجی یک مقدار است و `Map` وقتی کلیدها می‌توانند هر نوعی باشند و ترتیب درج مهم است. نکته‌ی مهم‌تر تغییرناپذیری است — تابعی که آرگومانش را `sort` یا `push` می‌کند، در یک فایل تست سالم است و در فایل دیگر باگ می‌سازد، چون اثرش جایی ظاهر می‌شود که کسی انتظار ندارد.',
    starter:
      "export function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): Record<string, T[]> {\n  throw new Error('not implemented');\n}\n\nexport function uniqueBy<T>(items: readonly T[], keyOf: (item: T) => string): T[] {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'گروه‌بندی ساده',
        code: "const rows = [{ t: 'a', n: 1 }, { t: 'b', n: 2 }, { t: 'a', n: 3 }];\nassert.deepEqual(sol.groupBy(rows, (r) => r.t), { a: [{ t: 'a', n: 1 }, { t: 'a', n: 3 }], b: [{ t: 'b', n: 2 }] });",
      },
      { name: 'آرایه‌ی خالی', code: "assert.deepEqual(sol.groupBy([], (x) => x), {});\nassert.deepEqual(sol.uniqueBy([], (x) => x), []);" },
      {
        name: 'یکتاسازی با حفظ ترتیب',
        code: "assert.deepEqual(sol.uniqueBy([{ id: 1 }, { id: 2 }, { id: 1 }], (r) => String(r.id)), [{ id: 1 }, { id: 2 }]);",
      },
      {
        name: 'ورودی تغییر نمی‌کند',
        code: "const rows = [{ t: 'a' }, { t: 'b' }];\nsol.groupBy(rows, (r) => r.t);\nsol.uniqueBy(rows, (r) => r.t);\nassert.deepEqual(rows, [{ t: 'a' }, { t: 'b' }]);",
      },
    ],
    hints: [
      'در `groupBy` یک شیء خروجی بسازید و برای هر عضو `(out[key] ??= []).push(item)` بنویسید.',
      'در `uniqueBy` یک `Set` از کلیدهای دیده‌شده نگه دارید و با `filter` یا حلقه کار کنید.',
      'هرگز `items.sort()` را صدا نزنید؛ اگر مرتب‌سازی لازم شد، اول `[...items]` بگیرید.',
    ],
    solution:
      "export function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): Record<string, T[]> {\n  const out: Record<string, T[]> = {};\n  for (const item of items) {\n    const key = keyOf(item);\n    (out[key] ??= []).push(item);\n  }\n  return out;\n}\n\nexport function uniqueBy<T>(items: readonly T[], keyOf: (item: T) => string): T[] {\n  const seen = new Set<string>();\n  const out: T[] = [];\n  for (const item of items) {\n    const key = keyOf(item);\n    if (seen.has(key)) continue;\n    seen.add(key);\n    out.push(item);\n  }\n  return out;\n}\n",
  },
  {
    id: 'lab-javascript-3',
    track: 'lab',
    course: 'javascript',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_web-development-async-apis',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: تلاش دوباره روی عملیات ناهمگام',
    description:
      'تابع `retry(task, attempts, wait)` را بنویسید که `task` (یک تابع async) را تا `attempts` بار صدا بزند. اگر موفق شد مقدار را برگردانید؛ اگر همه‌ی تلاش‌ها شکست خوردند، آخرین خطا را پرتاب کنید. بین تلاش‌ها اگر `wait` داده شده بود، آن را با شماره‌ی تلاش (از ۱) صدا بزنید. اگر `attempts` یک باشد، `wait` نباید صدا زده شود.',
    concept:
      'شبکه ناپایدار است و «تلاش دوباره» بخشی از طراحی است، نه دور زدن خطا. سه جزئیات آن را از یک حلقه‌ی ساده جدا می‌کند: آخرین خطا باید حفظ شود (نه خطای اول)، انتظار باید بین تلاش‌ها باشد نه بعد از آخری، و تعداد تلاش‌ها باید سقف داشته باشد وگرنه یک قطعی سرویس به حلقه‌ی بی‌پایان تبدیل می‌شود. تزریق `wait` هم همان کاری است که تست را سریع و قطعی نگه می‌دارد.',
    starter:
      "export async function retry<T>(task: () => Promise<T>, attempts: number, wait?: (attempt: number) => Promise<void>): Promise<T> {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'موفقیت در تلاش اول',
        code: "let calls = 0;\nconst value = await sol.retry(async () => {\n  calls += 1;\n  return 'ok';\n}, 3);\nassert.equal(value, 'ok');\nassert.equal(calls, 1);",
      },
      {
        name: 'موفقیت در تلاش سوم و انتظار بین تلاش‌ها',
        code: "let calls = 0;\nconst waits = [];\nconst value = await sol.retry(async () => {\n  calls += 1;\n  if (calls < 3) throw new Error('boom');\n  return calls;\n}, 3, async (n) => {\n  waits.push(n);\n});\nassert.equal(value, 3);\nassert.equal(calls, 3);\nassert.deepEqual(waits, [1, 2]);",
      },
      {
        name: 'شکست نهایی آخرین خطا را پرتاب می‌کند',
        code: "let calls = 0;\nlet message = '';\ntry {\n  await sol.retry(async () => {\n    calls += 1;\n    throw new Error('fail-' + calls);\n  }, 2);\n} catch (error) {\n  message = error.message;\n}\nassert.equal(calls, 2);\nassert.equal(message, 'fail-2');",
      },
      {
        name: 'یک تلاش یعنی بدون انتظار',
        code: "let waited = 0;\ntry {\n  await sol.retry(async () => {\n    throw new Error('x');\n  }, 1, async () => {\n    waited += 1;\n  });\n} catch {\n  // expected\n}\nassert.equal(waited, 0);",
      },
    ],
    hints: [
      'یک حلقه از ۱ تا `attempts` بزنید و `task()` را داخل `try` صدا بزنید.',
      'خطا را در متغیری بیرون حلقه نگه دارید و بعد از حلقه `throw lastError` کنید.',
      '`wait` را فقط وقتی صدا بزنید که `attempt < attempts`.',
    ],
    solution:
      "export async function retry<T>(task: () => Promise<T>, attempts: number, wait?: (attempt: number) => Promise<void>): Promise<T> {\n  let lastError: unknown;\n  for (let attempt = 1; attempt <= attempts; attempt += 1) {\n    try {\n      return await task();\n    } catch (error) {\n      lastError = error;\n      if (attempt < attempts && wait !== undefined) await wait(attempt);\n    }\n  }\n  throw lastError;\n}\n",
  },
  {
    id: 'lab-javascript-4',
    track: 'lab',
    course: 'javascript',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: ادغام و کپی عمیق بدون تغییر ورودی',
    description:
      'دو تابع بنویسید. `deepMerge(base, patch)` دو شیء را بازگشتی ادغام کند: شیءهای تودرتو با هم ادغام شوند و آرایه‌ها جایگزین شوند (نه ادغام). `deepClone(value)` کپی عمیق بسازد. هیچ‌کدام نباید ورودی را تغییر بدهند و خروجی نباید با ورودی شیء مشترک داشته باشد.',
    concept:
      'در جاوااسکریپت `{ ...a, ...b }` فقط یک لایه کپی می‌کند؛ شیءهای تودرتو همان مرجع قبلی را دارند و تغییرشان هر دو نسخه را عوض می‌کند — منبع کلاسیک باگ در به‌روزرسانی وضعیت. کپی عمیق این را حل می‌کند، اما باید قاعده‌اش صریح باشد: آرایه جایگزین می‌شود نه ادغام، چون ادغام آرایه معنای مبهمی دارد و در داده‌ی واقعی تقریباً همیشه اشتباه است.',
    starter:
      "export function deepMerge<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {\n  throw new Error('not implemented');\n}\n\nexport function deepClone<T>(value: T): T {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'ادغام یک‌لایه',
        code: "assert.deepEqual(sol.deepMerge({ a: 1, b: 2 }, { b: 3 }), { a: 1, b: 3 });",
      },
      {
        name: 'ادغام تودرتو',
        code: "assert.deepEqual(sol.deepMerge({ user: { name: 'a', age: 1 } }, { user: { age: 2 } }), { user: { name: 'a', age: 2 } });",
      },
      {
        name: 'آرایه جایگزین می‌شود',
        code: "assert.deepEqual(sol.deepMerge({ tags: [1, 2, 3] }, { tags: [9] }), { tags: [9] });",
      },
      {
        name: 'ورودی تغییر نمی‌کند و خروجی مرجع مشترک ندارد',
        code: "const base = { user: { name: 'a' } };\nconst merged = sol.deepMerge(base, { user: { name: 'b' } });\nassert.deepEqual(base, { user: { name: 'a' } });\nassert.notEqual(merged.user, base.user);",
      },
      {
        name: 'کپی عمیق مستقل است',
        code: "const source = { list: [1, 2], nested: { ok: true } };\nconst copy = sol.deepClone(source);\ncopy.list.push(3);\ncopy.nested.ok = false;\nassert.deepEqual(source, { list: [1, 2], nested: { ok: true } });",
      },
    ],
    hints: [
      'برای تشخیص شیء ساده: `typeof value === "object" && value !== null && !Array.isArray(value)`.',
      'در `deepMerge` روی کلیدهای هر دو شیء بگردید و اگر هر دو مقدار شیء ساده بودند، بازگشتی ادغام کنید.',
      '`deepClone` را با `Array.isArray` جدا شروع کنید؛ آرایه باید با `map` کپی شود، نه با `Object.keys`.',
    ],
    solution:
      "function isPlainObject(value: unknown): value is Record<string, unknown> {\n  return typeof value === 'object' && value !== null && !Array.isArray(value);\n}\n\nexport function deepClone<T>(value: T): T {\n  if (Array.isArray(value)) return value.map((item) => deepClone(item)) as unknown as T;\n  if (isPlainObject(value)) {\n    const out: Record<string, unknown> = {};\n    for (const [key, item] of Object.entries(value)) out[key] = deepClone(item);\n    return out as T;\n  }\n  return value;\n}\n\nexport function deepMerge<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {\n  const out: Record<string, unknown> = deepClone(base) as Record<string, unknown>;\n  for (const [key, value] of Object.entries(patch)) {\n    const current = out[key];\n    out[key] = isPlainObject(current) && isPlainObject(value) ? deepMerge(current, value) : deepClone(value);\n  }\n  return out as T;\n}\n",
  },
  {
    id: 'lab-javascript-5',
    track: 'lab',
    course: 'javascript',
    level: 5,
    language: 'typescript',
    skill_id: 'skl_web-development-frameworks-deployment',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: یک مخزن حالت کوچک با اشتراک',
    description:
      'تابع `createStore(reducer, initial)` را بنویسید که سه چیز بدهد: `getState()`، `dispatch(action)` و `subscribe(listener)` که یک تابع لغو اشتراک برگرداند. بعد از هر `dispatch` همه‌ی شنونده‌ها با وضعیت جدید صدا زده شوند؛ شنونده‌ای که اشتراکش لغو شده دیگر صدا زده نشود. اگر `reducer` همان وضعیت قبلی را برگرداند، شنونده‌ها نباید صدا زده شوند.',
    concept:
      'همین سه تابع، هسته‌ی همه‌ی کتابخانه‌های حالت است: Redux، Zustand و حتی `useReducer` همین قرارداد را دارند. جزئیات تعیین‌کننده دو چیز است — لغو اشتراک باید واقعاً کار کند (وگرنه کامپوننت حذف‌شده هنوز رندر می‌شود) و بازگشت وضعیت یکسان باید رندر را متوقف کند، که تنها راهش مقایسه‌ی مرجع است. به همین دلیل کاهش‌دهنده هرگز نباید شیء قبلی را تغییر بدهد.',
    starter:
      "export interface Store<S, A> {\n  getState(): S;\n  dispatch(action: A): void;\n  subscribe(listener: (state: S) => void): () => void;\n}\n\nexport function createStore<S, A>(reducer: (state: S, action: A) => S, initial: S): Store<S, A> {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'وضعیت اولیه و پس از dispatch',
        code: "const store = sol.createStore((state, action) => (action.type === 'inc' ? { n: state.n + 1 } : state), { n: 0 });\nassert.deepEqual(store.getState(), { n: 0 });\nstore.dispatch({ type: 'inc' });\nassert.deepEqual(store.getState(), { n: 1 });",
      },
      {
        name: 'شنونده‌ها با وضعیت تازه خبر می‌شوند',
        code: "const store = sol.createStore((state, action) => ({ n: state.n + action.by }), { n: 0 });\nconst seen = [];\nstore.subscribe((state) => seen.push(state.n));\nstore.dispatch({ by: 2 });\nstore.dispatch({ by: 3 });\nassert.deepEqual(seen, [2, 5]);",
      },
      {
        name: 'لغو اشتراک',
        code: "const store = sol.createStore((state, action) => ({ n: state.n + 1 }), { n: 0 });\nlet calls = 0;\nconst off = store.subscribe(() => {\n  calls += 1;\n});\nstore.dispatch({});\noff();\nstore.dispatch({});\nassert.equal(calls, 1);",
      },
      {
        name: 'وضعیت یکسان، خبر نمی‌دهد',
        code: "const state = { n: 0 };\nconst store = sol.createStore((current) => current, state);\nlet calls = 0;\nstore.subscribe(() => {\n  calls += 1;\n});\nstore.dispatch({});\nassert.equal(calls, 0);",
      },
      {
        name: 'دو شنونده مستقل',
        code: "const store = sol.createStore((state) => ({ n: state.n + 1 }), { n: 0 });\nconst order = [];\nstore.subscribe(() => order.push('a'));\nstore.subscribe(() => order.push('b'));\nstore.dispatch({});\nassert.deepEqual(order, ['a', 'b']);",
      },
    ],
    hints: [
      'وضعیت را در یک متغیر بسته (closure) نگه دارید و شنونده‌ها را در یک `Set`.',
      'در `dispatch` اول وضعیت را حساب کنید؛ اگر با `===` با قبلی یکی بود، برگردید.',
      '`subscribe` باید تابعی برگرداند که `listeners.delete(listener)` را صدا بزند.',
    ],
    solution:
      "export interface Store<S, A> {\n  getState(): S;\n  dispatch(action: A): void;\n  subscribe(listener: (state: S) => void): () => void;\n}\n\nexport function createStore<S, A>(reducer: (state: S, action: A) => S, initial: S): Store<S, A> {\n  let state = initial;\n  const listeners = new Set<(state: S) => void>();\n  return {\n    getState: () => state,\n    dispatch: (action) => {\n      const next = reducer(state, action);\n      if (Object.is(next, state)) return;\n      state = next;\n      for (const listener of [...listeners]) listener(state);\n    },\n    subscribe: (listener) => {\n      listeners.add(listener);\n      return () => {\n        listeners.delete(listener);\n      };\n    },\n  };\n}\n",
  },

  // ------------------------------------------------------------- typescript ---
  {
    id: 'lab-typescript-2',
    track: 'lab',
    course: 'typescript',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_frontend-data-fetching',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: نتیجه‌ی موفق/ناموفق به‌جای استثنا',
    description:
      'نوع `ApiResult<T>` را به‌صورت اتحاد تفکیک‌شده بسازید (`{ ok: true, data }` یا `{ ok: false, error }`) و چهار تابع بنویسید: `ok(data)`، `fail(error)`، `unwrap(result)` که در حالت موفق داده را بدهد و در حالت خطا همان پیام را پرتاب کند، و `mapResult(result, fn)` که فقط داده را تبدیل کند و خطا را دست‌نخورده رد کند.',
    concept:
      'اتحاد تفکیک‌شده چیزی است که تایپ‌اسکریپت را از «تزئین» به «کمک» تبدیل می‌کند: با بررسی `result.ok` کامپایلر می‌داند در آن شاخه چه فیلدهایی وجود دارد و دسترسی به `data` در شاخه‌ی خطا را اجازه نمی‌دهد. تفاوتش با `throw` این است که نوع بازگشتی همه‌ی حالت‌ها را اعلام می‌کند، پس فراموش کردن رسیدگی به خطا یک خطای کامپایل است نه یک صفحه‌ی سفید در تولید.',
    starter:
      "export type ApiResult<T> = { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: string };\n\nexport function ok<T>(data: T): ApiResult<T> {\n  throw new Error('not implemented');\n}\n\nexport function fail<T = never>(error: string): ApiResult<T> {\n  throw new Error('not implemented');\n}\n\nexport function unwrap<T>(result: ApiResult<T>): T {\n  throw new Error('not implemented');\n}\n\nexport function mapResult<T, U>(result: ApiResult<T>, fn: (value: T) => U): ApiResult<U> {\n  throw new Error('not implemented');\n}\n",
    tests: [
      { name: 'شکل دو حالت', code: "assert.deepEqual(sol.ok(1), { ok: true, data: 1 });\nassert.deepEqual(sol.fail('nope'), { ok: false, error: 'nope' });" },
      { name: 'unwrap در حالت موفق', code: "assert.equal(sol.unwrap(sol.ok('x')), 'x');" },
      {
        name: 'unwrap در حالت خطا پیام را پرتاب می‌کند',
        code: "let message = '';\ntry {\n  sol.unwrap(sol.fail('boom'));\n} catch (error) {\n  message = error.message;\n}\nassert.equal(message, 'boom');",
      },
      { name: 'mapResult فقط داده را تبدیل می‌کند', code: "assert.deepEqual(sol.mapResult(sol.ok(2), (n) => n * 10), { ok: true, data: 20 });" },
      {
        name: 'mapResult خطا را رد می‌کند',
        code: "assert.deepEqual(sol.mapResult(sol.fail('bad'), (n) => n + 1), { ok: false, error: 'bad' });",
      },
    ],
    hints: [
      '`ok` و `fail` فقط دو شیء ساده برمی‌گردانند؛ `as ApiResult<T>` لازم نیست چون شکل دقیقاً همان است.',
      'در `unwrap` بعد از `if (result.ok)` کامپایلر خودش `data` را می‌شناسد؛ در شاخه‌ی دیگر `error` را دارید.',
      'در `mapResult` شاخه‌ی خطا را بدون تغییر برگردانید تا نوع `ApiResult<U>` درست بماند.',
    ],
    solution:
      "export type ApiResult<T> = { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: string };\n\nexport function ok<T>(data: T): ApiResult<T> {\n  return { ok: true, data };\n}\n\nexport function fail<T = never>(error: string): ApiResult<T> {\n  return { ok: false, error };\n}\n\nexport function unwrap<T>(result: ApiResult<T>): T {\n  if (result.ok) return result.data;\n  throw new Error(result.error);\n}\n\nexport function mapResult<T, U>(result: ApiResult<T>, fn: (value: T) => U): ApiResult<U> {\n  return result.ok ? ok(fn(result.data)) : result;\n}\n",
  },
  {
    id: 'lab-typescript-3',
    track: 'lab',
    course: 'typescript',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: گروه‌بندی تایپ‌شده و دو بخشی کردن',
    description:
      'دو تابع جنریک بنویسید. `groupBy(items, keyOf)` که کلیدش از نوع `K extends string` است و `Record<K, T[]>` می‌دهد. `partition(items, test)` که آرایه را به تاپل `[pass, fail]` تقسیم می‌کند و ترتیب هر بخش را حفظ می‌کند.',
    concept:
      'جنریک یعنی تابع بدون از دست دادن نوع کار کند: خروجی `groupBy` می‌داند کلیدهایش کدام رشته‌ها هستند، پس نوشتن `groups.python` یک خطای کامپایل می‌شود اگر `python` یکی از کلیدهای ممکن نباشد. ساختن خروجی با `{} as Record<K, T[]>` یک ریخته‌گری است و باید در یک تابع کوچک و تست‌شده بماند، نه اینکه در کل برنامه پخش شود.',
    starter:
      "export function groupBy<T, K extends string>(items: readonly T[], keyOf: (item: T) => K): Record<K, T[]> {\n  throw new Error('not implemented');\n}\n\nexport function partition<T>(items: readonly T[], test: (item: T) => boolean): [T[], T[]] {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'گروه‌بندی با کلید رشته‌ای',
        code: "const rows = [{ kind: 'a', n: 1 }, { kind: 'b', n: 2 }, { kind: 'a', n: 3 }];\nconst groups = sol.groupBy(rows, (r) => r.kind);\nassert.deepEqual(Object.keys(groups).sort(), ['a', 'b']);\nassert.equal(groups.a.length, 2);",
      },
      { name: 'آرایه‌ی خالی', code: "assert.deepEqual(sol.groupBy([], (x) => String(x)), {});" },
      {
        name: 'تقسیم دو بخشی با حفظ ترتیب',
        code: "const [even, odd] = sol.partition([1, 2, 3, 4, 5], (n) => n % 2 === 0);\nassert.deepEqual(even, [2, 4]);\nassert.deepEqual(odd, [1, 3, 5]);",
      },
      {
        name: 'همه در یک بخش',
        code: "const [yes, no] = sol.partition([2, 4], (n) => n % 2 === 0);\nassert.deepEqual(yes, [2, 4]);\nassert.deepEqual(no, []);",
      },
      {
        name: 'ورودی تغییر نمی‌کند',
        code: "const items = [1, 2];\nsol.partition(items, (n) => n > 1);\nsol.groupBy(items, (n) => String(n));\nassert.deepEqual(items, [1, 2]);",
      },
    ],
    hints: [
      'برای `groupBy` از `Map<K, T[]>` استفاده کنید و در پایان به شیء تبدیل کنید؛ این کار ریخته‌گری را به یک خط محدود می‌کند.',
      'در `partition` دو آرایه بسازید و در یک پیمایش هر عضو را به یکی اضافه کنید.',
      'تاپل را با `return [yes, no]` بدهید تا نوع `[T[], T[]]` حفظ شود.',
    ],
    solution:
      "export function groupBy<T, K extends string>(items: readonly T[], keyOf: (item: T) => K): Record<K, T[]> {\n  const buckets = new Map<K, T[]>();\n  for (const item of items) {\n    const key = keyOf(item);\n    const bucket = buckets.get(key);\n    if (bucket === undefined) buckets.set(key, [item]);\n    else bucket.push(item);\n  }\n  const out = {} as Record<K, T[]>;\n  for (const [key, bucket] of buckets) out[key] = bucket;\n  return out;\n}\n\nexport function partition<T>(items: readonly T[], test: (item: T) => boolean): [T[], T[]] {\n  const pass: T[] = [];\n  const fail: T[] = [];\n  for (const item of items) {\n    if (test(item)) pass.push(item);\n    else fail.push(item);\n  }\n  return [pass, fail];\n}\n",
  },
  {
    id: 'lab-typescript-4',
    track: 'lab',
    course: 'typescript',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_frontend-performance',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: حفظ نتیجه با مقایسه‌ی وابستگی',
    description:
      'دو تابع بنویسید. `shallowEqual(a, b)` برابری سطحی دو آرایه را با `Object.is` بدهد. `memoizeOne(fn, equals)` تابعی برگرداند که اگر آرگومان‌هایش با فراخوانی قبلی «برابر» بودند، نتیجه‌ی قبلی را بدهد و `fn` را دوباره صدا نزند. مقایسه‌گر پیش‌فرض `shallowEqual` است و می‌توان مقایسه‌گر سفارشی داد.',
    concept:
      'همین الگو پشت `useMemo` و `useCallback` است: مقایسه‌ی وابستگی‌ها تعیین می‌کند محاسبه تکرار شود یا نه. `Object.is` برای مقدارهای اولیه درست است ولی برای شیءها هویت را می‌سنجد؛ پس اگر هر رندر یک شیء تازه بسازد، حافظه هرگز ضربه نمی‌زند. راه‌حل عملی، مقایسه‌گر سفارشی روی فیلدهای معنادار است — مثلاً شناسه — نه ساختن شیء پایدار در همه‌جا.',
    starter:
      "export function shallowEqual(a: readonly unknown[], b: readonly unknown[]): boolean {\n  throw new Error('not implemented');\n}\n\nexport function memoizeOne<R>(\n  fn: (...args: unknown[]) => R,\n  equals: (a: readonly unknown[], b: readonly unknown[]) => boolean = shallowEqual,\n): (...args: unknown[]) => R {\n  throw new Error('not implemented');\n}\n",
    tests: [
      { name: 'آرایه‌های برابر', code: "assert.equal(sol.shallowEqual([1, 'a'], [1, 'a']), true);" },
      { name: 'طول یا مقدار متفاوت', code: "assert.equal(sol.shallowEqual([1], [1, 2]), false);\nassert.equal(sol.shallowEqual([1], [2]), false);" },
      {
        name: 'فراخوانی دوم محاسبه نمی‌کند',
        code: "let calls = 0;\nconst fn = sol.memoizeOne((a, b) => {\n  calls += 1;\n  return a + b;\n});\nassert.equal(fn(1, 2), 3);\nassert.equal(fn(1, 2), 3);\nassert.equal(calls, 1);",
      },
      {
        name: 'تغییر آرگومان محاسبه را تکرار می‌کند',
        code: "let calls = 0;\nconst fn = sol.memoizeOne((a) => {\n  calls += 1;\n  return a * 2;\n});\nfn(2);\nfn(3);\nassert.equal(calls, 2);",
      },
      {
        name: 'مقایسه‌گر سفارشی',
        code: "let calls = 0;\nconst fn = sol.memoizeOne(\n  (a) => {\n    calls += 1;\n    return a.id;\n  },\n  (prev, next) => prev[0].id === next[0].id,\n);\nfn({ id: 1, label: 'a' });\nfn({ id: 1, label: 'b' });\nassert.equal(calls, 1);",
      },
    ],
    hints: [
      'در `shallowEqual` اول طول‌ها را مقایسه کنید و بعد با `every` و `Object.is`.',
      'در `memoizeOne` دو متغیر بسته نگه دارید: `lastArgs` و `lastResult`.',
      'اولین فراخوانی حتماً باید محاسبه کند؛ پس `lastArgs === undefined` را جدا بررسی کنید.',
    ],
    solution:
      "export function shallowEqual(a: readonly unknown[], b: readonly unknown[]): boolean {\n  if (a.length !== b.length) return false;\n  return a.every((value, index) => Object.is(value, b[index]));\n}\n\nexport function memoizeOne<R>(\n  fn: (...args: unknown[]) => R,\n  equals: (a: readonly unknown[], b: readonly unknown[]) => boolean = shallowEqual,\n): (...args: unknown[]) => R {\n  let lastArgs: readonly unknown[] | undefined;\n  let lastResult: R | undefined;\n  return (...args: unknown[]): R => {\n    if (lastArgs !== undefined && equals(lastArgs, args)) return lastResult as R;\n    lastArgs = args;\n    lastResult = fn(...args);\n    return lastResult;\n  };\n}\n",
  },
  {
    id: 'lab-typescript-5',
    track: 'lab',
    course: 'typescript',
    level: 5,
    language: 'typescript',
    skill_id: 'skl_frontend-testing-quality',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: اعتبارسنجی ترکیب‌پذیر با نتیجه‌ی تایپ‌شده',
    description:
      'دو تابع بنویسید. `validateText(value, rules)` یک رشته را با قواعد `{ required?, minLength?, pattern? }` بسنجد و یا `{ ok: true, value: text.trim() }` بدهد یا `{ ok: false, error }` با کد `"required"`، `"too_short"`، `"pattern"`. `validateFields(values, schemas)` همه‌ی فیلدها را بسنجد و `{ valid, errors, values }` بدهد که `values` مقادیر trim‌شده‌ی فیلدهای سالم است.',
    concept:
      'تابع اعتبارسنجی که «کد خطا» برمی‌گرداند، برخلاف تابعی که رشته‌ی فارسی می‌سازد، قابل ترکیب است: می‌توانید آن را در سرور و کلاینت یکی کنید، در تست دقیقاً همان کد را بررسی کنید و متن را در لایه‌ی نمایش ترجمه کنید. جدا کردن «نتیجه» از «پیام» همان مرزی است که کد قابل تست را از کد قابل خواندن‌فقط جدا می‌کند.',
    starter:
      "export interface TextRules {\n  readonly required?: boolean;\n  readonly minLength?: number;\n  readonly pattern?: RegExp;\n}\n\nexport type Validation = { readonly ok: true; readonly value: string } | { readonly ok: false; readonly error: string };\n\nexport function validateText(value: string, rules: TextRules): Validation {\n  throw new Error('not implemented');\n}\n\nexport function validateFields(\n  values: Record<string, string>,\n  schemas: Record<string, TextRules>,\n): { valid: boolean; errors: Record<string, string>; values: Record<string, string> } {\n  throw new Error('not implemented');\n}\n",
    tests: [
      { name: 'مقدار سالم trim می‌شود', code: "assert.deepEqual(sol.validateText('  سارا  ', { required: true }), { ok: true, value: 'سارا' });" },
      { name: 'فیلد اجباری خالی', code: "assert.deepEqual(sol.validateText('   ', { required: true }), { ok: false, error: 'required' });" },
      { name: 'فیلد اختیاری خالی', code: "assert.deepEqual(sol.validateText('', { minLength: 5 }), { ok: true, value: '' });" },
      {
        name: 'طول و الگو',
        code: "assert.deepEqual(sol.validateText('ab', { minLength: 3 }), { ok: false, error: 'too_short' });\nassert.deepEqual(sol.validateText('nope', { pattern: /^\\d+$/ }), { ok: false, error: 'pattern' });\nassert.deepEqual(sol.validateText('42', { pattern: /^\\d+$/ }), { ok: true, value: '42' });",
      },
      {
        name: 'چند فیلد و مقادیر سالم',
        code: "const result = sol.validateFields({ name: ' سارا ', age: '7' }, { name: { required: true }, age: { minLength: 2 } });\nassert.equal(result.valid, false);\nassert.deepEqual(result.errors, { age: 'too_short' });\nassert.deepEqual(result.values, { name: 'سارا' });",
      },
    ],
    hints: [
      'اول `value.trim()` را در یک متغیر بگیرید و از همان استفاده کنید.',
      'ترتیب بررسی: `required` روی رشته‌ی خالی، بعد `minLength`، بعد `pattern`.',
      'فیلد خالی و اختیاری باید `ok` با مقدار خالی باشد، نه خطا — وگرنه هر فرم با فیلد اختیاری رد می‌شود.',
    ],
    solution:
      "export interface TextRules {\n  readonly required?: boolean;\n  readonly minLength?: number;\n  readonly pattern?: RegExp;\n}\n\nexport type Validation = { readonly ok: true; readonly value: string } | { readonly ok: false; readonly error: string };\n\nexport function validateText(value: string, rules: TextRules): Validation {\n  const text = value.trim();\n  if (text === '') return rules.required === true ? { ok: false, error: 'required' } : { ok: true, value: '' };\n  if (rules.minLength !== undefined && text.length < rules.minLength) return { ok: false, error: 'too_short' };\n  if (rules.pattern !== undefined && !rules.pattern.test(text)) return { ok: false, error: 'pattern' };\n  return { ok: true, value: text };\n}\n\nexport function validateFields(\n  values: Record<string, string>,\n  schemas: Record<string, TextRules>,\n): { valid: boolean; errors: Record<string, string>; values: Record<string, string> } {\n  const errors: Record<string, string> = {};\n  const clean: Record<string, string> = {};\n  for (const [field, rules] of Object.entries(schemas)) {\n    const result = validateText(values[field] ?? '', rules);\n    if (result.ok) clean[field] = result.value;\n    else errors[field] = result.error;\n  }\n  return { valid: Object.keys(errors).length === 0, errors, values: clean };\n}\n",
  },

  // ------------------------------------------------------------------ react ---
  {
    id: 'lab-react-2',
    track: 'lab',
    course: 'react',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_frontend-components',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: مدل ردیف‌های یک جدول از داده',
    description:
      'تابع `toRows(items, columns, keyField)` را بنویسید که فهرست داده و ستون‌ها را به ردیف‌های آماده‌ی رندر تبدیل کند: برای هر عضو `{ key, cells }` بسازد که `key` مقدار `keyField` و `cells` آرایه‌ی رشته‌های هر ستون به همان ترتیب است. مقدار `null`/`undefined` به رشته‌ی خالی تبدیل شود.',
    concept:
      'کامپوننت خوب اول داده را به مدل نمایش تبدیل می‌کند و بعد رندر می‌کند؛ این کار منطق را از JSX جدا می‌کند و تست را بدون رندر ممکن می‌سازد. `key` هم بخشی از مدل است، نه جزئیات JSX: کلید باید از داده بیاید (شناسه) و پایدار باشد، وگرنه React در حذف و درج، وضعیت ردیف‌ها را جابه‌جا می‌کند.',
    starter:
      "export interface Column {\n  readonly key: string;\n  readonly header: string;\n}\n\nexport function toRows<T extends Record<string, unknown>>(\n  items: readonly T[],\n  columns: readonly Column[],\n  keyField: string,\n): { key: string; cells: string[] }[] {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'ردیف‌ها به ترتیب ستون‌ها',
        code: "const rows = sol.toRows([{ id: 'a', name: 'سارا', age: 39 }], [{ key: 'name', header: 'نام' }, { key: 'age', header: 'سن' }], 'id');\nassert.deepEqual(rows, [{ key: 'a', cells: ['سارا', '39'] }]);",
      },
      { name: 'فهرست خالی', code: "assert.deepEqual(sol.toRows([], [{ key: 'x', header: 'X' }], 'id'), []);" },
      {
        name: 'مقدار غایب رشته‌ی خالی می‌شود',
        code: "const rows = sol.toRows([{ id: 'a', name: null }], [{ key: 'name', header: 'نام' }, { key: 'missing', header: '—' }], 'id');\nassert.deepEqual(rows[0].cells, ['', '']);",
      },
      {
        name: 'کلید از داده می‌آید',
        code: "const rows = sol.toRows([{ id: 'u1' }, { id: 'u2' }], [], 'id');\nassert.deepEqual(rows.map((r) => r.key), ['u1', 'u2']);",
      },
    ],
    hints: [
      'خروجی را با `items.map` بسازید و برای هر ستون `String(item[column.key] ?? "")` بگذارید.',
      'کلید ردیف را `String(item[keyField])` بگیرید تا نوع رشته تضمین شود.',
      'اگر ستون‌ها خالی بودند، `cells` باید آرایه‌ی خالی باشد، نه `undefined`.',
    ],
    solution:
      "export interface Column {\n  readonly key: string;\n  readonly header: string;\n}\n\nexport function toRows<T extends Record<string, unknown>>(\n  items: readonly T[],\n  columns: readonly Column[],\n  keyField: string,\n): { key: string; cells: string[] }[] {\n  return items.map((item) => ({\n    key: String(item[keyField]),\n    cells: columns.map((column) => String(item[column.key] ?? '')),\n  }));\n}\n",
  },
  {
    id: 'lab-react-3',
    track: 'lab',
    course: 'react',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: کاهش‌دهنده‌ی فهرست کارها',
    description:
      'کاهش‌دهنده‌ی `todoReducer(state, action)` را بسازید روی فهرستی از `{ id, text, done }`. کنش‌ها: `add` (با `id` و `text`)، `toggle` (با `id`)، `remove` (با `id`) و `clear` (حذف همه‌ی انجام‌شده‌ها). وضعیت قبلی هرگز تغییر نکند و کنش روی شناسه‌ی ناموجود اثری نداشته باشد.',
    concept:
      'کاهش‌دهنده یعنی «وضعیت بعدی = تابعی از وضعیت قبلی و کنش»، بدون تغییر وضعیت قبلی. همین تغییرناپذیری است که به React اجازه می‌دهد با مقایسه‌ی مرجع بفهمد چیزی عوض شده؛ اگر آرایه را `push` کنید، مرجع همان می‌ماند و رابط کاربری به‌روز نمی‌شود. کنش ناشناخته هم باید بی‌اثر باشد، نه اینکه خطا بدهد — وضعیت ناشناخته از رویدادهای هم‌زمان می‌آید و کرش کردن پاسخ درستی نیست.',
    starter:
      "export interface Todo {\n  readonly id: string;\n  readonly text: string;\n  readonly done: boolean;\n}\n\nexport type TodoAction =\n  | { type: 'add'; id: string; text: string }\n  | { type: 'toggle'; id: string }\n  | { type: 'remove'; id: string }\n  | { type: 'clear' };\n\nexport function todoReducer(state: readonly Todo[], action: TodoAction): readonly Todo[] {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'افزودن',
        code: "const next = sol.todoReducer([], { type: 'add', id: '1', text: 'خواندن' });\nassert.deepEqual(next, [{ id: '1', text: 'خواندن', done: false }]);",
      },
      {
        name: 'تیک زدن',
        code: "const state = [{ id: '1', text: 'a', done: false }];\nassert.deepEqual(sol.todoReducer(state, { type: 'toggle', id: '1' }), [{ id: '1', text: 'a', done: true }]);",
      },
      {
        name: 'حذف و شناسه‌ی ناموجود',
        code: "const state = [{ id: '1', text: 'a', done: false }];\nassert.deepEqual(sol.todoReducer(state, { type: 'remove', id: '1' }), []);\nassert.deepEqual(sol.todoReducer(state, { type: 'remove', id: 'x' }), state);",
      },
      {
        name: 'پاک کردن انجام‌شده‌ها',
        code: "const state = [{ id: '1', text: 'a', done: true }, { id: '2', text: 'b', done: false }];\nassert.deepEqual(sol.todoReducer(state, { type: 'clear' }), [{ id: '2', text: 'b', done: false }]);",
      },
      {
        name: 'وضعیت قبلی تغییر نمی‌کند',
        code: "const state = [{ id: '1', text: 'a', done: false }];\nconst next = sol.todoReducer(state, { type: 'toggle', id: '1' });\nassert.equal(state[0].done, false);\nassert.notEqual(next, state);",
      },
    ],
    hints: [
      'برای `add` از `[...state, { id, text, done: false }]` استفاده کنید.',
      'برای `toggle` و `remove` از `state.map` و `state.filter` کمک بگیرید.',
      'برای کنش روی شناسه‌ی ناموجود، همان `state` را برگردانید تا مرجع عوض نشود.',
    ],
    solution:
      "export interface Todo {\n  readonly id: string;\n  readonly text: string;\n  readonly done: boolean;\n}\n\nexport type TodoAction =\n  | { type: 'add'; id: string; text: string }\n  | { type: 'toggle'; id: string }\n  | { type: 'remove'; id: string }\n  | { type: 'clear' };\n\nexport function todoReducer(state: readonly Todo[], action: TodoAction): readonly Todo[] {\n  switch (action.type) {\n    case 'add':\n      return [...state, { id: action.id, text: action.text, done: false }];\n    case 'toggle': {\n      if (!state.some((todo) => todo.id === action.id)) return state;\n      return state.map((todo) => (todo.id === action.id ? { ...todo, done: !todo.done } : todo));\n    }\n    case 'remove': {\n      if (!state.some((todo) => todo.id === action.id)) return state;\n      return state.filter((todo) => todo.id !== action.id);\n    }\n    case 'clear':\n      return state.filter((todo) => !todo.done);\n    default:\n      return state;\n  }\n}\n",
  },
  {
    id: 'lab-react-4',
    track: 'lab',
    course: 'react',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_frontend-performance',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: تصمیم درباره‌ی اجرای افکت',
    description:
      'دو تابع بنویسید. `shallowEqual(a, b)` برابری سطحی دو آرایه با `Object.is`. `shouldRunEffect(previous, next)` بگوید آیا افکت باید دوباره اجرا شود: اگر `previous` تعریف نشده بود `true`، اگر طول‌ها یا هر عضو با `Object.is` متفاوت بود `true`، وگرنه `false`.',
    concept:
      'وابستگی‌های افکت با برابری سطحی مقایسه می‌شوند؛ همین قاعده توضیح می‌دهد چرا `useEffect(..., [obj])` با شیء تازه در هر رندر بی‌نهایت اجرا می‌شود ولی `[obj.id]` پایدار است. درک این مقایسه به شما اجازه می‌دهد به‌جای حذف کردن آرایه‌ی وابستگی — که باگ پنهان می‌سازد — وابستگی‌های اولیه و پایدار بدهید.',
    starter:
      "export function shallowEqual(a: readonly unknown[], b: readonly unknown[]): boolean {\n  throw new Error('not implemented');\n}\n\nexport function shouldRunEffect(previous: readonly unknown[] | undefined, next: readonly unknown[]): boolean {\n  throw new Error('not implemented');\n}\n",
    tests: [
      { name: 'اجرای اول', code: "assert.equal(sol.shouldRunEffect(undefined, [1]), true);" },
      { name: 'وابستگی‌های یکسان', code: "assert.equal(sol.shouldRunEffect([1, 'a'], [1, 'a']), false);" },
      { name: 'تغییر مقدار', code: "assert.equal(sol.shouldRunEffect([1], [2]), true);" },
      { name: 'تغییر تعداد', code: "assert.equal(sol.shouldRunEffect([1], [1, 2]), true);" },
      {
        name: 'شیء تازه یعنی اجرای دوباره',
        code: "assert.equal(sol.shouldRunEffect([{ id: 1 }], [{ id: 1 }]), true);\nassert.equal(sol.shallowEqual([NaN], [NaN]), true);",
      },
    ],
    hints: [
      'در `shallowEqual` طول‌ها را اول مقایسه کنید، بعد با `every` و `Object.is` ادامه دهید.',
      'در `shouldRunEffect` اول حالت `undefined` را برگردانید؛ این حالت فقط در اولین اجرا رخ می‌دهد.',
      '`Object.is(NaN, NaN)` درست است، برخلاف `===`؛ به همین دلیل از `Object.is` استفاده می‌شود.',
    ],
    solution:
      "export function shallowEqual(a: readonly unknown[], b: readonly unknown[]): boolean {\n  if (a.length !== b.length) return false;\n  return a.every((value, index) => Object.is(value, b[index]));\n}\n\nexport function shouldRunEffect(previous: readonly unknown[] | undefined, next: readonly unknown[]): boolean {\n  if (previous === undefined) return true;\n  return !shallowEqual(previous, next);\n}\n",
  },
  {
    id: 'lab-react-5',
    track: 'lab',
    course: 'react',
    level: 5,
    language: 'typescript',
    skill_id: 'skl_frontend-forms-validation',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: کاهش‌دهنده‌ی فرم با خطا و لمس',
    description:
      'کاهش‌دهنده‌ی `formReducer(state, action)` را بسازید با وضعیت `{ values, touched, errors }`. کنش `change` مقدار فیلد را عوض کند و خطای همان فیلد را پاک کند؛ `blur` فیلد را لمس‌شده کند؛ `reset` همه‌چیز را به مقادیر داده‌شده برگرداند. همچنین `formIsValid(state)` بگوید آیا خطایی هست یا نه.',
    concept:
      'فرم سه وضعیت جدا دارد که نباید قاطی شوند: «چه نوشته شده»، «کدام فیلد لمس شده» و «چه خطایی هست». اگر خطا را همان لحظه‌ی تایپ نشان دهید، کاربر قبل از تمام کردن جمله سرزنش می‌شود؛ به همین دلیل خطا معمولاً فقط برای فیلد لمس‌شده نمایش داده می‌شود. جدا نگه داشتن این سه، همان چیزی است که فرم قابل استفاده را از فرم آزاردهنده جدا می‌کند.',
    starter:
      "export interface FormState {\n  readonly values: Record<string, string>;\n  readonly touched: Record<string, boolean>;\n  readonly errors: Record<string, string | null>;\n}\n\nexport type FormAction =\n  | { type: 'change'; field: string; value: string }\n  | { type: 'blur'; field: string }\n  | { type: 'reset'; values: Record<string, string> };\n\nexport function formReducer(state: FormState, action: FormAction): FormState {\n  throw new Error('not implemented');\n}\n\nexport function formIsValid(state: FormState): boolean {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'تغییر مقدار و پاک کردن خطا',
        code: "const state = { values: { name: '' }, touched: {}, errors: { name: 'required' } };\nconst next = sol.formReducer(state, { type: 'change', field: 'name', value: 'سارا' });\nassert.deepEqual(next.values, { name: 'سارا' });\nassert.deepEqual(next.errors, { name: null });",
      },
      {
        name: 'لمس شدن فیلد',
        code: "const state = { values: { name: '' }, touched: {}, errors: {} };\nassert.deepEqual(sol.formReducer(state, { type: 'blur', field: 'name' }).touched, { name: true });",
      },
      {
        name: 'بازنشانی',
        code: "const state = { values: { name: 'x' }, touched: { name: true }, errors: { name: 'required' } };\nassert.deepEqual(sol.formReducer(state, { type: 'reset', values: { name: 'y' } }), { values: { name: 'y' }, touched: {}, errors: {} });",
      },
      {
        name: 'اعتبار فرم',
        code: "assert.equal(sol.formIsValid({ values: {}, touched: {}, errors: { name: null } }), true);\nassert.equal(sol.formIsValid({ values: {}, touched: {}, errors: { name: 'required' } }), false);",
      },
      {
        name: 'وضعیت قبلی تغییر نمی‌کند',
        code: "const state = { values: { name: '' }, touched: {}, errors: {} };\nsol.formReducer(state, { type: 'change', field: 'name', value: 'a' });\nassert.deepEqual(state.values, { name: '' });",
      },
    ],
    hints: [
      'هر شاخه یک شیء تازه بسازد: `{ ...state, values: { ...state.values, [field]: value } }`.',
      'در `change` خطای همان فیلد را `null` کنید، نه اینکه کل `errors` را خالی کنید.',
      'در `formIsValid` با `Object.values(state.errors).some(Boolean)` کار کنید تا `null` خطا حساب نشود.',
    ],
    solution:
      "export interface FormState {\n  readonly values: Record<string, string>;\n  readonly touched: Record<string, boolean>;\n  readonly errors: Record<string, string | null>;\n}\n\nexport type FormAction =\n  | { type: 'change'; field: string; value: string }\n  | { type: 'blur'; field: string }\n  | { type: 'reset'; values: Record<string, string> };\n\nexport function formReducer(state: FormState, action: FormAction): FormState {\n  switch (action.type) {\n    case 'change':\n      return {\n        ...state,\n        values: { ...state.values, [action.field]: action.value },\n        errors: { ...state.errors, [action.field]: null },\n      };\n    case 'blur':\n      return { ...state, touched: { ...state.touched, [action.field]: true } };\n    case 'reset':\n      return { values: action.values, touched: {}, errors: {} };\n    default:\n      return state;\n  }\n}\n\nexport function formIsValid(state: FormState): boolean {\n  return !Object.values(state.errors).some((error) => error !== null && error !== undefined);\n}\n",
  },

  // ----------------------------------------------------------------- ui-ux ---
  {
    id: 'lab-ui-ux-2',
    track: 'lab',
    course: 'ui-ux',
    level: 2,
    language: 'html',
    skill_id: 'skl_web-development-html',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: ناحیه‌ها و ترتیب سرتیترها',
    description:
      'یک صفحه با ناحیه‌های معنایی بسازید: `header`، `nav` با `aria-label`، `main` با یک `h1` و دو بخش که هرکدام `h2` دارند، و `footer`. ترتیب سرتیترها نباید بپرد (h1 بعد h3 مجاز نیست) و هر `section` باید با `aria-labelledby` به سرتیتر خودش وصل باشد.',
    concept:
      'کاربر صفحه‌خوان با «فهرست سرتیترها» صفحه را اسکن می‌کند؛ اگر ترتیب بپرد، نقشه‌ی ذهنی‌اش از ساختار صفحه غلط می‌شود. `aria-labelledby` هم بخش را نام‌دار می‌کند تا هنگام پیمایش نواحی، نام هر بخش خوانده شود — بدون آن فقط «بخش» می‌شنود و نمی‌داند کدام.',
    starter: '<div>\n  <h1>عنوان</h1>\n  <div>محتوا</div>\n</div>\n',
    tests: [
      { name: 'ناحیه‌های اصلی', code: "for (const tag of ['header', 'nav', 'main', 'footer']) {\n  assert.match(sol.html, new RegExp('<' + tag + '[\\\\s>]', 'i'), tag);\n}" },
      { name: 'nav نام دارد', code: "assert.match(sol.html, /<nav[^>]*aria-label=\"[^\"]+\"/i);" },
      { name: 'یک h1 در main', code: "assert.equal([...sol.html.matchAll(/<h1[\\s>]/gi)].length, 1);\nassert.match(sol.html, /<main[^>]*>[\\s\\S]*<h1[\\s>]/i);" },
      {
        name: 'ترتیب سرتیترها نمی‌پرد',
        code: "const levels = [...sol.html.matchAll(/<h([1-6])[\\s>]/gi)].map((m) => Number(m[1]));\nassert.ok(levels.length >= 3, 'حداقل سه سرتیتر لازم است');\nfor (let i = 1; i < levels.length; i += 1) assert.ok(levels[i] - levels[i - 1] <= 1, levels.join(','));",
      },
      {
        name: 'بخش‌ها نام‌دارند',
        code: "const sections = [...sol.html.matchAll(/<section[^>]*>/gi)].map((m) => m[0]);\nassert.ok(sections.length >= 2, 'دو بخش لازم است');\nfor (const tag of sections) assert.match(tag, /aria-labelledby=\"[^\"]+\"/i);",
      },
    ],
    hints: [
      '`nav` را داخل `header` بگذارید؛ این الگوی رایج و قابل پیش‌بینی است.',
      '`aria-label` باید هدف منو را بگوید: «منوی اصلی»، نه «منو».',
      'هر `section` را با `aria-labelledby="id-سرتیترش"` وصل کنید.',
    ],
    solution:
      '<header>\n  <p>نوآلرن</p>\n  <nav aria-label="منوی اصلی">\n    <ul>\n      <li><a href="/app/today">امروز</a></li>\n      <li><a href="/app/courses">دوره‌ها</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <h1>پیشرفت این هفته</h1>\n  <section aria-labelledby="lessons-title">\n    <h2 id="lessons-title">درس‌ها</h2>\n    <p>سه درس خوانده شد.</p>\n  </section>\n  <section aria-labelledby="labs-title">\n    <h2 id="labs-title">آزمایشگاه‌ها</h2>\n    <p>یک آزمایشگاه حل شد.</p>\n  </section>\n</main>\n<footer>\n  <p>پایان صفحه</p>\n</footer>\n',
  },
  {
    id: 'lab-ui-ux-3',
    track: 'lab',
    course: 'ui-ux',
    level: 3,
    language: 'html',
    skill_id: 'skl_web-development-accessibility-performance',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: خطای فرم به‌شکل قابل شنیدن',
    description:
      'یک فرم با یک فیلد ایمیل بسازید که در حالت خطا سه چیز داشته باشد: `aria-invalid="true"` روی ورودی، `aria-describedby` که به متن خطا اشاره کند، و متن خطا در عنصری با `role="alert"`. فیلد باید `label` متصل و `autocomplete="email"` داشته باشد و خطا با `aria-live` هم اعلام شود.',
    concept:
      'رنگ قرمز تنها راه انتقال خطا نیست و برای کاربری که آن را نمی‌بیند هیچ معنایی ندارد. سه ویژگی بالا کار را کامل می‌کنند: `aria-invalid` وضعیت را اعلام می‌کند، `aria-describedby` متن خطا را به فیلد می‌چسباند تا هنگام فوکوس خوانده شود، و `role="alert"` آن را در لحظه‌ی ظاهر شدن اعلام می‌کند. `autocomplete` هم به مرورگر و مدیر رمز می‌گوید این فیلد چیست.',
    starter: '<form>\n  <input placeholder="ایمیل" />\n  <p style="color: red">ایمیل نامعتبر است</p>\n</form>\n',
    tests: [
      { name: 'برچسب متصل', code: "assert.match(sol.html, /<label[^>]*for=\"([^\"]+)\"/i);\nassert.match(sol.html, /<input[^>]*id=\"[^\"]+\"/i);" },
      { name: 'وضعیت نامعتبر اعلام می‌شود', code: "assert.match(sol.html, /aria-invalid=\"true\"/i);" },
      { name: 'متن خطا به فیلد وصل است', code: "const described = /aria-describedby=\"([^\"]+)\"/i.exec(sol.html);\nassert.ok(described, 'aria-describedby لازم است');\nassert.match(sol.html, new RegExp('id=\"' + described[1] + '\"'), 'عنصر متن خطا');" },
      { name: 'خطا اعلام می‌شود', code: "assert.match(sol.html, /role=\"alert\"/i);\nassert.match(sol.html, /aria-live=/i);" },
      { name: 'نوع و تکمیل خودکار', code: "assert.match(sol.html, /type=\"email\"/i);\nassert.match(sol.html, /autocomplete=\"email\"/i);" },
    ],
    hints: [
      '`aria-describedby` باید `id` متن خطا را بگیرد، نه متن آن را.',
      '`role="alert"` خودش اعلام زنده است؛ `aria-live="polite"` برای پیام‌های کم‌فوریت‌تر است.',
      '`autocomplete="email"` را روی خود `input` بگذارید، نه روی `form`.',
    ],
    solution:
      '<form action="/signup" method="post">\n  <p>\n    <label for="email">ایمیل</label>\n    <input\n      id="email"\n      name="email"\n      type="email"\n      autocomplete="email"\n      aria-invalid="true"\n      aria-describedby="email-error"\n      value="sara@"\n    />\n  </p>\n  <p id="email-error" role="alert" aria-live="polite">ایمیل باید شکل name@example.com داشته باشد.</p>\n  <button type="submit">ثبت</button>\n</form>\n',
  },
  {
    id: 'lab-ui-ux-4',
    track: 'lab',
    course: 'ui-ux',
    level: 4,
    language: 'html',
    skill_id: 'skl_web-development-accessibility-performance',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: جدول مرتب‌شدنی و قابل خواندن',
    description:
      'یک جدول بسازید با `caption`، `thead` و `tbody`، سرستون‌های `th scope="col"` و سرسطرهای `th scope="row"`. یکی از سرستون‌ها باید دکمه‌ی مرتب‌سازی داشته باشد و `th` مربوطه `aria-sort="ascending"` باشد. دکمه باید متن روشن داشته باشد («مرتب‌سازی بر اساس درآمد»).',
    concept:
      'جدول مرتب‌شدنی دو مسئله دارد: ساختار و وضعیت. ساختار با `scope` حل می‌شود تا هر خانه بداند به کدام سطر و ستون تعلق دارد؛ وضعیت با `aria-sort` روی `th` اعلام می‌شود، نه با آیکون تنها. دکمه هم لازم است چون `th` قابل فوکوس نیست و کاربر کیبورد باید بتواند مرتب‌سازی را تغییر دهد.',
    starter: '<table>\n  <tr><td>ماه</td><td>درآمد</td></tr>\n  <tr><td>فروردین</td><td>120</td></tr>\n</table>\n',
    tests: [
      { name: 'عنوان و بخش‌های جدول', code: "assert.match(sol.html, /<caption[\\s>]/i);\nassert.match(sol.html, /<thead[\\s>]/i);\nassert.match(sol.html, /<tbody[\\s>]/i);" },
      { name: 'سرستون و سرسطر', code: "assert.match(sol.html, /<th[^>]*scope=\"col\"/i);\nassert.match(sol.html, /<th[^>]*scope=\"row\"/i);" },
      { name: 'وضعیت مرتب‌سازی اعلام می‌شود', code: "assert.match(sol.html, /aria-sort=\"ascending\"/i);" },
      {
        name: 'مرتب‌سازی با دکمه و متن روشن',
        code: "assert.match(sol.html, /<th[^>]*>[\\s\\S]{0,200}<button[^>]*>[^<]{4,}<\\/button>/i);",
      },
      { name: 'دکمه نوع مشخص دارد', code: "assert.match(sol.html, /<button[^>]*type=\"button\"/i);" },
    ],
    hints: [
      '`aria-sort` روی `th` می‌نشیند، نه روی `button`.',
      'دکمه را داخل همان `th` بگذارید تا نام ستون و کنترل مرتب‌سازی یک واحد باشند.',
      '`type="button"` را صریح بنویسید؛ داخل فرم، دکمه‌ی بدون نوع فرم را submit می‌کند.',
    ],
    solution:
      '<table>\n  <caption>درآمد سه ماه نخست</caption>\n  <thead>\n    <tr>\n      <th scope="col">ماه</th>\n      <th scope="col" aria-sort="ascending">\n        <button type="button">مرتب‌سازی بر اساس درآمد</button>\n      </th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <th scope="row">فروردین</th>\n      <td>120</td>\n    </tr>\n    <tr>\n      <th scope="row">اردیبهشت</th>\n      <td>145</td>\n    </tr>\n  </tbody>\n</table>\n',
  },
  {
    id: 'lab-ui-ux-5',
    track: 'lab',
    course: 'ui-ux',
    level: 5,
    language: 'html',
    skill_id: 'skl_web-development-accessibility-performance',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: گفت‌وگوی دسترس‌پذیر و نشانگر پیشرفت',
    description:
      'یک الگوی گفت‌وگو بسازید: دکمه‌ای با `aria-expanded="false"` و `aria-controls` که به `role="dialog"` اشاره کند؛ خود گفت‌وگو با `aria-modal="true"` و `aria-labelledby` که به سرتیترش وصل باشد؛ یک دکمه‌ی بستن با متن یا `aria-label`؛ و در همان صفحه یک `progressbar` با `aria-valuenow`، `aria-valuemin`، `aria-valuemax` و `aria-label`.',
    concept:
      'یک مودال دسترس‌پذیر چهار چیز لازم دارد: نام (`aria-labelledby`)، حالت (`aria-expanded` روی دکمه‌ی بازکننده)، رابطه (`aria-controls`) و راه خروج قابل فوکوس. بدون این‌ها کاربر صفحه‌خوان نمی‌فهمد چیزی باز شده و کاربر کیبورد نمی‌تواند ببندد. `progressbar` هم باید مقدار عددی اعلام کند؛ نوار رنگی بدون `aria-valuenow` فقط یک مستطیل است.',
    starter: '<button>باز کردن</button>\n<div class="modal">\n  <p>متن</p>\n</div>\n',
    tests: [
      { name: 'دکمه‌ی بازکننده وضعیت و رابطه دارد', code: "assert.match(sol.html, /aria-expanded=\"false\"/i);\nconst controls = /aria-controls=\"([^\"]+)\"/i.exec(sol.html);\nassert.ok(controls, 'aria-controls لازم است');" },
      {
        name: 'گفت‌وگو نام دارد و مودال است',
        code: "assert.match(sol.html, /role=\"dialog\"/i);\nassert.match(sol.html, /aria-modal=\"true\"/i);\nconst labelled = /aria-labelledby=\"([^\"]+)\"/i.exec(sol.html);\nassert.ok(labelled, 'aria-labelledby لازم است');\nassert.match(sol.html, new RegExp('id=\"' + labelled[1] + '\"'));",
      },
      {
        name: 'شناسه‌ها به هم وصل‌اند',
        code: "const controls = /aria-controls=\"([^\"]+)\"/i.exec(sol.html)[1];\nassert.match(sol.html, new RegExp('id=\"' + controls + '\"'), 'شناسه‌ی گفت‌وگو با aria-controls یکی نیست');",
      },
      { name: 'دکمه‌ی بستن', code: "assert.match(sol.html, /<(button|a)[^>]*aria-label=\"[^\"]+\"/i);" },
      {
        name: 'نشانگر پیشرفت مقدار دارد',
        code: "assert.match(sol.html, /role=\"progressbar\"/i);\nfor (const attr of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-label']) {\n  assert.match(sol.html, new RegExp(attr + '='), attr);\n}",
      },
    ],
    hints: [
      'دکمه‌ی بازکننده: `aria-expanded="false" aria-controls="settings-dialog"`.',
      'گفت‌وگو: `id="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title"` و سرتیتر با `id="settings-title"`.',
      'برای دکمه‌ی آیکونی بستن، `aria-label="بستن"` بگذارید؛ آیکون به‌تنهایی نام ندارد.',
    ],
    solution:
      '<button type="button" aria-expanded="false" aria-controls="settings-dialog">تنظیمات</button>\n\n<div id="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title">\n  <h2 id="settings-title">تنظیمات ظاهر</h2>\n  <button type="button" aria-label="بستن">×</button>\n  <p>حالت تیره پیش‌فرض است.</p>\n</div>\n\n<div role="progressbar" aria-label="پیشرفت دوره" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100">\n  40٪\n</div>\n',
  },
];

