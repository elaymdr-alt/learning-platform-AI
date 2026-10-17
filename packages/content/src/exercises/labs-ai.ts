import type { Exercise } from './types.js';

/** Academy labs for the AI courses. Models are faked so every lab runs offline and deterministically. */
export const AI_LABS: readonly Exercise[] = [
  {
    id: 'lab-ai-agents',
    track: 'lab',
    course: 'ai-agents',
    level: 4,
    skill_id: 'skl_ai-agents-tools-function-calling',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: ساخت حلقه‌ی ReAct از صفر',
    description:
      'تابع `run_agent(llm, tools, question, max_steps=5)` را بنویسید. در هر گام `llm(history)` صدا زده می‌شود و یک دیکشنری برمی‌گرداند: یا `{"action": نام_ابزار, "input": ورودی}` یا `{"final": پاسخ}`. اگر action بود، ابزار را با ورودی اجرا کنید و `{"observation": نتیجه}` را به history اضافه کنید. اگر final بود، پاسخ را برگردانید. اگر ابزار وجود نداشت، `{"observation": "error: unknown tool"}` اضافه کنید. اگر به max_steps رسیدید، "stopped" برگردانید. history لیستی است که با `{"question": question}` شروع می‌شود و هر خروجی llm هم به آن اضافه می‌شود.',
    concept:
      'قلب هر عامل همین حلقه است: مدل فکر می‌کند و کنشی انتخاب می‌کند، کد شما کنش را اجرا می‌کند و مشاهده را به مدل برمی‌گرداند. سقف گام‌ها مهم‌ترین گارد ایمنی است تا عامل در حلقه‌ی بی‌پایان هزینه نسوزاند، و خطای ابزار ناشناخته باید به مدل برگردد تا خودش را اصلاح کند، نه اینکه برنامه بشکند.',
    starter: 'def run_agent(llm, tools, question, max_steps=5):\n    history = [{"question": question}]\n    # کد شما\n    pass\n',
    tests: [
      {
        name: 'استفاده از ابزار و پاسخ نهایی',
        code: "steps = iter([{'action': 'add', 'input': (2, 3)}, {'final': 'جواب ۵ است'}])\nseen = []\ndef llm(h):\n    seen.append(list(h))\n    return next(steps)\nassert run_agent(llm, {'add': lambda p: p[0] + p[1]}, 'دو به علاوه سه؟') == 'جواب ۵ است'\nassert {'observation': 5} in seen[1]",
      },
      {
        name: 'ابزار ناشناخته به مدل گزارش شود',
        code: "steps = iter([{'action': 'nope', 'input': 1}, {'final': 'ok'}])\nhist = []\ndef llm(h):\n    hist.append(list(h))\n    return next(steps)\nassert run_agent(llm, {}, 'q') == 'ok'\nassert {'observation': 'error: unknown tool'} in hist[1]",
      },
      { name: 'سقف گام‌ها', code: "assert run_agent(lambda h: {'action': 'echo', 'input': 1}, {'echo': lambda x: x}, 'q', max_steps=3) == 'stopped'" },
      {
        name: 'تاریخچه با پرسش شروع شود',
        code: "first = []\ndef llm(h):\n    first.append(h[0])\n    return {'final': 'x'}\nrun_agent(llm, {}, 'سلام')\nassert first[0] == {'question': 'سلام'}",
      },
    ],
    hints: ['یک حلقه‌ی for به تعداد max_steps بزنید و در هر دور reply = llm(history) و history.append(reply).', 'اگر "final" در reply بود return کنید؛ وگرنه ابزار را از tools.get بگیرید.'],
    solution:
      "def run_agent(llm, tools, question, max_steps=5):\n    history = [{'question': question}]\n    for _ in range(max_steps):\n        reply = llm(history)\n        history.append(reply)\n        if 'final' in reply:\n            return reply['final']\n        tool = tools.get(reply.get('action'))\n        if tool is None:\n            history.append({'observation': 'error: unknown tool'})\n        else:\n            history.append({'observation': tool(reply.get('input'))})\n    return 'stopped'\n",
  },
  {
    id: 'lab-llm-prompting',
    track: 'lab',
    course: 'llm-prompting',
    level: 3,
    skill_id: 'skl_prompt-engineering-structured-output',
    domain_slug: 'prompt-engineering',
    title: 'آزمایشگاه: قالب پرامپت حرفه‌ای و خروجی ساختاریافته',
    description:
      'دو تابع بنویسید. `build_prompt(role, task, context, rules, examples)` یک رشته بسازد که بخش‌ها را با تگ‌های XML جدا کند: `<role>`، `<task>`، `<context>`، `<rules>` (هر قاعده در یک خط با "- ") و برای هر مثال `<example>` با ورودی و خروجی. `parse_json_reply(text)` اولین شیء JSON داخل پاسخ مدل را پیدا کند (مدل‌ها اغلب قبل و بعدش متن یا ```json می‌نویسند) و دیکشنری برگرداند؛ اگر پیدا نشد ValueError بدهد.',
    concept:
      'جدا کردن صریح بخش‌های پرامپت با تگ، مدل را از قاطی کردن دستور و داده نجات می‌دهد و جلوی بخشی از حمله‌ی تزریق را می‌گیرد. در محصول واقعی هیچ‌وقت فرض نکنید مدل فقط JSON برمی‌گرداند؛ همیشه با یک تجزیه‌گر مقاوم خروجی را استخراج و اعتبارسنجی کنید.',
    starter: 'import json\n\ndef build_prompt(role, task, context, rules, examples):\n    pass\n\ndef parse_json_reply(text):\n    pass\n',
    tests: [
      {
        name: 'بخش‌ها با تگ جدا شوند',
        code: "p = build_prompt('تحلیلگر', 'خلاصه کن', 'متن', ['کوتاه', 'فارسی'], [('ورودی ۱', 'خروجی ۱')])\nfor tag in ['<role>', '</role>', '<task>', '<context>', '<rules>', '<example>']:\n    assert tag in p, tag\nassert '- کوتاه' in p and '- فارسی' in p\nassert p.index('<role>') < p.index('<task>') < p.index('<context>')",
      },
      { name: 'JSON داخل متن', code: "assert parse_json_reply('حتما! ```json\\n{\"score\": 8, \"ok\": true}\\n``` امیدوارم') == {'score': 8, 'ok': True}" },
      { name: 'JSON تودرتو', code: "assert parse_json_reply('x {\"a\": {\"b\": [1, 2]}} y') == {'a': {'b': [1, 2]}}" },
      { name: 'بدون JSON خطا بدهد', code: "try:\n    parse_json_reply('هیچ')\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass" },
    ],
    hints: ['برای rules از "\\n".join("- " + r for r in rules) استفاده کنید.', 'در parse از json.JSONDecoder().raw_decode روی هر موقعیتی که "{" دارد استفاده کنید.'],
    solution:
      "import json\n\ndef build_prompt(role, task, context, rules, examples):\n    parts = [f'<role>{role}</role>', f'<task>{task}</task>', f'<context>{context}</context>']\n    parts.append('<rules>\\n' + '\\n'.join('- ' + r for r in rules) + '\\n</rules>')\n    for inp, out in examples:\n        parts.append(f'<example>\\n<input>{inp}</input>\\n<output>{out}</output>\\n</example>')\n    return '\\n'.join(parts)\n\ndef parse_json_reply(text):\n    decoder = json.JSONDecoder()\n    for i, ch in enumerate(text):\n        if ch == '{':\n            try:\n                value, _ = decoder.raw_decode(text[i:])\n                if isinstance(value, dict):\n                    return value\n            except json.JSONDecodeError:\n                continue\n    raise ValueError('no JSON object found')\n",
  },
  {
    id: 'lab-rag',
    track: 'lab',
    course: 'rag',
    level: 4,
    skill_id: 'skl_rag-and-embedding-vector-search',
    domain_slug: 'rag-and-embedding',
    title: 'آزمایشگاه: موتور RAG کوچک از صفر',
    description:
      'سه تابع بسازید: `chunk(text, size, overlap)` متن را به تکه‌هایی با حداکثر size کلمه و overlap کلمه هم‌پوشانی تقسیم کند. `cosine(a, b)` شباهت کسینوسی دو بردار را بدهد (اگر یکی صفر بود 0.0). `retrieve(query_vec, docs, k)` از لیست `(id, vector)` شناسه‌ی k سند شبیه‌تر را به ترتیب نزولی شباهت برگرداند.',
    concept:
      'RAG سه قدم دارد: تکه‌تکه کردن، بردارسازی و جست‌وجوی نزدیک‌ترین تکه‌ها. هم‌پوشانی باعث می‌شود جمله‌ای که روی مرز دو تکه افتاده گم نشود. کسینوس جهت بردارها را مقایسه می‌کند نه طولشان، برای همین معیار استاندارد شباهت معنایی است.',
    starter: 'import math\n\ndef chunk(text, size, overlap):\n    pass\n\ndef cosine(a, b):\n    pass\n\ndef retrieve(query_vec, docs, k):\n    pass\n',
    tests: [
      { name: 'تکه‌ها با هم‌پوشانی', code: "assert chunk('a b c d e f g', 3, 1) == ['a b c', 'c d e', 'e f g']" },
      { name: 'تکه‌ی آخر کوتاه', code: "assert chunk('a b c d', 3, 0) == ['a b c', 'd']" },
      { name: 'کسینوس', code: "assert abs(cosine([1, 0], [1, 0]) - 1) < 1e-9 and abs(cosine([1, 0], [0, 1])) < 1e-9 and cosine([0, 0], [1, 1]) == 0.0" },
      { name: 'بازیابی k سند', code: "docs = [('a', [1, 0]), ('b', [0.9, 0.1]), ('c', [0, 1])]\nassert retrieve([1, 0], docs, 2) == ['a', 'b']" },
    ],
    hints: ['گام حرکت پنجره size - overlap است.', 'cosine = dot / (|a| * |b|).'],
    solution:
      "import math\n\ndef chunk(text, size, overlap):\n    words = text.split()\n    step = size - overlap\n    out = []\n    for i in range(0, len(words), step):\n        out.append(' '.join(words[i:i + size]))\n        if i + size >= len(words):\n            break\n    return out\n\ndef cosine(a, b):\n    na = math.sqrt(sum(x * x for x in a))\n    nb = math.sqrt(sum(x * x for x in b))\n    if na == 0 or nb == 0:\n        return 0.0\n    return sum(x * y for x, y in zip(a, b)) / (na * nb)\n\ndef retrieve(query_vec, docs, k):\n    ranked = sorted(docs, key=lambda d: cosine(query_vec, d[1]), reverse=True)\n    return [d[0] for d in ranked[:k]]\n",
  },
  {
    id: 'lab-ml-foundations',
    track: 'lab',
    course: 'ml-foundations',
    level: 4,
    skill_id: 'skl_machine-learning-loss-gradient-descent',
    domain_slug: 'machine-learning',
    title: 'آزمایشگاه: رگرسیون خطی با گرادیان کاهشی',
    description:
      'تابع `fit_line(xs, ys, lr=0.01, epochs=2000)` را بنویسید که با گرادیان کاهشی روی میانگین مربع خطا (MSE) پارامترهای w و b خط y = w*x + b را یاد بگیرد و `(w, b)` را برگرداند. سپس `mse(xs, ys, w, b)` خطا را حساب کند.',
    concept:
      'بیشتر یادگیری ماشین همین است: یک تابع خطا تعریف می‌کنیم و پارامترها را کم‌کم در جهت کاهش خطا حرکت می‌دهیم. گرادیان MSE نسبت به w برابر میانگین 2*(پیش‌بینی-واقعی)*x و نسبت به b میانگین 2*(پیش‌بینی-واقعی) است. نرخ یادگیری بزرگ واگرا می‌شود و کوچک کند.',
    starter: 'def fit_line(xs, ys, lr=0.01, epochs=2000):\n    w, b = 0.0, 0.0\n    pass\n\ndef mse(xs, ys, w, b):\n    pass\n',
    tests: [
      { name: 'یادگیری خط y=2x+1', code: "w, b = fit_line([0, 1, 2, 3, 4], [1, 3, 5, 7, 9], lr=0.05, epochs=3000)\nassert abs(w - 2) < 0.05 and abs(b - 1) < 0.1, (w, b)" },
      { name: 'خطای صفر روی خط کامل', code: 'assert mse([1, 2], [3, 5], 2, 1) == 0' },
      { name: 'خطای غیرصفر', code: 'assert abs(mse([0, 1], [0, 0], 1, 0) - 0.5) < 1e-9' },
    ],
    hints: ['در هر epoch خطای هر نقطه err = (w*x + b) - y را حساب کنید.', 'w -= lr * mean(2*err*x) و b -= lr * mean(2*err).'],
    solution:
      'def fit_line(xs, ys, lr=0.01, epochs=2000):\n    w, b = 0.0, 0.0\n    n = len(xs)\n    for _ in range(epochs):\n        errs = [(w * x + b) - y for x, y in zip(xs, ys)]\n        w -= lr * sum(2 * e * x for e, x in zip(errs, xs)) / n\n        b -= lr * sum(2 * e for e in errs) / n\n    return w, b\n\ndef mse(xs, ys, w, b):\n    return sum(((w * x + b) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)\n',
  },
];
