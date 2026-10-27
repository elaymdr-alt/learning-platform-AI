import type { LabTask, LessonLab } from '../lab.js';

/** Cumulative concept sets per lesson that has a lab, in course order (see allowedConceptsUpTo). */
const C1L1 = [
  'shell',
  'terminal-emulator',
  'shell-prompt',
  'current-directory',
  'absolute-path',
  'relative-path',
  'dot-directory',
  'argument-quoting',
  'path-variable',
  'command-lookup',
  'man-page',
  'unix-tool',
];
const C1L2 = [
  ...C1L1,
  'pipe',
  'standard-stream',
  'file-redirection',
  'append-redirection',
  'input-redirection',
  'stderr-redirection',
  'tee-command',
  'command-substitution',
  'shell-conditional',
  'shell-loop',
  'shebang',
  'strict-mode',
  'shellcheck',
];
const C2L1 = [
  ...C1L2,
  'argument-list',
  'command-flag',
  'positional-parameter',
  'glob-pattern',
  'brace-expansion',
  'null-device',
  'pipeline-concurrency',
  'interactive-filter',
];
const C2L2 = [
  ...C2L1,
  'shell-variable',
  'variable-expansion',
  'environment-variable',
  'export-scope',
  'exit-code',
  'and-or-chain',
  'signal',
  'job-control',
  'permission-bits',
  'chmod-mode',
  'file-ownership',
  'superuser',
];
const C2L3 = [
  ...C2L2,
  'ssh-connection',
  'key-authentication',
  'ssh-config',
  'file-transfer',
  'terminal-multiplexer',
  'tmux-session',
  'dotfile',
  'shell-alias',
  'system-package-manager',
];
const C3L1 = [
  ...C2L3,
  'modal-editing',
  'normal-mode',
  'insert-mode',
  'vim-motion',
  'vim-operator',
  'vim-count',
  'text-object',
  'vim-undo',
];
const C3L2 = [
  ...C3L1,
  'language-server',
  'language-server-protocol',
  'code-intelligence',
  'go-to-definition',
  'find-references',
  'inline-completion',
  'inline-chat',
  'coding-agent',
];
const C4L1 = [
  ...C3L2,
  'debugging',
  'printf-debugging',
  'structured-logging',
  'log-level',
  'breakpoint',
  'step-debugging',
  'call-stack',
  'watchpoint',
  'record-replay',
  'system-call-tracing',
  'memory-sanitizer',
];
const C4L2 = [
  ...C4L1,
  'profiling',
  'wall-clock-time',
  'user-time',
  'sys-time',
  'resource-monitoring',
  'sampling-profiler',
  'tracing-profiler',
  'flame-graph',
  'heap-profiling',
  'benchmarking',
];

const tsTask = (
  id: string,
  prompt: string,
  starter: string,
  tests: LabTask['tests'],
  solution: string,
  hints: readonly string[],
  criteria: readonly string[],
): LabTask => ({ id, kind: 'code', prompt, language: 'typescript', starter, tests, criteria, solution, hints });

const orderTask = (
  id: string,
  prompt: string,
  order: readonly string[],
  hints: readonly string[],
  criteria: readonly string[],
): LabTask => ({
  id,
  kind: 'ordering',
  prompt,
  tests: [],
  order,
  criteria,
  solution: order.join(' '),
  hints,
});

const answerTask = (
  id: string,
  prompt: string,
  keywords: readonly string[],
  solution: string,
  hints: readonly string[],
  criteria: readonly string[],
): LabTask => ({ id, kind: 'short-answer', prompt, tests: [], keywords, criteria, solution, hints });

const shellLab: LessonLab = {
  lesson_id: 'missing-semester-c1-l1',
  intro:
    'شل پیش از اجرای هر دستور، خط را به واژه می‌شکند و بعد برنامه را در `$PATH` می‌جوید. اینجا همین دو کار را با تابع‌های ساده شبیه‌سازی می‌کنی، چون داور این درس نمی‌تواند یک ترمینال واقعی اجرا کند.',
  worked_example: {
    title: 'مثال حل‌شده: خط را با echo به واژه بشکن',
    body: 'مسئله: می‌خواهی ببینی شل از یک خط چه آرگومان‌هایی می‌سازد. حل: `echo` آرگومان‌هایش را همان‌طور که رسیده چاپ می‌کند، پس به جای دستور اصلی از `echo` استفاده کن. خط `echo a b` دو آرگومان دارد و دو واژه چاپ می‌کند. خط `echo "a b"` یک آرگومان دارد، چون نقل‌قول فاصله را بی‌اثر می‌کند. خط `echo a\\ b` هم یک آرگومان است، چون بک‌اسلش فاصله را فرار می‌دهد. پس تعداد آرگومان‌ها را نقل‌قول تعیین می‌کند، نه تعداد فاصله‌ها.',
    code: {
      language: 'console',
      code: 'missing:~$ echo a b\na b\nmissing:~$ echo "a b"\na b\nmissing:~$ echo a\\ b\na b',
    },
  },
  main: orderTask(
    'main',
    'دستور `date` را تایپ می‌کنی و Enter می‌زنی. چهار کاری که شل پشت سر هم انجام می‌دهد را به ترتیب بنویس: اجرای برنامه (اجرا)، نمایش خروجی روی ترمینال (چاپ)، شکستن خط به واژه‌ها (تجزیه)، گشتن دایرکتوری‌های `$PATH` (جستجو). واژه‌ها را با فاصله بنویس.',
    ['تجزیه', 'جستجو', 'اجرا', 'چاپ'],
    ['اول باید بدانی نام برنامه و آرگومان‌ها کدام‌اند.', 'جستجو در `$PATH` پیش از اجرا می‌آید.'],
    ['ترتیب تجزیه، سپس جستجو، سپس اجرا، سپس چاپ'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `splitArgs(line)` را export کن که یک خط دستور را به آرگومان‌هایش بشکند، همان‌طور که شل می‌شکند: فاصله جداکننده است، ولی متن داخل نقل‌قول دوگانه یک آرگومان می‌ماند و خودِ علامت نقل‌قول در نتیجه نمی‌آید. خط خالی یا فقط فاصله، فهرست خالی بدهد.',
      String.raw`export function splitArgs(line: string): string[] {
  return line.split(' ');
}`,
      [
        {
          name: 'دو واژه‌ی ساده',
          code: String.raw`assert.deepEqual(sol.splitArgs('echo hello'), ['echo', 'hello']);`,
        },
        {
          name: 'نقل‌قول یک آرگومان می‌سازد',
          code: String.raw`assert.deepEqual(sol.splitArgs('cat "My Notes.txt"'), ['cat', 'My Notes.txt']);`,
        },
        {
          name: 'خط خالی',
          code: String.raw`assert.deepEqual(sol.splitArgs('   '), []);`,
        },
        {
          name: 'فاصله‌های پشت سر هم',
          code: String.raw`assert.deepEqual(sol.splitArgs('echo  a   b'), ['echo', 'a', 'b']);`,
        },
      ],
      String.raw`export function splitArgs(line: string): string[] {
  const args: string[] = [];
  let current = '';
  let started = false;
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') {
      quoted = !quoted;
      started = true;
      continue;
    }
    if (ch === ' ' && !quoted) {
      if (started) args.push(current);
      current = '';
      started = false;
      continue;
    }
    current = current + ch;
    started = true;
  }
  if (started) args.push(current);
  return args;
}`,
      [
        'با `split` ساده نمی‌شود، چون باید بدانی داخل نقل‌قول هستی یا نه.',
        'یک متغیر برای «داخل نقل‌قول» و یک متغیر برای «آرگومان شروع شده» نگه دار.',
        'وقتی به فاصله‌ی بیرون از نقل‌قول رسیدی، آرگومان فعلی را push کن و رشته را خالی کن.',
      ],
      ['نقل‌قول آرگومان را یک تکه نگه می‌دارد', 'خط خالی فهرست خالی می‌دهد', 'فاصله‌های اضافی آرگومان خالی نمی‌سازند'],
    ),
    answerTask(
      'b',
      'در ترمینال `which cd` را می‌زنی و هیچ مسیری چاپ نمی‌شود، در حالی که `cd /tmp` کار می‌کند. با یک یا دو جمله توضیح بده چرا؛ در پاسخ واژه‌ی «داخلی» را به کار ببر.',
      ['داخل'],
      'چون `cd` دستور داخلی شل است و فایل اجرایی جداگانه ندارد؛ شل خودش آن را تفسیر می‌کند و چیزی در `$PATH` نیست که `which` پیدا کند.',
      ['به این فکر کن که `cd` دایرکتوری جاری خود شل را عوض می‌کند.', 'آیا برنامه‌ی جداگانه‌ای به نام `cd` وجود دارد؟'],
      ['می‌گوید `cd` دستور داخلی است', 'نتیجه می‌گیرد فایل اجرایی جدا ندارد'],
    ),
    tsTask(
      'c',
      'تابع `joinPath(base, target)` را export کن که مسیر `target` را نسبی به `base` حل کند: `.` یعنی همین دایرکتوری و `..` یعنی یک پله بالا. نتیجه همیشه مسیر مطلق باشد و بالاتر از ریشه نرو.',
      String.raw`export function joinPath(base: string, target: string): string {
  return base + '/' + target;
}`,
      [
        {
          name: 'مسیر ساده',
          code: String.raw`assert.equal(sol.joinPath('/home/user', 'docs'), '/home/user/docs');`,
        },
        {
          name: 'دو پله بالا',
          code: String.raw`assert.equal(sol.joinPath('/home/user/projects/src', '../../docs'), '/home/user/docs');`,
        },
        {
          name: 'نقطه یعنی همین‌جا',
          code: String.raw`assert.equal(sol.joinPath('/home/user', '.'), '/home/user');`,
        },
        {
          name: 'بالاتر از ریشه ممنوع',
          code: String.raw`assert.equal(sol.joinPath('/', '..'), '/');`,
        },
      ],
      String.raw`export function joinPath(base: string, target: string): string {
  const parts = base.split('/').filter((p) => p !== '');
  for (const piece of target.split('/')) {
    if (piece === '' || piece === '.') continue;
    if (piece === '..') {
      if (parts.length > 0) parts.pop();
      continue;
    }
    parts.push(piece);
  }
  return '/' + parts.join('/');
}`,
      [
        'مسیر را به بخش‌ها بشکن و بخش‌ها را یکی‌یکی پردازش کن.',
        '`..` یعنی آخرین بخش را بردار، ولی اگر فهرست خالی بود کاری نکن.',
        'در آخر بخش‌ها را با `/` به هم بچسبان و یک `/` هم اولش بگذار.',
      ],
      ['`.` دایرکتوری جاری را عوض نمی‌کند', '`..` یک بخش را حذف می‌کند', 'از ریشه بالاتر نمی‌رود'],
    ),
  ],
  allowed_concepts: [...C1L1],
};

