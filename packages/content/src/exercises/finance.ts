import type { Exercise } from './types.js';

/**
 * Python for finance and trading: the owner's edge. Pure Python (no pandas) so the
 * ideas are built by hand first; each step is a piece of the final backtester.
 */
export const FINANCE_EXERCISES: readonly Exercise[] = [
  {
    id: 'fin-returns',
    track: 'finance',
    level: 1,
    skill_id: 'skl_py-loops',
    domain_slug: 'python',
    title: 'بازده روزانه',
    description:
      'تابع `daily_returns(prices)` یک لیست قیمت بسته‌شدن می‌گیرد و لیست بازده‌های ساده‌ی روزانه را برمی‌گرداند: r_t = p_t / p_(t-1) - 1. طول خروجی یکی کمتر از ورودی است.',
    concept:
      'بازده، نه قیمت، واحد اصلی تحلیل است: قیمت‌ها قابل مقایسه نیستند (BTC و یک سهم ۱۰ دلاری) ولی بازده‌ها هستند. بازده ساده برای جمع‌کردن دارایی‌ها در یک روز خوب است؛ بازده لگاریتمی برای جمع‌کردن در طول زمان.',
    starter: 'def daily_returns(prices):\n    pass\n',
    tests: [
      { name: 'محاسبه‌ی درست', code: 'r = daily_returns([100, 110, 99])\nassert abs(r[0] - 0.10) < 1e-9 and abs(r[1] - (-0.10)) < 1e-9' },
      { name: 'طول خروجی', code: 'assert len(daily_returns([1, 2, 3, 4])) == 3' },
      { name: 'یک قیمت', code: 'assert daily_returns([5]) == []' },
    ],
    hints: ['for i in range(1, len(prices)):', 'prices[i] / prices[i - 1] - 1'],
    solution: 'def daily_returns(prices):\n    return [prices[i] / prices[i - 1] - 1 for i in range(1, len(prices))]\n',
  },
  {
    id: 'fin-cumulative',
    track: 'finance',
    level: 2,
    skill_id: 'skl_math-probability',
    domain_slug: 'mathematics-and-statistics',
    title: 'بازده تجمعی و منحنی سرمایه',
    description:
      'تابع `equity_curve(returns, start=1.0)` منحنی سرمایه را برمی‌گرداند: مقدار سرمایه بعد از هر بازده، با ترکیب (compound). مثلاً بازده‌های [0.1, -0.1] از 1.0 → [1.1, 0.99].',
    concept:
      'بازده‌ها جمع نمی‌شوند، ضرب می‌شوند: +۱۰٪ و بعد −۱۰٪ یعنی ۱٪ ضرر، نه صفر. به همین دلیل یک ضرر ۵۰٪ برای جبران به سود ۱۰۰٪ نیاز دارد؛ این عدم‌تقارن، قلب مدیریت ریسک است.',
    starter: 'def equity_curve(returns, start=1.0):\n    pass\n',
    tests: [
      { name: 'ترکیب درست', code: 'e = equity_curve([0.1, -0.1])\nassert abs(e[0] - 1.1) < 1e-9 and abs(e[1] - 0.99) < 1e-9' },
      { name: 'سرمایه‌ی اولیه', code: 'assert abs(equity_curve([0.5], start=200)[0] - 300) < 1e-9' },
      { name: 'بدون بازده', code: 'assert equity_curve([]) == []' },
    ],
    hints: ['value = start؛ در هر دور value *= (1 + r) و آن را append کنید.'],
    solution: 'def equity_curve(returns, start=1.0):\n    value = start\n    curve = []\n    for r in returns:\n        value *= 1 + r\n        curve.append(value)\n    return curve\n',
  },
  {
    id: 'fin-sma',
    track: 'finance',
    level: 2,
    skill_id: 'skl_py-comprehensions',
    domain_slug: 'python',
    title: 'میانگین متحرک ساده',
    description:
      'تابع `sma(prices, n)` میانگین متحرک ساده‌ی n‌روزه را برمی‌گرداند؛ لیستی هم‌طول با prices که برای n−1 خانه‌ی اول None دارد (هنوز داده‌ی کافی نیست).',
    concept:
      'گذاشتن None به‌جای عدد ساختگی یعنی «نمی‌دانم» را صادقانه نشان دادن؛ اگر آن خانه‌ها را با صفر پر کنید، استراتژی روی داده‌ی جعلی سیگنال می‌گیرد. این همان نگاه‌به‌آینده (look-ahead) و داده‌ی ناقص است که بک‌تست‌ها را خراب می‌کند.',
    starter: 'def sma(prices, n):\n    pass\n',
    tests: [
      { name: 'مقادیر درست', code: 'assert sma([1, 2, 3, 4, 5], 3) == [None, None, 2.0, 3.0, 4.0]' },
      { name: 'هم‌طول بودن', code: 'assert len(sma([1, 2, 3], 2)) == 3' },
      { name: 'n برابر یک', code: 'assert sma([4, 6], 1) == [4.0, 6.0]' },
    ],
    hints: ['برای i < n - 1 مقدار None بگذارید.', 'در غیر این صورت sum(prices[i - n + 1:i + 1]) / n'],
    solution:
      'def sma(prices, n):\n    out = []\n    for i in range(len(prices)):\n        if i < n - 1:\n            out.append(None)\n        else:\n            out.append(sum(prices[i - n + 1:i + 1]) / n)\n    return out\n',
  },
  {
    id: 'fin-drawdown',
    track: 'finance',
    level: 3,
    skill_id: 'skl_py-loops',
    domain_slug: 'python',
    title: 'بیشینه‌ی افت سرمایه (Max Drawdown)',
    description:
      'تابع `max_drawdown(equity)` بزرگ‌ترین افت از یک قله تا کف بعدی را به‌صورت عدد منفی برمی‌گرداند. مثلاً [100, 120, 90, 130] → −0.25 (از 120 به 90). اگر افتی نبود 0.0 برگرداند.',
    concept:
      'Drawdown نشان می‌دهد در بدترین حالت چقدر از اوج ضرر کرده‌اید؛ معیاری است که در عمل تعیین می‌کند آیا یک انسان استراتژی را ادامه می‌دهد یا وسط راه رهایش می‌کند. یک گذر روی داده با نگه‌داشتن «قله‌ی تا اینجا» کافی است: O(n).',
    starter: 'def max_drawdown(equity):\n    pass\n',
    tests: [
      { name: 'مثال اصلی', code: 'assert abs(max_drawdown([100, 120, 90, 130]) - (-0.25)) < 1e-9' },
      { name: 'بدون افت', code: 'assert max_drawdown([1, 2, 3]) == 0.0' },
      { name: 'دو افت', code: 'assert abs(max_drawdown([100, 80, 100, 50]) - (-0.5)) < 1e-9' },
    ],
    hints: ['peak = equity[0]؛ worst = 0.0', 'در هر دور peak = max(peak, v) و dd = v / peak - 1؛ worst = min(worst, dd)'],
    solution:
      'def max_drawdown(equity):\n    peak = equity[0]\n    worst = 0.0\n    for v in equity:\n        peak = max(peak, v)\n        worst = min(worst, v / peak - 1)\n    return worst\n',
  },
  {
    id: 'fin-volatility-sharpe',
    track: 'finance',
    level: 3,
    skill_id: 'skl_math-probability',
    domain_slug: 'mathematics-and-statistics',
    title: 'نوسان و نسبت شارپ',
    description:
      'دو تابع بنویسید: `volatility(returns)` انحراف معیار نمونه‌ای بازده‌ها (تقسیم بر n−1)، و `sharpe(returns, periods=252)` که نسبت شارپ سالانه را با نرخ بدون ریسک صفر برمی‌گرداند: میانگین / انحراف معیار × √periods.',
    concept:
      'شارپ «بازده به ازای هر واحد ریسک» است؛ دو استراتژی با سود یکسان، اگر یکی نوسان کمتری دارد، بهترند. ضرب در √252 از روزانه به سالانه می‌برد چون واریانس با زمان خطی رشد می‌کند و انحراف معیار با جذر زمان.',
    starter: 'import math\n\ndef volatility(returns):\n    pass\n\ndef sharpe(returns, periods=252):\n    pass\n',
    tests: [
      { name: 'نوسان', code: 'assert abs(volatility([0.01, -0.01, 0.01, -0.01]) - 0.0115470053837925) < 1e-9' },
      { name: 'شارپ', code: 'import math\nr = [0.02, 0.0, 0.01, 0.01]\nassert abs(sharpe(r, periods=1) - 0.01 / volatility(r)) < 1e-9' },
      { name: 'سالانه‌سازی', code: 'import math\nr = [0.02, 0.0, 0.01]\nassert abs(sharpe(r, 252) - sharpe(r, 1) * math.sqrt(252)) < 1e-9' },
    ],
    hints: ['m = sum(r) / n ؛ var = sum((x - m) ** 2 for x in r) / (n - 1)', 'sharpe = m / volatility(r) * math.sqrt(periods)'],
    solution:
      'import math\n\ndef volatility(returns):\n    n = len(returns)\n    m = sum(returns) / n\n    return math.sqrt(sum((x - m) ** 2 for x in returns) / (n - 1))\n\ndef sharpe(returns, periods=252):\n    m = sum(returns) / len(returns)\n    return m / volatility(returns) * math.sqrt(periods)\n',
  },
  {
    id: 'fin-position-size',
    track: 'finance',
    level: 3,
    skill_id: 'skl_py-functions',
    domain_slug: 'python',
    title: 'اندازه‌ی پوزیشن بر اساس ریسک',
    description:
      'تابع `position_size(capital, risk_pct, entry, stop)` تعداد واحدی را برمی‌گرداند که اگر قیمت به حد ضرر برسد، دقیقاً risk_pct درصد از سرمایه از دست برود. خروجی را به پایین گرد کنید (int). اگر entry برابر stop بود ValueError بدهد.',
    concept:
      'حرفه‌ای‌ها اول ریسک را تعیین می‌کنند، بعد اندازه را. ریسک هر واحد = |entry − stop|؛ مبلغ ریسک = capital × risk_pct / 100؛ اندازه = مبلغ ریسک ÷ ریسک هر واحد. این قانون ساده معامله‌گر را از نابودی با یک اشتباه حفظ می‌کند.',
    starter: 'def position_size(capital, risk_pct, entry, stop):\n    pass\n',
    tests: [
      { name: 'لانگ', code: 'assert position_size(10000, 1, 50, 48) == 50' },
      { name: 'شورت', code: 'assert position_size(10000, 2, 100, 104) == 50' },
      {
        name: 'حد ضرر نامعتبر',
        code: "try:\n    position_size(1000, 1, 10, 10)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: ['per_unit = abs(entry - stop)', 'int(capital * risk_pct / 100 / per_unit)'],
    solution:
      "def position_size(capital, risk_pct, entry, stop):\n    per_unit = abs(entry - stop)\n    if per_unit == 0:\n        raise ValueError('stop must differ from entry')\n    return int(capital * risk_pct / 100 / per_unit)\n",
  },
  {
    id: 'fin-crossover-signals',
    track: 'finance',
    level: 4,
    skill_id: 'skl_py-functions',
    domain_slug: 'python',
    title: 'سیگنال تقاطع میانگین‌ها',
    description:
      'تابع `crossover_signals(fast, slow)` دو لیست هم‌طول (ممکن است None داشته باشند) می‌گیرد و لیستی از پوزیشن‌ها برمی‌گرداند: 1 وقتی fast > slow، 0 در غیر این صورت یا وقتی یکی None است.',
    concept:
      'سیگنال باید فقط از داده‌ای ساخته شود که در آن لحظه وجود داشته. خانه‌های None یعنی «هنوز اندیکاتور آماده نیست» و پوزیشن صفر است. در مرحله‌ی بعد پوزیشن امروز روی بازده فردا اعمال می‌شود تا نگاه‌به‌آینده رخ ندهد.',
    starter: 'def crossover_signals(fast, slow):\n    pass\n',
    tests: [
      { name: 'سیگنال‌ها', code: 'assert crossover_signals([None, 2, 3, 1], [None, 1, 4, 0]) == [0, 1, 0, 1]' },
      { name: 'برابری', code: 'assert crossover_signals([2], [2]) == [0]' },
    ],
    hints: ['zip(fast, slow) را پیمایش کنید.', 'اگر f is None or s is None → 0'],
    solution:
      'def crossover_signals(fast, slow):\n    return [0 if f is None or s is None else (1 if f > s else 0) for f, s in zip(fast, slow)]\n',
  },
  {
    id: 'fin-backtest',
    track: 'finance',
    level: 5,
    skill_id: 'skl_py-testing',
    domain_slug: 'python',
    title: 'پروژه: بک‌تستر تقاطع میانگین‌ها',
    description:
      'تابع `backtest(prices, fast_n, slow_n, fee=0.0)` را بسازید که یک دیکشنری با کلیدهای "total_return"، "max_drawdown" و "trades" برمی‌گرداند. قواعد: پوزیشن روز t (۱ یا ۰ از تقاطع sma سریع و کند) روی بازده روز t+1 اعمال شود؛ هر بار پوزیشن عوض شود یک trade است و هزینه‌ی fee (کسری، مثل 0.001) از بازده همان روز کم شود. منحنی سرمایه از 1.0 شروع شود. تابع‌های sma و max_drawdown را خودتان در همین فایل تعریف کنید.',
    concept:
      'این پروژه همه‌ی قطعات را کنار هم می‌گذارد: اندیکاتور، سیگنال، اجرای بدون نگاه‌به‌آینده، هزینه‌ی معامله، و معیار ریسک. بیشتر بک‌تست‌های «فوق‌العاده» به خاطر نگاه‌به‌آینده یا نادیده‌گرفتن هزینه‌ها دروغ می‌گویند؛ تست‌های اینجا دقیقاً همین دو را می‌سنجند.',
    starter:
      'def sma(prices, n):\n    pass\n\ndef max_drawdown(equity):\n    pass\n\ndef backtest(prices, fast_n, slow_n, fee=0.0):\n    pass\n',
    tests: [
      {
        name: 'روند صعودی سود دارد',
        code: 'r = backtest([1, 2, 3, 4, 5, 6, 7, 8], 1, 2)\nassert r["total_return"] > 0 and r["trades"] == 1',
      },
      {
        name: 'بدون نگاه‌به‌آینده',
        code: 'r = backtest([10, 10, 10, 20], 1, 2)\nassert r["total_return"] == 0.0, "سیگنال روز آخر نباید سود همان روز را بگیرد"',
      },
      {
        name: 'هزینه‌ی معامله کم شود',
        code: 'a = backtest([1, 2, 3, 4, 5, 6], 1, 2, fee=0.0)\nb = backtest([1, 2, 3, 4, 5, 6], 1, 2, fee=0.01)\nassert b["total_return"] < a["total_return"]',
      },
      { name: 'کلیدهای خروجی', code: 'r = backtest([3, 2, 1], 1, 2)\nassert set(r) == {"total_return", "max_drawdown", "trades"} and r["max_drawdown"] <= 0' },
    ],
    hints: [
      'fast = sma(prices, fast_n) و slow = sma(prices, slow_n)؛ پوزیشن روز i = 1 اگر هر دو None نباشند و fast[i] > slow[i].',
      'برای i از 1 تا آخر: بازده بازار = prices[i] / prices[i-1] - 1 و بازده استراتژی = position[i-1] * بازده بازار.',
      'اگر position[i-1] با position[i-2] (یا 0 برای اولی) فرق داشت، trades += 1 و fee را کم کنید.',
    ],
    solution:
      'def sma(prices, n):\n    return [None if i < n - 1 else sum(prices[i - n + 1:i + 1]) / n for i in range(len(prices))]\n\ndef max_drawdown(equity):\n    peak, worst = equity[0], 0.0\n    for v in equity:\n        peak = max(peak, v)\n        worst = min(worst, v / peak - 1)\n    return worst\n\ndef backtest(prices, fast_n, slow_n, fee=0.0):\n    fast, slow = sma(prices, fast_n), sma(prices, slow_n)\n    pos = [1 if f is not None and s is not None and f > s else 0 for f, s in zip(fast, slow)]\n    equity, value, trades, prev = [1.0], 1.0, 0, 0\n    for i in range(1, len(prices)):\n        held = pos[i - 1]\n        r = held * (prices[i] / prices[i - 1] - 1)\n        if held != prev:\n            trades += 1\n            r -= fee\n        prev = held\n        value *= 1 + r\n        equity.append(value)\n    return {"total_return": value - 1, "max_drawdown": max_drawdown(equity), "trades": trades}\n',
  },
];
