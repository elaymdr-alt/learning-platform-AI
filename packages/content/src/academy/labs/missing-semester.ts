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
const C5L1 = [
  ...C4L2,
  'version-control',
  'snapshot',
  'blob',
  'tree-object',
  'commit-object',
  'commit-graph',
  'content-addressed',
  'git-reference',
  'head-pointer',
  'staging-area',
];
const C6L1 = [
  ...C5L1,
  'dependency',
  'transitive-dependency',
  'package-index',
  'dependency-conflict',
  'dependency-resolution',
  'virtual-environment',
  'environment-isolation',
  'interpreter-path',
];
const C6L2 = [
  ...C6L1,
  'artifact',
  'wheel',
  'package-manifest',
  'semantic-versioning',
  'version-range',
  'compatible-release',
  'lock-file',
  'reproducible-build',
  'hermetic-build',
];
const C6L3 = [
  ...C6L2,
  'container',
  'container-image',
  'dockerfile',
  'image-layer',
  'layer-cache',
  'runtime-configuration',
  'service-composition',
  'package-registry',
  'platform-tag',
];
const C7L1 = [
  ...C6L3,
  'agent-loop',
  'tool-calling',
  'harness-approval',
  'context-window',
  'agent-autonomy',
  'agent-privacy',
];
const C7L2 = [
  ...C7L1,
  'context-management',
  'context-compaction',
  'agents-file',
  'agent-skill',
  'subagent',
  'model-context-protocol',
  'parallel-agent',
  'agent-risk',
];
const C8L1 = [
  ...C7L2,
  'writing-for-others',
  'why-not-what',
  'actionable-todo',
  'readme-funnel',
  'commit-message-why',
  'atomic-commit',
  'bug-report-reproduction',
  'maintainer-attention',
  'contributing-guide',
  'ai-generated-contribution',
];
const C8L2 = [
  ...C8L1,
  'code-review',
  'actionable-review-comment',
  'blocking-versus-nit',
  'review-scope',
  'good-question',
  'admitting-ignorance',
  'ai-disclosure',
  'ai-policy',
  'evaluation-integrity',
];
const C9L1 = [
  ...C8L2,
  'formatter',
  'linter',
  'static-analysis',
  'code-coverage',
  'test-levels',
  'mocked-dependency',
  'pre-commit-hook',
  'continuous-integration',
  'continuous-deployment',
  'command-runner',
];
const C9L2 = [
  ...C9L1,
  'regular-expression',
  'pattern-matching',
  'character-class',
  'quantifier',
  'anchoring',
  'capture-group',
  'word-boundary',
  'regex-flavour',
  'regex-limits',
  'non-regular-language',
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
      'می‌خواهی با `alias` کاری کنی که یک دستور، آرگومانش را وسط دستور دیگری بگذارد. توضیح بده چرا `alias` از عهده‌ی این کار برنمی‌آید و جایش چه می‌گذاری. در پاسخ واژه‌های «آرگومان» و «تابع» را به کار ببر.',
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

const gitLab: LessonLab = {
  lesson_id: 'missing-semester-c5-l1',
  intro:
    'Git یک انبار آبجکت محتوا-آدرس است و هر دستورش تغییری در گراف کامیت‌ها می‌دهد. داور مخزن واقعی ندارد، پس گراف را به شکل دو آرایه می‌گیری و همان پیمایشی را می‌نویسی که `git log` و `git merge-base` انجام می‌دهند.',
  worked_example: {
    title: 'مثال حل‌شده: یک کامیت را باز کن و به والدهایش برس',
    body: 'مسئله: می‌خواهی از یک کامیت به کامیت قبلی‌اش برسی. حل: اول کامیت را با `git cat-file -p` باز کن؛ خط `parent` همان اشاره‌گر به والد است و یک کامیت می‌تواند چند خط `parent` داشته باشد. دوم برای رسیدن به همه‌ی تاریخچه، همین کار را از هر والد تکرار کن و هر شناسه‌ای را که دیدی کنار بگذار تا دوباره شمرده نشود. سوم اگر دو مسیر به یک کامیت برسند، آن کامیت فقط یک بار در جواب می‌آید؛ همین «یکتا کردن» تفاوت پیمایش گراف با پیمایش فهرست است. چهارم شاخه‌ی ادغام دقیقاً همین حالت است: دو مسیر که در یک کامیت به هم می‌رسند.',
    code: {
      language: 'console',
      code: '$ git cat-file -p HEAD | head -3\ntree 223d5435701271ace418481140537ce87598deb9\nparent a16589ea1dc193893823dc7df5bdace54bd3ca8d\nparent cdf0b367eb009a67fc9867a89ed3552b35dcbcc5',
    },
  },
  main: tsTask(
    'main',
    'تابع `ancestors(ids, parents, start)` را export کن که همه‌ی کامیت‌های قابل دسترس از `start` را از راه والدها برگرداند، بدون خودِ `start`. `ids` فهرست شناسه‌هاست و `parents[i]` فهرست والدهای `ids[i]` است. نتیجه باید یکتا، بدون تکرار و به ترتیب حروفی صعودی باشد. اگر `start` در `ids` نبود، آرایه‌ی خالی برگردان.',
    String.raw`export function ancestors(ids: string[], parents: string[][], start: string): string[] {
  return ids.filter((id) => id !== start).sort();
}`,
    [
      {
        name: 'زنجیره‌ی خطی',
        code: String.raw`assert.deepEqual(sol.ancestors(['a', 'b', 'c'], [[], ['a'], ['b']], 'c'), ['a', 'b']);`,
      },
      {
        name: 'کامیت ادغامی با دو والد',
        code: String.raw`assert.deepEqual(sol.ancestors(['m', 'x', 'y', 'r'], [[], ['m'], ['m'], ['x', 'y']], 'r'), ['m', 'x', 'y']);`,
      },
      {
        name: 'فقط تا جایی که از start می‌رسد',
        code: String.raw`assert.deepEqual(sol.ancestors(['m', 'x', 'y', 'r'], [[], ['m'], ['m'], ['x', 'y']], 'x'), ['m']);`,
      },
      {
        name: 'شناسه‌ی ناشناس',
        code: String.raw`assert.deepEqual(sol.ancestors(['a'], [[]], 'zzz'), []);`,
      },
      {
        name: 'کامیت بدون والد',
        code: String.raw`assert.deepEqual(sol.ancestors(['a'], [[]], 'a'), []);`,
      },
    ],
    String.raw`export function ancestors(ids: string[], parents: string[][], start: string): string[] {
  if (!ids.includes(start)) return [];
  const seen = new Set<string>();
  const queue: string[] = [start];
  while (queue.length > 0) {
    const current = queue.pop() as string;
    const index = ids.indexOf(current);
    if (index === -1) continue;
    for (const parent of parents[index] ?? []) {
      if (seen.has(parent)) continue;
      seen.add(parent);
      queue.push(parent);
    }
  }
  return [...seen].sort();
}`,
    [
      'از start شروع کن و والدهای هر کامیت را به فهرست کار اضافه کن.',
      'یک مجموعه برای دیده‌شده‌ها نگه دار تا کامیت تکراری دو بار شمرده نشود.',
      'در آخر مجموعه را مرتب برگردان تا ترتیب پیمایش در جواب دیده نشود.',
    ],
    ['همه‌ی والدها را دنبال می‌کند نه فقط والد اول', 'کامیت تکراری را یک بار می‌شمارد', 'start را در جواب نمی‌گذارد', 'برای شناسه‌ی ناشناس آرایه‌ی خالی می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `commits(commands)` را export کن که ناحیه‌ی آماده‌سازی را شبیه‌سازی کند و فهرست اسنپ‌شات‌ها را بدهد. `add X` فایل `X` را آماده می‌کند و `commit` یک اسنپ‌شات از فایل‌های آماده می‌سازد و بعد ناحیه را خالی می‌کند. هر اسنپ‌شات فهرست مرتب‌شده‌ی فایل‌های آماده در همان لحظه است. `add` تکراری چیزی اضافه نمی‌کند.',
      String.raw`export function commits(commands: string[]): string[][] {
  const staged: string[] = [];
  const out: string[][] = [];
  for (const command of commands) {
    if (command.startsWith('add ')) staged.push(command.slice(4));
    else out.push([...staged]);
  }
  return out;
}`,
      [
        {
          name: 'دو فایل در یک کامیت',
          code: String.raw`assert.deepEqual(sol.commits(['add a.txt', 'add b.txt', 'commit']), [['a.txt', 'b.txt']]);`,
        },
        {
          name: 'ناحیه پس از کامیت خالی می‌شود',
          code: String.raw`assert.deepEqual(sol.commits(['add a.txt', 'commit', 'add b.txt', 'commit']), [['a.txt'], ['b.txt']]);`,
        },
        {
          name: 'اسنپ‌شات مرتب است',
          code: String.raw`assert.deepEqual(sol.commits(['add b.txt', 'add a.txt', 'commit']), [['a.txt', 'b.txt']]);`,
        },
        {
          name: 'add تکراری',
          code: String.raw`assert.deepEqual(sol.commits(['add a.txt', 'add a.txt', 'commit']), [['a.txt']]);`,
        },
        {
          name: 'کامیت خالی',
          code: String.raw`assert.deepEqual(sol.commits(['commit']), [[]]);`,
        },
      ],
      String.raw`export function commits(commands: string[]): string[][] {
  const staged = new Set<string>();
  const out: string[][] = [];
  for (const command of commands) {
    if (command.startsWith('add ')) {
      staged.add(command.slice(4));
    } else {
      out.push([...staged].sort());
      staged.clear();
    }
  }
  return out;
}`,
      [
        'برای ناحیه‌ی آماده‌سازی یک مجموعه بگیر تا تکرار خودش حذف شود.',
        'هر `commit` باید مجموعه را پس از ساختن اسنپ‌شات خالی کند.',
        'پیش از برگرداندن، فهرست را مرتب کن.',
      ],
      ['اسنپ‌شات مرتب برمی‌گرداند', 'ناحیه را پس از هر کامیت خالی می‌کند', 'add تکراری را یک بار می‌شمارد'],
    ),
    orderTask(
      'b',
      'می‌خواهی یک تغییر را از دایرکتوری کاری به مخزن دور برسانی. این سه کار را به ترتیب بنویس: `push`، `commit`، `add`.',
      ['add', 'commit', 'push'],
      ['تا تغییری در ناحیه‌ی آماده‌سازی نباشد، کامیت چیزی برای ثبت ندارد.', 'فرستادن به ریموت چیزی را می‌فرستد که کامیت شده باشد.'],
      ['add را اول می‌گذارد', 'commit را پیش از push می‌آورد'],
    ),
    answerTask(
      'c',
      'دو چیز را با هم توضیح بده: چرا تاریخچه‌ی `Git` گراف است و نه یک فهرست خطی، و چرا نمی‌توان یک کامیت را ویرایش کرد؟',
      ['والد', 'هش'],
      'چون یک کامیت می‌تواند چند والد داشته باشد و تاریخ را گراف می‌کند؛ و چون شناسه‌ی هر کامیت هش محتوایش است، تغییر محتوا شناسه را عوض می‌کند و کامیت تغییرناپذیر می‌ماند.',
      ['به کامیت ادغامی فکر کن که از دو مسیر موازی می‌آید.', 'شناسه‌ی کامیت از کجا می‌آید؟'],
      ['چند والد داشتن را علت گراف می‌داند', 'تغییرناپذیری را به هش محتوا وصل می‌کند'],
    ),
  ],
  allowed_concepts: [...C5L1],
};

const depsLab: LessonLab = {
  lesson_id: 'missing-semester-c6-l1',
  intro:
    'نصب یک بسته یعنی حل یک گراف وابستگی و بعد گذاشتن فایل‌ها در محیطی که مفسر آن را می‌جوید. داور pip و شبکه ندارد، پس حل گراف و بررسی قیدها را خودت می‌نویسی.',
  worked_example: {
    title: 'مثال حل‌شده: چرا نصب در محیط جدا، تعارض را حل می‌کند',
    body: 'مسئله: دو پروژه داری که به دو نسخه‌ی متفاوت از یک کتابخانه نیاز دارند. حل: اول قید هر پروژه را جدا بنویس: یکی `>=1.16.0,<1.19.0` و دیگری `>=1.19`. دوم ببین چرا یک نصب مشترک جواب نمی‌دهد: هیچ نسخه‌ای هم کوچک‌تر از ۱٫۱۹ و هم بزرگ‌تر یا مساوی ۱٫۱۹ نیست، پس تقاطع خالی است. سوم راه‌حل را در جداسازی ببین، نه در انتخاب نسخه: هر پروژه محیط خودش را دارد و هر کدام قید خودش را برمی‌آورد. چهارم همین منطق است که می‌گوید پیش از هر نصب باید مطمئن شوی مفسر فعال همان محیط پروژه است.',
    code: {
      language: 'text',
      code: 'project A: numpy>=1.16.0,<1.19.0\nproject B: numpy>=1.19\nintersection: empty -> one environment per project',
    },
  },
  main: tsTask(
    'main',
    'تابع `installOrder(deps)` را export کن که ترتیب نصب بسته‌ها را بدهد: هر بسته پس از همه‌ی وابستگی‌هایش بیاید. `deps` نگاشتی از نام بسته به فهرست وابستگی‌هایش است؛ بسته‌ای که فقط به عنوان وابستگی آمده هم یک گره است. اگر چند ترتیب معتبر بود هر کدام قبول است، ولی اگر چرخه‌ای در وابستگی‌ها بود `null` برگردان.',
    String.raw`export function installOrder(deps: Record<string, string[]>): string[] | null {
  return Object.keys(deps).sort();
}`,
    [
      {
        name: 'زنجیره‌ی خطی',
        code: String.raw`assert.deepEqual(sol.installOrder({ a: ['b'], b: ['c'], c: [] }), ['c', 'b', 'a']);`,
      },
      {
        name: 'الماس: هر وابستگی پیش از مصرف‌کننده',
        code: String.raw`const deps = { a: ['b', 'c'], b: ['d'], c: ['d'], d: [] };
const order = sol.installOrder(deps);
assert.equal(order.length, 4);
for (const pkg of Object.keys(deps)) {
  for (const dep of deps[pkg]) {
    assert.ok(order.indexOf(dep) < order.indexOf(pkg), dep + ' must come before ' + pkg);
  }
}`,
      },
      {
        name: 'وابستگی گذرا که کلید ندارد',
        code: String.raw`const order = sol.installOrder({ app: ['lib'] });
assert.deepEqual(order, ['lib', 'app']);`,
      },
      {
        name: 'چرخه',
        code: String.raw`assert.equal(sol.installOrder({ a: ['b'], b: ['a'] }), null);`,
      },
      {
        name: 'بی‌وابستگی',
        code: String.raw`assert.deepEqual(sol.installOrder({}), []);`,
      },
    ],
    String.raw`export function installOrder(deps: Record<string, string[]>): string[] | null {
  const nodes: string[] = [];
  const add = (name: string): void => {
    if (!nodes.includes(name)) nodes.push(name);
  };
  for (const pkg of Object.keys(deps)) {
    add(pkg);
    for (const dep of deps[pkg] ?? []) add(dep);
  }
  const waiting = new Map<string, number>();
  for (const node of nodes) waiting.set(node, 0);
  for (const pkg of nodes) {
    for (const dep of deps[pkg] ?? []) waiting.set(pkg, (waiting.get(pkg) as number) + 1);
  }
  const order: string[] = [];
  const done = new Set<string>();
  while (order.length < nodes.length) {
    const ready = nodes.filter((n) => !done.has(n) && waiting.get(n) === 0).sort();
    if (ready.length === 0) return null;
    const pick = ready[0];
    order.push(pick);
    done.add(pick);
    for (const pkg of nodes) {
      if ((deps[pkg] ?? []).includes(pick)) waiting.set(pkg, (waiting.get(pkg) as number) - 1);
    }
  }
  return order;
}`,
    [
      'اول همه‌ی گره‌ها را جمع کن، حتی آن‌هایی که فقط وابستگی‌اند.',
      'برای هر بسته بشمار چند وابستگی هنوز نصب نشده است؛ آن‌که صفر شد آماده است.',
      'اگر هیچ بسته‌ای آماده نبود و کار تمام نشده، یعنی چرخه داری.',
    ],
    ['هر بسته را پس از وابستگی‌هایش می‌گذارد', 'وابستگی گذرا را هم گره می‌شمارد', 'چرخه را null می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `conflict(ranges)` را export کن که بگوید مجموعه قیدهای یک بسته با هم ناسازگارند یا نه. هر عضو `ranges` یک رشته از قیدهای جداشده با ویرگول است، مثل `>=1.16.0,<1.19.0`، و عملگرها `==`، `>=` و `<` هستند. اگر هیچ نسخه‌ای همه‌ی قیدها را برآورده نکند `true` برگردان.',
      String.raw`export function conflict(ranges: string[]): boolean {
  return false;
}`,
      [
        {
          name: 'دو قید سازگار',
          code: String.raw`assert.equal(sol.conflict(['>=1.16.0,<1.19.0', '>=1.16.5']), false);`,
        },
        {
          name: 'قید سوم کار را خراب می‌کند',
          code: String.raw`assert.equal(sol.conflict(['>=1.16.0,<1.19.0', '>=1.16.5', '>=1.19']), true);`,
        },
        {
          name: 'نسخه‌ی دقیق بیرون از بازه',
          code: String.raw`assert.equal(sol.conflict(['==2.0.0', '>=2.0.1']), true);`,
        },
        {
          name: 'دو نسخه‌ی دقیق متفاوت',
          code: String.raw`assert.equal(sol.conflict(['==1.2.3', '==1.2.3']), false);`,
        },
        {
          name: 'بدون قید',
          code: String.raw`assert.equal(sol.conflict([]), false);`,
        },
      ],
      String.raw`export function conflict(ranges: string[]): boolean {
  const cmp = (a: string, b: string): number => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i += 1) {
      const x = pa[i] ?? 0;
      const y = pb[i] ?? 0;
      if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
  };
  let low: string | null = null;
  let lowInclusive = true;
  let high: string | null = null;
  let highInclusive = true;
  for (const group of ranges) {
    for (const part of group.split(',')) {
      const text = part.trim();
      if (text === '') continue;
      const op = text.startsWith('==') ? '==' : text.startsWith('>=') ? '>=' : '<';
      const value = text.slice(op.length).trim();
      if (op === '==') {
        low = value;
        lowInclusive = true;
        high = value;
        highInclusive = true;
      } else if (op === '>=') {
        if (low === null || cmp(value, low) > 0) {
          low = value;
          lowInclusive = true;
        }
      } else if (high === null || cmp(value, high) < 0) {
        high = value;
        highInclusive = false;
      }
    }
  }
  if (low === null || high === null) return false;
  const order = cmp(low, high);
  if (order > 0) return true;
  if (order === 0) return !(lowInclusive && highInclusive);
  return false;
}`,
      [
        'قیدها را به یک کف و یک سقف تبدیل کن، نه به یک فهرست.',
        'نسخه‌ها را سه بخشی و عددی مقایسه کن، نه حرفی.',
        'اگر کف از سقف رد شد تعارض داری؛ اگر برابر شدند، فقط با `==` سازگارند.',
      ],
      ['کف و سقف را از قیدها می‌سازد', 'نسخه را عددی مقایسه می‌کند', 'حالت کف برابر سقف را درست می‌داند'],
    ),
    orderTask(
      'b',
      'می‌خواهی بسته‌ای نصب کنی بدون اینکه به پایتون سیستمی دست بزنی. این سه کار را به ترتیب بنویس: `install`، `activate`، `create`.',
      ['create', 'activate', 'install'],
      ['تا محیطی نباشد، چیزی برای فعال کردن نیست.', 'نصب فقط وقتی در محیط می‌نشیند که آن محیط فعال باشد.'],
      ['create را اول می‌گذارد', 'install را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا بسته‌ها را در محیط مجازی نصب می‌کنیم و نه در پایتون سیستمی؟ با یک یا دو جمله توضیح بده.',
      ['جدا', 'وابست'],
      'چون وابستگی‌های هر پروژه جدا نگه داشته می‌شود و تعارض نسخه‌ها پیش نمی‌آید؛ ضمناً دستکاری پایتون سیستمی می‌تواند ابزارهای سیستم را بشکند.',
      ['اگر دو پروژه دو نسخه‌ی متفاوت بخواهند چه می‌شود؟', 'سیستم‌عامل به کدام پایتون تکیه می‌کند؟'],
      ['جداسازی وابستگی‌ها را دلیل می‌آورد', 'خطر دستکاری نصب سیستمی را می‌گوید'],
    ),
  ],
  allowed_concepts: [...C6L1],
};

const pkgLab: LessonLab = {
  lesson_id: 'missing-semester-c6-l2',
  intro:
    'نسخه یک قرارداد است: می‌گوید ارتقا سازگار است یا شکننده، و قیدها می‌گویند کدام نسخه‌ها پذیرفتنی‌اند. داور ابزار بسته‌بندی ندارد، پس همین قرارداد را با تابع می‌نویسی: بالا بردن نسخه و بررسی قید.',
  worked_example: {
    title: 'مثال حل‌شده: یک قید را باز کن و ببین چه چیزی را می‌پذیرد',
    body: 'مسئله: در فهرست وابستگی‌ها `pandas~=2.1.0` دیدی و می‌خواهی بدانی چه نسخه‌هایی نصب می‌شوند. حل: اول نسخه را سه بخشی بخوان: ۲٫۱٫۰. دوم `~=` را به دو قید ترجمه کن: بزرگ‌تر یا مساوی همان نسخه، و کوچک‌تر از نسخه‌ی بعدی MINOR. سوم پس ۲٫۱٫۹ پذیرفته است و ۲٫۲٫۰ رد. چهارم همین کار را برای `>=1.24,<2.0` بکن: کف و سقف صریح، بدون اجازه‌ی جهش MAJOR.',
    code: {
      language: 'text',
      code: 'pandas~=2.1.0    ->  >=2.1.0 and <2.2.0\nnumpy>=1.24,<2.0 ->  >=1.24 and <2.0',
    },
  },
  main: tsTask(
    'main',
    'تابع `bump(version, kind)` را export کن که یک نسخه‌ی سه‌بخشی مثل `1.2.3` را یک پله بالا ببرد. `kind` یکی از `major`، `minor` و `patch` است: در `patch` فقط بخش سوم زیاد می‌شود، در `minor` بخش دوم و بخش سوم صفر می‌شود و در `major` بخش اول زیاد و دو بخش دیگر صفر می‌شوند.',
    String.raw`export function bump(version: string, kind: string): string {
  const parts = version.split('.').map(Number);
  parts[2] = parts[2] + 1;
  return parts.join('.');
}`,
    [
      {
        name: 'رفع باگ',
        code: String.raw`assert.equal(sol.bump('1.2.3', 'patch'), '1.2.4');`,
      },
      {
        name: 'ویژگی تازه',
        code: String.raw`assert.equal(sol.bump('1.2.3', 'minor'), '1.3.0');`,
      },
      {
        name: 'تغییر شکننده',
        code: String.raw`assert.equal(sol.bump('1.2.3', 'major'), '2.0.0');`,
      },
      {
        name: 'صفر شدن بخش‌های پایین',
        code: String.raw`assert.equal(sol.bump('0.9.9', 'minor'), '0.10.0');`,
      },
      {
        name: 'جهش از صفر',
        code: String.raw`assert.equal(sol.bump('0.9.9', 'major'), '1.0.0');`,
      },
    ],
    String.raw`export function bump(version: string, kind: string): string {
  const parts = version.split('.').map(Number);
  if (kind === 'major') return [parts[0] + 1, 0, 0].join('.');
  if (kind === 'minor') return [parts[0], parts[1] + 1, 0].join('.');
  return [parts[0], parts[1], parts[2] + 1].join('.');
}`,
    [
      'نسخه را به سه عدد بشکن.',
      'هر نوع ارتقا دو بخش پایین‌تر را صفر می‌کند.',
      'برای `patch` فقط بخش سوم یکی زیاد می‌شود.',
    ],
    ['سه نوع ارتقا را درست انجام می‌دهد', 'بخش‌های پایین‌تر را صفر می‌کند'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `satisfies(range, version)` را export کن که بگوید یک نسخه قید داده‌شده را برمی‌آورد یا نه. قیدها با ویرگول جدا می‌شوند و عملگرها `==`، `>=`، `<=`، `>`، `<` و `~=` هستند. `~=2.1.0` یعنی بزرگ‌تر یا مساوی ۲٫۱٫۰ و کوچک‌تر از ۲٫۲٫۰.',
      String.raw`export function satisfies(range: string, version: string): boolean {
  return version >= range;
}`,
      [
        {
          name: 'بازه‌ی سازگار، نسخه‌ی نزدیک',
          code: String.raw`assert.equal(sol.satisfies('~=2.1.0', '2.1.9'), true);`,
        },
        {
          name: 'بازه‌ی سازگار، جهش MINOR',
          code: String.raw`assert.equal(sol.satisfies('~=2.1.0', '2.2.0'), false);`,
        },
        {
          name: 'بازه‌ی سازگار، خود کف',
          code: String.raw`assert.equal(sol.satisfies('~=2.1.0', '2.1.0'), true);`,
        },
        {
          name: 'کف و سقف صریح',
          code: String.raw`assert.equal(sol.satisfies('>=1.24,<2.0', '1.26.0'), true);`,
        },
        {
          name: 'سقف رد شده',
          code: String.raw`assert.equal(sol.satisfies('>=1.24,<2.0', '2.0.0'), false);`,
        },
        {
          name: 'نسخه‌ی دقیق',
          code: String.raw`assert.equal(sol.satisfies('==2.32.3', '2.32.4'), false);`,
        },
      ],
      String.raw`export function satisfies(range: string, version: string): boolean {
  const cmp = (a: string, b: string): number => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i += 1) {
      const x = pa[i] ?? 0;
      const y = pb[i] ?? 0;
      if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
  };
  for (const part of range.split(',')) {
    const text = part.trim();
    if (text === '') continue;
    if (text.startsWith('~=')) {
      const value = text.slice(2).trim();
      const parts = value.split('.').map(Number);
      const ceiling = [parts[0], (parts[1] ?? 0) + 1, 0].join('.');
      if (cmp(version, value) < 0 || cmp(version, ceiling) >= 0) return false;
      continue;
    }
    const op = text.startsWith('>=') ? '>=' : text.startsWith('<=') ? '<=' : text.startsWith('==') ? '==' : text[0];
    const value = text.slice(op.length).trim();
    const order = cmp(version, value);
    if (op === '==' && order !== 0) return false;
    if (op === '>=' && order < 0) return false;
    if (op === '<=' && order > 0) return false;
    if (op === '>' && order <= 0) return false;
    if (op === '<' && order >= 0) return false;
  }
  return true;
}`,
      [
        'هر قید را جدا بخوان و نسخه را با آن بسنج؛ همه باید قبول کنند.',
        'برای `~=` سقف را از بخش MINOR بساز: یکی بیشتر و PATCH صفر.',
        'مقایسه را عددی انجام بده، نه حرفی؛ `1.9` از `1.10` بزرگ‌تر نیست.',
      ],
      ['هر عملگر را درست تفسیر می‌کند', 'سقف `~=` را از بخش MINOR می‌سازد', 'نسخه را عددی مقایسه می‌کند'],
    ),
    orderTask(
      'b',
      'می‌خواهی از یک پروژه wheel بسازی و همان را نصب کنی. این سه کار را به ترتیب بنویس: `install`، `build`، `manifest`.',
      ['manifest', 'build', 'install'],
      ['ابزار ساخت از کجا می‌داند نام و نسخه‌ی بسته چیست؟', 'چیزی که ساخته نشده را نمی‌شود نصب کرد.'],
      ['manifest را اول می‌گذارد', 'install را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا برای کتابخانه‌ای که منتشر می‌کنی قید دقیق نسخه درست نیست، ولی برای برنامه‌ای که خودت مستقر می‌کنی درست است؟ با یک یا دو جمله توضیح بده.',
      ['بازه', 'دقیق'],
      'چون کتابخانه با وابستگی‌های کاربرانش تعارض پیدا می‌کند و باید بازه‌ی سازگار بدهد؛ ولی برنامه مصرف‌کننده‌ی نهایی است و نسخه‌ی دقیق را قفل می‌کند تا بازتولیدپذیر بماند.',
      ['کاربر کتابخانه وابستگی‌های خودش را دارد.', 'کدام یکی باید همه‌جا دقیقاً یکسان نصب شود؟'],
      ['برای کتابخانه بازه‌ی سازگار را دلیل می‌آورد', 'برای برنامه نسخه‌ی دقیق را دلیل می‌آورد'],
    ),
  ],
  allowed_concepts: [...C6L2],
};

const containerLab: LessonLab = {
  lesson_id: 'missing-semester-c6-l3',
  intro:
    'تصویر قالب است و کانتینر نمونه‌ی در حال اجرا؛ چیزی که ساخت را سریع می‌کند کش لایه‌هاست. داور کانتینر بالا نمی‌آورد، پس قاعده‌ی کش و پیکربندی زمان اجرا را روی متن بازسازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: کدام لایه‌ها با تغییر یک خط بازسازی می‌شوند',
    body: 'مسئله: یک دستور `RUN` را در Dockerfile عوض کرده‌ای و می‌خواهی بدانی ساخت چقدر طول می‌کشد. حل: اول لایه‌ها را از بالا به پایین، به همان ترتیب فایل، فهرست کن. دوم اولین دستوری را پیدا کن که با نسخه‌ی قبلی فرق دارد. سوم همه‌ی دستورهای پیش از آن از کش می‌آیند و از همان خط به بعد از نو ساخته می‌شوند. چهارم پس هر چه دستورهای کم‌تغییر را بالاتر بگذاری، کش بیشتر به کارت می‌آید؛ برای همین کپی کردن کد را به آخر می‌برند.',
    code: {
      language: 'text',
      code: 'old: FROM alpine:latest / RUN apt-get install gcc / COPY . .\nnew: FROM alpine:latest / RUN apt-get install gcc / COPY . .\nfirst difference: none -> all 3 layers reused',
    },
  },
  main: tsTask(
    'main',
    'تابع `reusedLayers(cached, next)` را export کن که بگوید با تغییر یک Dockerfile چند لایه از کش می‌آید. `cached` فهرست دستورهایی است که قبلاً ساخته شده و `next` فهرست دستورهای تازه است. تا وقتی دستورها عیناً یکی‌اند از کش می‌آیند و از اولین تفاوت به بعد بازسازی می‌شوند؛ اگر `next` بلندتر باشد فقط بخش مشترک از کش می‌آید.',
    String.raw`export function reusedLayers(cached: string[], next: string[]): number {
  return cached.length;
}`,
    [
      {
        name: 'بدون تغییر',
        code: String.raw`assert.equal(sol.reusedLayers(['FROM a', 'RUN b', 'COPY . .'], ['FROM a', 'RUN b', 'COPY . .']), 3);`,
      },
      {
        name: 'تغییر در لایه‌ی دوم',
        code: String.raw`assert.equal(sol.reusedLayers(['FROM a', 'RUN b', 'COPY . .'], ['FROM a', 'RUN c', 'COPY . .']), 1);`,
      },
      {
        name: 'تغییر در لایه‌ی اول',
        code: String.raw`assert.equal(sol.reusedLayers(['FROM a', 'RUN b'], ['FROM z', 'RUN b']), 0);`,
      },
      {
        name: 'دستور تازه در آخر',
        code: String.raw`assert.equal(sol.reusedLayers(['FROM a', 'RUN b'], ['FROM a', 'RUN b', 'CMD x']), 2);`,
      },
      {
        name: 'کش خالی',
        code: String.raw`assert.equal(sol.reusedLayers([], ['FROM a']), 0);`,
      },
    ],
    String.raw`export function reusedLayers(cached: string[], next: string[]): number {
  const limit = Math.min(cached.length, next.length);
  let reused = 0;
  while (reused < limit && cached[reused] === next[reused]) reused += 1;
  return reused;
}`,
    [
      'تا اولین تفاوت را با هم مقایسه کن، نه کل فهرست را.',
      'وقتی یکی از دو فهرست تمام شد، مقایسه هم تمام است.',
      'طول مشترک را با کم‌ترین طول دو فهرست محدود کن.',
    ],
    ['تا اولین تفاوت می‌شمارد', 'برای فهرست خالی صفر می‌دهد', 'دستور تازه در آخر را بازسازی نمی‌شمارد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `setting(fileText, envText, key, fallback)` را export کن که یک تنظیم را با اولویت محیط بخواند. `fileText` خطوط `key: value` است با کلیدهای کوچک و `envText` خطوط `KEY=value` با کلیدهای بزرگ؛ `key` هم با حروف کوچک می‌آید. مقدار محیط بر فایل مقدم است و اگر هیچ‌کدام نبود `fallback` برگردان. مقدار خالی در محیط هم یک مقدار است.',
      String.raw`export function setting(fileText: string, envText: string, key: string, fallback: string): string {
  return fallback;
}`,
      [
        {
          name: 'محیط بر فایل مقدم است',
          code: String.raw`assert.equal(sol.setting('db: local', 'DB=prod', 'db', 'x'), 'prod');`,
        },
        {
          name: 'فقط فایل',
          code: String.raw`assert.equal(sol.setting('db: local', 'OTHER=1', 'db', 'x'), 'local');`,
        },
        {
          name: 'هیچ‌کدام',
          code: String.raw`assert.equal(sol.setting('', '', 'db', 'x'), 'x');`,
        },
        {
          name: 'مقدار خالی در محیط',
          code: String.raw`assert.equal(sol.setting('db: local', 'DB=', 'db', 'x'), '');`,
        },
        {
          name: 'کلید کوتاه‌تر تطبیق نمی‌کند',
          code: String.raw`assert.equal(sol.setting('dbi: local', 'DBI=prod', 'db', 'x'), 'x');`,
        },
      ],
      String.raw`export function setting(fileText: string, envText: string, key: string, fallback: string): string {
  const upper = key.toUpperCase();
  for (const line of envText.split('\n')) {
    const at = line.indexOf('=');
    if (at === -1) continue;
    if (line.slice(0, at) === upper) return line.slice(at + 1);
  }
  for (const line of fileText.split('\n')) {
    const at = line.indexOf(':');
    if (at === -1) continue;
    if (line.slice(0, at).trim() === key) return line.slice(at + 1).trim();
  }
  return fallback;
}`,
      [
        'اول همه‌ی خطوط محیط را بگرد؛ اگر پیدا شد کار تمام است.',
        'نام کلید در محیط با حروف بزرگ نوشته می‌شود.',
        'در فایل، مقدار را از بعد از `:` بردار و فاصله‌های اضافی را بگیر.',
      ],
      ['محیط را بر فایل مقدم می‌داند', 'مقدار خالی را خالی نگه می‌دارد', 'تطبیق کلید کامل است'],
    ),
    orderTask(
      'b',
      'می‌خواهی بسته‌ی خودت را به دست کاربر برسانی. این سه کار را به ترتیب بنویس: `install`، `publish`، `build`.',
      ['build', 'publish', 'install'],
      ['چیزی که ساخته نشده را نمی‌شود در رجیستری گذاشت.', 'کاربر چیزی را نصب می‌کند که در رجیستری باشد.'],
      ['build را اول می‌گذارد', 'install را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا ترتیب دستورها در `Dockerfile` روی سرعت ساخت اثر دارد؟ با یک یا دو جمله توضیح بده.',
      ['کش', 'لایه', 'بازساخت'],
      'چون Docker لایه‌ها را کش می‌کند و با تغییر یک لایه، همان لایه و همه‌ی لایه‌های بعدی از نو ساخته می‌شوند؛ پس دستورهای کم‌تغییر باید بالا باشند.',
      ['به این فکر کن که Docker هر دستور را جدا نگه می‌دارد.', 'اگر لایه‌ی وسط عوض شود، بالا‌ها چه می‌شوند؟'],
      ['کش لایه‌ها را علت می‌داند', 'می‌گوید لایه‌های بعدی بازسازی می‌شوند'],
    ),
  ],
  allowed_concepts: [...C6L3],
};

const agentLab: LessonLab = {
  lesson_id: 'missing-semester-c7-l1',
  intro:
    'عامل کدنویسی مدلی است که ابزار صدا می‌زند و هر فراخوانی ابزار یک استنتاج تازه می‌خواهد. داور عاملی اجرا نمی‌کند، پس حلقه را روی یک گزارش رویداد بازسازی می‌کنی و دروازه‌ی تأیید را خودت می‌نویسی.',
  worked_example: {
    title: 'مثال حل‌شده: چند استنتاج برای دو ابزار؟',
    body: 'مسئله: عاملی دو ابزار را صدا می‌زند و بعد جواب می‌دهد؛ چند بار مدل صدا زده می‌شود؟ حل: اول رویدادها را به ترتیب بنویس: خواندن فایل، اجرای تست، اعلام پایان. دوم برای هر رویداد یک استنتاج بشمار، چون نتیجه‌ی هر ابزار باید به مدل برگردد تا گام بعد را انتخاب کند. سوم پس سه استنتاج داری، نه دو. چهارم همین حساب نشان می‌دهد چرا هر ابزار اضافه هم زمان می‌برد و هم زمینه را بزرگ می‌کند.',
    code: {
      language: 'console',
      code: '$ python loop.py\ninference #1: prompt 0 chars -> tool:read app.py\ninference #2: prompt 16 chars -> tool:run pytest\ninference #3: prompt 32 chars -> answer:all tests pass\ntool calls: [\'read app.py\', \'run pytest\']',
    },
  },
  main: tsTask(
    'main',
    'تابع `toolCalls(events)` را export کن که از یک گزارش رویداد، نام ابزارهایی را بدهد که عامل صدا زده است. هر رویداد یک رشته است: رویدادی که با `tool:` شروع شود یک فراخوانی ابزار است و بقیه‌ی رشته نامش می‌آید، و رویدادی که با `answer:` شروع شود یعنی کار تمام شده و بعد از آن هیچ ابزاری اجرا نمی‌شود. رویدادهای دیگر نادیده گرفته می‌شوند.',
    String.raw`export function toolCalls(events: string[]): string[] {
  return events.filter((e) => e.startsWith('tool:')).map((e) => e.slice(5));
}`,
    [
      {
        name: 'دو ابزار و بعد پاسخ',
        code: String.raw`assert.deepEqual(sol.toolCalls(['tool:read notes.md', 'tool:run make', 'answer:done']), ['read notes.md', 'run make']);`,
      },
      {
        name: 'پاسخ پیش از هر ابزار',
        code: String.raw`assert.deepEqual(sol.toolCalls(['answer:ok', 'tool:read app.py']), []);`,
      },
      {
        name: 'بدون پاسخ',
        code: String.raw`assert.deepEqual(sol.toolCalls(['tool:read a', 'tool:write b']), ['read a', 'write b']);`,
      },
      {
        name: 'رویداد بی‌ربط',
        code: String.raw`assert.deepEqual(sol.toolCalls(['note:hi', 'tool:read a']), ['read a']);`,
      },
      {
        name: 'گزارش خالی',
        code: String.raw`assert.deepEqual(sol.toolCalls([]), []);`,
      },
    ],
    String.raw`export function toolCalls(events: string[]): string[] {
  const calls: string[] = [];
  for (const event of events) {
    if (event.startsWith('answer:')) break;
    if (event.startsWith('tool:')) calls.push(event.slice(5));
  }
  return calls;
}`,
    [
      'به ترتیب رویدادها برو و در اولین پاسخ بایست.',
      'نام ابزار همان چیزی است که بعد از `tool:` آمده.',
      'رویدادهایی که با هیچ‌کدام شروع نمی‌شوند را رد کن.',
    ],
    ['در اولین پاسخ می‌ایستد', 'نام ابزار را از رویداد بیرون می‌کشد', 'رویداد بی‌ربط را نادیده می‌گیرد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `approvalNeeded(requests, allowed)` را export کن که فهرست درخواست‌هایی را بدهد که پیش از اجرا تأیید می‌خواهند. هر درخواست با نام ابزار شروع می‌شود و بعدش آرگومان می‌آید، مثل `write src/a.py`؛ ابزاری که در `allowed` باشد بی‌تأیید اجرا می‌شود و بقیه تأیید می‌خواهند. ترتیب و تکرار درخواست‌ها باید حفظ شود.',
      String.raw`export function approvalNeeded(requests: string[], allowed: string[]): string[] {
  return [];
}`,
      [
        {
          name: 'یکی مجاز، یکی نه',
          code: String.raw`assert.deepEqual(sol.approvalNeeded(['read src/a.py', 'write src/b.py'], ['read']), ['write src/b.py']);`,
        },
        {
          name: 'همه مجاز',
          code: String.raw`assert.deepEqual(sol.approvalNeeded(['read a', 'write b'], ['read', 'write']), []);`,
        },
        {
          name: 'هیچ‌کدام مجاز نیست',
          code: String.raw`assert.deepEqual(sol.approvalNeeded(['read a'], []), ['read a']);`,
        },
        {
          name: 'تطبیق نام کامل است',
          code: String.raw`assert.deepEqual(sol.approvalNeeded(['readonly a'], ['read']), ['readonly a']);`,
        },
      ],
      String.raw`export function approvalNeeded(requests: string[], allowed: string[]): string[] {
  const out: string[] = [];
  for (const request of requests) {
    const space = request.indexOf(' ');
    const tool = space === -1 ? request : request.slice(0, space);
    if (!allowed.includes(tool)) out.push(request);
  }
  return out;
}`,
      [
        'نام ابزار همان واژه‌ی اول درخواست است.',
        'برای مقایسه، درخواست را به نام و آرگومان بشکن.',
        'درخواست‌های نیازمند تأیید را به همان ترتیب نگه دار.',
      ],
      ['نام ابزار را از واژه‌ی اول می‌گیرد', 'ترتیب را حفظ می‌کند', 'تطبیق نام کامل است'],
    ),
    orderTask(
      'b',
      'یک دور از حلقه‌ی عامل را مرتب کن: نتیجه به زمینه برمی‌گردد (`observe`)، مدل استنتاج می‌کند (`infer`)، ابزار اجرا می‌شود (`run`)، harness تأیید می‌گیرد (`approve`) و مدل درخواست ابزار می‌دهد (`request`).',
      ['request', 'approve', 'run', 'observe', 'infer'],
      ['تأیید پیش از اجرا معنا دارد، نه بعد از آن.', 'استنتاج تازه وقتی ممکن است که نتیجه‌ی ابزار برگشته باشد.'],
      ['request را اول و infer را آخر می‌گذارد', 'approve را پیش از run می‌آورد'],
    ),
    answerTask(
      'c',
      'در حالت پیش‌فرض بیشتر ابزارهای کدنویسی چه چیزی را از ماشین تو بیرون می‌فرستند؟ آن داده روی ماشین خودت پردازش می‌شود یا در ابر؟ با یک یا دو جمله توضیح بده.',
      ['زمینه', 'ابر', 'پرامپت'],
      'کل زمینه‌ی گفت‌وگو به ابر می‌رود: فایل‌هایی که عامل خوانده، خروجی دستورها و تاریخچه‌ی گفت‌وگو.',
      ['فقط فایل‌های تغییریافته نیست.', 'استنتاج روی ماشین تو انجام نمی‌شود.'],
      ['فرستادن زمینه را می‌گوید', 'مقصد را ابر می‌داند'],
    ),
  ],
  allowed_concepts: [...C7L1],
};

const agentToolsLab: LessonLab = {
  lesson_id: 'missing-semester-c7-l2',
  intro:
    'عامل خوب با گردش‌کار ساخته می‌شود، نه با پرامپت جادویی: تست پیش از کار، زمینه‌ی مدیریت‌شده و بازبینی انسانی. داور ابزار عاملی ندارد، پس مدیریت زمینه و تداخل کار موازی را روی داده شبیه‌سازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: دو عامل موازی را جدا نگه دار',
    body: 'مسئله: دو عامل را هم‌زمان روی یک مخزن اجرا کرده‌ای و تغییرهایشان قاطی شده. حل: اول برای عامل دوم یک worktree جدا با شاخه‌ی مستقل بساز. دوم با `git worktree list` ببین هر دایرکتوری روی کدام شاخه است. سوم هر عامل را فقط در دایرکتوری خودش اجرا کن. چهارم در آخر تغییرها را مثل هر شاخه‌ی دیگری بازبینی و ادغام کن؛ چون فایل‌های کاری جدا بودند، هیچ تغییر نیمه‌کاره‌ای از این به آن نرفته است.',
    code: {
      language: 'console',
      code: '$ git worktree add -q ../wt-agent-b -b agent-b\n$ git worktree list\nD:/.../gitdemo    e1c00cc [master]\nD:/.../wt-agent-b e1c00cc [agent-b]',
    },
  },
  main: tsTask(
    'main',
    'تابع `keepRecent(history, budget)` را export کن که برای فشرده‌سازی زمینه، بلندترین بخش پایانی تاریخچه را نگه دارد که مجموع طول رشته‌هایش از `budget` بیشتر نشود. اگر حتی آخرین پیام هم از بودجه بزرگ‌تر بود، همان یکی را نگه دار، چون گفت‌وگو بدون آخرین پیام معنا ندارد. تاریخچه‌ی خالی، فهرست خالی می‌دهد.',
    String.raw`export function keepRecent(history: string[], budget: number): string[] {
  return history;
}`,
    [
      {
        name: 'هر دو جا می‌شوند',
        code: String.raw`assert.deepEqual(sol.keepRecent(['aaa', 'bbb'], 6), ['aaa', 'bbb']);`,
      },
      {
        name: 'فقط آخری جا می‌شود',
        code: String.raw`assert.deepEqual(sol.keepRecent(['aaa', 'bbb'], 5), ['bbb']);`,
      },
      {
        name: 'آخری از بودجه بزرگ‌تر',
        code: String.raw`assert.deepEqual(sol.keepRecent(['aaa', 'bbb'], 2), ['bbb']);`,
      },
      {
        name: 'سه پیام، بودجه‌ی کوچک',
        code: String.raw`assert.deepEqual(sol.keepRecent(['a', 'bb', 'ccc'], 4), ['ccc']);`,
      },
      {
        name: 'تاریخچه‌ی خالی',
        code: String.raw`assert.deepEqual(sol.keepRecent([], 10), []);`,
      },
    ],
    String.raw`export function keepRecent(history: string[], budget: number): string[] {
  if (history.length === 0) return [];
  const kept: string[] = [];
  let used = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const size = history[i].length;
    if (used + size > budget) break;
    used += size;
    kept.unshift(history[i]);
  }
  if (kept.length === 0) return [history[history.length - 1]];
  return kept;
}`,
    [
      'از آخر به اول جمع بزن، چون آخرین پیام مهم‌ترین است.',
      'وقتی پیامی جا نشد، همان‌جا بایست؛ پیام‌های قدیمی‌تر هم جا نمی‌شوند.',
      'اگر هیچ پیامی جا نشد، آخرین پیام را به هر حال نگه دار.',
    ],
    ['از انتها به ابتدا پر می‌کند', 'آخرین پیام را هرگز دور نمی‌ریزد', 'برای تاریخچه‌ی خالی فهرست خالی می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `overlaps(a, b)` را export کن که فایل‌هایی را بدهد که دو عامل موازی هر دو دست زده‌اند. هر فهرست ممکن است نام تکراری داشته باشد؛ نتیجه باید یکتا و به ترتیب حروفی صعودی باشد.',
      String.raw`export function overlaps(a: string[], b: string[]): string[] {
  return a.filter((f) => b.includes(f));
}`,
      [
        {
          name: 'یک فایل مشترک',
          code: String.raw`assert.deepEqual(sol.overlaps(['a.py', 'b.py'], ['b.py', 'c.py']), ['b.py']);`,
        },
        {
          name: 'بدون تداخل',
          code: String.raw`assert.deepEqual(sol.overlaps(['a.py'], ['b.py']), []);`,
        },
        {
          name: 'نام تکراری یک بار می‌آید',
          code: String.raw`assert.deepEqual(sol.overlaps(['a.py', 'a.py'], ['a.py']), ['a.py']);`,
        },
        {
          name: 'ترتیب حروفی',
          code: String.raw`assert.deepEqual(sol.overlaps(['z.py', 'a.py'], ['a.py', 'z.py']), ['a.py', 'z.py']);`,
        },
      ],
      String.raw`export function overlaps(a: string[], b: string[]): string[] {
  const shared = new Set<string>();
  for (const file of a) {
    if (b.includes(file)) shared.add(file);
  }
  return [...shared].sort();
}`,
      [
        'برای هر فایل فهرست اول ببین در فهرست دوم هم هست یا نه.',
        'یک مجموعه بگیر تا نام تکراری دو بار نیاید.',
        'در آخر مرتب برگردان.',
      ],
      ['اشتراک دو فهرست را می‌دهد', 'تکرار را یک بار می‌شمارد', 'مرتب برمی‌گرداند'],
    ),
    orderTask(
      'b',
      'می‌خواهی یک ویژگی را با عامل پیاده کنی و مطمئن باشی چیزی خراب نمی‌شود. این چهار کار را به ترتیب بنویس: `commit`، `test`، `review`، `agent`.',
      ['test', 'agent', 'review', 'commit'],
      ['تا تستی نباشد، عامل چه چیزی را باید رعایت کند؟', 'پیش از ثبت تغییر، کسی باید آن را ببیند.'],
      ['test را اول می‌گذارد', 'commit را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا `AGENTS.md` در شروع نشست کامل بارگذاری می‌شود ولی مهارت‌ها نه؟ با یک یا دو جمله توضیح بده.',
      ['زمینه', 'درخواست'],
      'چون محتوای `AGENTS.md` همیشه لازم است و باید در زمینه باشد، ولی مهارت‌ها فقط وقتی لازم شدند و با درخواست باز می‌شوند تا زمینه بی‌جهت پر نشود.',
      ['به تفاوت «همیشه لازم» و «گاهی لازم» فکر کن.', 'اگر همه‌ی مهارت‌ها همیشه بارگذاری شوند چه می‌شود؟'],
      ['بارگذاری کامل را به همیشه‌لازم‌بودن وصل می‌کند', 'باز شدن مهارت را به درخواست و نیاز وصل می‌کند'],
    ),
  ],
  allowed_concepts: [...C7L2],
};

const contributingLab: LessonLab = {
  lesson_id: 'missing-semester-c8-l1',
  intro:
    'مشارکت یعنی نوشتن برای کسی که وقت کم و زمینه‌ی صفر دارد: کامنت، README، پیام کامیت و گزارش باگ. داور پروژه‌ی واقعی ندارد، پس شکستن تغییرها به کامیت‌های منسجم و ساختن متن پیام را روی داده بازسازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: یک فایل با دو تغییر بی‌ربط را جدا کن',
    body: 'مسئله: در یک فایل هم ریفکتور کرده‌ای و هم یک ویژگی اضافه کرده‌ای و می‌خواهی دو کامیت جدا داشته باشی. حل: اول `git add -p` را روی همان فایل اجرا کن؛ git فایل را به تکه‌های جدا می‌شکند. دوم تکه‌ی مربوط به ریفکتور را با `y` بپذیر. سوم تکه‌ی ویژگی را با `n` رد کن تا در کامیت اول نیاید. چهارم کامیت کن و بعد تکه‌ی دوم را در کامیت بعدی بگذار. چون این جلسه تعاملی است، شکل گفت‌وگو را می‌بینی نه اجرای واقعی را.',
    code: {
      language: 'console',
      code: '$ git add -p parser.py\n@@ -12,6 +12,7 @@ def parse(text):\n-    return tokens\n+    tokens = [t for t in tokens if t.kind != "space"]\n+    return tokens\n(1/2) Stage this hunk [y,n,q,a,d,s,e,?]? s\n(1/2) Stage this hunk [y,n,q,a,d,s,e,?]? y\n(2/2) Stage this hunk [y,n,q,a,d,s,e,?]? n',
    },
  },
  main: tsTask(
    'main',
    'تابع `atomicCommits(changes)` را export کن که تغییرها را به کامیت‌های منسجم بشکند. هر تغییر رشته‌ای به شکل `concern:item` است. تغییرهای هم‌خانواده باید در یک کامیت بیایند، ترتیب تغییرها داخل هر کامیت مثل ورودی بماند، و ترتیب کامیت‌ها بر اساس اولین باری باشد که آن خانواده دیده می‌شود.',
    String.raw`export function atomicCommits(changes: string[]): string[][] {
  return [changes];
}`,
    [
      {
        name: 'دو خانواده‌ی درهم',
        code: String.raw`assert.deepEqual(sol.atomicCommits(['refactor:a', 'feature:b', 'refactor:c']), [['refactor:a', 'refactor:c'], ['feature:b']]);`,
      },
      {
        name: 'همه یک خانواده',
        code: String.raw`assert.deepEqual(sol.atomicCommits(['fix:a', 'fix:b']), [['fix:a', 'fix:b']]);`,
      },
      {
        name: 'فهرست خالی',
        code: String.raw`assert.deepEqual(sol.atomicCommits([]), []);`,
      },
      {
        name: 'همه جدا',
        code: String.raw`assert.deepEqual(sol.atomicCommits(['x:a', 'y:b']), [['x:a'], ['y:b']]);`,
      },
      {
        name: 'خانواده‌ی تکراری با فاصله',
        code: String.raw`assert.deepEqual(sol.atomicCommits(['fix:a', 'docs:b', 'fix:c', 'fix:d']), [['fix:a', 'fix:c', 'fix:d'], ['docs:b']]);`,
      },
    ],
    String.raw`export function atomicCommits(changes: string[]): string[][] {
  const groups: string[][] = [];
  const at = new Map<string, number>();
  for (const change of changes) {
    const concern = change.slice(0, change.indexOf(':'));
    const found = at.get(concern);
    if (found === undefined) {
      at.set(concern, groups.length);
      groups.push([change]);
    } else {
      groups[found].push(change);
    }
  }
  return groups;
}`,
    [
      'یک نگاشت از نام خانواده به شماره‌ی کامیت نگه دار.',
      'اولین باری که خانواده را می‌بینی، کامیت تازه بساز.',
      'برای خانواده‌ی دیده‌شده، به همان کامیت قبلی اضافه کن.',
    ],
    ['خانواده‌های هم‌معنی را در یک کامیت جمع می‌کند', 'ترتیب داخل کامیت را حفظ می‌کند', 'ترتیب کامیت‌ها را از اولین ظهور می‌گیرد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `commitBody(problem, solution, implications)` را export کن که متن بدنه‌ی پیام کامیت را با سه برچسب بسازد: `Problem: ` و `Solution: ` و `Implications: `، هر کدام در یک خط و به همین ترتیب. اگر یکی از سه رشته خالی بود، خطش را نگذار؛ اگر هر سه خالی بودند رشته‌ی خالی برگردان.',
      String.raw`export function commitBody(problem: string, solution: string, implications: string): string {
  return problem;
}`,
      [
        {
          name: 'هر سه بخش',
          code: String.raw`assert.equal(sol.commitBody('crash on empty', 'check before write', 'callers now fail fast'), 'Problem: crash on empty\nSolution: check before write\nImplications: callers now fail fast');`,
        },
        {
          name: 'بدون پیامد',
          code: String.raw`assert.equal(sol.commitBody('slow query', 'add index', ''), 'Problem: slow query\nSolution: add index');`,
        },
        {
          name: 'فقط مسئله',
          code: String.raw`assert.equal(sol.commitBody('typo in docs', '', ''), 'Problem: typo in docs');`,
        },
        {
          name: 'هر سه خالی',
          code: String.raw`assert.equal(sol.commitBody('', '', ''), '');`,
        },
        {
          name: 'ترتیب برچسب‌ها',
          code: String.raw`assert.equal(sol.commitBody('', 'rename helper', ''), 'Solution: rename helper');`,
        },
      ],
      String.raw`export function commitBody(problem: string, solution: string, implications: string): string {
  const lines: string[] = [];
  if (problem !== '') lines.push('Problem: ' + problem);
  if (solution !== '') lines.push('Solution: ' + solution);
  if (implications !== '') lines.push('Implications: ' + implications);
  return lines.join('\n');
}`,
      [
        'سه خط بساز، بعد با `join` به هم بچسبان.',
        'خط خالی را به فهرست اضافه نکن، نه اینکه بعداً حذفش کنی.',
        'ترتیب push همان ترتیب برچسب‌هاست.',
      ],
      ['برچسب درست هر بخش را می‌گذارد', 'بخش خالی را حذف می‌کند', 'برای هر سه خالی رشته‌ی خالی می‌دهد'],
    ),
    orderTask(
      'b',
      'چهار بخش README را به ترتیبی بنویس که یک README خوب باید پاسخشان را بدهد: نصب (`install`)، کاربرد (`usage`)، اهمیت (`why`)، این چه کاری می‌کند (`what`).',
      ['what', 'why', 'usage', 'install'],
      ['کسی اول باید بفهمد این ابزار چیست، بعد بفهمد به کارش می‌آید.', 'نصب بعد از دیدن کاربرد می‌آید، نه قبلش.'],
      ['what را اول می‌گذارد', 'install را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا فرستادن کدی که خودت نمی‌توانی توضیح بدهی به نگه‌دارنده آسیب می‌زند؟ با یک یا دو جمله توضیح بده.',
      ['مسئولیت', 'فهم', 'بار'],
      'چون بار نگهداری کدی را روی دوش نگه‌دارنده می‌گذارد که حتی نویسنده‌اش آن را نمی‌فهمد؛ او باید سال‌ها بعد چیزی را نگه دارد که کسی دلیلش را نمی‌داند.',
      ['به کسی فکر کن که بعد از تو این کد را نگه می‌دارد.', 'فرق «کد کار می‌کند» و «کد را می‌شود نگه داشت» چیست؟'],
      ['بار نگهداری را به نفهمیدن نویسنده وصل می‌کند', 'مسئولیت بلندمدت نگه‌دارنده را می‌بیند'],
    ),
  ],
  allowed_concepts: [...C8L1],
};

const reviewLab: LessonLab = {
  lesson_id: 'missing-semester-c8-l2',
  intro:
    'بازبینی کد یک دروازه است، نه یک نظر شخصی: بازدارنده را از سلیقه جدا می‌کند و ابزار نمی‌تواند جایش را بگیرد. داور مخزن و pull request ندارد، پس تصمیم دروازه و جدا کردن پیشنهادها را روی داده بازسازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: یک کامنت مبهم را قابل اقدام کن',
    body: 'مسئله: می‌خواهی بنویسی «اینجا از متغیر جهانی استفاده نکن» ولی می‌دانی این جمله به تصمیم نمی‌رسد. حل: اول ببین کامنت به کد اشاره می‌کند یا به آدم؛ «تو همیشه آشغال می‌نویسی» درباره‌ی آدم است و کنار گذاشته می‌شود. دوم جای مطالبه، پیشنهاد مشخص بگذار. سوم دلیل پیشنهاد را در همان جمله بیاور. چهارم اگر مطمئن نیستی، به جای دستور سؤال بپرس. نتیجه جمله‌ای است که نویسنده می‌تواند همان روز اجرا کند.',
    code: {
      language: 'text',
      code: 'before: "do not use a global here"\nafter:  "these three globals could be one config dataclass,\n         so we can set the wait per environment in tests"\nwhen unsure: "what happens here if X is null?"',
    },
  },
  main: tsTask(
    'main',
    'تابع `gateDecision(comments)` را export کن که بگوید یک تغییر می‌تواند ادغام شود یا نه. هر کامنت رشته‌ای به شکل `kind:text` است؛ فقط `blocking` مانع ادغام است، `nit` و `praise` و هر نوع ناشناخته‌ی دیگری مانع نیستند.',
    String.raw`export function gateDecision(comments: string[]): string {
  return 'merge';
}`,
    [
      {
        name: 'یک بازدارنده',
        code: String.raw`assert.equal(sol.gateDecision(['nit:rename x', 'blocking:null check missing']), 'block');`,
      },
      {
        name: 'فقط سلیقه',
        code: String.raw`assert.equal(sol.gateDecision(['nit:rename x', 'nit:line too long']), 'merge');`,
      },
      {
        name: 'تعریف و سلیقه',
        code: String.raw`assert.equal(sol.gateDecision(['praise:clean test', 'nit:typo']), 'merge');`,
      },
      {
        name: 'فهرست خالی',
        code: String.raw`assert.equal(sol.gateDecision([]), 'merge');`,
      },
      {
        name: 'نوع ناشناخته',
        code: String.raw`assert.equal(sol.gateDecision(['question:why?', 'blocking:secret in diff']), 'block');`,
      },
    ],
    String.raw`export function gateDecision(comments: string[]): string {
  for (const comment of comments) {
    if (comment.startsWith('blocking:')) return 'block';
  }
  return 'merge';
}`,
    [
      'فقط یک نوع کامنت مانع است؛ بقیه را نادیده بگیر.',
      'لازم نیست همه را بگردی؛ اولین بازدارنده کافی است.',
      'پیشوند را دقیق مقایسه کن، نه با جست‌وجوی بخشی از رشته.',
    ],
    ['فقط بازدارنده را مانع می‌داند', 'سلیقه و تعریف را نادیده می‌گیرد', 'برای فهرست خالی ادغام می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `nitList(comments)` را export کن که متن پیشنهادهای غیربازدارنده را بدهد: هر کامنت `kind:text` است و فقط `nit`ها را می‌خواهی، با متن بعد از دونقطه و به همان ترتیب ورودی.',
      String.raw`export function nitList(comments: string[]): string[] {
  return comments;
}`,
      [
        {
          name: 'دو پیشنهاد بین یک بازدارنده',
          code: String.raw`assert.deepEqual(sol.nitList(['nit:rename x', 'blocking:null check', 'nit:shorten y']), ['rename x', 'shorten y']);`,
        },
        {
          name: 'هیچ پیشنهادی نیست',
          code: String.raw`assert.deepEqual(sol.nitList(['blocking:a', 'praise:b']), []);`,
        },
        {
          name: 'فهرست خالی',
          code: String.raw`assert.deepEqual(sol.nitList([]), []);`,
        },
        {
          name: 'متن خالی',
          code: String.raw`assert.deepEqual(sol.nitList(['nit:']), ['']);`,
        },
        {
          name: 'پیشوند شبیه',
          code: String.raw`assert.deepEqual(sol.nitList(['nitpick:a', 'nit:b']), ['b']);`,
        },
      ],
      String.raw`export function nitList(comments: string[]): string[] {
  const kept: string[] = [];
  for (const comment of comments) {
    if (comment.startsWith('nit:')) kept.push(comment.slice(4));
  }
  return kept;
}`,
      ['پیشوند `nit:` چهار نویسه است.', 'متن بعد از پیشوند را ببر، نه قبلش.', 'ترتیب ورودی را حفظ کن.'],
      ['فقط پیشنهادها را برمی‌گرداند', 'متن را از بعد از پیشوند می‌برد', 'ترتیب را حفظ می‌کند'],
    ),
    orderTask(
      'b',
      'پنج گام یک بازبینی را به ترتیب بنویس: ادغام (`merge`)، تأیید (`approve`)، خواندن تفاوت‌ها (`read`)، رفع کامنت‌ها (`fix`)، نوشتن کامنت (`comment`).',
      ['read', 'comment', 'fix', 'approve', 'merge'],
      ['تأیید پیش از ادغام معنا دارد، نه بعد از آن.', 'کامنت دادن پیش از رفع کردن ممکن است، ولی رفع بدون خواندن ممکن نیست.'],
      ['read را اول می‌گذارد', 'merge را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا بازبینی هوش مصنوعی جای بازبینی انسانی را نمی‌گیرد؟ با یک یا دو جمله توضیح بده.',
      ['زمینه', 'محصول', 'اطمینان'],
      'چون زمینه را از دست می‌دهد، الزامات محصول را نمی‌فهمد و می‌تواند با اطمینان چیز غلطی پیشنهاد بدهد؛ پاس اول خوب است ولی جای بازبینی سنجیده را نمی‌گیرد.',
      ['ابزار چه چیزی از پروژه را نمی‌بیند؟', 'وقتی ابزار اشتباه می‌کند، چطور اشتباه می‌کند؟'],
      ['از دست دادن زمینه را می‌گوید', 'نفهمیدن الزامات محصول را می‌گوید'],
    ),
  ],
  allowed_concepts: [...C8L2],
};

const qualityGateLab: LessonLab = {
  lesson_id: 'missing-semester-c9-l1',
  intro:
    'کیفیت را دروازه‌ی خودکار نگه می‌دارد: قالب‌بند ظاهر را یکدست می‌کند، لینتر بدون اجرا معنا را می‌بیند و CI فقط بررسی می‌کند. داور این ابزارها را نصب ندارد، پس قالب‌بندی و پوشش را روی رشته و عدد شبیه‌سازی می‌کنی.',
  worked_example: {
    title: 'مثال حل‌شده: تست سبز، ولی یک مسیر ندیده',
    body: 'مسئله: تست‌ها سبز شده‌اند و می‌خواهی بدانی عدد پوشش چه می‌گوید. حل: اول بشمار کدام خط‌ها هنگام تست اجرا شده‌اند. دوم خط‌هایی را که اجرا نشده‌اند جدا کن؛ اینجا شاخه‌ی صفر هیچ تستی ندارد. سوم نتیجه بگیر عدد پوشش یک اشاره است به مسیرهای ندیده، نه نمره‌ی کیفیت: یک تست بد هم می‌تواند خط را اجرا کند. چهارم برای همان مسیر ندیده تست بنویس، نه اینکه عدد را بالا ببری.',
    code: {
      language: 'text',
      code: 'def classify(n):\n    if n < 0:        # covered by classify(-1)\n        return "neg"\n    if n == 0:       # never executed\n        return "zero"  # never executed\n    return "pos"     # covered by classify(5)\n\nlines executed: 5 of 7 -> the missing ones point at the untested branch',
    },
  },
  main: tsTask(
    'main',
    'تابع `formatExpr(expr)` را export کن که فاصله‌گذاری یک عبارت ریاضی را یکدست کند: دقیقاً یک فاصله دور هر یک از عملگرهای `+` و `-` و `*` و `/`، فاصله‌های تکراری جمع شوند و ابتدا و انتهای رشته بی‌فاصله باشد. کاراکتر دیگری عوض نمی‌شود.',
    String.raw`export function formatExpr(expr: string): string {
  return expr;
}`,
    [
      {
        name: 'بدون فاصله',
        code: String.raw`assert.equal(sol.formatExpr('a+b'), 'a + b');`,
      },
      {
        name: 'فاصله‌ی زیاد',
        code: String.raw`assert.equal(sol.formatExpr('a   +   b'), 'a + b');`,
      },
      {
        name: 'دو عملگر',
        code: String.raw`assert.equal(sol.formatExpr('x*y+z'), 'x * y + z');`,
      },
      {
        name: 'رشته‌ی خالی',
        code: String.raw`assert.equal(sol.formatExpr(''), '');`,
      },
      {
        name: 'تقسیم و تفریق',
        code: String.raw`assert.equal(sol.formatExpr('a/b-c'), 'a / b - c');`,
      },
    ],
    String.raw`export function formatExpr(expr: string): string {
  return expr
    .split(/([+\-*/])/)
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .join(' ');
}`,
    [
      'رشته را با خود عملگرها بشکن، نه با فاصله.',
      'هر بخش را جدا `trim` کن؛ فاصله‌های اضافی همان‌جا از بین می‌روند.',
      'بخش‌های خالی را دور بریز و با یک فاصله به هم بچسبان.',
    ],
    ['دور عملگرها یک فاصله می‌گذارد', 'فاصله‌های تکراری را جمع می‌کند', 'کاراکترهای دیگر را عوض نمی‌کند'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `coverage(hit, total)` را export کن که درصد پوشش را به عدد صحیح بدهد: حاصل تقسیم ضربدر ۱۰۰، گرد شده به پایین. اگر `total` صفر یا کمتر بود ۱۰۰ برگردان و اگر `hit` از `total` بیشتر بود `total` را در نظر بگیر.',
      String.raw`export function coverage(hit: number, total: number): number {
  return 0;
}`,
      [
        {
          name: 'دو سوم',
          code: String.raw`assert.equal(sol.coverage(6, 9), 66);`,
        },
        {
          name: 'کامل',
          code: String.raw`assert.equal(sol.coverage(9, 9), 100);`,
        },
        {
          name: 'هیچ خطی',
          code: String.raw`assert.equal(sol.coverage(0, 9), 0);`,
        },
        {
          name: 'بدون خط',
          code: String.raw`assert.equal(sol.coverage(0, 0), 100);`,
        },
        {
          name: 'بیشتر از کل',
          code: String.raw`assert.equal(sol.coverage(10, 9), 100);`,
        },
      ],
      String.raw`export function coverage(hit: number, total: number): number {
  if (total <= 0) return 100;
  const used = hit > total ? total : hit;
  return Math.floor((used / total) * 100);
}`,
      [
        'حالت صفر را اول جدا کن، وگرنه تقسیم بر صفر می‌گیری.',
        'برای گرد کردن به پایین `Math.floor` هست.',
        'سقف را روی `total` بگذار، نه روی ۱۰۰.',
      ],
      ['درصد صحیح می‌دهد', 'حالت بدون خط را جدا می‌کند', 'بیشتر از کل را به کل می‌بندد'],
    ),
    orderTask(
      'b',
      'پنج گام رسیدن یک تغییر به شاخه‌ی اصلی را به ترتیب بنویس: ادغام (`merge`)، اجرای CI (`ci`)، قلاب پیش از کامیت (`hook`)، push (`push`)، کامیت (`commit`).',
      ['hook', 'commit', 'push', 'ci', 'merge'],
      ['قلاب پیش از ساخته شدن کامیت اجرا می‌شود، پس پیش از آن است.', 'CI روی چیزی اجرا می‌شود که push شده باشد.'],
      ['hook را پیش از commit می‌گذارد', 'ci را پیش از merge می‌گذارد'],
    ),
    answerTask(
      'c',
      'لینتر چه کاری می‌کند که قالب‌بند نمی‌کند؟ با یک یا دو جمله توضیح بده.',
      ['اجرا', 'الگو', 'ایستا'],
      'لینتر بدون اجرای کد آن را تحلیل می‌کند و الگوهای بد و مشکلات احتمالی را پیدا می‌کند، در حالی که قالب‌بند فقط ظاهر را یکدست می‌کند و معنی را نمی‌بیند.',
      ['به تفاوت «شکل» و «معنا» فکر کن.', 'لینتر برای دیدن مشکل، کد را اجرا می‌کند؟'],
      ['تحلیل بدون اجرا را می‌گوید', 'پیدا کردن الگوی بد را می‌گوید'],
    ),
  ],
  allowed_concepts: [...C9L1],
};

const regexLab: LessonLab = {
  lesson_id: 'missing-semester-c9-l2',
  intro:
    'regex زبانی برای نمایش مجموعه‌ای از رشته‌هاست: بلوک‌های سازنده، تکرارها، لنگرها و گروه‌ها. داور الگو را با موتور regex خود جاوااسکریپت اجرا می‌کند، پس همان کاری را می‌کنی که در پایتون با `re` می‌کردی.',
  worked_example: {
    title: 'مثال حل‌شده: یک الگو را از یک خط نمونه بساز',
    body: 'مسئله: در خط‌های لاگ دنبال شناسه‌ای مثل `ERR-4821` می‌گردی، نه هر عددی. حل: اول یک خط واقعی بردار و بخش مورد نظر را در آن علامت بزن. دوم الگو را از شکل همان بخش بساز: سه حرف بزرگ، خط تیره، چهار رقم. سوم آن را روی خطی امتحان کن که آن بخش را ندارد؛ اگر تطبیق خورد، الگو شل است. چهارم لنگرها را اضافه کن تا الگو وسط یک کلمه‌ی بزرگ‌تر هم گیر نکند. خروجی زیر شکل کار با موتور است، نه اجرای یک دستور خط فرمان.',
    code: {
      language: 'text',
      code: 'line:  2026-01-14 ERROR request ERR-4821 failed\nloose: /[A-Z]+-\\d+/        also matches the date part in some inputs\ntight: /\\b[A-Z]{3}-\\d{4}\\b/ matches ERR-4821 only',
    },
  },
  main: tsTask(
    'main',
    'تابع `monthOf(date)` را export کن که از رشته‌ای به شکل دقیق `YYYY-MM-DD` دو رقم ماه را بدهد و اگر رشته دقیقاً این شکل را نداشت `null` برگرداند. یعنی رشته باید از ابتدا تا انتها همین شکل باشد، نه اینکه چنین بخشی در وسط آن باشد.',
    String.raw`export function monthOf(date: string): string | null {
  return null;
}`,
    [
      {
        name: 'تاریخ درست',
        code: String.raw`assert.equal(sol.monthOf('2026-01-14'), '01');`,
      },
      {
        name: 'ماه دو رقمی دیگر',
        code: String.raw`assert.equal(sol.monthOf('2026-12-31'), '12');`,
      },
      {
        name: 'ماه یک رقمی',
        code: String.raw`assert.equal(sol.monthOf('2026-1-4'), null);`,
      },
      {
        name: 'تاریخ در وسط رشته',
        code: String.raw`assert.equal(sol.monthOf('x2026-01-14'), null);`,
      },
      {
        name: 'رشته‌ی خالی',
        code: String.raw`assert.equal(sol.monthOf(''), null);`,
      },
    ],
    String.raw`export function monthOf(date: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return m === null ? null : m[2];
}`,
    [
      'دو لنگر `^` و `$` می‌خواهی تا رشته دقیقاً همین شکل باشد.',
      'دور هر بخش پرانتز بگذار؛ گروه دوم همان ماه است.',
      'اگر تطبیق نخورد `exec` مقدار `null` می‌دهد.',
    ],
    ['فقط رشته‌ی کامل را می‌پذیرد', 'ماه را از گروه دوم می‌خواند', 'برای عدم تطبیق `null` می‌دهد'],
  ),
  variants: [
    tsTask(
      'a',
      'تابع `hasWord(text, word)` را export کن که بگوید یک واژه‌ی کامل در متن هست یا نه؛ یعنی `word` نباید بخشی از یک واژه‌ی بزرگ‌تر باشد. فرض کن `word` فقط حرف دارد.',
      String.raw`export function hasWord(text: string, word: string): boolean {
  return text.includes(word);
}`,
      [
        {
          name: 'واژه در جمله',
          code: String.raw`assert.equal(sol.hasWord('missing semester', 'missing'), true);`,
        },
        {
          name: 'بخشی از واژه‌ی بزرگ‌تر',
          code: String.raw`assert.equal(sol.hasWord('missingness', 'missing'), false);`,
        },
        {
          name: 'واژه پیش از نقطه',
          code: String.raw`assert.equal(sol.hasWord('a missing.', 'missing'), true);`,
        },
        {
          name: 'متن خالی',
          code: String.raw`assert.equal(sol.hasWord('', 'x'), false);`,
        },
        {
          name: 'واژه بین خط تیره',
          code: String.raw`assert.equal(sol.hasWord('a-b', 'b'), true);`,
        },
      ],
      String.raw`export function hasWord(text: string, word: string): boolean {
  return new RegExp('\\b' + word + '\\b').test(text);
}`,
      [
        'مرز واژه خودش یک بلوک آماده در regex است.',
        'الگو را از رشته بساز، نه از یک regex ثابت.',
        'دور واژه در الگو چیزی اضافه نکن؛ خود مرز واژه کافی است.',
      ],
      ['واژه‌ی کامل را می‌گیرد', 'زیررشته‌ی واژه‌ی بزرگ‌تر را رد می‌کند', 'مرزهای غیرحرفی مثل نقطه را مرز می‌داند'],
    ),
    orderTask(
      'b',
      'چهار گام ساختن و آزمودن یک الگو را به ترتیب بنویس: تنگ کردن الگو (`tighten`)، نوشتن الگو (`write`)، آزمودن با آزمونگر (`test`)، برداشتن یک خط نمونه (`sample`).',
      ['sample', 'write', 'test', 'tighten'],
      ['بی نمونه نمی‌دانی الگو باید چه چیزی را بگیرد.', 'تنگ کردن پیش از دیدن نتیجه‌ی آزمون حدس است.'],
      ['sample را اول می‌گذارد', 'tighten را آخر می‌گذارد'],
    ),
    answerTask(
      'c',
      'چرا regex برای تجزیه‌ی HTML مناسب نیست؟ با یک یا دو جمله توضیح بده.',
      ['باقاعده', 'تجزیه', 'زبان'],
      'چون HTML یک زبان باقاعده نیست: ساختار تودرتوی آن جفت‌شدن باز و بسته را می‌خواهد و این از توان یک الگوی باقاعده بیرون است، پس باید با یک تجزیه‌گر واقعی خوانده شود.',
      ['به تودرتو بودن تگ‌ها فکر کن.', 'یک الگو می‌تواند تعداد باز و بسته را جفت کند؟'],
      ['نبودِ زبان باقاعده را می‌گوید', 'لزوم تجزیه‌گر واقعی را نتیجه می‌گیرد'],
    ),
  ],
  allowed_concepts: [...C9L2],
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
  gitLab,
  depsLab,
  pkgLab,
  containerLab,
  agentLab,
  agentToolsLab,
  contributingLab,
  reviewLab,
  qualityGateLab,
  regexLab,
];