const pipeLab: LessonLab = {
  lesson_id: 'missing-semester-c1-l2',
  intro:
    'لوله خروجی یک برنامه را به ورودی برنامه‌ی بعدی می‌دهد و تغییر مسیر همان جریان را به فایل می‌برد. داور ترمینال ندارد، پس این سه کار را روی فهرست خطوط شبیه‌سازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: tee چه چیزی را کجا می‌گذارد',
    body: 'مسئله: می‌خواهی بدانی در `verbose | tee run.log | grep CRITICAL` چه چیزی در فایل می‌ماند و چه چیزی روی صفحه می‌آید. حل: اول `tee` همه‌ی خطوطی را که از `verbose` می‌رسد در `run.log` می‌نویسد و همان خطوط را هم به مرحله‌ی بعد می‌دهد. دوم `grep` فقط خطوط `CRITICAL` را از آن جریان نگه می‌دارد. سوم نتیجه این است: فایل کامل است و صفحه فیلترشده. اگر جای `tee` از `>` استفاده کنی، مرحله‌ی بعد چیزی برای خواندن ندارد، چون `>` جریان را از زنجیره بیرون می‌برد.',
    code: {
      language: 'console',
      code: 'missing:~$ verbose | tee run.log | grep CRITICAL\nCRITICAL: disk almost full\nmissing:~$ wc -l run.log\n48 run.log',
    },
  },
  main: tsTask(
    'main',
    'تابع `countMatches(lines, word)` را export کن که همان کار `grep word | wc -l` را روی فهرستی از خطوط انجام دهد: تعداد خطوطی را برگرداند که `word` در آن‌ها هست. تطبیق حساس به بزرگی و کوچکی حروف است و هر خط فقط یک بار شمرده می‌شود، حتی اگر واژه چند بار در آن باشد.',
    String.raw`export function countMatches(lines: string[], word: string): number {
  return lines.length;
}`,
    [
      {
        name: 'دو خط از سه خط',
        code: String.raw`assert.equal(sol.countMatches(['error: disk', 'ok', 'error: net'], 'error'), 2);`,
      },
      {
        name: 'فهرست خالی',
        code: String.raw`assert.equal(sol.countMatches([], 'error'), 0);`,
      },
      {
        name: 'حساس به حروف',
        code: String.raw`assert.equal(sol.countMatches(['Error', 'error'], 'error'), 1);`,
      },
      {
        name: 'هر خط یک بار',
        code: String.raw`assert.equal(sol.countMatches(['error error'], 'error'), 1);`,
      },
    ],
    String.raw`export function countMatches(lines: string[], word: string): number {
  let count = 0;
  for (const line of lines) {
    if (line.indexOf(word) !== -1) {
      count = count + 1;
    }
  }
  return count;
}`,
    [
      '`grep` خط‌ها را نگه می‌دارد و `wc -l` آن‌ها را می‌شمارد؛ پس روی خط‌ها حلقه بزن.',
      '`indexOf` وقتی واژه در خط نیست ۱- برمی‌گرداند.',
      'شمارنده را برای هر خطی که تطبیق دارد یک واحد زیاد کن، نه برای هر تکرار واژه.',
    ],
    ['تعداد خطوط منطبق را می‌دهد', 'فهرست خالی صفر می‌دهد', 'تطبیق حساس به حروف است', 'هر خط یک بار شمرده می‌شود'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `writeLines(existing, incoming, append)` را export کن که رفتار `>` و `>>` را شبیه‌سازی کند: اگر `append` برابر `true` بود، خطوط تازه به انتهای خطوط قبلی اضافه شوند؛ وگرنه خطوط قبلی کنار گذاشته شوند و فقط خطوط تازه بمانند.',
      String.raw`export function writeLines(existing: string[], incoming: string[], append: boolean): string[] {
  return incoming;
}`,
      [
        {
          name: 'بازنویسی',
          code: String.raw`assert.deepEqual(sol.writeLines(['a'], ['b'], false), ['b']);`,
        },
        {
          name: 'افزودن',
          code: String.raw`assert.deepEqual(sol.writeLines(['a'], ['b'], true), ['a', 'b']);`,
        },
        {
          name: 'افزودن به فایل خالی',
          code: String.raw`assert.deepEqual(sol.writeLines([], ['b'], true), ['b']);`,
        },
      ],
      String.raw`export function writeLines(existing: string[], incoming: string[], append: boolean): string[] {
  if (append) {
    return existing.concat(incoming);
  }
  return incoming.slice();
}`,
      [
        '`>` فایل را از نو می‌نویسد، پس خطوط قبلی می‌روند.',
        '`>>` به انتها اضافه می‌کند، پس ترتیب مهم است: اول قدیمی‌ها، بعد تازه‌ها.',
      ],
      ['حالت بازنویسی فقط خطوط تازه را نگه می‌دارد', 'حالت افزودن خطوط قبلی را حفظ می‌کند', 'ترتیب خطوط در حالت افزودن درست است'],
    ),
    tsTask(
      'b',
      'تابع `teeFilter(lines, word)` را export کن که `| tee log | grep word` را شبیه‌سازی کند: شیئی با دو فیلد برگردان که `log` همه‌ی خطوط را دارد و `screen` فقط خطوطی را که `word` در آن‌ها هست.',
      String.raw`export function teeFilter(lines: string[], word: string) {
  return { log: [], screen: [] };
}`,
      [
        {
          name: 'فایل کامل، صفحه فیلترشده',
          code: String.raw`const r = sol.teeFilter(['error a', 'ok', 'error b'], 'error');
assert.deepEqual(r.log, ['error a', 'ok', 'error b']);
assert.deepEqual(r.screen, ['error a', 'error b']);`,
        },
        {
          name: 'ورودی خالی',
          code: String.raw`const empty = sol.teeFilter([], 'error');
assert.deepEqual(empty.log, []);
assert.deepEqual(empty.screen, []);`,
        },
        {
          name: 'بدون تطبیق',
          code: String.raw`const none = sol.teeFilter(['ok'], 'error');
assert.deepEqual(none.log, ['ok']);
assert.deepEqual(none.screen, []);`,
        },
      ],
      String.raw`export function teeFilter(lines: string[], word: string) {
  const log: string[] = [];
  const screen: string[] = [];
  for (const line of lines) {
    log.push(line);
    if (line.indexOf(word) !== -1) {
      screen.push(line);
    }
  }
  return { log, screen };
}`,
      [
        '`tee` جریان را قبل از فیلتر ذخیره می‌کند، پس فایل همه‌ی خطوط را دارد.',
        'دو فهرست جدا بساز و در یک حلقه هر دو را پر کن.',
      ],
      ['log همه‌ی خطوط را دارد', 'screen فقط خطوط منطبق را دارد', 'ورودی خالی هر دو را خالی می‌دهد'],
    ),
    orderTask(
      'c',
      'برای شمردن نام‌های پرتکرار در یک فایل لاگ، چهار مرحله را به ترتیب بنویس: شمارش تکرارها با `uniq -c` (uniq)، بیرون کشیدن نام کاربر با `sed` (sed)، نگه داشتن خطوط قطع ارتباط با `grep` (grep)، مرتب کردن خطوط با `sort` (sort). واژه‌ها را با فاصله بنویس.',
      ['grep', 'sed', 'sort', 'uniq'],
      ['تا خط‌های مربوط جدا نشوند، نام کاربری برای بیرون کشیدن نیست.', '`uniq -c` خطوط یکسان را فقط وقتی می‌شمارد که کنار هم باشند.'],
      ['ترتیب grep، سپس sed، سپس sort، سپس uniq'],
    ),
  ],
  allowed_concepts: [...C1L2],
};

