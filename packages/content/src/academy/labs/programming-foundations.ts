import type { LabTask, LessonLab } from '../lab.js';

/** Cumulative concept sets per lesson that has a lab, in course order (see allowedConceptsUpTo). */
const C1L1 = ['client-server', 'request-response', 'dns', 'http-status-code', 'html-css-js-layers'];
const C1L2 = [...C1L1, 'growth-mindset', 'learning-plateau', 'daily-habit', 'progress-log'];
const C1L3 = [...C1L2, 'good-question', 'error-message', 'minimal-reproduction', 'search-order', 'secret-hygiene'];
const C2L1 = [
  ...C1L3,
  'command-line',
  'working-directory',
  'relative-path',
  'absolute-path',
  'command-flag',
  'output-redirection',
  'shell-history',
  'shell-script',
];
const C2L2 = [
  ...C2L1,
  'dev-toolchain',
  'browser-devtools',
  'code-editor',
  'version-check',
  'system-path',
  'git-identity',
  'editor-extension',
];
const C2L3 = [
  ...C2L2,
  'linux-environment',
  'wsl',
  'virtual-machine',
  'dual-boot',
  'package-manager',
  'file-permission',
  'home-directory',
];
const C3L1 = [...C2L3, 'html-element', 'html-tag', 'html-attribute', 'html-nesting'];
const C3L2 = [...C3L1, 'html-document', 'doctype', 'head-and-body', 'meta-charset', 'heading-hierarchy', 'semantic-emphasis', 'document-validation'];
const C3L3 = [...C3L2, 'html-link', 'relative-url', 'absolute-url', 'anchor-link', 'html-image', 'alt-text', 'html-list', 'ordered-list'];
const C4L1 = [
  ...C3L3,
  'css-rule',
  'css-declaration',
  'css-selector',
  'type-selector',
  'class-selector',
  'id-selector',
  'css-variable',
  'style-attachment',
];
const C4L2 = [...C4L1, 'css-cascade', 'specificity', 'selector-weight', 'inheritance', 'important-flag', 'reset-value'];
const C4L3 = [
  ...C4L2,
  'box-model',
  'padding',
  'border',
  'margin',
  'box-sizing',
  'content-box',
  'margin-collapse',
  'block-and-inline',
  'overflow',
];
const C5L1 = [...C4L3, 'flex-container', 'flex-item', 'main-axis', 'cross-axis', 'flex-direction', 'flex-wrap', 'visual-order'];
const C5L2 = [...C5L1, 'justify-content', 'align-items', 'align-content', 'flex-gap', 'space-between', 'centering'];
const C5L3 = [...C5L2, 'flex-basis', 'flex-grow', 'flex-shrink', 'flex-shorthand', 'min-width', 'page-layout'];
const C6L1 = [...C5L3, 'variable', 'const-let', 'arithmetic-operators', 'template-string'];
const C6L2 = [
  ...C6L1,
  'data-type',
  'typeof-operator',
  'truthiness',
  'if-statement',
  'comparison-operator',
  'strict-equality',
  'logical-operator',
  'early-return',
  'boundary-value',
];
const C6L3 = [
  ...C6L2,
  'function-declaration',
  'parameter',
  'argument',
  'return-value',
  'default-parameter',
  'undefined-result',
  'pure-function',
];
const C7L1 = [
  ...C6L3,
  'array',
  'array-index',
  'array-length',
  'for-loop',
  'for-of-loop',
  'array-push',
  'off-by-one',
  'empty-array',
];
const C7L2 = [
  ...C7L1,
  'object-literal',
  'property',
  'dot-notation',
  'bracket-notation',
  'object-keys',
  'add-property',
];
const C7L3 = [
  ...C7L2,
  'problem-decomposition',
  'testable-step',
  'syntax-error',
  'runtime-error',
  'logic-error',
  'debug-print',
];
const C8L1 = [
  ...C7L3,
  'dom-tree',
  'element-selection',
  'query-selector',
  'text-content',
  'class-list',
  'event-listener',
  'element-creation',
  'event-bubbling',
];
const C8L2 = [
  ...C8L1,
  'meaningful-name',
  'single-responsibility',
  'extract-function',
  'duplication',
  'nesting-depth',
  'naming-convention',
];
const C8L3 = [...C8L2, 'project-scope', 'build-plan', 'incremental-build', 'next-step'];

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

/** Shared reader for the CSS lab tests: parses the <style> block of sol.html into rules and declarations.
 * Whitespace, semicolons between declarations and letter case are all tolerated. */
const CSS_READER = String.raw`
const style = (sol.html.match(/<style[^>]*>([\s\S]*?)<\/style>/) || ['', ''])[1].replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  selectors: m[1].split(',').map((s) => s.trim()).filter(Boolean),
  decls: m[2].split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const i = d.indexOf(':');
    return { prop: d.slice(0, i).trim().toLowerCase(), value: d.slice(i + 1).trim().toLowerCase() };
  }),
}));
const ruleFor = (sel) => rules.find((r) => r.selectors.includes(sel)) || null;
const valueFor = (sel, prop) => {
  const r = ruleFor(sel);
  if (r === null) return null;
  const d = r.decls.find((x) => x.prop === prop);
  return d === undefined ? null : d.value;
};
const weight = (sel) => {
  const ids = (sel.match(/#[\w-]+/g) || []).length;
  const classes = (sel.match(/\.[\w-]+/g) || []).length;
  const bare = sel.replace(/#[\w-]+/g, ' ').replace(/\.[\w-]+/g, ' ');
  const els = bare.split(/[\s>+~]+/).filter((t) => /^[a-zA-Z][\w-]*$/.test(t)).length;
  return [ids, classes, els];
};
const cmpWeight = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const colorValues = rules.flatMap((r) => r.decls.filter((d) => d.prop === 'color').map((d) => d.value));
/** Border of a rule: the shorthand and the three longhands are both accepted. */
const borderFor = (sel) => {
  const shorthand = valueFor(sel, 'border');
  const parts = shorthand === null ? [] : shorthand.split(/\s+/).filter(Boolean);
  const width = valueFor(sel, 'border-width') ?? parts.find((t) => /^[0-9.]+(px|rem|em|%)?$/.test(t)) ?? null;
  const style = valueFor(sel, 'border-style') ?? parts.find((t) => /^(solid|dashed|dotted|double|none)$/.test(t)) ?? null;
  const color = valueFor(sel, 'border-color') ?? parts.find((t) => t !== width && t !== style) ?? null;
  return { width, style, color };
};
/** Flex of a rule: the flex shorthand or the three longhands; one/two-value shorthands follow the spec defaults. */
const flexFor = (sel) => {
  const shorthand = valueFor(sel, 'flex');
  const parts = shorthand === null ? [] : shorthand.split(/\s+/).filter(Boolean);
  const isNum = (t) => t !== undefined && /^[0-9.]+$/.test(t);
  let grow = null;
  let shrink = null;
  let basis = null;
  if (parts.length === 3) [grow, shrink, basis] = parts;
  else if (parts.length === 2) {
    grow = parts[0];
    if (isNum(parts[1])) shrink = parts[1];
    else basis = parts[1];
  } else if (parts.length === 1) {
    if (isNum(parts[0])) grow = parts[0];
    else basis = parts[0];
  }
  return {
    grow: valueFor(sel, 'flex-grow') ?? grow,
    shrink: valueFor(sel, 'flex-shrink') ?? shrink ?? (grow === null ? null : '1'),
    basis: valueFor(sel, 'flex-basis') ?? basis ?? (grow === null ? null : '0'),
  };
};
`;

/** A CSS lab test: shared reader first, then the assertions of this one test. */
const cssCheck = (name: string, body: string): LabTask['tests'][number] => ({ name, code: CSS_READER + body });

/** Shared reader for HTML tests that count the children of a container: the container's class marks the start. */
const HTML_CHILDREN = String.raw`
const after = (cls) => {
  const at = sol.html.indexOf('class="' + cls + '"');
  return at === -1 ? '' : sol.html.slice(at);
};
`;

/** An HTML lab test that needs the children reader. */
const htmlCheck = (name: string, body: string): LabTask['tests'][number] => ({ name, code: HTML_CHILDREN + body });

/** Shared reader for the DOM lab tests: the <script> block of sol.html with comments removed.
 * There is no browser in the judge, so these tests read the script text. */
const SCRIPT_READER = String.raw`
const script = (sol.html.match(/<script[^>]*>([\s\S]*?)<\/script>/i) || ['', ''])[1]
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');
const has = (re) => re.test(script);
`;

/** A DOM lab test: script reader first, then the assertions of this one test. */
const scriptCheck = (name: string, body: string): LabTask['tests'][number] => ({ name, code: SCRIPT_READER + body });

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
      'وقتی در مرورگر آدرس example.com را می‌نویسی، چند اتفاق پشت سر هم می‌افتد. نام همان چهار مرحله را به ترتیب بنویس: کشیدن صفحه در مرورگر (Render)، پاسخ سرور (Response)، پیدا کردن نشانی سرور (DNS)، فرستادن درخواست (Request). نام‌ها را با فاصله پشت‌سر هم بنویس.',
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
      prompt:      'صفحه‌ای می‌سازی که چیزی رویش نیست. اول باید محتوا و ساختار را بسازی تا چیزی دیده شود، بعد ظاهرش را تعیین کنی و در آخر به آن رفتار بدهی. سه فناوری این سه لایه را به ترتیب با نام انگلیسی‌اشان بنویس.',
      tests: [],
      order: ['HTML', 'CSS', 'JavaScript'],
      criteria: ['HTML ساختار، CSS ظاهر، JavaScript رفتار'],
      solution: 'HTML CSS JavaScript',
      hints: ['ساختار یعنی چه چیزی روی صفحه هست.'],
    },
  ],
  allowed_concepts: [...C1L1],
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
  allowed_concepts: [...C3L1],
};

const jsLab: LessonLab = {
  lesson_id: 'programming-foundations-c6-l1',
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
  allowed_concepts: [...C6L1],
};

