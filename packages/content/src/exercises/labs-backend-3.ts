import type { Exercise } from './types.js';

/**
 * Labs for SQL, FastAPI, Node, API security and system design. Python standard library
 * only (sqlite3 for SQL), TypeScript for the Node labs; nothing touches the network.
 */
export const BACKEND_LABS_3: readonly Exercise[] = [
  {
    id: 'lab-sql-2', track: 'lab', course: 'sql', level: 2,
    skill_id: 'skl_databases-sql-select', domain_slug: 'databases',
    title: 'آزمایشگاه: فیلتر، ترتیب و صفحه‌بندی در یک کوئری',
    description:
      'تابع `search_products(rows, min_price, limit, offset)` را بنویسید. `rows` فهرستی از سه‌تایی‌های `(id, name, price)` است. تابع باید یک جدول موقت `products` بسازد، ردیف‌ها را در آن بریزد و سپس یک کوئری بزند که فقط کالاهای با `price >= min_price` را برگرداند، به ترتیب نزولی قیمت مرتب کند، در قیمت مساوی به ترتیب صعودی `id`، و در آخر `limit` و `offset` را اعمال کند. خروجی: فهرستی از سه‌تایی‌های `(id, name, price)` که `price` آن `float` است. مقدارها را همیشه با `?` پاس بدهید، نه با چسباندن رشته.',
    concept: 'صفحه‌بندی فقط `LIMIT` نیست: بدون یک ترتیب قطعی، دو صفحه می‌توانند یک ردیف را دوباره نشان بدهند یا ردیفی را جا بیندازند. برای همین همیشه `ORDER BY` را با یک ستون یکتا (مثل `id`) کامل کنید. `OFFSET` هم هزینه دارد: پایگاه داده باید همه‌ی ردیف‌های قبلی را بخواند و دور بریزد.',
    starter: 'import sqlite3\n\ndef search_products(rows, min_price, limit, offset):\n    pass\n',
    tests: [
      {
        name: 'فیلتر و ترتیب نزولی قیمت',
        code: "rows = [(1, 'a', 10), (2, 'b', 50), (3, 'c', 30)]\nassert search_products(rows, 20, 10, 0) == [(2, 'b', 50.0), (3, 'c', 30.0)]",
      },
      {
        name: 'صفحه‌ی دوم با limit و offset',
        code: "rows = [(1, 'a', 10), (2, 'b', 50), (3, 'c', 30)]\nassert search_products(rows, 0, 1, 1) == [(3, 'c', 30.0)]\nassert search_products(rows, 0, 2, 1) == [(3, 'c', 30.0), (1, 'a', 10.0)]",
      },
      {
        name: 'قیمت مساوی به ترتیب id می‌آید',
        code: "assert [r[0] for r in search_products([(2, 'b', 10), (1, 'a', 10)], 0, 10, 0)] == [1, 2]",
      },
      {
        name: 'آستانه‌ی قیمت شامل خود مقدار است',
        code: "assert search_products([(1, 'a', 10)], 10, 5, 0) == [(1, 'a', 10.0)]\nassert search_products([(1, 'a', 10)], 10.01, 5, 0) == []",
      },
      {
        name: 'ورودی خالی و offset بزرگ‌تر از تعداد',
        code: "assert search_products([], 0, 5, 0) == []\nassert search_products([(1, 'a', 10)], 0, 5, 9) == []",
      },
    ],
    hints: [
      'ORDER BY price DESC, id ASC LIMIT ? OFFSET ? — سه پارامتر آخر را در همان تاپل پاس بدهید.',
      'جدول را با CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL) بسازید و با executemany پر کنید.',
      'ستون REAL در sqlite عدد صحیح را هم به صورت 100.0 برمی‌گرداند؛ برای اطمینان در خروجی صریحاً float() بگذارید.',
    ],
    solution:
      "import sqlite3\n\ndef search_products(rows, min_price, limit, offset):\n    conn = sqlite3.connect(':memory:')\n    try:\n        conn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL)')\n        conn.executemany('INSERT INTO products VALUES (?, ?, ?)', rows)\n        found = conn.execute(\n            'SELECT id, name, price FROM products WHERE price >= ? '\n            'ORDER BY price DESC, id ASC LIMIT ? OFFSET ?',\n            (min_price, limit, offset),\n        ).fetchall()\n    finally:\n        conn.close()\n    return [(int(i), str(n), float(p)) for i, n, p in found]\n",
  },
  {
    id: 'lab-sql-3', track: 'lab', course: 'sql', level: 3,
    skill_id: 'skl_databases-joins-aggregation', domain_slug: 'databases',
    title: 'آزمایشگاه: LEFT JOIN تا دسته‌ی خالی هم در گزارش بیاید',
    description:
      'تابع `category_stats(categories, products)` را بنویسید. `categories` فهرستی از `(id, name)` و `products` فهرستی از `(id, category_id, price)` است. یک جدول برای هرکدام بسازید و با یک کوئری `LEFT JOIN` + `GROUP BY` گزارش بسازید: برای هر دسته، `(name, count, total)` که `count` تعداد کالاها (عدد صحیح) و `total` جمع قیمت‌ها (`float`، برای دسته‌ی خالی صفر) است. ترتیب: `total` نزولی، و در تساوی `name` صعودی. دسته‌ای که هیچ کالایی ندارد هم باید با `0` در خروجی باشد.',
    concept: '`INNER JOIN` ردیف‌های بی‌جفت را حذف می‌کند؛ برای گزارش «همه‌ی دسته‌ها، حتی خالی‌ها» باید `LEFT JOIN` بزنید. آن‌جا `COUNT(*)` اشتباه است چون ردیف ساختگیِ سمت راست را هم می‌شمارد و ۱ می‌دهد — `COUNT(p.id)` درست است. `SUM` هم روی هیچ ردیفی `NULL` می‌دهد، پس `COALESCE(..., 0)` لازم است.',
    starter: 'import sqlite3\n\ndef category_stats(categories, products):\n    pass\n',
    tests: [
      {
        name: 'دسته‌ی بدون کالا با صفر می‌آید',
        code: "assert category_stats([(1, 'a'), (2, 'b')], [(1, 1, 10)]) == [('a', 1, 10.0), ('b', 0, 0.0)]",
      },
      {
        name: 'شمارش و جمع چند کالا',
        code: "assert category_stats([(1, 'a')], [(1, 1, 10), (2, 1, 5)]) == [('a', 2, 15.0)]",
      },
      {
        name: 'تساوی جمع با ترتیب نام',
        code: "assert category_stats([(1, 'b'), (2, 'a')], [(1, 1, 5), (2, 2, 5)]) == [('a', 1, 5.0), ('b', 1, 5.0)]",
      },
      {
        name: 'ورودی خالی',
        code: 'assert category_stats([], []) == []',
      },
      {
        name: 'همه‌ی دسته‌ها خالی',
        code: "assert category_stats([(1, 'a'), (2, 'b')], []) == [('a', 0, 0.0), ('b', 0, 0.0)]",
      },
    ],
    hints: [
      'FROM categories c LEFT JOIN products p ON p.category_id = c.id',
      'COUNT(p.id) نه COUNT(*)، و COALESCE(SUM(p.price), 0) برای دسته‌ی خالی.',
      'ORDER BY total DESC, c.name ASC — در تساوی جمع، نام دسته ترتیب را قطعی می‌کند.',
    ],
    solution:
      "import sqlite3\n\ndef category_stats(categories, products):\n    conn = sqlite3.connect(':memory:')\n    try:\n        conn.execute('CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL)')\n        conn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, category_id INTEGER, price REAL NOT NULL)')\n        conn.executemany('INSERT INTO categories VALUES (?, ?)', categories)\n        conn.executemany('INSERT INTO products VALUES (?, ?, ?)', products)\n        rows = conn.execute(\n            'SELECT c.name, COUNT(p.id) AS n, COALESCE(SUM(p.price), 0) AS total '\n            'FROM categories c LEFT JOIN products p ON p.category_id = c.id '\n            'GROUP BY c.id ORDER BY total DESC, c.name ASC',\n        ).fetchall()\n    finally:\n        conn.close()\n    return [(str(name), int(n), float(total)) for name, n, total in rows]\n",
  },
  {
    id: 'lab-sql-4', track: 'lab', course: 'sql', level: 4,
    skill_id: 'skl_databases-transactions', domain_slug: 'databases',
    title: 'آزمایشگاه: انتقال وجه — تراکنش همه یا هیچ',
    description:
      'تابع `apply_transfers(conn, transfers)` را بنویسید. `conn` اتصال sqlite3 به جدولی به نام `accounts(id INTEGER PRIMARY KEY, balance REAL NOT NULL)` است که از قبل ساخته و پر شده. `transfers` فهرستی از سه‌تایی‌های `(from_id, to_id, amount)` است. همه‌ی انتقال‌ها باید در یک تراکنش اجرا شوند: اگر هر کدام نامعتبر بود (مقدار کوچک‌تر یا مساوی صفر، حساب مبدأ یا مقصد ناشناخته، موجودی ناکافی) کل تراکنش باید برگردد و هیچ موجودی‌ای تغییر نکند. خروجی: `None` اگر همه موفق بودند، وگرنه شاخص صفرپایه‌ی اولین انتقال نامعتبر.',
    concept: 'تراکنش یعنی «همه یا هیچ». اگر انتقال اول انجام شود و انتقال دوم شکست بخورد، بدون `rollback` پول از یک حساب کم شده و به هیچ‌جا نرفته. در پایتون `with conn:` این را تضمین می‌کند: خروج با استثنا، خودکار `rollback` می‌کند. نکته‌ی مهم دیگر اینکه اعتبارسنجی باید پیش از تغییر انجام شود تا حتی لازم نباشد به برگشت فکر کنیم — ولی تراکنش را باز هم می‌خواهیم، چون در دنیای واقعی ممکن است خطا وسط راه برسد.',
    starter: 'def apply_transfers(conn, transfers):\n    pass\n',
    tests: [
      {
        name: 'انتقال موفق موجودی‌ها را جابه‌جا می‌کند',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL)')\nc.executemany('INSERT INTO accounts VALUES (?, ?)', [(1, 100), (2, 0)])\nc.commit()\nassert apply_transfers(c, [(1, 2, 30)]) is None\nassert c.execute('SELECT balance FROM accounts WHERE id = 1').fetchone() == (70.0,)\nassert c.execute('SELECT balance FROM accounts WHERE id = 2').fetchone() == (30.0,)",
      },
      {
        name: 'شکست در انتقال دوم، انتقال اول را هم برمی‌گرداند',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL)')\nc.executemany('INSERT INTO accounts VALUES (?, ?)', [(1, 100), (2, 0)])\nc.commit()\nassert apply_transfers(c, [(1, 2, 30), (2, 1, 500)]) == 1\nassert c.execute('SELECT balance FROM accounts WHERE id = 1').fetchone() == (100.0,)\nassert c.execute('SELECT balance FROM accounts WHERE id = 2').fetchone() == (0.0,)",
      },
      {
        name: 'حساب ناشناخته',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL)')\nc.execute('INSERT INTO accounts VALUES (1, 10)')\nc.commit()\nassert apply_transfers(c, [(1, 99, 5)]) == 0\nassert c.execute('SELECT balance FROM accounts WHERE id = 1').fetchone() == (10.0,)",
      },
      {
        name: 'مقدار صفر یا منفی',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL)')\nc.executemany('INSERT INTO accounts VALUES (?, ?)', [(1, 10), (2, 10)])\nc.commit()\nassert apply_transfers(c, [(1, 2, 0), (1, 2, 1)]) == 0\nassert apply_transfers(c, [(1, 2, -5)]) == 0\nassert c.execute('SELECT balance FROM accounts WHERE id = 1').fetchone() == (10.0,)",
      },
      {
        name: 'فهرست خالی هیچ کاری نمی‌کند',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL NOT NULL)')\nc.execute('INSERT INTO accounts VALUES (1, 10)')\nc.commit()\nassert apply_transfers(c, []) is None\nassert c.execute('SELECT balance FROM accounts WHERE id = 1').fetchone() == (10.0,)",
      },
    ],
    hints: [
      'یک استثنای اختصاصی بسازید که شاخص انتقال را با خودش حمل کند؛ بعد از تراکنش آن را بگیرید و شاخص را برگردانید.',
      'کل حلقه را داخل with conn: بگذارید؛ با خروج غیرعادی، sqlite خودش rollback می‌کند.',
      'موجودی را پیش از به‌روزرسانی بخوانید و اگر کمتر از amount بود، همان‌جا استثنا بدهید.',
    ],
    solution:
      "class TransferError(Exception):\n    def __init__(self, index):\n        super().__init__('transfer rejected')\n        self.index = index\n\n\ndef apply_transfers(conn, transfers):\n    try:\n        with conn:\n            for index, (source, target, amount) in enumerate(transfers):\n                if amount <= 0:\n                    raise TransferError(index)\n                row = conn.execute('SELECT balance FROM accounts WHERE id = ?', (source,)).fetchone()\n                if row is None:\n                    raise TransferError(index)\n                if conn.execute('SELECT 1 FROM accounts WHERE id = ?', (target,)).fetchone() is None:\n                    raise TransferError(index)\n                if row[0] < amount:\n                    raise TransferError(index)\n                conn.execute('UPDATE accounts SET balance = balance - ? WHERE id = ?', (amount, source))\n                conn.execute('UPDATE accounts SET balance = balance + ? WHERE id = ?', (amount, target))\n    except TransferError as error:\n        return error.index\n    return None\n",
  },
  {
    id: 'lab-sql-5', track: 'lab', course: 'sql', level: 5,
    skill_id: 'skl_databases-sql-select', domain_slug: 'databases',
    title: 'آزمایشگاه: تابع پنجره — بهترین حقوق هر دپارتمان',
    description:
      'تابع `top_per_department(employees)` را بنویسید. `employees` فهرستی از چهارتایی‌های `(id, name, dept, salary)` است. با یک تابع پنجره (`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`) بالاترین حقوق هر دپارتمان را پیدا کنید و خروجی `(dept, name, salary)` بدهید که `salary` آن `float` است، مرتب‌شده بر اساس `dept` صعودی. در تساوی حقوق، کسی که `id` کوچک‌تری دارد برنده است. هر دپارتمان دقیقاً یک ردیف در خروجی دارد.',
    concept: 'تابع پنجره یک محاسبه‌ی تجمیعی می‌سازد که برخلاف `GROUP BY` ردیف‌ها را له نمی‌کند: هر ردیف می‌تواند رتبه، جمع تجمعی یا میانگین گروه خودش را کنار داشته باشد. الگوی استاندارد «n تا از هر گروه» این است: در زیرپرس‌وجو رتبه بساز، بیرون فقط رتبه‌ی ۱ را نگه دار. `ORDER BY` داخل پنجره تعیین می‌کند چه کسی اول است، پس برای نتیجه‌ی قطعی باید ستون یکتا را هم اضافه کنید.',
    starter: 'import sqlite3\n\ndef top_per_department(employees):\n    pass\n',
    tests: [
      {
        name: 'بالاترین حقوق هر دپارتمان',
        code: "rows = [(1, 'x', 'a', 50), (2, 'y', 'a', 20), (3, 'z', 'b', 30)]\nassert top_per_department(rows) == [('a', 'x', 50.0), ('b', 'z', 30.0)]",
      },
      {
        name: 'تساوی حقوق با id کوچک‌تر',
        code: "assert top_per_department([(2, 'y', 'd', 10), (1, 'x', 'd', 10)]) == [('d', 'x', 10.0)]",
      },
      {
        name: 'دپارتمان تک‌نفره',
        code: "assert top_per_department([(7, 'solo', 'q', 1)]) == [('q', 'solo', 1.0)]",
      },
      {
        name: 'ترتیب دپارتمان‌ها الفبایی است',
        code: "rows = [(1, 'a', 'c', 1), (2, 'b', 'a', 1), (3, 'c', 'b', 1)]\nassert [r[0] for r in top_per_department(rows)] == ['a', 'b', 'c']",
      },
      {
        name: 'ورودی خالی',
        code: 'assert top_per_department([]) == []',
      },
    ],
    hints: [
      'SELECT dept, name, salary, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id ASC) AS rn FROM employees',
      'کل کوئری را در یک زیرپرس‌وجو بپیچید و بیرون آن WHERE rn = 1 بگذارید.',
      'ORDER BY نهایی روی dept است، نه روی حقوق — ترتیب پنجره فقط رتبه‌دادن را تعیین می‌کند.',
    ],
    solution:
      "import sqlite3\n\ndef top_per_department(employees):\n    conn = sqlite3.connect(':memory:')\n    try:\n        conn.execute('CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept TEXT NOT NULL, salary REAL NOT NULL)')\n        conn.executemany('INSERT INTO employees VALUES (?, ?, ?, ?)', employees)\n        rows = conn.execute(\n            'SELECT dept, name, salary FROM ('\n            '  SELECT dept, name, salary, '\n            '         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id ASC) AS rn '\n            '  FROM employees'\n            ') WHERE rn = 1 ORDER BY dept ASC',\n        ).fetchall()\n    finally:\n        conn.close()\n    return [(str(dept), str(name), float(salary)) for dept, name, salary in rows]\n",
  },
  {
    id: 'lab-fastapi-2', track: 'lab', course: 'fastapi', level: 2,
    skill_id: 'skl_backend-and-api-rest-design', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: مسیریابی — پارامتر مسیر، ۴۰۴ و ۴۰۵',
    description:
      'تابع `handle(routes, method, path, query=None)` را بنویسید. `routes` فهرستی از سه‌تایی‌های `(method, template, name)` است، مثل `(\'GET\', \'/courses/{id}\', \'get_course\')`. مسیر درخواست را بخش‌بخش (با `/`) با قالب هر مسیر مقایسه کنید: بخش‌هایی مثل `{id}` پارامتر مسیر هستند و مقدارشان (به‌صورت رشته) در دیکشنری پارامترها می‌نشیند. اگر مسیری با همان تعداد بخش و همان متد پیدا شد، خروجی `(\'ok\', name, params)` باشد که `params` پارامترهای مسیر به‌علاوه‌ی `query` است (پارامتر مسیر بر `query` مقدم است). اگر مسیر وجود داشت ولی متد نه، `(\'405\', None, {\'allow\': [متدهای مجاز مرتب‌شده]})`. اگر هیچ مسیری با آن شکل نبود، `(\'404\', None, {})`.',
    concept: 'تفکیک ۴۰۴ از ۴۰۵ چیزی است که کلاینت را از سردرگمی نجات می‌دهد: ۴۰۴ یعنی «این نشانی را نمی‌شناسم»، ۴۰۵ یعنی «می‌شناسم، ولی این متد را قبول نمی‌کنم» و باید هدر `Allow` را بدهد. FastAPI همین کار را با ترتیب ثبت مسیرها انجام می‌دهد؛ نکته‌ی ظریف این است که تطابق بر اساس تعداد بخش‌ها و ترتیب ثبت است، پس `/courses/{id}` نباید `/courses/new` را ببلعد اگر مسیر ثابت اول ثبت شده باشد.',
    starter: 'def handle(routes, method, path, query=None):\n    pass\n',
    tests: [
      {
        name: 'مسیر ثابت',
        code: "routes = [('GET', '/health', 'health')]\nassert handle(routes, 'GET', '/health') == ('ok', 'health', {})",
      },
      {
        name: 'پارامتر مسیر استخراج می‌شود',
        code: "routes = [('GET', '/courses/{id}', 'get_course')]\nassert handle(routes, 'GET', '/courses/7') == ('ok', 'get_course', {'id': '7'})",
      },
      {
        name: 'پارامتر مسیر و پرس‌وجو با هم می‌آیند',
        code: "routes = [('GET', '/courses/{id}', 'get_course')]\nout = handle(routes, 'GET', '/courses/7', {'page': '2'})\nassert out == ('ok', 'get_course', {'page': '2', 'id': '7'})",
      },
      {
        name: 'متد نادرست ۴۰۵ با فهرست مجاز',
        code: "routes = [('POST', '/courses', 'create')]\nassert handle(routes, 'GET', '/courses') == ('405', None, {'allow': ['POST']})",
      },
      {
        name: 'مسیر ناشناخته یا طول متفاوت ۴۰۴ است',
        code: "routes = [('GET', '/health', 'health')]\nassert handle(routes, 'GET', '/nope/x') == ('404', None, {})\nassert handle(routes, 'GET', '/health/extra') == ('404', None, {})",
      },
    ],
    hints: [
      'path و template را با split(\'/\') بشکنید و بخش‌های خالی را دور بریزید؛ طول‌های نابرابر یعنی تطابق ندارد.',
      'در حین مقایسه، پارامترها را جمع کنید و متدهای هم‌شکل را در یک فهرست نگه دارید تا در پایان ۴۰۵ را بسازید.',
      'allow را با sorted() بدهید تا خروجی قطعی باشد.',
    ],
    solution:
      "def _segments(value):\n    return [part for part in value.split('/') if part != '']\n\n\ndef handle(routes, method, path, query=None):\n    parts = _segments(path)\n    allowed = []\n    for route_method, template, name in routes:\n        segments = _segments(template)\n        if len(segments) != len(parts):\n            continue\n        params = {}\n        matched = True\n        for segment, value in zip(segments, parts):\n            if segment.startswith('{') and segment.endswith('}'):\n                params[segment[1:-1]] = value\n            elif segment != value:\n                matched = False\n                break\n        if not matched:\n            continue\n        if route_method == method:\n            merged = dict(query or {})\n            merged.update(params)\n            return ('ok', name, merged)\n        allowed.append(route_method)\n    if allowed:\n        return ('405', None, {'allow': sorted(allowed)})\n    return ('404', None, {})\n",
  },
  {
    id: 'lab-fastapi-3', track: 'lab', course: 'fastapi', level: 3,
    skill_id: 'skl_backend-and-api-validation-errors', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: اعتبارسنجی بدنه‌ی تودرتو با مسیر فیلد',
    description:
      'تابع `create_order(body)` را بنویسید که یک بدنه‌ی JSON را مثل مدل Pydantic اعتبارسنجی کند و `(data, errors)` برگرداند. قواعد: `customer_id` باید عدد صحیح مثبت باشد (رشته و `True`/`False` پذیرفته نمی‌شوند). `items` باید فهرست غیرخالی باشد و هر عضو آن: `sku` رشته‌ی غیرخالی، `qty` عدد صحیح بین ۱ تا ۹۹، `price` عدد بزرگ‌تر یا مساوی صفر. اگر خطایی بود `data` باید `None` و `errors` فهرستی از دیکشنری‌های `{\'field\': مسیر فیلد, \'message\': متن فارسی}` باشد؛ مسیر فیلدهای تودرتو به شکل `items[1].qty` است. اگر همه‌چیز درست بود `data` باید `{\'customer_id\': int, \'items\': [...], \'total\': float}` باشد که `total` جمع `qty * price` است و `errors` خالی.',
    concept: 'خطای اعتبارسنجی باید بگوید «کدام فیلد» و «چرا»؛ پیام کلی «درخواست نامعتبر است» کلاینت را در تاریکی می‌گذارد. مسیر فیلد (`items[1].qty`) همان قراردادی است که FastAPI و Pydantic برمی‌گردانند و کلاینت با آن می‌تواند خطا را کنار همان کادر فرم نشان بدهد. اعتبارسنجی را پیش از هر کار دیگری انجام دهید تا منطق کسب‌وکار هرگز داده‌ی نیمه‌معتبر نبیند.',
    starter: 'def create_order(body):\n    pass\n',
    tests: [
      {
        name: 'بدنه‌ی معتبر با جمع درست',
        code: "body = {'customer_id': 3, 'items': [{'sku': 'a', 'qty': 2, 'price': 10}, {'sku': 'b', 'qty': 1, 'price': 2.5}]}\ndata, errors = create_order(body)\nassert errors == []\nassert data['customer_id'] == 3 and len(data['items']) == 2\nassert data['total'] == 22.5",
      },
      {
        name: 'فیلدهای اجباری غایب',
        code: "data, errors = create_order({})\nassert data is None\nfields = [e['field'] for e in errors]\nassert 'customer_id' in fields and 'items' in fields\nassert all(e['message'] for e in errors)",
      },
      {
        name: 'خطای تودرتو مسیر کامل می‌دهد',
        code: "body = {'customer_id': 1, 'items': [{'sku': 'a', 'qty': 2, 'price': 1}, {'sku': 'b', 'qty': 100, 'price': 1}]}\ndata, errors = create_order(body)\nassert data is None\nassert [e['field'] for e in errors] == ['items[1].qty']",
      },
      {
        name: 'مرزهای qty و price',
        code: "_, errors = create_order({'customer_id': 1, 'items': [{'sku': 'a', 'qty': 0, 'price': -1}]})\nassert sorted(e['field'] for e in errors) == ['items[0].price', 'items[0].qty']\ndata, errors = create_order({'customer_id': 1, 'items': [{'sku': 'a', 'qty': 99, 'price': 0}]})\nassert errors == [] and data['total'] == 0",
      },
      {
        name: 'sku خالی و items خالی',
        code: "_, errors = create_order({'customer_id': 1, 'items': [{'sku': '', 'qty': 1, 'price': 1}]})\nassert [e['field'] for e in errors] == ['items[0].sku']\n_, errors = create_order({'customer_id': 1, 'items': []})\nassert [e['field'] for e in errors] == ['items']",
      },
      {
        name: 'نوع اشتباه پذیرفته نمی‌شود',
        code: "_, errors = create_order({'customer_id': '3', 'items': [{'sku': 'a', 'qty': 1, 'price': 1}]})\nassert [e['field'] for e in errors] == ['customer_id']\ndata, _ = create_order({'customer_id': True, 'items': [{'sku': 'a', 'qty': 1, 'price': 1}]})\nassert data is None",
      },
    ],
    hints: [
      'یک فهرست errors بسازید و هر جا قاعده‌ای شکست، به آن اضافه کنید؛ در پایان اگر خالی نبود (None, errors) برگردانید.',
      'برای تشخیص بول از عدد: isinstance(value, bool) را جداگانه بررسی کنید، چون در پایتون bool زیرنوع int است.',
      'مسیر فیلد تودرتو را با f\'items[{index}].qty\' بسازید.',
    ],
    solution:
      "def _is_int(value):\n    return isinstance(value, int) and not isinstance(value, bool)\n\n\ndef create_order(body):\n    errors = []\n    customer_id = body.get('customer_id') if isinstance(body, dict) else None\n    if not _is_int(customer_id) or customer_id <= 0:\n        errors.append({'field': 'customer_id', 'message': 'شناسه‌ی مشتری باید عدد صحیح مثبت باشد'})\n\n    items = body.get('items') if isinstance(body, dict) else None\n    normalized = []\n    if not isinstance(items, list) or len(items) == 0:\n        errors.append({'field': 'items', 'message': 'سفارش باید حداقل یک قلم داشته باشد'})\n    else:\n        for index, item in enumerate(items):\n            prefix = f'items[{index}]'\n            if not isinstance(item, dict):\n                errors.append({'field': prefix, 'message': 'هر قلم باید یک شیء باشد'})\n                continue\n            sku = item.get('sku')\n            if not isinstance(sku, str) or sku.strip() == '':\n                errors.append({'field': prefix + '.sku', 'message': 'کد کالا لازم است'})\n            qty = item.get('qty')\n            if not _is_int(qty) or qty < 1 or qty > 99:\n                errors.append({'field': prefix + '.qty', 'message': 'تعداد باید بین ۱ و ۹۹ باشد'})\n            price = item.get('price')\n            if not isinstance(price, (int, float)) or isinstance(price, bool) or price < 0:\n                errors.append({'field': prefix + '.price', 'message': 'قیمت باید عددی نامنفی باشد'})\n            if not errors:\n                normalized.append({'sku': sku, 'qty': qty, 'price': float(price)})\n\n    if errors:\n        return None, errors\n    total = sum(row['qty'] * row['price'] for row in normalized)\n    return {'customer_id': customer_id, 'items': normalized, 'total': float(total)}, []\n",
  },
  {
    id: 'lab-fastapi-4', track: 'lab', course: 'fastapi', level: 4,
    skill_id: 'skl_backend-and-api-data-layer', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: وابستگی با yield — آزادسازی همیشه انجام می‌شود',
    description:
      'در FastAPI وابستگی‌ای که `yield` دارد، بعد از پاسخ هم اجرا می‌شود. تابع `run_with_dependency(resource, work)` را بنویسید که همین چرخه را شبیه‌سازی کند. `resource` شیئی است با متدهای `open`، `commit`، `rollback` و `close` که هر کدام نام خود را به `resource.log` اضافه می‌کنند. ترتیب کار: `open`، سپس `work(resource)`، و اگر بی‌خطا تمام شد `commit`؛ اگر خطا داد `rollback` و بعد همان خطا را بالا بفرستید. در هر حالت، در پایان `close` باید صدا زده شود — حتی وقتی `rollback` خودش خطا می‌دهد. خروجی: `(result, log)` که `log` همان فهرست رویدادهاست.',
    concept: 'وابستگی `yield` یک `try/finally` است که فریم‌ورک برای شما مدیریت می‌کند. اگر پاک‌سازی را در `finally` نگذارید، یک خطای وسط کار اتصال پایگاه داده را باز می‌گذارد و بعد از چند دقیقه استخر اتصال تمام می‌شود — خطایی که هیچ‌وقت در تست مسیر خوش‌بینانه دیده نمی‌شود. `rollback` هم مثل `close` پاک‌سازی است، نه بخشی از منطق موفقیت.',
    starter: 'def run_with_dependency(resource, work):\n    pass\n',
    tests: [
      {
        name: 'مسیر موفق: open، commit، close',
        code: "class Fake:\n    def __init__(self):\n        self.log = []\n    def open(self): self.log.append('open')\n    def commit(self): self.log.append('commit')\n    def rollback(self): self.log.append('rollback')\n    def close(self): self.log.append('close')\nf = Fake()\nresult, log = run_with_dependency(f, lambda r: 'ok')\nassert result == 'ok'\nassert log == ['open', 'commit', 'close']",
      },
      {
        name: 'خطا: rollback پیش از close و بالا رفتن خطا',
        code: "class Fake:\n    def __init__(self):\n        self.log = []\n    def open(self): self.log.append('open')\n    def commit(self): self.log.append('commit')\n    def rollback(self): self.log.append('rollback')\n    def close(self): self.log.append('close')\nf = Fake()\ndef boom(r):\n    raise RuntimeError('x')\ntry:\n    run_with_dependency(f, boom)\n    raise AssertionError('خطا باید بالا بیاید')\nexcept RuntimeError:\n    pass\nassert f.log == ['open', 'rollback', 'close']",
      },
      {
        name: 'commit روی خطا صدا زده نمی‌شود',
        code: "class Fake:\n    def __init__(self):\n        self.log = []\n    def open(self): self.log.append('open')\n    def commit(self): self.log.append('commit')\n    def rollback(self): self.log.append('rollback')\n    def close(self): self.log.append('close')\nf = Fake()\ndef boom(r):\n    raise ValueError('x')\ntry:\n    run_with_dependency(f, boom)\nexcept ValueError:\n    pass\nassert 'commit' not in f.log",
      },
      {
        name: 'close حتی وقتی rollback خطا می‌دهد',
        code: "class Fake:\n    def __init__(self):\n        self.log = []\n    def open(self): self.log.append('open')\n    def commit(self): self.log.append('commit')\n    def rollback(self):\n        self.log.append('rollback')\n        raise RuntimeError('rollback failed')\n    def close(self): self.log.append('close')\nf = Fake()\ndef boom(r):\n    raise ValueError('x')\ntry:\n    run_with_dependency(f, boom)\nexcept Exception:\n    pass\nassert f.log == ['open', 'rollback', 'close']",
      },
      {
        name: 'مقدار برگشتی دست‌نخورده می‌رسد',
        code: "class Fake:\n    def __init__(self):\n        self.log = []\n    def open(self): self.log.append('open')\n    def commit(self): self.log.append('commit')\n    def rollback(self): self.log.append('rollback')\n    def close(self): self.log.append('close')\nf = Fake()\nresult, _ = run_with_dependency(f, lambda r: {'id': 1})\nassert result == {'id': 1}",
      },
    ],
    hints: [
      'ساختار: resource.open() بیرون از try؛ بعد try/except/finally.',
      'در except ابتدا rollback و بعد raise؛ در finally فقط close — همان‌جا که تضمین می‌شود حتی با خطای rollback هم اجرا شود.',
      'فهرست log را با list(resource.log) برگردانید تا خروجی به شیء زنده وابسته نباشد.',
    ],
    solution:
      "def run_with_dependency(resource, work):\n    resource.open()\n    try:\n        result = work(resource)\n        resource.commit()\n    except BaseException:\n        resource.rollback()\n        raise\n    finally:\n        resource.close()\n    return result, list(resource.log)\n",
  },
  {
    id: 'lab-fastapi-5', track: 'lab', course: 'fastapi', level: 5,
    skill_id: 'skl_backend-and-api-authentication-authorisation', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: وابستگی احراز هویت با اسکوپ',
    description:
      'تابع `authenticate(header, tokens, required_scopes, now)` را بنویسید و کلاس خطای `AuthError(status, detail)` را طوری تعریف کنید که ویژگی `status` داشته باشد. `header` مقدار هدر `Authorization` است (یا `None`)، `tokens` دیکشنری توکن به `{\'user\': str, \'scopes\': list, \'expires_at\': int}`، و `now` زمان فعلی به ثانیه. قواعد: هدر غایب یا ناموجود، هدری که با `Bearer ` شروع نشود، توکن ناشناخته، و توکنی که `now >= expires_at` دارد → `AuthError(401)`. اگر توکن معتبر بود ولی یکی از `required_scopes` را نداشت → `AuthError(403)`. در موفقیت خروجی `{\'user\': ..., \'scopes\': ...}` است (همان مقادیر ذخیره‌شده).',
    concept: 'احراز هویت (کی هستی؟) و مجوزدهی (چه اجازه‌ای داری؟) دو تصمیم جدا هستند و کد وضعیتشان هم متفاوت است: ۴۰۱ یعنی «دوباره وارد شو»، ۴۰۳ یعنی «وارد شده‌ای، ولی این کار از عهده‌ات خارج است». قاطی کردن این دو، کلاینت را وادار می‌کند برای خطای مجوز هم فرم ورود نشان بدهد. بررسی انقضا باید پیش از بررسی اسکوپ باشد تا توکن مرده اصلاً وارد منطق مجوز نشود.',
    starter: 'class AuthError(Exception):\n    pass\n\n\ndef authenticate(header, tokens, required_scopes, now):\n    pass\n',
    tests: [
      {
        name: 'توکن معتبر و اسکوپ کافی',
        code: "tokens = {'t1': {'user': 'u1', 'scopes': ['read'], 'expires_at': 100}}\nassert authenticate('Bearer t1', tokens, ['read'], 50) == {'user': 'u1', 'scopes': ['read']}",
      },
      {
        name: 'هدر غایب یا بدون Bearer',
        code: "tokens = {'t1': {'user': 'u1', 'scopes': ['read'], 'expires_at': 100}}\nfor header in (None, '', 't1', 'Basic t1'):\n    try:\n        authenticate(header, tokens, [], 50)\n        raise AssertionError('باید AuthError بدهد')\n    except AuthError as error:\n        assert error.status == 401",
      },
      {
        name: 'توکن ناشناخته و منقضی',
        code: "tokens = {'t1': {'user': 'u1', 'scopes': ['read'], 'expires_at': 100}}\nfor header, now in (('Bearer nope', 1), ('Bearer t1', 100), ('Bearer t1', 101)):\n    try:\n        authenticate(header, tokens, ['read'], now)\n        raise AssertionError('باید AuthError بدهد')\n    except AuthError as error:\n        assert error.status == 401",
      },
      {
        name: 'اسکوپ ناکافی ۴۰۳ است نه ۴۰۱',
        code: "tokens = {'t1': {'user': 'u1', 'scopes': ['read'], 'expires_at': 100}}\ntry:\n    authenticate('Bearer t1', tokens, ['write'], 50)\n    raise AssertionError('باید AuthError بدهد')\nexcept AuthError as error:\n    assert error.status == 403",
      },
      {
        name: 'همه‌ی اسکوپ‌های لازم بررسی می‌شوند',
        code: "tokens = {'t1': {'user': 'u1', 'scopes': ['read', 'write'], 'expires_at': 100}}\nassert authenticate('Bearer t1', tokens, ['read', 'write'], 50)['user'] == 'u1'\ntry:\n    authenticate('Bearer t1', tokens, ['read', 'admin'], 50)\n    raise AssertionError('باید AuthError بدهد')\nexcept AuthError as error:\n    assert error.status == 403",
      },
    ],
    hints: [
      'اول هدر را نرمال کنید (strip)، بعد startswith(\'Bearer \') را بررسی کنید و توکن را با [7:] جدا کنید.',
      'همه‌ی حالت‌های ۴۰۱ را پیش از هر نگاه به اسکوپ‌ها جمع کنید تا ترتیب تصمیم روشن بماند.',
      'کلاس AuthError باید __init__(self, status, detail) داشته باشد و status را روی خودش نگه دارد.',
    ],
    solution:
      "class AuthError(Exception):\n    def __init__(self, status, detail):\n        super().__init__(detail)\n        self.status = status\n        self.detail = detail\n\n\ndef authenticate(header, tokens, required_scopes, now):\n    if not isinstance(header, str):\n        raise AuthError(401, 'missing credentials')\n    header = header.strip()\n    if not header.startswith('Bearer '):\n        raise AuthError(401, 'missing credentials')\n    token = header[len('Bearer '):].strip()\n    record = tokens.get(token)\n    if record is None:\n        raise AuthError(401, 'unknown token')\n    if now >= record['expires_at']:\n        raise AuthError(401, 'token expired')\n    granted = set(record['scopes'])\n    for scope in required_scopes:\n        if scope not in granted:\n            raise AuthError(403, 'missing scope')\n    return {'user': record['user'], 'scopes': record['scopes']}\n",
  },
  {
    id: 'lab-nodejs-2', track: 'lab', course: 'nodejs', level: 2, language: 'typescript',
    skill_id: 'skl_backend-and-api-reliability', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: ترتیب اجرا در حلقه‌ی رویداد',
    description:
      'در Node یک اسکریپت می‌تواند چهار نوع کار داشته باشد و ترتیبشان همیشه یکسان است. تابع `runOrder(entries)` را بنویسید که `entries` را بگیرد و برچسب‌ها را به ترتیب واقعی اجرا برگرداند. هر عضو `{ kind, label, delay? }` است و `kind` یکی از `\'sync\'`، `\'nextTick\'`، `\'micro\'` یا `\'timer\'`. ترتیب: اول کارهای همگام (به ترتیب ورودی)، بعد صف `nextTick`، بعد میکروتسک‌ها (پرامیس‌ها)، و آخر تایمرها. تایمرها بر اساس `delay` صعودی اجرا می‌شوند و در تأخیر مساوی ترتیب ثبت‌شان حفظ می‌شود. خروجی فهرستی از `label`هاست.',
    concept: 'حلقه‌ی رویداد Node یک صف ندارد، چند صف دارد: `process.nextTick` پیش از پرامیس‌ها خالی می‌شود، و تایمرها فقط در فاز بعدیِ حلقه اجرا می‌شوند. همین توضیح می‌دهد چرا یک `await` کوچک می‌تواند ترتیب کارها را عوض کند و چرا `setTimeout(fn, 0)` هرگز «همین حالا» نیست. `Array.prototype.sort` در Node پایدار است، پس در تأخیر مساوی ترتیب ثبت تایمرها حفظ می‌شود.',
    starter: 'export function runOrder(entries) {\n  return [];\n}\n',
    tests: [
      {
        name: 'ترتیب sync و nextTick و micro و timer',
        code: "const entries = [\n  { kind: 'timer', label: 't' },\n  { kind: 'micro', label: 'm' },\n  { kind: 'nextTick', label: 'n' },\n  { kind: 'sync', label: 's' },\n];\nassert.deepEqual(sol.runOrder(entries), ['s', 'n', 'm', 't']);",
      },
      {
        name: 'کارهای همگام ترتیب ورودی را نگه می‌دارند',
        code: "const entries = [\n  { kind: 'sync', label: 'a' },\n  { kind: 'timer', label: 'z' },\n  { kind: 'sync', label: 'b' },\n];\nassert.deepEqual(sol.runOrder(entries), ['a', 'b', 'z']);",
      },
      {
        name: 'تایمرها با تأخیر صعودی',
        code: "const entries = [\n  { kind: 'timer', label: 'slow', delay: 50 },\n  { kind: 'timer', label: 'fast', delay: 0 },\n  { kind: 'timer', label: 'mid', delay: 10 },\n];\nassert.deepEqual(sol.runOrder(entries), ['fast', 'mid', 'slow']);",
      },
      {
        name: 'تأخیر مساوی ترتیب ثبت را حفظ می‌کند',
        code: "const entries = [\n  { kind: 'timer', label: 'first', delay: 5 },\n  { kind: 'timer', label: 'second', delay: 5 },\n  { kind: 'timer', label: 'third' },\n];\nassert.deepEqual(sol.runOrder(entries), ['third', 'first', 'second']);",
      },
      {
        name: 'فهرست خالی',
        code: 'assert.deepEqual(sol.runOrder([]), []);',
      },
    ],
    hints: [
      'چهار فهرست جدا بسازید و در پایان به همان ترتیبِ صف‌ها به هم بچسبانید.',
      'برای تایمرها یک کپی بگیرید و با sort روی (a.delay ?? 0) - (b.delay ?? 0) مرتب کنید؛ sort در Node پایدار است.',
      'مقدار پیش‌فرض delay صفر است، پس تایمری که delay ندارد از همه زودتر است.',
    ],
    solution:
      "export function runOrder(entries) {\n  const byKind = (kind) => entries.filter((entry) => entry.kind === kind).map((entry) => entry.label);\n  const timers = entries\n    .filter((entry) => entry.kind === 'timer')\n    .sort((a, b) => (a.delay ?? 0) - (b.delay ?? 0))\n    .map((entry) => entry.label);\n  return [...byKind('sync'), ...byKind('nextTick'), ...byKind('micro'), ...timers];\n}\n",
  },
  {
    id: 'lab-nodejs-3', track: 'lab', course: 'nodejs', level: 3, language: 'typescript',
    skill_id: 'skl_backend-and-api-rest-design', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: مسیر فایل و رشته‌ی پرس‌وجو',
    description:
      'دو تابع بنویسید. `resolveStatic(root, requestPath)` مسیر درخواستی یک سرور فایل ایستا را به مسیر واقعی روی دیسک تبدیل کند: ابتدا `decodeURIComponent`، بعد اگر کاراکتر تهی (`\\0`) داشت `{ ok: false, status: 400 }`، بعد مسیر را نرمال کنید و اگر از `root` بیرون زد `{ ok: false, status: 403 }`، وگرنه `{ ok: true, path: ... }`. بک‌اسلش را هم مثل اسلش رفتار دهید. `parseQuery(url)` بخش پرس‌وجوی نشانی را با `URLSearchParams` بخواند: کلیدی که یک بار آمده مقدار رشته، و کلیدی که چند بار آمده فهرست رشته‌ها؛ اگر پرس‌وجویی نبود `{}`.',
    concept: 'حمله‌ی پیمایش مسیر (path traversal) از همین‌جا می‌آید: `../../etc/passwd` یا نسخه‌ی کدگذاری‌شده‌اش `%2e%2e%2f` اگر بدون نرمال‌سازی به `join` داده شود، فایل‌های بیرون از پوشه‌ی عمومی را لو می‌دهد. قاعده این است: **اول** بازکردن کدگذاری، **بعد** نرمال‌سازی، **آخر** بررسی اینکه نتیجه هنوز زیر `root` است — و این بررسی باید با مقایسه‌ی مسیر نرمال‌شده باشد، نه با جست‌وجوی رشته‌ی `..`.',
    starter: 'export function resolveStatic(root, requestPath) {\n  return { ok: true, path: requestPath };\n}\n\nexport function parseQuery(url) {\n  return {};\n}\n',
    tests: [
      {
        name: 'مسیر سالم زیر root می‌ماند',
        code: "assert.deepEqual(sol.resolveStatic('/srv/www', '/css/app.css'), { ok: true, path: '/srv/www/css/app.css' });\nassert.deepEqual(sol.resolveStatic('/srv/www', '/./css/app.css'), { ok: true, path: '/srv/www/css/app.css' });",
      },
      {
        name: 'پیمایش مسیر ۴۰۳ می‌گیرد',
        code: "assert.deepEqual(sol.resolveStatic('/srv/www', '../../etc/passwd'), { ok: false, status: 403 });\nassert.deepEqual(sol.resolveStatic('/srv/www', '/css/../../etc/passwd'), { ok: false, status: 403 });",
      },
      {
        name: 'نسخه‌ی کدگذاری‌شده و بک‌اسلش هم گرفته می‌شود',
        code: "assert.deepEqual(sol.resolveStatic('/srv/www', '%2e%2e%2f%2e%2e%2fetc/passwd'), { ok: false, status: 403 });\nassert.deepEqual(sol.resolveStatic('/srv/www', '..%5c..%5cwindows'), { ok: false, status: 403 });",
      },
      {
        name: 'کاراکتر تهی ۴۰۰ است',
        code: "assert.deepEqual(sol.resolveStatic('/srv/www', 'a%00b.css'), { ok: false, status: 400 });",
      },
      {
        name: 'پرس‌وجو با کلید تکراری',
        code: "assert.deepEqual(sol.parseQuery('/a?tag=x&tag=y&page=2'), { tag: ['x', 'y'], page: '2' });\nassert.deepEqual(sol.parseQuery('/a'), {});\nassert.deepEqual(sol.parseQuery('/a?q=hello+world'), { q: 'hello world' });",
      },
    ],
    hints: [
      'decodeURIComponent می‌تواند throw کند؛ آن را در try/catch بگیرید و ۴۰۰ بدهید.',
      'posix.join(root, clean) بعد posix.normalize(...) و در پایان بررسی full === base یا full.startsWith(base + \'/\').',
      'برای بک‌اسلش: requestPath.split(\'\\\\\').join(\'/\') پیش از join.',
    ],
    solution:
      "import { posix } from 'node:path';\n\nexport function resolveStatic(root, requestPath) {\n  let decoded;\n  try {\n    decoded = decodeURIComponent(requestPath);\n  } catch {\n    return { ok: false, status: 400 };\n  }\n  if (decoded.includes('\\0')) return { ok: false, status: 400 };\n  const normalizedRoot = posix.normalize(root);\n  const full = posix.normalize(posix.join(normalizedRoot, decoded.split('\\\\').join('/')));\n  if (full !== normalizedRoot && !full.startsWith(normalizedRoot + '/')) {\n    return { ok: false, status: 403 };\n  }\n  return { ok: true, path: full };\n}\n\nexport function parseQuery(url) {\n  const index = url.indexOf('?');\n  const result = {};\n  if (index === -1) return result;\n  for (const [key, value] of new URLSearchParams(url.slice(index + 1))) {\n    const existing = result[key];\n    if (existing === undefined) result[key] = value;\n    else if (Array.isArray(existing)) existing.push(value);\n    else result[key] = [existing, value];\n  }\n  return result;\n}\n",
  },
  {
    id: 'lab-nodejs-4', track: 'lab', course: 'nodejs', level: 4, language: 'typescript',
    skill_id: 'skl_backend-and-api-reliability', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: فشار برگشتی در جریان داده',
    description:
      'تابع `pipeWithBackpressure(chunks, highWaterMark)` را بنویسید که نوشتن یک جریان را شبیه‌سازی کند. هر رشته در `chunks` یک تکه داده است و طولش حجم آن به بایت. برای هر تکه: آن را به فهرست `written` اضافه کنید و به بافر اضافه کنید؛ اگر بافر به `highWaterMark` رسید یا از آن گذشت، یک بار `pause` رخ می‌دهد، شمارنده‌ی `pauses` یکی بالا می‌رود و بافر خالی می‌شود (مصرف‌کننده همه‌ی بافر را تخلیه می‌کند). خروجی `{ written, pauses, leftover }` که `leftover` حجم بافر باقی‌مانده در پایان است.',
    concept: 'بدون فشار برگشتی، یک فایل ۲ گیگابایتی در حافظه جمع می‌شود تا پروسه بمیرد. جریان‌های Node با `highWaterMark` می‌گویند «بیشتر از این بافر نکن»؛ وقتی `write()` مقدار `false` برمی‌گرداند یعنی باید صبر کنی تا رویداد `drain`. همین یک مکانیزم تفاوت بین سروری است که زیر بار می‌ماند و سروری که از پا درمی‌آید.',
    starter: 'export function pipeWithBackpressure(chunks, highWaterMark) {\n  return { written: chunks, pauses: 0, leftover: 0 };\n}\n',
    tests: [
      {
        name: 'یک توقف وقتی بافر از سقف می‌گذرد',
        code: "assert.deepEqual(sol.pipeWithBackpressure(['aaaa', 'bbbb', 'cc'], 5), { written: ['aaaa', 'bbbb', 'cc'], pauses: 1, leftover: 2 });",
      },
      {
        name: 'سقف یک یعنی هر تکه یک توقف',
        code: "assert.deepEqual(sol.pipeWithBackpressure(['a', 'b', 'c'], 1), { written: ['a', 'b', 'c'], pauses: 3, leftover: 0 });",
      },
      {
        name: 'رسیدن دقیق به سقف هم توقف است',
        code: "assert.deepEqual(sol.pipeWithBackpressure(['abc', 'de'], 3), { written: ['abc', 'de'], pauses: 1, leftover: 2 });",
      },
      {
        name: 'سقف بزرگ هیچ توقفی ندارد',
        code: "assert.deepEqual(sol.pipeWithBackpressure(['aa', 'bb'], 100), { written: ['aa', 'bb'], pauses: 0, leftover: 4 });",
      },
      {
        name: 'جریان خالی',
        code: "assert.deepEqual(sol.pipeWithBackpressure([], 10), { written: [], pauses: 0, leftover: 0 });",
      },
    ],
    hints: [
      'یک حلقه‌ی ساده کافی است: اضافه به written، اضافه به بافر، بعد if buffered >= highWaterMark.',
      'بافر را بعد از هر توقف صفر کنید؛ مصرف‌کننده کل بافر را تخلیه می‌کند.',
      'شرط >= است نه >؛ رسیدن دقیق به سقف هم یعنی «بس است».',
    ],
    solution:
      "export function pipeWithBackpressure(chunks, highWaterMark) {\n  const written = [];\n  let buffered = 0;\n  let pauses = 0;\n  for (const chunk of chunks) {\n    written.push(chunk);\n    buffered += chunk.length;\n    if (buffered >= highWaterMark) {\n      pauses += 1;\n      buffered = 0;\n    }\n  }\n  return { written, pauses, leftover: buffered };\n}\n",
  },
  {
    id: 'lab-nodejs-5', track: 'lab', course: 'nodejs', level: 5, language: 'typescript',
    skill_id: 'skl_backend-and-api-authentication-authorisation', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: امضای HMAC و مقایسه‌ی زمان‌ثابت',
    description:
      'سه تابع بنویسید. `sign(payload, secret)` امضای HMAC-SHA256 را به صورت hex برگرداند. `verify(payload, secret, signature)` اگر امضا درست بود `true` و وگرنه `false` بدهد — و اگر طول امضا با طول مورد انتظار برابر نبود باید **بدون خطا** `false` بدهد، چون `timingSafeEqual` روی طول نابرابر استثنا می‌دهد. `fingerprint(payload)` هش SHA-256 را حساب کند و ۱۲ کاراکتر اولش را برگرداند.',
    concept: 'امضای HMAC می‌گوید پیام از کسی آمده که راز را دارد و دست نخورده است؛ برای همین در وب‌هوک‌ها و توکن‌ها استفاده می‌شود. مقایسه‌ی امضا با `===` یک کانال زمانی است: مقایسه‌ی رشته‌ای در اولین کاراکتر متفاوت برمی‌گردد، پس مهاجم با اندازه‌گیری زمان می‌تواند بایت‌به‌بایت امضا را حدس بزند. `crypto.timingSafeEqual` همیشه همه‌ی بایت‌ها را می‌خواند — به شرطی که طول‌ها برابر باشند، و همین شرط را خودتان باید بررسی کنید.',
    starter: "import { createHash, createHmac } from 'node:crypto';\n\nexport function sign(payload, secret) {\n  return '';\n}\n\nexport function verify(payload, secret, signature) {\n  return true;\n}\n\nexport function fingerprint(payload) {\n  return '';\n}\n",
    tests: [
      {
        name: 'امضای استاندارد HMAC-SHA256',
        code: "assert.equal(sol.sign('hello', 'key'), '9307b3b915efb5171ff14d8cb55fbcc798c6c0ef1456d66ded1a6aa723a58b7b');",
      },
      {
        name: 'verify امضای درست را قبول و دست‌کاری را رد می‌کند',
        code: "const good = sol.sign('payload', 's3cret');\nassert.equal(sol.verify('payload', 's3cret', good), true);\nassert.equal(sol.verify('payload!', 's3cret', good), false);\nassert.equal(sol.verify('payload', 'other', good), false);",
      },
      {
        name: 'طول نادرست امضا خطا نمی‌دهد',
        code: "assert.equal(sol.verify('hello', 'key', 'abc'), false);\nassert.equal(sol.verify('hello', 'key', ''), false);",
      },
      {
        name: 'fingerprint دوازده کاراکتر هش است',
        code: "assert.equal(sol.fingerprint('hello'), '2cf24dba5fb0');\nassert.equal(sol.fingerprint('hello').length, 12);\nassert.notEqual(sol.fingerprint('hello'), sol.fingerprint('hello!'));",
      },
      {
        name: 'راز متفاوت امضای متفاوت می‌دهد',
        code: "assert.notEqual(sol.sign('x', 'a'), sol.sign('x', 'b'));\nassert.equal(sol.sign('x', 'a').length, 64);",
      },
    ],
    hints: [
      'createHmac(\'sha256\', secret).update(payload).digest(\'hex\')',
      'اول طول دو بافر را مقایسه کنید و اگر برابر نبود false بدهید؛ بعد timingSafeEqual.',
      'Buffer.from(text, \'utf8\') برای هر دو طرف، تا مقایسه روی بایت باشد نه رشته.',
    ],
    solution:
      "import { createHash, createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function sign(payload, secret) {\n  return createHmac('sha256', secret).update(payload).digest('hex');\n}\n\nexport function verify(payload, secret, signature) {\n  const expected = Buffer.from(sign(payload, secret), 'utf8');\n  const given = Buffer.from(String(signature ?? ''), 'utf8');\n  if (expected.length !== given.length) return false;\n  return timingSafeEqual(expected, given);\n}\n\nexport function fingerprint(payload) {\n      return createHash('sha256').update(payload).digest('hex').slice(0, 12);\n}\n",
  },
  {
    id: 'lab-api-security-2', track: 'lab', course: 'api-security', level: 2,
    skill_id: 'skl_cybersecurity-security-principles', domain_slug: 'cybersecurity',
    title: 'آزمایشگاه: خطای امن و اعتبارسنجی نام کاربری',
    description:
      'دو تابع بنویسید. `safe_error(exc)` یک استثنا را به `(status, body)` تبدیل کند که `body` همیشه `{\'error\': کد}` است و هرگز متن اصلی استثنا را لو نمی‌دهد: `ValueError` → ۴۰۰ با کد `invalid_request`، `PermissionError` → ۴۰۳ با `forbidden`، `KeyError` → ۴۰۴ با `not_found`، و هر استثنای دیگر → ۵۰۰ با `internal_error`. `validate_username(name)` نام کاربری را بررسی کند: خالی نباشد، حداکثر ۳۲ کاراکتر، و فقط حروف کوچک انگلیسی، رقم و زیرخط؛ در غیر این صورت `ValueError` بدهد، وگرنه `True` برگرداند.',
    concept: 'پیام خطا برای مهاجم یک نقشه است: نام جدول، مسیر فایل، نسخه‌ی کتابخانه و ساختار کوئری همه در متن استثنا هستند. قاعده این است که کلاینت فقط یک کد پایدار ببیند و جزئیات فقط در لاگ سرور بماند. اعتبارسنجی هم باید با «فهرست مجاز» کار کند (فقط این کاراکترها)، نه با «فهرست ممنوع» — چون همیشه یک کاراکتر خطرناک از قلم می‌افتد.',
    starter: 'def safe_error(exc):\n    pass\n\n\ndef validate_username(name):\n    pass\n',
    tests: [
      {
        name: 'نگاشت استثناها به کد وضعیت',
        code: "assert safe_error(ValueError('x')) == (400, {'error': 'invalid_request'})\nassert safe_error(PermissionError('x')) == (403, {'error': 'forbidden'})\nassert safe_error(KeyError('x')) == (404, {'error': 'not_found'})",
      },
      {
        name: 'جزئیات داخلی لو نمی‌رود',
        code: "status, body = safe_error(ValueError('/app/secret.py line 42 token=abc'))\nassert status == 400\nassert 'secret' not in str(body) and 'token' not in str(body)",
      },
      {
        name: 'استثنای ناشناخته ۵۰۰ می‌شود',
        code: "status, body = safe_error(RuntimeError('db password=1234'))\nassert (status, body) == (500, {'error': 'internal_error'})\nassert '1234' not in str(body)",
      },
      {
        name: 'نام کاربری معتبر',
        code: "assert validate_username('ali_92') is True\nassert validate_username('a') is True",
      },
      {
        name: 'نام کاربری نامعتبر',
        code: "for bad in ('', 'Ali', 'bad name', 'bad!', 'a' * 33):\n    try:\n        validate_username(bad)\n        raise AssertionError('باید ValueError بدهد: ' + repr(bad))\n    except ValueError:\n        pass",
      },
    ],
    hints: [
      'یک دیکشنری از نوع استثنا به (status, code) بسازید و با isinstance بررسی کنید؛ ترتیب مهم است.',
      'برای نام کاربری از re.fullmatch(\'[a-z0-9_]{1,32}\', name) استفاده کنید — یک الگوی «فهرست مجاز».',
      'خروجی body فقط کد ثابت دارد؛ متن استثنا را هیچ‌جا نگذارید.',
    ],
    solution:
      "import re\n\n_USERNAME = re.compile('[a-z0-9_]{1,32}')\n\n\ndef safe_error(exc):\n    if isinstance(exc, ValueError):\n        return (400, {'error': 'invalid_request'})\n    if isinstance(exc, PermissionError):\n        return (403, {'error': 'forbidden'})\n    if isinstance(exc, KeyError):\n        return (404, {'error': 'not_found'})\n    return (500, {'error': 'internal_error'})\n\n\ndef validate_username(name):\n    if not isinstance(name, str) or _USERNAME.fullmatch(name) is None:\n        raise ValueError('invalid username')\n    return True\n",
  },
  {
    id: 'lab-api-security-3', track: 'lab', course: 'api-security', level: 3,
    skill_id: 'skl_cybersecurity-secure-development', domain_slug: 'cybersecurity',
    title: 'آزمایشگاه: ساختن کوئری بدون تزریق',
    description:
      'تابع `build_query(table, filters, order_by=None, limit=None)` را بنویسید که کوئری را امن بسازد و `(sql, params)` برگرداند. جدول‌های مجاز: `users` با ستون‌های `id, name, email` و `orders` با ستون‌های `id, user_id, total`. هر عضو `filters` سه‌تایی `(column, operator, value)` است و عملگرهای مجاز `=, >, <, >=, <=` هستند. مقدارها **همیشه** باید در `params` بروند و در متن SQL فقط `?` بیاید. جدول، ستون یا عملگر غیرمجاز → `ValueError`. `order_by` فقط ستون مجاز و به‌صورت اختیاری ` asc` یا ` desc` (خروجی با حروف بزرگ)؛ `limit` هم اگر آمد به `params` اضافه شود. همچنین `is_safe_shell_arg(arg)` بنویسید که اگر آرگومان یکی از کاراکترهای `; | & $ ` > <` یا خط جدید داشت، یا با `-` شروع می‌شد، `False` بدهد.',
    concept: 'تزریق SQL از چسباندن داده به متن کوئری می‌آید؛ راه‌حل پارامترسازی است، چون درایور داده را از ساختار جدا می‌کند. ولی پارامترسازی فقط برای **مقدار** کار می‌کند — نام جدول و ستون را نمی‌توان پارامتر کرد، پس آن‌ها باید با فهرست مجاز بررسی شوند. `order_by` خطرناک‌ترین نقطه است، چون همه فکر می‌کنند «فقط یک ستون» است و کسی آن را بررسی نمی‌کند.',
    starter: 'def build_query(table, filters, order_by=None, limit=None):\n    pass\n\n\ndef is_safe_shell_arg(arg):\n    pass\n',
    tests: [
      {
        name: 'کوئری ساده با پارامتر',
        code: "assert build_query('users', [('name', '=', 'ali')]) == ('SELECT * FROM users WHERE name = ?', ['ali'])",
      },
      {
        name: 'مقدار تزریقی در متن کوئری نمی‌نشیند',
        code: "sql, params = build_query('users', [('name', '=', \"x' OR 1=1--\")])\nassert sql == 'SELECT * FROM users WHERE name = ?'\nassert params == [\"x' OR 1=1--\"]\nassert 'OR' not in sql",
      },
      {
        name: 'چند فیلتر با AND و limit',
        code: "sql, params = build_query('orders', [('user_id', '=', 7), ('total', '>=', 100)], limit=10)\nassert sql == 'SELECT * FROM orders WHERE user_id = ? AND total >= ? LIMIT ?'\nassert params == [7, 100, 10]",
      },
      {
        name: 'جدول یا ستون غیرمجاز',
        code: "for call in (lambda: build_query('secrets', []), lambda: build_query('users', [('password', '=', 'x')])):\n    try:\n        call()\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
      {
        name: 'عملگر غیرمجاز',
        code: "try:\n    build_query('users', [('name', 'LIKE', 'a%')])\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
      {
        name: 'order_by تزریقی رد می‌شود',
        code: "assert build_query('users', [], order_by='id desc')[0] == 'SELECT * FROM users ORDER BY id DESC'\nfor bad in ('id; DROP TABLE users', 'password', 'id sideways'):\n    try:\n        build_query('users', [], order_by=bad)\n        raise AssertionError('باید ValueError بدهد: ' + bad)\n    except ValueError:\n        pass\nassert is_safe_shell_arg('file.txt') is True\nassert is_safe_shell_arg('a; rm -rf /') is False\nassert is_safe_shell_arg('--force') is False",
      },
    ],
    hints: [
      'یک دیکشنری ALLOWED = {\'users\': (\'id\', \'name\', \'email\'), \'orders\': (\'id\', \'user_id\', \'total\')} بسازید.',
      'برای هر فیلتر: بررسی ستون، بررسی عملگر، بعد f\'{column} {operator} ?\' و params.append(value).',
      'order_by را با split() به دو بخش بشکنید و هر دو بخش را با فهرست مجاز بررسی کنید.',
    ],
    solution:
      "ALLOWED = {\n    'users': ('id', 'name', 'email'),\n    'orders': ('id', 'user_id', 'total'),\n}\nOPERATORS = ('=', '>', '<', '>=', '<=')\nDIRECTIONS = ('asc', 'desc')\nSHELL_UNSAFE = ';|&$`><\\n'\n\n\ndef build_query(table, filters, order_by=None, limit=None):\n    if table not in ALLOWED:\n        raise ValueError('unknown table')\n    columns = ALLOWED[table]\n    clauses = []\n    params = []\n    for column, operator, value in filters:\n        if column not in columns:\n            raise ValueError('unknown column')\n        if operator not in OPERATORS:\n            raise ValueError('unknown operator')\n        clauses.append(f'{column} {operator} ?')\n        params.append(value)\n    sql = f'SELECT * FROM {table}'\n    if clauses:\n        sql += ' WHERE ' + ' AND '.join(clauses)\n    if order_by is not None:\n        parts = str(order_by).split()\n        if not parts or parts[0] not in columns:\n            raise ValueError('unknown order column')\n        if len(parts) > 2:\n            raise ValueError('unknown order clause')\n        if len(parts) == 2 and parts[1].lower() not in DIRECTIONS:\n            raise ValueError('unknown order direction')\n        sql += ' ORDER BY ' + parts[0]\n        if len(parts) == 2:\n            sql += ' ' + parts[1].upper()\n    if limit is not None:\n        sql += ' LIMIT ?'\n        params.append(int(limit))\n    return sql, params\n\n\ndef is_safe_shell_arg(arg):\n    if not isinstance(arg, str) or arg == '' or arg.startswith('-'):\n        return False\n    return not any(char in arg for char in SHELL_UNSAFE)\n",
  },
  {
    id: 'lab-api-security-4', track: 'lab', course: 'api-security', level: 4,
    skill_id: 'skl_cybersecurity-network-system-hardening', domain_slug: 'cybersecurity',
    title: 'آزمایشگاه: هدرهای امنیتی، CORS و پرچم کوکی',
    description:
      'سه تابع بنویسید. `security_headers()` دیکشنری هدرهای امنیتی را برگرداند با کلیدهای `strict-transport-security`، `x-content-type-options` (مقدار `nosniff`)، `x-frame-options` (مقدار `DENY`)، `referrer-policy` و `content-security-policy`. `cors_headers(origin, allowed)` اگر مبدأ در فهرست مجاز بود `access-control-allow-origin` را **با همان مبدأ** (نه `*`) و `vary: Origin` بدهد، وگرنه دیکشنری خالی. `cookie(name, value, secure)` رشته‌ی کوکی بسازد که همیشه `HttpOnly`، `SameSite=Lax` و `Path=/` دارد و اگر `secure` درست بود `Secure` هم داشته باشد.',
    concept: 'امنیت مرورگر با هدر ساخته می‌شود: `nosniff` جلوی اجرای فایلی با نوع اشتباه را می‌گیرد، `DENY` جلوی قرار گرفتن صفحه در iframe (کلیک‌دزدی) را، و CSP جلوی اجرای اسکریپت تزریقی را. در CORS هرگز `*` را با کوکی ترکیب نکنید: با `Access-Control-Allow-Credentials` مرورگر `*` را رد می‌کند و اگر دور بزنید، هر سایتی می‌تواند با کوکی کاربر درخواست بفرستد. برای همین پاسخ باید همان مبدأ مجاز را برگرداند و `Vary: Origin` بگذارد تا کش پاسخ را به مبدأ اشتباه ندهد.',
    starter: 'def security_headers():\n    pass\n\n\ndef cors_headers(origin, allowed):\n    pass\n\n\ndef cookie(name, value, secure):\n    pass\n',
    tests: [
      {
        name: 'هدرهای امنیتی موجودند',
        code: "headers = security_headers()\nassert headers['x-content-type-options'] == 'nosniff'\nassert headers['x-frame-options'] == 'DENY'\nassert 'max-age' in headers['strict-transport-security']\nassert 'default-src' in headers['content-security-policy']",
      },
      {
        name: 'CORS مبدأ مجاز همان مبدأ را برمی‌گرداند',
        code: "allowed = ['https://app.example.com']\nheaders = cors_headers('https://app.example.com', allowed)\nassert headers['access-control-allow-origin'] == 'https://app.example.com'\nassert headers['vary'] == 'Origin'",
      },
      {
        name: 'CORS مبدأ غیرمجاز خالی است و هرگز ستاره نمی‌دهد',
        code: "allowed = ['https://app.example.com']\nassert cors_headers('https://evil.example', allowed) == {}\nassert cors_headers(None, allowed) == {}\nfor origin in allowed:\n    assert cors_headers(origin, allowed)['access-control-allow-origin'] != '*'",
      },
      {
        name: 'کوکی همیشه HttpOnly و SameSite دارد',
        code: "value = cookie('sid', 'abc', False)\nassert 'HttpOnly' in value and 'SameSite=Lax' in value and 'Path=/' in value\nassert value.startswith('sid=abc')",
      },
      {
        name: 'Secure فقط روی اتصال امن',
        code: "assert 'Secure' not in cookie('sid', 'abc', False)\nassert 'Secure' in cookie('sid', 'abc', True)",
      },
    ],
    hints: [
      'کلیدهای دیکشنری را با حروف کوچک بنویسید؛ نام هدرها در HTTP به بزرگی و کوچکی حساس نیست ولی خروجی باید قطعی باشد.',
      'cors_headers باید اول origin را None-safe بررسی کند، بعد عضویت در allowed.',
      'cookie را با \'; \'.join(parts) بسازید و ترتیب اجزا را ثابت نگه دارید.',
    ],
    solution:
      "def security_headers():\n    return {\n        'strict-transport-security': 'max-age=31536000; includeSubDomains',\n        'x-content-type-options': 'nosniff',\n        'x-frame-options': 'DENY',\n        'referrer-policy': 'no-referrer',\n        'content-security-policy': \"default-src 'self'\",\n    }\n\n\ndef cors_headers(origin, allowed):\n    if not isinstance(origin, str) or origin not in allowed:\n        return {}\n    return {\n        'access-control-allow-origin': origin,\n        'vary': 'Origin',\n    }\n\n\ndef cookie(name, value, secure):\n    parts = [f'{name}={value}', 'HttpOnly', 'SameSite=Lax', 'Path=/']\n    if secure:\n        parts.append('Secure')\n    return '; '.join(parts)\n",
  },
  {
    id: 'lab-api-security-5', track: 'lab', course: 'api-security', level: 5,
    skill_id: 'skl_cybersecurity-threats-attacks', domain_slug: 'cybersecurity',
    title: 'آزمایشگاه: دسترسی سطح شیء و جداسازی مستأجر',
    description:
      'دو تابع بنویسید. `can_access(user, resource)` تصمیم بگیرد که آیا کاربر به یک شیء دسترسی دارد: اگر `tenant` کاربر و شیء یکی نبود همیشه `False` (حتی برای ادمین)؛ اگر یکی بود، ادمین همه‌چیز، مالک (`owner_id == user[\'id\']`) شیء خودش، و هر کسی شیء با `visibility == \'public\'` را می‌بیند؛ بقیه `False`. `scoped_rows(user, rows)` همان قاعده را روی یک فهرست اعمال کند و فقط ردیف‌های مجاز را برگرداند.',
    concept: 'بیشترین نشت داده در APIها از دسترسی سطح شیء می‌آید، نه از احراز هویت: کاربر وارد شده است، اسکوپ هم دارد، ولی `GET /invoices/1234` را با شناسه‌ی کسی دیگر صدا می‌زند و پاسخ می‌گیرد (IDOR/BOLA). قاعده این است که مجوز باید روی **هر شیء** بررسی شود، نه یک بار روی مسیر. جداسازی مستأجر هم باید پیش از هر نقشی بررسی شود، وگرنه ادمین یک مشتری می‌تواند داده‌ی مشتری دیگر را ببیند.',
    starter: 'def can_access(user, resource):\n    pass\n\n\ndef scoped_rows(user, rows):\n    pass\n',
    tests: [
      {
        name: 'مالک شیء خودش را می‌بیند',
        code: "user = {'id': 'u1', 'role': 'member', 'tenant': 't1'}\nassert can_access(user, {'owner_id': 'u1', 'tenant': 't1', 'visibility': 'private'}) is True",
      },
      {
        name: 'مستأجر متفاوت حتی برای ادمین مسدود است',
        code: "admin = {'id': 'a1', 'role': 'admin', 'tenant': 't1'}\nassert can_access(admin, {'owner_id': 'x', 'tenant': 't2', 'visibility': 'public'}) is False",
      },
      {
        name: 'عمومی در همان مستأجر و خصوصی غیرمالک',
        code: "user = {'id': 'u1', 'role': 'member', 'tenant': 't1'}\nassert can_access(user, {'owner_id': 'u2', 'tenant': 't1', 'visibility': 'public'}) is True\nassert can_access(user, {'owner_id': 'u2', 'tenant': 't1', 'visibility': 'private'}) is False",
      },
      {
        name: 'ادمین همان مستأجر همه را می‌بیند',
        code: "admin = {'id': 'a1', 'role': 'admin', 'tenant': 't1'}\nassert can_access(admin, {'owner_id': 'u9', 'tenant': 't1', 'visibility': 'private'}) is True",
      },
      {
        name: 'scoped_rows فقط ردیف‌های مجاز را برمی‌گرداند',
        code: "user = {'id': 'u1', 'role': 'member', 'tenant': 't1'}\nrows = [\n    {'id': 1, 'owner_id': 'u1', 'tenant': 't1', 'visibility': 'private'},\n    {'id': 2, 'owner_id': 'u2', 'tenant': 't1', 'visibility': 'public'},\n    {'id': 3, 'owner_id': 'u2', 'tenant': 't1', 'visibility': 'private'},\n    {'id': 4, 'owner_id': 'u1', 'tenant': 't2', 'visibility': 'public'},\n]\nassert [row['id'] for row in scoped_rows(user, rows)] == [1, 2]\nassert scoped_rows(user, []) == []",
      },
    ],
    hints: [
      'اول شرط مستأجر را برگردانید — هیچ استثنایی برای ادمین نگذارید.',
      'بعد نقش ادمین، بعد مالکیت، بعد public؛ ترتیب را در ذهن بنویسید تا شرط‌ها همدیگر را نپوشانند.',
      'scoped_rows را با یک فهرست‌فهم ساده روی can_access بسازید تا دو نسخه از قاعده نداشته باشید.',
    ],
    solution:
      "def can_access(user, resource):\n    if user.get('tenant') != resource.get('tenant'):\n        return False\n    if user.get('role') == 'admin':\n        return True\n    if resource.get('owner_id') == user.get('id'):\n        return True\n    return resource.get('visibility') == 'public'\n\n\ndef scoped_rows(user, rows):\n    return [row for row in rows if can_access(user, row)]\n",
  },
  {
    id: 'lab-system-design-2', track: 'lab', course: 'system-design', level: 2,
    skill_id: 'skl_system-design-caching', domain_slug: 'system-design',
    title: 'آزمایشگاه: کش LRU با آمار',
    description:
      'کلاس `LRU(capacity)` را بنویسید: `get(key)` مقدار را برگرداند و آن کلید را «تازه‌ترین» کند، و اگر نبود `None`. `put(key, value)` کلید را اضافه کند و اگر ظرفیت پر بود قدیمی‌ترین کلیدِ استفاده‌نشده حذف شود. `keys()` کلیدها را از قدیمی به تازه برگرداند. `stats()` دیکشنری `{\'hits\', \'misses\', \'evictions\'}` بدهد. ظرفیت کوچک‌تر از یک باید `ValueError` بدهد.',
    concept: 'کش LRU بر این فرض استوار است که چیزی که تازه استفاده شده، احتمالاً دوباره استفاده می‌شود. نکته‌ی ظریف این است که `get` هم ترتیب را تغییر می‌دهد — اگر فقط `put` را تازه کند، کش به FIFO تبدیل می‌شود و نرخ برد پایین می‌آید. آمار `hits/misses` هم صرفاً تزئینی نیست: بدون آن نمی‌فهمید ظرفیت کم است یا الگوی دسترسی اشتباه.',
    starter: 'class LRU:\n    def __init__(self, capacity):\n        pass\n\n    def get(self, key):\n        pass\n\n    def put(self, key, value):\n        pass\n\n    def keys(self):\n        pass\n\n    def stats(self):\n        pass\n',
    tests: [
      {
        name: 'حذف قدیمی‌ترین کلید وقتی پر شد',
        code: "cache = LRU(2)\ncache.put('a', 1)\ncache.put('b', 2)\ncache.put('c', 3)\nassert cache.keys() == ['b', 'c']\nassert cache.get('a') is None",
      },
      {
        name: 'get کلید را تازه می‌کند',
        code: "cache = LRU(2)\ncache.put('a', 1)\ncache.put('b', 2)\nassert cache.get('a') == 1\ncache.put('c', 3)\nassert cache.keys() == ['a', 'c']",
      },
      {
        name: 'put روی کلید موجود جایگزین می‌کند نه اضافه',
        code: "cache = LRU(2)\ncache.put('a', 1)\ncache.put('a', 9)\nassert cache.keys() == ['a'] and cache.get('a') == 9",
      },
      {
        name: 'آمار برد و خطا و حذف',
        code: "cache = LRU(1)\ncache.put('a', 1)\ncache.get('a')\ncache.get('zz')\ncache.put('b', 2)\nassert cache.stats() == {'hits': 1, 'misses': 1, 'evictions': 1}",
      },
      {
        name: 'ظرفیت نامعتبر',
        code: "try:\n    LRU(0)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'collections.OrderedDict دقیقاً برای همین ساخته شده: move_to_end برای تازه‌کردن و popitem(last=False) برای حذف قدیمی‌ترین.',
      'در get اگر کلید نبود misses را زیاد کنید و None بدهید؛ اگر بود hits را زیاد کنید و move_to_end.',
      'در put اگر کلید از قبل بود فقط مقدار را عوض کنید و تازه‌اش کنید — اینجا نباید eviction بشمارید.',
    ],
    solution:
      "from collections import OrderedDict\n\n\nclass LRU:\n    def __init__(self, capacity):\n        if capacity < 1:\n            raise ValueError('capacity must be positive')\n        self.capacity = capacity\n        self._items = OrderedDict()\n        self.hits = 0\n        self.misses = 0\n        self.evictions = 0\n\n    def get(self, key):\n        if key not in self._items:\n            self.misses += 1\n            return None\n        self.hits += 1\n        self._items.move_to_end(key)\n        return self._items[key]\n\n    def put(self, key, value):\n        if key in self._items:\n            self._items.move_to_end(key)\n            self._items[key] = value\n            return\n        if len(self._items) >= self.capacity:\n            self._items.popitem(last=False)\n            self.evictions += 1\n        self._items[key] = value\n\n    def keys(self):\n        return list(self._items.keys())\n\n    def stats(self):\n        return {'hits': self.hits, 'misses': self.misses, 'evictions': self.evictions}\n",
  },
  {
    id: 'lab-system-design-3', track: 'lab', course: 'system-design', level: 3,
    skill_id: 'skl_system-design-scalability', domain_slug: 'system-design',
    title: 'آزمایشگاه: پنجره‌ی لغزان و توازن بار نوبتی',
    description:
      'دو کلاس بنویسید. `SlidingWindow(limit, window)` با متد `allow(key, now)` که برای هر کلید، درخواست‌های پذیرفته‌شده در بازه‌ی `(now - window, now]` را نگه دارد: اگر تعدادشان کمتر از `limit` بود درخواست را بپذیرد و `True` بدهد، وگرنه `False`. کلیدها از هم مستقل‌اند. `RoundRobin(nodes)` با متد `pick()` که هر بار گره‌ی بعدی را به‌صورت چرخه‌ای برگرداند؛ اگر فهرست گره‌ها خالی بود سازنده `ValueError` بدهد.',
    concept: 'پنجره‌ی ثابت (شمارنده‌ای که هر دقیقه صفر می‌شود) یک نقطه‌ی ضعف دارد: کسی می‌تواند در پایان یک پنجره و آغاز پنجره‌ی بعد دو برابر سهمیه را رد کند. پنجره‌ی لغزان همان سهمیه را روی «هر بازه‌ی به‌طول window» حساب می‌کند و هزینه‌اش نگه‌داشتن زمان هر درخواست است. در مقیاس بزرگ، همین حالت‌ها با دقت کمتر (مثلاً سطل‌های ثانیه‌ای) تقریب زده می‌شوند تا حافظه کم شود.',
    starter: 'class SlidingWindow:\n    def __init__(self, limit, window):\n        pass\n\n    def allow(self, key, now):\n        pass\n\n\nclass RoundRobin:\n    def __init__(self, nodes):\n        pass\n\n    def pick(self):\n        pass\n',
    tests: [
      {
        name: 'انفجار تا سهمیه',
        code: "limiter = SlidingWindow(2, 10)\nassert [limiter.allow('u', t) for t in (0, 1, 2)] == [True, True, False]",
      },
      {
        name: 'پنجره می‌لغزد و جا باز می‌شود',
        code: "limiter = SlidingWindow(2, 10)\nlimiter.allow('u', 0)\nlimiter.allow('u', 1)\nassert limiter.allow('u', 5) is False\nassert limiter.allow('u', 10) is True\nassert limiter.allow('u', 10) is False",
      },
      {
        name: 'کلیدها از هم مستقل‌اند',
        code: "limiter = SlidingWindow(1, 10)\nassert limiter.allow('a', 0) is True\nassert limiter.allow('b', 0) is True\nassert limiter.allow('a', 0) is False",
      },
      {
        name: 'نوبت‌دهی چرخه‌ای',
        code: "balancer = RoundRobin(['a', 'b'])\nassert [balancer.pick() for _ in range(5)] == ['a', 'b', 'a', 'b', 'a']",
      },
      {
        name: 'فهرست خالی گره‌ها',
        code: "try:\n    RoundRobin([])\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'برای هر کلید یک deque از زمان‌ها نگه دارید و در ابتدای allow همه‌ی زمان‌های <= now - window را popleft کنید.',
      'بعد از پاک‌سازی، اگر len(deque) >= limit بود False بدهید و در غیر این صورت now را اضافه کنید.',
      'در RoundRobin یک شمارنده‌ی داخلی با % len(nodes) کافی است.',
    ],
    solution:
      "from collections import deque\n\n\nclass SlidingWindow:\n    def __init__(self, limit, window):\n        self.limit = limit\n        self.window = window\n        self._seen = {}\n\n    def allow(self, key, now):\n        bucket = self._seen.setdefault(key, deque())\n        while bucket and bucket[0] <= now - self.window:\n            bucket.popleft()\n        if len(bucket) >= self.limit:\n            return False\n        bucket.append(now)\n        return True\n\n\nclass RoundRobin:\n    def __init__(self, nodes):\n        if not nodes:\n            raise ValueError('at least one node is required')\n        self._nodes = list(nodes)\n        self._next = 0\n\n    def pick(self):\n        node = self._nodes[self._next % len(self._nodes)]\n        self._next += 1\n        return node\n",
  },
  {
    id: 'lab-system-design-4', track: 'lab', course: 'system-design', level: 4,
    skill_id: 'skl_system-design-reliability-tradeoffs', domain_slug: 'system-design',
    title: 'آزمایشگاه: تلاش مجدد با تأخیر نمایی',
    description:
      'تابع `retry(task, attempts, base_delay, max_delay)` را بنویسید. `task` تابعی است که شاخص تلاش (از صفر) را می‌گیرد و ممکن است استثنا بدهد. تابع تا `attempts` بار تلاش کند: اگر موفق شد `(result, waits)` برگرداند که `waits` فهرست تأخیرهای واقعی بین تلاش‌هاست؛ اگر همه‌ی تلاش‌ها شکست خورد، آخرین استثنا را بالا بیفرستد. تأخیر پیش از تلاش بعدی `base_delay * 2**index` است که به `max_delay` محدود می‌شود. با `attempts=1` هیچ تأخیری وجود ندارد.',
    concept: 'تلاش مجدد بی‌تأخیر یک حمله‌ی انکار سرویس به خودتان است: سرویسی که زیر بار خوابیده با هزار تلاش فوری بهتر نمی‌شود. تأخیر نمایی به سرویس فرصت بازیابی می‌دهد و بار را پخش می‌کند، ولی باید سقف داشته باشد تا تأخیر به دقیقه نرسد. در دنیای واقعی یک «جیتر» تصادفی هم اضافه می‌کنند تا همه‌ی کلاینت‌ها همزمان تلاش نکنند — اینجا عمداً حذف شده تا خروجی قطعی باشد.',
    starter: 'def retry(task, attempts, base_delay, max_delay):\n    pass\n',
    tests: [
      {
        name: 'موفقیت از تلاش اول',
        code: "assert retry(lambda index: 'ok', 3, 1, 10) == ('ok', [])",
      },
      {
        name: 'موفقیت در تلاش سوم با تأخیر ۱ و ۲',
        code: "def task(index):\n    if index < 2:\n        raise RuntimeError('fail')\n    return index\nassert retry(task, 3, 1, 10) == (2, [1, 2])",
      },
      {
        name: 'تأخیر به سقف محدود می‌شود',
        code: "def task(index):\n    if index < 3:\n        raise RuntimeError('fail')\n    return 'done'\nassert retry(task, 4, 1, 2) == ('done', [1, 2, 2])",
      },
      {
        name: 'همه‌ی تلاش‌ها شکست می‌خورند',
        code: "def task(index):\n    raise ValueError('always ' + str(index))\ntry:\n    retry(task, 2, 1, 10)\n    raise AssertionError('باید خطا بالا بیاید')\nexcept ValueError as error:\n    assert str(error) == 'always 1'",
      },
      {
        name: 'یک تلاش یعنی بدون تأخیر',
        code: "def task(index):\n    raise RuntimeError('x')\ntry:\n    retry(task, 1, 5, 50)\nexcept RuntimeError:\n    pass\nelse:\n    raise AssertionError('باید خطا بالا بیاید')",
      },
    ],
    hints: [
      'حلقه را روی range(attempts) بگذارید و در هر دور task(index) را در try صدا بزنید.',
      'تأخیر را فقط وقتی اضافه کنید که تلاش دیگری مانده باشد؛ برای همین در آخرین دور چیزی به waits اضافه نمی‌شود.',
      'min(base_delay * 2 ** index, max_delay) سقف را تضمین می‌کند.',
    ],
    solution:
      "def retry(task, attempts, base_delay, max_delay):\n    waits = []\n    last = None\n    for index in range(attempts):\n        try:\n            return task(index), waits\n        except Exception as error:\n            last = error\n            if index == attempts - 1:\n                break\n            waits.append(min(base_delay * (2 ** index), max_delay))\n    raise last\n",
  },
  {
    id: 'lab-system-design-5', track: 'lab', course: 'system-design', level: 5,
    skill_id: 'skl_system-design-reliability-tradeoffs', domain_slug: 'system-design',
    title: 'آزمایشگاه: قطع‌کننده‌ی مدار',
    description:
      'کلاس `CircuitBreaker(fail_threshold, cooldown)` و استثنای `CircuitOpen` را بنویسید. وضعیت‌ها: `closed`، `open`، `half_open` و ویژگی `state`. متد `call(fn, now)`: در `closed` تابع را اجرا کن؛ اگر خطا داد شمارنده‌ی خطاها را بالا ببر و وقتی به `fail_threshold` رسید وضعیت را `open` کن و زمان باز شدن را ذخیره کن، بعد همان خطا را بالا بفرست. در `open` اگر `now - opened_at >= cooldown` بود به `half_open` برو و یک تلاش آزمایشی بده، وگرنه `CircuitOpen` بده **بدون اینکه `fn` را صدا بزنی**. در `half_open`: موفقیت یعنی برگشت به `closed` با شمارنده‌ی صفر، و شکست یعنی دوباره `open` با زمان جدید.',
    concept: 'وقتی سرویس پایین‌دستی مرده است، تلاش مجدد فقط منابع شما را می‌سوزاند و تأخیر را به همه‌ی کاربران منتقل می‌کند. قطع‌کننده‌ی مدار همین را می‌فهمد: بعد از چند خطای پشت‌سرهم در را می‌بندد و بی‌درنگ خطا می‌دهد (fail fast)، بعد از یک دوره‌ی خنک‌شدن یک درخواست آزمایشی می‌فرستد، و اگر آن هم شکست خورد دوباره می‌بندد. کل ارزشش در همین «بدون صدا زدن fn» است — وگرنه فقط یک شمارنده‌ی خطا بود.',
    starter: 'class CircuitOpen(Exception):\n    pass\n\n\nclass CircuitBreaker:\n    def __init__(self, fail_threshold, cooldown):\n        pass\n\n    def call(self, fn, now):\n        pass\n',
    tests: [
      {
        name: 'بعد از رسیدن به آستانه باز می‌شود',
        code: "breaker = CircuitBreaker(2, 10)\ndef boom():\n    raise RuntimeError('x')\nfor _ in range(2):\n    try:\n        breaker.call(boom, 0)\n    except RuntimeError:\n        pass\nassert breaker.state == 'open'",
      },
      {
        name: 'در حالت باز fn صدا زده نمی‌شود',
        code: "breaker = CircuitBreaker(1, 10)\ncalls = []\ndef boom():\n    calls.append(1)\n    raise RuntimeError('x')\ntry:\n    breaker.call(boom, 0)\nexcept RuntimeError:\n    pass\ntry:\n    breaker.call(boom, 1)\n    raise AssertionError('باید CircuitOpen بدهد')\nexcept CircuitOpen:\n    pass\nassert len(calls) == 1",
      },
      {
        name: 'پس از cooldown وضعیت half_open می‌شود',
        code: "breaker = CircuitBreaker(1, 10)\ndef boom():\n    raise RuntimeError('x')\ntry:\n    breaker.call(boom, 0)\nexcept RuntimeError:\n    pass\ntry:\n    breaker.call(lambda: 'ok', 10)\nexcept CircuitOpen:\n    raise AssertionError('بعد از cooldown باید اجازه بدهد')\nassert breaker.state == 'closed'",
      },
      {
        name: 'موفقیت در نیمه‌باز مدار را می‌بندد',
        code: "breaker = CircuitBreaker(1, 5)\ndef boom():\n    raise RuntimeError('x')\ntry:\n    breaker.call(boom, 0)\nexcept RuntimeError:\n    pass\nassert breaker.state == 'open'\nassert breaker.call(lambda: 'ok', 5) == 'ok'\nassert breaker.state == 'closed'\nassert breaker.call(lambda: 'ok', 6) == 'ok'",
      },
      {
        name: 'شکست در نیمه‌باز دوباره باز می‌کند',
        code: "breaker = CircuitBreaker(1, 5)\ndef boom():\n    raise RuntimeError('x')\ntry:\n    breaker.call(boom, 0)\nexcept RuntimeError:\n    pass\ntry:\n    breaker.call(boom, 5)\nexcept RuntimeError:\n    pass\nassert breaker.state == 'open'\ntry:\n    breaker.call(lambda: 'ok', 9)\n    raise AssertionError('cooldown تازه شروع شده است')\nexcept CircuitOpen:\n    pass",
      },
    ],
    hints: [
      'در __init__ سه چیز نگه دارید: state، failures و opened_at.',
      'در حالت open اول بررسی cooldown؛ اگر گذشت state را half_open کنید و بعد همان مسیر تلاش را ادامه بدهید.',
      'در half_open هیچ شماری لازم نیست: موفقیت یعنی closed با failures=0، شکست یعنی open با opened_at تازه.',
    ],
    solution:
      "class CircuitOpen(Exception):\n    pass\n\n\nclass CircuitBreaker:\n    def __init__(self, fail_threshold, cooldown):\n        self.fail_threshold = fail_threshold\n        self.cooldown = cooldown\n        self.state = 'closed'\n        self.failures = 0\n        self.opened_at = None\n\n    def call(self, fn, now):\n        if self.state == 'open':\n            if now - self.opened_at < self.cooldown:\n                raise CircuitOpen('circuit is open')\n            self.state = 'half_open'\n        if self.state == 'half_open':\n            try:\n                result = fn()\n            except Exception:\n                self.state = 'open'\n                self.opened_at = now\n                raise\n            self.state = 'closed'\n            self.failures = 0\n            return result\n        try:\n            result = fn()\n        except Exception:\n            self.failures += 1\n            if self.failures >= self.fail_threshold:\n                self.state = 'open'\n                self.opened_at = now\n            raise\n        self.failures = 0\n        return result\n",
  },
];