const argsLab: LessonLab = {
  lesson_id: 'missing-semester-c2-l1',
  intro:
    'glob را شل پیش از اجرای برنامه باز می‌کند و سه جریان استاندارد را هم شل به هم وصل می‌کند. داور ترمینال ندارد، پس هر دو را با تابع‌های ساده بازسازی می‌کنی و همان قواعد درس را در آزمون‌ها می‌بینی.',
  worked_example: {
    title: 'مثال حل‌شده: یک الگو را با دست باز کن',
    body: 'مسئله: الگوی `?.py` با کدام نام‌ها منطبق است؟ حل: اول `?` را دقیقاً یک نویسه بگیر. دوم سه نام را یکی‌یکی بررسی کن: `a.py` چهار نویسه دارد و با «یک نویسه + `.py`» می‌خواند، پس منطبق است. `ab.py` پنج نویسه دارد و نویسه‌ی اضافه دارد، پس نمی‌خواند. `.py` سه نویسه دارد و جای `?` خالی می‌ماند، پس نمی‌خواند. سوم یادت باشد `*` با صفر نویسه هم می‌خواند، پس `report-*.txt` با `report-.txt` هم منطبق است.',
    code: {
      language: 'console',
      code: 'missing:~/project$ echo ?.py\na.py\nmissing:~/project$ echo report-*.txt\nreport-1.txt report-.txt',
    },
  },
  main: tsTask(
    'main',
    'تابع `expandGlob(pattern, names)` را export کن که همان کار شل را انجام دهد: از فهرست نام‌ها، آن‌هایی را برگرداند که با الگو می‌خوانند. در الگو فقط `*` (صفر یا چند نویسه) و `?` (دقیقاً یک نویسه) معنا دارند و بقیه‌ی نویسه‌ها خودشان. ترتیب نام‌ها حفظ شود و اگر هیچ نامی نخواند، فهرست خالی برگردد.',
    String.raw`export function expandGlob(pattern: string, names: string[]): string[] {
  const result: string[] = [];
  for (const name of names) {
    if (name === pattern) {
      result.push(name);
    }
  }
  return result;
}`,
    [
      {
        name: 'پسوند',
        code: String.raw`assert.deepEqual(sol.expandGlob('*.py', ['main.py', 'notes.txt', 'utils.py']), ['main.py', 'utils.py']);`,
      },
      {
        name: 'یک نویسه',
        code: String.raw`assert.deepEqual(sol.expandGlob('?.py', ['a.py', 'ab.py', '.py']), ['a.py']);`,
      },
      {
        name: 'ستاره تنها',
        code: String.raw`assert.deepEqual(sol.expandGlob('*', ['a', 'b']), ['a', 'b']);`,
      },
      {
        name: 'ستاره با صفر نویسه',
        code: String.raw`assert.deepEqual(sol.expandGlob('report-*.txt', ['report-1.txt', 'report-.txt', 'x.txt']), ['report-1.txt', 'report-.txt']);`,
      },
      {
        name: 'بدون تطبیق',
        code: String.raw`assert.deepEqual(sol.expandGlob('*.md', ['a.py']), []);`,
      },
      {
        name: 'کل نام بررسی می‌شود',
        code: String.raw`assert.deepEqual(sol.expandGlob('*.md', ['notes.md.bak']), []);`,
      },
      {
        name: 'نقطه یک نویسه‌ی معمولی است',
        code: String.raw`assert.deepEqual(sol.expandGlob('report.txt', ['report.txt', 'reportXtxt']), ['report.txt']);`,
      },
    ],
    String.raw`export function expandGlob(pattern: string, names: string[]): string[] {
  const special = '.^$+()[]{}|\\';
  let body = '';
  for (const ch of pattern) {
    if (ch === '*') {
      body = body + '.*';
    } else if (ch === '?') {
      body = body + '.';
    } else if (special.indexOf(ch) === -1) {
      body = body + ch;
    } else {
      body = body + '\\' + ch;
    }
  }
  const re = new RegExp('^' + body + '$');
  const result: string[] = [];
  for (const name of names) {
    if (re.test(name)) {
      result.push(name);
    }
  }
  return result;
}`,
    [
      'الگو را به یک regex تبدیل کن: `*` به `.*` و `?` به `.`.',
      'regex را با `^` و `$` ببند تا کل نام بررسی شود، نه بخشی از آن.',
      'نقطه در regex معنای ویژه دارد؛ اگر خودش را می‌خواهی باید فرار داده شود.',
    ],
    ['`*` هر تعداد نویسه را می‌گیرد', '`?` دقیقاً یک نویسه است', 'بدون تطبیق فهرست خالی است', 'ترتیب نام‌ها حفظ می‌شود'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `parseArgs(args)` را export کن که آرگومان‌های یک دستور را به دو گروه بشکند: هر آرگومانی که با `-` شروع شود پرچم است و بقیه آرگومان معمولی. شیئی با دو فیلد `flags` و `rest` برگردان و ترتیب هر گروه را حفظ کن.',
      String.raw`export function parseArgs(args: string[]) {
  return { flags: args, rest: [] };
}`,
      [
        {
          name: 'یک پرچم و یک مسیر',
          code: String.raw`const one = sol.parseArgs(['-l', 'folder/']);
assert.deepEqual(one.flags, ['-l']);
assert.deepEqual(one.rest, ['folder/']);`,
        },
        {
          name: 'پرچم گروه‌بندی‌شده',
          code: String.raw`const grouped = sol.parseArgs(['-la', 'x']);
assert.deepEqual(grouped.flags, ['-la']);
assert.deepEqual(grouped.rest, ['x']);`,
        },
        {
          name: 'بدون پرچم',
          code: String.raw`const none = sol.parseArgs(['a', 'b']);
assert.deepEqual(none.flags, []);
assert.deepEqual(none.rest, ['a', 'b']);`,
        },
      ],
      String.raw`export function parseArgs(args: string[]) {
  const flags: string[] = [];
  const rest: string[] = [];
  for (const arg of args) {
    if (arg.charAt(0) === '-') {
      flags.push(arg);
    } else {
      rest.push(arg);
    }
  }
  return { flags, rest };
}`,
      [
        'پرچم‌ها قراردادی‌اند و با `-` یا `--` شروع می‌شوند.',
        '`-la` یک پرچم است، نه دو پرچم؛ پس به تعداد نویسه‌های خط تیره تجزیه نکن.',
      ],
      ['پرچم‌ها در flags می‌آیند', 'آرگومان‌های معمولی در rest می‌آیند', 'ترتیب حفظ می‌شود'],
    ),
    tsTask(
      'b',
      'تابع `mergeStreams(stdout, stderr, target)` را export کن که رفتار `> file`، `2> file` و `&> file` را شبیه‌سازی کند: اگر `target` برابر `out` بود فقط خطوط stdout در فایل بنشیند، اگر `err` بود فقط خطوط stderr، و اگر `both` بود هر دو با هم و به همین ترتیب.',
      String.raw`export function mergeStreams(stdout: string[], stderr: string[], target: string): string[] {
  return stdout;
}`,
      [
        {
          name: 'فقط خروجی',
          code: String.raw`assert.deepEqual(sol.mergeStreams(['a'], ['boom'], 'out'), ['a']);`,
        },
        {
          name: 'فقط خطا',
          code: String.raw`assert.deepEqual(sol.mergeStreams(['a'], ['boom'], 'err'), ['boom']);`,
        },
        {
          name: 'هر دو',
          code: String.raw`assert.deepEqual(sol.mergeStreams(['a'], ['boom'], 'both'), ['a', 'boom']);`,
        },
        {
          name: 'خطای خالی',
          code: String.raw`assert.deepEqual(sol.mergeStreams(['a'], [], 'err'), []);`,
        },
      ],
      String.raw`export function mergeStreams(stdout: string[], stderr: string[], target: string): string[] {
  if (target === 'out') {
    return stdout.slice();
  }
  if (target === 'err') {
    return stderr.slice();
  }
  return stdout.concat(stderr);
}`,
      [
        '`>` فقط stdout را می‌برد و `2>` فقط stderr را.',
        '`&>` هر دو را به یک فایل می‌فرستد؛ ترتیب نوشتن اول stdout است.',
      ],
      ['حالت out فقط stdout را نگه می‌دارد', 'حالت err فقط stderr را نگه می‌دارد', 'حالت both هر دو را با ترتیب درست نگه می‌دارد'],
    ),
    answerTask(
      'c',
      'دستور `ls /nonexistent | grep pattern` را می‌زنی و پیام خطای `ls` باز هم روی صفحه دیده می‌شود. با یک یا دو جمله توضیح بده چرا و بگو با کدام نوشتار آن را هم به فایل می‌بری. در پاسخ نام جریان را `stderr` بنویس و نوشتار هدایت را هم بیاور (همان `2>` یا `2>&1`).',
      ['stderr', '2>'],
      'چون لوله فقط stdout را وصل می‌کند و stderr کانال جداگانه‌ای است که هدایت نشده؛ با `2>&1` پیش از لوله یا با `2>` جداگانه می‌شود آن را هم به فایل برد.',
      ['به این فکر کن که لوله کدام جریان را وصل می‌کند.', 'برای ادغام دو جریان یک نوشتار مشخص در شل هست.'],
      ['stderr را کانال جدا می‌داند', 'می‌گوید لوله فقط stdout را وصل می‌کند', 'راه‌حل هدایت صریح stderr را می‌دهد'],
    ),
  ],
  allowed_concepts: [...C2L1],
};