const mindsetLab: LessonLab = {
  lesson_id: 'programming-foundations-c1-l2',
  intro: 'این درس درباره‌ی کد نیست، درباره‌ی روش کار است. اینجا با مرتب کردن قدم‌های پاسخ به خطا و با تحلیل یک هفته‌ی تمرین، همان ایده‌ها را تمرین می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: لاگ هفته را بخوان و تصمیم بگیر',
    body: 'سؤال: سه هفته لاگ نوشته‌ای و در هر هفته چهار روز از هفت روز تمرین کرده‌ای. هفته‌ی بعد چه تصمیمی می‌گیری؟ حل: اول داده را نگاه کن: چهار از هفت، یعنی زنجیره دو بار قطع شده است. دوم علت قطع شدن را پیدا کن، مثلاً دو روز سفر کاری. سوم برنامه را با واقعیت تنظیم کن: در روزهای سفر یک حداقل پنج دقیقه‌ای بگذار و تمرین را به صبح منتقل کن. چهارم معیار هفته‌ی بعد را عددی بنویس: پنج روز از هفت. تصمیم از داده می‌آید، نه از حس.',
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'وقتی یک خطا تو را از مسیر خارج می‌کند، چهار قدم پاسخ ذهنیت رشد را به ترتیب بنویس. این چهار کار را نام ببر، بدون اینکه به ترتیبشان فکر کنی: یک فرض را عوض کن و دوباره اجرا کن (Test)، بپرس دقیقاً چه چیزی را نمی‌فهمم (Ask)، توجه کن که جمله درباره‌ی کل هویت است (Notice)، مسئله را به کوچک‌ترین نمونه کاهش بده (Shrink). واژه‌ها را با فاصله پشت سر هم بنویس.',
    tests: [],
    order: ['Notice', 'Ask', 'Shrink', 'Test'],
    criteria: ['ترتیب Notice، سپس Ask، سپس Shrink، سپس Test'],
    solution: 'Notice Ask Shrink Test',
    hints: ['اول باید جمله‌ی کلی را تشخیص بدهی، بعد سؤال بسازی.', 'کاهش مسئله پیش از آزمون دوباره می‌آید.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'با یک یا دو جمله توضیح بده چرا بیست دقیقه‌ی هر روز از پنج ساعت در یک روز و هیچ در شش روز بعد بهتر است.',
      tests: [],
      keywords: ['روز', 'عادت', 'پایدار'],
      criteria: ['تکرار روزانه را دلیل می‌آورد', 'به پایدار ماندن مهارت اشاره می‌کند'],
      solution: 'چون تکرار روزانه مهارت را پایدار می‌کند و برنامه‌ی کوچک در بدترین روز هم اجرا می‌شود؛ تلاش بزرگ و پراکنده زنجیره را قطع می‌کند.',
      hints: ['به تکرار در فواصل منظم فکر کن.', 'کدام برنامه در بدترین روز هم شدنی است؟'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'دوره‌ی فلات چیست و چرا باید انتظارش را داشت؟',
      tests: [],
      keywords: ['فلات', 'پیشرفت', 'طبیعی'],
      criteria: ['فلات را به ضعیف شدن حس پیشرفت وصل می‌کند', 'آن را بخش طبیعی مسیر می‌داند'],
      solution: 'دوره‌ای است که مفاهیم زیاد شده‌اند اما حس پیشرفت نیست؛ طبیعی است چون پیشرفت پله‌ای است و بعد از آن چند مفهوم به هم وصل می‌شوند.',
      hints: ['بین فهمیدن و ساختن فاصله‌ای هست.', 'پیشرفت خطی نیست.'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt:
        'چرا مقایسه‌ی کار خودت با کسی که یک سال جلوتر است انگیزه را کم می‌کند، و چه مقایسه‌ای را جایش می‌گذاری؟',
      tests: [],
      keywords: ['گذشت', 'پیشرفت', 'مسیر'],
      criteria: ['دلیل گمراه‌کننده بودن مقایسه با دیگران را می‌گوید', 'مقایسه با گذشته‌ی خود را پیشنهاد می‌دهد'],
      solution:
        'چون فقط نتیجه‌ی امروز آن شخص را می‌بینم، نه سال‌های تمرینش را؛ جای آن، پیشرفت خودم را با کار هفته‌ی گذشته‌ی خودم مقایسه می‌کنم، چون همین نشان می‌دهد در مسیر هستم.',
      hints: ['آن شخص امروز کجا ایستاده و چند سال تمرین کرده؟', 'به مقایسه با نسخه‌ی قبلی خودت فکر کن.'],
    },
  ],
  allowed_concepts: [...C1L2],
};

const helpLab: LessonLab = {
  lesson_id: 'programming-foundations-c1-l3',
  intro: 'سؤال خوب یک قالب چهاربخشی دارد و پیام خطا یک بخش ثابت و یک بخش متغیر. اینجا هر دو را تمرین می‌کنی تا وقتی گیر کردی بدانی دقیقاً چه بنویسی.',
  worked_example: {
    title: 'مثال حل‌شده: نمونه‌ی کوچک بساز',
    body: 'مسئله: کدی دویست خط است و در خط صد و پنجاه خطا می‌دهد؛ می‌خواهی سؤال بپرسی. حل: اول بخش‌هایی را که به خطا مربوط نیستند حذف کن تا کمترین کد که همان خطا را می‌دهد بماند، معمولاً کمتر از ده خط. دوم داده‌ی واقعی را با داده‌ی ساختگی عوض کن تا اطلاعات خصوصی بیرون نرود. سوم مطمئن شو نمونه هنوز همان پیام خطا را می‌دهد. چهارم همان نمونه‌ی کوچک را با پیام خطای کامل و انتظارت در سؤال بگذار. نمونه‌ی کوچک هم پاسخ را سریع‌تر می‌آورد و هم نشان می‌دهد خودت تلاش کرده‌ای.',
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'کسی از تو می‌خواهد یک ایراد را توضیح بدهی. چهار بخش یک سؤال فنی خوب را به ترتیبِ چیدمان در سؤال بنویس: چه چیزی واقعاً اتفاق افتاد (Actual)، چه می‌خواستی انجام شود (Goal)، چه کاری کردی (Action)، چه انتظاری داشتی (Expected). واژه‌ها را با فاصله بنویس.',
    tests: [],
    order: ['Goal', 'Action', 'Expected', 'Actual'],
    criteria: ['ترتیب Goal، سپس Action، سپس Expected، سپس Actual'],
    solution: 'Goal Action Expected Actual',
    hints: ['اول هدف می‌آید، بعد کاری که کردی.', 'نتیجه‌ی واقعی آخرین بخش است.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'ترتیب درست جست‌وجو برای حل یک خطا را در یک جمله بگو.',
      tests: [],
      keywords: ['مستند', 'جست', 'انجمن'],
      criteria: ['مستندات رسمی اول می‌آید', 'انجمن آخرین گزینه است'],
      solution: 'اول مستندات رسمی، بعد جست‌وجوی وب با متن دقیق خطا و در آخر انجمن‌ها.',
      hints: ['رفتار درست را کجا می‌نویسند؟', 'انجمن آخرین جایی است که سر می‌زنی.'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'می‌خواهی کدی را که به یک سرویس وصل می‌شود در انجمن بگذاری. با کلید دسترسی چه می‌کنی و چرا؟',
      tests: [],
      keywords: ['کلید', 'حذف', 'عمومی'],
      criteria: ['کلید واقعی حذف می‌شود', 'دلیل امنیتی گفته می‌شود'],
      solution: 'کلید واقعی را حذف می‌کنم و جایش یک جای‌نگهدار مثل YOUR_API_KEY می‌گذارم، چون اطلاعات محرمانه نباید عمومی شود.',
      hints: ['این مقدار یک رمز است.', 'در نمونه فقط شکل کلید می‌ماند، نه خودش.'],
    },
    {
      id: 'c',
      kind: 'ordering',
      prompt:
        'یک پیام خطا سه بخش دارد: فایل و شماره‌ی خط (Location)، توضیح خطا (Message)، نوع خطا (Type). این سه را به ترتیبی که در خودِ پیام ظاهر می‌شوند بنویس. واژه‌ها را با فاصله بنویس.',
      tests: [],
      order: ['Type', 'Message', 'Location'],
      criteria: ['ترتیب Type، سپس Message، سپس Location'],
      solution: 'Type Message Location',
      hints: ['پیام با TypeError یا ReferenceError شروع می‌شود.', 'مسیر فایل در انتهای پیام است.'],
    },
  ],
  allowed_concepts: [...C1L3],
};

const documentLab: LessonLab = {
  lesson_id: 'programming-foundations-c3-l2',
  intro: 'حالا خودت سند کامل و متن را می‌نویسی. آزمون‌ها ساختار را می‌سنجند، پس نام تگ‌ها و ویژگی‌های لازم را دقیق بنویس.',
  worked_example: {
    title: 'مثال حل‌شده: تأکید معنایی داخل پاراگراف',
    body: 'مسئله: در جمله‌ی «قیمت فقط تا جمعه کاهش دارد» می‌خواهی روی «فقط تا جمعه» تأکید کنی. حل: کل جمله را در یک p بگذار و بخش مورد تأکید را با عنصر تأکید قوی احاطه کن (strong). برای تأکید ملایم‌تر از عنصر تأکید ملایم استفاده کن (em). هر دو باید داخل همان پاراگراف باز و بسته شوند، نه بعد از آن.',
    code: { language: 'html', code: '<p>قیمت <strong>فقط تا جمعه</strong> کاهش دارد.</p>' },
  },
  main: htmlTask(
    'main',
    'یک سند کامل HTML بنویس: خط doctype، ریشه‌ی html با lang="fa" و dir="rtl"، سر با meta charset برابر UTF-8 و یک title، و بدنه با یک h1 و یک پاراگراف.',
    [
      { name: 'اعلام نوع سند', code: String.raw`assert.match(sol.html, /<!DOCTYPE html>/i);` },
      {
        name: 'ریشه با زبان و جهت فارسی',
        code: String.raw`assert.ok(/<html[^>]*lang="fa"[^>]*dir="rtl"[^>]*>/.test(sol.html) || /<html[^>]*dir="rtl"[^>]*lang="fa"[^>]*>/.test(sol.html));`,
      },
      { name: 'کدگذاری UTF-8', code: String.raw`assert.match(sol.html, /<meta[^>]*charset="UTF-8"[^>]*>/i);` },
      { name: 'عنوان صفحه', code: String.raw`assert.match(sol.html, /<title>[^<]+<\/title>/);` },
      {
        name: 'سرتیتر و پاراگراف در بدنه',
        code: String.raw`assert.match(sol.html, /<body[^>]*>[\s\S]*<h1[^>]*>[^<]+<\/h1>[\s\S]*<p[^>]*>[^<]+<\/p>[\s\S]*<\/body>/);`,
      },
    ],
    '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>کتاب‌فروشی</title>\n</head>\n<body>\n  <h1>کتاب‌فروشی</h1>\n  <p>فهرست کتاب‌ها به‌زودی می‌آید.</p>\n</body>\n</html>\n',
    ['ترتیب را از اعلام نوع سند شروع کن.', 'کدگذاری و عنوان در سر می‌آیند و هر چیزی که دیده می‌شود در بدنه.', 'meta charset باید UTF-8 باشد و dir="rtl" کنار lang="fa" روی html بیاید.'],
    ['doctype نوشته شده', 'html با lang="fa" و dir="rtl"', 'meta charset برابر UTF-8 و یک title در سر', 'h1 و پاراگراف داخل body'],
  ),
  variants: [
    htmlTask(
      'a',
      'یک ساختار سرتیتر سطح‌بندی‌شده بنویس: یک h1، دست‌کم دو h2 و یک h3 که بعد از یکی از h2 ها بیاید. هیچ h4 یا پایین‌تری ننویس.',
      [
        { name: 'سرتیتر اصلی h1', code: String.raw`assert.match(sol.html, /<h1[^>]*>[^<]+<\/h1>/);` },
        { name: 'دست‌کم دو h2', code: String.raw`assert.ok((sol.html.match(/<h2[^>]*>[^<]+<\/h2>/g) ?? []).length >= 2);` },
        { name: 'h3 بعد از یک h2', code: String.raw`assert.match(sol.html, /<h2[^>]*>[^<]+<\/h2>[\s\S]*<h3[^>]*>[^<]+<\/h3>/);` },
        { name: 'بدون پرش به h4 و پایین‌تر', code: String.raw`assert.ok(!/<h[4-6][\s>]/.test(sol.html));` },
      ],
      '<h1>راهنمای فروشگاه</h1>\n<h2>محصولات</h2>\n<p>سه دسته داریم.</p>\n<h2>پرداخت</h2>\n<h3>کارت بانکی</h3>\n<p>پرداخت آنلاین است.</p>\n',
      ['سطح‌ها را بدون پرش پایین برو.', 'محصولات و پرداخت هم‌سطح‌اند، پس هر دو h2 هستند.', 'h3 باید زیرمجموعه‌ی یکی از h2 ها باشد.'],
      ['یک h1', 'دست‌کم دو h2', 'h3 بعد از h2 و بدون h4'],
    ),
    htmlTask(
      'b',
      'یک پاراگراف بنویس که داخلش هم تأکید قوی (strong) و هم تأکید ملایم (em) باشد؛ هر دو باید داخل همان پاراگراف باشند.',
      [
        {
          name: 'تأکید قوی و ملایم داخل یک پاراگراف',
          code: String.raw`const p = sol.html.match(/<p[^>]*>([\s\S]*?)<\/p>/);
assert.ok(p !== null);
assert.match(p[1], /<strong>[^<]+<\/strong>/);
assert.match(p[1], /<em>[^<]+<\/em>/);`,
        },
      ],
      '<p>سفارش <strong>تا ساعت ۱۲</strong> ثبت می‌شود و <em>ارسال</em> فردا است.</p>\n',
      ['هر دو عنصر را داخل p باز و بسته کن.', 'strong برای تأکید قوی و em برای تأکید ملایم است.'],
      ['strong داخل p', 'em داخل p'],
    ),
    htmlTask(
      'c',
      'یک سند بنویس که عنوان تب آن کلمه‌ی «کتاب» را داشته باشد و در بدنه یک h1 و یک پاراگراف داشته باشد که داخل همان پاراگراف هم تأکید قوی (strong) و هم تأکید ملایم (em) باشد.',
      [
        { name: 'عنوان شامل کتاب', code: String.raw`assert.match(sol.html, /<title>[^<]*کتاب[^<]*<\/title>/);` },
        {
          name: 'سرتیتر اصلی داخل بدنه',
          code: String.raw`assert.match(sol.html, /<body[^>]*>[\s\S]*<h1[^>]*>[^<]+<\/h1>[\s\S]*<\/body>/);`,
        },
        {
          name: 'تأکید قوی و ملایم در پاراگراف بدنه',
          code: String.raw`const body = sol.html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
assert.ok(body !== null);
const p = body[1].match(/<p[^>]*>([\s\S]*?)<\/p>/);
assert.ok(p !== null);
assert.match(p[1], /<strong>[^<]+<\/strong>/);
assert.match(p[1], /<em>[^<]+<\/em>/);`,
        },
      ],
      '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>کتاب‌فروشی</title>\n</head>\n<body>\n  <h1>کتاب‌های تازه</h1>\n  <p>ارسال <strong>فقط تا جمعه</strong> رایگان است و <em>پرداخت</em> در محل ممکن است.</p>\n</body>\n</html>\n',
      ['عنوان در سر و داخل title نوشته می‌شود.', 'هر دو عنصر تأکید را داخل همان پاراگراف باز و بسته کن.'],
      ['title شامل کتاب', 'h1 داخل body', 'strong و em داخل یک p'],
    ),
  ],
  allowed_concepts: [...C3L2],
};

const terminalLab: LessonLab = {
  lesson_id: 'programming-foundations-c2-l1',
  intro: 'در ترمینال هر دستور در یک پوشه‌ی جاری اجرا می‌شود و ترتیب کار مهم است. اینجا یک نشست کوتاه و چند قاعده‌ی مسیر را تمرین می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: نوشتن خروجی در فایل',
    body: 'مسئله: می‌خواهی فهرست فایل‌های پوشه را ذخیره کنی، بعد یک پوشه بسازی و فهرست کامل‌تر را داشته باشی. حل: اول فهرست را با یک علامت در فایل بنویس؛ این کار فایل را از نو می‌سازد. بعد پوشه را بساز. بعد دوباره فهرست بگیر و با دو علامت به انتهای همان فایل اضافه کن. در آخر محتوای فایل را بخوان. اگر جای دو علامت یک علامت می‌گذاشتی، فهرست اول پاک می‌شد.',
    code: { language: 'bash', code: 'ls > files.txt\nmkdir css\nls >> files.txt\ncat files.txt' },
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'می‌خواهی در مسیر درست پوشه‌ی تازه‌ای بسازی، داخلش بروی و مطمئن شوی خالی است. چهار دستور را به ترتیب بنویس: دیدن محتوای پوشه (ls)، ورود به پوشه (cd)، دیدن مسیر جاری (pwd)، ساختن پوشه (mkdir). نام دستورها را با فاصله پشت سر هم بنویس.',
    tests: [],
    order: ['pwd', 'mkdir', 'cd', 'ls'],
    criteria: ['ترتیب pwd، سپس mkdir، سپس cd و در آخر ls'],
    solution: 'pwd mkdir cd ls',
    hints: [
      'پیش از ساختن هر چیزی باید بدانی در کدام پوشه هستی.',
      'تا پوشه ساخته نشود، ورود به آن ممکن نیست.',
      'دیدن محتوای پوشه بعد از ورود به آن معنا دارد.',
    ],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'فرق مسیر مطلق و مسیر نسبی را با یک مثال بگو.',
      tests: [],
      keywords: ['مطلق', 'نسبی', 'جاری'],
      criteria: ['مسیر مطلق را از ریشه می‌داند', 'مسیر نسبی را نسبت به پوشه‌ی جاری می‌داند'],
      solution:
        'مسیر مطلق از ریشه‌ی فایل‌سیستم شروع می‌شود، مثل /home/ali/projects؛ مسیر نسبی از پوشه‌ی جاری ساخته می‌شود، مثل css/style.css.',
      hints: ['یکی از بالا شروع می‌شود، یکی از همین‌جا.', 'علامت دو نقطه در مسیر نسبی به چه چیزی اشاره می‌کند؟'],
    },
    {
      id: 'b',
      kind: 'ordering',
      prompt:
        'می‌خواهی یک اسکریپت بسازی و نتیجه‌اش را ببینی. سه قدم را به ترتیب بنویس: دیدن خروجی (خروجی)، اجرای فایل (اجرا)، نوشتن دستورها در یک فایل (نوشتن). واژه‌ها را با فاصله بنویس.',
      tests: [],
      order: ['نوشتن', 'اجرا', 'خروجی'],
      criteria: ['ترتیب نوشتن، سپس اجرا، سپس خروجی'],
      solution: 'نوشتن اجرا خروجی',
      hints: ['تا فایل نوشته نشود، چیزی برای اجرا نیست.', 'خروجی از اجرای فایل می‌آید.'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt: 'چرا حذف در خط فرمان خطرناک‌تر از حذف در رابط گرافیکی است و پیش از حذف چه می‌کنی؟',
      tests: [],
      keywords: ['سطل', 'بازگشت', 'بررسی'],
      criteria: ['نبودن سطل بازیافت را می‌گوید', 'بررسی مسیر پیش از حذف را می‌گوید'],
      solution:
        'چون فایل به سطل بازیافت نمی‌رود و حذف بازگشت‌ناپذیر است؛ پیش از حذف، مسیر جاری و محتوای پوشه را با ls بررسی می‌کنم.',
      hints: ['در رابط گرافیکی فایل کجا می‌رود؟', 'کدام دستور محتوای پوشه را نشان می‌دهد؟'],
    },
  ],
  allowed_concepts: [...C2L1],
};

const toolsLab: LessonLab = {
  lesson_id: 'programming-foundations-c2-l2',
  intro: 'نصب بدون بررسی، عیب‌یابی را سخت می‌کند. اینجا ترتیب نصب و بررسی و تنظیم را تمرین می‌کنی و یاد می‌گیری هر پیام خطا مربوط به کدام مرحله است.',
  worked_example: {
    title: 'مثال حل‌شده: ابزاری که در ترمینال پیدا نمی‌شود',
    body: 'مسئله: ویرایشگر را نصب کرده‌ای اما دستور آن با پرچم نسخه پاسخ نمی‌دهد. حل: اول پنجره‌ی ترمینال را ببند و دوباره باز کن؛ متغیرهای محیطی فقط در پنجره‌ی تازه خوانده می‌شوند. اگر باز هم پاسخ نداد، نصب را از مسیر رسمی تکرار کن و مطمئن شو مسیر نصب در مسیر جست‌وجوی سیستم قرار می‌گیرد. در پایان یک بار دیگر پرچم نسخه را اجرا کن؛ پاسخ با شماره‌ی نسخه یعنی نصب کامل است.',
    code: { language: 'bash', code: 'git --version    # git version 2.45.2\nnpm --version    # 10.8.1' },
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'یک ابزار تازه را می‌خواهی راه بیندازی: در پایان باید اولین دستور واقعی‌ات را با آن اجرا کنی و ببینی جواب می‌دهد. سه گام را به ترتیب واقعی کار بنویس: بررسی نسخه (بررسی)، اجرای اولین دستور (اجرا)، نصب خودِ ابزار (نصب). واژه‌ها را با فاصله بنویس.',
    tests: [],
    order: ['نصب', 'بررسی', 'اجرا'],
    criteria: ['ترتیب نصب، سپس بررسی نسخه، سپس اجرای اولین دستور'],
    solution: 'نصب بررسی اجرا',
    hints: ['نسخه‌ی چیزی را که هنوز نصب نشده نمی‌شود خواند.', 'تا نسخه‌ی درست تأیید نشود، اجرای دستور واقعی معنا ندارد.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'بعد از نصب یک ابزار چطور مطمئن می‌شوی کار می‌کند، و اگر پاسخ نداد اولین کارت چیست؟',
      tests: [],
      keywords: ['نسخه', 'مسیر', 'ترمینال'],
      criteria: ['بررسی نسخه را می‌گوید', 'احتمال نبودن در مسیر جست‌وجو یا ترمینال قدیمی را می‌گوید'],
      solution:
        'با پرچم نسخه صدایش می‌زنم؛ اگر پاسخ نداد، اول ترمینال را می‌بندم و باز می‌کنم و بعد بررسی می‌کنم که مسیر نصب در فهرست جست‌وجو باشد.',
      hints: ['هر ابزار یک پرچم برای نشان دادن شماره‌ی نسخه دارد.', 'متغیرهای محیطی در پنجره‌ی قدیمی به‌روز نمی‌شوند.'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'گیت پیش از اولین ثبت چه چیزی می‌خواهد و چرا؟',
      tests: [],
      keywords: ['نام', 'ایمیل', 'شناسه'],
      criteria: ['نام و ایمیل را می‌گوید', 'دلیل نیاز به شناسه‌ی نویسنده را می‌گوید'],
      solution: 'نام و ایمیل می‌خواهد، چون هر ثبت باید شناسه‌ی نویسنده داشته باشد و بدون آن ثبت انجام نمی‌شود.',
      hints: ['این اطلاعات در تنظیمات سراسری گیت ذخیره می‌شود.', 'هر ثبت باید بداند کار چه کسی بوده.'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt: 'چرا داشتن چند نسخه از یک ابزار مشکل‌ساز است و چطور تشخیص می‌دهی کدام نسخه اجرا می‌شود؟',
      tests: [],
      keywords: ['نسخه', 'مسیر', 'اجرا'],
      criteria: ['خطای نامرتبط با کد را توضیح می‌دهد', 'بررسی مسیر واقعی برنامه را می‌گوید'],
      solution:
        'چون ممکن است نسخه‌ی اشتباه اجرا شود و خطایی بدهد که به کد من ربطی ندارد؛ مسیر واقعی برنامه را بررسی می‌کنم تا ببینم کدام نسخه اجرا می‌شود.',
      hints: ['خطا از جایی می‌آید که انتظارش را نداری.', 'نام دستور همیشه همان فایلی نیست که فکر می‌کنی.'],
    },
  ],
  allowed_concepts: [...C2L2],
};

const linuxLab: LessonLab = {
  lesson_id: 'programming-foundations-c2-l3',
  intro: 'کار در محیط لینوکس با به‌روزرسانی فهرست بسته‌ها شروع می‌شود و با پیام‌های مجوز ادامه پیدا می‌کند. اینجا ترتیب کار و سه راه اجرای لینوکس را تمرین می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: نصب دو بسته و بررسی نتیجه',
    body: 'مسئله: می‌خواهی روی محیط لینوکس تازه دو ابزار را نصب کنی و مطمئن شوی کار می‌کنند. حل: اول فهرست بسته‌ها را به‌روز کن تا نسخه‌های تازه در دسترس باشند. بعد هر دو بسته را در یک دستور نصب کن. بعد برای هر ابزار پرچم نسخه را اجرا کن. اگر یکی از دو دستور پاسخ نداد، نصب همان بسته را جدا بررسی کن؛ نصب گروهی، پیام خطا را پنهان می‌کند.',
    code: { language: 'bash', code: 'sudo apt update\nsudo apt install git curl\ngit --version    # git version 2.43.0\ncurl --version   # curl 8.5.0' },
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'در محیط لینوکس تازه می‌خواهی یک بسته را آماده کنی. سه قدم را به ترتیب واقعی کار بنویس: نصب بسته (install)، بررسی اینکه نصب شده (check)، به‌روزرسانی فهرست بسته‌ها (update). واژه‌ها را با فاصله بنویس.',
    tests: [],
    order: ['update', 'install', 'check'],
    criteria: ['ترتیب update، سپس install، سپس check'],
    solution: 'update install check',
    hints: ['بدون فهرست تازه، مدیر بسته نسخه‌ی قدیمی می‌آورد.', 'بررسی بعد از نصب معنا دارد.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'سه راه اجرای لینوکس روی ویندوز را بنویس و بگو کدام سبک‌تر است و چرا.',
      tests: [],
      keywords: ['زیرسیستم', 'سبک', 'مجازی'],
      criteria: ['سه راه را نام می‌برد', 'زیرسیستم را سبک‌تر می‌داند'],
      solution:
        'زیرسیستم ویندوز، ماشین مجازی و نصب دوگانه؛ زیرسیستم سبک‌ترین است چون راه‌اندازی مجدد لازم ندارد و کل یک سیستم‌عامل جدا را اجرا نمی‌کند.',
      hints: ['یکی از این سه راه فقط بخشی از سیستم را اجرا می‌کند.', 'کدام گزینه راه‌اندازی مجدد لازم ندارد؟'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'پیام «اجازه رد شد» هنگام اجرای یک اسکریپت یعنی چه و چه می‌کنی؟',
      tests: [],
      keywords: ['مجوز', 'اجرا', 'chmod'],
      criteria: ['نبودن مجوز اجرا را می‌گوید', 'راه اصلاح مجوز را می‌گوید'],
      solution: 'یعنی فایل مجوز اجرا ندارد؛ با chmod +x آن را می‌دهم و دوباره اجرا می‌کنم.',
      hints: ['این پیام خرابی نصب نیست.', 'با ls -l می‌توانی مجوزها را ببینی.'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt: 'در زیرسیستم ویندوز، فایل‌های پروژه را کجا نگه می‌داری و چرا در پوشه‌ی ویندوز نه؟',
      tests: [],
      keywords: ['لینوکس', 'کند', 'ویندوز'],
      criteria: ['فایل‌سیستم لینوکس را انتخاب می‌کند', 'دلیل کندی دسترسی به فایل‌های ویندوز را می‌گوید'],
      solution:
        'در فایل‌سیستم لینوکس و در پوشه‌ی خانه؛ چون دسترسی به فایل‌های ویندوز از داخل لینوکس کند است و بعضی ابزارها با آن مشکل پیدا می‌کنند.',
      hints: ['سرعت خواندن و نوشتن در دو فایل‌سیستم یکسان نیست.', 'پوشه‌ی خانه‌ی کاربر جای اصلی کار است.'],
    },
  ],
  allowed_concepts: [...C2L3],
};

const linksLab: LessonLab = {
  lesson_id: 'programming-foundations-c3-l3',
  intro: 'لینک، تصویر و فهرست صفحه را به بقیه‌ی سایت وصل می‌کنند. اینجا هر سه را می‌نویسی و آزمون‌ها نشانی، متن جانشین و ساختار فهرست را می‌سنجند.',
  worked_example: {
    title: 'مثال حل‌شده: پیمایش به بخشی از همان صفحه',
    body: 'مسئله: صفحه‌ی بلندی داری و می‌خواهی لینک بالای صفحه کاربر را به بخش «نظرات» ببرد. حل: اول به سرتیتر بخش مقصد یک شناسه بده. بعد لینکی بنویس که نشانی‌اش با علامت هش و همان شناسه شروع شود. متن لینک خودِ بخش را نام ببرد تا مقصد روشن باشد.',
    code: { language: 'html', code: '<a href="#comments">نظرات</a>\n\n<h2 id="comments">نظرات خوانندگان</h2>' },
  },
  main: htmlTask(
    'main',
    'یک صفحه‌ی کوچک معرفی بنویس: یک لینک داخلی به /about با متنی دست‌کم دو کلمه‌ای، یک لینک بیرونی به https://example.com/docs، یک تصویر chart.png با متن جانشین دست‌کم ده نویسه، و یک فهرست مرتب ol با دست‌کم دو آیتم.',
    [
      {
        name: 'لینک داخلی با متن توصیفی',
        code: String.raw`const inner = sol.html.match(/<a[^>]*href="\/about"[^>]*>([^<]*)<\/a>/);
assert.ok(inner !== null, 'لینک داخلی به /about پیدا نشد');
assert.ok(inner[1].trim().split(/\s+/).length >= 2, 'متن لینک باید دست‌کم دو کلمه باشد');`,
      },
      {
        name: 'لینک بیرونی با نشانی کامل',
        code: String.raw`assert.match(sol.html, /<a[^>]*href="https:\/\/example\.com\/docs"[^>]*>[^<]+<\/a>/, 'لینک بیرونی پیدا نشد');`,
      },
      {
        name: 'تصویر با متن جانشین',
        code: String.raw`const imgs = sol.html.match(/<img[^>]*>/g) || [];
const target = imgs.find((t) => /src="chart\.png"/.test(t));
assert.ok(target !== undefined, 'تصویر chart.png پیدا نشد');
const alt = target.match(/alt="([^"]*)"/);
assert.ok(alt !== null && alt[1].trim().length >= 10, 'متن جانشین باید دست‌کم ده نویسه باشد و هدف تصویر را بگوید');`,
      },
      {
        name: 'فهرست مرتب با دو آیتم',
        code: String.raw`const ol = sol.html.match(/<ol[^>]*>([\s\S]*?)<\/ol>/);
assert.ok(ol !== null, 'فهرست مرتب پیدا نشد');
assert.ok((ol[1].match(/<li[^>]*>[^<]+<\/li>/g) ?? []).length >= 2, 'ol باید دست‌کم دو آیتم داشته باشد');`,
      },
    ],
    '<h1>معرفی ما</h1>\n<p>برای آشنایی بیشتر <a href="/about">درباره‌ی ما بخوانید</a>.</p>\n<p>مستندات کامل در <a href="https://example.com/docs">مستندات رسمی</a> است.</p>\n<img src="chart.png" alt="نمودار رشد فروش سه ماه گذشته">\n<ol>\n  <li>ثبت‌نام</li>\n  <li>انتخاب دوره</li>\n</ol>\n',
    [
      'نشانی داخلی نسبی می‌ماند و نشانی بیرونی را با پروتکل کامل بنویس.',
      'متن جانشین هدف تصویر را می‌گوید، نه نام فایل را.',
      'هر آیتم فهرست داخل یک تگ li می‌آید.',
    ],
    [
      'لینک داخلی به /about با متن دو کلمه‌ای',
      'لینک بیرونی با نشانی کامل',
      'تصویر chart.png با متن جانشین ده نویسه‌ای',
      'ol با دست‌کم دو li',
    ],
  ),
  variants: [
    htmlTask(
      'a',
      'لینکی با متن «نظرات» بنویس که کاربر را به بخش نظرات همان صفحه ببرد؛ به بخش مقصد شناسه‌ی comments بده.',
      [
        {
          name: 'لینک با نشانی هش',
          code: String.raw`assert.match(sol.html, /<a[^>]*href="#comments"[^>]*>نظرات<\/a>/, 'لینک به #comments پیدا نشد');`,
        },
        {
          name: 'شناسه روی عنصر مقصد',
          code: String.raw`assert.match(sol.html, /id="comments"/, 'شناسه comments پیدا نشد');`,
        },
      ],
      '<p><a href="#comments">نظرات</a></p>\n\n<h2 id="comments">نظرات</h2>\n',
      ['مقصدِ نشانی هش باید یک شناسه داشته باشد.', 'نام شناسه باید همان چیزی باشد که بعد از # آمده.'],
      ['href برابر #comments با متن نظرات', 'عنصری با id برابر comments'],
    ),
    htmlTask(
      'b',
      'مواد اولیه‌ی کیک را در یک فهرست نامرتب با دست‌کم سه آیتم بنویس؛ هر آیتم باید فرزند مستقیم فهرست باشد.',
      [
        {
          name: 'سه آیتم داخل ul',
          code: String.raw`const ul = sol.html.match(/<ul[^>]*>([\s\S]*?)<\/ul>/);
assert.ok(ul !== null, 'فهرست نامرتب پیدا نشد');
const inside = (ul[1].match(/<li[\s>]/g) ?? []).length;
assert.ok(inside >= 3, 'ul باید دست‌کم سه آیتم داشته باشد');
const total = (sol.html.match(/<li[\s>]/g) ?? []).length;
assert.ok(total === inside, 'همه‌ی آیتم‌ها باید داخل فهرست باشند');`,
        },
      ],
      '<ul>\n  <li>آرد</li>\n  <li>شکر</li>\n  <li>تخم‌مرغ</li>\n</ul>\n',
      ['مواد اولیه ترتیب ندارند، پس فهرست نامرتب درست است.', 'li را بین تگ باز و بسته‌ی ul بنویس.'],
      ['ul با دست‌کم سه li', 'هیچ li ای بیرون از فهرست نیست'],
    ),
    htmlTask(
      'c',
      'تصویر لوگوی logo.png را به‌عنوان عنصر تزئینی با متن جانشین خالی بگذار و زیرش لینکی به /contact با متنی دست‌کم دو کلمه‌ای بنویس.',
      [
        {
          name: 'لوگو با متن جانشین خالی',
          code: String.raw`const imgs = sol.html.match(/<img[^>]*>/g) || [];
const logo = imgs.find((t) => /src="logo\.png"/.test(t));
assert.ok(logo !== undefined, 'تصویر logo.png پیدا نشد');
assert.ok(/\balt\s*=\s*""/.test(logo), 'متن جانشین لوگو باید خالی باشد');`,
        },
        {
          name: 'لینک تماس با متن توصیفی',
          code: String.raw`const m = sol.html.match(/<a[^>]*href="\/contact"[^>]*>([^<]*)<\/a>/);
assert.ok(m !== null, 'لینک به /contact پیدا نشد');
assert.ok(m[1].trim().split(/\s+/).length >= 2, 'متن لینک باید دست‌کم دو کلمه باشد');`,
        },
      ],
      '<img src="logo.png" alt="">\n<p><a href="/contact">تماس با ما</a></p>\n',
      ['عنصر تزئینی متن جانشین خالی دارد تا صفحه‌خوان آن را نادیده بگیرد.', 'متن لینک باید خودِ مقصد را توصیف کند.'],
      ['img با src برابر logo.png و alt خالی', 'لینک به /contact با متن دو کلمه‌ای'],
    ),
  ],
  allowed_concepts: [...C3L3],
};

const selectorLab: LessonLab = {
  lesson_id: 'programming-foundations-c4-l1',
  intro: 'قاعده‌ی CSS از انتخابگر و اعلان‌ها ساخته می‌شود. اینجا قاعده می‌نویسی و انتخابگر نوع، کلاس و شناسه را تمرین می‌کنی؛ آزمون‌ها بلوک style را می‌خوانند و مقدار هر اعلان را جداگانه بررسی می‌کنند.',
  worked_example: {
    title: 'مثال حل‌شده: اولین بلوک style',
    body: 'مسئله: می‌خواهی رنگ متن همه‌ی پاراگراف‌های هشدار را در همان فایل HTML عوض کنی. حل: در سر سند تگ style را باز و ببند. قاعده را با انتخابگر کلاس شروع کن، یعنی نقطه را قبل از نام کلاس بگذار. داخل آکولاد یک اعلان با ویژگی color و یک مقدار معتبر بنویس و با نقطه‌ویرگول تمام کن.',
    code: { language: 'html', code: '<style>\n  .warn { color: #900; }\n</style>' },
  },
  main: htmlTask(
    'main',
    'صفحه‌ای با یک h1 و دست‌کم دو پاراگراف با کلاس note بنویس و در یک بلوک style دو قاعده بگذار: رنگ متن همه‌ی h1 ها برابر #1a1a1a و رنگ متن همه‌ی عناصر کلاس note برابر #b00.',
    [
      {
        name: 'بلوک style در سند',
        code: String.raw`assert.match(sol.html, /<style[^>]*>[\s\S]+?<\/style>/, 'بلوک style پیدا نشد');`,
      },
      cssCheck(
        'قاعده‌ی نوع h1 با رنگ درست',
        String.raw`assert.ok(ruleFor('h1') !== null, 'قاعده‌ای با انتخابگر h1 پیدا نشد');
assert.equal(valueFor('h1', 'color'), '#1a1a1a', 'رنگ متن h1 باید #1a1a1a باشد');`,
      ),
      cssCheck(
        'قاعده‌ی کلاس note با رنگ درست',
        String.raw`assert.ok(ruleFor('.note') !== null, 'قاعده‌ای با انتخابگر .note پیدا نشد');
assert.equal(valueFor('.note', 'color'), '#b00', 'رنگ متن کلاس note باید #b00 باشد');`,
      ),
      {
        name: 'نشانه‌های صفحه',
        code: String.raw`assert.match(sol.html, /<h1[^>]*>[^<]+<\/h1>/, 'سرتیتر h1 پیدا نشد');
assert.ok((sol.html.match(/class="note"/g) ?? []).length >= 2, 'دست‌کم دو عنصر با کلاس note لازم است');`,
      },
    ],
    '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>یادداشت‌ها</title>\n  <style>\n    h1 { color: #1a1a1a; }\n    .note { color: #b00; }\n  </style>\n</head>\n<body>\n  <h1>یادداشت‌های امروز</h1>\n  <p class="note">جلسه ساعت ده شروع می‌شود.</p>\n  <p class="note">پروژه تا جمعه بسته می‌شود.</p>\n</body>\n</html>\n',
    [
      'انتخابگر نوع همان نام عنصر است و کلاس با نقطه شروع می‌شود.',
      'هر اعلان با نقطه‌ویرگول تمام می‌شود وگرنه اعلان بعدی هم خراب می‌شود.',
      'بلوک style داخل سر سند می‌آید.',
    ],
    ['بلوک style با دو قاعده', 'h1 با رنگ #1a1a1a', 'قاعده‌ی .note با رنگ #b00', 'یک h1 و دو عنصر با کلاس note'],
  ),
  variants: [
    htmlTask(
      'a',
      'صفحه‌ای با یک سرتیتر h1 بنویس که id برابر header دارد، و در بلوک style با انتخابگر #header اندازه‌ی فونت آن را 1.5rem کن.',
      [
        cssCheck(
          'قاعده‌ی انتخابگر شناسه',
          String.raw`assert.ok(ruleFor('#header') !== null, 'قاعده‌ای با انتخابگر #header پیدا نشد');
assert.equal(valueFor('#header', 'font-size'), '1.5rem', 'اندازه‌ی فونت باید 1.5rem باشد');`,
        ),
        {
          name: 'شناسه روی سرتیتر',
          code: String.raw`assert.match(sol.html, /<h1[^>]*id="header"[^>]*>/, 'h1 با id برابر header پیدا نشد');`,
        },
      ],
      '<style>\n  #header { font-size: 1.5rem; }\n</style>\n<h1 id="header">تیتر اصلی</h1>\n',
      ['شناسه با # شروع می‌شود و باید همان id عنصر باشد.', 'اندازه‌ی فونت را بدون حذف واحد بنویس.'],
      ['قاعده‌ای با انتخابگر #header و مقدار 1.5rem', 'h1 با id برابر header'],
    ),
    htmlTask(
      'b',
      'دو پاراگراف بنویس و با انتخابگرِ نوع، یعنی نام خودِ عنصر، رنگ متن همه‌ی پاراگراف‌ها را #333 کن.',
      [
        cssCheck(
          'قاعده‌ی نوع p',
          String.raw`assert.ok(ruleFor('p') !== null, 'قاعده‌ای با انتخابگر p پیدا نشد');
assert.equal(valueFor('p', 'color'), '#333', 'رنگ متن p باید #333 باشد');`,
        ),
        {
          name: 'دو پاراگراف',
          code: String.raw`assert.ok((sol.html.match(/<p[\s>]/g) ?? []).length >= 2, 'دست‌کم دو پاراگراف لازم است');`,
        },
      ],
      '<style>\n  p { color: #333; }\n</style>\n<p>پاراگراف اول</p>\n<p>پاراگراف دوم</p>\n',
      ['نام عنصر خودش انتخابگر نوع است؛ نقطه لازم نیست.', 'یک قاعده کافی است و روی هر دو اثر می‌گذارد.'],
      ['قاعده‌ای با انتخابگر p و رنگ #333', 'دست‌کم دو p در سند'],
    ),
    htmlTask(
      'c',
      'یک عنصر با کلاس box بنویس و در یک قاعده‌ی .box سه اعلان بگذار: رنگ متن #333، اندازه‌ی فونت 1.5rem و فاصله‌ی داخلی 8px.',
      [
        cssCheck('قاعده‌ی کلاس box', String.raw`assert.ok(ruleFor('.box') !== null, 'قاعده‌ای با انتخابگر .box پیدا نشد');`),
        cssCheck('اعلان رنگ', String.raw`assert.equal(valueFor('.box', 'color'), '#333', 'رنگ متن باید #333 باشد');`),
        cssCheck('اعلان اندازه‌ی فونت', String.raw`assert.equal(valueFor('.box', 'font-size'), '1.5rem', 'اندازه‌ی فونت باید 1.5rem باشد');`),
        cssCheck('اعلان فاصله‌ی داخلی', String.raw`assert.equal(valueFor('.box', 'padding'), '8px', 'فاصله‌ی داخلی باید 8px باشد');`),
        {
          name: 'عنصر با کلاس box',
          code: String.raw`assert.match(sol.html, /class="box"/, 'عنصری با کلاس box پیدا نشد');`,
        },
      ],
      '<style>\n  .box { color: #333; font-size: 1.5rem; padding: 8px; }\n</style>\n<p class="box">کادر نمونه</p>\n',
      [
        'هر اعلان با دو نقطه جدا می‌شود و با نقطه‌ویرگول تمام می‌شود.',
        'اگر نقطه‌ویرگول وسط کار جا بیفتد، اعلان بعدی هم نادیده گرفته می‌شود.',
        'هر سه اعلان داخل همان آکولاد اول است.',
      ],
      ['قاعده‌ی .box با color برابر #333', 'font-size برابر 1.5rem', 'padding برابر 8px', 'عنصری با کلاس box'],
    ),
  ],
  allowed_concepts: [...C4L1],
};

const cascadeLab: LessonLab = {
  lesson_id: 'programming-foundations-c4-l2',
  intro: 'وقتی چند قاعده یک ویژگی را می‌خواهند، آبشار برنده را انتخاب می‌کند. اینجا برنده را با وزن انتخابگر، ترتیب ظهور و وراثت می‌سازی و آزمون‌ها همان محاسبه را انجام می‌دهند.',
  worked_example: {
    title: 'مثال حل‌شده: دو قاعده‌ی هم‌وزن',
    body: 'مسئله: برای یک کلاس دو قاعده‌ی رنگ نوشته‌ای و نمی‌دانی کدام اعمال می‌شود. حل: اول منبع و اهمیت هر دو یکسان است. بعد ویژگی انتخابگر: هر دو یک کلاس‌اند پس وزنشان برابر است. در مرحله‌ی آخر ترتیب ظهور تصمیم می‌گیرد و قاعده‌ای که دیرتر آمده برنده است؛ پس رنگ دوم اعمال می‌شود. اگر برنده را نمی‌خواهی، همان قاعده‌ی اول را اصلاح کن، نه اینکه سومی اضافه کنی.',
    code: { language: 'html', code: '<style>\n  .link { color: #333; }\n  .link { color: #b00; }\n</style>' },
  },
  main: htmlTask(
    'main',
    'یک پاراگراف بنویس که هم کلاس note داشته باشد هم id برابر main. در بلوک style سه قاعده با سه رنگ متفاوت بگذار: یکی برای همه‌ی پاراگراف‌ها، یکی برای کلاس note و یکی برای شناسه main؛ طوری که شناسه برنده‌ی نهایی باشد.',
    [
      cssCheck(
        'سه قاعده با انتخابگرهای درست',
        String.raw`assert.ok(ruleFor('p') !== null, 'قاعده‌ای برای p پیدا نشد');
assert.ok(ruleFor('.note') !== null, 'قاعده‌ای برای .note پیدا نشد');
assert.ok(ruleFor('#main') !== null, 'قاعده‌ای برای #main پیدا نشد');`,
      ),
      cssCheck(
        'سه رنگ متفاوت',
        String.raw`assert.equal(colorValues.length, 3, 'دقیقاً سه اعلان color لازم است');
assert.equal(new Set(colorValues).size, 3, 'سه رنگ باید متفاوت باشند');`,
      ),
      cssCheck(
        'وزن شناسه از کلاس و کلاس از عنصر بیشتر است',
        String.raw`assert.ok(cmpWeight(weight('#main'), weight('.note')) > 0, 'وزن انتخابگر شناسه باید از کلاس بیشتر باشد');
assert.ok(cmpWeight(weight('.note'), weight('p')) > 0, 'وزن انتخابگر کلاس باید از عنصر بیشتر باشد');`,
      ),
      {
        name: 'پاراگراف با کلاس و شناسه',
        code: String.raw`const p = sol.html.match(/<p[^>]*>/);
assert.ok(p !== null, 'پاراگراف پیدا نشد');
assert.ok(/class="note"/.test(p[0]) && /id="main"/.test(p[0]), 'پاراگراف باید هم کلاس note و هم شناسه main داشته باشد');`,
      },
    ],
    '<style>\n  p { color: #333; }\n  .note { color: #b00; }\n  #main { color: #060; }\n</style>\n<p class="note" id="main">این پاراگراف سه قاعده دارد.</p>\n',
    [
      'سه انتخابگر: نام عنصر، نقطه‌ی کلاس و هش شناسه.',
      'سه رنگ باید از هم متمایز باشند تا برنده قابل تشخیص باشد.',
      'ستون اول وزن، یعنی شناسه، همیشه برنده است.',
    ],
    [
      'سه قاعده‌ی p و .note و #main',
      'سه رنگ متفاوت',
      'وزن شناسه بیشتر از کلاس و کلاس بیشتر از عنصر',
      'پاراگراف با کلاس note و شناسه main',
    ],
  ),
  variants: [
    htmlTask(
      'a',
      'رنگ متن صفحه را فقط یک‌جا تعیین کن تا به پاراگراف‌ها برسد: رنگ #333 را روی body بگذار، هیچ قاعده‌ی رنگ دیگری برای پاراگراف ننویس، و دست‌کم یک p در صفحه داشته باش.',
      [
        cssCheck('رنگ روی body', String.raw`assert.equal(valueFor('body', 'color'), '#333', 'قاعده‌ی body باید رنگ #333 بدهد');`),
        cssCheck(
          'فقط همان یک قاعده رنگ دارد',
          String.raw`const colored = rules.filter((r) => r.decls.some((d) => d.prop === 'color'));
assert.equal(colored.length, 1, 'فقط یک قاعده باید رنگ تعیین کند');
assert.ok(colored[0].selectors.includes('body'), 'آن قاعده باید برای body باشد');`,
        ),
        {
          name: 'پاراگراف در صفحه',
          code: String.raw`assert.match(sol.html, /<p[^>]*>[^<]+<\/p>/, 'پاراگرافی در صفحه نیست');`,
        },
      ],
      '<style>\n  body { color: #333; }\n</style>\n<p>این متن رنگش را از بدنه ارث می‌برد.</p>\n',
      ['رنگ متن ویژگی ارثی است و به فرزندان می‌رسد.', 'فاصله و حاشیه ارثی نیستند، پس این ترفند فقط برای رنگ کار می‌کند.'],
      ['قاعده‌ی body با رنگ #333', 'هیچ قاعده‌ی رنگ دیگری نیست', 'دست‌کم یک p در سند'],
    ),
    htmlTask(
      'b',
      'کارتی داخل یک section داری. قاعده‌ی عمومی برای کلاس card با رنگ #333 و قاعده‌ای قوی‌تر برای همان کارت‌های داخل section با رنگ #060 بنویس؛ انتخابگر قوی‌تر را خودت انتخاب کن، بدون پرچم اهمیت.',
      [
        cssCheck('قاعده‌ی عمومی card', String.raw`assert.equal(valueFor('.card', 'color'), '#333', 'قاعده‌ی عمومی .card با رنگ #333 لازم است');`),
        cssCheck(
          'قاعده‌ی قوی‌تر برای کارت داخل section',
          String.raw`const strong = rules.find((r) => r.decls.some((d) => d.prop === 'color' && d.value === '#060'));
assert.ok(strong !== undefined, 'قاعده‌ای با رنگ #060 پیدا نشد');
assert.ok(strong.selectors.some((s) => cmpWeight(weight(s), weight('.card')) > 0), 'وزن انتخابگر باید از .card بیشتر باشد');
assert.ok(strong.selectors.some((s) => /section\s+[^,]*\.card/.test(s)), 'انتخابگر باید کارت داخل section را هدف بگیرد');
assert.ok(!/!important/i.test(style), 'پرچم اهمیت مجاز نیست');`,
        ),
        {
          name: 'کارت داخل section',
          code: String.raw`const sec = sol.html.match(/<section[^>]*>([\s\S]*?)<\/section>/);
assert.ok(sec !== null, 'section پیدا نشد');
assert.ok(/class="card"/.test(sec[1]), 'کارت باید داخل section باشد');`,
        },
      ],
      '<style>\n  .card { color: #333; }\n  section .card { color: #060; }\n</style>\n<section>\n  <p class="card">کارت داخل بخش</p>\n</section>\n',
      ['برای قوی‌تر کردن یک انتخابگر، آن را به بخش وابسته کن.', 'فاصله بین section و .card یعنی فرزندِ آن بخش.'],
      ['قاعده‌ی .card با رنگ #333', 'قاعده‌ی قوی‌تر با رنگ #060 و انتخابگر section و .card', 'کارت داخل section است'],
    ),
    htmlTask(
      'c',
      'پاراگرافی با کلاس featured داری. قاعده‌ی عمومی برای همه‌ی پاراگراف‌ها با رنگ #333 و قاعده‌ای فقط برای این پاراگراف با رنگ #060 بنویس؛ قاعده‌ی دوم بدون پرچم اهمیت و بدون تکیه بر ترتیب باید برنده باشد.',
      [
        cssCheck('قاعده‌ی عمومی p', String.raw`assert.equal(valueFor('p', 'color'), '#333', 'قاعده‌ی عمومی p با رنگ #333 لازم است');`),
        cssCheck(
          'قاعده‌ی قوی‌تر با وزن بیشتر',
          String.raw`const strong = rules.find((r) => r.decls.some((d) => d.prop === 'color' && d.value === '#060'));
assert.ok(strong !== undefined, 'قاعده‌ای با رنگ #060 پیدا نشد');
assert.ok(strong.selectors.some((s) => s.includes('featured')), 'انتخابگر باید کلاس featured را داشته باشد');
assert.ok(strong.selectors.some((s) => cmpWeight(weight(s), weight('p')) > 0), 'وزن انتخابگر باید از p بیشتر باشد تا برنده بودن به ترتیب وابسته نباشد');
assert.ok(!/!important/i.test(style), 'پرچم اهمیت مجاز نیست');`,
        ),
        {
          name: 'پاراگراف با کلاس featured',
          code: String.raw`assert.match(sol.html, /<p[^>]*class="featured"[^>]*>/, 'پاراگرافی با کلاس featured پیدا نشد');`,
        },
      ],
      '<style>\n  p { color: #333; }\n  p.featured { color: #060; }\n</style>\n<p class="featured">این پاراگراف ویژه است.</p>\n',
      ['ترکیب نام عنصر و کلاس بدون فاصله وزن را بالا می‌برد.', 'اگر فقط به ترتیب تکیه کنی، قاعده‌ی بعدی هم می‌تواند برنده شود؛ اینجا خواسته شده با وزن برنده شود.'],
      ['قاعده‌ی p با رنگ #333', 'قاعده‌ای با featured و رنگ #060 که وزنش از p بیشتر است', 'پاراگراف با کلاس featured'],
    ),
  ],
  allowed_concepts: [...C4L2],
};

const boxLab: LessonLab = {
  lesson_id: 'programming-foundations-c4-l3',
  intro: 'مدل جعبه چهار لایه دارد و اندازه‌ی نهایی از جمع آن‌ها می‌آید. اینجا با margin، border، padding و box-sizing همان اندازه را می‌سازی و آزمون‌ها مقدار هر ویژگی را در بلوک style می‌خوانند.',
  worked_example: {
    title: 'مثال حل‌شده: فاصله داخل کادر یا بیرون آن؟',
    body: 'مسئله: دو کادر داری؛ در یکی می‌خواهی رنگ پس‌زمینه تا داخل کادر ادامه داشته باشد و در دیگری فقط فاصله‌ی بیرونی می‌خواهی. حل: اول مشخص کن فاصله داخل کادر است یا بیرون آن. فاصله‌ی داخلی (padding) داخل کادر است و بخشی از پس‌زمینه را می‌گیرد، پس برای فاصله‌ی داخلی از padding استفاده کن. حاشیه (margin) بیرون کادر و همیشه شفاف است، پس فاصله‌ی بین دو کادر را با margin-bottom بده. دوم اندازه را قابل پیش‌بینی کن: با box-sizing: border-box عرض اعلام‌شده شامل padding و border می‌شود.',
    code: {
      language: 'html',
      code: '<style>\n  .inside { padding: 16px; }\n  .outside { margin-bottom: 24px; }\n</style>\n<p class="inside">فاصله داخل کادر است.</p>\n<p class="outside">فاصله بیرون کادر است.</p>',
    },
  },
  main: htmlTask(
    'main',
    'یک کارت بساز: عنصری با کلاس card که داخلش یک پاراگراف است. در بلوک style قاعده‌ی .card را طوری بنویس که عرض 300px، فاصله‌ی داخلی 16px، کادری 2px خطدار به رنگ #ccc، حاشیه‌ی 24px و box-sizing برابر border-box باشد.',
    [
      { name: 'بلوک style در سند', code: String.raw`assert.match(sol.html, /<style[^>]*>[\s\S]+?<\/style>/, 'بلوک style پیدا نشد');` },
      cssCheck(
        'عرض کارت',
        String.raw`assert.ok(ruleFor('.card') !== null, 'قاعده‌ای با انتخابگر .card پیدا نشد');
assert.equal(valueFor('.card', 'width'), '300px', 'عرض باید 300px باشد');`,
      ),
      cssCheck(
        'فاصله‌ی داخلی',
        String.raw`assert.equal(valueFor('.card', 'padding'), '16px', 'فاصله‌ی داخلی باید 16px باشد');`,
      ),
      cssCheck(
        'کادر با ضخامت، سبک و رنگ',
        String.raw`const b = borderFor('.card');
assert.equal(b.width, '2px', 'ضخامت کادر باید 2px باشد');
assert.equal(b.style, 'solid', 'سبک کادر باید solid باشد وگرنه کادر دیده نمی‌شود');
assert.equal(b.color, '#ccc', 'رنگ کادر باید #ccc باشد');`,
      ),
      cssCheck(
        'حاشیه‌ی بیرونی',
        String.raw`assert.equal(valueFor('.card', 'margin'), '24px', 'حاشیه باید 24px باشد');`,
      ),
      cssCheck(
        'مدل جعبه‌ی کادری',
        String.raw`assert.equal(valueFor('.card', 'box-sizing'), 'border-box', 'box-sizing باید border-box باشد');`,
      ),
      {
        name: 'کارت با پاراگراف داخلش',
        code: String.raw`assert.match(sol.html, /class="card"/, 'عنصری با کلاس card پیدا نشد');
const card = sol.html.match(/<([a-z]+)[^>]*class="card"[^>]*>([\s\S]*?)<\/\1>/);
assert.ok(card !== null, 'تگ کارت بسته نشده است');
assert.match(card[2], /<p[^>]*>[^<]+<\/p>/, 'کارت باید یک پاراگراف داشته باشد');`,
      },
    ],
    '<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>کارت</title>\n  <style>\n    .card {\n      width: 300px;\n      padding: 16px;\n      border: 2px solid #ccc;\n      margin: 24px;\n      box-sizing: border-box;\n    }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <p>متن کارت</p>\n  </div>\n</body>\n</html>\n',
    [
      'همه‌ی ویژگی‌ها را در یک قاعده‌ی .card بنویس.',
      'کادر بدون سبک دیده نمی‌شود؛ هر سه مقدار ضخامت، سبک و رنگ لازم است.',
      'برای اینکه عرض 300px همان عرض کل باشد، box-sizing را border-box کن.',
    ],
    ['قاعده‌ی .card با عرض 300px', 'padding برابر 16px و margin برابر 24px', 'کادر 2px با سبک solid و رنگ #ccc', 'box-sizing برابر border-box'],
  ),
  variants: [
    htmlTask(
      'a',
      'دو کادر بنویس: یکی با کلاس panel که فقط فاصله‌ی داخلی 12px دارد و یکی با کلاس note که فقط حاشیه‌ی بیرونی 20px دارد. روی هیچ‌کدام ویژگی دیگری از مدل جعبه ننویس و برای هر دو box-sizing برابر border-box باشد.',
      [
        cssCheck(
          'فاصله‌ی داخلی panel',
          String.raw`assert.equal(valueFor('.panel', 'padding'), '12px', 'panel باید padding برابر 12px داشته باشد');
const m = valueFor('.panel', 'margin');
assert.ok(m === null || /^0(px)?$/.test(m), 'panel باید بدون حاشیه باشد؛ فاصله‌ی داخلی جای حاشیه نیست');`,
        ),
        cssCheck(
          'حاشیه‌ی بیرونی note',
          String.raw`assert.equal(valueFor('.note', 'margin'), '20px', 'note باید margin برابر 20px داشته باشد');
const p = valueFor('.note', 'padding');
assert.ok(p === null || /^0(px)?$/.test(p), 'note باید بدون فاصله‌ی داخلی باشد؛ حاشیه جای فاصله‌ی داخلی نیست');`,
        ),
        cssCheck(
          'مدل جعبه‌ی کادری روی هر دو',
          String.raw`assert.equal(valueFor('.panel', 'box-sizing'), 'border-box', 'box-sizing در panel باید border-box باشد');
assert.equal(valueFor('.note', 'box-sizing'), 'border-box', 'box-sizing در note باید border-box باشد');`,
        ),
        {
          name: 'هر دو کادر در سند',
          code: String.raw`assert.match(sol.html, /class="panel"/, 'عنصری با کلاس panel پیدا نشد');
assert.match(sol.html, /class="note"/, 'عنصری با کلاس note پیدا نشد');`,
        },
      ],
      '<style>\n  .panel {\n    padding: 12px;\n    box-sizing: border-box;\n  }\n\n  .note {\n    margin: 20px;\n    box-sizing: border-box;\n  }\n</style>\n<div class="panel">فاصله‌ی داخلی</div>\n<p class="note">حاشیه‌ی بیرونی</p>\n',
      [
        'فاصله‌ی داخلی داخل کادر است و حاشیه بیرون آن.',
        'هیچ ویژگی‌ای را بین دو قاعده جابه‌جا نکن؛ هر کادر فقط ویژگی خودش را دارد.',
        'box-sizing را در هر دو قاعده جدا بنویس.',
      ],
      ['panel با padding برابر 12px و بدون margin', 'note با margin برابر 20px و بدون padding', 'box-sizing برابر border-box روی هر دو'],
    ),
    htmlTask(
      'b',
      'دو عنصر با کلاس‌های content و tight بنویس. هر دو عرض 300px، فاصله‌ی داخلی 20px و کادر 5px خطدار به رنگ #999 دارند؛ روی content مدل content-box و روی tight مدل border-box باشد.',
      [
        cssCheck(
          'مدل جعبه در content',
          String.raw`assert.equal(valueFor('.content', 'box-sizing'), 'content-box', 'box-sizing در content باید content-box باشد');`,
        ),
        cssCheck(
          'مدل جعبه در tight',
          String.raw`assert.equal(valueFor('.tight', 'box-sizing'), 'border-box', 'box-sizing در tight باید border-box باشد');`,
        ),
        cssCheck(
          'اندازه و کادر یکسان',
          String.raw`assert.equal(valueFor('.content', 'width'), '300px', 'عرض content باید 300px باشد');
assert.equal(valueFor('.tight', 'width'), '300px', 'عرض tight باید 300px باشد');
assert.equal(valueFor('.content', 'padding'), '20px', 'padding در content باید 20px باشد');
assert.equal(valueFor('.tight', 'padding'), '20px', 'padding در tight باید 20px باشد');
const b = borderFor('.content');
assert.equal(b.width, '5px', 'ضخامت کادر باید 5px باشد');
assert.equal(b.style, 'solid', 'سبک کادر باید solid باشد');
assert.equal(b.color, '#999', 'رنگ کادر باید #999 باشد');`,
        ),
        {
          name: 'هر دو عنصر در سند',
          code: String.raw`assert.match(sol.html, /class="content"/, 'عنصری با کلاس content پیدا نشد');
assert.match(sol.html, /class="tight"/, 'عنصری با کلاس tight پیدا نشد');`,
        },
      ],
      '<style>\n  .content {\n    width: 300px;\n    padding: 20px;\n    border: 5px solid #999;\n    box-sizing: content-box;\n  }\n\n  .tight {\n    width: 300px;\n    padding: 20px;\n    border: 5px solid #999;\n    box-sizing: border-box;\n  }\n</style>\n<div class="content">عرض کل بیشتر از ۳۰۰</div>\n<div class="tight">عرض کل ۳۰۰</div>\n',
      [
        'یکی از دو مدل باید صریحاً content-box باشد؛ پیش‌فرض را ننویس و به آن تکیه نکن.',
        'هر دو عنصر اندازه و کادر یکسان دارند و فقط مدل جعبه فرق می‌کند.',
        'box-sizing را در قاعده‌ی هر کلاس جدا بنویس.',
      ],
      ['content با box-sizing برابر content-box', 'tight با box-sizing برابر border-box', 'عرض 300px و padding 20px و کادر 5px در هر دو'],
    ),
    htmlTask(
      'c',
      'دو پاراگراف پشت سر هم با کلاس para بنویس و فاصله‌ی بینشان را با margin-bottom برابر 20px بده. این فاصله باید بیرون جعبه باشد، پس padding نگذار، و فقط یک طرف را تعیین کن چون حاشیه‌های عمودی مجاور با هم جمع نمی‌شوند.',
      [
        cssCheck(
          'حاشیه‌ی پایین پاراگراف',
          String.raw`assert.equal(valueFor('.para', 'margin-bottom'), '20px', 'margin-bottom باید 20px باشد');
const t = valueFor('.para', 'margin-top');
assert.ok(t === null || /^0(px)?$/.test(t), 'فاصله را فقط از یک طرف بده؛ حاشیه‌های عمودی جمع نمی‌شوند');`,
        ),
        cssCheck(
          'بدون فاصله‌ی داخلی',
          String.raw`const p = valueFor('.para', 'padding');
assert.ok(p === null || /^0(px)?$/.test(p), 'فاصله‌ی بیرون جعبه با padding ساخته نمی‌شود');`,
        ),
        {
          name: 'دو پاراگراف با کلاس para',
          code: String.raw`assert.ok((sol.html.match(/<p[^>]*class="para"[^>]*>/g) ?? []).length >= 2, 'دست‌کم دو پاراگراف با کلاس para لازم است');`,
        },
      ],
      '<style>\n  .para {\n    margin-bottom: 20px;\n  }\n</style>\n<p class="para">پاراگراف اول</p>\n<p class="para">پاراگراف دوم</p>\n',
      [
        'این فاصله بیرون جعبه است، پس ابزارش حاشیه است نه فاصله‌ی داخلی.',
        'حاشیه‌ی عمودی دو عنصر مجاور با هم جمع نمی‌شوند؛ نوشتن هر دو طرف فاصله‌ی بیشتری نمی‌سازد.',
        'ویژگی را در قاعده‌ی .para و با نام کامل margin-bottom بنویس.',
      ],
      ['margin-bottom برابر 20px روی .para', 'بدون padding و بدون margin-top', 'دست‌کم دو پاراگراف با کلاس para'],
    ),
  ],
  allowed_concepts: [...C4L3],
};

const flexAxesLab: LessonLab = {
  lesson_id: 'programming-foundations-c5-l1',
  intro: 'در چیدمان انعطاف ویژگی‌های چیدمان روی ظرف نوشته می‌شوند و جهت، محور اصلی را تعیین می‌کند. اینجا ظرف و فرزند را می‌سازی و آزمون‌ها بررسی می‌کنند که هر ویژگی روی ظرف نشسته باشد.',
  worked_example: {
    title: 'مثال حل‌شده: صفحه‌ی دو سطحی',
    body: 'مسئله: صفحه‌ای می‌خواهی که سرتیتر و بدنه زیر هم بیایند و داخل بدنه سه کارت کنار هم. حل: اول ظرف بیرونی را پیدا کن و آن را ستونی کن: display: flex و flex-direction: column. دوم بدنه که خودش فرزند ظرف بیرونی است، دوباره ظرف کن و این بار ردیفی: display: flex و flex-direction: row. سوم یادت باشد هر ظرف محورهای خودش را دارد؛ ستونی بودن صفحه به ردیفی بودن بدنه کاری ندارد. برای همین ویژگی هر ظرف را فقط در قاعده‌ی خودش بنویس.',
    code: {
      language: 'css',
      code: '.page {\n  display: flex;\n  flex-direction: column;\n}\n\n.page-body {\n  display: flex;\n  flex-direction: row;\n}',
    },
  },
  main: htmlTask(
    'main',
    'یک منو با کلاس menu و سه لینک با کلاس item بساز. در بلوک style فقط ظرف را ظرف انعطاف کن و جهت را ستونی کن؛ روی قاعده‌ی .item هیچ ویژگی چیدمانی ننویس.',
    [
      htmlCheck(
        'منو با سه فرزند',
        String.raw`assert.match(sol.html, /class="menu"/, 'عنصری با کلاس menu پیدا نشد');
assert.ok((after('menu').match(/class="item"/g) ?? []).length >= 3, 'منو باید دست‌کم سه فرزند با کلاس item داشته باشد');`,
      ),
      cssCheck(
        'ظرف انعطاف',
        String.raw`assert.ok(ruleFor('.menu') !== null, 'قاعده‌ای با انتخابگر .menu پیدا نشد');
assert.equal(valueFor('.menu', 'display'), 'flex', 'display باید flex باشد و روی ظرف نوشته شود');`,
      ),
      cssCheck(
        'جهت ستونی',
        String.raw`assert.equal(valueFor('.menu', 'flex-direction'), 'column', 'flex-direction باید column باشد');`,
      ),
      cssCheck(
        'بدون ویژگی چیدمان روی فرزند',
        String.raw`assert.notEqual(valueFor('.item', 'display'), 'flex', 'ویژگی چیدمان باید روی ظرف باشد، نه فرزند');
assert.equal(valueFor('.item', 'flex-direction'), null, 'flex-direction روی فرزند اثری ندارد');`,
      ),
    ],
    '<style>\n  .menu {\n    display: flex;\n    flex-direction: column;\n  }\n</style>\n<nav class="menu">\n  <a class="item" href="/">خانه</a>\n  <a class="item" href="/courses">دوره‌ها</a>\n  <a class="item" href="/about">درباره</a>\n</nav>\n',
    [
      'ظرف همان والدی است که لینک‌ها فرزند مستقیم آن‌اند.',
      'display: flex را روی قاعده‌ی .menu بگذار، نه .item.',
      'با flex-direction: column محور اصلی عمودی می‌شود و لینک‌ها از بالا به پایین می‌آیند.',
    ],
    ['منو با دست‌کم سه فرزند item', 'display برابر flex روی .menu', 'flex-direction برابر column', 'هیچ ویژگی چیدمانی روی .item'],
  ),
  variants: [
    htmlTask(
      'a',
      'یک گالری با کلاس gallery و چهار تصویر با کلاس photo بساز. ظرف را انعطاف کن و جهت را صریحاً ردیفی بگذار (flex-direction: row) تا به مقدار پیش‌فرض تکیه نکنی.',
      [
        cssCheck(
          'ظرف گالری',
          String.raw`assert.equal(valueFor('.gallery', 'display'), 'flex', 'display باید flex باشد');`,
        ),
        cssCheck(
          'جهت ردیفی صریح',
          String.raw`assert.equal(valueFor('.gallery', 'flex-direction'), 'row', 'flex-direction باید صریحاً row باشد');`,
        ),
        htmlCheck(
          'چهار تصویر در گالری',
          String.raw`assert.match(sol.html, /class="gallery"/, 'عنصری با کلاس gallery پیدا نشد');
assert.ok((after('gallery').match(/class="photo"/g) ?? []).length >= 4, 'گالری باید دست‌کم چهار فرزند با کلاس photo داشته باشد');`,
        ),
      ],
      '<style>\n  .gallery {\n    display: flex;\n    flex-direction: row;\n  }\n</style>\n<div class="gallery">\n  <img class="photo" src="a.png" alt="">\n  <img class="photo" src="b.png" alt="">\n  <img class="photo" src="c.png" alt="">\n  <img class="photo" src="d.png" alt="">\n</div>\n',
      [
        'جهت ردیفی یعنی محور اصلی افقی و فرزندان کنار هم.',
        'هر دو ویژگی را روی قاعده‌ی .gallery بنویس.',
        'مقدار row را بنویس حتی اگر پیش‌فرض باشد.',
      ],
      ['display برابر flex روی .gallery', 'flex-direction برابر row', 'دست‌کم چهار فرزند با کلاس photo'],
    ),
    htmlTask(
      'b',
      'سه مرحله با کلاس step در ظرفی با کلاس steps بنویس که در HTML به ترتیب «اول»، «دوم» و «سوم» باشند اما بصری از آخر به اول دیده شوند. برای این کار از flex-direction: row-reverse استفاده کن و ترتیب HTML را عوض نکن.',
      [
        cssCheck(
          'ظرف با جهت معکوس',
          String.raw`assert.equal(valueFor('.steps', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.steps', 'flex-direction'), 'row-reverse', 'flex-direction باید row-reverse باشد');`,
        ),
        htmlCheck(
          'ترتیب ساختار دست‌نخورده',
          String.raw`assert.match(sol.html, /class="steps"/, 'عنصری با کلاس steps پیدا نشد');
const steps = after('steps');
assert.ok((steps.match(/class="step"/g) ?? []).length >= 3, 'ظرف باید دست‌کم سه فرزند با کلاس step داشته باشد');
const first = steps.indexOf('اول');
const second = steps.indexOf('دوم');
const third = steps.indexOf('سوم');
assert.ok(first !== -1 && second !== -1 && third !== -1, 'متن سه مرحله باید اول، دوم و سوم باشد');
assert.ok(first < second && second < third, 'ترتیب HTML باید همان اول، دوم، سوم بماند؛ معکوس کردن کار CSS است');`,
        ),
      ],
      '<style>\n  .steps {\n    display: flex;\n    flex-direction: row-reverse;\n  }\n</style>\n<ol class="steps">\n  <li class="step">اول</li>\n  <li class="step">دوم</li>\n  <li class="step">سوم</li>\n</ol>\n',
      [
        'معکوس کردن ترتیب نمایش کار ظرف است، نه جابه‌جا کردن عنصرها در HTML.',
        'مقدار row-reverse همان محور ردیفی را برعکس می‌کند.',
        'ترتیب متن‌ها در HTML باید همان اول، دوم، سوم بماند.',
      ],
      ['display برابر flex روی .steps', 'flex-direction برابر row-reverse', 'ترتیب HTML همان اول، دوم، سوم'],
    ),
    htmlTask(
      'c',
      'چهار کارت با کلاس card در ظرفی با کلاس grid بساز که وقتی جا کم شد به خط بعد بروند: ظرف را انعطاف کن، جهت را ردیفی بگذار و شکستن خط را با flex-wrap: wrap فعال کن.',
      [
        cssCheck(
          'ظرف ردیفی با شکستن خط',
          String.raw`assert.equal(valueFor('.grid', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.grid', 'flex-direction'), 'row', 'flex-direction باید row باشد');
assert.equal(valueFor('.grid', 'flex-wrap'), 'wrap', 'flex-wrap باید wrap باشد وگرنه کارت‌ها از ظرف بیرون می‌زنند');`,
        ),
        htmlCheck(
          'چهار کارت در ظرف',
          String.raw`assert.match(sol.html, /class="grid"/, 'عنصری با کلاس grid پیدا نشد');
assert.ok((after('grid').match(/class="card"/g) ?? []).length >= 4, 'ظرف باید دست‌کم چهار فرزند با کلاس card داشته باشد');`,
        ),
      ],
      '<style>\n  .grid {\n    display: flex;\n    flex-direction: row;\n    flex-wrap: wrap;\n  }\n</style>\n<div class="grid">\n  <div class="card">یک</div>\n  <div class="card">دو</div>\n  <div class="card">سه</div>\n  <div class="card">چهار</div>\n</div>\n',
      [
        'بدون شکستن خط، همه‌ی فرزندان در یک خط می‌مانند.',
        'هر سه ویژگی روی قاعده‌ی .grid نوشته می‌شوند.',
        'نام ویژگی شکستن خط flex-wrap است و مقدارش wrap.',
      ],
      ['display برابر flex روی .grid', 'flex-direction برابر row', 'flex-wrap برابر wrap', 'دست‌کم چهار فرزند با کلاس card'],
    ),
  ],
  allowed_concepts: [...C5L1],
};

const flexAlignLab: LessonLab = {
  lesson_id: 'programming-foundations-c5-l2',
  intro: 'تراز در دو محور و فاصله‌ی یکنواخت، بیشتر چیدمان‌های روزمره را می‌سازد. اینجا فضای خالی محور اصلی را تقسیم می‌کنی، آیتم‌ها را در محور متقاطع می‌نشانی و فاصله را با gap می‌دهی.',
  worked_example: {
    title: 'مثال حل‌شده: کارت‌های ناهماندازه، هم‌ارتفاع',
    body: 'مسئله: سه کارت با متن کوتاه و بلند در یک ردیف داری و ارتفاعشان با هم فرق می‌کند. حل: اول ببین مقدار align-items چیست؛ مقدار پیش‌فرض stretch است و کارت‌ها را به ارتفاع ظرف می‌کشد. دوم اگر جایی align-items: flex-start گذاشته باشی، همان را بردار تا کارت‌ها دوباره کشیده شوند. سوم اگر باز هم هم‌ارتفاع نشدند، ظرف باید ارتفاع داشته باشد یا کارت‌ها در یک خط باشند؛ در چیدمان چندخطی خطوط را align-content توزیع می‌کند و آیتم‌های هر خط را align-items.',
    code: {
      language: 'css',
      code: '.row {\n  display: flex;\n  align-items: stretch; /* پیش‌فرض: کارت‌ها هم‌ارتفاع */\n}',
    },
  },
  main: htmlTask(
    'main',
    'نوار بالای صفحه را بساز: ظرفی با کلاس navbar و دو فرزند با کلاس‌های logo و menu. در قاعده‌ی .navbar ظرف را انعطاف کن، فضای خالی محور اصلی را بین دو سر تقسیم کن (justify-content: space-between)، آیتم‌ها را در محور متقاطع وسط بگذار (align-items: center) و ارتفاع را 64px کن.',
    [
      htmlCheck(
        'نوار با لوگو و منو',
        String.raw`assert.match(sol.html, /class="navbar"/, 'عنصری با کلاس navbar پیدا نشد');
const bar = after('navbar');
assert.match(bar, /class="logo"/, 'فرزندی با کلاس logo لازم است');
assert.match(bar, /class="menu"/, 'فرزندی با کلاس menu لازم است');`,
      ),
      cssCheck(
        'ظرف انعطاف',
        String.raw`assert.equal(valueFor('.navbar', 'display'), 'flex', 'display باید flex باشد');`,
      ),
      cssCheck(
        'تقسیم فضای محور اصلی',
        String.raw`assert.equal(valueFor('.navbar', 'justify-content'), 'space-between', 'justify-content باید space-between باشد تا دو سر خالی بماند');`,
      ),
      cssCheck(
        'تراز در محور متقاطع',
        String.raw`assert.equal(valueFor('.navbar', 'align-items'), 'center', 'align-items باید center باشد');`,
      ),
      cssCheck(
        'ارتفاع نوار',
        String.raw`assert.equal(valueFor('.navbar', 'height'), '64px', 'ارتفاع نوار باید 64px باشد');`,
      ),
    ],
    '<style>\n  .navbar {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    height: 64px;\n  }\n</style>\n<header class="navbar">\n  <a class="logo" href="/">آکادمی</a>\n  <nav class="menu">خانه و دوره‌ها</nav>\n</header>\n',
    [
      'justify-content فضای خالی محور اصلی را تقسیم می‌کند و align-items جای هر آیتم در محور متقاطع را می‌دهد.',
      'space-between لبه‌ها را خالی می‌گذارد؛ space-around نیمی از فاصله را به لبه‌ها می‌برد.',
      'برای اینکه وسط بودن در محور متقاطع معنا داشته باشد، ارتفاع نوار را تعیین کن.',
    ],
    ['display برابر flex روی .navbar', 'justify-content برابر space-between', 'align-items برابر center', 'height برابر 64px', 'لوگو و منو داخل نوار'],
  ),
  variants: [
    htmlTask(
      'a',
      'یک ناحیه با کلاس stage بساز که یک کارت با کلاس box را کامل وسط بیندازد: هم در محور اصلی و هم در محور متقاطع. ارتفاع stage را 240px بگذار.',
      [
        cssCheck(
          'مرکز کردن در محور اصلی',
          String.raw`assert.equal(valueFor('.stage', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.stage', 'justify-content'), 'center', 'justify-content باید center باشد');`,
        ),
        cssCheck(
          'مرکز کردن در محور متقاطع',
          String.raw`assert.equal(valueFor('.stage', 'align-items'), 'center', 'align-items باید center باشد وگرنه فقط یک محور وسط می‌آید');`,
        ),
        cssCheck(
          'ارتفاع ناحیه',
          String.raw`assert.equal(valueFor('.stage', 'height'), '240px', 'ارتفاع stage باید 240px باشد');`,
        ),
        htmlCheck(
          'کارت داخل ناحیه',
          String.raw`assert.match(sol.html, /class="stage"/, 'عنصری با کلاس stage پیدا نشد');
assert.match(after('stage'), /class="box"/, 'کارتی با کلاس box داخل stage لازم است');`,
        ),
      ],
      '<style>\n  .stage {\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    height: 240px;\n  }\n</style>\n<div class="stage">\n  <div class="box">کارت</div>\n</div>\n',
      [
        'مرکز کردن کامل دو ویژگی می‌خواهد: یکی برای محور اصلی و یکی برای محور متقاطع.',
        'اگر فقط justify-content را بگذاری، کارت در یک محور وسط می‌آید.',
        'بدون ارتفاع، محور متقاطع فضای خالی ندارد.',
      ],
      ['display برابر flex روی .stage', 'justify-content برابر center', 'align-items برابر center', 'height برابر 240px'],
    ),
    htmlTask(
      'b',
      'ردیفی از کارت‌ها بساز: ظرف با کلاس cards و سه فرزند با کلاس card. فاصله را فقط با gap برابر 16px بده و روی .card هیچ margin نگذار؛ اجازه بده کارت‌ها به خط بعد بروند (flex-wrap: wrap).',
      [
        cssCheck(
          'فاصله با gap',
          String.raw`assert.equal(valueFor('.cards', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.cards', 'gap'), '16px', 'فاصله باید با gap برابر 16px ساخته شود');
assert.equal(valueFor('.cards', 'flex-wrap'), 'wrap', 'flex-wrap باید wrap باشد');`,
        ),
        cssCheck(
          'بدون حاشیه روی کارت‌ها',
          String.raw`const m = valueFor('.card', 'margin');
assert.ok(m === null || /^0(px)?$/.test(m), 'فاصله را با gap بده؛ margin لبه‌های بیرونی را هم درگیر می‌کند');`,
        ),
        htmlCheck(
          'سه کارت در ظرف',
          String.raw`assert.match(sol.html, /class="cards"/, 'عنصری با کلاس cards پیدا نشد');
assert.ok((after('cards').match(/class="card"/g) ?? []).length >= 3, 'ظرف باید دست‌کم سه فرزند با کلاس card داشته باشد');`,
        ),
      ],
      '<style>\n  .cards {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 16px;\n  }\n</style>\n<div class="cards">\n  <div class="card">یک</div>\n  <div class="card">دو</div>\n  <div class="card">سه</div>\n</div>\n',
      [
        'gap روی ظرف نوشته می‌شود، نه روی کارت‌ها.',
        'gap لبه‌های بیرونی ظرف را درگیر نمی‌کند؛ margin درگیر می‌کند.',
        'برای رفتن به خط بعد flex-wrap: wrap لازم است.',
      ],
      ['display برابر flex و flex-wrap برابر wrap روی .cards', 'gap برابر 16px', 'بدون margin روی .card', 'دست‌کم سه کارت'],
    ),
    htmlTask(
      'c',
      'شش کارت با کلاس line در ظرفی با کلاس lines بگذار که ارتفاعش 200px است و کارت‌ها به خط بعد می‌روند. خطوط را در محور متقاطع وسط بگذار و برای این کار از align-content استفاده کن، نه align-items.',
      [
        cssCheck(
          'ظرف چندخطی',
          String.raw`assert.equal(valueFor('.lines', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.lines', 'flex-wrap'), 'wrap', 'flex-wrap باید wrap باشد وگرنه خطی ساخته نمی‌شود');
assert.equal(valueFor('.lines', 'height'), '200px', 'ارتفاع ظرف باید 200px باشد');`,
        ),
        cssCheck(
          'توزیع خطوط',
          String.raw`assert.equal(valueFor('.lines', 'align-content'), 'center', 'خطوط با align-content وسط می‌آیند، نه با align-items');
assert.notEqual(valueFor('.lines', 'align-items'), 'center', 'align-items آیتم‌های هر خط را تراز می‌کند و جای align-content را نمی‌گیرد');`,
        ),
        htmlCheck(
          'شش کارت در ظرف',
          String.raw`assert.match(sol.html, /class="lines"/, 'عنصری با کلاس lines پیدا نشد');
assert.ok((after('lines').match(/class="line"/g) ?? []).length >= 6, 'ظرف باید دست‌کم شش فرزند با کلاس line داشته باشد');`,
        ),
      ],
      '<style>\n  .lines {\n    display: flex;\n    flex-wrap: wrap;\n    align-content: center;\n    height: 200px;\n  }\n</style>\n<div class="lines">\n  <div class="line">یک</div>\n  <div class="line">دو</div>\n  <div class="line">سه</div>\n  <div class="line">چهار</div>\n  <div class="line">پنج</div>\n  <div class="line">شش</div>\n</div>\n',
      [
        'خطوط فقط وقتی ساخته می‌شوند که شکستن خط فعال باشد.',
        'align-content خطوط را توزیع می‌کند و align-items آیتم‌های داخل هر خط را.',
        'برای اینکه وسط آمدن خطوط دیده شود، ظرف باید ارتفاع داشته باشد.',
      ],
      ['display برابر flex و flex-wrap برابر wrap', 'align-content برابر center', 'height برابر 200px', 'دست‌کم شش کارت', 'align-items برابر center نیست'],
    ),
  ],
  allowed_concepts: [...C5L2],
};

const flexGrowLab: LessonLab = {
  lesson_id: 'programming-foundations-c5-l3',
  intro: 'اندازه‌ی پایه، ضریب رشد و ضریب کوچک شدن، سه عددی هستند که چیدمان کشسان را می‌سازند. اینجا ستون کنار و محتوای کشسان می‌سازی و آزمون‌ها همان سه عدد را در بلوک style می‌خوانند.',
  worked_example: {
    title: 'مثال حل‌شده: صفحه‌ای که بدنه‌اش فضای وسط را پر می‌کند',
    body: 'مسئله: صفحه‌ای می‌خواهی با نوار بالا، بدنه و پانویس که بدنه فضای وسط را پر کند. حل: اول ظرف صفحه را ستونی کن: display: flex و flex-direction: column. دوم نوار بالا و پانویس را flex: 0 0 auto بده: نه رشد می‌کنند و نه کوچک می‌شوند و پایه‌شان اندازه‌ی محتوای خودشان است. سوم بدنه را flex: 1 1 0 بده تا فضای باقی‌مانده را بگیرد. چهارم یادت باشد بدنه فقط وقتی فضایی برای پر کردن دارد که ظرف صفحه ارتفاع داشته باشد؛ ارتفاع را روی ظرف بگذار.',
    code: {
      language: 'css',
      code: '.page {\n  display: flex;\n  flex-direction: column;\n  height: 600px;\n}\n\n.page-header {\n  flex: 0 0 auto;\n}\n\n.page-main {\n  flex: 1 1 0;\n}',
    },
  },
  main: htmlTask(
    'main',
    'یک چیدمان دو ستونی بساز: ظرفی با کلاس layout، یک ستون کنار با کلاس sidebar و یک ناحیه‌ی محتوا با کلاس content. ظرف را انعطاف کن، ستون کنار را با خلاصه‌نویسی flex برابر 0 0 240px و ناحیه‌ی محتوا را برابر 1 1 0 بگذار.',
    [
      htmlCheck(
        'ستون کنار و محتوا داخل ظرف',
        String.raw`assert.match(sol.html, /class="layout"/, 'عنصری با کلاس layout پیدا نشد');
const afterLayout = after('layout');
assert.match(afterLayout, /class="sidebar"/, 'ستون کناری با کلاس sidebar لازم است');
assert.match(afterLayout, /class="content"/, 'ناحیه‌ای با کلاس content لازم است');`,
      ),
      cssCheck(
        'ظرف انعطاف',
        String.raw`assert.equal(valueFor('.layout', 'display'), 'flex', 'display باید flex باشد');`,
      ),
      cssCheck(
        'ستون کنار بدون رشد و بدون کوچک شدن',
        String.raw`const s = flexFor('.sidebar');
assert.equal(s.grow, '0', 'ضریب رشد ستون کنار باید ۰ باشد تا از فضای اضافی سهم نگیرد');
assert.equal(s.shrink, '0', 'ضریب کوچک شدن ستون کنار باید ۰ باشد تا باریک نشود');
assert.equal(s.basis, '240px', 'اندازه‌ی پایه‌ی ستون کنار باید 240px باشد');`,
      ),
      cssCheck(
        'محتوای کشسان',
        String.raw`const c = flexFor('.content');
assert.equal(c.grow, '1', 'ضریب رشد محتوا باید ۱ باشد');
assert.equal(c.shrink, '1', 'ضریب کوچک شدن محتوا باید ۱ باشد');
assert.ok(['0', '0px', '0%'].includes(c.basis), 'اندازه‌ی پایه‌ی محتوا باید صفر باشد');`,
      ),
    ],
    '<style>\n  .layout {\n    display: flex;\n  }\n\n  .sidebar {\n    flex: 0 0 240px;\n  }\n\n  .content {\n    flex: 1 1 0;\n  }\n</style>\n<div class="layout">\n  <aside class="sidebar">منو</aside>\n  <main class="content">متن اصلی</main>\n</div>\n',
    [
      'خلاصه‌نویسی flex سه مقدار دارد: رشد، کوچک شدن، پایه.',
      'ستون کنار نباید از فضای اضافی سهم بگیرد، پس ضریب رشدش صفر است.',
      'ناحیه‌ی محتوا باید فضای باقی‌مانده را بگیرد: رشد ۱، کوچک شدن ۱ و پایه‌ی صفر.',
    ],
    ['display برابر flex روی .layout', 'flex برابر 0 0 240px روی .sidebar', 'flex برابر 1 1 0 روی .content', 'ستون کنار و محتوا داخل ظرف'],
  ),
  variants: [
    htmlTask(
      'a',
      'دو ستون با نسبت یک به دو بساز: ظرفی با کلاس row و دو ستون با کلاس‌های narrow و wide. پایه‌ی هر دو ستون صفر باشد، ضریب رشد narrow برابر ۱ و wide برابر ۲، و هر دو اجازه‌ی کوچک شدن داشته باشند.',
      [
        cssCheck(
          'ظرف ردیفی',
          String.raw`assert.equal(valueFor('.row', 'display'), 'flex', 'display باید flex باشد');`,
        ),
        cssCheck(
          'ستون یک‌سهم',
          String.raw`const n = flexFor('.narrow');
assert.equal(n.grow, '1', 'ضریب رشد narrow باید ۱ باشد');
assert.equal(n.shrink, '1', 'ضریب کوچک شدن narrow باید ۱ باشد');
assert.ok(['0', '0px', '0%'].includes(n.basis), 'پایه‌ی narrow باید صفر باشد تا نسبت رشد دقیق اثر کند');`,
        ),
        cssCheck(
          'ستون دو‌سهم',
          String.raw`const w = flexFor('.wide');
assert.equal(w.grow, '2', 'ضریب رشد wide باید ۲ باشد');
assert.equal(w.shrink, '1', 'ضریب کوچک شدن wide باید ۱ باشد');
assert.ok(['0', '0px', '0%'].includes(w.basis), 'پایه‌ی wide باید صفر باشد');`,
        ),
      ],
      '<style>\n  .row {\n    display: flex;\n  }\n\n  .narrow {\n    flex: 1 1 0;\n  }\n\n  .wide {\n    flex: 2 1 0;\n  }\n</style>\n<div class="row">\n  <div class="narrow">یک سهم</div>\n  <div class="wide">دو سهم</div>\n</div>\n',
      [
        'نسبت یک به دو از ضریب رشد می‌آید، نه از اندازه‌ی محتوا.',
        'اگر پایه را auto بگذاری، محتوای بلندتر سهم بیشتری می‌گیرد.',
        'هر دو ستون باید اجازه‌ی کوچک شدن داشته باشند: ضریب کوچک شدن ۱.',
      ],
      ['display برابر flex روی .row', 'narrow با رشد ۱ و پایه‌ی صفر', 'wide با رشد ۲ و پایه‌ی صفر', 'ضریب کوچک شدن ۱ در هر دو'],
    ),
    htmlTask(
      'b',
      'یک پوسته با کلاس shell بساز که ستون کناری با کلاس side و ناحیه‌ای با کلاس body دارد. ستون کنار 200px باشد و در عرض کم باریک نشود؛ ناحیه‌ی body فضای باقی‌مانده را بگیرد و حداقل عرض 320px داشته باشد تا متن له نشود.',
      [
        cssCheck(
          'ستون کنار ثابت',
          String.raw`const s = flexFor('.side');
assert.equal(s.grow, '0', 'ستون کنار نباید رشد کند');
assert.equal(s.shrink, '0', 'ستون کنار نباید باریک شود');
assert.equal(s.basis, '200px', 'اندازه‌ی پایه‌ی ستون کنار باید 200px باشد');`,
        ),
        cssCheck(
          'ناحیه‌ی محتوا با حداقل عرض',
          String.raw`const b = flexFor('.body');
assert.equal(b.grow, '1', 'ناحیه‌ی body باید فضای باقی‌مانده را بگیرد');
assert.equal(valueFor('.body', 'min-width'), '320px', 'min-width باید 320px باشد تا متن در عرض کم له نشود');`,
        ),
      ],
      '<style>\n  .shell {\n    display: flex;\n  }\n\n  .side {\n    flex: 0 0 200px;\n  }\n\n  .body {\n    flex: 1 1 0;\n    min-width: 320px;\n  }\n</style>\n<div class="shell">\n  <nav class="side">منو</nav>\n  <section class="body">متن</section>\n</div>\n',
      [
        'ستون کناری که نباید باریک شود، ضریب کوچک شدن صفر می‌گیرد.',
        'حداقل عرض با min-width تعیین می‌شود.',
        'ناحیه‌ی محتوا باید رشد ۱ داشته باشد تا فضای باقی‌مانده را بگیرد.',
      ],
      ['side با flex برابر 0 0 200px', 'body با رشد ۱', 'min-width برابر 320px روی body'],
    ),
    htmlTask(
      'c',
      'یک صفحه‌ی سه‌بخشی بساز: ظرفی با کلاس page که ستونی است و ارتفاع 600px دارد، نوار بالایی با کلاس page-header برابر 0 0 auto و بدنه‌ای با کلاس page-main برابر 1 1 0 که فضای وسط را پر می‌کند.',
      [
        cssCheck(
          'ظرف صفحه',
          String.raw`assert.equal(valueFor('.page', 'display'), 'flex', 'display باید flex باشد');
assert.equal(valueFor('.page', 'flex-direction'), 'column', 'صفحه باید ستونی باشد');
assert.equal(valueFor('.page', 'height'), '600px', 'ارتفاع صفحه باید 600px باشد تا بدنه فضایی برای پر کردن داشته باشد');`,
        ),
        cssCheck(
          'نوار بالا با پایه‌ی خودکار',
          String.raw`const h = flexFor('.page-header');
assert.equal(h.grow, '0', 'نوار بالا نباید رشد کند');
assert.equal(h.shrink, '0', 'نوار بالا نباید کوچک شود');
assert.equal(h.basis, 'auto', 'پایه‌ی نوار بالا باید auto باشد');`,
        ),
        cssCheck(
          'بدنه‌ی کشسان',
          String.raw`const m = flexFor('.page-main');
assert.equal(m.grow, '1', 'بدنه باید رشد کند و فضای وسط را بگیرد');
assert.equal(m.shrink, '1', 'بدنه باید اجازه‌ی کوچک شدن داشته باشد');
assert.ok(['0', '0px', '0%'].includes(m.basis), 'پایه‌ی بدنه باید صفر باشد');`,
        ),
      ],
      '<style>\n  .page {\n    display: flex;\n    flex-direction: column;\n    height: 600px;\n  }\n\n  .page-header {\n    flex: 0 0 auto;\n  }\n\n  .page-main {\n    flex: 1 1 0;\n  }\n</style>\n<div class="page">\n  <header class="page-header">سرصفحه</header>\n  <main class="page-main">متن</main>\n</div>\n',
      [
        'صفحه ستونی است، پس بدنه فضای عمودی وسط را پر می‌کند.',
        'نوار بالا اندازه‌ی محتوای خودش را می‌گیرد: پایه‌ی auto و رشد صفر.',
        'بدنه باید رشد ۱ داشته باشد، وگرنه فضای وسط خالی می‌ماند.',
      ],
      ['page با display برابر flex و جهت column و ارتفاع 600px', 'page-header با flex برابر 0 0 auto', 'page-main با flex برابر 1 1 0'],
    ),
  ],
  allowed_concepts: [...C5L3],
};

const typesLab: LessonLab = {
  lesson_id: 'programming-foundations-c6-l2',
  intro: 'نوع مقدار تعیین می‌کند چه کاری معنا دارد و شرط، تصمیم می‌سازد. اینجا دو تابع کوچک می‌نویسی که با typeof و شرط‌های مرزی جواب می‌دهند.',
  worked_example: {
    title: 'مثال حل‌شده: ورودی نامعتبر را اول رد کن',
    body: 'مسئله: تابعی می‌خواهی که قیمت را با درصد تخفیف حساب کند و درصد بیرون بازه‌ی ۰ تا ۱۰۰ را قبول نکند. حل: اول نوع را بسنج: اگر typeof percent برابر number نبود، قیمت را دست‌نخورده برگردان. دوم بازه را با && بنویس: percent >= 0 && percent <= 100. سوم اگر شرط برقرار نبود برگردان و در انتها محاسبه را با یک return بده. با این ترتیب منطق اصلی در سطح کم‌عمق می‌ماند و مرزهای صفر و ۱۰۰ هم درست کار می‌کنند.',
    code: {
      language: 'typescript',
      code: "export function discount(price: number, percent: number): number {\n  if (typeof percent !== 'number') return price;\n  if (percent < 0 || percent > 100) return price;\n  return price - (price * percent) / 100;\n}",
    },
  },
  main: tsTask(
    'main',
    'دو تابع را export کن. ticketPrice(age, isStudent) قیمت بلیت را بدهد: زیر ۶ سال صفر، دانشجو 40000، ۶۵ سال و بالاتر 40000 و بقیه 80000. describeType(value) نوع مقدار را با typeof بسنجد و یکی از رشته‌های «number»، «string»، «boolean» یا «other» را برگرداند.',
    "export function ticketPrice(age: number, isStudent: boolean): number {\n  return 80000;\n}\n\nexport function describeType(value: unknown): string {\n  return 'other';\n}\n",
    [
      {
        name: 'مرزهای قیمت بلیت',
        code: "assert.equal(sol.ticketPrice(5, false), 0);\nassert.equal(sol.ticketPrice(6, false), 80000);\nassert.equal(sol.ticketPrice(64, false), 80000);\nassert.equal(sol.ticketPrice(65, false), 40000);",
      },
      {
        name: 'دانشجو و حالت پیش‌فرض',
        code: 'assert.equal(sol.ticketPrice(30, true), 40000);\nassert.equal(sol.ticketPrice(30, false), 80000);',
      },
      {
        name: 'نوع مقدار',
        code: "assert.equal(sol.describeType(12), 'number');\nassert.equal(sol.describeType('12'), 'string');\nassert.equal(sol.describeType(true), 'boolean');",
      },
      {
        name: 'مقدارهای بیرون از سه نوع',
        code: "assert.equal(sol.describeType(null), 'other');\nassert.equal(sol.describeType(undefined), 'other');",
      },
    ],
    "export function ticketPrice(age: number, isStudent: boolean): number {\n  if (age < 6) return 0;\n  if (isStudent) return 40000;\n  if (age >= 65) return 40000;\n  return 80000;\n}\n\nexport function describeType(value: unknown): string {\n  if (typeof value === 'number') return 'number';\n  if (typeof value === 'string') return 'string';\n  if (typeof value === 'boolean') return 'boolean';\n  return 'other';\n}\n",
    [
      'اول حالت‌های خاص را با if و return بنویس و آخرین خط را حالت پیش‌فرض بگذار.',
      'برای سن ۶ و ۶۵ مرز را درست انتخاب کن: ۶ سال شامل قیمت کامل است و ۶۵ سال شامل تخفیف.',
      'برای نوع از typeof استفاده کن؛ typeof null مقدار «object» می‌دهد، پس در شاخه‌ی other می‌افتد.',
    ],
    ['ticketPrice مرزهای ۶ و ۶۵ را درست می‌دهد', 'دانشجو 40000 می‌پردازد', 'describeType از typeof استفاده می‌کند', 'null و undefined مقدار other می‌گیرند'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع deliveryWindow(hour) را export کن که ساعت تحویل را دسته‌بندی کند: قبل از ۸ و بعد از ۲۱ «closed»، از ۸ تا قبل از ۱۲ «morning»، از ۱۲ تا قبل از ۱۷ «afternoon» و بقیه «evening».',
      "export function deliveryWindow(hour: number): string {\n  return 'closed';\n}\n",
      [
        {
          name: 'مرزهای پنجره',
          code: "assert.equal(sol.deliveryWindow(7), 'closed');\nassert.equal(sol.deliveryWindow(8), 'morning');\nassert.equal(sol.deliveryWindow(12), 'afternoon');\nassert.equal(sol.deliveryWindow(17), 'evening');\nassert.equal(sol.deliveryWindow(21), 'evening');\nassert.equal(sol.deliveryWindow(22), 'closed');",
        },
        {
          name: 'داخل بازه‌ها',
          code: "assert.equal(sol.deliveryWindow(11), 'morning');\nassert.equal(sol.deliveryWindow(16), 'afternoon');",
        },
      ],
      "export function deliveryWindow(hour: number): string {\n  if (hour < 8 || hour > 21) return 'closed';\n  if (hour < 12) return 'morning';\n  if (hour < 17) return 'afternoon';\n  return 'evening';\n}\n",
      [
        'دو حالت بسته را با || در یک شرط جمع کن.',
        'ترتیب بررسی از کوچک به بزرگ است؛ اولین شرط درست بقیه را کنار می‌گذارد.',
        'ساعت ۸ باید morning باشد و ساعت ۲۱ هنوز evening، پس مرزها را دقیق بنویس.',
      ],
      ['ساعت ۸ و ۲۱ در سمت باز هستند', 'ترتیب شرط‌ها از صبح به شب', 'خروجی یکی از چهار رشته است'],
    ),
    tsTask(
      'b',
      'دو تابع را export کن. canVote(age, isCitizen) فقط وقتی true بدهد که سن ۱۸ یا بیشتر باشد و شخص شهروند باشد. isTeen(age) برای سن ۱۳ تا ۱۹ (هر دو سر شامل) true بدهد.',
      'export function canVote(age: number, isCitizen: boolean): boolean {\n  return false;\n}\n\nexport function isTeen(age: number): boolean {\n  return false;\n}\n',
      [
        {
          name: 'رأی دادن',
          code: 'assert.equal(sol.canVote(18, true), true);\nassert.equal(sol.canVote(17, true), false);\nassert.equal(sol.canVote(30, false), false);\nassert.equal(sol.canVote(18, false), false);',
        },
        {
          name: 'مرزهای نوجوانی',
          code: 'assert.equal(sol.isTeen(12), false);\nassert.equal(sol.isTeen(13), true);\nassert.equal(sol.isTeen(19), true);\nassert.equal(sol.isTeen(20), false);',
        },
      ],
      'export function canVote(age: number, isCitizen: boolean): boolean {\n  return age >= 18 && isCitizen;\n}\n\nexport function isTeen(age: number): boolean {\n  return age >= 13 && age <= 19;\n}\n',
      [
        'دو شرط رأی دادن باید همزمان درست باشند، پس با && ترکیبشان کن.',
        'با || هر کدام از دو شرط کافی می‌شود و نتیجه غلط است.',
        'هر دو سر بازه‌ی نوجوانی شامل است: >= 13 و <= 19.',
      ],
      ['canVote از && استفاده می‌کند', 'canVote برای ۱۷ ساله false است', 'isTeen هر دو مرز ۱۳ و ۱۹ را شامل می‌شود'],
    ),
    tsTask(
      'c',
      'تابع describeNumber(value) را export کن: اگر نوع مقدار عدد نبود «not a number»، برای صفر «zero»، برای عدد منفی «negative» و برای بقیه «positive» برگرداند.',
      "export function describeNumber(value: unknown): string {\n  return 'not a number';\n}\n",
      [
        {
          name: 'عدد صفر با شرط درست',
          code: "assert.equal(sol.describeNumber(0), 'zero');\nassert.equal(sol.describeNumber(-5), 'negative');\nassert.equal(sol.describeNumber(7), 'positive');",
        },
        {
          name: 'ورودی غیرعددی',
          code: "assert.equal(sol.describeNumber('7'), 'not a number');\nassert.equal(sol.describeNumber(true), 'not a number');",
        },
      ],
      "export function describeNumber(value: unknown): string {\n  if (typeof value !== 'number') return 'not a number';\n  if (value === 0) return 'zero';\n  if (value < 0) return 'negative';\n  return 'positive';\n}\n",
      [
        'اول نوع را با typeof بسنج؛ وگرنه متن «7» هم عدد حساب می‌شود.',
        'صفر را جدا بررسی کن؛ اگر به شرط‌های مثبت و منفی تکیه کنی، صفر از دست می‌رود.',
        'بررسی صفر با === انجام می‌شود، نه با شرط سست.',
      ],
      ['typeof بررسی می‌شود', 'صفر جداگانه zero می‌گیرد', 'متن و بولین not a number می‌گیرند'],
    ),
  ],
  allowed_concepts: [...C6L2],
};

const functionsLab: LessonLab = {
  lesson_id: 'programming-foundations-c6-l3',
  intro: 'تابع ورودی می‌گیرد و با return خروجی می‌دهد. اینجا دو تابع کوچک می‌نویسی و آزمون‌ها مقدار برگشتی را در حالت عادی و مرزی می‌سنجند.',
  worked_example: {
    title: 'مثال حل‌شده: تابعی که مقدار پیش‌فرض دارد',
    body: 'مسئله: تابعی می‌خواهی که مساحت مستطیل را بدهد و اگر ارتفاع داده نشد آن را مربع حساب کند. حل: اول پارامتر دوم را با مقدار پیش‌فرض تعریف کن: function rectArea(width, height = width). دوم محاسبه را مستقیم return کن؛ تابع کوچک به متغیر اضافه نیاز ندارد. سوم دو فراخوانی را ببین: rectArea(4, 5) برابر ۲۰ و rectArea(4) برابر ۱۶. مقدار پیش‌فرض وقتی به کار می‌آید که آرگومان داده نشود، پس ترتیب پارامترها مهم است.',
    code: {
      language: 'typescript',
      code: 'export function rectArea(width: number, height: number = width): number {\n  return width * height;\n}\n\nrectArea(4, 5); // 20\nrectArea(4);    // 16',
    },
  },
  main: tsTask(
    'main',
    'دو تابع را export کن. area(width, height) مساحت مستطیل را برگرداند. greet(name) رشته‌ی «سلام NAME» را برگرداند و اگر نامی داده نشد، به‌جای آن «دوست» بگذارد.',
    "export function area(width: number, height: number): number {\n  return 0;\n}\n\nexport function greet(name: string = 'دوست'): string {\n  return '';\n}\n",
    [
      {
        name: 'مساحت',
        code: 'assert.equal(sol.area(4, 5), 20);\nassert.equal(sol.area(1, 1), 1);\nassert.equal(sol.area(0, 7), 0);',
      },
      {
        name: 'سلام با نام',
        code: "assert.equal(sol.greet('آرش'), 'سلام آرش');",
      },
      {
        name: 'سلام بدون آرگومان',
        code: "assert.equal(sol.greet(), 'سلام دوست');",
      },
    ],
    'export function area(width: number, height: number): number {\n  return width * height;\n}\n\nexport function greet(name: string = \'دوست\'): string {\n  return `سلام ${name}`;\n}\n',
    [
      'تابع باید مقدار را با return بدهد؛ بدون return نتیجه undefined است.',
      'مساحت حاصل‌ضرب عرض و ارتفاع است.',
      'برای مقدار پیش‌فرض، پارامتر را به‌شکل name = \'دوست\' بنویس و در متن از رشته‌ی قالب‌دار استفاده کن.',
    ],
    ['area مقدار را برمی‌گرداند', 'greet مقدار پیش‌فرض دارد', 'greet بدون آرگومان «سلام دوست» می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'دو تابع را export کن. perimeter(width, height) محیط مستطیل را برگرداند. fullName(first, last) نام و نام خانوادگی را با یک فاصله بین آن‌ها برگرداند.',
      "export function perimeter(width: number, height: number): number {\n  return 0;\n}\n\nexport function fullName(first: string, last: string): string {\n  return '';\n}\n",
      [
        {
          name: 'محیط',
          code: 'assert.equal(sol.perimeter(4, 5), 18);\nassert.equal(sol.perimeter(0, 0), 0);\nassert.equal(sol.perimeter(2, 2), 8);',
        },
        {
          name: 'نام کامل',
          code: "assert.equal(sol.fullName('آرش', 'کریمی'), 'آرش کریمی');\nassert.equal(sol.fullName('سارا', 'احمدی'), 'سارا احمدی');",
        },
      ],
      "export function perimeter(width: number, height: number): number {\n  return 2 * (width + height);\n}\n\nexport function fullName(first: string, last: string): string {\n  return `${first} ${last}`;\n}\n",
      [
        'محیط دو برابر مجموع عرض و ارتفاع است؛ پرانتز را فراموش نکن.',
        'برای نام کامل، دو مقدار را به ترتیب پارامترها در رشته‌ی قالب‌دار بگذار.',
        'اگر ترتیب آرگومان‌ها را جابه‌جا کنی، نتیجه برعکس می‌شود.',
      ],
      ['perimeter ضریب ۲ دارد', 'fullName نام و نام خانوادگی را به ترتیب می‌گذارد'],
    ),
    tsTask(
      'b',
      'تابع applyDiscount(price, percent) را export کن که قیمت را با درصد تخفیف برگرداند. درصد پیش‌فرض ۱۰ باشد، یعنی اگر آرگومان دوم داده نشد همان ۱۰ استفاده شود.',
      "export function applyDiscount(price: number, percent: number = 10): number {\n  return price;\n}\n",
      [
        {
          name: 'تخفیف پیش‌فرض',
          code: 'assert.equal(sol.applyDiscount(200), 180);',
        },
        {
          name: 'تخفیف داده‌شده',
          code: 'assert.equal(sol.applyDiscount(200, 25), 150);\nassert.equal(sol.applyDiscount(100, 0), 100);',
        },
      ],
      'export function applyDiscount(price: number, percent: number = 10): number {\n  return price - (price * percent) / 100;\n}\n',
      [
        'مقدار پیش‌فرض روی پارامتر دوم می‌نشیند: percent = 10.',
        'خروجی قیمت نهایی است، نه مقدار تخفیف.',
        'برای درصد صفر، قیمت باید بدون تغییر برگردد.',
      ],
      ['مقدار پیش‌فرض ۱۰ روی percent', 'خروجی قیمت نهایی است', 'درصد صفر قیمت را تغییر نمی‌دهد'],
    ),
    tsTask(
      'c',
      'تابع safeDivide(a, b) را export کن که تقسیم را انجام دهد و اگر مقسوم‌علیه صفر بود، به‌جای نتیجه‌ی بی‌معنا مقدار null برگرداند.',
      'export function safeDivide(a: number, b: number): number | null {\n  return 0;\n}\n',
      [
        {
          name: 'تقسیم عادی',
          code: 'assert.equal(sol.safeDivide(10, 2), 5);\nassert.equal(sol.safeDivide(0, 5), 0);\nassert.equal(sol.safeDivide(-9, 3), -3);',
        },
        {
          name: 'مقسوم‌علیه صفر',
          code: 'assert.equal(sol.safeDivide(1, 0), null);\nassert.equal(sol.safeDivide(0, 0), null);',
        },
      ],
      'export function safeDivide(a: number, b: number): number | null {\n  if (b === 0) return null;\n  return a / b;\n}\n',
      [
        'شرط صفر بودن مقسوم‌علیه را همان اول بررسی کن و زودتر برگردان.',
        'برای مقایسه‌ی صفر از === استفاده کن.',
        'صفر تقسیم بر عدد، خودش صفر است و نباید null بدهد.',
      ],
      ['مقسوم‌علیه صفر مقدار null می‌دهد', 'تقسیم عادی نتیجه‌ی درست دارد', 'صفر تقسیم بر عدد صفر است'],
    ),
  ],
  allowed_concepts: [...C6L3],
};

const arraysLab: LessonLab = {
  lesson_id: 'programming-foundations-c7-l1',
  intro: 'آرایه فهرست را نگه می‌دارد و حلقه روی آن حرکت می‌کند. اینجا توابعی می‌نویسی که فهرست را با حلقه می‌پیمایند و فهرست خالی و تک‌عضوی را هم درست جواب می‌دهند.',
  worked_example: {
    title: 'مثال حل‌شده: ساختن فهرست جدید با push',
    body: 'مسئله: فهرست قیمت‌ها را با ده درصد تخفیف به یک فهرست جدید تبدیل کن، بدون اینکه فهرست اصلی عوض شود. حل: اول یک آرایه‌ی خالی برای نتیجه بساز. دوم با حلقه‌ی اندیس‌دار هر قیمت را بخوان و شرط را کوچک‌تر از طول بگذار. سوم قیمت جدید را حساب کن و با push به آرایه‌ی نتیجه اضافه کن. چهارم آرایه‌ی نتیجه را برگردان؛ برای فهرست خالی حلقه اجرا نمی‌شود و همان آرایه‌ی خالی برمی‌گردد.',
    code: {
      language: 'typescript',
      code: 'export function withDiscount(prices: number[]): number[] {\n  const result = [];\n  for (let i = 0; i < prices.length; i++) {\n    result.push(prices[i] - prices[i] / 10);\n  }\n  return result;\n}\n\nwithDiscount([200, 50]); // [180, 45]\nwithDiscount([]);        // []',
    },
  },
  main: tsTask(
    'main',
    'دو تابع را export کن. sumPrices(prices) جمع قیمت‌ها را برگرداند و برای فهرست خالی صفر بدهد. lastPrice(prices) آخرین قیمت را برگرداند و برای فهرست خالی null بدهد.',
    'export function sumPrices(prices: number[]): number {\n  return 0;\n}\n\nexport function lastPrice(prices: number[]): number | null {\n  return null;\n}\n',
    [
      {
        name: 'جمع قیمت‌ها',
        code: 'assert.equal(sol.sumPrices([120, 80, 250]), 450);\nassert.equal(sol.sumPrices([5]), 5);\nassert.equal(sol.sumPrices([1, 1, 1, 1]), 4);',
      },
      {
        name: 'فهرست خالی',
        code: 'assert.equal(sol.sumPrices([]), 0);\nassert.equal(sol.lastPrice([]), null);',
      },
      {
        name: 'آخرین قیمت',
        code: 'assert.equal(sol.lastPrice([120, 80, 250]), 250);\nassert.equal(sol.lastPrice([7]), 7);\nassert.equal(sol.lastPrice([9, 9]), 9);',
      },
    ],
    'export function sumPrices(prices: number[]): number {\n  let total = 0;\n  for (let i = 0; i < prices.length; i++) {\n    total = total + prices[i];\n  }\n  return total;\n}\n\nexport function lastPrice(prices: number[]): number | null {\n  if (prices.length === 0) return null;\n  return prices[prices.length - 1];\n}\n',
    [
      'حلقه را با اندیس بنویس و شرط را کوچک‌تر از طول بگذار.',
      'آخرین عضو اندیس length - 1 دارد، نه length.',
      'حالت خالی را پیش از خواندن عضو بررسی کن.',
    ],
    ['sumPrices با حلقه جمع می‌زند', 'فهرست خالی صفر و null می‌دهد', 'آخرین قیمت با اندیس length - 1 خوانده می‌شود'],
  ),
  variants: [
    tsTask(
      'a',
      'دو تابع را export کن. totalScore(scores) جمع امتیازها را بدهد و برای فهرست خالی صفر. firstScore(scores) اولین امتیاز را بدهد و برای فهرست خالی null.',
      'export function totalScore(scores: number[]): number {\n  return 0;\n}\n\nexport function firstScore(scores: number[]): number | null {\n  return null;\n}\n',
      [
        {
          name: 'جمع امتیازها',
          code: 'assert.equal(sol.totalScore([10, 20, 30]), 60);\nassert.equal(sol.totalScore([4]), 4);',
        },
        {
          name: 'فهرست خالی',
          code: 'assert.equal(sol.totalScore([]), 0);\nassert.equal(sol.firstScore([]), null);',
        },
        {
          name: 'اولین امتیاز',
          code: 'assert.equal(sol.firstScore([10, 20]), 10);\nassert.equal(sol.firstScore([3]), 3);\nassert.equal(sol.firstScore([8, 8]), 8);',
        },
      ],
      'export function totalScore(scores: number[]): number {\n  let total = 0;\n  for (let i = 0; i < scores.length; i++) {\n    total = total + scores[i];\n  }\n  return total;\n}\n\nexport function firstScore(scores: number[]): number | null {\n  if (scores.length === 0) return null;\n  return scores[0];\n}\n',
      [
        'برای اولین عضو اندیس صفر است.',
        'اگر حالت خالی را بررسی نکنی، خواندن عضو undefined می‌دهد و تست null می‌خواهد.',
      ],
      ['totalScore جمع می‌زند', 'firstScore اندیس صفر را می‌خواند', 'فهرست خالی null می‌دهد'],
    ),
    tsTask(
      'b',
      'دو تابع را export کن. averageRating(ratings) میانگین امتیازها را بدهد و برای فهرست خالی صفر. countPassing(ratings, min) تعداد امتیازهایی را بشمارد که بزرگ‌تر یا مساوی min هستند.',
      'export function averageRating(ratings: number[]): number {\n  return 0;\n}\n\nexport function countPassing(ratings: number[], min: number): number {\n  return 0;\n}\n',
      [
        {
          name: 'میانگین',
          code: 'assert.equal(sol.averageRating([4, 6]), 5);\nassert.equal(sol.averageRating([3]), 3);',
        },
        {
          name: 'میانگین فهرست خالی',
          code: 'assert.equal(sol.averageRating([]), 0);',
        },
        {
          name: 'شمارش با مرز شامل',
          code: 'assert.equal(sol.countPassing([10, 5, 7], 7), 2);\nassert.equal(sol.countPassing([6], 7), 0);\nassert.equal(sol.countPassing([], 5), 0);',
        },
      ],
      'export function averageRating(ratings: number[]): number {\n  if (ratings.length === 0) return 0;\n  let total = 0;\n  for (let i = 0; i < ratings.length; i++) {\n    total = total + ratings[i];\n  }\n  return total / ratings.length;\n}\n\nexport function countPassing(ratings: number[], min: number): number {\n  let count = 0;\n  for (let i = 0; i < ratings.length; i++) {\n    if (ratings[i] >= min) {\n      count = count + 1;\n    }\n  }\n  return count;\n}\n',
      [
        'برای میانگین اول جمع کن، بعد بر length تقسیم کن.',
        'مرز «بزرگ‌تر یا مساوی» است، پس مقایسه با >= نوشته می‌شود.',
        'فهرست خالی نه جمع دارد نه شمارش؛ هر دو باید صفر بدهند.',
      ],
      ['averageRating تقسیم بر length دارد', 'countPassing مرز min را شامل می‌شود', 'فهرست خالی صفر می‌دهد'],
    ),
    tsTask(
      'c',
      'دو تابع را export کن. joinNames(names) نام‌ها را با «, » به هم بچسباند و برای فهرست خالی رشته‌ی خالی بدهد. maxPrice(prices) بزرگ‌ترین قیمت را بدهد و برای فهرست خالی null.',
      "export function joinNames(names: string[]): string {\n  return '';\n}\n\nexport function maxPrice(prices: number[]): number | null {\n  return null;\n}\n",
      [
        {
          name: 'چسباندن نام‌ها',
          code: "assert.equal(sol.joinNames(['آرش', 'سارا']), 'آرش, سارا');\nassert.equal(sol.joinNames(['یک']), 'یک');\nassert.equal(sol.joinNames([]), '');",
        },
        {
          name: 'بزرگ‌ترین قیمت',
          code: 'assert.equal(sol.maxPrice([120, 80, 250]), 250);\nassert.equal(sol.maxPrice([7]), 7);',
        },
        {
          name: 'قیمت‌های منفی',
          code: 'assert.equal(sol.maxPrice([-5, -2]), -2);\nassert.equal(sol.maxPrice([]), null);',
        },
      ],
      "export function joinNames(names: string[]): string {\n  let line = '';\n  for (let i = 0; i < names.length; i++) {\n    if (i === 0) {\n      line = names[i];\n    } else {\n      line = line + ', ' + names[i];\n    }\n  }\n  return line;\n}\n\nexport function maxPrice(prices: number[]): number | null {\n  if (prices.length === 0) return null;\n  let max = prices[0];\n  for (let i = 1; i < prices.length; i++) {\n    if (prices[i] > max) max = prices[i];\n  }\n  return max;\n}\n",
      [
        'جداکننده بین نام‌ها «, » است و بعد از نام آخر نمی‌آید.',
        'بزرگ‌ترین را با اولین عنصر شروع کن، نه با صفر؛ وگرنه فهرست منفی جواب غلط می‌دهد.',
      ],
      ['joinNames جداکننده را فقط بین نام‌ها می‌گذارد', 'فهرست خالی رشته‌ی خالی می‌دهد', 'maxPrice از عنصر اول شروع می‌کند'],
    ),
  ],
  allowed_concepts: [...C7L1],
};

const objectsLab: LessonLab = {
  lesson_id: 'programming-foundations-c7-l2',
  intro: 'شیء داده را با نام نگه می‌دارد، نه با ترتیب. اینجا شیء می‌سازی، با نقطه و براکت ویژگی می‌خوانی و تعداد ویژگی‌ها را با Object.keys می‌شمری.',
  worked_example: {
    title: 'مثال حل‌شده: ساختن شیء جدید از چند ویژگی انتخاب‌شده',
    body: 'مسئله: از یک شیء بزرگ فقط چند ویژگی را می‌خواهی و باید شیء جدیدی بسازی. حل: اول یک شیء خالی برای نتیجه بساز. دوم فهرست نام‌های مورد نظر را با حلقه بپیمای. سوم در هر دور نام را از فهرست بخوان و مقدارش را با براکت از شیء اصلی بگیر: obj[key]. نقطه اینجا کار نمی‌کند، چون نام ثابت نیست. چهارم همان مقدار را با براکت در شیء نتیجه بگذار: result[key] = obj[key]. پنجم نتیجه را برگردان؛ اگر فهرست نام‌ها خالی بود شیء خالی برمی‌گردد و شیء اصلی دست‌نخورده می‌ماند.',
    code: {
      language: 'typescript',
      code: 'export function pick(obj, keys) {\n  const result = {};\n  for (let i = 0; i < keys.length; i++) {\n    const key = keys[i];\n    result[key] = obj[key];\n  }\n  return result;\n}\n\npick({ a: 1, b: 2, c: 3 }, ["a", "c"]); // { a: 1, c: 3 }\npick({ a: 1 }, []);                     // {}',
    },
  },
  main: tsTask(
    'main',
    'دو تابع را export کن. makeUser(name, age) یک شیء با دو ویژگی name و age برگرداند. countKeys(obj) تعداد ویژگی‌های شیء را با Object.keys برگرداند.',
    'export function makeUser(name: string, age: number) {\n  return {};\n}\n\nexport function countKeys(obj): number {\n  return 0;\n}\n',
    [
      {
        name: 'ساخت شیء',
        code: "const user = sol.makeUser('آرش', 30);\nassert.equal(user.name, 'آرش');\nassert.equal(user.age, 30);\nassert.equal(Object.keys(user).length, 2);",
      },
      {
        name: 'مقدارهای مرزی در شیء',
        code: "const empty = sol.makeUser('', 0);\nassert.equal(empty.name, '');\nassert.equal(empty.age, 0);\nassert.equal(Object.keys(empty).length, 2);",
      },
      {
        name: 'شمردن ویژگی‌ها',
        code: 'assert.equal(sol.countKeys({}), 0);\nassert.equal(sol.countKeys({ a: 1 }), 1);\nassert.equal(sol.countKeys({ a: 1, b: 2, c: 3 }), 3);',
      },
    ],
    'export function makeUser(name: string, age: number) {\n  return { name: name, age: age };\n}\n\nexport function countKeys(obj): number {\n  return Object.keys(obj).length;\n}\n',
    [
      'شیء با آکولاد ساخته می‌شود و هر ویژگی یک جفت نام و مقدار است.',
      'برای شمردن، اول فهرست نام‌ها را با Object.keys بگیر و بعد length را بخوان.',
      'شیء خالی هم صفر ویژگی دارد؛ حالت خاصی لازم نیست.',
    ],
    ['makeUser شیء با دو ویژگی برمی‌گرداند', 'countKeys از Object.keys استفاده می‌کند', 'شیء خالی صفر می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'دو تابع را export کن. makeBook(title, pages) یک شیء با دو ویژگی title و pages برگرداند. readField(obj, key) مقدار ویژگی را با نامی که در key آمده برگرداند و اگر ویژگی نبود undefined بدهد.',
      "export function makeBook(title: string, pages: number) {\n  return {};\n}\n\nexport function readField(obj, key: string): number {\n  return 0;\n}\n",
      [
        {
          name: 'ساخت کتاب',
          code: "const book = sol.makeBook('بوف کور', 120);\nassert.equal(book.title, 'بوف کور');\nassert.equal(book.pages, 120);\nassert.equal(Object.keys(book).length, 2);",
        },
        {
          name: 'خواندن با براکت',
          code: "assert.equal(sol.readField({ a: 7, b: 9 }, 'b'), 9);\nassert.equal(sol.readField({ a: 7 }, 'a'), 7);",
        },
        {
          name: 'ویژگی ناموجود',
          code: "assert.equal(sol.readField({ a: 7 }, 'z'), undefined);",
        },
      ],
      "export function makeBook(title: string, pages: number) {\n  return { title: title, pages: pages };\n}\n\nexport function readField(obj, key: string): number {\n  return obj[key];\n}\n",
      [
        'نام ویژگی اینجا در متغیر key است، پس نقطه جواب نمی‌دهد.',
        'برای ویژگی ناموجود همان undefined برمی‌گردد و خطا نمی‌دهد.',
      ],
      ['makeBook دو ویژگی دارد', 'readField از براکت با متغیر استفاده می‌کند', 'ویژگی ناموجود undefined می‌دهد'],
    ),
    tsTask(
      'b',
      'دو تابع را export کن. describeProduct(product) رشته‌ی «NAME: PRICE» را برگرداند، مثلاً «کیبورد: 1200». hasKey(obj, key) فقط وقتی true بدهد که آن ویژگی در شیء باشد.',
      "export function describeProduct(product): string {\n  return '';\n}\n\nexport function hasKey(obj, key: string): boolean {\n  return false;\n}\n",
      [
        {
          name: 'توصیف محصول',
          code: "assert.equal(sol.describeProduct({ name: 'کیبورد', price: 1200 }), 'کیبورد: 1200');\nassert.equal(sol.describeProduct({ name: 'ماوس', price: 0 }), 'ماوس: 0');",
        },
        {
          name: 'وجود ویژگی',
          code: "assert.equal(sol.hasKey({ a: 1 }, 'a'), true);\nassert.equal(sol.hasKey({ a: 1, b: 2 }, 'b'), true);",
        },
        {
          name: 'ویژگی غایب و شیء خالی',
          code: "assert.equal(sol.hasKey({ a: 1 }, 'b'), false);\nassert.equal(sol.hasKey({}, 'a'), false);",
        },
      ],
      "export function describeProduct(product): string {\n  return `${product.name}: ${product.price}`;\n}\n\nexport function hasKey(obj, key: string): boolean {\n  return obj[key] !== undefined;\n}\n",
      [
        'برای توصیف، هر دو ویژگی را با نقطه بخوان و در رشته‌ی قالب‌دار بگذار.',
        'برای وجود ویژگی، مقدار آن را با undefined مقایسه کن.',
      ],
      ['describeProduct هر دو ویژگی را با نقطه می‌خواند', 'hasKey برای ویژگی غایب false می‌دهد', 'شیء خالی همیشه false می‌دهد'],
    ),
    tsTask(
      'c',
      'دو تابع را export کن. addStock(product, stock) ویژگی stock را به شیء اضافه کند و همان شیء را برگرداند. sumValues(obj) جمع مقدارهای عددی شیء را با Object.keys برگرداند و برای شیء خالی صفر بدهد.',
      'export function addStock(product, stock: number) {\n  return product;\n}\n\nexport function sumValues(obj): number {\n  return 0;\n}\n',
      [
        {
          name: 'افزودن ویژگی',
          code: "const product = { a: 1 };\nconst result = sol.addStock(product, 5);\nassert.equal(result.stock, 5);\nassert.equal(result.a, 1);\nassert.equal(Object.keys(result).length, 2);",
        },
        {
          name: 'افزودن به شیء خالی',
          code: 'const empty = sol.addStock({}, 0);\nassert.equal(empty.stock, 0);\nassert.equal(Object.keys(empty).length, 1);',
        },
        {
          name: 'جمع مقدارها',
          code: 'assert.equal(sol.sumValues({}), 0);\nassert.equal(sol.sumValues({ a: 5 }), 5);\nassert.equal(sol.sumValues({ a: 1, b: 2, c: 3 }), 6);',
        },
      ],
      'export function addStock(product, stock: number) {\n  product.stock = stock;\n  return product;\n}\n\nexport function sumValues(obj): number {\n  let total = 0;\n  const keys = Object.keys(obj);\n  for (let i = 0; i < keys.length; i++) {\n    total = total + obj[keys[i]];\n  }\n  return total;\n}\n',
      [
        'افزودن ویژگی با یک انتساب ساده انجام می‌شود: product.stock = stock.',
        'برای جمع، اول نام‌ها را با Object.keys بگیر و بعد هر مقدار را با براکت بخوان.',
        'شیء خالی هیچ کلیدی ندارد، پس حلقه اجرا نمی‌شود و صفر می‌ماند.',
      ],
      ['addStock ویژگی را اضافه می‌کند', 'sumValues از Object.keys استفاده می‌کند', 'شیء خالی صفر می‌دهد'],
    ),
  ],
  allowed_concepts: [...C7L2],
};

const problemSolvingLab: LessonLab = {
  lesson_id: 'programming-foundations-c7-l3',
  intro: 'این درس درباره‌ی ساختن کد تازه نیست؛ درباره‌ی پیدا کردن خطاست. اول یک کد خراب را درست می‌کنی، بعد ترتیب گام‌های دیباگ و خواندن پیام خطا را می‌نویسی.',
  worked_example: {
    title: 'مثال حل‌شده: از تست ردشده به خطا برس',
    body: 'مسئله: تابعی تست را رد می‌کند و پیام خطایی هم نیست. حل: اول تست را بخوان و ورودی و خروجی انتظاری را بنویس. دوم همان را با ورودی کوچک‌تر بازتولید کن: میانگین یک فهرست خالی. سوم مقدارهای میانی را چاپ کن: جمع صفر است اما تقسیم بر صفر NaN می‌دهد. چهارم جایی که با انتظار فرق می‌کند را به یک شرط محدود کن: حالت خالی بررسی نشده. پنجم شرط را اضافه کن و تست را دوباره اجرا کن تا مطمئن شوی چیز دیگری نشکسته.',
    code: {
      language: 'typescript',
      code: 'function average(numbers: number[]): number {\n  let total = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    total = total + numbers[i];\n  }\n  return total / numbers.length;\n}\n\naverage([]); // NaN؛ تست انتظار 0 دارد',
    },
  },
  main: tsTask(
    'main',
    'تابع sumAll در فایل starter یک باگ منطقی دارد: تست‌ها رد می‌شوند و هیچ پیام خطایی نمی‌گیری. با تست‌های ردشده شروع کن و باگ را پیدا و درست کن. تابع باید جمع همه‌ی عضوها را بدهد، برای فهرست خالی صفر و برای فهرست تک‌عضوی همان عضو.',
    'export function sumAll(numbers: number[]): number {\n  let total = 0;\n  for (let i = 0; i < numbers.length - 1; i++) {\n    total = total + numbers[i];\n  }\n  return total;\n}\n',
    [
      {
        name: 'جمع فهرست سه‌عضوی',
        code: 'assert.equal(sol.sumAll([1, 2, 3]), 6);',
      },
      {
        name: 'عضو آخر هم در جمع می‌آید',
        code: 'assert.equal(sol.sumAll([10, 20]), 30);\nassert.equal(sol.sumAll([4, 5, 6, 7]), 22);',
      },
      {
        name: 'فهرست تک‌عضوی',
        code: 'assert.equal(sol.sumAll([5]), 5);',
      },
      {
        name: 'فهرست خالی',
        code: 'assert.equal(sol.sumAll([]), 0);',
      },
    ],
    'export function sumAll(numbers: number[]): number {\n  let total = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    total = total + numbers[i];\n  }\n  return total;\n}\n',
    [
      'پیام خطایی نداری، پس خطا منطقی است؛ خروجی را با انتظار مقایسه کن.',
      'یک فهرست دو عضوی مثل [1, 2] را دستی حساب کن و ببین کدام عضو در جمع نیامده.',
      'شرط حلقه را نگاه کن: باید کوچک‌تر از length باشد، نه کوچک‌تر از length - 1.',
    ],
    ['باگ شرط حلقه پیدا شده', 'عضو آخر در جمع می‌آید', 'فهرست خالی صفر و فهرست تک‌عضوی همان عضو را می‌دهد'],
  ),
  variants: [
    {
      id: 'a',
      kind: 'ordering',
      prompt:
        'کدی خروجی غلط می‌دهد و هیچ پیامی هم نیست. چهار کاری که در این حالت انجام می‌دهی را به ترتیب بنویس: مقدارهای میانی را چاپ کن (چاپ)، خروجی درست را دقیق بنویس (انتظار)، تغییر را اعمال کن و تست‌ها را دوباره اجرا کن (اصلاح)، با کوچک‌ترین ورودی خطا را بازتولید کن (بازتولید). واژه‌ها را با فاصله بنویس.',
      tests: [],
      order: ['انتظار', 'بازتولید', 'چاپ', 'اصلاح'],
      criteria: ['ترتیب انتظار، سپس بازتولید، سپس چاپ، سپس اصلاح'],
      solution: 'انتظار بازتولید چاپ اصلاح',
      hints: ['تا انتظار را ننوشته باشی، نمی‌دانی کدام خروجی غلط است.', 'چاپ میانی بعد از داشتن یک ورودی کوچک معنا دارد.'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt:
        'پیام خطا این است: TypeError: Cannot read properties of undefined (reading «name») در خط ۱۲. از این پیام چه می‌فهمی و اولین کاری که می‌کنی چیست؟',
      tests: [],
      keywords: ['نوع', 'ویژگی', 'بررسی'],
      criteria: ['نوع خطا را از خط اول می‌خواند', 'می‌گوید شیء undefined بوده', 'بررسی وجود شیء پیش از دسترسی را می‌گوید'],
      solution:
        'نوع خطا TypeError است و می‌گوید چیزی که undefined بوده ویژگی name از آن خواسته شده؛ اول خط ۱۲ را می‌بینم و بررسی می‌کنم شیء ورودی وجود دارد یا نه و پیش از دسترسی به ویژگی، خود شیء را چک می‌کنم.',
      hints: ['خط اول پیام نوع خطا و ویژگی خواسته‌شده را می‌گوید.', 'کدام خط از پیام به کد خودت اشاره دارد؟'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt: 'برنامه‌ات اجرا می‌شود و خروجی هم می‌دهد، اما جواب غلط است. این کدام دسته از خطاست و برای پیدا کردنش چه می‌کنی؟',
      tests: [],
      keywords: ['منطقی', 'چاپ', 'انتظار'],
      criteria: ['دسته‌ی خطا را منطقی می‌داند', 'کوچک کردن ورودی یا چاپ میانی را می‌گوید'],
      solution:
        'خطای منطقی است، چون پیامی ندارد و فقط خروجی غلط است؛ ورودی را کوچک می‌کنم، مقدارهای میانی را چاپ می‌کنم و با انتظار مقایسه می‌کنم تا جایی که فرق می‌کند پیدا شود.',
      hints: ['اگر پیام خطا نداری، دسته را از روی خروجی تشخیص بده.', 'مقدارها را در نقطه‌های میانی ببین.'],
    },
  ],
  allowed_concepts: [...C7L3],
};

const domLab: LessonLab = {
  lesson_id: 'programming-foundations-c8-l1',
  intro: 'صفحه با DOM زنده می‌شود: عنصر را انتخاب می‌کنی، متن یا کلاسش را عوض می‌کنی و شنونده روی رویداد ثبت می‌کنی. اینجا یک صفحه‌ی کوچک با script می‌نویسی؛ آزمون‌ها متن script را می‌خوانند، چون مرورگری در کار نیست.',
  worked_example: {
    title: 'مثال حل‌شده: چرا شنونده کار نمی‌کند',
    body: 'مسئله: شنونده‌ای روی دکمه ثبت کرده‌ای اما کلیک هیچ کاری نمی‌کند و کنسول خطا می‌دهد. حل: اول پیام را بخوان: Cannot read properties of null یعنی انتخابگر چیزی پیدا نکرده. دوم علت را پیدا کن: اسکریپت در head و پیش از عنصر اجرا شده و در آن لحظه عنصر در درخت نیست. سوم اسکریپت را به انتهای body ببر تا هر دو عنصر پیش از اجرا ساخته شده باشند. چهارم انتخاب و ثبت شنونده را دوباره اجرا کن و ببین کلیک جواب می‌دهد.',
    code: {
      language: 'html',
      code: `<body>
  <p id="out">آماده</p>
  <button id="go">برو</button>

  <script>
    const out = document.querySelector('#out');
    const button = document.querySelector('#go');

    function run() {
      out.textContent = 'رفت';
    }

    button.addEventListener('click', run);
  </script>
</body>`,
    },
  },
  main: htmlTask(
    'main',
    'صفحه‌ای بساز با پاراگرافی به شناسه‌ی output که متنش 0 است و دکمه‌ای به شناسه‌ی add. در script عنصر output را با querySelector انتخاب کن، یک شمارنده نگه دار و با addEventListener روی رویداد click متن output را با textContent به عدد جدید به‌روز کن؛ با هر کلیک یک واحد اضافه شود.',
    [
      scriptCheck(
        'انتخاب عنصر خروجی',
        String.raw`assert.ok(has(/querySelector\(\s*['"]#output['"]\s*\)/), 'عنصر output با querySelector و شناسه انتخاب نشده');`,
      ),
      scriptCheck(
        'ثبت شنونده‌ی کلیک',
        String.raw`assert.ok(has(/addEventListener\(\s*['"]click['"]/), 'شنونده‌ی click با addEventListener ثبت نشده');`,
      ),
      scriptCheck(
        'به‌روزرسانی متن با textContent',
        String.raw`assert.ok(has(/\.textContent\s*=/), 'متن باید با textContent نوشته شود، نه با innerHTML');`,
      ),
      scriptCheck(
        'شنونده روی دکمه',
        String.raw`assert.ok(has(/querySelector\(\s*['"]#add['"]\s*\)[\s\S]{0,200}addEventListener/), 'شنونده باید روی دکمه‌ای ثبت شود که با شناسه add انتخاب شده');`,
      ),
    ],
    `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>شمارنده</title>
</head>
<body>
  <p id="output">0</p>
  <button id="add">افزودن</button>

  <script>
    const output = document.querySelector('#output');
    let count = 0;

    function showCount() {
      count = count + 1;
      output.textContent = count;
    }

    document.querySelector('#add').addEventListener('click', showCount);
  </script>
</body>
</html>`,
    [
      'اول عنصرها را با querySelector انتخاب کن؛ انتخابگر شناسه با # شروع می‌شود.',
      'شنونده با addEventListener روی رویداد click ثبت می‌شود.',
      'شمارنده را در یک متغیر نگه دار و متن را با textContent بنویس.',
    ],
    ['عنصر output با querySelector انتخاب شده', 'addEventListener برای click ثبت شده', 'متن با textContent به‌روز می‌شود', 'دکمه با شناسه add انتخاب شده'],
  ),
  variants: [
    htmlTask(
      'a',
      'صفحه‌ای بساز با divی به شناسه‌ی box و دکمه‌ای به شناسه‌ی highlight. با کلیک روی دکمه، کلاس active را با classList.add به box اضافه کن.',
      [
        scriptCheck(
          'افزودن کلاس',
          String.raw`assert.ok(has(/classList\.add\(\s*['"]active['"]\s*\)/), 'کلاس active با classList.add اضافه نشده');`,
        ),
        scriptCheck(
          'ثبت شنونده',
          String.raw`assert.ok(has(/addEventListener\(\s*['"]click['"]/), 'شنونده‌ی click با addEventListener ثبت نشده');`,
        ),
        scriptCheck(
          'انتخاب جعبه',
          String.raw`assert.ok(has(/querySelector\(\s*['"]#box['"]\s*\)/), 'عنصر box با querySelector و شناسه انتخاب نشده');`,
        ),
      ],
      `<div id="box">متن</div>
<button id="highlight">برجسته کن</button>

<script>
  const box = document.querySelector('#box');

  function highlight() {
    box.classList.add('active');
  }

  document.querySelector('#highlight').addEventListener('click', highlight);
</script>`,
      ['کلاس را با classList.add و نام دقیق active اضافه کن.', 'شنونده روی دکمه ثبت می‌شود، نه روی div.'],
      ['classList.add با نام active', 'addEventListener برای click', 'انتخاب box با شناسه'],
    ),
    htmlTask(
      'b',
      'صفحه‌ای بساز با پاراگرافی به شناسه‌ی message و دکمه‌ای به شناسه‌ی save. با کلیک، متن message را با textContent به «ذخیره شد» تغییر بده و کلاس done را با classList.add به همان پاراگراف اضافه کن.',
      [
        scriptCheck(
          'تغییر متن',
          String.raw`assert.ok(has(/\.textContent\s*=/), 'متن باید با textContent نوشته شود');`,
        ),
        scriptCheck(
          'افزودن کلاس',
          String.raw`assert.ok(has(/classList\.add\(\s*['"]done['"]\s*\)/), 'کلاس done با classList.add اضافه نشده');`,
        ),
        scriptCheck(
          'ثبت شنونده',
          String.raw`assert.ok(has(/addEventListener\(\s*['"]click['"]/), 'شنونده‌ی click با addEventListener ثبت نشده');`,
        ),
        scriptCheck(
          'انتخاب پاراگراف',
          String.raw`assert.ok(has(/querySelector\(\s*['"]#message['"]\s*\)/), 'عنصر message با querySelector و شناسه انتخاب نشده');`,
        ),
      ],
      `<p id="message">پیام</p>
<button id="save">ذخیره</button>

<script>
  const message = document.querySelector('#message');

  function save() {
    message.textContent = 'ذخیره شد';
    message.classList.add('done');
  }

  document.querySelector('#save').addEventListener('click', save);
</script>`,
      ['هم متن و هم کلاس را در همان تابع شنونده عوض کن.', 'نام کلاس دقیقاً done است.'],
      ['textContent نوشته شده', 'classList.add با نام done', 'شنونده روی click', 'انتخاب message با شناسه'],
    ),
    htmlTask(
      'c',
      'صفحه‌ای بساز با پاراگرافی به شناسه‌ی status که متن اولیه‌اش «آماده» است و دو دکمه: یکی به شناسه‌ی start با متن «شروع» و یکی به شناسه‌ی finish با متن «پایان». با کلیک روی start متن status به «در حال اجرا» و با کلیک روی finish به «تمام شد» تغییر کند؛ هر دکمه شنونده‌ی click جداگانه دارد.',
      [
        scriptCheck(
          'دو شنونده‌ی جدا',
          String.raw`assert.ok((script.match(/addEventListener\(\s*['"]click['"]/g) ?? []).length >= 2, 'دو شنونده‌ی click لازم است، یکی برای هر دکمه');`,
        ),
        scriptCheck(
          'انتخاب هر دو دکمه',
          String.raw`assert.ok(has(/querySelector\(\s*['"]#start['"]\s*\)/) && has(/querySelector\(\s*['"]#finish['"]\s*\)/), 'هر دو دکمه باید با شناسه انتخاب شوند');`,
        ),
        scriptCheck(
          'متن شروع',
          String.raw`assert.ok(has(/textContent\s*=\s*['"]در حال اجرا['"]/), 'کلیک روی start باید متن status را «در حال اجرا» کند');`,
        ),
        scriptCheck(
          'متن پایان',
          String.raw`assert.ok(has(/textContent\s*=\s*['"]تمام شد['"]/), 'کلیک روی finish باید متن status را «تمام شد» کند');`,
        ),
      ],
      `<p id="status">آماده</p>
<button id="start">شروع</button>
<button id="finish">پایان</button>

<script>
  const status = document.querySelector('#status');

  function start() {
    status.textContent = 'در حال اجرا';
  }

  function finish() {
    status.textContent = 'تمام شد';
  }

  document.querySelector('#start').addEventListener('click', start);
  document.querySelector('#finish').addEventListener('click', finish);
</script>`,
      ['برای هر دکمه یک شنونده‌ی جدا ثبت کن.', 'هر شنونده متن مخصوص خودش را می‌نویسد؛ دو متن متفاوت لازم است.'],
      ['دو addEventListener برای click', 'انتخاب start و finish', 'متن «در حال اجرا» برای شروع', 'متن «تمام شد» برای پایان'],
    ),
  ],
  allowed_concepts: [...C8L1],
};

const cleanCodeLab: LessonLab = {
  lesson_id: 'programming-foundations-c8-l2',
  intro: 'کد کارکننده کافی نیست؛ باید فردا هم خوانده شود. اینجا یک کد شلوغ را بازنویسی می‌کنی: رفتار باید همان بماند و ساختار تمیزتر شود.',
  worked_example: {
    title: 'مثال حل‌شده: نام گویا و حذف متغیرهای مبهم',
    body: 'مسئله: تابعی داری که با نام d و پارامترهای p و q کار می‌کند و دو هفته بعد نمی‌فهمی هر کدام چیست. حل: اول کار تابع را در یک جمله بنویس: قیمت واحد ضربدر تعداد، به‌علاوه‌ی مالیات. دوم نام را از زبان دامنه انتخاب کن: orderTotal. سوم پارامترها را هم‌نام معنایشان کن: unitPrice و quantity، و نرخ مالیات را با یک مقدار پیش‌فرض مشخص کن. چهارم متغیرهای میانی را طوری نام‌گذاری کن که خواندن محاسبه یک خط باشد: subtotal و tax. نام گویا، کامنت «این چیست» را حذف می‌کند.',
    code: {
      language: 'typescript',
      code: `// پیش از بازنویسی
function d(p, q) {
  const x = p * q;
  const y = x * 0.09;
  return x + y;
}

// پس از بازنویسی
function orderTotal(unitPrice, quantity, taxRate = 0.09) {
  const subtotal = unitPrice * quantity;
  const tax = subtotal * taxRate;
  return subtotal + tax;
}`,
    },
  },
  main: tsTask(
    'main',
    'کد starter کار می‌کند اما حلقه‌ی جمع در دو تابع عیناً تکرار شده و نام متغیرها مبهم است. یک تابع کمکی به نام sum(values) بساز و export کن که جمع یک فهرست عدد را برگرداند، و در هر دو تابع از همان استفاده کن. رفتار subtotal و totalWithTax نباید عوض شود.',
    'export function subtotal(prices: number[]): number {\n  let t = 0;\n  for (let i = 0; i < prices.length; i++) {\n    t = t + prices[i];\n  }\n  return t;\n}\n\nexport function totalWithTax(prices: number[], rate: number): number {\n  let t = 0;\n  for (let i = 0; i < prices.length; i++) {\n    t = t + prices[i];\n  }\n  return t + t * rate;\n}\n',
    [
      {
        name: 'تابع کمکی وجود دارد',
        code: "assert.equal(typeof sol.sum, 'function');",
      },
      {
        name: 'جمع در تابع کمکی',
        code: 'assert.equal(sol.sum([]), 0);\nassert.equal(sol.sum([5]), 5);\nassert.equal(sol.sum([1, 2, 3]), 6);',
      },
      {
        name: 'رفتار subtotal',
        code: 'assert.equal(sol.subtotal([100, 50]), 150);\nassert.equal(sol.subtotal([]), 0);',
      },
      {
        name: 'رفتار totalWithTax',
        code: 'assert.equal(sol.totalWithTax([100], 0.1), 110);\nassert.equal(sol.totalWithTax([], 0.1), 0);\nassert.equal(sol.totalWithTax([100], 0), 100);',
      },
    ],
    'export function sum(values: number[]): number {\n  let total = 0;\n  for (let i = 0; i < values.length; i++) {\n    total = total + values[i];\n  }\n  return total;\n}\n\nexport function subtotal(prices: number[]): number {\n  return sum(prices);\n}\n\nexport function totalWithTax(prices: number[], rate: number): number {\n  const base = sum(prices);\n  return base + base * rate;\n}\n',
    [
      'بخش تکراری همان حلقه‌ی جمع است؛ آن را در تابعی با یک مسئولیت جدا کن.',
      'تابع کمکی را export کن تا آزمون بتواند وجودش را ببیند.',
      'بعد از جدا کردن، هر دو تابع باید همان خروجی قبلی را بدهند.',
    ],
    ['تابع sum وجود دارد و جمع را برمی‌گرداند', 'subtotal و totalWithTax رفتار قبلی را نگه داشته‌اند', 'حلقه‌ی جمع در دو تابع تکرار نشده'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع starter کار می‌کند اما نامش و نام پارامترهایش مبهم است. آن را به priceAfterDiscount(price, percent) تغییر نام بده و همان مقدار قبلی را برگردان: قیمت منهای درصد تخفیف.',
      'export function p(x: number, y: number): number {\n  return x - (x * y) / 100;\n}\n',
      [
        {
          name: 'نام تابع',
          code: "assert.equal(typeof sol.priceAfterDiscount, 'function');",
        },
        {
          name: 'رفتار تخفیف',
          code: 'assert.equal(sol.priceAfterDiscount(200, 25), 150);\nassert.equal(sol.priceAfterDiscount(100, 0), 100);',
        },
        {
          name: 'درصد کامل',
          code: 'assert.equal(sol.priceAfterDiscount(80, 100), 0);',
        },
      ],
      'export function priceAfterDiscount(price: number, percent: number): number {\n  return price - (price * percent) / 100;\n}\n',
      [
        'نام تابع و نام پارامترها هر دو باید عوض شوند.',
        'فرمول همان است؛ فقط نام‌ها گویا می‌شوند.',
      ],
      ['تابع با نام priceAfterDiscount export شده', 'رفتار قبلی حفظ شده', 'پارامترها نام گویا دارند'],
    ),
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'چه زمانی حذف کد تکراری اشتباه است؟ با یک مثال کوتاه توضیح بده.',
      tests: [],
      keywords: ['تغییر', 'متفاوت', 'انتزاع'],
      criteria: ['دلیل تغییر متفاوت را می‌گوید', 'به انتزاع نادرست اشاره می‌کند'],
      solution:
        'وقتی دو بخش شبیه هم به دلایل متفاوتی تغییر می‌کنند، ترکیب کردنشان یک انتزاع نادرست است و تغییر بعدی را سخت می‌کند؛ مثلاً دو محاسبه‌ی شبیه که یکی قانون مالیات است و دیگری قانون تخفیف.',
      hints: ['به دلیلی فکر کن که باعث تغییر کد می‌شود.', 'اگر دو بخش با هم تغییر نکنند، جدا ماندنشان بهتر است.'],
    },
    {
      id: 'c',
      kind: 'short-answer',
      prompt: 'چرا نام گویا از کامنت توضیحی بهتر است و یک تابع چه زمانی بیش از یک مسئولیت دارد؟',
      tests: [],
      keywords: ['نام', 'مسئولیت', 'خواندن'],
      criteria: ['نقش نام در خوانایی را می‌گوید', 'نشانه‌ی چندمسئولیتی بودن را می‌گوید'],
      solution:
        'نام گویا «چه چیزی» را می‌گوید و خواندن کد را ساده می‌کند، پس کامنت توضیحی لازم نیست؛ تابع وقتی بیش از یک مسئولیت دارد که برای توصیف کارش به «و» نیاز باشد یا نامش چند کار را به هم بچسباند.',
      hints: ['نام خوب چه چیزی را از خواننده دریغ می‌کند؟', 'به جمله‌ی توصیف تابع فکر کن؛ اگر «و» لازم شد چه معنایی دارد؟'],
    },
  ],
  allowed_concepts: [...C8L2],
};

const projectLab: LessonLab = {
  lesson_id: 'programming-foundations-c8-l3',
  intro: 'این درس درباره‌ی شروع کردن است: پروژه‌ی کوچک، مراحل قابل آزمایش و تصمیم برای مسیر بعدی. اینجا ترتیب مراحل ساخت را می‌چینی، دو تصمیم را توضیح می‌دهی و یک تابع کوچک با حالت مرزی می‌نویسی.',
  worked_example: {
    title: 'مثال حل‌شده: از یک جمله تا اولین commit',
    body: 'مسئله: می‌خواهی یک فهرست کارها بسازی و نمی‌دانی از کجا شروع کنی. حل: اول پروژه را در یک جمله بنویس: کار اضافه می‌کند و فهرست را نشان می‌دهد. دوم کوچک‌ترین نسخه را انتخاب کن: یک ورودی، یک دکمه و یک فهرست خالی. سوم مراحل را طوری بچین که هر کدام در پایان چیزی قابل دیدن بدهد: ساختار، افزودن یک آیتم، حذف یک آیتم. چهارم بعد از هر مرحله در مرورگر آزمایش کن و commit بزن؛ اگر مرحله‌ی بعد خراب شد، به همین نسخه برمی‌گردی.',
    code: {
      language: 'text',
      code: '۱. یک جمله: این پروژه چه کاری انجام می‌دهد؟\n۲. کوچک‌ترین نسخه: ورودی، دکمه، فهرست خالی\n۳. مرحله‌ی اول: افزودن یک آیتم\n۴. حالت مرزی: ورودی خالی',
    },
  },
  main: {
    id: 'main',
    kind: 'ordering',
    prompt:
      'می‌خواهی اولین پروژه‌ی کوچکت را بسازی و تحویل بدهی. چهار کاری که در این مسیر انجام می‌دهی را به ترتیب بنویس: آزمایش پروژه در مرورگر (آزمون)، ثبت نسخه‌ی سالم در گیت (ثبت)، ساختن همان نسخه (ساخت)، انتخاب کوچک‌ترین نسخه‌ای که یک کار مشخص انجام می‌دهد (انتخاب). واژه‌ها را با فاصله بنویس.',
    tests: [],
    order: ['انتخاب', 'ساخت', 'آزمون', 'ثبت'],
    criteria: ['ترتیب انتخاب، سپس ساخت، سپس آزمون، سپس ثبت'],
    solution: 'انتخاب ساخت آزمون ثبت',
    hints: ['تا نسخه‌ای ساخته نشود، چیزی برای آزمایش نیست.', 'ثبت در گیت بعد از آزمایش می‌آید تا نسخه‌ی سالم ذخیره شود.'],
  },
  variants: [
    {
      id: 'a',
      kind: 'short-answer',
      prompt: 'چرا پروژه‌ی کوچک تمام‌شده بهتر از پروژه‌ی بزرگ نیمه‌کاره است؟',
      tests: [],
      keywords: ['تمام', 'اعتماد', 'بزرگ'],
      criteria: ['تمام شدن را به تجربه و اعتماد وصل می‌کند', 'رها شدن پروژه‌ی بزرگ را می‌گوید'],
      solution:
        'چون پروژه‌ی کوچک تمام می‌شود و تجربه‌ی واقعی و اعتماد می‌سازد، در حالی که پروژه‌ی بزرگ معمولاً نیمه‌کاره رها می‌شود.',
      hints: ['به تجربه‌ای فکر کن که از یک چیز تمام‌شده می‌آید.', 'کدام پروژه احتمال رها شدنش بیشتر است؟'],
    },
    {
      id: 'b',
      kind: 'short-answer',
      prompt: 'برای انتخاب مسیر بعدی، چه کاری می‌کنی و چرا این کار از خواندن مقاله‌ی مقایسه‌ای دقیق‌تر است؟',
      tests: [],
      keywords: ['پروژه', 'علاقه', 'تجربه'],
      criteria: ['آزمون عملی با پروژه‌ی کوچک را می‌گوید', 'دلیل برتری تجربه بر مقایسه را می‌گوید'],
      solution:
        'در هر مسیر یک پروژه‌ی کوچک می‌سازم و یک هفته روی آن کار می‌کنم، بعد بر اساس علاقه و تجربه‌ی عملی تصمیم می‌گیرم؛ چون تجربه‌ی ساختن از مقایسه‌ی نظری دقیق‌تر است.',
      hints: ['به آزمون عملی فکر کن، نه به فهرست مقایسه.', 'چه چیزی را فقط با ساختن می‌شود فهمید؟'],
    },
    tsTask(
      'c',
      'تابع applyOperation(a, b, op) را export کن که چهار عمل را انجام دهد: برای «+» جمع، «-» تفریق، «*» ضرب و «/» تقسیم. اگر op یکی از این چهار عمل نبود یا تقسیم بر صفر بود، null برگردان.',
      'export function applyOperation(a: number, b: number, op: string): number | null {\n  return null;\n}\n',
      [
        {
          name: 'چهار عمل',
          code: "assert.equal(sol.applyOperation(6, 3, '+'), 9);\nassert.equal(sol.applyOperation(6, 3, '-'), 3);\nassert.equal(sol.applyOperation(6, 3, '*'), 18);\nassert.equal(sol.applyOperation(6, 3, '/'), 2);",
        },
        {
          name: 'تقسیم بر صفر',
          code: "assert.equal(sol.applyOperation(6, 0, '/'), null);\nassert.equal(sol.applyOperation(0, 0, '/'), null);",
        },
        {
          name: 'عمل ناشناخته',
          code: "assert.equal(sol.applyOperation(6, 3, '%'), null);\nassert.equal(sol.applyOperation(6, 3, ''), null);",
        },
        {
          name: 'صفر در بقیه‌ی عمل‌ها',
          code: "assert.equal(sol.applyOperation(0, 5, '*'), 0);\nassert.equal(sol.applyOperation(0, 5, '-'), -5);\nassert.equal(sol.applyOperation(5, 5, '-'), 0);",
        },
      ],
      "export function applyOperation(a: number, b: number, op: string): number | null {\n  if (op === '+') return a + b;\n  if (op === '-') return a - b;\n  if (op === '*') return a * b;\n  if (op === '/') {\n    if (b === 0) return null;\n    return a / b;\n  }\n  return null;\n}\n",
      [
        'برای هر عمل یک شرط با === بنویس و آخرین خط را null بگذار.',
        'تقسیم بر صفر را پیش از تقسیم بررسی کن؛ وگرنه نتیجه بی‌نهایت می‌شود.',
        'عمل ناشناخته نباید به شاخه‌ی تقسیم بیفتد.',
      ],
      ['چهار عمل درست محاسبه می‌شوند', 'تقسیم بر صفر null می‌دهد', 'عمل ناشناخته null می‌دهد'],
    ),
  ],
  allowed_concepts: [...C8L3],
};

export const PROGRAMMING_FOUNDATIONS_LABS: readonly LessonLab[] = [
  webLab,
  mindsetLab,
  helpLab,
  terminalLab,
  toolsLab,
  linuxLab,
  htmlLab,
  documentLab,
  linksLab,
  selectorLab,
  cascadeLab,
  boxLab,
  flexAxesLab,
  flexAlignLab,
  flexGrowLab,
  jsLab,
  typesLab,
  functionsLab,
  arraysLab,
  objectsLab,
  problemSolvingLab,
  domLab,
  cleanCodeLab,
  projectLab,
];
