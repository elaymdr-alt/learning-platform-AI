import { ACADEMY_COURSES } from '../academy/courses/index.js';

import type { Exercise } from './types.js';

/**
 * Labs for chapters that had none (worker "a"). Each needs a matching link in academy/lab-links-a.ts.
 *
 * A lab belongs to a course, and `skills.test.ts` resolves its link through `academySkillById`, which
 * only knows the courses in `ACADEMY_COURSES` (written and committed). A lab whose course is still
 * being written therefore waits in `ALL_GAP_LABS_A` without being exported: the suite stays green and
 * the lab appears by itself on the run that commits its course. The lab checker reads `ALL_GAP_LABS_A`
 * (`scripts/check-exercises` only sees the exported, live ones).
 */
export const ALL_GAP_LABS_A: readonly Exercise[] = [
  // ---------------------------------------------------------------------------------------------
  // smol-course — fine-tuning small models: chat templates, SFT labels, preference data, metrics.
  // ---------------------------------------------------------------------------------------------
  {
    id: 'lab-smol-course-chat-template',
    track: 'lab',
    course: 'smol-course',
    level: 2,
    skill_id: 'skl_llm-tokens',
    domain_slug: 'llm',
    title: 'آزمایشگاه: قالب چت با توکن‌های ویژه',
    description:
      'تابع `format_chat(messages, add_generation_prompt=False)` را بنویسید که لیستی از پیام‌ها (`{"role": ..., "content": ...}`) را به متن قالب ChatML تبدیل کند. هر پیام دقیقاً به این شکل نوشته می‌شود: `<|im_start|>` سپس نقش، یک خط جدید، محتوای trim‌شده، `<|im_end|>` و یک خط جدید. اگر `add_generation_prompt=True` بود، در انتها `<|im_start|>assistant` و یک خط جدید اضافه کنید تا مدل پاسخ را از همان‌جا ادامه دهد. نقش‌های مجاز فقط `system`، `user` و `assistant` هستند؛ نقش ناشناخته، لیست خالی یا محتوای خالی باید `ValueError` بدهد.',
    concept:
      'قالب چت به مدل می‌گوید کدام متن را کاربر گفته و کدام را خودش: مرزها با توکن‌های ویژه ساخته می‌شوند، نه با رشته‌های تزئینی. قالب آموزش و استنتاج باید یکی باشد، و `add_generation_prompt` فقط در استنتاج روشن می‌شود؛ اگر در آموزش هم روشن بماند مدل یاد می‌گیرد جای خالی پاسخ را تکرار کند.',
    starter:
      "def format_chat(messages, add_generation_prompt=False):\n    # قالب ChatML را بسازید\n    return ''\n",
    tests: [
      {
        name: 'قالب پایه‌ی دو پیام',
        code: "out = format_chat([{'role': 'system', 'content': 'تو دستیار فارسی هستی'}, {'role': 'user', 'content': 'سلام'}])\nassert out == '<|im_start|>system\\nتو دستیار فارسی هستی<|im_end|>\\n<|im_start|>user\\nسلام<|im_end|>\\n', out",
      },
      {
        name: 'درخواست تولید پاسخ',
        code: "out = format_chat([{'role': 'user', 'content': 'سلام'}], add_generation_prompt=True)\nassert out.endswith('<|im_start|>assistant\\n'), out\nassert out.count('<|im_start|>') == 2, out",
      },
      {
        name: 'نقش ناشناخته و محتوای خالی رد شوند',
        code: "for bad in ([{'role': 'tool', 'content': 'x'}], [{'role': 'user', 'content': '   '}], []):\n    try:\n        format_chat(bad)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
    ],
    hints: [
      'برای هر پیام یک رشته بسازید و همه را با "".join به هم بچسبانید؛ انتهای هر پیام یک خط جدید دارد.',
      'اعتبارسنجی را قبل از ساختن رشته انجام دهید تا خروجی نیمه‌کاره برنگردد.',
    ],
    solution:
      "def format_chat(messages, add_generation_prompt=False):\n    if not messages:\n        raise ValueError('empty conversation')\n    parts = []\n    for message in messages:\n        role = message.get('role')\n        content = message.get('content')\n        if role not in ('system', 'user', 'assistant'):\n            raise ValueError('bad role: ' + str(role))\n        if not isinstance(content, str) or not content.strip():\n            raise ValueError('empty content')\n        parts.append('<|im_start|>' + role + '\\n' + content.strip() + '<|im_end|>\\n')\n    if add_generation_prompt:\n        parts.append('<|im_start|>assistant\\n')\n    return ''.join(parts)\n",
  },
  {
    id: 'lab-smol-course-loss-mask',
    track: 'lab',
    course: 'smol-course',
    level: 3,
    skill_id: 'skl_llm-training-stages',
    domain_slug: 'llm',
    title: 'آزمایشگاه: ماسک کردن توکن‌های پرامپت در آموزش SFT',
    description:
      'تابع `build_sft_example(prompt_ids, answer_ids, eos_id=2)` را بنویسید که نمونه‌ی آموزش را بسازد: `input_ids` برابر پرامپت + پاسخ + توکن پایان است، و `labels` همان است با این تفاوت که همه‌ی توکن‌های پرامپت با `IGNORE` (یعنی `-100`) جایگزین شده‌اند. تابع `masked_ratio(labels)` نسبت توکن‌های ماسک‌شده به کل را برگرداند و برای لیست خالی صفر بدهد. اگر یکی از دو لیست خالی باشد `ValueError` بدهید.',
    concept:
      'مدل باید فقط تولید پاسخ را یاد بگیرد، نه بازتولید سؤال کاربر. چون تابع زیان روی همه‌ی توکن‌ها حساب می‌شود، بخش پرامپت با `-100` ماسک می‌شود و PyTorch آن را نادیده می‌گیرد؛ توکن EOS اما باید یاد گرفته شود، وگرنه مدل هیچ‌وقت تمام کردن را نمی‌آموزد.',
    starter:
      "IGNORE = -100\n\ndef build_sft_example(prompt_ids, answer_ids, eos_id=2):\n    # input_ids و labels را بسازید\n    return {'input_ids': [], 'labels': []}\n\ndef masked_ratio(labels):\n    return 0.0\n",
    tests: [
      {
        name: 'پرامپت ماسک و پاسخ حفظ شود',
        code: "ex = build_sft_example([5, 6, 7], [8, 9])\nassert ex['input_ids'] == [5, 6, 7, 8, 9, 2], ex\nassert ex['labels'] == [-100, -100, -100, 8, 9, 2], ex",
      },
      {
        name: 'نسبت توکن‌های ماسک‌شده',
        code: "assert masked_ratio([-100, -100, 8, 2]) == 0.5\nassert masked_ratio([8, 9]) == 0.0\nassert masked_ratio([]) == 0.0",
      },
      {
        name: 'ورودی خالی رد شود',
        code: "for prompt, answer in (([], [1]), ([1], [])):\n    try:\n        build_sft_example(prompt, answer)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
    ],
    hints: [
      'طول labels باید دقیقاً برابر طول input_ids باشد؛ وگرنه زمان آموزش خطای شکل می‌گیرید.',
      'لیست‌ها را کپی کنید (`list(...)`) تا تغییر labels روی input_ids اثر نگذارد.',
    ],
    solution:
      "IGNORE = -100\n\ndef build_sft_example(prompt_ids, answer_ids, eos_id=2):\n    prompt = list(prompt_ids)\n    answer = list(answer_ids)\n    if not prompt or not answer:\n        raise ValueError('prompt and answer must be non-empty')\n    input_ids = prompt + answer + [eos_id]\n    labels = [IGNORE] * len(prompt) + answer + [eos_id]\n    return {'input_ids': input_ids, 'labels': labels}\n\ndef masked_ratio(labels):\n    if not labels:\n        return 0.0\n    return sum(1 for token in labels if token == IGNORE) / len(labels)\n",
  },
  {
    id: 'lab-smol-course-preference-pair',
    track: 'lab',
    course: 'smol-course',
    level: 3,
    skill_id: 'skl_data-science-data-cleaning',
    domain_slug: 'data-science',
    title: 'آزمایشگاه: پاک‌سازی جفت‌های ترجیح برای DPO',
    description:
      'دیتاست DPO سه ستون دارد: `prompt`، `chosen` و `rejected`. تابع `clean_preference(record)` را بنویسید که هر سه را trim کند و فاصله‌های تکراری را جمع کند؛ اگر کلیدی نبود یا خالی بود، یا `chosen` با `rejected` یکی بود، `ValueError` بدهد و در پایان دیکشنری تمیز برگرداند. تابع `clean_dataset(records)` رکوردهای خراب را دور بریزد و تکراری‌ها را (بر اساس هر سه فیلد) حذف کند.',
    concept:
      'کیفیت DPO کاملاً به داده وابسته است: اگر `chosen` و `rejected` یکی باشند سیگنال ترجیح صفر است و مدل فقط نویز می‌گیرد؛ اگر یک جفت ده بار تکرار شود وزنش در گرادیان ده برابر می‌شود. پاک‌سازی، ارزان‌ترین بهبود هم‌راستاسازی است.',
    starter:
      "def clean_preference(record):\n    # اعتبارسنجی و نرمال‌سازی\n    return record\n\ndef clean_dataset(records):\n    return list(records)\n",
    tests: [
      {
        name: 'نرمال‌سازی فاصله‌ها',
        code: "out = clean_preference({'prompt': '  دو  به علاوه  سه؟ ', 'chosen': ' پنج ', 'rejected': ' شش '})\nassert out == {'prompt': 'دو به علاوه سه؟', 'chosen': 'پنج', 'rejected': 'شش'}, out",
      },
      {
        name: 'جفت یکسان و کلید خالی رد شوند',
        code: "for bad in ({'prompt': 'p', 'chosen': 'same', 'rejected': 'same'}, {'prompt': 'p', 'chosen': 'a'}, {'prompt': '', 'chosen': 'a', 'rejected': 'b'}):\n    try:\n        clean_preference(bad)\n        raise AssertionError('باید ValueError بدهد')\n    except ValueError:\n        pass",
      },
      {
        name: 'حذف رکورد خراب و تکراری',
        code: "rows = [\n    {'prompt': 'p', 'chosen': 'a', 'rejected': 'b'},\n    {'prompt': ' p ', 'chosen': 'a ', 'rejected': 'b'},\n    {'prompt': 'p', 'chosen': 'x', 'rejected': 'x'},\n    {'prompt': 'q', 'chosen': 'c', 'rejected': 'd'},\n]\nout = clean_dataset(rows)\nassert len(out) == 2, out\nassert [row['prompt'] for row in out] == ['p', 'q'], out",
      },
    ],
    hints: [
      'برای جمع کردن فاصله‌ها: `" ".join(value.split())`.',
      'در clean_dataset خطای هر رکورد را با try/except ValueError بگیرید و ادامه دهید؛ کل دیتاست نباید به‌خاطر یک رکورد بایستد.',
    ],
    solution:
      "def clean_preference(record):\n    if not isinstance(record, dict):\n        raise ValueError('record must be a dict')\n    cleaned = {}\n    for key in ('prompt', 'chosen', 'rejected'):\n        value = record.get(key)\n        if not isinstance(value, str) or not value.strip():\n            raise ValueError('missing or empty ' + key)\n        cleaned[key] = ' '.join(value.split())\n    if cleaned['chosen'] == cleaned['rejected']:\n        raise ValueError('chosen and rejected are identical')\n    return cleaned\n\ndef clean_dataset(records):\n    seen = set()\n    kept = []\n    for record in records:\n        try:\n            cleaned = clean_preference(record)\n        except ValueError:\n            continue\n        key = (cleaned['prompt'], cleaned['chosen'], cleaned['rejected'])\n        if key in seen:\n            continue\n        seen.add(key)\n        kept.append(cleaned)\n    return kept\n",
  },
  {
    id: 'lab-smol-course-answer-match',
    track: 'lab',
    course: 'smol-course',
    level: 3,
    skill_id: 'skl_machine-learning-metrics-operations',
    domain_slug: 'machine-learning',
    title: 'آزمایشگاه: استخراج پاسخ و معیار تطابق در GSM8K',
    description:
      'در GSM8K پاسخ درست بعد از `####` می‌آید و مدل اغلب با کاما، دلار یا جمله‌ی اضافی جواب می‌دهد. `normalize_number(text)` را بنویسید که کاما و `$` را حذف کند و آخرین عدد متن (با علامت منفی و اعشار) را به‌صورت رشته برگرداند، و اگر عددی نبود `None`. `exact_match(prediction, gold)` وقتی True بدهد که هر دو نرمال شوند و برابر باشند. `accuracy(pairs)` درصد جفت‌های درست را برگرداند و برای لیست خالی صفر.',
    concept:
      'معیار ارزیابی باید همان چیزی را بسنجد که محصول می‌خواهد: در مسائل ریاضی «۱۸» و «#### 18» یک پاسخ‌اند. نرمال‌سازی قبل از مقایسه، معیار را از قالب‌بندی جدا می‌کند؛ بدون آن مدل درست جواب می‌دهد و امتیاز صفر می‌گیرد و همه‌ی تصمیم‌های بعدی روی عدد غلط ساخته می‌شوند.',
    starter:
      "import re\n\ndef normalize_number(text):\n    return text\n\ndef exact_match(prediction, gold):\n    return prediction == gold\n\ndef accuracy(pairs):\n    return 0.0\n",
    tests: [
      {
        name: 'استخراج عدد از جمله',
        code: "assert normalize_number('#### 18') == '18'\nassert normalize_number('جواب 1,250 دلار است') == '1250'\nassert normalize_number('هیچ عددی نیست') is None",
      },
      {
        name: 'تطابق با وجود قالب متفاوت',
        code: "assert exact_match('#### 18', '18') is True\nassert exact_match('1,250', '1250') is True\nassert exact_match('پاسخ: 19', '18') is False",
      },
      {
        name: 'دقت روی مجموعه',
        code: "assert accuracy([('#### 3', '3'), ('4', '4'), ('5', '6')]) == 2 / 3\nassert accuracy([]) == 0.0",
      },
    ],
    hints: [
      'اگر `####` در متن بود، فقط بخش بعد از آن را بررسی کنید تا عددهای میانی جمله گمراهتان نکنند.',
      'الگوی `-?\\d+(?:\\.\\d+)?` برای عدد صحیح و اعشاری کافی است.',
    ],
    solution:
      "import re\n\ndef normalize_number(text):\n    if not isinstance(text, str):\n        return None\n    body = text.split('####')[-1]\n    body = body.replace(',', '').replace('$', '')\n    found = re.findall(r'-?\\d+(?:\\.\\d+)?', body)\n    return found[-1] if found else None\n\ndef exact_match(prediction, gold):\n    left = normalize_number(prediction)\n    right = normalize_number(gold)\n    return left is not None and left == right\n\ndef accuracy(pairs):\n    if not pairs:\n        return 0.0\n    hits = sum(1 for prediction, gold in pairs if exact_match(prediction, gold))\n    return hits / len(pairs)\n",
  },
  {
    id: 'lab-smol-course-vlm-messages',
    track: 'lab',
    course: 'smol-course',
    level: 2,
    skill_id: 'skl_llm-context-window',
    domain_slug: 'llm',
    title: 'آزمایشگاه: ساخت پیام چندحالتی برای مدل زبان بصری',
    description:
      'تابع `build_vlm_messages(question, image_path, system=None)` را بنویسید که پیام‌های آماده‌ی یک مدل زبان بصری را بسازد: اگر `system` داده شد اولین پیام `system` است؛ سپس یک پیام `user` که محتوایش لیستی است با قطعه‌ی تصویر (`{"type": "image", "image": ...}`) و بعد از آن قطعه‌ی متن (`{"type": "text", "text": ...}`). متن سؤال trim می‌شود و سؤال خالی `ValueError` می‌دهد. تابع `count_images(messages)` هم تعداد قطعه‌های تصویر را بشمارد.',
    concept:
      'مدل بصری تصویر را در همان بافت متنی می‌بیند؛ ترتیب قطعه‌ها ترتیب دیدن است، پس تصویر قبل از سؤال می‌آید تا سؤال درباره‌ی همان تصویر تفسیر شود. ساختار لیستی (نه رشته‌ی چسبانده) همان چیزی است که قالب چت مدل انتظار دارد و بعداً به توکن‌های تصویر ترجمه می‌شود.',
    starter:
      "def build_vlm_messages(question, image_path, system=None):\n    # پیام‌های چندحالتی را بسازید\n    return []\n\ndef count_images(messages):\n    return 0\n",
    tests: [
      {
        name: 'ترتیب تصویر و متن',
        code: "msgs = build_vlm_messages('این تصویر چه چیزی نشان می‌دهد؟', 'cat.png')\nassert len(msgs) == 1, msgs\nassert msgs[0]['role'] == 'user'\nparts = msgs[0]['content']\nassert parts[0] == {'type': 'image', 'image': 'cat.png'}, parts\nassert parts[1]['type'] == 'text' and parts[1]['text'].startswith('این تصویر')",
      },
      {
        name: 'پیام system اول می‌آید',
        code: "msgs = build_vlm_messages(' چند گربه است؟ ', 'two.png', system='فقط عدد بگو')\nassert [m['role'] for m in msgs] == ['system', 'user'], msgs\nassert msgs[0]['content'] == 'فقط عدد بگو'\nassert msgs[1]['content'][1]['text'] == 'چند گربه است؟'",
      },
      {
        name: 'شمارش تصویر و رد سؤال خالی',
        code: "msgs = build_vlm_messages('توضیح بده', 'a.png')\nassert count_images(msgs) == 1\nassert count_images([]) == 0\ntry:\n    build_vlm_messages('   ', 'a.png')\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'محتوای پیام user دیگر رشته نیست؛ یک لیست از دیکشنری‌های نوع‌دار است.',
      'count_images باید هم پیام با content رشته‌ای و هم لیستی را تحمل کند.',
    ],
    solution:
      "def build_vlm_messages(question, image_path, system=None):\n    if not isinstance(question, str) or not question.strip():\n        raise ValueError('empty question')\n    messages = []\n    if system:\n        messages.append({'role': 'system', 'content': system})\n    messages.append({\n        'role': 'user',\n        'content': [\n            {'type': 'image', 'image': image_path},\n            {'type': 'text', 'text': question.strip()},\n        ],\n    })\n    return messages\n\ndef count_images(messages):\n    total = 0\n    for message in messages:\n        content = message.get('content')\n        if isinstance(content, list):\n            total += sum(1 for part in content if isinstance(part, dict) and part.get('type') == 'image')\n    return total\n",
  },
  // ---------------------------------------------------------------------------------------------
  // langgraph-langsmith — the graph runtime, state and memory, interrupts and retries, then tracing
  // and evaluation. Everything is a miniature of the idea in plain Python: the libraries are absent.
  // ---------------------------------------------------------------------------------------------
  {
    id: 'lab-langgraph-mini-graph',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 3,
    skill_id: 'skl_ai-agents-agent-patterns',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: گراف حالت مینیاتوری با لبه‌ی شرطی',
    description:
      'کلاس `Graph` را بنویسید: `add_node(name, fn)`، `add_edge(source, target)`، `add_conditional_edges(source, router)` و `set_entry_point(name)` هر کدام `self` را برگردانند تا زنجیره شوند. `invoke(state)` از نقطه‌ی ورود شروع کند، در هر گام `state = fn(state)` را اجرا کند و بعد سراغ لبه برود: اگر لبه رشته بود همان گره، اگر تابع بود حاصل `router(state)`، و اگر لبه‌ای نبود کار تمام است (`END`). گره‌ی ناشناخته `ValueError` بدهد و اگر گراف بعد از ۵۰ گام تمام نشود `RuntimeError`.',
    concept:
      'هر گراف عامل سه چیز است: گره‌هایی که حالت را تغییر می‌دهند، لبه‌هایی که ترتیب را می‌گویند، و یک حالت مشترک که بین آن‌ها می‌گردد. لبه‌ی شرطی همان جایی است که «تصمیم» وارد می‌شود: مسیر به‌جای ثابت بودن، از دل حالت محاسبه می‌شود. سقف گام‌ها گارد ایمنی است تا یک شرط اشتباه، برنامه را در حلقه‌ی بی‌پایان نگه ندارد.',
    starter: `END = '__end__'

class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.entry = None

    def add_node(self, name, fn):
        return self

    def add_edge(self, source, target):
        return self

    def add_conditional_edges(self, source, router):
        return self

    def set_entry_point(self, name):
        return self

    def invoke(self, state):
        return state
`,
    tests: [
      {
        name: 'گراف خطی دو گره',
        code: "g = Graph().add_node('a', lambda s: {**s, 'n': s['n'] + 1}).add_node('b', lambda s: {**s, 'n': s['n'] * 10}).add_edge('a', 'b').set_entry_point('a')\nassert g.invoke({'n': 1}) == {'n': 20}",
      },
      {
        name: 'لبه‌ی شرطی هر دو مسیر را می‌پوشاند',
        code: "g = Graph().add_node('check', lambda s: {**s, 'checked': True}).add_node('fix', lambda s: {**s, 'value': 0})\ng.add_conditional_edges('check', lambda s: 'fix' if s['value'] < 0 else END).add_edge('fix', END).set_entry_point('check')\nassert g.invoke({'value': -5}) == {'value': 0, 'checked': True}\nassert g.invoke({'value': 3}) == {'value': 3, 'checked': True}",
      },
      {
        name: 'گره‌ی ناشناخته خطا می‌دهد',
        code: "g = Graph().set_entry_point('missing')\ntry:\n    g.invoke({})\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'لبه را می‌توانید یا رشته ذخیره کنید یا تابع؛ در حلقه با `callable(next_step)` تفکیک کنید.',
      'حالت را در ابتدا کپی کنید تا invoke روی دیکشنری ورودی کاربر اثر نگذارد.',
    ],
    solution: `END = '__end__'

class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = {}
        self.entry = None

    def add_node(self, name, fn):
        self.nodes[name] = fn
        return self

    def add_edge(self, source, target):
        self.edges[source] = target
        return self

    def add_conditional_edges(self, source, router):
        self.edges[source] = router
        return self

    def set_entry_point(self, name):
        self.entry = name
        return self

    def invoke(self, state):
        current = self.entry
        state = dict(state)
        steps = 0
        while current != END:
            if current not in self.nodes:
                raise ValueError('unknown node: ' + str(current))
            state = self.nodes[current](state)
            step = self.edges.get(current, END)
            current = step(state) if callable(step) else step
            steps += 1
            if steps > 50:
                raise RuntimeError('graph did not finish')
        return state
`,
  },
  {
    id: 'lab-langgraph-reducer',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 3,
    skill_id: 'skl_ai-agents-memory-state',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: ریدیوسر برای کلیدهای حالت',
    description:
      'در گراف حالت، هر کلید می‌تواند قاعده‌ی به‌روزرسانی خودش را داشته باشد. `merge_state(state, update, reducers)` را بنویسید: برای هر کلید در `update` قاعده را از `reducers` بخواند (`append` یعنی افزودن به لیست، `add` یعنی جمع عددی، `replace` یعنی جایگزینی) و اگر کلید در reducers نبود، `replace`. قاعده‌ی ناشناخته `ValueError` بدهد. حالت ورودی نباید تغییر کند و لیست‌ها باید کپی شوند.',
    concept:
      'بدون ریدیوسر، هر گره باید کل لیست پیام‌ها را کپی و دستکاری کند و آخرین نویسنده برنده می‌شود. ریدیوسر می‌گوید «این کلید انباشتنی است»؛ پس پیام‌های همه‌ی گره‌ها کنار هم می‌مانند و شمارنده‌ها جمع می‌شوند. همین قاعده است که حافظه‌ی گفتگو را ممکن می‌کند.',
    starter: `def merge_state(state, update, reducers):
    merged = dict(state)
    merged.update(update)
    return merged
`,
    tests: [
      {
        name: 'افزودن به لیست پیام‌ها',
        code: "out = merge_state({'messages': ['سلام']}, {'messages': ['حالا چی؟']}, {'messages': 'append'})\nassert out['messages'] == ['سلام', 'حالا چی؟'], out",
      },
      {
        name: 'جمع عددی و جایگزینی',
        code: "out = merge_state({'steps': 1, 'title': 'قدیم', 'status': 'new'}, {'steps': 2, 'title': 'جدید'}, {'steps': 'add', 'title': 'replace'})\nassert out == {'steps': 3, 'title': 'جدید', 'status': 'new'}, out",
      },
      {
        name: 'حالت ورودی دست‌نخورده و قاعده‌ی ناشناخته',
        code: "base = {'messages': ['a']}\nmerge_state(base, {'messages': ['b']}, {'messages': 'append'})\nassert base == {'messages': ['a']}, base\ntry:\n    merge_state({}, {'x': 1}, {'x': 'multiply'})\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'برای append از `list(merged.get(key, [])) + list(value)` استفاده کنید تا لیست قبلی تغییر نکند.',
      'کلیدهایی که در update نیستند باید همان‌طور در خروجی بمانند.',
    ],
    solution: `def merge_state(state, update, reducers):
    merged = dict(state)
    for key, value in update.items():
        rule = reducers.get(key, 'replace')
        if rule == 'append':
            merged[key] = list(merged.get(key, [])) + list(value)
        elif rule == 'add':
            merged[key] = merged.get(key, 0) + value
        elif rule == 'replace':
            merged[key] = value
        else:
            raise ValueError('unknown reducer: ' + str(rule))
    return merged
`,
  },
  {
    id: 'lab-langgraph-checkpoint',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 3,
    skill_id: 'skl_ai-agents-memory-state',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: چک‌پوینتر و سفر در زمان',
    description:
      'کلاس `Checkpointer` را بنویسید: `save(thread_id, state)` حالت را در تاریخچه‌ی همان رشته ذخیره کند و شماره‌ی چک‌پوینت (از صفر) را برگرداند؛ `latest(thread_id)` آخرین حالت را بدهد یا `None`؛ `history(thread_id)` همه‌ی حالت‌ها را به ترتیب بدهد؛ `rollback(thread_id, step)` تاریخچه را به همان چک‌پوینت برگرداند (بعدی‌ها حذف شوند) و آن حالت را بدهد. شماره‌ی نامعتبر `ValueError` بدهد.',
    concept:
      'چک‌پوینتر همان چیزی است که یک گراف را از «تابع» به «فرایند» تبدیل می‌کند: هر گام ذخیره می‌شود، پس می‌توان اجرا را متوقف کرد، دوباره از همان‌جا ادامه داد، یا به عقب برگشت و مسیر دیگری را امتحان کرد. جداسازی با `thread_id` هم لازم است تا گفتگوی دو کاربر در هم نریزد.',
    starter: `class Checkpointer:
    def __init__(self):
        self.threads = {}

    def save(self, thread_id, state):
        return 0

    def latest(self, thread_id):
        return None

    def history(self, thread_id):
        return []

    def rollback(self, thread_id, step):
        return None
`,
    tests: [
      {
        name: 'ذخیره و آخرین حالت',
        code: "cp = Checkpointer()\nassert cp.save('t1', {'n': 1}) == 0\nassert cp.save('t1', {'n': 2}) == 1\nassert cp.latest('t1') == {'n': 2}\nassert cp.latest('other') is None",
      },
      {
        name: 'جدایی رشته‌ها',
        code: "cp = Checkpointer()\ncp.save('a', {'n': 1})\ncp.save('b', {'n': 9})\nassert cp.history('a') == [{'n': 1}]\nassert cp.history('b') == [{'n': 9}]",
      },
      {
        name: 'سفر در زمان با rollback',
        code: "cp = Checkpointer()\nfor i in range(4):\n    cp.save('t', {'n': i})\nassert cp.rollback('t', 1) == {'n': 1}\nassert cp.history('t') == [{'n': 0}, {'n': 1}]\ntry:\n    cp.rollback('t', 5)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'یک دیکشنری از `thread_id` به لیست حالت‌ها کافی است.',
      'در rollback با `del history[step + 1:]` همه‌ی چک‌پوینت‌های بعدی را بردارید.',
    ],
    solution: `class Checkpointer:
    def __init__(self):
        self.threads = {}

    def save(self, thread_id, state):
        history = self.threads.setdefault(thread_id, [])
        history.append(dict(state))
        return len(history) - 1

    def latest(self, thread_id):
        history = self.threads.get(thread_id, [])
        return dict(history[-1]) if history else None

    def history(self, thread_id):
        return [dict(state) for state in self.threads.get(thread_id, [])]

    def rollback(self, thread_id, step):
        history = self.threads.get(thread_id, [])
        if step < 0 or step >= len(history):
            raise ValueError('unknown checkpoint: ' + str(step))
        del history[step + 1:]
        return dict(history[step])
`,
  },
  {
    id: 'lab-langgraph-interrupt',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 4,
    skill_id: 'skl_ai-agents-reliability-guardrails',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: وقفه‌ی انسانی و ادامه‌ی اجرا',
    description:
      'یک اجراکننده‌ی قابل‌توقف بسازید. کلاس `Interrupt(Exception)` با ویژگی `payload`. کلاس `Runner(nodes)` که `run(state=None)` را گام‌به‌گام اجرا می‌کند: اگر یک گره `Interrupt` پرتاب کرد، اجرا همان‌جا بایستد و `{"status": "interrupted", "payload": ...}` برگردد؛ وگرنه در پایان `{"status": "done", "state": ...}`. متد `resume(value)` مقدار تأیید انسان را در حالت بگذارد (کلید `resume`)، از همان گره‌ی متوقف‌شده رد شود و اجرا را ادامه دهد؛ اگر وقفه‌ای در کار نبود `RuntimeError` بدهد.',
    concept:
      'وقفه همان «انسان در حلقه» است: گراف قبل از کار حساس (ارسال ایمیل، پرداخت، حذف داده) می‌ایستد و تا تأیید نرسد جلو نمی‌رود. برای این کار باید بدانید کجا ایستاده‌اید و حالت تا همان نقطه ذخیره شده باشد؛ ادامه دادن یعنی همان گره را با مقدار تأیید دوباره اجرا کردن، نه از اول شروع کردن.',
    starter: `class Interrupt(Exception):
    def __init__(self, payload):
        super().__init__('interrupt')
        self.payload = payload

class Runner:
    def __init__(self, nodes):
        self.nodes = nodes
        self.state = {}
        self.index = 0
        self.pending = None

    def run(self, state=None):
        return {'status': 'done', 'state': self.state}

    def resume(self, value):
        return {'status': 'done', 'state': self.state}
`,
    tests: [
      {
        name: 'توقف و برگرداندن payload',
        code: "def ask(state):\n    raise Interrupt({'question': 'ارسال شود؟'})\nr = Runner([ask])\nout = r.run({'draft': 'سلام'})\nassert out == {'status': 'interrupted', 'payload': {'question': 'ارسال شود؟'}}, out",
      },
      {
        name: 'ادامه با مقدار تأیید',
        code: "def ask(state):\n    if 'resume' not in state:\n        raise Interrupt({'question': 'تأیید؟'})\n    return {**state, 'approved': state['resume'] == 'yes'}\nr = Runner([ask, lambda s: {**s, 'sent': s['approved']}])\nr.run({})\nout = r.resume('yes')\nassert out['status'] == 'done', out\nassert out['state']['sent'] is True, out",
      },
      {
        name: 'اجرای بدون وقفه و resume بی‌مورد',
        code: "r = Runner([lambda s: {**s, 'n': 1}])\nassert r.run({})['state'] == {'n': 1}\ntry:\n    r.resume('x')\n    raise AssertionError('باید RuntimeError بدهد')\nexcept RuntimeError:\n    pass",
      },
    ],
    hints: [
      'در run، شاخص گره‌ی متوقف‌شده را نگه دارید و در resume یک واحد جلو ببرید.',
      'حالت را با `{**self.state, "resume": value}` به‌روز کنید تا گره‌ی بعدی مقدار تأیید را ببیند.',
    ],
    solution: `class Interrupt(Exception):
    def __init__(self, payload):
        super().__init__('interrupt')
        self.payload = payload

class Runner:
    def __init__(self, nodes):
        self.nodes = nodes
        self.state = {}
        self.index = 0
        self.pending = None

    def run(self, state=None):
        if state is not None:
            self.state = dict(state)
        while self.index < len(self.nodes):
            try:
                self.state = self.nodes[self.index](self.state)
            except Interrupt as stop:
                self.pending = stop.payload
                return {'status': 'interrupted', 'payload': stop.payload}
            self.index += 1
        return {'status': 'done', 'state': self.state}

    def resume(self, value):
        if self.pending is None:
            raise RuntimeError('nothing to resume')
        self.state = {**self.state, 'resume': value}
        self.pending = None
        return self.run()
`,
  },
  {
    id: 'lab-langgraph-retry',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 4,
    skill_id: 'skl_ai-agents-reliability-guardrails',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: سیاست تلاش دوباره برای گره‌های شکست‌خورده',
    description:
      'تابع `run_node(fn, max_attempts=3)` را بنویسید که گره را تا `max_attempts` بار اجرا کند و شماره‌ی تلاش را به `fn` بدهد. خروجی در موفقیت `{"ok": True, "value": ..., "attempts": n}` است و در شکست `{"ok": False, "error": ..., "attempts": n}`. اگر خطا از نوع `NonRetryable` بود، همان اولین تلاش متوقف شود؛ بقیه‌ی خطاها تا سقف تکرار شوند و آخرین پیام خطا برگردد.',
    concept:
      'شبکه و مدل، هر دو گاهی شکست می‌خورند؛ تفاوت کد حرفه‌ای در این است که شکست موقت را دوباره امتحان می‌کند و شکست قطعی (کلید نامعتبر، ورودی بد) را نه. `attempts` را هم برگردانید تا بشود فهمید گره چقدر تلاش کرده و آیا باید به مسیر جایگزین (fallback) سوئیچ کرد.',
    starter: `class NonRetryable(Exception):
    pass

def run_node(fn, max_attempts=3):
    return {'ok': True, 'value': fn(1), 'attempts': 1}
`,
    tests: [
      {
        name: 'موفقیت در تلاش دوم',
        code: "def flaky(attempt):\n    if attempt < 2:\n        raise TimeoutError('slow')\n    return 'ok'\nassert run_node(flaky, 3) == {'ok': True, 'value': 'ok', 'attempts': 2}",
      },
      {
        name: 'خطای قطعی تکرار نمی‌شود',
        code: "calls = []\ndef bad(attempt):\n    calls.append(attempt)\n    raise NonRetryable('invalid key')\nout = run_node(bad, 5)\nassert out == {'ok': False, 'error': 'invalid key', 'attempts': 1}, out\nassert calls == [1], calls",
      },
      {
        name: 'شکست پس از تمام تلاش‌ها',
        code: "def always(attempt):\n    raise ValueError('down ' + str(attempt))\nout = run_node(always, 3)\nassert out == {'ok': False, 'error': 'down 3', 'attempts': 3}, out",
      },
    ],
    hints: [
      'حلقه را روی `range(1, max_attempts + 1)` بزنید و شماره‌ی تلاش را به تابع بدهید.',
      'ترتیب except مهم است: NonRetryable را قبل از Exception بگیرید.',
    ],
    solution: `class NonRetryable(Exception):
    pass

def run_node(fn, max_attempts=3):
    last = None
    for attempt in range(1, max_attempts + 1):
        try:
            return {'ok': True, 'value': fn(attempt), 'attempts': attempt}
        except NonRetryable as error:
            return {'ok': False, 'error': str(error), 'attempts': attempt}
        except Exception as error:
            last = error
    return {'ok': False, 'error': str(last), 'attempts': max_attempts}
`,
  },
  {
    id: 'lab-langgraph-span-tree',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 3,
    skill_id: 'skl_devops-monitoring-observability',
    domain_slug: 'devops',
    title: 'آزمایشگاه: ساختن درخت span از ردهای تخت',
    description:
      'ردیاب‌ها اجرا را به‌صورت لیستی تخت از spanها می‌دهند. `build_tree(runs)` را بنویسید که از هر span یک گره با `name`، `duration` (اختلاف end و start) و `children` بسازد و درخت را با `parent_id` بسازد؛ spanهای بدون والد (یا با والد ناموجود) ریشه‌اند. `self_time(node)` زمانی را بدهد که مستقیم در همان گره گذشته است (duration منهای duration فرزندان). `slowest_self(tree)` نام گرهی را بدهد که بیشترین زمان اختصاصی را دارد.',
    concept:
      'یک trace درخت است: هر span می‌گوید چقدر طول کشید و چه چیزی زیرش اجرا شد. مدت یک span والد شامل فرزندانش هم هست، پس برای فهمیدن «کجا واقعاً کند بودیم» باید زمان اختصاصی را حساب کرد؛ در غیر این صورت همیشه گره‌ی ریشه مقصر شناخته می‌شود.',
    starter: `def build_tree(runs):
    return []

def self_time(node):
    return node['duration']

def slowest_self(tree):
    return None
`,
    tests: [
      {
        name: 'درخت از parent_id ساخته شود',
        code: "runs = [\n    {'id': 'a', 'parent_id': None, 'name': 'graph', 'start': 0, 'end': 100},\n    {'id': 'b', 'parent_id': 'a', 'name': 'retrieve', 'start': 0, 'end': 30},\n    {'id': 'c', 'parent_id': 'a', 'name': 'llm', 'start': 30, 'end': 95},\n    {'id': 'd', 'parent_id': 'c', 'name': 'tool', 'start': 40, 'end': 60},\n]\ntree = build_tree(runs)\nassert len(tree) == 1 and tree[0]['name'] == 'graph', tree\nassert [n['name'] for n in tree[0]['children']] == ['retrieve', 'llm'], tree\nassert tree[0]['children'][1]['children'][0]['name'] == 'tool', tree",
      },
      {
        name: 'زمان اختصاصی فرزندان را کم می‌کند',
        code: "runs = [\n    {'id': 'a', 'parent_id': None, 'name': 'graph', 'start': 0, 'end': 100},\n    {'id': 'b', 'parent_id': 'a', 'name': 'retrieve', 'start': 0, 'end': 30},\n    {'id': 'c', 'parent_id': 'a', 'name': 'llm', 'start': 30, 'end': 95},\n    {'id': 'd', 'parent_id': 'c', 'name': 'tool', 'start': 40, 'end': 60},\n]\ntree = build_tree(runs)\nassert self_time(tree[0]) == 5, self_time(tree[0])\nassert self_time(tree[0]['children'][1]) == 45, self_time(tree[0]['children'][1])",
      },
      {
        name: 'کندترین گره بر اساس زمان اختصاصی',
        code: "runs = [\n    {'id': 'a', 'parent_id': None, 'name': 'graph', 'start': 0, 'end': 100},\n    {'id': 'b', 'parent_id': 'a', 'name': 'retrieve', 'start': 0, 'end': 30},\n    {'id': 'c', 'parent_id': 'a', 'name': 'llm', 'start': 30, 'end': 95},\n    {'id': 'd', 'parent_id': 'c', 'name': 'tool', 'start': 40, 'end': 60},\n]\nassert slowest_self(build_tree(runs)) == 'llm'",
      },
    ],
    hints: [
      'اول همه‌ی گره‌ها را در یک دیکشنری با کلید id بسازید، بعد در یک گذر دوم به والد وصلشان کنید.',
      'برای پیمایش کل درخت از یک لیست به‌عنوان پشته استفاده کنید تا درخت‌های عمیق هم کار کنند.',
    ],
    solution: `def build_tree(runs):
    nodes = {}
    for run in runs:
        nodes[run['id']] = {
            'name': run['name'],
            'duration': run['end'] - run['start'],
            'children': [],
        }
    roots = []
    for run in runs:
        node = nodes[run['id']]
        parent = run.get('parent_id')
        if parent in nodes:
            nodes[parent]['children'].append(node)
        else:
            roots.append(node)
    return roots

def self_time(node):
    return node['duration'] - sum(child['duration'] for child in node['children'])

def slowest_self(tree):
    best = None
    stack = list(tree)
    while stack:
        node = stack.pop()
        if best is None or self_time(node) > self_time(best):
            best = node
        stack.extend(node['children'])
    return best['name']
`,
  },
  {
    id: 'lab-langgraph-cost-trace',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 2,
    skill_id: 'skl_devops-monitoring-observability',
    domain_slug: 'devops',
    title: 'آزمایشگاه: هزینه‌ی توکن‌ها در هر رد',
    description:
      'قیمت هر مدل به ازای هر یک میلیون توکن داده شده است: `PRICES = {"mini": (0.15, 0.60), "large": (3.0, 15.0), "local": (0.0, 0.0)}` که عضو اول قیمت ورودی و دوم قیمت خروجی است. `cost_of(call, prices=None)` هزینه‌ی یک فراخوانی (`model`، `input_tokens`، `output_tokens`) را بدهد، `total_cost(calls)` جمع کل، `cost_by_model(calls)` تفکیک بر اساس مدل، و `over_budget(calls, budget)` اگر از بودجه گذشت True. مدل ناشناخته هزینه‌ی صفر دارد.',
    concept:
      'هزینه‌ی یک عامل از صدها فراخوانی کوچک ساخته می‌شود، و همان‌جا که قابل اندازه‌گیری نیست قابل کنترل هم نیست. وقتی هزینه را در همان trace حساب کنید، می‌بینید کدام گره گران است (مثلاً پرامپت سیستمی که هر بار تکرار می‌شود) و می‌توانید قبل از رسیدن به سقف، مدل یا طول بافت را عوض کنید.',
    starter: `PRICES = {'mini': (0.15, 0.60), 'large': (3.0, 15.0), 'local': (0.0, 0.0)}

def cost_of(call, prices=None):
    return 0.0

def total_cost(calls, prices=None):
    return 0.0

def cost_by_model(calls, prices=None):
    return {}

def over_budget(calls, budget, prices=None):
    return False
`,
    tests: [
      {
        name: 'هزینه‌ی یک فراخوانی',
        code: "assert abs(cost_of({'model': 'mini', 'input_tokens': 1000000, 'output_tokens': 0}) - 0.15) < 1e-9\nassert abs(cost_of({'model': 'large', 'input_tokens': 0, 'output_tokens': 1000000}) - 15.0) < 1e-9\nassert cost_of({'model': 'unknown', 'input_tokens': 10, 'output_tokens': 10}) == 0.0",
      },
      {
        name: 'جمع کل و تفکیک مدل',
        code: "calls = [\n    {'model': 'mini', 'input_tokens': 1000000, 'output_tokens': 0},\n    {'model': 'large', 'input_tokens': 100000, 'output_tokens': 10000},\n    {'model': 'mini', 'input_tokens': 0, 'output_tokens': 1000000},\n]\nassert abs(total_cost(calls) - 1.20) < 1e-9, total_cost(calls)\nby_model = cost_by_model(calls)\nassert abs(by_model['mini'] - 0.75) < 1e-9, by_model\nassert abs(by_model['large'] - 0.45) < 1e-9, by_model",
      },
      {
        name: 'بررسی بودجه',
        code: "cheap = [{'model': 'local', 'input_tokens': 5000000, 'output_tokens': 5000000}]\nassert over_budget(cheap, 0.0) is False\ncostly = [{'model': 'large', 'input_tokens': 1000000, 'output_tokens': 0}]\nassert over_budget(costly, 1.0) is True",
      },
    ],
    hints: [
      'قیمت‌ها برای یک میلیون توکن است؛ پس تقسیم بر ۱۰۰۰۰۰۰ را فراموش نکنید.',
      'در cost_by_model از `totals.get(model, 0.0) + ...` استفاده کنید تا کلید جدید هم اضافه شود.',
    ],
    solution: `PRICES = {'mini': (0.15, 0.60), 'large': (3.0, 15.0), 'local': (0.0, 0.0)}

def cost_of(call, prices=None):
    table = PRICES if prices is None else prices
    price_in, price_out = table.get(call['model'], (0.0, 0.0))
    return (call['input_tokens'] * price_in + call['output_tokens'] * price_out) / 1000000

def total_cost(calls, prices=None):
    return sum(cost_of(call, prices) for call in calls)

def cost_by_model(calls, prices=None):
    totals = {}
    for call in calls:
        totals[call['model']] = totals.get(call['model'], 0.0) + cost_of(call, prices)
    return totals

def over_budget(calls, budget, prices=None):
    return total_cost(calls, prices) > budget
`,
  },
  {
    id: 'lab-langgraph-dataset-split',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 2,
    skill_id: 'skl_machine-learning-data-splits-leakage',
    domain_slug: 'machine-learning',
    title: 'آزمایشگاه: تقسیم دیتاست ارزیابی بدون نشت داده',
    description:
      'تابع `split_key(example_id, buckets=10)` را بنویسید که با `hashlib.sha1` یک عدد پایدار بین ۰ تا buckets-1 بدهد. `dedupe(examples)` نمونه‌های با پرامپت یکسان (بی‌توجه به حروف بزرگ و فاصله‌ی اضافی) را یکی کند. `split_dataset(examples, ratio=0.7, buckets=10)` اول dedupe کند و بعد بر اساس `split_key` هر نمونه را به train یا test ببرد، طوری که حدود ratio از سبدها در train بیفتد و هیچ شناسه‌ای در هر دو نباشد.',
    concept:
      'تقسیم تصادفی ساده دو مشکل دارد: هر بار نتیجه عوض می‌شود (پس آزمایش قابل تکرار نیست) و یک نمونه‌ی تکراری ممکن است هم در train بیفتد هم در test و امتیاز را دروغین بالا ببرد. کلید هش، تقسیم را قطعی می‌کند و حذف تکراری‌ها جلوی نشت را می‌گیرد.',
    starter: `import hashlib

def split_key(example_id, buckets=10):
    return 0

def dedupe(examples):
    return list(examples)

def split_dataset(examples, ratio=0.7, buckets=10):
    return list(examples), []
`,
    tests: [
      {
        name: 'کلید پایدار و در بازه',
        code: "assert split_key('ex-1') == split_key('ex-1')\nassert 0 <= split_key('ex-1') < 10\nassert 0 <= split_key('ex-2', 3) < 3",
      },
      {
        name: 'حذف تکراری‌های پرامپت',
        code: "rows = [{'id': '1', 'prompt': 'سلام'}, {'id': '2', 'prompt': ' سلام '}, {'id': '3', 'prompt': 'خداحافظ'}]\nout = dedupe(rows)\nassert [row['id'] for row in out] == ['1', '3'], out",
      },
      {
        name: 'تقسیم قطعی و بدون اشتراک',
        code: "rows = [{'id': 'ex-' + str(i), 'prompt': 'p' + str(i)} for i in range(40)]\nfirst = split_dataset(rows)\nsecond = split_dataset(rows)\nassert [r['id'] for r in first[0]] == [r['id'] for r in second[0]]\ntrain_ids = {r['id'] for r in first[0]}\ntest_ids = {r['id'] for r in first[1]}\nassert train_ids & test_ids == set()\nassert len(train_ids) + len(test_ids) == 40\nassert 0 < len(test_ids) < 40",
      },
    ],
    hints: [
      'برای هش پایدار: `hashlib.sha1(str(example_id).encode("utf-8")).hexdigest()` و بعد `int(digest[:8], 16) % buckets`.',
      'در split_dataset اول dedupe کنید، بعد تقسیم؛ وگرنه ممکن است یک پرامپت در هر دو طرف بیفتد.',
    ],
    solution: `import hashlib

def split_key(example_id, buckets=10):
    digest = hashlib.sha1(str(example_id).encode('utf-8')).hexdigest()
    return int(digest[:8], 16) % buckets

def dedupe(examples):
    seen = set()
    kept = []
    for example in examples:
        key = example['prompt'].strip().lower()
        if key in seen:
            continue
        seen.add(key)
        kept.append(example)
    return kept

def split_dataset(examples, ratio=0.7, buckets=10):
    cut = int(round(ratio * buckets))
    train = []
    test = []
    for example in dedupe(examples):
        if split_key(example['id'], buckets) < cut:
            train.append(example)
        else:
            test.append(example)
    return train, test
`,
  },
  {
    id: 'lab-langgraph-dataset-eval',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 4,
    skill_id: 'skl_machine-learning-metrics-operations',
    domain_slug: 'machine-learning',
    title: 'آزمایشگاه: حلقه‌ی ارزیابی روی دیتاست',
    description:
      'تابع `evaluate(run_fn, examples, evaluators)` را بنویسید: هر نمونه (`{"id": ..., "input": ...}`) را به `run_fn` بدهد، اگر خطا داد آن را در `error` ثبت کند و امتیاز همه‌ی ارزیاب‌ها صفر شود، وگرنه هر ارزیاب (`judge(example, output)`) را صدا بزند. خروجی لیستی از `{"id", "output", "error", "scores"}` باشد. `summary(rows, evaluators)` میانگین هر ارزیاب را بدهد و تعداد خطاها را در کلید `errors` بگذارد؛ برای لیست خالی صفر.',
    concept:
      'ارزیابی، آزمایشِ قابل تکرارِ محصول است: یک دیتاست ثابت، یک تابع اجرا، چند معیار. مهم‌ترین جزئیات، رفتار در خطاست: اگر یک نمونه کرش کند و شما آن را از میانگین حذف کنید، امتیاز دروغ می‌شود؛ نمونه‌ی خطادار باید صفر بگیرد و شمرده شود تا کیفیت واقعی دیده شود.',
    starter: `def evaluate(run_fn, examples, evaluators):
    return []

def summary(rows, evaluators):
    return {}
`,
    tests: [
      {
        name: 'اجرا و امتیاز هر نمونه',
        code: "examples = [{'id': 'a', 'input': 2}, {'id': 'b', 'input': 3}]\nevaluators = {'exact': lambda ex, out: 1.0 if out == ex['input'] * 2 else 0.0}\nrows = evaluate(lambda x: x * 2, examples, evaluators)\nassert [row['id'] for row in rows] == ['a', 'b'], rows\nassert [row['scores']['exact'] for row in rows] == [1.0, 1.0], rows\nassert all(row['error'] is None for row in rows)",
      },
      {
        name: 'خطا صفر می‌شود و شمرده می‌شود',
        code: "def boom(value):\n    if value == 3:\n        raise ValueError('model down')\n    return value * 2\nexamples = [{'id': 'a', 'input': 2}, {'id': 'b', 'input': 3}]\nevaluators = {'exact': lambda ex, out: 1.0 if out == ex['input'] * 2 else 0.0}\nrows = evaluate(boom, examples, evaluators)\nassert rows[1]['error'] == 'model down', rows\nassert rows[1]['scores']['exact'] == 0.0, rows\nreport = summary(rows, evaluators)\nassert abs(report['exact'] - 0.5) < 1e-9, report\nassert report['errors'] == 1, report",
      },
      {
        name: 'دیتاست خالی',
        code: "report = summary([], {'exact': lambda ex, out: 1.0})\nassert report == {'exact': 0.0, 'errors': 0}, report",
      },
    ],
    hints: [
      'برای گرفتن خطای هر نمونه از try/except Exception استفاده کنید؛ یک نمونه‌ی خراب نباید کل ارزیابی را متوقف کند.',
      'میانگین را روی همان لیست ارزیاب‌ها حساب کنید، نه روی کلیدهایی که تصادفی در ردیف‌ها هست.',
    ],
    solution: `def evaluate(run_fn, examples, evaluators):
    rows = []
    for example in examples:
        output = None
        error = None
        try:
            output = run_fn(example['input'])
        except Exception as exc:
            error = str(exc)
        scores = {}
        for name, judge in evaluators.items():
            scores[name] = 0.0 if error is not None else float(judge(example, output))
        rows.append({'id': example['id'], 'output': output, 'error': error, 'scores': scores})
    return rows

def summary(rows, evaluators):
    report = {}
    for name in evaluators:
        values = [row['scores'][name] for row in rows]
        report[name] = sum(values) / len(values) if values else 0.0
    report['errors'] = sum(1 for row in rows if row['error'] is not None)
    return report
`,
  },
  {
    id: 'lab-langgraph-pairwise',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 4,
    skill_id: 'skl_data-science-evaluation-metrics',
    domain_slug: 'data-science',
    title: 'آزمایشگاه: مقایسه‌ی جفتی دو نسخه',
    description:
      'برای مقایسه‌ی دو نسخه‌ی یک عامل، `compare(a_outputs, b_outputs, judge)` را بنویسید: برای هر جفت، `judge(a, b)` یکی از `"A"`، `"B"` یا `"tie"` را برمی‌گرداند و نتیجه شمارش `{"A": .., "B": .., "tie": ..}` است؛ طول نابرابر یا حکم ناشناخته `ValueError` بدهد. `win_rate(result)` نسبت بردهای A به همه‌ی داوری‌های غیرمساوی را بدهد و اگر همه tie بودند ۰.۵. `pick_winner(result, margin=0.0)` برنده را بدهد و اگر اختلاف کمتر از margin بود `"tie"`.',
    concept:
      'امتیاز مطلق مدل‌ها قابل مقایسه نیست (داور، معیار، پرامپت عوض می‌شود)؛ مقایسه‌ی جفتی همین مشکل را حل می‌کند: دو خروجی روی یک ورودی، یک حکم. نسبت برد با حاشیه هم مهم است، چون تفاوت ۵۱ به ۴۹ درصد در نمونه‌های کم یعنی هیچ.',
    starter: `def compare(a_outputs, b_outputs, judge):
    return {'A': 0, 'B': 0, 'tie': 0}

def win_rate(result):
    return 0.5

def pick_winner(result, margin=0.0):
    return 'tie'
`,
    tests: [
      {
        name: 'شمارش آرا',
        code: "a = ['کوتاه', 'بلند', 'متوسط', 'خوب']\nb = ['بلندتر', 'کوتاه', 'متوسط', 'بد']\njudge = lambda x, y: 'A' if len(x) > len(y) else ('B' if len(y) > len(x) else 'tie')\nresult = compare(a, b, judge)\nassert result == {'A': 1, 'B': 2, 'tie': 1}, result",
      },
      {
        name: 'نرخ برد بدون tie',
        code: "assert abs(win_rate({'A': 3, 'B': 1, 'tie': 6}) - 0.75) < 1e-9\nassert win_rate({'A': 0, 'B': 0, 'tie': 4}) == 0.5",
      },
      {
        name: 'برنده با حاشیه و خطاها',
        code: "assert pick_winner({'A': 6, 'B': 4, 'tie': 0}) == 'A'\nassert pick_winner({'A': 6, 'B': 4, 'tie': 0}, margin=0.15) == 'tie'\nassert pick_winner({'A': 2, 'B': 8, 'tie': 0}) == 'B'\ntry:\n    compare(['a'], ['a', 'b'], lambda x, y: 'A')\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass\ntry:\n    compare(['a'], ['b'], lambda x, y: 'maybe')\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
    ],
    hints: [
      'برای شمارش، دیکشنری نتیجه را از قبل با صفر بسازید و حکم را به‌عنوان کلید زیاد کنید.',
      'در pick_winner اختلاف را با `abs(rate - 0.5)` مقایسه کنید تا هر دو طرف پوشش داده شود.',
    ],
    solution: `def compare(a_outputs, b_outputs, judge):
    if len(a_outputs) != len(b_outputs):
        raise ValueError('length mismatch')
    result = {'A': 0, 'B': 0, 'tie': 0}
    for left, right in zip(a_outputs, b_outputs):
        verdict = judge(left, right)
        if verdict not in result:
            raise ValueError('bad verdict: ' + str(verdict))
        result[verdict] += 1
    return result

def win_rate(result):
    decided = result['A'] + result['B']
    if decided == 0:
        return 0.5
    return result['A'] / decided

def pick_winner(result, margin=0.0):
    rate = win_rate(result)
    if rate > 0.5 + margin:
        return 'A'
    if rate < 0.5 - margin:
        return 'B'
    return 'tie'
`,
  },
];

/** Courses whose module exists (the course itself is written and committed). */
const registeredCourses = new Set(ACADEMY_COURSES.map((course) => course.id));

/** The labs whose course exists; a lab for a course still being written waits in `ALL_GAP_LABS_A`. */
export const GAP_LABS_A: readonly Exercise[] = ALL_GAP_LABS_A.filter(
  (exercise) => exercise.course !== undefined && registeredCourses.has(exercise.course),
);
