import type { LabTask, LessonLab } from '../lab.js';

/** Concepts taught up to and including each lesson that has a lab (see allowedConceptsUpTo). */
const C1 = ['client-server', 'request-response', 'dns', 'http-status-code', 'html-css-js-layers'];
const C3 = ['html-element', 'html-tag', 'html-attribute', 'html-nesting'];
const C5 = ['variable', 'const-let', 'arithmetic-operators', 'template-string'];

const htmlTask = (
  id: string,
  prompt: string,
  tests: LabTask['tests'],
  solution: string,
  hints: readonly string[],
  criteria: readonly string[],
): LabTask => ({ id, kind: 'code', prompt, language: 'html', starter: '<!-- اینجا بنویس -->\n', tests, criteria, solution, hints });

const tsTask = (
  id: string,
  prompt: string,
  starter: string,
  tests: LabTask['tests'],
  solution: string,
  hints: readonly string[],
  criteria: readonly string[],
): LabTask => ({ id, kind: 'code', prompt, language: 'typescript', starter, tests, criteria, solution, hints });

const webLab: LessonLab = {
  lesson_id: 'programming-foundations-c1-l1',
  intro: 'قبل از نوشتن کد، باید مسیر یک صفحه را از مرورگر تا سرور و برگشت بتوانی در ذهنت بسازی. این تمرین همین را می‌سنجد.',
  worked_example: {
    title: 'مثال حل‌شده: ترتیب یک بازدید',
    body: 'سؤال: مراحل باز شدن example.com را مرتب کن. حل: اول مرورگر نام را با DNS به نشانی تبدیل می‌کند. بعد Request می‌فرستد. سرور Response برمی‌گرداند. در آخر مرورگر صفحه را Render می‌کند. پس ترتیب درست می‌شود: DNS Request Response Render.',
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'چهار مرحله‌ی باز شدن یک صفحه را به ترتیب بنویس. DNS: پیدا کردن نشانی سرور. Request: فرستادن درخواست. Response: پاسخ سرور. Render: کشیدن صفحه در مرورگر. نام‌ها را با فاصله پشت‌سر هم بنویس.',
    tests: [],
    order: ['DNS', 'Request', 'Response', 'Render'],
    criteria: ['ترتیب DNS، سپس Request، سپس Response، سپس Render'],
    solution: 'DNS Request Response Render',
    hints: ['اول باید بدانی سرور کجاست.', 'پاسخ همیشه بعد از درخواست می‌آید.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'با یک یا دو جمله بگو کلاینت و سرور هر کدام چه می‌کنند.',
      tests: [],
      keywords: ['کلاینت', 'سرور', 'درخواست', 'پاسخ'],
      criteria: ['کلاینت درخواست می‌فرستد', 'سرور پاسخ می‌دهد'],
      solution: 'کلاینت (مرورگر) درخواست می‌فرستد و سرور پاسخ می‌دهد.',
      hints: ['یکی می‌پرسد و دیگری جواب می‌دهد.'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'فرق کد 404 و کد 500 چیست؟ تقصیر کدام طرف است؟',
      tests: [],
      keywords: ['404', '500', 'سرور'],
      criteria: ['404 یعنی مسیر وجود ندارد', '500 یعنی خطا در سرور'],
      solution: '404: مسیر خواسته‌شده وجود ندارد. 500: خود سرور در پردازش به مشکل خورده است.',
      hints: ['عدد اول کد، گروه خطا را نشان می‌دهد.'],
    },
    {
      id: 'c',
      kind: 'ordering',
      prompt: 'سه لایه‌ی صفحه را به ترتیب «ساختار، ظاهر، رفتار» با نام آن‌ها بنویس.',
      tests: [],
      order: ['HTML', 'CSS', 'JavaScript'],
      criteria: ['HTML ساختار، CSS ظاهر، JavaScript رفتار'],
      solution: 'HTML CSS JavaScript',
      hints: ['ساختار یعنی چه چیزی روی صفحه هست.'],
    },
  ],
  allowed_concepts: [...C1],
};

const htmlLab: LessonLab = {
  lesson_id: 'programming-foundations-c3-l1',
  intro: 'حالا عنصرهای HTML را خودت می‌نویسی. هر تمرین یک تکه‌ی کوتاه است و نتیجه با آزمون‌ها بررسی می‌شود.',
  worked_example: {
    title: 'مثال حل‌شده: یک سرتیتر و یک پاراگراف',
    body: 'سؤال: سرتیتر «سلام» و زیرش پاراگرافی با class برابر note بنویس. حل: سرتیتر با h1 و پاراگراف با p ساخته می‌شود و class داخل تگ باز می‌آید.',
    code: { language: 'html', code: '<h1>سلام</h1>\n<p class="note">خوش آمدی</p>' },
  },
  main: htmlTask(
    'main',
    'یک سرتیتر h1 با هر متنی بنویس، بعد یک پاراگراف با class برابر intro، و بعد یک فهرست ul با دست‌کم سه li.',
    [
      { name: 'سرتیتر h1', code: String.raw`assert.match(sol.html, /<h1[^>]*>[^<]+<\/h1>/);` },
      { name: 'پاراگراف با class برابر intro', code: String.raw`assert.match(sol.html, /<p[^>]*class="intro"[^>]*>[^<]+<\/p>/);` },
      {
        name: 'فهرست با سه آیتم',
        code: String.raw`assert.match(sol.html, /<ul[^>]*>[\s\S]*<\/ul>/);
assert.ok((sol.html.match(/<li[^>]*>[^<]+<\/li>/g) ?? []).length >= 3);`,
      },
    ],
    '<h1>خانه</h1>\n<p class="intro">به سایت من خوش آمدی</p>\n<ul>\n  <li>یک</li>\n  <li>دو</li>\n  <li>سه</li>\n</ul>\n',
    ['هر عنصر یک تگ باز و یک تگ بسته دارد.', 'class داخل تگ باز نوشته می‌شود: <p class="intro">.', 'li ها باید داخل ul باشند.'],
    ['h1 درست بسته شده', 'p دارای class برابر intro است', 'ul دست‌کم سه li دارد'],
  ),
  variants: [
    htmlTask(
      'a',
      'یک پاراگراف بنویس که داخلش لینکی به /about با متن «درباره» باشد.',
      [
        { name: 'لینک با href درست', code: String.raw`assert.match(sol.html, /<a[^>]*href="\/about"[^>]*>درباره<\/a>/);` },
        { name: 'لینک داخل p', code: String.raw`assert.match(sol.html, /<p[^>]*>[\s\S]*<a[\s\S]*<\/a>[\s\S]*<\/p>/);` },
      ],
      '<p>بیشتر بخوان: <a href="/about">درباره</a></p>\n',
      ['href یک attribute است و داخل تگ باز می‌آید.', 'a را داخل p باز و قبل از بسته شدن p ببند.'],
      ['a دارای href برابر /about', 'a داخل p است'],
    ),
    htmlTask(
      'b',
      'یک section با id برابر faq بساز که داخلش یک h2 و یک p باشد.',
      [
        { name: 'section با id برابر faq', code: String.raw`assert.match(sol.html, /<section[^>]*id="faq"[^>]*>/);` },
        { name: 'h2 و p داخل section', code: String.raw`assert.match(sol.html, /<section[^>]*>[\s\S]*<h2[^>]*>[^<]+<\/h2>[\s\S]*<p[^>]*>[^<]+<\/p>[\s\S]*<\/section>/);` },
      ],
      '<section id="faq">\n  <h2>سؤال‌ها</h2>\n  <p>پاسخ کوتاه</p>\n</section>\n',
      ['عنصرهای داخلی را بین تگ باز و تگ بسته‌ی section بگذار.'],
      ['section با id درست', 'h2 و p داخل section'],
    ),
    htmlTask(
      'c',
      'یک فهرست شماره‌دار ol با دو li بساز که هر کدام متن داشته باشند.',
      [
        { name: 'ol با دو آیتم', code: String.raw`assert.match(sol.html, /<ol[^>]*>[\s\S]*<\/ol>/);
assert.ok((sol.html.match(/<li[^>]*>[^<]+<\/li>/g) ?? []).length >= 2);` },
      ],
      '<ol>\n  <li>اول</li>\n  <li>دوم</li>\n</ol>\n',
      ['ol فهرست شماره‌دار است و li هایش مثل ul نوشته می‌شوند.'],
      ['ol با دست‌کم دو li'],
    ),
  ],
  allowed_concepts: [...C1, ...C3],
};

const jsLab: LessonLab = {
  lesson_id: 'programming-foundations-c5-l1',
  intro: 'حالا با متغیر و عملگر یک تابع کوچک می‌نویسی. تابع را export کن تا آزمون‌ها بتوانند آن را صدا بزنند.',
  worked_example: {
    title: 'مثال حل‌شده: جمع با const',
    body: 'سؤال: تابعی بنویس که دو عدد را جمع کند. حل: ورودی‌ها پارامتر تابع‌اند، نتیجه را در یک const می‌گذاریم و برمی‌گردانیم.',
    code: { language: 'typescript', code: 'export function add(a: number, b: number): number {\n  const sum = a + b;\n  return sum;\n}' },
  },
  main: tsTask(
    'main',
    'تابع total(price, count) را export کن که قیمت ضربدر تعداد را برگرداند، و تابع greeting(name) که رشته‌ی «سلام NAME» را با رشته‌ی قالب‌دار برگرداند.',
    'export function total(price: number, count: number): number {\n  return 0;\n}\n\nexport function greeting(name: string): string {\n  return \'\';\n}\n',
    [
      { name: 'total', code: 'assert.equal(sol.total(200, 3), 600);\nassert.equal(sol.total(5, 0), 0);' },
      { name: 'greeting', code: "assert.equal(sol.greeting('آرش'), 'سلام آرش');" },
    ],
    'export function total(price: number, count: number): number {\n  const result = price * count;\n  return result;\n}\n\nexport function greeting(name: string): string {\n  return `سلام ${name}`;\n}\n',
    ['ضرب با * انجام می‌شود.', 'رشته‌ی قالب‌دار با backtick شروع می‌شود و مقدار را در ${} می‌گیرد.'],
    ['total درست ضرب می‌کند', 'greeting از رشته‌ی قالب‌دار استفاده می‌کند'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع isEven(n) را export کن که اگر n زوج بود true و در غیر این صورت false برگرداند.',
      'export function isEven(n: number): boolean {\n  return false;\n}\n',
      [{ name: 'isEven', code: 'assert.equal(sol.isEven(4), true);\nassert.equal(sol.isEven(7), false);\nassert.equal(sol.isEven(0), true);' }],
      'export function isEven(n: number): boolean {\n  return n % 2 === 0;\n}\n',
      ['باقی‌مانده‌ی تقسیم بر ۲ را با % حساب کن.'],
      ['از % استفاده شده', 'نتیجه boolean است'],
    ),
    tsTask(
      'b',
      'تابع average(a, b) را export کن که میانگین دو عدد را برگرداند.',
      'export function average(a: number, b: number): number {\n  return 0;\n}\n',
      [{ name: 'average', code: 'assert.equal(sol.average(4, 6), 5);\nassert.equal(sol.average(1, 2), 1.5);' }],
      'export function average(a: number, b: number): number {\n  return (a + b) / 2;\n}\n',
      ['اول جمع کن، بعد تقسیم کن؛ از پرانتز کمک بگیر.'],
      ['جمع قبل از تقسیم انجام می‌شود'],
    ),
    tsTask(
      'c',
      'تابع label(name, score) را export کن که رشته‌ی «NAME: SCORE» را با رشته‌ی قالب‌دار برگرداند، مثلاً «آرش: 12».',
      "export function label(name: string, score: number): string {\n  return '';\n}\n",
      [{ name: 'label', code: "assert.equal(sol.label('آرش', 12), 'آرش: 12');\nassert.equal(sol.label('سارا', 0), 'سارا: 0');" }],
      'export function label(name: string, score: number): string {\n  return `${name}: ${score}`;\n}\n',
      ['هر دو مقدار را داخل ${} بگذار.'],
      ['از رشته‌ی قالب‌دار استفاده شده'],
    ),
  ],
  allowed_concepts: [...C1, ...C3, ...C5],
};

export const PROGRAMMING_FOUNDATIONS_LABS: readonly LessonLab[] = [webLab, htmlLab, jsLab];
