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
const C5L1 = [...C3L2, 'variable', 'const-let', 'arithmetic-operators', 'template-string'];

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
  allowed_concepts: [...C5L1],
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

export const PROGRAMMING_FOUNDATIONS_LABS: readonly LessonLab[] = [
  webLab,
  mindsetLab,
  helpLab,
  terminalLab,
  toolsLab,
  linuxLab,
  htmlLab,
  documentLab,
  jsLab,
];