const envLab: LessonLab = {
  lesson_id: 'missing-semester-c2-l2',
  intro:
    'متغیر محیطی، کد بازگشت و رشته‌ی مجوز، سه قراردادی هستند که اسکریپت‌ها را قابل اتکا می‌کنند. داور ترمینال ندارد، پس هر سه را روی متن شبیه‌سازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: از خروجی printenv یک متغیر را بخوان',
    body: 'مسئله: خروجی `printenv` را داری و می‌خواهی مقدار یک متغیر را پیدا کنی. حل: اول هر خط یک جفت `KEY=VALUE` است. دوم خطی را بگرد که بخش پیش از علامت `=` عیناً همان نام باشد؛ اگر فقط شروع خط را مقایسه کنی، `DEB` خط `DEBUG=1` را هم می‌گیرد و این غلط است. سوم مقدار، هر چیزی است که بعد از اولین `=` می‌آید، حتی اگر خالی باشد؛ متغیر تعریف‌شده‌ی خالی با متغیر تعریف‌نشده یکی نیست. چهارم اگر چنین خطی نبود، مقدار پیش‌فرض را برگردان.',
    code: {
      language: 'console',
      code: 'missing:~$ printenv | grep HOME\nHOME=/home/alice\nmissing:~$ printenv | grep DEBUG\nDEBUG=',
    },
  },
  main: tsTask(
    'main',
    'تابع `readVar(envText, name, fallback)` را export کن که از متنی مثل خروجی `printenv` (هر خط یک `KEY=VALUE`) مقدار متغیر `name` را بخواند. اگر خطی با همان نام دقیق بود، مقدارش را برگردان؛ متغیر تعریف‌شده با مقدار خالی باید رشته‌ی خالی بدهد، نه مقدار پیش‌فرض. اگر هیچ خطی با آن نام نبود، `fallback` را برگردان.',
    String.raw`export function readVar(envText: string, name: string, fallback: string): string {
  return fallback;
}`,
    [
      {
        name: 'متغیر موجود',
        code: String.raw`assert.equal(sol.readVar('HOME=/home/alice\nLANG=en_US.UTF-8', 'HOME', '/tmp'), '/home/alice');`,
      },
      {
        name: 'متغیر غایب',
        code: String.raw`assert.equal(sol.readVar('HOME=/home/alice', 'TZ', 'UTC'), 'UTC');`,
      },
      {
        name: 'مقدار خالی',
        code: String.raw`assert.equal(sol.readVar('DEBUG=', 'DEBUG', 'off'), '');`,
      },
      {
        name: 'نام کوتاه‌تر تطبیق نمی‌کند',
        code: String.raw`assert.equal(sol.readVar('DEBUG=1', 'DEB', 'none'), 'none');`,
      },
    ],
    String.raw`export function readVar(envText: string, name: string, fallback: string): string {
  for (const line of envText.split('\n')) {
    const at = line.indexOf('=');
    if (at === -1) continue;
    if (line.slice(0, at) === name) {
      return line.slice(at + 1);
    }
  }
  return fallback;
}`,
    [
      'هر خط را از محل `=` به دو تکه بشکن و تکه‌ی اول را با نام مقایسه کن.',
      'مقایسه باید کامل باشد؛ `DEB` نباید با `DEBUG` بخواند.',
      'مقدار خالی هم یک مقدار است، پس نباید به مقدار پیش‌فرض بیفتد.',
    ],
    ['مقدار متغیر موجود را برمی‌گرداند', 'برای متغیر غایب پیش‌فرض می‌دهد', 'مقدار خالی را خالی نگه می‌دارد', 'تطبیق نام کامل است'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `runChain(statuses, ops)` را export کن که کد بازگشت نهایی یک زنجیره‌ی `&&` و `||` را بدهد: `statuses` کد هر دستور و `ops` عملگر بین آن‌هاست. اگر عملگر `&&` باشد و کد فعلی ناصفر، دستور بعدی اجرا نمی‌شود؛ اگر `||` باشد و کد فعلی صفر، دستور بعدی اجرا نمی‌شود. کد نهایی همان کد آخرین دستور اجراشده است.',
      String.raw`export function runChain(statuses: number[], ops: string[]): number {
  return statuses[statuses.length - 1];
}`,
      [
        {
          name: 'دو موفق',
          code: String.raw`assert.equal(sol.runChain([0, 0], ['&&']), 0);`,
        },
        {
          name: 'شکست اول زنجیره را می‌بندد',
          code: String.raw`assert.equal(sol.runChain([1, 0], ['&&']), 1);`,
        },
        {
          name: 'شکست با || ادامه می‌دهد',
          code: String.raw`assert.equal(sol.runChain([1, 0], ['||']), 0);`,
        },
        {
          name: 'موفقیت با || دستور بعد را رد می‌کند',
          code: String.raw`assert.equal(sol.runChain([0, 1], ['||']), 0);`,
        },
        {
          name: 'زنجیره‌ی سه‌تایی',
          code: String.raw`assert.equal(sol.runChain([1, 0, 0], ['&&', '||']), 0);`,
        },
      ],
      String.raw`export function runChain(statuses: number[], ops: string[]): number {
  let status = statuses[0];
  for (let i = 1; i < statuses.length; i++) {
    const op = ops[i - 1];
    if (op === '&&' && status !== 0) continue;
    if (op === '||' && status === 0) continue;
    status = statuses[i];
  }
  return status;
}`,
      [
        'کد جاری را از دستور اول شروع کن و یکی‌یکی جلو برو.',
        '`&&` با شکست می‌پرد و `||` با موفقیت.',
        'اگر دستوری اجرا نشود، کد جاری دست‌نخورده می‌ماند.',
      ],
      ['&& با شکست اتصال کوتاه می‌کند', '|| با موفقیت اتصال کوتاه می‌کند', 'کد نهایی آخرین دستور اجراشده است'],
    ),
    tsTask(
      'b',
      'تابع `modeToOctal(mode)` را export کن که رشته‌ی نه‌نویسی مجوز مثل `rwxr-x---` را به رشته‌ی سه‌رقمی مثل `750` برگرداند. در هر گروه سه‌نویسی `r` ارزش ۴، `w` ارزش ۲ و `x` ارزش ۱ دارد و `-` صفر است.',
      String.raw`export function modeToOctal(mode: string): string {
  return '000';
}`,
      [
        {
          name: 'مالک کامل، گروه خواندن و اجرا',
          code: String.raw`assert.equal(sol.modeToOctal('rwxr-x---'), '750');`,
        },
        {
          name: 'فایل معمولی',
          code: String.raw`assert.equal(sol.modeToOctal('rw-r--r--'), '644');`,
        },
        {
          name: 'همه‌چیز باز',
          code: String.raw`assert.equal(sol.modeToOctal('rwxrwxrwx'), '777');`,
        },
        {
          name: 'بدون هیچ مجوز',
          code: String.raw`assert.equal(sol.modeToOctal('---------'), '000');`,
        },
      ],
      String.raw`export function modeToOctal(mode: string): string {
  const values = [0, 0, 0];
  for (let i = 0; i < 9; i++) {
    const ch = mode.charAt(i);
    const group = Math.floor(i / 3);
    if (ch === 'r') values[group] = values[group] + 4;
    if (ch === 'w') values[group] = values[group] + 2;
    if (ch === 'x') values[group] = values[group] + 1;
  }
  return values.join('');
}`,
      [
        'هر سه نویسه یک گروه است: مالک، گروه، بقیه.',
        'در هر گروه ارزش‌ها را جمع کن، نه اینکه جای هم بگذاری.',
        '`-` هیچ ارزشی ندارد.',
      ],
      ['هر گروه به یک رقم تبدیل می‌شود', 'r=4 و w=2 و x=1', 'خط تیره صفر است', 'ترتیب گروه‌ها حفظ می‌شود'],
    ),
    answerTask(
      'c',
      'دستور `TZ=Asia/Tokyo date` را می‌زنی و بعد `echo $TZ` خالی است، در حالی که `date` زمان درست را نشان داد. با یک یا دو جمله توضیح بده چرا. در پاسخ واژه‌های «فرزند» و `export` را به کار ببر.',
      ['فرزند', 'export'],
      'چون متغیر فقط برای همان فرزند تنظیم شد و به محیط شل اضافه نشد؛ برای ماندگاری باید `export` بزنی.',
      ['به این فکر کن که متغیر پیش از دستور برای چه کسی تنظیم می‌شود.', 'تفاوت متغیر یک دستور با متغیر نشست چیست؟'],
      ['متغیر را مخصوص همان فرزند می‌داند', 'می‌گوید به محیط شل اضافه نشده', 'export را راه ماندگاری می‌داند'],
    ),
  ],
  allowed_concepts: [...C2L2],
};

