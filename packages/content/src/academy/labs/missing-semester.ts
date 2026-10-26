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
      'در ترمینال `which cd` را می‌زنی و هیچ مسیری چاپ نمی‌شود، در حالی که `cd /tmp` کار می‌کند. با یک یا دو جمله توضیح بده چرا.',
      ['داخلی', 'شل'],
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
      'دستور `ls /nonexistent | grep pattern` را می‌زنی و پیام خطای `ls` باز هم روی صفحه دیده می‌شود. با یک یا دو جمله توضیح بده چرا و بگو با کدام نوشتار آن را هم به فایل می‌بری.',
      ['stderr', 'لوله', '2>&1'],
      'چون لوله فقط stdout را وصل می‌کند و stderr کانال جداگانه‌ای است که هدایت نشده؛ با `2>&1` پیش از لوله یا با `2>` جداگانه می‌شود آن را هم به فایل برد.',
      ['به این فکر کن که لوله کدام جریان را وصل می‌کند.', 'برای ادغام دو جریان یک نوشتار مشخص در شل هست.'],
      ['stderr را کانال جدا می‌داند', 'می‌گوید لوله فقط stdout را وصل می‌کند', 'راه‌حل هدایت صریح stderr را می‌دهد'],
    ),
  ],
  allowed_concepts: [...C2L1],
};

export const MISSING_SEMESTER_LABS: readonly LessonLab[] = [shellLab, pipeLab, argsLab];
