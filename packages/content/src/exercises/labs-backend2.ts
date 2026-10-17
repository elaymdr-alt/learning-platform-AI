import type { Exercise } from './types.js';

/** Labs for SQL, API security and system design (Python standard library only). */
export const BACKEND_LABS_2: readonly Exercise[] = [
  {
    id: 'lab-sql',
    track: 'lab', course: 'sql', level: 3, skill_id: 'skl_databases-joins-aggregation', domain_slug: 'databases',
    title: 'آزمایشگاه: SQL واقعی — طراحی جدول، JOIN و تراکنش',
    description:
      'با ماژول sqlite3 پایتون: `setup(conn)` دو جدول بسازد: customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL) و orders(id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), amount REAL NOT NULL). `top_customers(conn, n)` با یک کوئری JOIN و GROUP BY لیست `(name, total)` مشتری‌ها را به ترتیب نزولی جمع خرید برگرداند (n تا). `transfer_order(conn, order_id, new_customer)` در یک تراکنش مالک سفارش را عوض کند و اگر مشتری جدید وجود نداشت ValueError بدهد و هیچ تغییری نماند.',
    concept: 'SQL را باید روی پایگاه داده‌ی واقعی تمرین کرد. JOIN جدول‌ها را به هم وصل می‌کند و GROUP BY خلاصه می‌سازد. تراکنش یعنی «همه یا هیچ»: اگر وسط کار خطا شد، rollback همه‌چیز را به حالت قبل برمی‌گرداند. همیشه مقدار را با ? پاس بدهید، نه با چسباندن رشته (جلوی SQL injection).',
    starter: 'import sqlite3\n\ndef setup(conn):\n    pass\n\ndef top_customers(conn, n):\n    pass\n\ndef transfer_order(conn, order_id, new_customer):\n    pass\n',
    tests: [
      {
        name: 'JOIN و GROUP BY',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nsetup(c)\nc.executemany('INSERT INTO customers VALUES (?, ?)', [(1, 'علی'), (2, 'سارا'), (3, 'رضا')])\nc.executemany('INSERT INTO orders(customer_id, amount) VALUES (?, ?)', [(1, 10), (2, 50), (1, 30), (3, 5)])\nassert top_customers(c, 2) == [('سارا', 50.0), ('علی', 40.0)]",
      },
      {
        name: 'تراکنش همه یا هیچ',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nsetup(c)\nc.execute(\"INSERT INTO customers VALUES (1, 'a')\")\nc.execute('INSERT INTO orders VALUES (1, 1, 9)')\nc.commit()\ntry:\n    transfer_order(c, 1, 99)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass\nassert c.execute('SELECT customer_id FROM orders WHERE id = 1').fetchone() == (1,)",
      },
      {
        name: 'انتقال موفق',
        code: "import sqlite3\nc = sqlite3.connect(':memory:')\nsetup(c)\nc.executemany('INSERT INTO customers VALUES (?, ?)', [(1, 'a'), (2, 'b')])\nc.execute('INSERT INTO orders VALUES (1, 1, 9)')\ntransfer_order(c, 1, 2)\nassert c.execute('SELECT customer_id FROM orders WHERE id = 1').fetchone() == (2,)",
      },
    ],
    hints: ['SELECT c.name, SUM(o.amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY total DESC LIMIT ?', 'با "with conn:" تراکنش بسازید؛ در صورت خطا خودش rollback می‌کند.'],
    solution:
      "import sqlite3\n\ndef setup(conn):\n    conn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)')\n    conn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), amount REAL NOT NULL)')\n    conn.commit()\n\ndef top_customers(conn, n):\n    rows = conn.execute('SELECT c.name, SUM(o.amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY total DESC LIMIT ?', (n,)).fetchall()\n    return [(name, float(total)) for name, total in rows]\n\ndef transfer_order(conn, order_id, new_customer):\n    with conn:\n        exists = conn.execute('SELECT 1 FROM customers WHERE id = ?', (new_customer,)).fetchone()\n        if exists is None:\n            raise ValueError('unknown customer')\n        conn.execute('UPDATE orders SET customer_id = ? WHERE id = ?', (new_customer, order_id))\n",
  },
  {
    id: 'lab-api-security',
    track: 'lab', course: 'api-security', level: 4, skill_id: 'skl_cybersecurity-authentication-passwords', domain_slug: 'cybersecurity',
    title: 'آزمایشگاه: امنیت API — هش رمز و توکن امضاشده',
    description:
      'سه تابع: `hash_password(pw, salt)` با hashlib.pbkdf2_hmac (sha256، ۱۰۰٬۰۰۰ دور) هش hex بدهد. `verify_password(pw, salt, expected)` با hmac.compare_digest مقایسه کند. `make_token(user_id, secret, expires_at)` رشته‌ای به شکل "user_id.expires_at.signature" بسازد که signature همان HMAC-SHA256 روی "user_id.expires_at" است. `read_token(token, secret, now)` اگر امضا درست و منقضی نشده بود user_id را برگرداند، وگرنه None.',
    concept: 'رمز را هیچ‌وقت ذخیره نکنید؛ هش کند و نمک‌دار ذخیره کنید تا نشت پایگاه داده رمزها را لو ندهد. امضای HMAC یعنی هر تغییری در توکن (مثلاً عوض کردن user_id) امضا را باطل می‌کند — همان ایده‌ی JWT. compare_digest جلوی حمله‌ی زمان‌سنجی را می‌گیرد.',
    starter: 'import hashlib, hmac\n\ndef hash_password(pw, salt):\n    pass\n\ndef verify_password(pw, salt, expected):\n    pass\n\ndef make_token(user_id, secret, expires_at):\n    pass\n\ndef read_token(token, secret, now):\n    pass\n',
    tests: [
      { name: 'هش و بررسی رمز', code: "h = hash_password('pass123', b'salt')\nassert len(h) == 64 and h != 'pass123'\nassert verify_password('pass123', b'salt', h) and not verify_password('wrong', b'salt', h)" },
      { name: 'توکن معتبر', code: "t = make_token('u42', b'k', 2000)\nassert read_token(t, b'k', 1000) == 'u42'" },
      { name: 'دست‌کاری و انقضا', code: "t = make_token('u42', b'k', 2000)\nforged = 'admin' + t[3:]\nassert read_token(forged, b'k', 1000) is None\nassert read_token(t, b'k', 3000) is None\nassert read_token(t, b'other', 1000) is None\nassert read_token('bad', b'k', 1) is None" },
    ],
    hints: ['hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, 100000).hex()', 'hmac.new(secret, payload.encode(), hashlib.sha256).hexdigest()'],
    solution:
      "import hashlib, hmac\n\ndef hash_password(pw, salt):\n    return hashlib.pbkdf2_hmac('sha256', pw.encode(), salt, 100000).hex()\n\ndef verify_password(pw, salt, expected):\n    return hmac.compare_digest(hash_password(pw, salt), expected)\n\ndef _sign(payload, secret):\n    return hmac.new(secret, payload.encode(), hashlib.sha256).hexdigest()\n\ndef make_token(user_id, secret, expires_at):\n    payload = f'{user_id}.{expires_at}'\n    return f'{payload}.{_sign(payload, secret)}'\n\ndef read_token(token, secret, now):\n    parts = token.rsplit('.', 2)\n    if len(parts) != 3:\n        return None\n    user_id, expires, signature = parts\n    if not hmac.compare_digest(_sign(f'{user_id}.{expires}', secret), signature):\n        return None\n    if not expires.isdigit() or int(expires) < now:\n        return None\n    return user_id\n",
  },
  {
    id: 'lab-system-design',
    track: 'lab', course: 'system-design', level: 4, skill_id: 'skl_system-design-reliability-tradeoffs', domain_slug: 'system-design',
    title: 'آزمایشگاه: محدودکننده‌ی نرخ و هش سازگار',
    description:
      'دو جزء کلیدی سیستم‌های بزرگ: (۱) کلاس `TokenBucket(capacity, refill_per_sec)` با متد `allow(now)` که اگر توکن داشت یکی مصرف کند و True بدهد، وگرنه False؛ توکن‌ها با گذشت زمان (ثانیه) پر می‌شوند و از capacity بیشتر نمی‌شوند. (۲) کلاس `HashRing(nodes, replicas=50)` با متد `node_for(key)` که کلید را با هش MD5 روی حلقه به نزدیک‌ترین گره‌ی ساعت‌گرد نگاشت کند.',
    concept: 'Token bucket الگوریتم استاندارد محدودیت نرخ است: اجازه‌ی انفجار کوتاه تا اندازه‌ی سطل و نرخ متوسط ثابت. هش سازگار در کش و پایگاه‌داده‌ی توزیع‌شده به کار می‌رود: با اضافه شدن یک سرور فقط بخش کوچکی از کلیدها جابه‌جا می‌شوند، نه همه.',
    starter: 'import bisect, hashlib\n\nclass TokenBucket:\n    def __init__(self, capacity, refill_per_sec):\n        pass\n\nclass HashRing:\n    def __init__(self, nodes, replicas=50):\n        pass\n',
    tests: [
      { name: 'انفجار تا ظرفیت', code: 'b = TokenBucket(3, 1)\nassert [b.allow(0) for _ in range(4)] == [True, True, True, False]' },
      { name: 'پر شدن با زمان', code: 'b = TokenBucket(2, 1)\nb.allow(0); b.allow(0)\nassert b.allow(0.5) is False and b.allow(1.0) is True\nassert TokenBucket(2, 10).allow(100) is True' },
      { name: 'هش سازگار پایدار', code: "r = HashRing(['a', 'b', 'c'])\nassert r.node_for('user:1') == r.node_for('user:1') and r.node_for('x') in {'a', 'b', 'c'}" },
      { name: 'جابه‌جایی کم با گره‌ی جدید', code: "keys = [f'k{i}' for i in range(1000)]\nr1 = HashRing(['a', 'b', 'c']); r2 = HashRing(['a', 'b', 'c', 'd'])\nmoved = sum(r1.node_for(k) != r2.node_for(k) for k in keys)\nassert 100 < moved < 450, moved" },
    ],
    hints: ['tokens = min(capacity, tokens + (now - last) * refill)', 'برای هر گره replicas نقطه‌ی هش روی حلقه بگذارید و با bisect نزدیک‌ترین را پیدا کنید.'],
    solution:
      "import bisect, hashlib\n\nclass TokenBucket:\n    def __init__(self, capacity, refill_per_sec):\n        self.capacity = capacity\n        self.refill = refill_per_sec\n        self.tokens = capacity\n        self.last = None\n\n    def allow(self, now):\n        if self.last is not None:\n            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill)\n        self.last = now\n        if self.tokens >= 1:\n            self.tokens -= 1\n            return True\n        return False\n\ndef _h(value):\n    return int(hashlib.md5(value.encode()).hexdigest(), 16)\n\nclass HashRing:\n    def __init__(self, nodes, replicas=50):\n        self.ring = sorted((_h(f'{n}#{i}'), n) for n in nodes for i in range(replicas))\n        self.keys = [k for k, _ in self.ring]\n\n    def node_for(self, key):\n        i = bisect.bisect(self.keys, _h(key)) % len(self.ring)\n        return self.ring[i][1]\n",
  },
];
