import type { Exercise } from './types.js';

/** Labs for React, Node.js, mobile and Android: the logic of each platform, runnable on Node. */
export const WEB_LABS_2: readonly Exercise[] = [
  {
    id: 'lab-react', track: 'lab', course: 'react', level: 4, language: 'typescript',
    skill_id: 'skl_frontend-state', domain_slug: 'frontend',
    title: 'آزمایشگاه: مدیریت state با reducer (مغز یک اپ React)',
    description:
      'reducer یک اپ کارها را بنویسید و export کنید: `todoReducer(state, action)` که state شکل `{ todos: {id, text, done}[], filter: "all"|"active"|"done" }` دارد. actionها: `{type:"add", text}` (id = بزرگ‌ترین id + 1، متن خالی نادیده)، `{type:"toggle", id}`، `{type:"remove", id}`، `{type:"filter", value}`. هرگز state قبلی را تغییر ندهید (immutable). همچنین `visibleTodos(state)` کارهای قابل‌نمایش را بر اساس filter بدهد.',
    concept: 'در React رابط کاربری تابعی از state است. useReducer همه‌ی تغییرات را در یک تابع خالص جمع می‌کند که تست‌پذیر است. تغییر ندادن state قبلی حیاتی است؛ React با مقایسه‌ی مرجع می‌فهمد چه چیزی باید دوباره رندر شود. داده‌ی مشتق‌شده (visibleTodos) را ذخیره نکنید، محاسبه کنید.',
    starter: 'export function todoReducer(state, action) {\n  return state;\n}\n\nexport function visibleTodos(state) {\n  return state.todos;\n}\n',
    tests: [
      { name: 'افزودن و تغییر وضعیت', code: "let s = { todos: [], filter: 'all' };\ns = sol.todoReducer(s, { type: 'add', text: 'خرید' });\ns = sol.todoReducer(s, { type: 'add', text: 'ورزش' });\ns = sol.todoReducer(s, { type: 'toggle', id: 1 });\nassert.deepEqual(s.todos, [{ id: 1, text: 'خرید', done: true }, { id: 2, text: 'ورزش', done: false }]);\nassert.equal(sol.todoReducer(s, { type: 'add', text: '  ' }).todos.length, 2);" },
      { name: 'immutable', code: "const s0 = Object.freeze({ todos: Object.freeze([Object.freeze({ id: 1, text: 'a', done: false })]), filter: 'all' });\nconst s1 = sol.todoReducer(s0, { type: 'toggle', id: 1 });\nassert.notEqual(s1, s0); assert.equal(s0.todos[0].done, false); assert.equal(s1.todos[0].done, true);" },
      { name: 'حذف و فیلتر', code: "let s = { todos: [{ id: 1, text: 'a', done: true }, { id: 2, text: 'b', done: false }], filter: 'all' };\nassert.deepEqual(sol.visibleTodos(sol.todoReducer(s, { type: 'filter', value: 'active' })).map((t) => t.id), [2]);\nassert.deepEqual(sol.todoReducer(s, { type: 'remove', id: 1 }).todos.map((t) => t.id), [2]);" },
    ],
    hints: ['switch (action.type) و برای هر حالت یک شیء جدید با spread برگردانید.', 'toggle: todos.map((t) => t.id === action.id ? { ...t, done: !t.done } : t)'],
    solution:
      "export function todoReducer(state, action) {\n  switch (action.type) {\n    case 'add': {\n      if (!action.text || !action.text.trim()) return state;\n      const id = state.todos.reduce((m, t) => Math.max(m, t.id), 0) + 1;\n      return { ...state, todos: [...state.todos, { id, text: action.text, done: false }] };\n    }\n    case 'toggle':\n      return { ...state, todos: state.todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)) };\n    case 'remove':\n      return { ...state, todos: state.todos.filter((t) => t.id !== action.id) };\n    case 'filter':\n      return { ...state, filter: action.value };\n    default:\n      return state;\n  }\n}\n\nexport function visibleTodos(state) {\n  if (state.filter === 'active') return state.todos.filter((t) => !t.done);\n  if (state.filter === 'done') return state.todos.filter((t) => t.done);\n  return state.todos;\n}\n",
  },
  {
    id: 'lab-nodejs', track: 'lab', course: 'nodejs', level: 4, language: 'typescript',
    skill_id: 'skl_backend-and-api-reliability', domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: رویدادها و پردازش جریانی در Node',
    description:
      'دو چیز export کنید: (۱) کلاس `OrderEvents` که از EventEmitter (node:events) ارث می‌برد و متد `place(order)` دارد: اگر order.qty <= 0 رویداد "rejected" با order را emit کند، وگرنه "placed". (۲) تابع async `sumCsvStream(chunks)` که یک async iterable از تکه‌های متن CSV (سطرهای "symbol,amount" که ممکن است وسط سطر بریده شده باشند) را بخواند و دیکشنری جمع amount هر symbol را برگرداند.',
    concept: 'Node رویدادمحور است: به‌جای صبر کردن، به رویدادها گوش می‌دهد. پردازش جریانی یعنی فایل چند گیگابایتی را تکه‌تکه بخوانید بدون اینکه حافظه پر شود. نکته‌ی حرفه‌ای: تکه‌ها روی مرز سطر بریده نمی‌شوند؛ باید باقی‌مانده را تا تکه‌ی بعد نگه دارید.',
    starter: "import { EventEmitter } from 'node:events';\n\nexport class OrderEvents extends EventEmitter {\n  place(order) {}\n}\n\nexport async function sumCsvStream(chunks) {\n  return {};\n}\n",
    tests: [
      { name: 'رویدادها', code: "const e = new sol.OrderEvents();\nconst seen = [];\ne.on('placed', (o) => seen.push(['p', o.id])); e.on('rejected', (o) => seen.push(['r', o.id]));\ne.place({ id: 1, qty: 2 }); e.place({ id: 2, qty: 0 });\nassert.deepEqual(seen, [['p', 1], ['r', 2]]);" },
      { name: 'تکه‌های بریده‌شده', code: "async function* gen() { yield 'BTC,1.5\\nETH,'; yield '2\\nBTC,0.5\\n'; yield 'ETH,1'; }\nassert.deepEqual(await sol.sumCsvStream(gen()), { BTC: 2, ETH: 3 });" },
    ],
    hints: ['class ... extends EventEmitter و this.emit(name, order).', 'buffer += chunk؛ سطرهای کامل را با split("\\n") جدا کنید و آخری را در buffer نگه دارید.'],
    solution:
      "import { EventEmitter } from 'node:events';\n\nexport class OrderEvents extends EventEmitter {\n  place(order) {\n    this.emit(order.qty <= 0 ? 'rejected' : 'placed', order);\n  }\n}\n\nexport async function sumCsvStream(chunks) {\n  const totals = {};\n  let buffer = '';\n  const add = (line) => {\n    if (!line.trim()) return;\n    const [symbol, amount] = line.split(',');\n    totals[symbol] = (totals[symbol] ?? 0) + Number(amount);\n  };\n  for await (const chunk of chunks) {\n    buffer += chunk;\n    const lines = buffer.split('\\n');\n    buffer = lines.pop();\n    lines.forEach(add);\n  }\n  add(buffer);\n  return totals;\n}\n",
  },
  {
    id: 'lab-mobile', track: 'lab', course: 'mobile', level: 3, language: 'typescript',
    skill_id: 'skl_frontend-components', domain_slug: 'frontend',
    title: 'آزمایشگاه: ناوبری پشته‌ای اپ موبایل',
    description:
      'منطق ناوبری اپ‌های موبایل (مثل React Navigation در Expo) را بسازید و export کنید: `navReducer(state, action)` با state شکل `{ stack: {name, params}[] }`. actionها: `{type:"push", name, params}`، `{type:"pop"}` (صفحه‌ی اول هیچ‌وقت حذف نشود)، `{type:"replace", name, params}` (صفحه‌ی بالایی را عوض کند)، `{type:"reset", name}` (فقط یک صفحه بماند). و `current(state)` صفحه‌ی بالایی را بدهد.',
    concept: 'اپ موبایل صفحه‌ها را مثل یک پشته روی هم می‌گذارد؛ دکمه‌ی بازگشت یعنی pop. replace برای جایی است که کاربر نباید برگردد (مثلاً بعد از ورود)، و reset برای خروج از حساب. فهم این مدل، ناوبری هر فریم‌ورک موبایل را ساده می‌کند.',
    starter: 'export function navReducer(state, action) {\n  return state;\n}\n\nexport function current(state) {\n  return state.stack[0];\n}\n',
    tests: [
      { name: 'push و pop', code: "let s = { stack: [{ name: 'Home', params: {} }] };\ns = sol.navReducer(s, { type: 'push', name: 'Detail', params: { id: 7 } });\nassert.deepEqual(sol.current(s), { name: 'Detail', params: { id: 7 } });\ns = sol.navReducer(sol.navReducer(s, { type: 'pop' }), { type: 'pop' });\nassert.equal(s.stack.length, 1); assert.equal(sol.current(s).name, 'Home');" },
      { name: 'replace و reset', code: "let s = { stack: [{ name: 'Home', params: {} }, { name: 'Login', params: {} }] };\ns = sol.navReducer(s, { type: 'replace', name: 'Profile', params: {} });\nassert.deepEqual(s.stack.map((x) => x.name), ['Home', 'Profile']);\ns = sol.navReducer(s, { type: 'reset', name: 'Welcome' });\nassert.deepEqual(s.stack, [{ name: 'Welcome', params: {} }]);" },
    ],
    hints: ['push: { stack: [...state.stack, { name, params }] }', 'current: آخرین عنصر stack.'],
    solution:
      "export function navReducer(state, action) {\n  switch (action.type) {\n    case 'push':\n      return { stack: [...state.stack, { name: action.name, params: action.params ?? {} }] };\n    case 'pop':\n      return state.stack.length > 1 ? { stack: state.stack.slice(0, -1) } : state;\n    case 'replace':\n      return { stack: [...state.stack.slice(0, -1), { name: action.name, params: action.params ?? {} }] };\n    case 'reset':\n      return { stack: [{ name: action.name, params: {} }] };\n    default:\n      return state;\n  }\n}\n\nexport function current(state) {\n  return state.stack[state.stack.length - 1];\n}\n",
  },
  {
    id: 'lab-android-kotlin', track: 'lab', course: 'android-kotlin', level: 3, language: 'typescript',
    skill_id: 'skl_frontend-state', domain_slug: 'frontend',
    title: 'آزمایشگاه: چرخه‌ی عمر Activity در اندروید',
    description:
      'مهم‌ترین مفهوم اندروید را مدل کنید (منطق، مستقل از زبان). کلاس `Lifecycle` را export کنید با `state` (ابتدا "INITIALIZED") و متد `handle(event)` برای رویدادهای "create"، "start"، "resume"، "pause"، "stop"، "destroy". انتقال‌های مجاز: INITIALIZED→create→CREATED، CREATED→start→STARTED، STARTED→resume→RESUMED، RESUMED→pause→STARTED، STARTED→stop→CREATED، CREATED→destroy→DESTROYED. رویداد نامجاز Error بدهد. متد `rotate()` شبیه‌سازی چرخش صفحه باشد: Activity نابود و از نو ساخته می‌شود و مقدار `saved` (ذخیره‌شده با `save(value)`) باید بعد از چرخش باقی بماند.',
    concept: 'اندروید هر وقت لازم بداند Activity را متوقف یا نابود می‌کند (چرخش صفحه، کمبود حافظه). اپی که این چرخه را نفهمد، با هر چرخش داده‌ی کاربر را از دست می‌دهد. برای همین state را در ViewModel یا SavedState نگه می‌داریم — همان کاری که save در این تمرین می‌کند.',
    starter: "export class Lifecycle {\n  state = 'INITIALIZED';\n  handle(event) {}\n}\n",
    tests: [
      { name: 'مسیر کامل', code: "const l = new sol.Lifecycle();\nfor (const e of ['create', 'start', 'resume']) l.handle(e);\nassert.equal(l.state, 'RESUMED');\nfor (const e of ['pause', 'stop', 'destroy']) l.handle(e);\nassert.equal(l.state, 'DESTROYED');" },
      { name: 'انتقال نامجاز', code: "const l = new sol.Lifecycle();\nassert.throws(() => l.handle('resume'));" },
      { name: 'چرخش صفحه داده را حفظ کند', code: "const l = new sol.Lifecycle();\n['create', 'start', 'resume'].forEach((e) => l.handle(e));\nl.save({ draft: 'متن نیمه‌کاره' });\nl.rotate();\nassert.equal(l.state, 'RESUMED');\nassert.deepEqual(l.saved, { draft: 'متن نیمه‌کاره' });" },
    ],
    hints: ['یک جدول انتقال: { INITIALIZED: { create: "CREATED" }, ... }', 'rotate: pause, stop, destroy، بعد state = INITIALIZED و دوباره create, start, resume؛ saved را دست نزنید.'],
    solution:
      "const NEXT = {\n  INITIALIZED: { create: 'CREATED' },\n  CREATED: { start: 'STARTED', destroy: 'DESTROYED' },\n  STARTED: { resume: 'RESUMED', stop: 'CREATED' },\n  RESUMED: { pause: 'STARTED' },\n  DESTROYED: {},\n};\n\nexport class Lifecycle {\n  state = 'INITIALIZED';\n  saved = undefined;\n  handle(event) {\n    const next = NEXT[this.state][event];\n    if (!next) throw new Error(`cannot ${event} from ${this.state}`);\n    this.state = next;\n  }\n  save(value) {\n    this.saved = value;\n  }\n  rotate() {\n    ['pause', 'stop', 'destroy'].forEach((e) => this.handle(e));\n    this.state = 'INITIALIZED';\n    ['create', 'start', 'resume'].forEach((e) => this.handle(e));\n  }\n}\n",
  },
];