const remoteLab: LessonLab = {
  lesson_id: 'missing-semester-c2-l3',
  intro:
    'نشست tmux، alias و بلوک‌های SSH سه ابزاری هستند که کار روی ماشین راه دور را قابل تحمل می‌کنند. داور نه SSH دارد نه tmux، پس اینجا نشست را مرتب می‌کنی، alias را باز می‌کنی و یک بلوک `Host` را می‌خوانی.',
  worked_example: {
    title: 'مثال حل‌شده: یک بلوک Host را بخوان',
    body: 'مسئله: فایل `~/.ssh/config` را داری و می‌خواهی بدانی بلوک `db` چه پورتی دارد. حل: اول خطوط را از بالا بخوان و هر جا خطی با `Host` شروع شد، نام میزبان همان خط است. دوم از آن خط به بعد، خطوط تودرتو مال همان میزبان‌اند تا به `Host` بعدی برسی. سوم خط `Port 2222` یعنی کلید `Port` و مقدار `2222`. چهارم اگر نام میزبان پیدا نشد یا آن کلید در بلوکش نبود، جواب خالی است، نه حدس.',
    code: {
      language: 'text',
      code: 'Host vm\n    User alice\n    Port 2222\n\nHost db\n    User bob\n\n# Port of vm = 2222, Port of db = (nothing)',
    },
  },
  main: orderTask(
    'main',
    'کار طولانی‌ای روی سرور داری و می‌دانی که اتصال قطع می‌شود. سه کاری که می‌کنی را به ترتیب بنویس: وصل شدن دوباره به نشست (attach)، جدا کردن نشست از ترمینال (detach)، ساختن نشست نام‌دار (new). واژه‌ها را با فاصله بنویس.',
    ['new', 'detach', 'attach'],
    ['تا نشستی ساخته نشود، چیزی برای جدا کردن نیست.', 'وصل شدن دوباره فقط بعد از جدا شدن معنا دارد.'],
    ['ترتیب new، سپس detach، سپس attach'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `expandAlias(line, aliasName, aliasValue)` را export کن که مثل شل رفتار کند: اگر واژه‌ی اول خط دقیقاً همان نام alias بود، آن را با مقدارش عوض کن و بقیه‌ی خط را دست‌نخورده نگه دار. اگر واژه‌ی اول چیز دیگری بود، خط را همان‌طور برگردان؛ alias فقط واژه‌ی اول را می‌گیرد.',
      String.raw`export function expandAlias(line: string, aliasName: string, aliasValue: string): string {
  return line.replace(aliasName, aliasValue);
}`,
      [
        {
          name: 'alias تنها',
          code: String.raw`assert.equal(sol.expandAlias('ll', 'll', 'ls -lh'), 'ls -lh');`,
        },
        {
          name: 'alias با آرگومان',
          code: String.raw`assert.equal(sol.expandAlias('ll /tmp', 'll', 'ls -lh'), 'ls -lh /tmp');`,
        },
        {
          name: 'دستور دیگر',
          code: String.raw`assert.equal(sol.expandAlias('ls -la', 'll', 'ls -lh'), 'ls -la');`,
        },
        {
          name: 'واژه‌ی دوم عوض نمی‌شود',
          code: String.raw`assert.equal(sol.expandAlias('echo ll', 'll', 'ls -lh'), 'echo ll');`,
        },
      ],
      String.raw`export function expandAlias(line: string, aliasName: string, aliasValue: string): string {
  const at = line.indexOf(' ');
  const first = at === -1 ? line : line.slice(0, at);
  if (first !== aliasName) return line;
  const rest = at === -1 ? '' : line.slice(at);
  return aliasValue + rest;
}`,
      [
        'خط را به واژه‌ی اول و بقیه بشکن.',
        'alias فقط وقتی اعمال می‌شود که واژه‌ی اول دقیقاً همان نام باشد.',
        'فاصله‌ی بین واژه‌ی اول و بقیه را نگه دار تا آرگومان‌ها به هم نچسبند.',
      ],
      ['واژه‌ی اول با مقدار alias عوض می‌شود', 'آرگومان‌ها حفظ می‌شوند', 'واژه‌های بعدی دست‌نخورده می‌مانند'],
    ),
    tsTask(
      'b',
      'تابع `hostField(config, hostName, key)` را export کن که از متن `~/.ssh/config` مقدار یک کلید را داخل بلوک یک میزبان برگرداند؛ مثلاً مقدار `Port` برای `vm`. بلوک با خطی که با `Host` شروع می‌شود مشخص می‌شود و تا `Host` بعدی ادامه دارد. اگر میزبان یا کلید نبود، رشته‌ی خالی برگردان.',
      String.raw`export function hostField(config: string, hostName: string, key: string): string {
  const lines = config.split('\n');
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts[0] === key) return parts.slice(1).join(' ');
  }
  return '';
}`,
      [
        {
          name: 'کلید در بلوک درست',
          code: String.raw`const config = 'Host vm\n    User alice\n    Port 2222\n\nHost db\n    User bob\n';
assert.equal(sol.hostField(config, 'vm', 'Port'), '2222');`,
        },
        {
          name: 'کاربر بلوک اول',
          code: String.raw`const config = 'Host vm\n    User alice\n    Port 2222\n\nHost db\n    User bob\n';
assert.equal(sol.hostField(config, 'vm', 'User'), 'alice');`,
        },
        {
          name: 'کلید در بلوک دیگر نادیده گرفته می‌شود',
          code: String.raw`const config = 'Host vm\n    User alice\n    Port 2222\n\nHost db\n    User bob\n';
assert.equal(sol.hostField(config, 'db', 'Port'), '');`,
        },
        {
          name: 'میزبان غایب',
          code: String.raw`const config = 'Host vm\n    User alice\n';
assert.equal(sol.hostField(config, 'nope', 'User'), '');`,
        },
      ],
      String.raw`export function hostField(config: string, hostName: string, key: string): string {
  let inside = false;
  for (const line of config.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '') continue;
    const parts = trimmed.split(/\s+/);
    if (parts[0] === 'Host') {
      inside = parts[1] === hostName;
      continue;
    }
    if (inside && parts[0] === key) {
      return parts.slice(1).join(' ');
    }
  }
  return '';
}`,
      [
        'اول باید بدانی داخل کدام بلوک هستی؛ یک متغیر برای همین نگه دار.',
        'خط `Host` بلوک تازه را شروع می‌کند و بلوک قبلی را می‌بندد.',
        'کلید را فقط وقتی بخوان که داخل بلوک درست باشی.',
      ],
      ['بلوک درست را پیدا می‌کند', 'کلید بلوک‌های دیگر را برنمی‌دارد', 'برای میزبان غایب رشته‌ی خالی می‌دهد'],
    ),
    answerTask(
      'c',
      'می‌خواهی با `alias` کاری کنی که یک دستور، آرگومانش را وسط دستور دیگری بگذارد. توضیح بده چرا alias از عهده‌ی این کار برنمی‌آید و جایش چه می‌گذاری. در پاسخ واژه‌های «آرگومان» و «تابع» را به کار ببر.',
      ['آرگومان', 'تابع'],
      'چون alias فقط واژه‌ی اول را با یک متن ثابت عوض می‌کند و آرگومان را در میانه‌ی دستور نمی‌پذیرد؛ برای این کار یک تابع شل می‌نویسیم.',
      ['به این فکر کن که alias چه چیزی را و کجا عوض می‌کند.', 'چه ساختاری در شل آرگومان می‌گیرد؟'],
      ['محدودیت alias را به واژه‌ی اول و متن ثابت وصل می‌کند', 'تابع شل را جایگزین می‌داند'],
    ),
  ],
  allowed_concepts: [...C2L3],
};

