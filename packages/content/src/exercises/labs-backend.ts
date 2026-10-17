import type { Exercise } from './types.js';

/** Academy labs for programming, Python and backend courses (Python standard library only). */
export const BACKEND_LABS: readonly Exercise[] = [
  {
    id: 'lab-python',
    track: 'lab', course: 'python', level: 3, skill_id: 'skl_py-classes', domain_slug: 'python',
    title: 'آزمایشگاه: تحلیل‌گر لاگ با کلاس و ژنراتور',
    description:
      'کلاس `LogAnalyzer(lines)` بسازید. هر خط شکل "LEVEL message" دارد (مثلاً "ERROR db down"). متد `levels()` یک ژنراتور باشد که سطح هر خط را yield کند. متد `count()` دیکشنری تعداد هر سطح را بدهد. متد `errors()` لیست پیام‌های ERROR را بدهد. خط‌های خالی نادیده گرفته شوند.',
    concept: 'کلاس داده و رفتار را کنار هم نگه می‌دارد و ژنراتور اجازه می‌دهد میلیون‌ها خط را بدون پر کردن حافظه پردازش کنید. collections.Counter ابزار استاندارد شمارش است.',
    starter: 'class LogAnalyzer:\n    def __init__(self, lines):\n        pass\n',
    tests: [
      { name: 'شمارش سطح‌ها', code: "a = LogAnalyzer(['INFO up', 'ERROR db down', '', 'ERROR disk', 'WARN slow'])\nassert a.count() == {'INFO': 1, 'ERROR': 2, 'WARN': 1}" },
      { name: 'پیام‌های خطا', code: "assert LogAnalyzer(['ERROR db down', 'INFO x']).errors() == ['db down']" },
      { name: 'ژنراتور باشد', code: "import types\nassert isinstance(LogAnalyzer(['INFO a']).levels(), types.GeneratorType)" },
    ],
    hints: ['در __init__ خط‌های خالی را فیلتر و ذخیره کنید.', 'line.split(" ", 1) سطح و پیام را جدا می‌کند.'],
    solution:
      "from collections import Counter\n\nclass LogAnalyzer:\n    def __init__(self, lines):\n        self.lines = [l for l in lines if l.strip()]\n\n    def levels(self):\n        for line in self.lines:\n            yield line.split(' ', 1)[0]\n\n    def count(self):\n        return dict(Counter(self.levels()))\n\n    def errors(self):\n        return [l.split(' ', 1)[1] for l in self.lines if l.startswith('ERROR ')]\n",
  },
  {
    id: 'lab-programming-foundations',
    track: 'lab', course: 'programming-foundations', level: 2, skill_id: 'skl_programming-and-algorithms-functions', domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: حل مسئله با تجزیه — اعتبارسنجی رمز عبور',
    description:
      'تابع `check_password(pw)` لیستی از مشکلات را برگرداند (لیست خالی یعنی قبول). قواعد و پیام‌ها دقیقاً: کمتر از ۸ نویسه → "short"، بدون رقم → "no digit"، بدون حرف بزرگ → "no upper"، داشتن فاصله → "space". ترتیب پیام‌ها همین ترتیب باشد. هر قاعده را در یک تابع کوچک جدا بنویسید.',
    concept: 'تجزیه‌ی مسئله یعنی هر قاعده یک تابع کوچک و قابل تست؛ تابع اصلی فقط آن‌ها را کنار هم می‌گذارد. این الگو کد را خوانا و افزودن قاعده‌ی جدید را آسان می‌کند.',
    starter: 'def check_password(pw):\n    pass\n',
    tests: [
      { name: 'رمز قوی', code: "assert check_password('Secure123') == []" },
      { name: 'چند مشکل به ترتیب', code: "assert check_password('abc') == ['short', 'no digit', 'no upper']" },
      { name: 'فاصله', code: "assert check_password('Good Pass1') == ['space']" },
    ],
    hints: ['any(c.isdigit() for c in pw) برای رقم.', 'لیست (شرط، پیام) بسازید و پیام‌های شرط‌های برقرار را جمع کنید.'],
    solution:
      "def is_short(pw):\n    return len(pw) < 8\n\ndef no_digit(pw):\n    return not any(c.isdigit() for c in pw)\n\ndef no_upper(pw):\n    return not any(c.isupper() for c in pw)\n\ndef has_space(pw):\n    return ' ' in pw\n\nRULES = [(is_short, 'short'), (no_digit, 'no digit'), (no_upper, 'no upper'), (has_space, 'space')]\n\ndef check_password(pw):\n    return [msg for rule, msg in RULES if rule(pw)]\n",
  },
  {
    id: 'lab-dsa',
    track: 'lab', course: 'dsa', level: 4, skill_id: 'skl_programming-and-algorithms-data-structures', domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: کش LRU و کوتاه‌ترین مسیر',
    description:
      'دو بخش: (۱) کلاس `LRUCache(capacity)` با `get(key)` (اگر نبود -1) و `put(key, value)`؛ وقتی پر شد، کلیدی که مدت‌ها استفاده نشده حذف شود. هر دو در O(1). (۲) تابع `shortest_path(graph, start, goal)` در گراف بدون وزن (دیکشنری گره → لیست همسایه‌ها) کوتاه‌ترین مسیر را به‌صورت لیست گره‌ها بدهد یا None.',
    concept: 'LRU همان کشی است که در مرورگرها و پایگاه‌داده‌ها می‌بینید؛ OrderedDict ترتیب استفاده را در O(1) نگه می‌دارد. BFS در گراف بدون وزن تضمین می‌کند اولین باری که به مقصد می‌رسید، کوتاه‌ترین مسیر است.',
    starter: 'class LRUCache:\n    def __init__(self, capacity):\n        pass\n\ndef shortest_path(graph, start, goal):\n    pass\n',
    tests: [
      { name: 'LRU حذف قدیمی‌ترین', code: 'c = LRUCache(2)\nc.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)\nassert c.get(2) == -1 and c.get(1) == 1 and c.get(3) == 3' },
      { name: 'به‌روزرسانی مقدار', code: "c = LRUCache(1)\nc.put('a', 1); c.put('a', 5)\nassert c.get('a') == 5" },
      { name: 'کوتاه‌ترین مسیر', code: "g = {'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': ['E'], 'E': []}\nassert shortest_path(g, 'A', 'E') in (['A', 'B', 'D', 'E'], ['A', 'C', 'D', 'E'])" },
      { name: 'بدون مسیر', code: "assert shortest_path({'A': [], 'B': []}, 'A', 'B') is None" },
    ],
    hints: ['OrderedDict.move_to_end و popitem(last=False).', 'BFS با deque و دیکشنری parent برای بازسازی مسیر.'],
    solution:
      "from collections import OrderedDict, deque\n\nclass LRUCache:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.data = OrderedDict()\n\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        self.data.move_to_end(key)\n        return self.data[key]\n\n    def put(self, key, value):\n        self.data[key] = value\n        self.data.move_to_end(key)\n        if len(self.data) > self.capacity:\n            self.data.popitem(last=False)\n\ndef shortest_path(graph, start, goal):\n    parent = {start: None}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        if node == goal:\n            path = []\n            while node is not None:\n                path.append(node)\n                node = parent[node]\n            return path[::-1]\n        for nxt in graph.get(node, []):\n            if nxt not in parent:\n                parent[nxt] = node\n                queue.append(nxt)\n    return None\n",
  },
  {
    id: 'lab-git',
    track: 'lab', course: 'git', level: 3, skill_id: 'skl_git-and-github-branches', domain_slug: 'git-and-github',
    title: 'آزمایشگاه: Git از درون — پیدا کردن merge-base',
    description:
      'تاریخچه‌ی Git یک گراف است: هر کامیت به والد(های)ش اشاره می‌کند. با دیکشنری `parents` (کامیت → لیست والدها) تابع `ancestors(parents, commit)` مجموعه‌ی خود کامیت و همه‌ی اجدادش را بدهد، و `merge_base(parents, a, b)` نزدیک‌ترین جد مشترک را بدهد (همان کاری که git merge-base می‌کند): جد مشترکی که هیچ جد مشترک دیگری از نسل او نباشد.',
    concept: 'Git برای merge باید بداند دو شاخه از کجا جدا شده‌اند؛ آن نقطه merge-base است و تفاوت‌ها نسبت به آن محاسبه می‌شوند. فهمیدن اینکه تاریخچه یک گراف جهت‌دار است، rebase و conflict را قابل درک می‌کند.',
    starter: 'def ancestors(parents, commit):\n    pass\n\ndef merge_base(parents, a, b):\n    pass\n',
    tests: [
      { name: 'اجداد', code: "p = {'c1': [], 'c2': ['c1'], 'c3': ['c2']}\nassert ancestors(p, 'c3') == {'c1', 'c2', 'c3'}" },
      { name: 'نقطه‌ی جدا شدن دو شاخه', code: "p = {'c1': [], 'c2': ['c1'], 'f1': ['c2'], 'f2': ['f1'], 'm1': ['c2'], 'm2': ['m1']}\nassert merge_base(p, 'f2', 'm2') == 'c2'" },
      { name: 'یکی جد دیگری', code: "p = {'c1': [], 'c2': ['c1'], 'c3': ['c2']}\nassert merge_base(p, 'c3', 'c2') == 'c2'" },
    ],
    hints: ['ancestors را با پشته یا بازگشت پیمایش کنید.', 'اشتراک دو مجموعه‌ی اجداد را بگیرید و آن که اجداد بقیه را در خود دارد (بزرگ‌ترین مجموعه‌ی اجداد) انتخاب کنید.'],
    solution:
      "def ancestors(parents, commit):\n    seen, stack = set(), [commit]\n    while stack:\n        c = stack.pop()\n        if c not in seen:\n            seen.add(c)\n            stack.extend(parents.get(c, []))\n    return seen\n\ndef merge_base(parents, a, b):\n    common = ancestors(parents, a) & ancestors(parents, b)\n    return max(common, key=lambda c: len(ancestors(parents, c)))\n",
  },
  {
    id: 'lab-fastapi',
    track: 'lab', course: 'fastapi', level: 3, skill_id: 'skl_backend-and-api-validation-errors', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: هسته‌ی یک API — مسیریابی، اعتبارسنجی و کد وضعیت',
    description:
      'یک API کوچک بدون فریم‌ورک بسازید تا بفهمید FastAPI زیر پوست چه می‌کند. کلاس `TodoAPI` با متد `handle(method, path, body=None)` که `(status, data)` برمی‌گرداند: `POST /todos` با body شامل title (رشته‌ی غیرخالی، حداکثر ۱۰۰ نویسه) → 201 و آیتم `{"id":1,"title":...,"done":False}`؛ title نامعتبر → 422 و `{"error":"title"}`. `GET /todos` → 200 و لیست. `GET /todos/<id>` → 200 یا 404. `DELETE /todos/<id>` → 204 و None یا 404. مسیر ناشناخته → 404.',
    concept: 'هر فریم‌ورک بک‌اند همین سه کار را می‌کند: مسیر را به تابع وصل می‌کند، ورودی را اعتبارسنجی می‌کند و کد وضعیت درست برمی‌گرداند. 201 برای ساختن، 204 برای حذف بدون بدنه، 404 برای نبودن و 422 برای ورودی نامعتبر — همان چیزی که FastAPI با Pydantic خودکار می‌دهد.',
    starter: 'class TodoAPI:\n    def __init__(self):\n        self.items = {}\n        self.next_id = 1\n\n    def handle(self, method, path, body=None):\n        pass\n',
    tests: [
      { name: 'ساختن و خواندن', code: "api = TodoAPI()\nassert api.handle('POST', '/todos', {'title': 'خرید'}) == (201, {'id': 1, 'title': 'خرید', 'done': False})\nassert api.handle('GET', '/todos/1')[0] == 200 and len(api.handle('GET', '/todos')[1]) == 1" },
      { name: 'اعتبارسنجی', code: "api = TodoAPI()\nassert api.handle('POST', '/todos', {'title': ''}) == (422, {'error': 'title'})\nassert api.handle('POST', '/todos', {'title': 'x' * 101})[0] == 422\nassert api.handle('POST', '/todos', {})[0] == 422" },
      { name: 'حذف و 404', code: "api = TodoAPI()\napi.handle('POST', '/todos', {'title': 'a'})\nassert api.handle('DELETE', '/todos/1') == (204, None)\nassert api.handle('GET', '/todos/1')[0] == 404 and api.handle('GET', '/nope')[0] == 404" },
    ],
    hints: ['path.strip("/").split("/") را تجزیه کنید.', 'اعتبارسنجی را در یک تابع جدا بنویسید.'],
    solution:
      "class TodoAPI:\n    def __init__(self):\n        self.items = {}\n        self.next_id = 1\n\n    def handle(self, method, path, body=None):\n        parts = path.strip('/').split('/')\n        if parts[0] != 'todos' or len(parts) > 2:\n            return 404, {'error': 'not found'}\n        if len(parts) == 1:\n            if method == 'GET':\n                return 200, list(self.items.values())\n            if method == 'POST':\n                title = (body or {}).get('title')\n                if not isinstance(title, str) or not title.strip() or len(title) > 100:\n                    return 422, {'error': 'title'}\n                item = {'id': self.next_id, 'title': title, 'done': False}\n                self.items[self.next_id] = item\n                self.next_id += 1\n                return 201, item\n            return 405, {'error': 'method'}\n        if not parts[1].isdigit() or int(parts[1]) not in self.items:\n            return 404, {'error': 'not found'}\n        item_id = int(parts[1])\n        if method == 'GET':\n            return 200, self.items[item_id]\n        if method == 'DELETE':\n            del self.items[item_id]\n            return 204, None\n        return 405, {'error': 'method'}\n",
  },
];
