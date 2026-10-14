import type { Exercise } from './types.js';

/** Core Python: the fundamentals a vibe coder must be able to write unaided. */
export const CORE_EXERCISES: readonly Exercise[] = [
  {
    id: 'core-sum-evens',
    track: 'core',
    level: 1,
    skill_id: 'skl_py-loops',
    domain_slug: 'python',
    title: 'جمع اعداد زوج',
    description:
      'تابع `sum_evens(numbers)` را بنویسید که یک لیست از اعداد صحیح می‌گیرد و مجموع اعداد زوج آن را برمی‌گرداند. برای لیست خالی باید 0 برگرداند.',
    concept:
      'حلقه روی یک مجموعه، شرط داخل حلقه، و «انباشتگر» (متغیری که از صفر شروع می‌شود و در هر دور به‌روز می‌شود). عملگر % باقی‌مانده‌ی تقسیم را می‌دهد؛ n % 2 == 0 یعنی n زوج است.',
    starter: 'def sum_evens(numbers):\n    # کد شما اینجا\n    pass\n',
    tests: [
      { name: 'مثال ساده', code: 'assert sum_evens([1, 2, 3, 4]) == 6' },
      { name: 'لیست خالی', code: 'assert sum_evens([]) == 0' },
      { name: 'اعداد منفی', code: 'assert sum_evens([-2, -3, 5]) == -2' },
    ],
    hints: ['یک متغیر total = 0 بسازید.', 'با for روی لیست بچرخید و اگر n % 2 == 0 بود، n را به total اضافه کنید.'],
    solution: 'def sum_evens(numbers):\n    total = 0\n    for n in numbers:\n        if n % 2 == 0:\n            total += n\n    return total\n',
  },
  {
    id: 'core-word-count',
    track: 'core',
    level: 2,
    skill_id: 'skl_py-collections',
    domain_slug: 'python',
    title: 'شمارش کلمات',
    description:
      'تابع `word_count(text)` یک متن می‌گیرد و یک دیکشنری برمی‌گرداند که هر کلمه (با حروف کوچک) را به تعداد تکرارش نگاشت می‌کند. کلمات با فاصله جدا شده‌اند.',
    concept:
      'دیکشنری ساختار «کلید → مقدار» است و جست‌وجو در آن تقریباً در زمان ثابت انجام می‌شود. الگوی شمارش: counts[k] = counts.get(k, 0) + 1.',
    starter: 'def word_count(text):\n    pass\n',
    tests: [
      { name: 'تکرار ساده', code: "assert word_count('a b a') == {'a': 2, 'b': 1}" },
      { name: 'حروف بزرگ و کوچک', code: "assert word_count('Buy buy SELL') == {'buy': 2, 'sell': 1}" },
      { name: 'متن خالی', code: "assert word_count('') == {}" },
    ],
    hints: ['text.lower().split() لیست کلمات را می‌دهد.', 'از counts.get(word, 0) + 1 استفاده کنید.'],
    solution: 'def word_count(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n',
  },
  {
    id: 'core-unique-order',
    track: 'core',
    level: 2,
    skill_id: 'skl_py-collections',
    domain_slug: 'python',
    title: 'حذف تکراری‌ها با حفظ ترتیب',
    description:
      'تابع `unique(items)` تکراری‌ها را حذف می‌کند ولی ترتیب اولین ظهور هر عنصر را نگه می‌دارد. مثلاً [3, 1, 3, 2, 1] → [3, 1, 2].',
    concept:
      'set عضویت را سریع بررسی می‌کند ولی ترتیب ندارد؛ پس set را برای «دیده‌شده‌ها» و list را برای نتیجه به کار ببرید. این ترکیب الگوی رایجی است: ساختار درست برای هر کار.',
    starter: 'def unique(items):\n    pass\n',
    tests: [
      { name: 'ترتیب حفظ شود', code: 'assert unique([3, 1, 3, 2, 1]) == [3, 1, 2]' },
      { name: 'رشته‌ها', code: "assert unique(['BTC', 'ETH', 'BTC']) == ['BTC', 'ETH']" },
      { name: 'لیست خالی', code: 'assert unique([]) == []' },
    ],
    hints: ['seen = set() و result = [] بسازید.', 'اگر x در seen نبود، به هر دو اضافه‌اش کنید.'],
    solution: 'def unique(items):\n    seen = set()\n    result = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            result.append(x)\n    return result\n',
  },
  {
    id: 'core-safe-divide',
    track: 'core',
    level: 2,
    skill_id: 'skl_py-errors',
    domain_slug: 'python',
    title: 'تقسیم امن',
    description:
      'تابع `safe_divide(a, b)` حاصل a / b را برمی‌گرداند؛ اگر b صفر بود None برگرداند. اگر ورودی‌ها عدد نبودند، باید TypeError با پیام فارسی یا انگلیسی بالا بیاید (خطا را پنهان نکنید).',
    concept:
      'try/except فقط برای خطاهایی است که می‌دانید چطور مدیریتشان کنید (ZeroDivisionError). خطایی که نمی‌شناسید را نبلعید؛ بگذارید بالا برود تا مشکل دیده شود.',
    starter: 'def safe_divide(a, b):\n    pass\n',
    tests: [
      { name: 'تقسیم معمولی', code: 'assert safe_divide(10, 4) == 2.5' },
      { name: 'تقسیم بر صفر', code: 'assert safe_divide(1, 0) is None' },
      {
        name: 'ورودی نامعتبر خطا بدهد',
        code: "try:\n    safe_divide('x', 2)\n    raise AssertionError('باید TypeError بالا بیاید')\nexcept TypeError:\n    pass",
      },
    ],
    hints: ['فقط ZeroDivisionError را except کنید.', "تقسیم رشته بر عدد خودبه‌خود TypeError می‌دهد؛ کافی است آن را نگیرید."],
    solution: 'def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n',
  },
  {
    id: 'core-comprehension',
    track: 'core',
    level: 2,
    skill_id: 'skl_py-comprehensions',
    domain_slug: 'python',
    title: 'فیلتر با comprehension',
    description:
      'تابع `big_trades(trades, minimum)` لیستی از دیکشنری‌ها مثل {"symbol": "BTC", "size": 3} می‌گیرد و فقط نماد معاملاتی را که size آن‌ها حداقل minimum است، در یک لیست برمی‌گرداند. در یک خط و با list comprehension بنویسید.',
    concept:
      'list comprehension شکل فشرده‌ی «حلقه + شرط + ساختن لیست» است: [عبارت for x in مجموعه if شرط]. خواناتر از حلقه‌ی دستی است، تا وقتی ساده بماند.',
    starter: 'def big_trades(trades, minimum):\n    return []\n',
    tests: [
      {
        name: 'فیلتر درست',
        code: "t = [{'symbol': 'BTC', 'size': 3}, {'symbol': 'ETH', 'size': 1}, {'symbol': 'SOL', 'size': 5}]\nassert big_trades(t, 3) == ['BTC', 'SOL']",
      },
      { name: 'بدون نتیجه', code: "assert big_trades([{'symbol': 'A', 'size': 1}], 2) == []" },
    ],
    hints: ["[t['symbol'] for t in trades if ...]"],
    solution: "def big_trades(trades, minimum):\n    return [t['symbol'] for t in trades if t['size'] >= minimum]\n",
  },
  {
    id: 'core-account-class',
    track: 'core',
    level: 3,
    skill_id: 'skl_py-classes',
    domain_slug: 'python',
    title: 'کلاس حساب معاملاتی',
    description:
      'کلاس `Account` بسازید: سازنده موجودی اولیه می‌گیرد. متد `deposit(x)` موجودی را زیاد می‌کند، `withdraw(x)` کم می‌کند و اگر موجودی کافی نبود ValueError می‌دهد، و ویژگی `balance` موجودی فعلی است. مقدار منفی یا صفر برای deposit/withdraw هم ValueError بدهد.',
    concept:
      'کلاس داده و رفتار را کنار هم نگه می‌دارد و «قاعده‌ها» (invariants) را محافظت می‌کند: موجودی هیچ‌وقت منفی نمی‌شود چون تنها راه تغییر آن متدهایی هستند که قاعده را بررسی می‌کنند.',
    starter: 'class Account:\n    def __init__(self, balance=0):\n        pass\n',
    tests: [
      { name: 'واریز و برداشت', code: 'a = Account(100)\na.deposit(50)\na.withdraw(30)\nassert a.balance == 120' },
      {
        name: 'برداشت بیش از موجودی',
        code: "a = Account(10)\ntry:\n    a.withdraw(20)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass\nassert a.balance == 10",
      },
      {
        name: 'مقدار نامعتبر',
        code: "a = Account()\ntry:\n    a.deposit(-5)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: ['در __init__ مقدار را در self.balance ذخیره کنید.', 'قبل از تغییر موجودی، شرط را بررسی و در صورت لزوم raise ValueError(...) کنید.'],
    solution:
      "class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError('amount must be positive')\n        self.balance += amount\n\n    def withdraw(self, amount):\n        if amount <= 0:\n            raise ValueError('amount must be positive')\n        if amount > self.balance:\n            raise ValueError('insufficient funds')\n        self.balance -= amount\n",
  },
  {
    id: 'core-generator',
    track: 'core',
    level: 3,
    skill_id: 'skl_py-iterators-generators',
    domain_slug: 'python',
    title: 'ژنراتور پنجره‌ی لغزان',
    description:
      'ژنراتور `windows(values, size)` را بنویسید که هر بار یک پنجره‌ی پشت‌سرهم به طول size را به شکل tuple تولید (yield) کند. مثلاً windows([1,2,3,4], 2) → (1,2), (2,3), (3,4). اگر size بزرگ‌تر از طول لیست بود، چیزی تولید نکند.',
    concept:
      'ژنراتور مقادیر را یکی‌یکی و فقط هنگام نیاز می‌سازد، پس روی داده‌ی بزرگ (مثلاً میلیون‌ها کندل) حافظه‌ی کمی مصرف می‌کند. پنجره‌ی لغزان پایه‌ی میانگین متحرک و بسیاری از اندیکاتورهاست.',
    starter: 'def windows(values, size):\n    pass\n',
    tests: [
      { name: 'پنجره‌های درست', code: 'assert list(windows([1, 2, 3, 4], 2)) == [(1, 2), (2, 3), (3, 4)]' },
      { name: 'اندازه‌ی بزرگ', code: 'assert list(windows([1, 2], 3)) == []' },
      { name: 'ژنراتور باشد', code: 'import types\nassert isinstance(windows([1, 2, 3], 2), types.GeneratorType)' },
    ],
    hints: ['for i in range(len(values) - size + 1):', 'yield tuple(values[i:i + size])'],
    solution: 'def windows(values, size):\n    for i in range(len(values) - size + 1):\n        yield tuple(values[i:i + size])\n',
  },
  {
    id: 'core-decorator',
    track: 'core',
    level: 4,
    skill_id: 'skl_py-decorators-closures',
    domain_slug: 'python',
    title: 'دکوراتور شمارنده‌ی فراخوانی',
    description:
      'دکوراتور `count_calls` بنویسید که تعداد دفعات فراخوانی تابع را در ویژگی `calls` همان تابعِ پیچیده‌شده نگه دارد و نتیجه‌ی تابع اصلی را بدون تغییر برگرداند.',
    concept:
      'دکوراتور تابعی است که تابع می‌گیرد و تابع جدیدی برمی‌گرداند (closure). این الگو برای لاگ، کش، اندازه‌گیری زمان و محدودیت نرخ استفاده می‌شود؛ functools.wraps نام و مستندات تابع اصلی را حفظ می‌کند.',
    starter: 'import functools\n\ndef count_calls(func):\n    pass\n',
    tests: [
      {
        name: 'شمارش درست',
        code: '@count_calls\ndef add(a, b):\n    return a + b\nassert add(1, 2) == 3\nadd(3, 4)\nassert add.calls == 2',
      },
      { name: 'حفظ نام تابع', code: '@count_calls\ndef price():\n    return 1\nassert price.__name__ == "price"' },
    ],
    hints: ['داخل count_calls یک تابع wrapper(*args, **kwargs) تعریف کنید و با @functools.wraps(func) بپوشانید.', 'wrapper.calls = 0 را بعد از تعریف قرار دهید و داخل wrapper یکی اضافه کنید.'],
    solution:
      'import functools\n\ndef count_calls(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        wrapper.calls += 1\n        return func(*args, **kwargs)\n    wrapper.calls = 0\n    return wrapper\n',
  },
];