const vimLab: LessonLab = {
  lesson_id: 'missing-semester-c3-l1',
  intro:
    'در Vim حرکت اسم است و ویرایش فعل؛ همین ترکیب، ویرایش را سریع می‌کند. داور ویرایشگر ندارد، پس چند کلید حالت Normal را روی یک پیکره‌ی متنی اجرا می‌کنی و نتیجه‌ی نهایی را می‌سنجی.',
  worked_example: {
    title: 'مثال حل‌شده: سه کلید را روی یک خط دنبال کن',
    body: 'مسئله: پیکره `alpha beta` را داری و کلیدهای `x` و `dw` را می‌زنی؛ نتیجه چیست؟ حل: اول نشانگر روی نویسه‌ی اول است و `x` همان نویسه را حذف می‌کند، پس `lpha beta` می‌ماند. دوم `dw` از نشانگر تا آغاز واژه‌ی بعد را حذف می‌کند؛ یعنی واژه‌ی `lpha` و فاصله‌ی بعدش می‌رود و `beta` می‌ماند. سوم اگر بعد از آن `u` بزنی، فقط تغییر آخر برمی‌گردد و `lpha beta` برمی‌گردد. چهارم پس `u` یک پله برمی‌گرداند، نه کل تاریخ را.',
    code: {
      language: 'text',
      code: 'start:   alpha beta\nx:       lpha beta\ndw:      beta\nu:       lpha beta',
    },
  },
  main: tsTask(
    'main',
    'تابع `applyKeys(text, keys)` را export کن که چند کلید حالت Normal را به ترتیب روی یک پیکره اعمال کند و متن نهایی را برگرداند. نشانگر همیشه روی نویسه‌ی اول است و کلیدها این‌ها هستند: `x` یک نویسه از ابتدا حذف می‌کند، `3x` سه نویسه از ابتدا، `dw` تا آغاز واژه‌ی بعد (واژه و فاصله‌های بعدش)، `d$` تا انتهای همان خط (نویسه‌ی خط جدید می‌ماند) و `u` آخرین تغییر را برمی‌گرداند.',
    String.raw`export function applyKeys(text: string, keys: string[]): string {
  let current = text;
  for (const key of keys) {
    if (key === 'x') {
      current = current.slice(1);
    }
  }
  return current;
}`,
    [
      {
        name: 'یک نویسه',
        code: String.raw`assert.equal(sol.applyKeys('hello world', ['x']), 'ello world');`,
      },
      {
        name: 'سه نویسه با شمارنده',
        code: String.raw`assert.equal(sol.applyKeys('hello world', ['3x']), 'lo world');`,
      },
      {
        name: 'حذف واژه',
        code: String.raw`assert.equal(sol.applyKeys('hello world', ['dw']), 'world');`,
      },
      {
        name: 'حذف تا انتهای خط',
        code: String.raw`assert.equal(sol.applyKeys('one\ntwo', ['d$']), '\ntwo');`,
      },
      {
        name: 'برگرداندن تغییر آخر',
        code: String.raw`assert.equal(sol.applyKeys('hello', ['x', 'u']), 'hello');`,
      },
      {
        name: 'دو حذف پشت سر هم',
        code: String.raw`assert.equal(sol.applyKeys('ab', ['x', 'x']), '');`,
      },
    ],
    String.raw`export function applyKeys(text: string, keys: string[]): string {
  let current = text;
  let previous = text;
  for (const key of keys) {
    if (key === 'u') {
      current = previous;
      continue;
    }
    previous = current;
    if (key === 'dw') {
      current = current.replace(/^[^ ]+ */, '');
    } else if (key === 'd$') {
      const at = current.indexOf('\n');
      current = at === -1 ? '' : current.slice(at);
    } else if (key.endsWith('x')) {
      const count = key === 'x' ? 1 : Number(key.slice(0, -1));
      current = current.slice(count);
    }
  }
  return current;
}`,
      [
        'برای هر کلید یک شاخه بگذار و متن جاری را عوض کن.',
        'برای `u` باید متن پیش از آخرین تغییر را نگه داشته باشی.',
        'شمارنده در `3x` یعنی سه بار همان حذف، پس می‌توانی سه نویسه را یک‌جا برداری.',
      ],
      ['x و 3x از ابتدا حذف می‌کنند', 'dw تا آغاز واژه‌ی بعد می‌برد', 'd$ تا انتهای خط می‌برد و خط جدید می‌ماند', 'u آخرین تغییر را برمی‌گرداند'],
    ),
  variants: [
    answerTask(
      'a',
      'کلید `x` در حالت Normal و در حالت Insert چه کاری می‌کند؟ تفاوت را با یک یا دو جمله بگو و واژه‌های «پاک» و «تایپ» را به کار ببر.',
      ['پاک', 'تایپ'],
      'در Normal نویسه‌ی زیر نشانگر را پاک می‌کند، ولی در Insert خودِ حرف x را تایپ می‌کند.',
      ['به این فکر کن که هر حالت برای چه نوع کاری است.', 'یکی از این دو، متن را کوتاه می‌کند.'],
      ['کار x در Normal را حذف می‌داند', 'کار x در Insert را درج می‌داند'],
    ),
    tsTask(
      'b',
      'تابع `countOf(keys)` را export کن که شمارنده‌ی ابتدای یک دستور Vim را برگرداند: اگر دستور با رقم شروع شود، همان عدد، وگرنه ۱. مثلاً `7dw` هفت و `dw` یک.',
      String.raw`export function countOf(keys: string): number {
  return 1;
}`,
      [
        {
          name: 'شمارنده‌ی دو رقمی',
          code: String.raw`assert.equal(sol.countOf('7dw'), 7);`,
        },
        {
          name: 'بدون شمارنده',
          code: String.raw`assert.equal(sol.countOf('dw'), 1);`,
        },
        {
          name: 'شمارنده پیش از حرکت',
          code: String.raw`assert.equal(sol.countOf('12G'), 12);`,
        },
        {
          name: 'یک کلید تنها',
          code: String.raw`assert.equal(sol.countOf('x'), 1);`,
        },
      ],
      String.raw`export function countOf(keys: string): number {
  let digits = '';
  for (const ch of keys) {
    if (ch >= '0' && ch <= '9') {
      digits = digits + ch;
    } else {
      break;
    }
  }
  return digits === '' ? 1 : Number(digits);
}`,
      [
        'شمارنده همیشه ابتدای دستور است.',
        'تا وقتی نویسه رقم است جمع کن و در اولین نویسه‌ی غیررقم بایست.',
        'اگر هیچ رقمی نبود، شمارنده ۱ است.',
      ],
      ['شمارنده‌ی چندرقمی را می‌خواند', 'برای دستور بدون شمارنده ۱ می‌دهد'],
    ),
    answerTask(
      'c',
      'فرق `di(` و `da(` در حالت Normal چیست؟ در پاسخ واژه‌های «داخل» و «پرانتز» را به کار ببر.',
      ['داخل', 'پرانتز'],
      '`di(` فقط محتوای داخل پرانتز را پاک می‌کند و `da(` پرانتزها را هم برمی‌دارد.',
      ['به معنی `i` و `a` در Vim فکر کن.', 'کدام یکی خودِ نشانه‌ها را هم پاک می‌کند؟'],
      ['تفاوت را به درون و اطراف نسبت می‌دهد', 'می‌گوید da پرانتزها را هم حذف می‌کند'],
    ),
  ],
  allowed_concepts: [...C3L1],
};

const languageLab: LessonLab = {
  lesson_id: 'missing-semester-c3-l2',
  intro:
    'سرور زبان فهم معنایی کد را به ویرایشگر می‌آورد و تکمیل خودکار همان فهم را در محل نشانگر خرج می‌کند. داور نه ویرایشگر دارد و نه سرور زبان، پس جای نشانگر را روی متن بازسازی می‌کنی و تفاوت لایه‌ها را در پاسخ کوتاه توضیح می‌دهی.',
  worked_example: {
    title: 'مثال حل‌شده: چه لایه‌ای فیلد اشتباه را می‌گیرد؟',
    body: 'مسئله: فایلی با یک فیلد اشتباه داری و می‌خواهی بدانی کدام لایه آن را می‌گیرد. حل: اول فایل را فقط کامپایل کن؛ بی‌هیچ پیامی رد می‌شود، چون نحو درست است. دوم اجرا کن؛ تازه آنجا خطای زمان اجرا می‌آید. سوم نتیجه این است که تحلیل نحوی فیلد اشتباه را نمی‌بیند، ولی سرور زبان که نوع شیء را می‌داند، همان فیلد را پیش از اجرا علامت می‌زند. چهارم پس تفاوت ویرایشگر معمولی و IDE در همین سرور است، نه در ظاهر یا رنگ‌ها.',
    code: {
      language: 'console',
      code: '$ python -m py_compile point.py\n$ python point.py\n    print(p.x, p.z)\n               ^^^\nAttributeError: \'Point\' object has no attribute \'z\'',
    },
  },
  main: tsTask(
    'main',
    'تابع `applyCompletion(source, line, column, completion)` را export کن که پیشنهاد تکمیل را در محل نشانگر داخل متن بگذارد و متن کامل را برگرداند. `line` شماره‌ی خط از ۱ است و `column` جای نویسه در همان خط از ۰. اگر شماره‌ی خط بیرون از متن بود، متن را بدون تغییر برگردان. پیشنهاد می‌تواند چندخطی باشد و بقیه‌ی خط‌ها باید دست‌نخورده بمانند.',
    String.raw`export function applyCompletion(source: string, line: number, column: number, completion: string): string {
  return source + completion;
}`,
    [
      {
        name: 'انتهای خط دوم',
        code: String.raw`assert.equal(sol.applyCompletion('a\nb', 2, 1, 'c'), 'a\nbc');`,
      },
      {
        name: 'میان خط',
        code: String.raw`assert.equal(sol.applyCompletion('foo.bar', 1, 4, 'baz'), 'foo.bazbar');`,
      },
      {
        name: 'پیشنهاد چندخطی',
        code: String.raw`assert.equal(sol.applyCompletion('x\ny\nz', 2, 1, '\n  pass'), 'x\ny\n  pass\nz');`,
      },
      {
        name: 'خط بیرون از متن',
        code: String.raw`assert.equal(sol.applyCompletion('a', 5, 0, 'zzz'), 'a');`,
      },
      {
        name: 'پیشنهاد خالی',
        code: String.raw`assert.equal(sol.applyCompletion('abc', 1, 1, ''), 'abc');`,
      },
    ],
    String.raw`export function applyCompletion(source: string, line: number, column: number, completion: string): string {
  const lines = source.split('\n');
  if (line < 1 || line > lines.length) return source;
  const target = lines[line - 1];
  lines[line - 1] = target.slice(0, column) + completion + target.slice(column);
  return lines.join('\n');
}`,
    [
      'متن را به خط بشکن و خط هدف را جدا کن.',
      'سه تکه بساز: پیش از ستون، خودِ پیشنهاد و پس از ستون.',
      'خط بیرون از متن نباید متن را خراب کند؛ همان ورودی را برگردان.',
    ],
    ['پیشنهاد را در ستون خواسته‌شده می‌گذارد', 'خط‌های دیگر را دست‌نخورده نگه می‌دارد', 'برای خط نامعتبر متن را تغییر نمی‌دهد'],
  ),
  variants: [
    orderTask(
      'a',
      'سه شکل کمک هوش مصنوعی را از کمترین دخالت به بیشترین دخالت مرتب کن. هر کدام را با همان نام لاتین بنویس: عامل کدنویسی (`agent`)، چت درون‌خطی (`chat`) و تکمیل خودکار (`completion`).',
      ['completion', 'chat', 'agent'],
      ['به این فکر کن که هر شکل چقدر از کد را می‌بیند و چقدرش را خودش عوض می‌کند.', 'کمترین دخالت آن است که فقط پیشنهاد می‌دهد و تصمیم با توست.'],
      ['ترتیب را از کمترین به بیشترین دخالت می‌دهد', 'تکمیل خودکار را اول می‌گذارد', 'عامل کدنویسی را آخر می‌گذارد'],
    ),
    answerTask(
      'b',
      'پس از تایپ `object.` هیچ پیشنهادی برای فیلدها نمی‌بینی، در حالی که برنامه درست اجرا می‌شود. با یک یا دو جمله توضیح بده چرا. در پاسخ واژه‌ی «سرور» را به کار ببر.',
      ['سرور'],
      'چون سرور زبان برای این پروژه نصب یا پیکربندی نشده و ویرایشگر فقط متن می‌بیند؛ نوع شیء را نمی‌داند و فیلدها را پیشنهاد نمی‌دهد.',
      ['تکمیل فهم‌محور از کجا می‌آید؟', 'آیا ویرایشگر خودش نوع‌ها را می‌داند؟'],
      ['علت را به نبود یا پیکربندی‌نشدن سرور زبان نسبت می‌دهد', 'می‌گوید ویرایشگر فقط متن می‌بیند'],
    ),
    answerTask(
      'c',
      'تکمیل خودکار `import re` را داخل تابع گذاشت، نه بالای فایل. با یک جمله بگو چرا و راه درست چیست. در پاسخ واژه‌ی «نشانگر» را به کار ببر.',
      ['نشانگر'],
      'چون تکمیل فقط در محل نشانگر کار می‌کند و ساختار فایل را نمی‌بیند؛ راه درست این است که `import` را به سطح ماژول ببریم.',
      ['پیشنهاد از کدام نقطه به بعد ساخته می‌شود؟', 'جای import در پایتون کجاست؟'],
      ['محدودیت را به محل نشانگر وصل می‌کند', 'راه درست را سطح ماژول می‌داند'],
    ),
  ],
  allowed_concepts: [...C3L2],
};

