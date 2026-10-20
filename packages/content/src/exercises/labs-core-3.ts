import type { Exercise } from './types.js';

/**
 * Academy labs, group 3 — the core track: python, programming-foundations, dsa,
 * git, mobile, android-kotlin (24 labs, four per course, levels 2–5).
 *
 * Every lab teaches something the matching course actually covers (see
 * `data/academy/<course>/lessons`), runs offline with no third-party package, and
 * proves itself through `scripts/check-exercises.mts`: the solution passes all
 * tests, the starter fails at least one. Nothing here touches randomness, time,
 * the network or the file system.
 */
export const CORE_LABS_3: readonly Exercise[] = [
  // ---------------------------------------------------------------- python ---
  {
    id: 'lab-python-2',
    track: 'lab',
    course: 'python',
    level: 2,
    skill_id: 'skl_py-collections',
    domain_slug: 'python',
    title: 'آزمایشگاه: خلاصه‌ی آماری یک لیست',
    description:
      'تابع `summarise(numbers)` را بنویسید که یک دیکشنری با کلیدهای `count`، `total`، `mean`، `min` و `max` برگرداند. برای لیست خالی، `count` و `total` صفر و سه کلید دیگر `None` باشند. میانگین باید تقسیم اعشاری باشد، نه صحیح.',
    concept:
      'دیکشنری ساختار طبیعی «یک رکورد با چند فیلد» است و همین الگو در تمام کدهای داده‌محور تکرار می‌شود. نکته‌ی ظریف این تمرین حالت خالی است: اگر `min([])` را صدا بزنید پایتون خطا می‌دهد، پس تصمیم درباره‌ی «نبودِ داده» باید صریح و قبل از محاسبه گرفته شود، نه اینکه به استثنا سپرده شود.',
    starter: 'def summarise(numbers):\n    pass\n',
    tests: [
      {
        name: 'خلاصه‌ی سه عدد',
        code: "assert summarise([2, 4, 6]) == {'count': 3, 'total': 12, 'mean': 4.0, 'min': 2, 'max': 6}",
      },
      {
        name: 'لیست خالی مقدار امن برمی‌گرداند',
        code: "assert summarise([]) == {'count': 0, 'total': 0, 'mean': None, 'min': None, 'max': None}",
      },
      { name: 'یک عضو، میانگین خودش است', code: "assert summarise([7])['mean'] == 7 and summarise([7])['max'] == 7" },
      {
        name: 'اعداد منفی و صفر',
        code: "assert summarise([-5, 5]) == {'count': 2, 'total': 0, 'mean': 0.0, 'min': -5, 'max': 5}",
      },
    ],
    hints: [
      'اول حالت خالی را جدا کنید: اگر `not numbers` بود، دیکشنری با مقادیر خنثی برگردانید.',
      'میانگین را با `/` حساب کنید نه `//`؛ `sum(numbers) / len(numbers)` همیشه float است.',
      'کلیدها را دقیقاً همین پنج نام بگذارید؛ تست‌ها کل دیکشنری را مقایسه می‌کنند.',
    ],
    solution:
      "def summarise(numbers):\n    if not numbers:\n        return {'count': 0, 'total': 0, 'mean': None, 'min': None, 'max': None}\n    total = sum(numbers)\n    return {'count': len(numbers), 'total': total, 'mean': total / len(numbers), 'min': min(numbers), 'max': max(numbers)}\n",
  },
  {
    id: 'lab-python-3',
    track: 'lab',
    course: 'python',
    level: 3,
    skill_id: 'skl_py-errors',
    domain_slug: 'python',
    title: 'آزمایشگاه: خواندن فایل JSON خط‌به‌خط بدون شکستن',
    description:
      'تابع `safe_load(lines)` را بنویسید که فهرستی از خطوط متنی می‌گیرد و یک تاپل `(records, errors)` برمی‌گرداند. هر خط غیرخالی با `json.loads` خوانده می‌شود؛ اگر دیکشنری بود به `records` می‌رود. خط خالی نادیده گرفته می‌شود. خط خراب یا غیردیکشنری به `errors` می‌رود با شکل `{"line": شماره‌ی خط از ۱, "reason": "invalid json" یا "not an object"}`. شماره‌ی خط باید خطای واقعی در ورودی را نشان دهد، نه شماره‌ی رکورد سالم.',
    concept:
      'یک ورودی داده همیشه تمیز نیست و کد حرفه‌ای «همه یا هیچ» نیست: رکوردهای سالم را نگه می‌دارد و خرابی‌ها را با مکان دقیق گزارش می‌کند. `enumerate(lines, start=1)` همین مکان را می‌دهد؛ اگر شمارنده را جدا نگه دارید، شماره‌ی خطا با شماره‌ی خط فایل یکی نمی‌شود و دیباگ کردن غیرممکن می‌شود.',
    starter: 'import json\n\ndef safe_load(lines):\n    pass\n',
    tests: [
      {
        name: 'خطوط سالم و خالی',
        code: "records, errors = safe_load(['{\"a\": 1}', '', '   ', '{\"b\": 2}'])\nassert records == [{'a': 1}, {'b': 2}] and errors == []",
      },
      {
        name: 'شماره‌ی خط خراب درست است',
        code: "records, errors = safe_load(['{\"a\": 1}', '{oops}', '{\"c\": 3}'])\nassert len(records) == 2 and errors == [{'line': 2, 'reason': 'invalid json'}]",
      },
      {
        name: 'JSON غیردیکشنری رد می‌شود',
        code: "records, errors = safe_load(['[1, 2]'])\nassert records == [] and errors == [{'line': 1, 'reason': 'not an object'}]",
      },
      { name: 'ورودی خالی', code: 'assert safe_load([]) == ([], [])' },
      {
        name: 'همه‌ی خطوط خراب',
        code: "records, errors = safe_load(['x', 'y'])\nassert records == [] and [e['line'] for e in errors] == [1, 2]",
      },
    ],
    hints: [
      'با `for index, line in enumerate(lines, start=1)` شروع کنید تا شماره‌ی خط طبیعی به دست بیاید.',
      '`json.loads` برای JSON نامعتبر `json.JSONDecodeError` می‌دهد که زیرکلاس `ValueError` است.',
      'بعد از تجزیه، با `isinstance(value, dict)` بررسی کنید؛ لیست و عدد هم JSON معتبرند اما رکورد نیستند.',
    ],
    solution:
      "import json\n\ndef safe_load(lines):\n    records = []\n    errors = []\n    for index, line in enumerate(lines, start=1):\n        text = line.strip()\n        if text == '':\n            continue\n        try:\n            value = json.loads(text)\n        except ValueError:\n            errors.append({'line': index, 'reason': 'invalid json'})\n            continue\n        if not isinstance(value, dict):\n            errors.append({'line': index, 'reason': 'not an object'})\n            continue\n        records.append(value)\n    return records, errors\n",
  },
  {
    id: 'lab-python-4',
    track: 'lab',
    course: 'python',
    level: 4,
    skill_id: 'skl_py-classes',
    domain_slug: 'python',
    title: 'آزمایشگاه: کلاس حساب با وراثت',
    description:
      'کلاس `Account(owner, balance=0)` را بسازید با متدهای `deposit(amount)` و `withdraw(amount)` که مانده‌ی جدید را برمی‌گردانند و هر عملیات را به‌صورت تاپل `("deposit", amount)` یا `("withdraw", amount)` در `self.history` ثبت می‌کنند. مبلغ نامثبت یا بیشتر از مانده باید `ValueError` بدهد و چیزی ثبت نکند. سپس `SavingsAccount(owner, balance=0, rate=0.05)` را از آن ارث ببرید که متد `add_interest()` دارد و سود را گردشده به دو رقم اعشار واریز می‌کند و همان مبلغ را برمی‌گرداند.',
    concept:
      'کلاس وقتی ارزش دارد که قاعده را در یک جا نگه دارد: هر مسیر واریز و برداشت از همان دو متد می‌گذرد، پس بررسی مبلغ و ثبت تاریخچه دوبار نوشته نمی‌شود. زیرکلاس هم به همین دلیل `add_interest` را با `deposit` می‌سازد، نه با دست‌کاری مستقیم `balance` — وگرنه سود در تاریخچه گم می‌شود.',
    starter:
      "class Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n        self.history = []\n\n    def deposit(self, amount):\n        pass\n\n    def withdraw(self, amount):\n        pass\n\n\nclass SavingsAccount(Account):\n    def add_interest(self):\n        pass\n",
    tests: [
      {
        name: 'واریز و برداشت مانده را تغییر می‌دهد',
        code: "a = Account('sara')\nassert a.deposit(100) == 100 and a.withdraw(30) == 70 and a.balance == 70",
      },
      {
        name: 'برداشت بیش از مانده خطا می‌دهد و مانده را دست نمی‌زند',
        code: "a = Account('sara', 10)\ntry:\n    a.withdraw(11)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass\nassert a.balance == 10 and a.history == []",
      },
      {
        name: 'مبلغ صفر یا منفی پذیرفته نمی‌شود',
        code: "a = Account('sara', 10)\nfor bad in (0, -5):\n    try:\n        a.deposit(bad)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass\nassert a.balance == 10",
      },
      {
        name: 'تاریخچه به ترتیب ثبت می‌شود',
        code: "a = Account('sara')\na.deposit(50)\na.withdraw(20)\nassert a.history == [('deposit', 50), ('withdraw', 20)]",
      },
      {
        name: 'سود از مسیر واریز رد می‌شود',
        code: "s = SavingsAccount('sara', 100, 0.1)\nassert s.add_interest() == 10.0 and s.balance == 110.0\nassert s.history == [('deposit', 10.0)]",
      },
    ],
    hints: [
      'در هر دو متد اول اعتبار مبلغ را بررسی کنید و بعد مانده را تغییر دهید؛ اگر اول تغییر بدهید، خطا داده‌اید ولی پول جابه‌جا شده است.',
      'برای سود: `interest = round(self.balance * self.rate, 2)` و بعد `self.deposit(interest)`.',
      'در `SavingsAccount.__init__` با `super().__init__(owner, balance)` شروع کنید و بعد `self.rate` را بگذارید.',
    ],
    solution:
      "class Account:\n    def __init__(self, owner, balance=0):\n        if balance < 0:\n            raise ValueError('balance must not be negative')\n        self.owner = owner\n        self.balance = balance\n        self.history = []\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError('amount must be positive')\n        self.balance += amount\n        self.history.append(('deposit', amount))\n        return self.balance\n\n    def withdraw(self, amount):\n        if amount <= 0:\n            raise ValueError('amount must be positive')\n        if amount > self.balance:\n            raise ValueError('insufficient funds')\n        self.balance -= amount\n        self.history.append(('withdraw', amount))\n        return self.balance\n\n\nclass SavingsAccount(Account):\n    def __init__(self, owner, balance=0, rate=0.05):\n        super().__init__(owner, balance)\n        self.rate = rate\n\n    def add_interest(self):\n        interest = round(self.balance * self.rate, 2)\n        if interest > 0:\n            self.deposit(interest)\n        return interest\n",
  },
  {
    id: 'lab-python-5',
    track: 'lab',
    course: 'python',
    level: 5,
    skill_id: 'skl_py-iterators-generators',
    domain_slug: 'python',
    title: 'آزمایشگاه: ژنراتورها و مصرف تنبل',
    description:
      'سه ابزار بسازید. `take(iterable, n)` فهرست n عضو اول را برگرداند. `running_total(numbers)` یک ژنراتور باشد که جمع تجمعی را یکی‌یکی بدهد. `chunks(iterable, size)` ژنراتوری باشد که عضوها را در فهرست‌های اندازه‌ی size بدهد و تکه‌ی آخر کوتاه‌تر باشد. همچنین `fib()` ژنراتوری بی‌پایان از فیبوناچی باشد. مهم: `take` باید تنبل باشد و روی دنباله‌ی بی‌پایان هم تمام شود.',
    concept:
      'ژنراتور یک تابع معمولی نیست که مقدار برگرداند؛ یک «تولیدکننده‌ی تنبل» است که تا وقتی مصرف‌کننده عضو بعدی را نخواهد جلو نمی‌رود. به همین دلیل `take` باید حلقه بزند و هر بار یک عضو بگیرد؛ اگر وسط کار `list(iterable)` بنویسید، روی دنباله‌ی بی‌پایان تا ابد منتظر می‌مانید. همین تفاوت، مرز بین کدی است که روی داده‌ی بزرگ زنده می‌ماند و کدی که حافظه را می‌خورد.',
    starter:
      "def take(iterable, n):\n    pass\n\n\ndef running_total(numbers):\n    pass\n\n\ndef chunks(iterable, size):\n    pass\n\n\ndef fib():\n    pass\n",
    tests: [
      { name: 'take از یک لیست', code: 'assert take([1, 2, 3, 4], 2) == [1, 2] and take([1], 0) == []' },
      {
        name: 'take روی دنباله‌ی بی‌پایان تمام می‌شود',
        code: "import itertools\nassert take(itertools.count(), 3) == [0, 1, 2]",
      },
      { name: 'جمع تجمعی', code: 'assert list(running_total([1, 2, 3])) == [1, 3, 6] and list(running_total([])) == []' },
      { name: 'تکه‌های کوتاه‌تر در پایان', code: 'assert list(chunks(range(5), 2)) == [[0, 1], [2, 3], [4]]' },
      { name: 'فیبوناچی بی‌پایان', code: 'assert take(fib(), 6) == [0, 1, 1, 2, 3, 5]' },
    ],
    hints: [
      'در `take` یک حلقه‌ی `for value in iterable` بزنید، هر مقدار را اضافه کنید و وقتی طول به n رسید `break` کنید — نه `return list(iterable)[:n]`.',
      'تابعی که `yield` دارد خودش ژنراتور است؛ لازم نیست `return` کنید.',
      'در `chunks` وقتی طول دسته به size رسید، `yield` کنید و دسته را با یک لیست خالی تازه جایگزین کنید؛ دسته‌ی باقی‌مانده را بعد از حلقه `yield` کنید.',
    ],
    solution:
      "def take(iterable, n):\n    out = []\n    for value in iterable:\n        if len(out) >= n:\n            break\n        out.append(value)\n    return out\n\n\ndef running_total(numbers):\n    total = 0\n    for value in numbers:\n        total += value\n        yield total\n\n\ndef chunks(iterable, size):\n    batch = []\n    for value in iterable:\n        batch.append(value)\n        if len(batch) == size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch\n\n\ndef fib():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n",
  },

  // ------------------------------------------------- programming-foundations ---
  {
    id: 'lab-programming-foundations-2',
    track: 'lab',
    course: 'programming-foundations',
    level: 2,
    skill_id: 'skl_programming-and-algorithms-control-flow',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: FizzBuzz با شرط‌های مرتب',
    description:
      'تابع `fizz_buzz(n)` را بنویسید که فهرستی از اعداد ۱ تا n برگرداند؛ مضرب ۳ `"Fizz"`، مضرب ۵ `"Buzz"`، مضرب هر دو `"FizzBuzz"` و بقیه خود عدد به‌صورت رشته. برای `n = 0` فهرست خالی برگردد.',
    concept:
      'ترتیب شرط‌ها بخشی از الگوریتم است، نه سلیقه. اگر اول مضرب ۳ را بررسی کنید، عدد ۱۵ به `"Fizz"` می‌افتد و `"FizzBuzz"` هرگز دیده نمی‌شود؛ به همین دلیل شرط عمومی‌تر (۱۵) باید قبل از شرط‌های خاص‌تر بیاید. همین اشتباه در قواعد کسب‌وکار — تخفیف، معافیت، سقف — دقیقاً همین‌قدر گران است.',
    starter: 'def fizz_buzz(n):\n    pass\n',
    tests: [
      { name: 'پنج عدد اول', code: "assert fizz_buzz(5) == ['1', '2', 'Fizz', '4', 'Buzz']" },
      { name: 'عدد ۱۵ هر دو شرط را دارد', code: "assert fizz_buzz(15)[-1] == 'FizzBuzz'" },
      { name: 'صفر فهرست خالی', code: 'assert fizz_buzz(0) == []' },
      { name: 'طول خروجی دقیق است', code: 'assert len(fizz_buzz(20)) == 20 and fizz_buzz(20)[14] == \'FizzBuzz\'' },
    ],
    hints: [
      'از `range(1, n + 1)` استفاده کنید تا n هم داخل باشد.',
      'اول `i % 15 == 0` را بررسی کنید، بعد `i % 3`، بعد `i % 5`.',
      'در شاخه‌ی پیش‌فرض `str(i)` بگذارید، نه خود `i`.',
    ],
    solution:
      "def fizz_buzz(n):\n    out = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            out.append('FizzBuzz')\n        elif i % 3 == 0:\n            out.append('Fizz')\n        elif i % 5 == 0:\n            out.append('Buzz')\n        else:\n            out.append(str(i))\n    return out\n",
  },
  {
    id: 'lab-programming-foundations-3',
    track: 'lab',
    course: 'programming-foundations',
    level: 3,
    skill_id: 'skl_programming-and-algorithms-functions',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: تابع با قرارداد روشن',
    description:
      'دو تابع بنویسید. `average(values)` میانگین اعداد را بدهد و مقادیر `None` را نادیده بگیرد؛ اگر بعد از حذف `None` هیچ عددی نماند `ValueError` بدهد. `clamp(value, low, high)` مقدار را در بازه‌ی بسته‌ی [low, high] نگه دارد و اگر `low > high` بود `ValueError` بدهد.',
    concept:
      'یک تابع خوب «قرارداد» دارد: چه می‌گیرد، چه می‌دهد و در چه حالتی خطا می‌دهد. `average([])` دو پاسخ ممکن دارد — صفر یا خطا — و انتخاب صفر خطرناک است، چون یک داده‌ی گم‌شده بی‌صدا به «میانگین صفر» تبدیل می‌شود و در گزارش مالی به عددی غلط می‌رسید. خطا دادن، صادقانه‌ترین رفتار است.',
    starter: 'def average(values):\n    pass\n\n\ndef clamp(value, low, high):\n    pass\n',
    tests: [
      { name: 'میانگین ساده', code: 'assert average([1, 2, 3]) == 2.0' },
      { name: 'None نادیده گرفته می‌شود', code: 'assert average([2, None, 4]) == 3.0 and average([None, 5]) == 5.0' },
      {
        name: 'بدون عدد خطا می‌دهد',
        code: "for bad in ([], [None], [None, None]):\n    try:\n        average(bad)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
      { name: 'clamp دو طرف را می‌بندد', code: 'assert clamp(5, 0, 3) == 3 and clamp(-1, 0, 3) == 0 and clamp(2, 0, 3) == 2' },
      {
        name: 'بازه‌ی نامعتبر خطا می‌دهد',
        code: "try:\n    clamp(1, 5, 2)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'برای `average` اول یک لیست تازه بسازید که فقط عددهای غیر None را دارد: `[v for v in values if v is not None]`.',
      'بررسی خالی بودن را قبل از تقسیم انجام دهید تا `ZeroDivisionError` جای `ValueError` را نگیرد.',
      'در `clamp` می‌توانید از `max(low, min(value, high))` استفاده کنید — به شرطی که بازه را اول اعتبارسنجی کرده باشید.',
    ],
    solution:
      "def average(values):\n    numbers = [v for v in values if v is not None]\n    if not numbers:\n        raise ValueError('no numbers to average')\n    return sum(numbers) / len(numbers)\n\n\ndef clamp(value, low, high):\n    if low > high:\n        raise ValueError('low must not exceed high')\n    return max(low, min(value, high))\n",
  },
  {
    id: 'lab-programming-foundations-4',
    track: 'lab',
    course: 'programming-foundations',
    level: 4,
    skill_id: 'skl_programming-and-algorithms-data-structures',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: حذف تکراری با حفظ ترتیب و جمع شمارنده‌ها',
    description:
      'دو تابع بنویسید. `dedupe(items)` تکراری‌ها را حذف کند ولی ترتیب اولین دیده‌شدن را نگه دارد. `merge_counts(left, right)` دو دیکشنری شمارنده را در یک دیکشنری تازه جمع کند، بدون تغییر دادن هیچ‌کدام از ورودی‌ها.',
    concept:
      'مجموعه (set) تکراری‌ها را حذف می‌کند اما ترتیب را از دست می‌دهد؛ در فهرست کاربران یا فهرست معاملات، ترتیب خودش داده است. الگوی درست «دیده‌شده‌ها را در مجموعه نگه دار، خروجی را در لیست بساز» هر دو را می‌دهد: جست‌وجوی سریع مجموعه، ترتیب حفظ‌شده‌ی لیست. نکته‌ی دوم هم مهم است که تابع ورودی را تغییر ندهد؛ تغییر دادن آرگومان، باگی است که در تابع دیگری ظاهر می‌شود.',
    starter: 'def dedupe(items):\n    pass\n\n\ndef merge_counts(left, right):\n    pass\n',
    tests: [
      { name: 'حذف تکراری با ترتیب', code: 'assert dedupe([3, 1, 3, 2, 1]) == [3, 1, 2]' },
      { name: 'فهرست خالی و بدون تکرار', code: 'assert dedupe([]) == [] and dedupe([1, 2]) == [1, 2]' },
      { name: 'جمع دو شمارنده', code: "assert merge_counts({'a': 1}, {'a': 2, 'b': 1}) == {'a': 3, 'b': 1}" },
      { name: 'کلید تازه فقط در یکی', code: "assert merge_counts({}, {'x': 1}) == {'x': 1} and merge_counts({'x': 1}, {}) == {'x': 1}" },
      {
        name: 'ورودی‌ها تغییر نمی‌کنند',
        code: "left = {'a': 1}\nright = {'a': 2}\nmerge_counts(left, right)\nassert left == {'a': 1} and right == {'a': 2}",
      },
    ],
    hints: [
      'در `dedupe` یک `set` برای دیده‌شده‌ها و یک `list` برای خروجی نگه دارید و ترتیب بررسی را رعایت کنید.',
      'در `merge_counts` با `dict(left)` یک کپی سطحی بگیرید تا ورودی دست نخورد.',
      'برای کلیدهای مشترک از `merged.get(key, 0) + value` استفاده کنید.',
    ],
    solution:
      "def dedupe(items):\n    seen = set()\n    out = []\n    for item in items:\n        if item in seen:\n            continue\n        seen.add(item)\n        out.append(item)\n    return out\n\n\ndef merge_counts(left, right):\n    merged = dict(left)\n    for key, value in right.items():\n        merged[key] = merged.get(key, 0) + value\n    return merged\n",
  },
  {
    id: 'lab-programming-foundations-5',
    track: 'lab',
    course: 'programming-foundations',
    level: 5,
    skill_id: 'skl_programming-and-algorithms-computational-thinking',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: تجزیه‌گر کوچک آرگومان‌های خط فرمان',
    description:
      'تابع `parse_args(argv)` را بنویسید که فهرستی از رشته‌ها می‌گیرد و دیکشنری `{"flags": set, "options": dict, "args": list}` برمی‌گرداند. `--name=value` به `options` می‌رود، `--flag` به `flags`، بقیه به `args` به همان ترتیب. هر توکنی که با یک خط تیره شروع شود ولی `--` نداشته باشد باید `ValueError` بدهد؛ همین‌طور `--` تنها.',
    concept:
      'این تمرین همان کاری است که `argparse` می‌کند، در مقیاس کوچک: یک ورودی بی‌ساختار را به ساختار تبدیل می‌کنیم و هر چیزی که با قواعد نمی‌خواند صریحاً رد می‌شود. تفاوت کد حرفه‌ای همین‌جاست — ورودی نامعلوم را نادیده نمی‌گیرد، چون «نادیده گرفتن» یعنی کاربر یک تنظیم را اشتباه نوشته و برنامه بی‌صدا با تنظیم پیش‌فرض اجرا شده است.',
    starter: 'def parse_args(argv):\n    pass\n',
    tests: [
      {
        name: 'پرچم، گزینه و آرگومان آزاد',
        code: "r = parse_args(['--verbose', '--out=file.txt', 'a', 'b'])\nassert r['flags'] == {'verbose'} and r['options'] == {'out': 'file.txt'} and r['args'] == ['a', 'b']",
      },
      { name: 'ورودی خالی', code: "assert parse_args([]) == {'flags': set(), 'options': {}, 'args': []}" },
      { name: 'مقدار خالی مجاز است', code: "assert parse_args(['--out='])['options'] == {'out': ''}" },
      {
        name: 'گزینه‌ی ناشناخته رد می‌شود',
        code: "for bad in (['-x'], ['--']):\n    try:\n        parse_args(bad)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
      {
        name: 'مقدار شامل علامت مساوی',
        code: "assert parse_args(['--q=a=b'])['options'] == {'q': 'a=b'}",
      },
    ],
    hints: [
      'با `token.startswith("--")` شروع کنید و بعد بدنه را با `token[2:]` بگیرید.',
      'برای جدا کردن نام و مقدار از `body.split("=", 1)` استفاده کنید تا مساوی‌های داخل مقدار حفظ شوند.',
      'شاخه‌ی `elif token.startswith("-")` همان جایی است که خطا می‌دهید؛ یادتان نرود `--` تنها هم در همین شاخه نمی‌افتد، پس جدا بررسی شود.',
    ],
    solution:
      "def parse_args(argv):\n    flags = set()\n    options = {}\n    args = []\n    for token in argv:\n        if token == '--':\n            raise ValueError('unknown option: ' + token)\n        if token.startswith('--'):\n            body = token[2:]\n            if body == '':\n                raise ValueError('empty option')\n            if '=' in body:\n                name, value = body.split('=', 1)\n                options[name] = value\n            else:\n                flags.add(body)\n        elif token.startswith('-'):\n            raise ValueError('unknown option: ' + token)\n        else:\n            args.append(token)\n    return {'flags': flags, 'options': options, 'args': args}\n",
  },

  // ------------------------------------------------------------------- dsa ---
  {
    id: 'lab-dsa-2',
    track: 'lab',
    course: 'dsa',
    level: 2,
    skill_id: 'skl_programming-and-algorithms-searching-sorting',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: جست‌وجوی دودویی و مرتب‌سازی درجی',
    description:
      'دو تابع بنویسید. `binary_search(xs, target)` روی فهرست مرتب، اندیس هدف را برگرداند و اگر نبود `-1`. `insertion_sort(xs)` یک فهرست مرتب‌شده‌ی تازه برگرداند و فهرست ورودی را تغییر ندهد.',
    concept:
      'جست‌وجوی دودویی در هر گام نصف فضای جست‌وجو را حذف می‌کند و همین آن را از O(n) به O(log n) می‌برد؛ شرط لازمش مرتب بودن داده است. بیشتر باگ‌های این الگوریتم در مرزها هستند: `low <= high` در برابر `low < high` و `mid + 1` در برابر `mid`. نوشتن مرتب‌سازی درجی در کنارش به شما نشان می‌دهد این ترتیب از کجا می‌آید و چرا هزینه‌ی مرتب‌سازی O(n²) است.',
    starter: 'def binary_search(xs, target):\n    pass\n\n\ndef insertion_sort(xs):\n    pass\n',
    tests: [
      { name: 'پیدا کردن عضو میانی', code: 'assert binary_search([1, 3, 5, 7], 5) == 2 and binary_search([1, 3, 5, 7], 1) == 0' },
      { name: 'عضو ناموجود', code: 'assert binary_search([1, 3, 5, 7], 4) == -1' },
      { name: 'فهرست خالی و تک‌عضو', code: 'assert binary_search([], 1) == -1 and binary_search([9], 9) == 0' },
      { name: 'مرتب‌سازی درجی', code: 'assert insertion_sort([3, 1, 2]) == [1, 2, 3] and insertion_sort([]) == []' },
      {
        name: 'ورودی مرتب‌سازی تغییر نمی‌کند',
        code: 'data = [5, 2, 9]\nassert insertion_sort(data) == [2, 5, 9] and data == [5, 2, 9]',
      },
    ],
    hints: [
      'در جست‌وجو `low = 0` و `high = len(xs) - 1` بگذارید و تا وقتی `low <= high` ادامه دهید.',
      'میانه را با `(low + high) // 2` بگیرید و بعد از مقایسه، مرزها را با `mid + 1` یا `mid - 1` جابه‌جا کنید تا حلقه تمام شود.',
      'در مرتب‌سازی درجی از `out = list(xs)` شروع کنید و هر عضو را در جای درستِ بخش مرتب‌شده بچپانید.',
    ],
    solution:
      "def binary_search(xs, target):\n    low, high = 0, len(xs) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if xs[mid] == target:\n            return mid\n        if xs[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\n\ndef insertion_sort(xs):\n    out = list(xs)\n    for i in range(1, len(out)):\n        key = out[i]\n        j = i - 1\n        while j >= 0 and out[j] > key:\n            out[j + 1] = out[j]\n            j -= 1\n        out[j + 1] = key\n    return out\n",
  },
  {
    id: 'lab-dsa-3',
    track: 'lab',
    course: 'dsa',
    level: 3,
    skill_id: 'skl_programming-and-algorithms-data-structures',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: پشته در عمل — توازن پرانتز و حساب RPN',
    description:
      'دو تابع بنویسید. `balanced(text)` بررسی کند که پرانتزها، براکت‌ها و آکولادها درست بسته شده‌اند یا نه (بقیه‌ی نویسه‌ها نادیده گرفته می‌شوند). `eval_rpn(tokens)` عبارت پست‌فیکس را حساب کند؛ تقسیم باید صحیح و به سمت صفر بریده شود (مثل `int(a / b)`).',
    concept:
      'پشته برای هر چیزی که «آخرین باز، اولین بسته» است ابزار طبیعی است: توازن پرانتز و ارزیابی پست‌فیکس هر دو همین قاعده‌اند. تفاوت مهم با پیمایش ساده این است که در RPN ترتیب عملوندها را پشته تعیین می‌کند — `b` را اول بیرون می‌کشید و بعد `a`، و اگر برعکسش کنید تفریق و تقسیم جواب غلط می‌دهند بدون اینکه خطایی ببینید.',
    starter: 'def balanced(text):\n    pass\n\n\ndef eval_rpn(tokens):\n    pass\n',
    tests: [
      { name: 'پرانتزهای تودرتو', code: "assert balanced('(a[b]{c})') is True and balanced('') is True" },
      { name: 'بستن اشتباه', code: "assert balanced('(]') is False and balanced('(()') is False and balanced(')(') is False" },
      { name: 'حساب ساده', code: "assert eval_rpn(['2', '1', '+', '3', '*']) == 9" },
      { name: 'تفریق و تقسیم ترتیب‌دار', code: "assert eval_rpn(['5', '3', '-']) == 2 and eval_rpn(['7', '2', '/']) == 3" },
      { name: 'یک عدد تنها', code: "assert eval_rpn(['42']) == 42" },
    ],
    hints: [
      'یک دیکشنری از بستن به بازکردن بسازید: `{")": "(", "]": "[", "}": "{"}`.',
      'در پایان پیمایش، پشته باید خالی باشد: `return not stack`.',
      'در RPN اول `b = stack.pop()` و بعد `a = stack.pop()`؛ برای تقسیم صحیح `int(a / b)` بنویسید تا به سمت صفر ببرد.',
    ],
    solution:
      "def balanced(text):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in text:\n        if ch in '([{':\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack\n\n\ndef eval_rpn(tokens):\n    stack = []\n    for token in tokens:\n        if token in ('+', '-', '*', '/'):\n            b = stack.pop()\n            a = stack.pop()\n            if token == '+':\n                stack.append(a + b)\n            elif token == '-':\n                stack.append(a - b)\n            elif token == '*':\n                stack.append(a * b)\n            else:\n                stack.append(int(a / b))\n        else:\n            stack.append(int(token))\n    return stack.pop()\n",
  },
  {
    id: 'lab-dsa-4',
    track: 'lab',
    course: 'dsa',
    level: 4,
    skill_id: 'skl_programming-and-algorithms-data-structures',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: کش LRU با دیکشنری مرتب',
    description:
      'کلاس `LruCache(capacity)` را بسازید با متدهای `get(key, default=None)`، `put(key, value)`، `keys()` و `len(cache)`. ظرفیت باید مثبت باشد وگرنه `ValueError`. وقتی ظرفیت پر شد، قدیمی‌ترین کلیدِ استفاده‌شده حذف می‌شود؛ `get` روی کلید موجود، آن را «تازه» می‌کند و `keys()` ترتیب کهنه به تازه را می‌دهد.',
    concept:
      'کش LRU یعنی «وقتی جا کم شد، چیزی را دور بریز که دیرتر از همه استفاده شده». پیاده‌سازی حرفه‌ای این کار با دیکشنری + لیست پیوندی O(1) است، اما در پایتون ۳.۷ به بعد خود دیکشنری ترتیب درج را نگه می‌دارد و `pop` + درج دوباره همان کار را با کد کمتر می‌کند. این تمرین نشان می‌دهد انتخاب ساختار داده چقدر مستقیم روی خوانایی کد اثر دارد.',
    starter:
      "class LruCache:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self._data = {}\n\n    def get(self, key, default=None):\n        pass\n\n    def put(self, key, value):\n        pass\n\n    def keys(self):\n        pass\n",
    tests: [
      {
        name: 'حذف قدیمی‌ترین عضو',
        code: "c = LruCache(2)\nc.put('a', 1)\nc.put('b', 2)\nc.put('c', 3)\nassert c.keys() == ['b', 'c'] and c.get('a') is None",
      },
      {
        name: 'get کلید را تازه می‌کند',
        code: "c = LruCache(2)\nc.put('a', 1)\nc.put('b', 2)\nc.get('a')\nc.put('c', 3)\nassert c.keys() == ['a', 'c']",
      },
      { name: 'مقدار پیش‌فرض', code: "c = LruCache(1)\nassert c.get('nope') is None and c.get('nope', 0) == 0" },
      { name: 'طول کش', code: "c = LruCache(3)\nc.put('a', 1)\nc.put('b', 2)\nassert len(c) == 2" },
      {
        name: 'ظرفیت نامعتبر خطا می‌دهد',
        code: "try:\n    LruCache(0)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'در `get` اگر کلید بود، مقدار را با `pop` بردارید و دوباره درج کنید تا به انتهای ترتیب برود.',
      'در `put` اگر کلید از قبل بود اول `pop` کنید، بعد درج؛ وگرنه جای کلید عوض نمی‌شود.',
      'برای حذف قدیمی‌ترین از `next(iter(self._data))` استفاده کنید — اولین کلید دیکشنری.',
    ],
    solution:
      "class LruCache:\n    def __init__(self, capacity):\n        if capacity <= 0:\n            raise ValueError('capacity must be positive')\n        self.capacity = capacity\n        self._data = {}\n\n    def get(self, key, default=None):\n        if key not in self._data:\n            return default\n        value = self._data.pop(key)\n        self._data[key] = value\n        return value\n\n    def put(self, key, value):\n        if key in self._data:\n            self._data.pop(key)\n        self._data[key] = value\n        if len(self._data) > self.capacity:\n            oldest = next(iter(self._data))\n            self._data.pop(oldest)\n\n    def keys(self):\n        return list(self._data)\n\n    def __len__(self):\n        return len(self._data)\n",
  },
  {
    id: 'lab-dsa-5',
    track: 'lab',
    course: 'dsa',
    level: 5,
    skill_id: 'skl_programming-and-algorithms-complexity',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: برنامه‌نویسی پویا — فاصله‌ی ویرایشی و LCS',
    description:
      'دو تابع بنویسید. `edit_distance(a, b)` کمترین تعداد درج/حذف/جانشینی برای تبدیل a به b را بدهد. `lcs_length(a, b)` طول بلندترین زیردنباله‌ی مشترک را بدهد. هر دو باید روی رشته‌های خالی هم درست کار کنند.',
    concept:
      'هر دو مسئله یک جدول دو‌بعدی دارند که خانه‌ی (i, j) جواب برای پیشوندهای i و j است؛ همین ساختار مشترک نشان می‌دهد برنامه‌نویسی پویا یک تکنیک است نه مجموعه‌ای از راه‌حل‌های حفظی. نکته‌ی عملی این است که فقط سطر قبلی لازم است، پس به‌جای جدول کامل دو سطر نگه می‌داریم و حافظه از O(n·m) به O(m) می‌رسد — همان جایی که کد آموزشی و کد تولیدی از هم جدا می‌شوند.',
    starter: 'def edit_distance(a, b):\n    pass\n\n\ndef lcs_length(a, b):\n    pass\n',
    tests: [
      { name: 'فاصله‌ی ویرایشی کلاسیک', code: "assert edit_distance('kitten', 'sitting') == 3" },
      { name: 'رشته‌ی خالی', code: "assert edit_distance('', 'abc') == 3 and edit_distance('abc', 'abc') == 0" },
      { name: 'LCS نمونه', code: "assert lcs_length('abcde', 'ace') == 3 and lcs_length('', 'x') == 0" },
      { name: 'LCS بدون اشتراک', code: "assert lcs_length('abc', 'xyz') == 0 and lcs_length('a', 'a') == 1" },
      { name: 'تقارن فاصله', code: "assert edit_distance('flaw', 'lawn') == edit_distance('lawn', 'flaw')" },
    ],
    hints: [
      'سطر اول را با `list(range(len(b) + 1))` بسازید؛ یعنی تبدیل رشته‌ی خالی به پیشوندهای b.',
      'برای هر نویسه‌ی a یک سطر تازه با مقدار شروع `i` بسازید و برای هر نویسه‌ی b کمینه‌ی سه حالت را بگیرید.',
      'در LCS اگر نویسه‌ها برابر بودند `previous[j - 1] + 1` وگرنه `max(previous[j], current[j - 1])`.',
    ],
    solution:
      "def edit_distance(a, b):\n    previous = list(range(len(b) + 1))\n    for i, ca in enumerate(a, start=1):\n        current = [i]\n        for j, cb in enumerate(b, start=1):\n            cost = 0 if ca == cb else 1\n            current.append(min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost))\n        previous = current\n    return previous[-1]\n\n\ndef lcs_length(a, b):\n    previous = [0] * (len(b) + 1)\n    for ca in a:\n        current = [0]\n        for j, cb in enumerate(b, start=1):\n            if ca == cb:\n                current.append(previous[j - 1] + 1)\n            else:\n                current.append(max(previous[j], current[j - 1]))\n        previous = current\n    return previous[-1]\n",
  },

  // ------------------------------------------------------------------- git ---
  {
    id: 'lab-git-2',
    track: 'lab',
    course: 'git',
    level: 2,
    skill_id: 'skl_git-and-github-basic-workflow',
    domain_slug: 'git-and-github',
    title: 'آزمایشگاه: گراف کامیت و تاریخچه‌ی قابل دسترس',
    description:
      'گراف کامیت را با دیکشنری `{sha: [parent, ...]}` نشان می‌دهیم. `reachable(graph, start)` همه‌ی کامیت‌های قابل دسترس از `start` را برگرداند (خودش هم داخل). `is_ancestor(graph, ancestor, descendant)` بگوید آیا اولی جد دومی است.',
    concept:
      'تاریخچه‌ی گیت یک گراف جهت‌دار بی‌دور است، نه یک لیست خطی؛ هر کامیت به والدهایش اشاره می‌کند و «تاریخچه» یعنی هر چیزی که از HEAD قابل دسترسی است. همین تعریف توضیح می‌دهد چرا کامیتِ بدون شاخه و برچسب در نهایت جمع‌آوری می‌شود: دیگر از هیچ اشاره‌گری قابل دسترسی نیست. پیمایش با پشته و مجموعه‌ی دیده‌شده، ساده‌ترین پیاده‌سازی درست است.',
    starter: 'def reachable(graph, start):\n    pass\n\n\ndef is_ancestor(graph, ancestor, descendant):\n    pass\n',
    tests: [
      {
        name: 'پیمایش کل تاریخچه',
        code: "g = {'c': ['b'], 'b': ['a'], 'a': []}\nr = reachable(g, 'c')\nassert sorted(r) == ['a', 'b', 'c']",
      },
      { name: 'والد جد فرزند است', code: "g = {'c': ['b'], 'b': ['a'], 'a': []}\nassert is_ancestor(g, 'a', 'c') is True" },
      { name: 'فرزند جد والد نیست', code: "g = {'c': ['b'], 'b': ['a'], 'a': []}\nassert is_ancestor(g, 'c', 'a') is False" },
      { name: 'کامیت تنها', code: "assert reachable({'x': []}, 'x') == ['x']" },
      {
        name: 'ادغام دو شاخه',
        code: "g = {'m': ['l', 'r'], 'l': ['base'], 'r': ['base'], 'base': []}\nassert sorted(reachable(g, 'm')) == ['base', 'l', 'm', 'r']",
      },
    ],
    hints: [
      'یک لیست/مجموعه برای دیده‌شده‌ها و یک پشته با `start` بسازید.',
      'در هر دور یک sha از پشته بردارید؛ اگر قبلاً دیده شده رد کنید، وگرنه اضافه کنید و والدهایش را به پشته بدهید.',
      '`is_ancestor` را روی `reachable` بسازید تا دو پیاده‌سازی پیمایش نداشته باشید.',
    ],
    solution:
      "def reachable(graph, start):\n    seen = []\n    stack = [start]\n    while stack:\n        sha = stack.pop()\n        if sha in seen:\n            continue\n        seen.append(sha)\n        stack.extend(graph.get(sha, []))\n    return seen\n\n\ndef is_ancestor(graph, ancestor, descendant):\n    return ancestor in reachable(graph, descendant)\n",
  },
  {
    id: 'lab-git-3',
    track: 'lab',
    course: 'git',
    level: 3,
    skill_id: 'skl_git-and-github-branches',
    domain_slug: 'git-and-github',
    title: 'آزمایشگاه: merge-base روی گراف کامیت',
    description:
      'تابع `merge_base(graph, a, b)` را بنویسید که نزدیک‌ترین جد مشترک دو کامیت را برگرداند و اگر تاریخچه‌ی مشترکی نبود `None`. نزدیک‌ترین یعنی کمترین فاصله‌ی مجموع از هر دو؛ در حالت تساوی، کوچک‌ترین sha به‌ترتیب الفبا. اگر یکی از دو کامیت جد دیگری باشد، همان جواب است.',
    concept:
      'گیت موقع ادغام دنبال همین کامیت می‌گردد: سه‌طرفه ادغام بدون یک نقطه‌ی مشترک معنا ندارد، چون «تغییر من» و «تغییر تو» فقط نسبت به یک پایه تعریف می‌شوند. الگوریتم درست این است که از هر دو سر پیمایش کنیم و بین مشترک‌ها آن را انتخاب کنیم که کمترین فاصله را دارد — نه اولین مشترکی که دیده می‌شود، چون پیمایش ترتیب تضمینی ندارد.',
    starter: 'def merge_base(graph, a, b):\n    pass\n',
    tests: [
      {
        name: 'دو شاخه از یک پایه',
        code: "g = {'m1': ['base'], 'm2': ['base'], 'base': []}\nassert merge_base(g, 'm1', 'm2') == 'base'",
      },
      {
        name: 'یکی جد دیگری است',
        code: "g = {'x': ['y'], 'y': []}\nassert merge_base(g, 'x', 'y') == 'y' and merge_base(g, 'y', 'x') == 'y'",
      },
      {
        name: 'تاریخچه‌ی بی‌ربط',
        code: "g = {'p': [], 'q': []}\nassert merge_base(g, 'p', 'q') is None",
      },
      {
        name: 'نزدیک‌ترین جد، نه دورترین',
        code: "g = {'a': ['mid'], 'b': ['mid'], 'mid': ['root'], 'root': []}\nassert merge_base(g, 'a', 'b') == 'mid'",
      },
    ],
    hints: [
      'اول برای هر کامیت یک دیکشنری «فاصله از شروع» بسازید؛ پیمایش BFS/DFS با عمق.',
      'مجموعه‌ی مشترک را بگیرید و بین آن‌ها `min` را روی مجموع فاصله‌ها انتخاب کنید.',
      'برای تساوی قطعی، کلید مرتب‌سازی را `(فاصله, sha)` بگذارید تا خروجی همیشه یکسان باشد.',
    ],
    solution:
      "def _depths(graph, start):\n    depths = {}\n    stack = [(start, 0)]\n    while stack:\n        sha, depth = stack.pop()\n        if sha in depths and depths[sha] <= depth:\n            continue\n        depths[sha] = depth\n        for parent in graph.get(sha, []):\n            stack.append((parent, depth + 1))\n    return depths\n\n\ndef merge_base(graph, a, b):\n    left = _depths(graph, a)\n    right = _depths(graph, b)\n    common = [sha for sha in left if sha in right]\n    if not common:\n        return None\n    return min(common, key=lambda sha: (left[sha] + right[sha], sha))\n",
  },
  {
    id: 'lab-git-4',
    track: 'lab',
    course: 'git',
    level: 4,
    skill_id: 'skl_git-and-github-team-workflows',
    domain_slug: 'git-and-github',
    title: 'آزمایشگاه: ادغام سه‌طرفه و تشخیص تعارض',
    description:
      'تابع `three_way_merge(base, ours, theirs)` را بنویسید که سه دیکشنری بگیرد و `{"merged": dict, "conflicts": list}` برگرداند. برای هر کلید: اگر دو طرف یکسان‌اند همان بماند؛ اگر یک طرف با پایه یکی بود، تغییر طرف دیگر اعمال شود؛ اگر هر دو تغییر داده‌اند و متفاوت‌اند، تعارض ثبت شود و مقدار `ours` بماند. کلیدی که در نتیجه `None` است حذف شود. کلیدهای تعارض مرتب‌شده برگردند.',
    concept:
      'ادغام سه‌طرفه معجزه نمی‌کند؛ فقط جایی که هر دو طرف یک چیز را تغییر داده‌اند و نتیجه یکی نیست متوقف می‌شود — و همین درست است. بدون «پایه» نمی‌شود فهمید کدام طرف تغییر کرده، چون هر دو نسخه فقط یک مقدار دارند. این همان دلیلی است که گیت پیش از ادغام به merge-base نیاز دارد و بدون آن فقط می‌تواند بپرسد «کدام را می‌خواهی؟»',
    starter: 'def three_way_merge(base, ours, theirs):\n    pass\n',
    tests: [
      {
        name: 'تغییر یک‌طرفه اعمال می‌شود',
        code: "r = three_way_merge({'a': 1}, {'a': 1}, {'a': 2})\nassert r == {'merged': {'a': 2}, 'conflicts': []}",
      },
      {
        name: 'هر دو یک تغییر',
        code: "r = three_way_merge({'a': 1}, {'a': 2}, {'a': 2})\nassert r == {'merged': {'a': 2}, 'conflicts': []}",
      },
      {
        name: 'تعارض گزارش می‌شود و نسخه‌ی ما می‌ماند',
        code: "r = three_way_merge({'a': 1}, {'a': 2}, {'a': 3})\nassert r['merged'] == {'a': 2} and r['conflicts'] == ['a']",
      },
      {
        name: 'کلید تازه از یک طرف',
        code: "r = three_way_merge({}, {'a': 1}, {'b': 2})\nassert r['merged'] == {'a': 1, 'b': 2} and r['conflicts'] == []",
      },
      {
        name: 'حذف از یک طرف',
        code: "r = three_way_merge({'a': 1}, {'a': 1}, {'a': None})\nassert r['merged'] == {} and r['conflicts'] == []",
      },
    ],
    hints: [
      'کلیدها را از اجتماع سه دیکشنری بگیرید و مرتب کنید تا خروجی همیشه یکسان باشد.',
      'با `dict.get` مقدار غایب را `None` بگیرید؛ این کار حذف و «نبودن» را یکی می‌کند.',
      'ترتیب بررسی مهم است: اول `o == t`، بعد `o == b`، بعد `t == b`، و در نهایت تعارض.',
    ],
    solution:
      "def three_way_merge(base, ours, theirs):\n    merged = {}\n    conflicts = []\n    for key in sorted(set(base) | set(ours) | set(theirs)):\n        b = base.get(key)\n        o = ours.get(key)\n        t = theirs.get(key)\n        if o == t:\n            value = o\n        elif o == b:\n            value = t\n        elif t == b:\n            value = o\n        else:\n            conflicts.append(key)\n            value = o\n        if value is not None:\n            merged[key] = value\n    return {'merged': merged, 'conflicts': conflicts}\n",
  },
  {
    id: 'lab-git-5',
    track: 'lab',
    course: 'git',
    level: 5,
    skill_id: 'skl_git-and-github-version-control',
    domain_slug: 'git-and-github',
    title: 'آزمایشگاه: هش اشیای گیت از صفر',
    description:
      'تابع `blob_hash(content)` را بنویسید که همان شناسه‌ای را بدهد که گیت برای محتوای فایل می‌دهد: sha1 از `b"blob " + طول_بایت + b"\\0" + محتوا`، به‌صورت hex. سپس `commit_hash(tree, parents, message, author, timestamp)` را بنویسید که یک رشته‌ی متعارف می‌سازد (`tree …`، هر `parent …` در یک خط، `author <نام> <زمان>`، خط خالی، پیام) و هش sha1 آن را با همان هدر `commit` بدهد.',
    concept:
      'گیت یک پایگاه‌داده‌ی محتواآدرس است: نام هر شیء هش محتوایش است، پس محتوای یکسان همیشه هش یکسان دارد و دو فایل تکراری یک شیء می‌شوند. هدر `blob <len>\\0` پیش از محتوا یک تصمیم امنیتی است — بدون آن، محتوای یک فایل می‌تواند خودش را به‌شکل شیء دیگری جا بزند. هش کردن کل درخت و والدها هم یعنی هر تغییر کوچک در تاریخچه، همه‌ی هش‌های بعدی را عوض می‌کند و همین است که تاریخچه قابل دست‌کاری نیست.',
    starter: 'import hashlib\n\n\ndef blob_hash(content):\n    pass\n\n\ndef commit_hash(tree, parents, message, author, timestamp):\n    pass\n',
    tests: [
      {
        name: 'هش بلاب شناخته‌شده‌ی گیت',
        code: "assert blob_hash('hello\\n') == 'ce013625030ba8dba906f756967f9e9ca394464a'",
      },
      { name: 'محتوای خالی', code: "assert blob_hash('') == 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391'" },
      {
        name: 'هش کامیت ۴۰ نویسه و پایدار است',
        code: "h1 = commit_hash('t1', ['p1'], 'msg', 'sara', 100)\nh2 = commit_hash('t1', ['p1'], 'msg', 'sara', 100)\nassert h1 == h2 and len(h1) == 40",
      },
      {
        name: 'هر تغییر کوچک هش را عوض می‌کند',
        code: "a = commit_hash('t1', [], 'msg', 'sara', 100)\nb = commit_hash('t1', [], 'msg!', 'sara', 100)\nc = commit_hash('t1', [], 'msg', 'sara', 101)\nassert a != b and a != c",
      },
      {
        name: 'ترتیب والدها مهم است',
        code: "assert commit_hash('t', ['p1', 'p2'], 'm', 'a', 1) != commit_hash('t', ['p2', 'p1'], 'm', 'a', 1)",
      },
    ],
    hints: [
      'طول را روی بایت‌ها بگیرید نه نویسه‌ها: `len(content.encode("utf-8"))`؛ برای متن فارسی این دو فرق دارند.',
      'هدر و محتوا را قبل از هش کردن به هم بچسبانید: `header + data`، نه `data + header`.',
      'در هش کامیت، خط خالی بین سرصفحه و پیام حتماً لازم است؛ بدون آن، هش با گیت یکی نمی‌شود.',
    ],
    solution:
      "import hashlib\n\n\ndef blob_hash(content):\n    data = content.encode('utf-8')\n    header = ('blob %d' % len(data)).encode('ascii') + b'\\0'\n    return hashlib.sha1(header + data).hexdigest()\n\n\ndef commit_hash(tree, parents, message, author, timestamp):\n    body = 'tree %s\\n' % tree\n    for parent in parents:\n        body += 'parent %s\\n' % parent\n    body += 'author %s %d\\n\\n%s' % (author, timestamp, message)\n    data = body.encode('utf-8')\n    header = ('commit %d' % len(data)).encode('ascii') + b'\\0'\n    return hashlib.sha1(header + data).hexdigest()\n",
  },

  // ---------------------------------------------------------------- mobile ---
  {
    id: 'lab-mobile-2',
    track: 'lab',
    course: 'mobile',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_frontend-responsive-design',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: چیدمان flex و نقطه‌ی شکست',
    description:
      'دو تابع بنویسید. `spaceBetween(containerWidth, itemWidths)` جای افقی هر آیتم را در یک ردیف با `justifyContent: "space-between"` برگرداند: آیتم اول روی صفر، آخرین آیتم به لبه‌ی راستِ ظرف بچسبد و فاصله‌ی بین‌شان مساوی تقسیم شود. `isCompact(width)` برای عرض کمتر از ۶۰۰ مقدار `true` بدهد. خروجی موقعیت‌ها را با دو رقم اعشار گرد کنید.',
    concept:
      'در چیدمان موبایل، عرض ثابت نیست؛ آنچه ثابت است قاعده است. `space-between` یعنی فضای آزاد بین آیتم‌ها تقسیم می‌شود و اگر مجموع عرض آیتم‌ها از ظرف بیشتر شود، فاصله منفی می‌شود و آیتم‌ها روی هم می‌افتند — دقیقاً همان چیزی که در دستگاه واقعی به‌شکل سرریز می‌بینید. محاسبه‌ی صریح این عدد قبل از ساختن UI، باگ چیدمان را از «چشمم می‌بیند» به «تست می‌گیرد» تبدیل می‌کند.',
    starter:
      "export function spaceBetween(containerWidth: number, itemWidths: readonly number[]): number[] {\n  throw new Error('not implemented');\n}\n\nexport function isCompact(width: number): boolean {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'سه آیتم هم‌عرض',
        code: 'assert.deepEqual(sol.spaceBetween(100, [20, 20, 20]), [0, 40, 80])',
      },
      { name: 'یک آیتم و هیچ آیتم', code: 'assert.deepEqual(sol.spaceBetween(100, [30]), [0])\nassert.deepEqual(sol.spaceBetween(100, []), [])' },
      {
        name: 'عرض‌های نامساوی',
        code: 'assert.deepEqual(sol.spaceBetween(100, [10, 30, 20]), [0, 30, 80])',
      },
      {
        name: 'سرریز، فاصله‌ی منفی می‌دهد',
        code: 'assert.deepEqual(sol.spaceBetween(50, [30, 30]), [0, 20])',
      },
      { name: 'نقطه‌ی شکست', code: 'assert.equal(sol.isCompact(360), true)\nassert.equal(sol.isCompact(599), true)\nassert.equal(sol.isCompact(600), false)' },
    ],
    hints: [
      'مجموع عرض آیتم‌ها را حساب کنید و فضای آزاد را `containerWidth - sum` بگیرید.',
      'تعداد فاصله‌ها یکی کمتر از تعداد آیتم‌هاست؛ برای یک آیتم فاصله وجود ندارد.',
      'برای گرد کردن: `Math.round(value * 100) / 100`.',
    ],
    solution:
      "export function spaceBetween(containerWidth: number, itemWidths: readonly number[]): number[] {\n  if (itemWidths.length === 0) return [];\n  const used = itemWidths.reduce((sum, width) => sum + width, 0);\n  const gap = itemWidths.length === 1 ? 0 : (containerWidth - used) / (itemWidths.length - 1);\n  const positions: number[] = [];\n  let cursor = 0;\n  for (const width of itemWidths) {\n    positions.push(Math.round(cursor * 100) / 100);\n    cursor += width + gap;\n  }\n  return positions;\n}\n\nexport function isCompact(width: number): boolean {\n  return width < 600;\n}\n",
  },
  {
    id: 'lab-mobile-3',
    track: 'lab',
    course: 'mobile',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: پشته‌ی پیمایش با کاهش‌دهنده',
    description:
      'یک کاهش‌دهنده‌ی پیمایش بسازید. `navigationReducer(state, action)` روی وضعیت `{ stack: string[] }` کار کند و چهار کنش را بپذیرد: `push` (افزودن مسیر)، `pop` (بازگشت، ولی هرگز صفحه‌ی ریشه حذف نشود)، `replace` (جایگزینی صفحه‌ی جاری) و `reset` (پشته‌ی تک‌عضوی از مسیر داده‌شده). همچنین `canGoBack(state)` بگوید آیا بازگشت ممکن است.',
    concept:
      'پیمایش موبایل همان پشته است و هر کاهش‌دهنده یک تابع خالص: وضعیت قبلی و کنش می‌گیرد و وضعیت بعدی می‌دهد، بدون تغییر دادن ورودی. همین خالص بودن است که تست نوشتن را ممکن می‌کند — بدون رندر کردن هیچ صفحه‌ای می‌توانید بگویید دکمه‌ی بازگشت در ریشه چه می‌کند. قاعده‌ی «ریشه حذف نمی‌شود» هم در کاهش‌دهنده است، نه در هر صفحه جداگانه.',
    starter:
      "export interface NavState {\n  readonly stack: readonly string[];\n}\n\nexport type NavAction =\n  | { type: 'push'; route: string }\n  | { type: 'pop' }\n  | { type: 'replace'; route: string }\n  | { type: 'reset'; route: string };\n\nexport function navigationReducer(state: NavState, action: NavAction): NavState {\n  throw new Error('not implemented');\n}\n\nexport function canGoBack(state: NavState): boolean {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'push روی پشته اضافه می‌کند',
        code: "const s1 = sol.navigationReducer({ stack: ['home'] }, { type: 'push', route: 'detail' });\nassert.deepEqual(s1.stack, ['home', 'detail']);",
      },
      {
        name: 'pop در ریشه کاری نمی‌کند',
        code: "assert.deepEqual(sol.navigationReducer({ stack: ['home'] }, { type: 'pop' }).stack, ['home']);\nassert.deepEqual(sol.navigationReducer({ stack: ['home', 'detail'] }, { type: 'pop' }).stack, ['home']);",
      },
      {
        name: 'replace فقط صفحه‌ی جاری را عوض می‌کند',
        code: "assert.deepEqual(sol.navigationReducer({ stack: ['home', 'a'] }, { type: 'replace', route: 'b' }).stack, ['home', 'b']);",
      },
      {
        name: 'reset پشته را تک‌عضوی می‌کند',
        code: "assert.deepEqual(sol.navigationReducer({ stack: ['home', 'a', 'b'] }, { type: 'reset', route: 'login' }).stack, ['login']);",
      },
      {
        name: 'ورودی تغییر نمی‌کند و canGoBack درست است',
        code: "const state = { stack: ['home'] };\nsol.navigationReducer(state, { type: 'push', route: 'x' });\nassert.deepEqual(state.stack, ['home']);\nassert.equal(sol.canGoBack(state), false);\nassert.equal(sol.canGoBack({ stack: ['home', 'x'] }), true);",
      },
    ],
    hints: [
      'هر شاخه باید یک شیء تازه بسازد؛ `state.stack.push(...)` ورودی را تغییر می‌دهد و تست آخر را می‌شکند.',
      'برای `pop` وقتی طول کمتر یا مساوی ۱ است، همان `state` را برگردانید.',
      '`replace` روی پشته‌ی خالی باید مثل `reset` عمل کند.',
    ],
    solution:
      "export interface NavState {\n  readonly stack: readonly string[];\n}\n\nexport type NavAction =\n  | { type: 'push'; route: string }\n  | { type: 'pop' }\n  | { type: 'replace'; route: string }\n  | { type: 'reset'; route: string };\n\nexport function navigationReducer(state: NavState, action: NavAction): NavState {\n  switch (action.type) {\n    case 'push':\n      return { stack: [...state.stack, action.route] };\n    case 'pop':\n      return state.stack.length <= 1 ? state : { stack: state.stack.slice(0, -1) };\n    case 'replace':\n      return state.stack.length === 0 ? { stack: [action.route] } : { stack: [...state.stack.slice(0, -1), action.route] };\n    case 'reset':\n      return { stack: [action.route] };\n    default:\n      return state;\n  }\n}\n\nexport function canGoBack(state: NavState): boolean {\n  return state.stack.length > 1;\n}\n",
  },
  {
    id: 'lab-mobile-4',
    track: 'lab',
    course: 'mobile',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_frontend-performance',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: تفاضل فهرست برای رندر کم‌هزینه',
    description:
      'تابع `diffList(previous, next, key)` را بنویسید که دو فهرست شیء و نام کلید یکتا می‌گیرد و `{ added, removed, updated, unchanged }` برمی‌گرداند. `updated` یعنی کلید در هر دو هست ولی حداقل یک فیلد دیگر عوض شده؛ `unchanged` یعنی همه‌ی فیلدها یکی‌اند. ترتیب خروجی باید ترتیب فهرست جدید باشد.',
    concept:
      'فهرست‌های بلند در موبایل وقتی کند می‌شوند که هر بار همه‌ی ردیف‌ها از نو ساخته شوند. راه‌حل صنعتی همین تابع است: کلید پایدار بدهید، تفاضل بگیرید و فقط ردیف‌های `added` و `updated` را دوباره بسازید. کلید باید پایدار باشد — استفاده از اندیس آرایه همان اشتباهی است که باعث می‌شود با حذف یک ردیف، حالت همه‌ی ردیف‌های بعدی جابه‌جا شود.',
    starter:
      "export interface ListDiff<T> {\n  readonly added: T[];\n  readonly removed: T[];\n  readonly updated: T[];\n  readonly unchanged: T[];\n}\n\nexport function diffList<T extends Record<string, unknown>>(previous: readonly T[], next: readonly T[], key: string): ListDiff<T> {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'افزودن، تغییر و بدون تغییر',
        code: "const prev = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }];\nconst next = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B2' }, { id: 'c', title: 'C' }];\nconst d = sol.diffList(prev, next, 'id');\nassert.deepEqual(d.added.map((x) => x.id), ['c']);\nassert.deepEqual(d.updated.map((x) => x.id), ['b']);\nassert.deepEqual(d.unchanged.map((x) => x.id), ['a']);\nassert.deepEqual(d.removed, []);",
      },
      {
        name: 'حذف عضو',
        code: "const d = sol.diffList([{ id: 'a' }, { id: 'b' }], [{ id: 'a' }], 'id');\nassert.deepEqual(d.removed.map((x) => x.id), ['b']);\nassert.deepEqual(d.added, []);",
      },
      {
        name: 'فهرست یکسان هیچ تغییری ندارد',
        code: "const items = [{ id: 'a', n: 1 }, { id: 'b', n: 2 }];\nconst d = sol.diffList(items, items, 'id');\nassert.deepEqual(d.added, []);\nassert.deepEqual(d.removed, []);\nassert.deepEqual(d.updated, []);\nassert.deepEqual(d.unchanged.map((x) => x.id), ['a', 'b']);",
      },
      {
        name: 'فیلد تازه در یک ردیف یعنی تغییر',
        code: "const d = sol.diffList([{ id: 'a', n: 1 }], [{ id: 'a', n: 1, pinned: true }], 'id');\nassert.deepEqual(d.updated.map((x) => x.id), ['a']);",
      },
      { name: 'دو فهرست خالی', code: "const d = sol.diffList([], [], 'id');\nassert.deepEqual(d, { added: [], removed: [], updated: [], unchanged: [] });" },
    ],
    hints: [
      'دو `Map` بسازید که کلیدشان `String(item[key])` است؛ جست‌وجوی کلید در Map سریع است.',
      'برای تشخیص تغییر، اجتماع فیلدهای هر دو شیء را بگیرید و مقدارها را با `!==` مقایسه کنید.',
      'حذف‌شده‌ها را در یک پیمایش جدا روی فهرست قبلی پیدا کنید: هر کلیدی که در `next` نیست.',
    ],
    solution:
      "export interface ListDiff<T> {\n  readonly added: T[];\n  readonly removed: T[];\n  readonly updated: T[];\n  readonly unchanged: T[];\n}\n\nexport function diffList<T extends Record<string, unknown>>(previous: readonly T[], next: readonly T[], key: string): ListDiff<T> {\n  const before = new Map(previous.map((item) => [String(item[key]), item]));\n  const after = new Map(next.map((item) => [String(item[key]), item]));\n  const added: T[] = [];\n  const removed: T[] = [];\n  const updated: T[] = [];\n  const unchanged: T[] = [];\n  for (const [id, item] of after) {\n    const old = before.get(id);\n    if (old === undefined) {\n      added.push(item);\n      continue;\n    }\n    const changed = Object.keys({ ...old, ...item }).some((field) => old[field] !== item[field]);\n    if (changed) updated.push(item);\n    else unchanged.push(item);\n  }\n  for (const [id, item] of before) {\n    if (!after.has(id)) removed.push(item);\n  }\n  return { added, removed, updated, unchanged };\n}\n",
  },
  {
    id: 'lab-mobile-5',
    track: 'lab',
    course: 'mobile',
    level: 5,
    language: 'typescript',
    skill_id: 'skl_frontend-forms-validation',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: اعتبارسنجی فرم با کد خطا',
    description:
      'دو تابع بنویسید. `validateField(rules, value)` یک مقدار را با قواعد `{ required?, minLength?, pattern? }` بسنجد و کد خطا برگرداند: `"required"`، `"too_short"`، `"pattern"` یا `null` اگر سالم بود. مقدار باید `trim` شود؛ فیلد اختیاریِ خالی خطا نیست. `validateForm(schema, values)` همه‌ی فیلدها را بسنجد و `{ valid, errors }` بدهد که `errors` فقط فیلدهای خطادار را دارد.',
    concept:
      'اعتبارسنجی سمت کلاینت برای تجربه‌ی کاربر است، نه برای امنیت؛ سرور همیشه دوباره بررسی می‌کند. نکته‌ی طراحی این است که تابع «کد خطا» برگرداند نه جمله‌ی فارسی — متن در لایه‌ی نمایش ترجمه می‌شود و همین باعث می‌شود فرم دو زبانه بدون تکرار منطق کار کند. ترتیب بررسی هم مهم است: `required` قبل از `minLength`، وگرنه فیلد خالی پیام «کوتاه است» می‌گیرد که گمراه‌کننده است.',
    starter:
      "export interface Rule {\n  readonly required?: boolean;\n  readonly minLength?: number;\n  readonly pattern?: string;\n}\n\nexport function validateField(rules: Rule, value: string): string | null {\n  throw new Error('not implemented');\n}\n\nexport function validateForm(schema: Record<string, Rule>, values: Record<string, string>): { valid: boolean; errors: Record<string, string> } {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'فیلد اجباری خالی',
        code: "assert.equal(sol.validateField({ required: true }, '   '), 'required');",
      },
      { name: 'فیلد اختیاری خالی خطا نیست', code: "assert.equal(sol.validateField({ minLength: 5 }, ''), null);" },
      {
        name: 'کوتاه‌تر از حد',
        code: "assert.equal(sol.validateField({ minLength: 6 }, ' abc '), 'too_short');",
      },
      {
        name: 'الگو',
        code: "const email = { pattern: '^[^@]+@[^@]+$' };\nassert.equal(sol.validateField(email, 'sara@example.com'), null);\nassert.equal(sol.validateField(email, 'sara'), 'pattern');",
      },
      {
        name: 'فرم چند فیلد',
        code: "const schema = { name: { required: true }, age: { required: true, minLength: 2 } };\nconst bad = sol.validateForm(schema, { name: '', age: '7' });\nassert.equal(bad.valid, false);\nassert.deepEqual(Object.keys(bad.errors).sort(), ['age', 'name']);\nconst good = sol.validateForm(schema, { name: 'سارا', age: '39' });\nassert.equal(good.valid, true);\nassert.deepEqual(good.errors, {});",
      },
    ],
    hints: [
      'اول مقدار را `trim` کنید و نتیجه را در یک متغیر نگه دارید.',
      'ترتیب: اگر اجباری است و خالی است `"required"`؛ اگر خالی و اختیاری است `null`؛ بعد `minLength`؛ بعد `pattern`.',
      'برای الگو `new RegExp(rules.pattern)` بسازید؛ رشته‌ی الگو از بیرون می‌آید و خودش را کامپایل نمی‌کند.',
    ],
    solution:
      "export interface Rule {\n  readonly required?: boolean;\n  readonly minLength?: number;\n  readonly pattern?: string;\n}\n\nexport function validateField(rules: Rule, value: string): string | null {\n  const text = value.trim();\n  if (text === '') return rules.required === true ? 'required' : null;\n  if (rules.minLength !== undefined && text.length < rules.minLength) return 'too_short';\n  if (rules.pattern !== undefined && !new RegExp(rules.pattern).test(text)) return 'pattern';\n  return null;\n}\n\nexport function validateForm(\n  schema: Record<string, Rule>,\n  values: Record<string, string>,\n): { valid: boolean; errors: Record<string, string> } {\n  const errors: Record<string, string> = {};\n  for (const [field, rules] of Object.entries(schema)) {\n    const error = validateField(rules, values[field] ?? '');\n    if (error !== null) errors[field] = error;\n  }\n  return { valid: Object.keys(errors).length === 0, errors };\n}\n",
  },

  // --------------------------------------------------------- android-kotlin ---
  {
    id: 'lab-android-kotlin-2',
    track: 'lab',
    course: 'android-kotlin',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_frontend-components',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: ایمنی نول در مرز داده',
    description:
      'دو تابع بنویسید. `parseUser(raw)` یک پاسخ خام (که هر فیلدش می‌تواند `null` یا غایب باشد) بگیرد و یا `null` بدهد (اگر `id` نبود) یا `{ id, name, email }` بسازد که `name` پیش‌فرض `"ناشناس"` و `email` پیش‌فرض `null` دارد. `requireId(raw)` اگر `id` نبود خطا بدهد و وگرنه همان `id` را برگرداند.',
    concept:
      'کاتلین نول‌پذیری را به نوع می‌آورد؛ معادل رفتاری‌اش در جاوااسکریپت دو قاعده است: در مرز داده (پاسخ سرور) با `??` مقدار پیش‌فرض بده و در جایی که نبودِ مقدار یک خطای برنامه‌نویسی است، صریحاً خطا بده. تفاوت `parseUser` و `requireId` همین است: اولی داده‌ی ناقص را «بهترین تلاش» می‌کند، دومی اجازه نمی‌دهد برنامه با شناسه‌ی خالی جلو برود.',
    starter:
      "export interface RawUser {\n  readonly id?: string | null;\n  readonly name?: string | null;\n  readonly email?: string | null;\n}\n\nexport function parseUser(raw: RawUser | null | undefined): { id: string; name: string; email: string | null } | null {\n  throw new Error('not implemented');\n}\n\nexport function requireId(raw: RawUser): string {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'کاربر کامل',
        code: "assert.deepEqual(sol.parseUser({ id: 'u1', name: 'سارا', email: 's@x.com' }), { id: 'u1', name: 'سارا', email: 's@x.com' });",
      },
      {
        name: 'بدون شناسه یعنی null',
        code: "assert.equal(sol.parseUser({ id: null }), null);\nassert.equal(sol.parseUser({ id: '   ' }), null);\nassert.equal(sol.parseUser(null), null);\nassert.equal(sol.parseUser(undefined), null);",
      },
      {
        name: 'مقادیر پیش‌فرض',
        code: "assert.deepEqual(sol.parseUser({ id: 'u1' }), { id: 'u1', name: 'ناشناس', email: null });",
      },
      {
        name: 'requireId خطا می‌دهد',
        code: "assert.equal(sol.requireId({ id: 'u1' }), 'u1');\nlet threw = false;\ntry {\n  sol.requireId({});\n} catch {\n  threw = true;\n}\nassert.equal(threw, true);",
      },
    ],
    hints: [
      'اول `raw` را برای `null`/`undefined` بررسی کنید و بعد فیلد `id` را.',
      'برای «خالی بودن» شناسه، `id.trim() === ""` را هم در نظر بگیرید؛ رشته‌ی فاصله هم شناسه نیست.',
      'در `requireId` عمداً `throw new Error("missing id")` بگذارید — اینجا پیش‌فرض گذاشتن، باگ را پنهان می‌کند.',
    ],
    solution:
      "export interface RawUser {\n  readonly id?: string | null;\n  readonly name?: string | null;\n  readonly email?: string | null;\n}\n\nexport function parseUser(raw: RawUser | null | undefined): { id: string; name: string; email: string | null } | null {\n  if (raw === null || raw === undefined) return null;\n  const id = raw.id;\n  if (id === null || id === undefined || id.trim() === '') return null;\n  return { id, name: raw.name ?? 'ناشناس', email: raw.email ?? null };\n}\n\nexport function requireId(raw: RawUser): string {\n  const id = raw.id;\n  if (id === null || id === undefined || id.trim() === '') throw new Error('missing id');\n  return id;\n}\n",
  },
  {
    id: 'lab-android-kotlin-3',
    track: 'lab',
    course: 'android-kotlin',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: برابری ساختاری و کپی کلاس داده',
    description:
      'سه تابع بنویسید. `dataEquals(a, b)` برابری ساختاری دو شیء تخت را بدهد، مستقل از ترتیب کلیدها. `copyWith(value, patch)` یک کپی تازه با فیلدهای جایگزین‌شده بدهد و ورودی را تغییر ندهد. `distinctCount(items)` تعداد شیءهای متمایز را با همین برابری بشمارد.',
    concept:
      'کلاس داده در کاتلین `equals` و `copy` را بر اساس فیلدها می‌سازد؛ در جاوااسکریپت `{a:1} === {a:1}` غلط است چون هویت شیء مقایسه می‌شود، نه محتوا. همین تفاوت باعث باگ‌های کلاسیک می‌شود: به‌روزرسانی وضعیت با شیء تازه، شرط `if (next !== prev)` را همیشه درست می‌کند و رندر بی‌مورد می‌سازد. `copyWith` هم قاعده‌ی تغییرناپذیری را عملی می‌کند: تغییر یعنی ساخت نسخه‌ی تازه، نه دست‌کاری شیء قبلی.',
    starter:
      "export function dataEquals(a: Record<string, unknown>, b: Record<string, unknown>): boolean {\n  throw new Error('not implemented');\n}\n\nexport function copyWith<T extends Record<string, unknown>>(value: T, patch: Partial<T>): T {\n  throw new Error('not implemented');\n}\n\nexport function distinctCount(items: readonly Record<string, unknown>[]): number {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'برابری مستقل از ترتیب کلید',
        code: "assert.equal(sol.dataEquals({ a: 1, b: 2 }, { b: 2, a: 1 }), true);",
      },
      {
        name: 'تفاوت مقدار و تعداد کلید',
        code: "assert.equal(sol.dataEquals({ a: 1 }, { a: 2 }), false);\nassert.equal(sol.dataEquals({ a: 1 }, { a: 1, b: 2 }), false);",
      },
      {
        name: 'کپی با تغییر، ورودی را دست نمی‌زند',
        code: "const user = { id: 'u1', name: 'سارا' };\nconst next = sol.copyWith(user, { name: 'مینا' });\nassert.deepEqual(next, { id: 'u1', name: 'مینا' });\nassert.deepEqual(user, { id: 'u1', name: 'سارا' });",
      },
      {
        name: 'شمارش متمایزها',
        code: "assert.equal(sol.distinctCount([{ a: 1 }, { a: 1 }, { a: 2 }]), 2);\nassert.equal(sol.distinctCount([]), 0);",
      },
    ],
    hints: [
      'در `dataEquals` اول طول کلیدها را مقایسه کنید؛ اگر برابر نبود، جواب `false` است.',
      'از `Object.keys` و `every` استفاده کنید تا همه‌ی فیلدها بررسی شوند.',
      '`copyWith` با `{ ...value, ...patch }` هم کپی می‌سازد هم جایگزین می‌کند.',
    ],
    solution:
      "export function dataEquals(a: Record<string, unknown>, b: Record<string, unknown>): boolean {\n  const keysA = Object.keys(a);\n  const keysB = Object.keys(b);\n  if (keysA.length !== keysB.length) return false;\n  return keysA.every((key) => Object.is(a[key], b[key]));\n}\n\nexport function copyWith<T extends Record<string, unknown>>(value: T, patch: Partial<T>): T {\n  return { ...value, ...patch };\n}\n\nexport function distinctCount(items: readonly Record<string, unknown>[]): number {\n  const seen: Record<string, unknown>[] = [];\n  for (const item of items) {\n    if (!seen.some((existing) => dataEquals(existing, item))) seen.push(item);\n  }\n  return seen.length;\n}\n",
  },
  {
    id: 'lab-android-kotlin-4',
    track: 'lab',
    course: 'android-kotlin',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_frontend-data-fetching',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: تبدیل پاسخ شبکه به مدل نمایش',
    description:
      'تابع `parseProfile(payload)` را بنویسید که یک پاسخ ناشناخته‌ی شبکه را به نتیجه‌ی صریح تبدیل کند: `{ ok: true, value: { id, name, followers } }` یا `{ ok: false, error }`. کدهای خطا: `"not_an_object"`، `"missing_id"`، `"missing_name"`. اگر `followers` عدد نبود، صفر بگذارید.',
    concept:
      'پاسخ شبکه هیچ تضمینی ندارد؛ تایپ‌اسکریپت هم در زمان اجرا چیزی را بررسی نمی‌کند، پس `as Profile` فقط دروغ گفتن به کامپایلر است. الگوی درست یک نتیجه‌ی صریح است که هر دو حالت را در نوع دارد و کامپایلر مجبورت می‌کند هر دو را مدیریت کنی. این همان کاری است که `Result`/`sealed class` در کاتلین انجام می‌دهد و همین است که صفحه‌ی خطا را از یک صفحه‌ی خالی جدا می‌کند.',
    starter:
      "export interface Profile {\n  readonly id: string;\n  readonly name: string;\n  readonly followers: number;\n}\n\nexport type ParseResult = { readonly ok: true; readonly value: Profile } | { readonly ok: false; readonly error: string };\n\nexport function parseProfile(payload: unknown): ParseResult {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'پاسخ سالم',
        code: "assert.deepEqual(sol.parseProfile({ id: 'u1', name: 'سارا', followers: 12 }), { ok: true, value: { id: 'u1', name: 'سارا', followers: 12 } });",
      },
      {
        name: 'شناسه‌ی غایب یا خالی',
        code: "assert.deepEqual(sol.parseProfile({ name: 'سارا' }), { ok: false, error: 'missing_id' });\nassert.deepEqual(sol.parseProfile({ id: '', name: 'سارا' }), { ok: false, error: 'missing_id' });",
      },
      { name: 'نام غایب', code: "assert.deepEqual(sol.parseProfile({ id: 'u1' }), { ok: false, error: 'missing_name' });" },
      {
        name: 'ورودی غیرشیء',
        code: "assert.deepEqual(sol.parseProfile(null), { ok: false, error: 'not_an_object' });\nassert.deepEqual(sol.parseProfile('x'), { ok: false, error: 'not_an_object' });",
      },
      {
        name: 'followers نامعتبر صفر می‌شود',
        code: "const r = sol.parseProfile({ id: 'u1', name: 'سارا', followers: '12' });\nassert.equal(r.ok, true);\nassert.equal(r.value.followers, 0);",
      },
    ],
    hints: [
      'اول `typeof payload !== "object"` یا `payload === null` را بررسی کنید.',
      'برای خواندن فیلدها شیء را به `Record<string, unknown>` تبدیل کنید و هر فیلد را جدا بررسی کنید.',
      'برای عدد بودن: `typeof record.followers === "number"`؛ رشته‌ی `"12"` عدد نیست.',
    ],
    solution:
      "export interface Profile {\n  readonly id: string;\n  readonly name: string;\n  readonly followers: number;\n}\n\nexport type ParseResult = { readonly ok: true; readonly value: Profile } | { readonly ok: false; readonly error: string };\n\nexport function parseProfile(payload: unknown): ParseResult {\n  if (typeof payload !== 'object' || payload === null) return { ok: false, error: 'not_an_object' };\n  const record = payload as Record<string, unknown>;\n  const id = record['id'];\n  if (typeof id !== 'string' || id === '') return { ok: false, error: 'missing_id' };\n  const name = record['name'];\n  if (typeof name !== 'string') return { ok: false, error: 'missing_name' };\n  const followers = typeof record['followers'] === 'number' ? record['followers'] : 0;\n  return { ok: true, value: { id, name, followers } };\n}\n",
  },
  {
    id: 'lab-android-kotlin-5',
    track: 'lab',
    course: 'android-kotlin',
    level: 5,
    language: 'typescript',
    skill_id: 'skl_frontend-testing-quality',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: ماشین حالت چرخه‌ی حیات',
    description:
      'یک کاهش‌دهنده‌ی چرخه‌ی حیات بسازید. `lifecycleReducer(state, event)` وضعیت را با رویدادهای `onStart`، `onResume`، `onPause`، `onStop`، `onDestroy` جلو ببرد. گذارهای مجاز: created→started، started→resumed یا stopped، resumed→paused، paused→resumed یا stopped، stopped→started یا destroyed. هر گذار نامجاز وضعیت را بدون تغییر برگرداند و `destroyed` نهایی است. همچنین `isActive(state)` برای started، resumed و paused مقدار `true` بدهد.',
    concept:
      'چرخه‌ی حیات اندروید یک ماشین حالت است و بیشتر باگ‌های «صفحه سفید» یا «کرش بعد از بازگشت» از گذارهای نامجاز می‌آیند: کاری که فقط در resumed مجاز است در paused اجرا می‌شود. وقتی ماشین حالت را تابع خالص می‌کنید، می‌توانید همه‌ی گذارها را در تست ببینید — بدون شبیه‌ساز، بدون کلیک. این همان دلیلی است که تیم‌های حرفه‌ای منطق را از UI بیرون می‌کشند.',
    starter:
      "export type LifecycleState = 'created' | 'started' | 'resumed' | 'paused' | 'stopped' | 'destroyed';\nexport type LifecycleEvent = 'onStart' | 'onResume' | 'onPause' | 'onStop' | 'onDestroy';\n\nexport function lifecycleReducer(state: LifecycleState, event: LifecycleEvent): LifecycleState {\n  throw new Error('not implemented');\n}\n\nexport function isActive(state: LifecycleState): boolean {\n  throw new Error('not implemented');\n}\n",
    tests: [
      {
        name: 'گذارهای مجاز',
        code: "assert.equal(sol.lifecycleReducer('created', 'onStart'), 'started');\nassert.equal(sol.lifecycleReducer('started', 'onResume'), 'resumed');\nassert.equal(sol.lifecycleReducer('resumed', 'onPause'), 'paused');\nassert.equal(sol.lifecycleReducer('paused', 'onResume'), 'resumed');",
      },
      {
        name: 'گذارهای نامجاز وضعیت را عوض نمی‌کنند',
        code: "assert.equal(sol.lifecycleReducer('created', 'onResume'), 'created');\nassert.equal(sol.lifecycleReducer('resumed', 'onStart'), 'resumed');\nassert.equal(sol.lifecycleReducer('stopped', 'onPause'), 'stopped');",
      },
      {
        name: 'توقف و نابودی',
        code: "assert.equal(sol.lifecycleReducer('started', 'onStop'), 'stopped');\nassert.equal(sol.lifecycleReducer('stopped', 'onDestroy'), 'destroyed');\nassert.equal(sol.lifecycleReducer('destroyed', 'onStart'), 'destroyed');",
      },
      {
        name: 'وضعیت‌های فعال',
        code: "assert.equal(sol.isActive('resumed'), true);\nassert.equal(sol.isActive('paused'), true);\nassert.equal(sol.isActive('stopped'), false);\nassert.equal(sol.isActive('destroyed'), false);",
      },
      {
        name: 'چرخه‌ی کامل',
        code: "let s = 'created';\nfor (const e of ['onStart', 'onResume', 'onPause', 'onStop', 'onDestroy']) s = sol.lifecycleReducer(s, e);\nassert.equal(s, 'destroyed');",
      },
    ],
    hints: [
      'برای هر وضعیت یک شاخه‌ی `case` بنویسید و فقط رویدادهای مجاز آن وضعیت را بپذیرید.',
      'در شاخه‌های نامجاز همان `state` را برگردانید؛ خطا دادن اینجا درست نیست، چون اندروید این رویدادها را واقعاً می‌فرستد.',
      '`isActive` سه وضعیت دارد؛ با `state === "started" || ...` بنویسید.',
    ],
    solution:
      "export type LifecycleState = 'created' | 'started' | 'resumed' | 'paused' | 'stopped' | 'destroyed';\nexport type LifecycleEvent = 'onStart' | 'onResume' | 'onPause' | 'onStop' | 'onDestroy';\n\nexport function lifecycleReducer(state: LifecycleState, event: LifecycleEvent): LifecycleState {\n  switch (state) {\n    case 'created':\n      return event === 'onStart' ? 'started' : state;\n    case 'started':\n      if (event === 'onResume') return 'resumed';\n      if (event === 'onStop') return 'stopped';\n      return state;\n    case 'resumed':\n      return event === 'onPause' ? 'paused' : state;\n    case 'paused':\n      if (event === 'onResume') return 'resumed';\n      if (event === 'onStop') return 'stopped';\n      return state;\n    case 'stopped':\n      if (event === 'onStart') return 'started';\n      if (event === 'onDestroy') return 'destroyed';\n      return state;\n    case 'destroyed':\n      return state;\n    default:\n      return state;\n  }\n}\n\nexport function isActive(state: LifecycleState): boolean {\n  return state === 'started' || state === 'resumed' || state === 'paused';\n}\n",
  },
];