const debugLab: LessonLab = {
  lesson_id: 'missing-semester-c4-l1',
  intro:
    'دیباگ از چاپ شروع می‌شود و به دیباگر و ردیابی سیستم‌عامل می‌رسد. داور نه دیباگر دارد و نه `strace`، پس منطق این ابزارها را روی متن بازسازی می‌کنی: فیلتر سطح لاگ، انتخاب آهسته‌ترین فراخوانی و ترتیب مراحل دیباگ.',
  worked_example: {
    title: 'مثال حل‌شده: دو چاپ هدفمند به جای ده چاپ',
    body: 'مسئله: میانگین `[3, 5, 0, 7]` باید ۳٫۷۵ باشد ولی برنامه ۵ می‌دهد. حل: اول به جای چاپ همه‌چیز، فقط مجموع و شمارنده را چاپ کن. دوم خروجی نشان می‌دهد مجموع ۱۵ است، یعنی درست، ولی شمارنده ۳ است و باید ۴ باشد. سوم پس مشکل در شرط جمع‌زدن است، نه در تقسیم. چهارم `if v:` صفر را رد می‌کند و همان یکی شمارنده را کم می‌کند. درس این مثال این است که چاپ باید فرضیه‌ساز باشد، نه فهرست همه‌ی متغیرها.',
    code: {
      language: 'console',
      code: '$ python avg.py\nDEBUG total = 15 count = 3\nresult = 5.0',
    },
  },
  main: tsTask(
    'main',
    'تابع `filterLogs(lines, minLevel)` را export کن که از خطوط لاگ فقط آن‌هایی را برگرداند که سطحشان برابر یا بالاتر از `minLevel` است. ترتیب سطح‌ها از کم به زیاد این است: `DEBUG`، `INFO`، `WARN`، `ERROR`. هر خط با نام سطح شروع می‌شود، مثل `WARN retry in 200 ms`، و ترتیب خطوط باید حفظ شود. خطی که با هیچ سطحی شروع نشود نادیده گرفته می‌شود.',
    String.raw`export function filterLogs(lines: string[], minLevel: string): string[] {
  return lines.filter((line) => line.slice(0, 5) >= minLevel);
}`,
    [
      {
        name: 'سطح INFO',
        code: String.raw`assert.deepEqual(sol.filterLogs(['DEBUG a', 'INFO b', 'WARN c', 'ERROR d'], 'INFO'), ['INFO b', 'WARN c', 'ERROR d']);`,
      },
      {
        name: 'فقط خطاها',
        code: String.raw`assert.deepEqual(sol.filterLogs(['INFO b', 'WARN c', 'ERROR d'], 'ERROR'), ['ERROR d']);`,
      },
      {
        name: 'همه‌ی سطح‌ها',
        code: String.raw`assert.deepEqual(sol.filterLogs(['DEBUG a', 'ERROR d'], 'DEBUG'), ['DEBUG a', 'ERROR d']);`,
      },
      {
        name: 'خط بی‌سطح',
        code: String.raw`assert.deepEqual(sol.filterLogs(['hello', 'WARN c'], 'INFO'), ['WARN c']);`,
      },
      {
        name: 'هیچ خطی',
        code: String.raw`assert.deepEqual(sol.filterLogs([], 'WARN'), []);`,
      },
    ],
    String.raw`export function filterLogs(lines: string[], minLevel: string): string[] {
  const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
  const min = levels.indexOf(minLevel);
  if (min === -1) return [];
  const kept: string[] = [];
  for (const line of lines) {
    const level = levels.find((name) => line.startsWith(name));
    if (level === undefined) continue;
    if (levels.indexOf(level) >= min) kept.push(line);
  }
  return kept;
}`,
    [
      'ترتیب سطح‌ها را در یک آرایه نگه دار و با اندیس مقایسه کن، نه با ترتیب حروف.',
      'مقایسه‌ی حرفی `ERROR` را کوچک‌تر از `INFO` می‌بیند، چون `E` پیش از `I` است.',
      'هر خط را با همه‌ی سطح‌ها بسنج تا سطح درستش پیدا شود.',
    ],
    ['فقط سطح‌های برابر یا بالاتر را نگه می‌دارد', 'ترتیب خطوط را حفظ می‌کند', 'خط بی‌سطح را رد می‌کند', 'مقایسه را بر پایه‌ی رتبه‌ی سطح انجام می‌دهد نه حروف'],
  ),
  variants: [
    orderTask(
      'a',
      'مراحل دیباگ یک باگ را مرتب کن. هر مرحله را با همان نام لاتین بنویس: اصلاح (`fix`)، باریک‌کردن (`narrow`)، بازتولید (`reproduce`)، بررسی (`inspect`) و تأیید (`verify`).',
      ['reproduce', 'narrow', 'inspect', 'fix', 'verify'],
      ['تا باگ را نبینی نمی‌توانی جایش را باریک کنی.', 'پیش از اصلاح باید بدانی چه چیزی خراب است.', 'پس از اصلاح باید همان مسیر را دوباره ببینی.'],
      ['بازتولید را اول می‌گذارد', 'تأیید را آخر می‌گذارد', 'اصلاح را پس از بررسی می‌آورد'],
    ),
    answerTask(
      'b',
      'کِی چاپ کافی است و کِی دیباگر لازم می‌شود؟ در پاسخ واژه‌های «چاپ» و «دیباگر» را به کار ببر.',
      ['چاپ', 'دیباگر'],
      'چاپ وقتی کافی است که بدانی چه چیزی را باید ببینی و اجرای دوباره ارزان باشد؛ دیباگر وقتی لازم است که ندانید چه اطلاعاتی می‌خواهید، باگ سخت‌تکرار باشد یا اجرای دوباره گران باشد.',
      ['به هزینه‌ی اجرای دوباره فکر کن.', 'اگر ندانید چه چیزی را باید دید، چاپ چه کمکی می‌کند؟'],
      ['شرط کافی‌بودن چاپ را می‌گوید', 'موقعیت دیباگر را می‌گوید'],
    ),
    tsTask(
      'c',
      'تابع `slowestCall(trace)` را export کن که از خروجی `strace -T` نام آهسته‌ترین فراخوانی سیستمی را بدهد. هر خط یک فراخوانی است و زمانش در انتهای خط داخل `<...>` به ثانیه آمده، مثل `openat(...) = 3 <0.000123>`. نام فراخوانی همان چیزی است که پیش از اولین `(` می‌آید. خطی که زمان ندارد نادیده گرفته می‌شود، فراخوانی ناموفق (`= -1`) هم حساب می‌شود، و اگر دو زمان برابر بودند اولی برنده است. برای ورودی خالی رشته‌ی خالی برگردان.',
      String.raw`export function slowestCall(trace: string): string {
  const lines = trace.split('\n').filter((line) => line.length > 0);
  const last = lines[lines.length - 1] ?? '';
  return last.slice(0, last.indexOf('('));
}`,
      [
        {
          name: 'آهسته‌ترین در میان',
          code: String.raw`const trace = 'openat(AT_FDCWD, "a", O_RDONLY) = 3 <0.000120>\nread(3, "x", 1) = 1 <0.240000>\nwrite(3, "y", 1) = 1 <0.000010>';
assert.equal(sol.slowestCall(trace), 'read');`,
        },
        {
          name: 'فراخوانی ناموفق هم حساب می‌شود',
          code: String.raw`const trace = 'openat(AT_FDCWD, "a", O_RDONLY) = 3 <0.000120>\nconnect(3, {sin_port=htons(5432)}, 16) = -1 <0.240000>';
assert.equal(sol.slowestCall(trace), 'connect');`,
        },
        {
          name: 'خط بدون زمان',
          code: String.raw`assert.equal(sol.slowestCall('hello\nopenat(AT_FDCWD, "a") = 3 <0.000500>\nworld'), 'openat');`,
        },
        {
          name: 'تساوی: اولی برنده است',
          code: String.raw`assert.equal(sol.slowestCall('read(3) = 1 <0.500000>\nwrite(3) = 1 <0.500000>'), 'read');`,
        },
        {
          name: 'ورودی خالی',
          code: String.raw`assert.equal(sol.slowestCall(''), '');`,
        },
      ],
      String.raw`export function slowestCall(trace: string): string {
  let best = '';
  let bestTime = -1;
  for (const line of trace.split('\n')) {
    const open = line.lastIndexOf('<');
    const close = line.lastIndexOf('>');
    if (open === -1 || close <= open) continue;
    const time = Number(line.slice(open + 1, close));
    if (Number.isNaN(time) || time <= bestTime) continue;
    bestTime = time;
    best = line.slice(0, line.indexOf('('));
  }
  return best;
}`,
      [
        'زمان هر خط را از داخل `<...>` بیرون بکش و به عدد تبدیل کن.',
        'بیشترین زمان را نگه دار، نه آخرین خط را.',
        'مقایسه‌ی `<=` باعث می‌شود در تساوی اولی برنده شود.',
      ],
      ['آهسته‌ترین فراخوانی را برمی‌گرداند', 'فراخوانی ناموفق را هم حساب می‌کند', 'خط بدون زمان را رد می‌کند', 'در تساوی اولی را انتخاب می‌کند'],
    ),
  ],
  allowed_concepts: [...C4L1],
};

const profileLab: LessonLab = {
  lesson_id: 'missing-semester-c4-l2',
  intro:
    'پروفایلر توده‌ای نمونه است و کار تو تبدیل آن نمونه‌ها به عددی است که با آن تصمیم می‌گیری. داور `perf` ندارد، پس همین تبدیل‌ها را با تابع می‌نویسی: پهنای گراف شعله، شمارش «خود» و خواندن خروجی `time`.',
  worked_example: {
    title: 'مثال حل‌شده: انتظار را از محاسبه جدا کن',
    body: 'مسئله: می‌خواهی بدانی کندی از محاسبه است یا از انتظار. حل: اول یک خط پایه بگیر: اجرای خالی. دوم همان دستور را با یک ثانیه خواب اجرا کن. سوم `real` حدود یک ثانیه بیشتر شد ولی `user + sys` تقریباً همان ۰٫۱۴ ثانیه ماند؛ پس آن یک ثانیه انتظار بوده، نه محاسبه. چهارم نتیجه‌ی عملی: در چنین حالتی بهینه‌کردن کد بی‌فایده است و باید انتظار ورودی و خروجی کم شود.',
    code: {
      language: 'console',
      code: '$ time python -c "pass"\nreal\t0m0.457s\nuser\t0m0.015s\nsys\t0m0.109s\n$ time python -c "import time; time.sleep(1.0)"\nreal\t0m1.457s\nuser\t0m0.000s\nsys\t0m0.140s',
    },
  },
  main: tsTask(
    'main',
    'تابع `flameCounts(stacks)` را export کن که پشته‌های نمونه‌برداری‌شده را به شمارش کل برساند. هر عضو `stacks` یک پشته است از ریشه تا تابعی که نمونه در آن گرفته شده. برای هر تابع بشمار در چند نمونه حضور داشته — چه ریشه، چه میان، چه برگ — و نتیجه را به شکل یک شیء از نام تابع به تعداد برگردان. برای ورودی خالی شیء خالی بده.',
    String.raw`export function flameCounts(stacks: string[][]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const stack of stacks) {
    const leaf = stack[stack.length - 1];
    counts[leaf] = (counts[leaf] ?? 0) + 1;
  }
  return counts;
}`,
    [
      {
        name: 'ریشه‌ی مشترک',
        code: String.raw`assert.deepEqual(sol.flameCounts([['main', 'read'], ['main', 'parse']]), { main: 2, read: 1, parse: 1 });`,
      },
      {
        name: 'عمق سه',
        code: String.raw`assert.deepEqual(sol.flameCounts([['main', 'a', 'b']]), { main: 1, a: 1, b: 1 });`,
      },
      {
        name: 'برگ تکراری',
        code: String.raw`assert.deepEqual(sol.flameCounts([['main', 'read'], ['main', 'read']]), { main: 2, read: 2 });`,
      },
      {
        name: 'بدون نمونه',
        code: String.raw`assert.deepEqual(sol.flameCounts([]), {});`,
      },
    ],
    String.raw`export function flameCounts(stacks: string[][]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const stack of stacks) {
    for (const name of stack) {
      counts[name] = (counts[name] ?? 0) + 1;
    }
  }
  return counts;
}`,
    [
      'هر پشته یعنی یک نمونه؛ پس هر نام در آن پشته یک رأی می‌گیرد.',
      'فقط برگ را نشمار؛ قاب‌های میانی هم پهنا دارند.',
      'شیء شمارش را با مقدار صفر بساز و بعد یکی‌یکی زیاد کن.',
    ],
    ['همه‌ی قاب‌های پشته را می‌شمارد نه فقط برگ را', 'تعدادها را در نمونه‌های تکراری جمع می‌زند', 'برای ورودی خالی شیء خالی می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `selfCounts(collapsed)` را export کن که از خروجی فشرده‌ی پشته‌ها شمارش «خود» هر تابع را بدهد. هر خط یک پشته است: نام‌ها با `;` از ریشه تا برگ، یک فاصله و بعد تعداد نمونه‌ها، مثل `main;parse;read 812`. شمارش خود برای تابع برگ است، چون نمونه در همان تابع گرفته شده. خط خالی نادیده گرفته می‌شود و برای ورودی خالی باید شیء خالی برگردد.',
      String.raw`export function selfCounts(collapsed: string): Record<string, number> {
  const counts: Record<string, number> = {};
  return counts;
}`,
      [
        {
          name: 'سه پشته',
          code: String.raw`assert.deepEqual(sol.selfCounts('main;parse;read 812\nmain;parse;hash 143\nmain;write 45'), { read: 812, hash: 143, write: 45 });`,
        },
        {
          name: 'پشته‌ی تک‌قابی',
          code: String.raw`assert.deepEqual(sol.selfCounts('main 7'), { main: 7 });`,
        },
        {
          name: 'برگ مشترک',
          code: String.raw`assert.deepEqual(sol.selfCounts('a;b 2\na;b 3'), { b: 5 });`,
        },
        {
          name: 'ورودی خالی',
          code: String.raw`assert.deepEqual(sol.selfCounts(''), {});`,
        },
      ],
      String.raw`export function selfCounts(collapsed: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const line of collapsed.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '') continue;
    const space = trimmed.lastIndexOf(' ');
    const stack = trimmed.slice(0, space);
    const weight = Number(trimmed.slice(space + 1));
    const leaf = stack.slice(stack.lastIndexOf(';') + 1);
    counts[leaf] = (counts[leaf] ?? 0) + weight;
  }
  return counts;
}`,
      [
        'هر خط را از آخرین فاصله به دو تکه بشکن: پشته و وزن.',
        'برگ، آخرین نام پس از آخرین `;` است.',
        'وزن را به شمارش برگ اضافه کن، نه یک.',
      ],
      ['فقط برگ را می‌شمارد', 'وزن هر پشته را جمع می‌زند', 'خط خالی را رد می‌کند'],
    ),
    tsTask(
      'b',
      'تابع `parseTime(text)` را export کن که خروجی `time` را بخواند و سه عدد را به میلی‌ثانیه بدهد: `{ real, user, sys }`. هر خط شکل `real\t0m0.272s` دارد و ممکن است دقیقه داشته باشد، مثل `1m2.500s`. اگر یکی از سه خط نبود، مقدارش صفر باشد.',
      String.raw`export function parseTime(text: string): { real: number; user: number; sys: number } {
  return { real: 0, user: 0, sys: 0 };
}`,
      [
        {
          name: 'نمونه‌ی درس',
          code: String.raw`assert.deepEqual(sol.parseTime('real\t0m0.272s\nuser\t0m0.079s\nsys\t0m0.028s'), { real: 272, user: 79, sys: 28 });`,
        },
        {
          name: 'با دقیقه',
          code: String.raw`assert.deepEqual(sol.parseTime('real\t1m2.500s\nuser\t0m0.500s\nsys\t0m0.000s'), { real: 62500, user: 500, sys: 0 });`,
        },
        {
          name: 'بدون sys',
          code: String.raw`assert.deepEqual(sol.parseTime('real\t0m0.010s\nuser\t0m0.002s'), { real: 10, user: 2, sys: 0 });`,
        },
      ],
      String.raw`export function parseTime(text: string): { real: number; user: number; sys: number } {
  const result = { real: 0, user: 0, sys: 0 };
  for (const line of text.split('\n')) {
    const match = /^\s*(real|user|sys)\s+(\d+)m([\d.]+)s/.exec(line);
    if (match === null) continue;
    const key = match[1] as 'real' | 'user' | 'sys';
    result[key] = Number(match[2]) * 60000 + Math.round(Number(match[3]) * 1000);
  }
  return result;
}`,
      [
        'الگو را `عدد دقیقه`، حرف `m`، `عدد ثانیه` و حرف `s` بگیر.',
        'دقیقه را در ۶۰۰۰۰ و ثانیه را در ۱۰۰۰ ضرب کن.',
        'خطی که با الگو نخواند را رد کن تا کلید غلط ساخته نشود.',
      ],
      ['هر سه عدد را به میلی‌ثانیه می‌دهد', 'دقیقه را درست تبدیل می‌کند', 'برای خط غایب صفر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا باید پیش از بهینه‌سازی اندازه‌گیری کنی؟ در پاسخ واژه‌ی «اندازه‌گیری» را به کار ببر.',
      ['اندازه'],
      'چون حدس درباره‌ی جای کندی اغلب غلط است؛ اندازه‌گیری نشان می‌دهد وقت واقعاً کجا می‌رود و نمی‌گذارد کدی را که سهم کمی دارد پیچیده‌تر کنیم.',
      ['حدس درباره‌ی گلوگاه چقدر قابل اعتماد است؟', 'چه چیزی معلوم می‌کند وقت واقعاً کجا می‌رود؟'],
      ['دلیل را به غیرقابل‌اعتماد بودن حدس وصل می‌کند', 'اندازه‌گیری را راه پیدا کردن مسیر داغ می‌داند'],
    ),
  ],
  allowed_concepts: [...C4L2],
};

export const MISSING_SEMESTER_LABS: readonly LessonLab[] = [
  shellLab,
  pipeLab,
  argsLab,
  envLab,
  remoteLab,
  vimLab,
  languageLab,
  debugLab,
  profileLab,
];
