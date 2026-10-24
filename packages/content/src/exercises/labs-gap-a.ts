import { ACADEMY_COURSES } from '../academy/courses/index.js';
import { ALL_LAB_LINKS_A } from '../academy/lab-links-a.js';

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
  // smol-course — fine-tuning small models: chat templates, SFT data, preference pairs, metrics.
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
    id: 'lab-smol-course-sft-dataset',
    track: 'lab',
    course: 'smol-course',
    level: 3,
    skill_id: 'skl_llm-training-stages',
    domain_slug: 'llm',
    title: 'آزمایشگاه: ساختن دیتاست متنی برای SFTTrainer',
    description:
      '`SFTTrainer` فقط یک ستون می‌خواهد: `text`. تابع `build_sft_rows(rows, format_messages, limit=1000)` را بنویسید که روی ردیف‌های خام (`instruction` و `response`) بچرخد، هر ردیف را با `format_messages(row)` به متن قالب‌شده تبدیل کند و فقط `{"text": ...}` را نگه دارد؛ بقیه‌ی ستون‌ها حذف شوند. ردیفی که `format_messages` رویش خطا بدهد یا متن خالی/غیررشته‌ای تولید کند دور ریخته شود، و بعد از `limit` ردیف کار متوقف شود. `column_names(rows)` هم فهرست مرتب نام ستون‌ها را بدهد.',
    concept:
      'آموزش با متن مسطح انجام می‌شود، نه با جفت سؤال‑پاسخ: مدل باید همان توالی‌ای را ببیند که در زمان تولید می‌بیند. برای همین قبل از آموزش، پیام‌ها به یک رشته تبدیل و بقیه‌ی ستون‌ها حذف می‌شوند. انتخاب زیرمجموعه (مثلاً ۱۰۰۰ نمونه) هم زمان و حافظه را کم می‌کند؛ ردیف‌های خراب باید همان‌جا کنار بروند، نه وسط آموزش.',
    starter:
      "def build_sft_rows(rows, format_messages, limit=1000):\n    # فقط ستون text را نگه دارید\n    return list(rows)\n\ndef column_names(rows):\n    return []\n",
    tests: [
      {
        name: 'فقط ستون text می‌ماند',
        code: "rows = [{'instruction': 'دو به علاوه دو؟', 'response': 'چهار'}, {'instruction': 'سه به علاوه سه؟', 'response': 'شش'}]\ntemplate = lambda row: '<|im_start|>user\\n' + row['instruction'] + '<|im_end|>\\n<|im_start|>assistant\\n' + row['response'] + '<|im_end|>\\n'\nout = build_sft_rows(rows, template)\nassert len(out) == 2, out\nassert list(out[0].keys()) == ['text'], out[0]\nassert out[0]['text'].startswith('<|im_start|>user'), out[0]\nassert column_names(out) == ['text'], column_names(out)",
      },
      {
        name: 'سقف تعداد نمونه',
        code: "rows = [{'instruction': 'q' + str(i), 'response': 'a' + str(i)} for i in range(5)]\nout = build_sft_rows(rows, lambda row: row['instruction'] + ' -> ' + row['response'], limit=3)\nassert len(out) == 3, out\nassert out[2]['text'] == 'q2 -> a2', out",
      },
      {
        name: 'ردیف خراب و متن خالی',
        code: "def template(row):\n    if 'response' not in row:\n        raise KeyError('response')\n    return row['response']\nrows = [\n    {'instruction': 'a', 'response': 'خوب'},\n    {'instruction': 'b'},\n    {'instruction': 'c', 'response': '   '},\n    {'instruction': 'd', 'response': 'هم خوب'},\n]\nout = build_sft_rows(rows, template)\nassert [row['text'] for row in out] == ['خوب', 'هم خوب'], out",
      },
    ],
    hints: [
      'هر ردیف را در try/except بگیرید؛ خطای یک ردیف نباید کل دیتاست را متوقف کند.',
      'شرط توقف را در ابتدای حلقه بگذارید تا وقتی به limit رسیدید دیگر قالبی اجرا نشود.',
    ],
    solution:
      "def build_sft_rows(rows, format_messages, limit=1000):\n    out = []\n    for row in rows:\n        if len(out) >= limit:\n            break\n        try:\n            text = format_messages(row)\n        except (KeyError, ValueError, TypeError):\n            continue\n        if not isinstance(text, str) or not text.strip():\n            continue\n        out.append({'text': text})\n    return out\n\ndef column_names(rows):\n    names = set()\n    for row in rows:\n        names.update(row.keys())\n    return sorted(names)\n",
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
        code: "assert split_key('ex-1') == split_key('ex-1')\nassert 0 <= split_key('ex-1') < 10\nassert 0 <= split_key('ex-2', 3) < 3\nbuckets = {split_key('ex-' + str(i)) for i in range(8)}\nassert len(buckets) > 1, 'همه‌ی شناسه‌ها در یک سبد افتادند'",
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
  // ---------------------------------------------------------------------------------------------
  // web-dev-for-beginners — semantic HTML, JavaScript basics, the typing game, the extension, the
  // space game, the bank app, the router and the chat client. No browser: HTML is text, the rest
  // is pure TypeScript that Node runs with the types stripped.
  // ---------------------------------------------------------------------------------------------
  {
    id: 'lab-web-dev-first-page',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 1,
    language: 'html',
    skill_id: 'skl_web-development-html',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: اولین صفحه‌ی معنایی با فهرست و جدول',
    description:
      'یک صفحه‌ی کامل HTML بنویسید: `<!doctype html>` و `<html lang="fa" dir="rtl">`؛ یک `<header>` با `<nav>` شامل حداقل دو لینک؛ یک `<main>` با دقیقاً یک `<h1>` و یک `<figure>` که `<figcaption>` دارد؛ یک جدول با `<th>`؛ یک بخش پرسش‌های متداول با `<details>` و `<summary>`؛ و یک `<footer>`. ساختار صفحه را با `<div>` نسازید.',
    concept:
      'مرورگر و صفحه‌خوان از تگ‌ها می‌فهمند هر بخش چیست. `nav` می‌گوید این‌جا ناوبری است، `figure`+`figcaption` تصویر را به توضیحش می‌بندد، `th` سرستون جدول را از داده جدا می‌کند و `details` یک بخش بازشدنی بدون جاوااسکریپت می‌سازد. یک `h1` در هر صفحه، سلسله‌مراتب عنوان را سالم نگه می‌دارد.',
    starter:
      '<!doctype html>\n<html>\n<head>\n  <title>صفحه‌ی من</title>\n</head>\n<body>\n  <div class="header">منو</div>\n  <div class="content"><div class="title">خوش آمدید</div></div>\n</body>\n</html>\n',
    tests: [
      {
        name: 'زبان، جهت و ساختار صفحه',
        code: 'assert.match(sol.html, /<!doctype html>/i);\nassert.match(sol.html, /<html[^>]*lang="fa"[^>]*dir="rtl"/i);\nfor (const tag of ["header", "main", "footer"]) assert.match(sol.html, new RegExp("<" + tag + "[\\\\s>]"), tag);',
      },
      {
        name: 'ناوبری و یک h1',
        code: 'assert.match(sol.html, /<nav[\\s>]/i);\nassert.ok((sol.html.match(/<a\\s[^>]*href=/gi) || []).length >= 2, "two links");\nassert.equal((sol.html.match(/<h1[\\s>]/gi) || []).length, 1, "exactly one h1");',
      },
      {
        name: 'تصویر با توضیح، جدول و بخش بازشدنی',
        code: 'assert.match(sol.html, /<figure[\\s>]/i);\nassert.match(sol.html, /<figcaption[\\s>]/i);\nassert.match(sol.html, /<th[\\s>]/i);\nassert.match(sol.html, /<details[\\s>]/i);\nassert.match(sol.html, /<summary[\\s>]/i);',
      },
    ],
    hints: [
      'ترتیب طبیعی: header (با nav)، بعد main (با h1، figure، جدول)، بعد footer.',
      'برای بخش پرسش‌ها: `<details><summary>سؤال</summary><p>پاسخ</p></details>`.',
    ],
    solution:
      '<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>اولین صفحه</title>\n</head>\n<body>\n  <header>\n    <nav>\n      <a href="/">خانه</a>\n      <a href="/lessons">درس‌ها</a>\n    </nav>\n  </header>\n  <main>\n    <h1>به دوره‌ی وب خوش آمدید</h1>\n    <figure>\n      <img src="hero.png" alt="نمای یک صفحه‌ی وب">\n      <figcaption>ساختار یک صفحه‌ی معنایی</figcaption>\n    </figure>\n    <table>\n      <tr><th>هفته</th><th>موضوع</th></tr>\n      <tr><td>۱</td><td>HTML</td></tr>\n    </table>\n    <details>\n      <summary>آیا به جاوااسکریپت نیاز دارم؟</summary>\n      <p>برای این درس نه، بعداً بله.</p>\n    </details>\n  </main>\n  <footer>ساخته‌شده در دوره‌ی وب</footer>\n</body>\n</html>\n',
  },
  {
    id: 'lab-web-dev-decisions',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 1,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: تصمیم‌گیری با if و else',
    description:
      'دو تابع export کنید. `classifyGrade(score)` نمره را به حرف تبدیل کند: ۹۰ و بالاتر `A`، ۸۰ و بالاتر `B`، ۷۰ و بالاتر `C`، ۶۰ و بالاتر `D`، بقیه `F`؛ هر مقدار بیرون بازه‌ی ۰ تا ۱۰۰ یا غیرعددی `invalid`. `priceWithDiscount(price, isMember)` قیمت را برگرداند و برای عضو باشگاه ۲۰ درصد تخفیف بدهد (گرد شده به دو رقم اعشار)؛ قیمت منفی خطا بدهد.',
    concept:
      'هر شرط در جاوااسکریپت به true/false تبدیل می‌شود و ترتیب بررسی مهم است: اگر اول `score >= 60` را بنویسید، نمره‌ی ۹۵ هم `D` می‌شود. ورودی نامعتبر را قبل از منطق اصلی رد کنید تا خروجی بی‌معنا (مثل `F` برای ۲۰۰) تولید نشود.',
    starter:
      "export function classifyGrade(score: number): string {\n  return 'A';\n}\n\nexport function priceWithDiscount(price: number, isMember: boolean): number {\n  return price;\n}\n",
    tests: [
      {
        name: 'مرزهای نمره',
        code: "assert.equal(sol.classifyGrade(95), 'A');\nassert.equal(sol.classifyGrade(90), 'A');\nassert.equal(sol.classifyGrade(85), 'B');\nassert.equal(sol.classifyGrade(72), 'C');\nassert.equal(sol.classifyGrade(61), 'D');\nassert.equal(sol.classifyGrade(59), 'F');",
      },
      {
        name: 'ورودی نامعتبر',
        code: "assert.equal(sol.classifyGrade(101), 'invalid');\nassert.equal(sol.classifyGrade(-1), 'invalid');\nassert.equal(sol.classifyGrade(Number.NaN), 'invalid');",
      },
      {
        name: 'تخفیف عضو و قیمت منفی',
        code: "assert.equal(sol.priceWithDiscount(100, true), 80);\nassert.equal(sol.priceWithDiscount(100, false), 100);\nassert.equal(sol.priceWithDiscount(49.99, true), 39.99);\nassert.throws(() => sol.priceWithDiscount(-5, true), /negative/);",
      },
    ],
    hints: [
      'از بالا به پایین بررسی کنید: اول ۹۰، بعد ۸۰، ... و در آخر F.',
      'برای دو رقم اعشار: `Math.round(total * 100) / 100`.',
    ],
    solution:
      "export function classifyGrade(score: number): string {\n  if (typeof score !== 'number' || Number.isNaN(score) || score < 0 || score > 100) return 'invalid';\n  if (score >= 90) return 'A';\n  if (score >= 80) return 'B';\n  if (score >= 70) return 'C';\n  if (score >= 60) return 'D';\n  return 'F';\n}\n\nexport function priceWithDiscount(price: number, isMember: boolean): number {\n  if (typeof price !== 'number' || price < 0) throw new Error('negative price');\n  const total = isMember ? price * 0.8 : price;\n  return Math.round(total * 100) / 100;\n}\n",
  },
  {
    id: 'lab-web-dev-loops',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: حلقه روی آرایه و رشته',
    description:
      'دو تابع export کنید. `sumEven(numbers)` جمع اعداد زوج آرایه را بدهد (آرایه‌ی خالی صفر). `longestWord(sentence)` بلندترین کلمه‌ی جمله را بدهد و برای رشته‌ی خالی رشته‌ی خالی برگرداند؛ اگر دو کلمه هم‌طول بودند، اولی برنده است.',
    concept:
      'حلقه قلب پردازش داده در فرانت‌اند است: لیست یادداشت‌ها، پیام‌ها، امتیازها. `for...of` روی آرایه و `for` روی ایندکس، هر دو ابزار روزمره‌اند؛ مهم این است که حالت اولیه (۰ برای جمع، رشته‌ی خالی برای بلندترین) درست انتخاب شود و حالت خالی هم جواب داشته باشد.',
    starter:
      'export function sumEven(numbers: number[]): number {\n  return 0;\n}\n\nexport function longestWord(sentence: string): string {\n  return \'\';\n}\n',
    tests: [
      {
        name: 'جمع زوج‌ها',
        code: 'assert.equal(sol.sumEven([1, 2, 3, 4]), 6);\nassert.equal(sol.sumEven([2, 4, 6]), 12);\nassert.equal(sol.sumEven([1, 3]), 0);\nassert.equal(sol.sumEven([]), 0);',
      },
      {
        name: 'بلندترین کلمه',
        code: "assert.equal(sol.longestWord('سلام دنیای وب'), 'دنیای');\nassert.equal(sol.longestWord('یک دو'), 'یک');\nassert.equal(sol.longestWord(''), '');",
      },
      {
        name: 'فاصله‌های اضافی',
        code: "assert.equal(sol.longestWord('  کوتاه   بلندتر  '), 'بلندتر');",
      },
    ],
    hints: [
      'برای جمع از یک متغیر `total` شروع‌شده با ۰ استفاده کنید.',
      'در longestWord با `sentence.split(" ")` شروع کنید و کلمه‌های خالی را رد کنید.',
    ],
    solution:
      "export function sumEven(numbers: number[]): number {\n  let total = 0;\n  for (const value of numbers) {\n    if (value % 2 === 0) total += value;\n  }\n  return total;\n}\n\nexport function longestWord(sentence: string): string {\n  let best = '';\n  for (const word of sentence.split(' ')) {\n    if (word.trim() === '') continue;\n    if (word.length > best.length) best = word;\n  }\n  return best;\n}\n",
  },
  {
    id: 'lab-web-dev-typing-scorer',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: امتیازدهی بازی تایپ',
    description:
      'تابع `scoreTyping(target, typed, seconds)` را بنویسید که نتیجه‌ی یک دور بازی تایپ را بدهد: `correctChars` تعداد نویسه‌هایی که در جای درست تایپ شده‌اند، `accuracy` نسبت آن‌ها به طول متن هدف (۰ برای متن خالی)، `wpm` سرعت تایپ به کلمه بر دقیقه (هر کلمه ۵ نویسه، گرد‌شده) و `passed` اگر دقت ۰.۹ یا بیشتر بود. اگر `seconds` صفر بود سرعت صفر است.',
    concept:
      'یک بازی، حالت را از رویدادها می‌سازد و امتیاز را از مقایسه‌ی ورودی با هدف. مقایسه باید نویسه‌به‌نویسه باشد، نه «شامل بودن»، وگرنه تایپ اشتباه هم امتیاز کامل می‌گیرد. سرعت بدون دقت بی‌معناست، پس هر دو اندازه‌گیری می‌شوند و آستانه‌ی قبولی روی دقت گذاشته می‌شود.',
    starter:
      'export function scoreTyping(target: string, typed: string, seconds: number) {\n  return { correctChars: 0, accuracy: 0, wpm: 0, passed: false };\n}\n',
    tests: [
      {
        name: 'تایپ کامل و درست',
        code: "const out = sol.scoreTyping('hello', 'hello', 60);\nassert.equal(out.correctChars, 5);\nassert.equal(out.accuracy, 1);\nassert.equal(out.passed, true);",
      },
      {
        name: 'تایپ ناقص',
        code: "const out = sol.scoreTyping('hello', 'helo', 30);\nassert.equal(out.correctChars, 3);\nassert.equal(out.accuracy, 0.6);\nassert.equal(out.passed, false);",
      },
      {
        name: 'سرعت و حالت صفر',
        code: "assert.equal(sol.scoreTyping('hello', 'hello', 30).wpm, 2);\nassert.equal(sol.scoreTyping('hello', 'hello', 0).wpm, 0);\nassert.equal(sol.scoreTyping('', '', 10).accuracy, 0);",
      },
    ],
    hints: [
      'تا `Math.min(target.length, typed.length)` مقایسه کنید تا از ایندکس بیرون نروید.',
      'wpm = (نویسه ÷ ۵) ÷ (ثانیه ÷ ۶۰)، بعد `Math.round`.',
    ],
    solution:
      'export function scoreTyping(target: string, typed: string, seconds: number) {\n  const limit = Math.min(target.length, typed.length);\n  let correct = 0;\n  for (let i = 0; i < limit; i += 1) {\n    if (target[i] === typed[i]) correct += 1;\n  }\n  const accuracy = target.length === 0 ? 0 : correct / target.length;\n  const wpm = seconds > 0 ? Math.round(typed.length / 5 / (seconds / 60)) : 0;\n  return { correctChars: correct, accuracy, wpm, passed: accuracy >= 0.9 };\n}\n',
  },
  {
    id: 'lab-web-dev-extension-messaging',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_web-development-async-apis',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: پیام‌رسانی افزونه و اعتبارسنجی manifest',
    description:
      'دو تابع export کنید. `handleMessage(handlers, message)` پیام `{type, payload}` را به تابع هم‌نام در `handlers` بدهد و `{ok: true, data}` برگرداند؛ برای نوع ناشناخته `{ok: false, error: "unknown message"}` و اگر هندلر خطا داد `{ok: false, error: <پیام خطا>}`. `validateManifest(manifest)` فهرست مشکلات را بدهد: `manifest_version` باید ۳ باشد، `name` و `version` رشته‌ی غیرخالی باشند و حداقل یکی از `action` یا `background` وجود داشته باشد؛ manifest سالم لیست خالی بدهد.',
    concept:
      'بخش‌های یک افزونه با پیام حرف می‌زنند، نه با فراخوانی مستقیم؛ پس هر پیام باید یک قرارداد روشن داشته باشد و پیام ناشناخته نباید کل افزونه را بشکند. manifest هم قرارداد مرورگر با افزونه است: نسخه‌ی ۳، نام، نسخه و یک نقطه‌ی ورود. اعتبارسنجی زودهنگام، خطا را از مرحله‌ی نصب به مرحله‌ی توسعه می‌آورد.',
    starter:
      'export function handleMessage(handlers: Record<string, (payload: unknown) => unknown>, message: { type: string; payload?: unknown }) {\n  return { ok: false, error: \'not implemented\' };\n}\n\nexport function validateManifest(manifest: Record<string, unknown>): string[] {\n  return [];\n}\n',
    tests: [
      {
        name: 'مسیریابی پیام',
        code: "const handlers = { ping: () => 'pong', add: (p) => p.a + p.b };\nassert.deepEqual(sol.handleMessage(handlers, { type: 'ping' }), { ok: true, data: 'pong' });\nassert.deepEqual(sol.handleMessage(handlers, { type: 'add', payload: { a: 2, b: 3 } }), { ok: true, data: 5 });",
      },
      {
        name: 'پیام ناشناخته و خطای هندلر',
        code: "assert.deepEqual(sol.handleMessage({}, { type: 'nope' }), { ok: false, error: 'unknown message' });\nconst out = sol.handleMessage({ boom: () => { throw new Error('storage full'); } }, { type: 'boom' });\nassert.equal(out.ok, false);\nassert.match(String(out.error), /storage full/);",
      },
      {
        name: 'اعتبارسنجی manifest',
        code: "assert.deepEqual(sol.validateManifest({ manifest_version: 3, name: 'یادآور', version: '1.0.0', action: {} }), []);\nconst problems = sol.validateManifest({ manifest_version: 2, name: '', version: '1.0.0' });\nassert.ok(problems.length >= 2, JSON.stringify(problems));\nassert.ok(problems.some((p) => p.includes('manifest_version')));",
      },
    ],
    hints: [
      'هندلر را با `handlers[message.type]` بگیرید و با `typeof handler === "function"` بررسی کنید.',
      'در validateManifest هر مشکل را به لیست اضافه کنید، نه اینکه در اولین مشکل متوقف شوید.',
    ],
    solution:
      "export function handleMessage(handlers: Record<string, (payload: unknown) => unknown>, message: { type: string; payload?: unknown }) {\n  const handler = message && handlers[message.type];\n  if (typeof handler !== 'function') return { ok: false, error: 'unknown message' };\n  try {\n    return { ok: true, data: handler(message.payload) };\n  } catch (error) {\n    const text = error instanceof Error ? error.message : String(error);\n    return { ok: false, error: text };\n  }\n}\n\nexport function validateManifest(manifest: Record<string, unknown>): string[] {\n  if (manifest === null || typeof manifest !== 'object') return ['manifest is not an object'];\n  const problems: string[] = [];\n  if (manifest.manifest_version !== 3) problems.push('manifest_version must be 3');\n  if (typeof manifest.name !== 'string' || manifest.name.trim() === '') problems.push('name is required');\n  if (typeof manifest.version !== 'string' || manifest.version.trim() === '') problems.push('version is required');\n  if (manifest.action === undefined && manifest.background === undefined) problems.push('action or background is required');\n  return problems;\n}\n",
  },
  {
    id: 'lab-web-dev-collision',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_programming-and-algorithms-data-structures',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: برخورد مستطیل‌ها و ساخت شیء بازی',
    description:
      'سه تابع export کنید. `overlaps(a, b)` برای دو مستطیل `{x, y, width, height}` بگوید آیا هم‌پوشانی دارند (لمس لبه‌ها برخورد نیست). `moveBy(object, dx, dy)` شیء جابه‌جاشده را برگرداند بدون تغییر شیء اصلی. `createGameObject(base, overrides)` از یک شیء پایه و چند ویژگی، شیء جدید بسازد (ویژگی‌های overrides برنده‌اند).',
    concept:
      'بازی از اشیاء ساده ساخته می‌شود و دو کار همیشه تکرار می‌شوند: جابه‌جایی و تشخیص برخورد. برخورد دو مستطیل با مقایسه‌ی بازه‌ها روی هر دو محور حساب می‌شود و باید «لمس لبه» را رد کند، وگرنه کاراکتر روی زمین گیر می‌کند. تغییر ناپذیر (immutable) ساختن شیء جدید هم جلوی باگ‌های «همه چیز هم‌زمان عوض شد» را می‌گیرد.',
    starter:
      'export function overlaps(a: any, b: any): boolean {\n  return false;\n}\n\nexport function moveBy(object: any, dx: number, dy: number) {\n  return object;\n}\n\nexport function createGameObject(base: any, overrides: any) {\n  return base;\n}\n',
    tests: [
      {
        name: 'هم‌پوشانی و لمس لبه',
        code: "const a = { x: 0, y: 0, width: 10, height: 10 };\nassert.equal(sol.overlaps(a, { x: 5, y: 5, width: 10, height: 10 }), true);\nassert.equal(sol.overlaps(a, { x: 10, y: 0, width: 10, height: 10 }), false);\nassert.equal(sol.overlaps(a, { x: 0, y: 20, width: 10, height: 10 }), false);",
      },
      {
        name: 'جابه‌جایی بدون تغییر شیء اصلی',
        code: "const ship = { x: 1, y: 2, speed: 3 };\nconst moved = sol.moveBy(ship, 4, -1);\nassert.deepEqual(moved, { x: 5, y: 1, speed: 3 });\nassert.deepEqual(ship, { x: 1, y: 2, speed: 3 });",
      },
      {
        name: 'ترکیب شیء بازی',
        code: "const base = { kind: 'enemy', speed: 1, hp: 3 };\nconst fast = sol.createGameObject(base, { speed: 5 });\nassert.deepEqual(fast, { kind: 'enemy', speed: 5, hp: 3 });\nassert.equal(base.speed, 1);",
      },
    ],
    hints: [
      'شرط برخورد: `a.x < b.x + b.width && b.x < a.x + a.width` و همین شکل برای محور y.',
      'برای جابه‌جایی: `{ ...object, x: object.x + dx, y: object.y + dy }`.',
    ],
    solution:
      'export function overlaps(a: any, b: any): boolean {\n  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;\n}\n\nexport function moveBy(object: any, dx: number, dy: number) {\n  return { ...object, x: object.x + dx, y: object.y + dy };\n}\n\nexport function createGameObject(base: any, overrides: any) {\n  return { ...base, ...overrides };\n}\n',
  },
  {
    id: 'lab-web-dev-bank-state',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: به‌روزرسانی امن وضعیت حساب بانکی',
    description:
      'تابع `applyTransaction(state, transaction)` را بنویسید: `state` شکل `{balance, history}` دارد و تراکنش `{type, amount}` با نوع `deposit`، `withdraw` یا `transfer`. خروجی یک وضعیت جدید باشد (وضعیت قبلی تغییر نکند) با موجودی به‌روز و تراکنش اضافه‌شده به تاریخچه. مبلغ غیرمثبت `{error: "invalid amount"}`، برداشت بیش از موجودی `{error: "insufficient funds"}` و نوع ناشناخته `{error: "unknown transaction"}` بدهد؛ در این حالت‌ها موجودی دست‌نخورده بماند.',
    concept:
      'در اپلیکیشن بانکی، وضعیت یک شیء تغییرناپذیر است: هر تراکنش یک نسخه‌ی جدید می‌سازد و نسخه‌ی قبلی برای مقایسه و بازگشت باقی می‌ماند. اعتبارسنجی باید قبل از تغییر انجام شود، وگرنه ممکن است موجودی کم شود ولی تاریخچه ثبت نشود — همان باگ‌هایی که در پول گران تمام می‌شوند.',
    starter:
      'export function applyTransaction(state: any, transaction: any) {\n  return state;\n}\n',
    tests: [
      {
        name: 'واریز',
        code: "const state = { balance: 100, history: [] };\nconst next = sol.applyTransaction(state, { type: 'deposit', amount: 50 });\nassert.equal(next.balance, 150);\nassert.equal(next.history.length, 1);\nassert.equal(state.balance, 100);\nassert.equal(state.history.length, 0);",
      },
      {
        name: 'برداشت بیش از موجودی',
        code: "const state = { balance: 40, history: [] };\nassert.deepEqual(sol.applyTransaction(state, { type: 'withdraw', amount: 100 }), { error: 'insufficient funds' });\nassert.equal(state.balance, 40);",
      },
      {
        name: 'انتقال و ورودی نامعتبر',
        code: "const state = { balance: 200, history: [] };\nconst next = sol.applyTransaction(state, { type: 'transfer', amount: 75 });\nassert.equal(next.balance, 125);\nassert.equal(next.history[0].type, 'transfer');\nassert.deepEqual(sol.applyTransaction(state, { type: 'deposit', amount: 0 }), { error: 'invalid amount' });\nassert.deepEqual(sol.applyTransaction(state, { type: 'teleport', amount: 5 }), { error: 'unknown transaction' });",
      },
    ],
    hints: [
      'یک وضعیت جدید بسازید: `{ balance: nextBalance, history: [...state.history, transaction] }`.',
      'اعتبارسنجی را در ابتدای تابع انجام دهید و در خطا فقط `{error}` برگردانید.',
    ],
    solution:
      "export function applyTransaction(state: any, transaction: any) {\n  if (!transaction || typeof transaction.amount !== 'number' || transaction.amount <= 0) {\n    return { error: 'invalid amount' };\n  }\n  if (transaction.type === 'deposit') {\n    return { balance: state.balance + transaction.amount, history: [...state.history, transaction] };\n  }\n  if (transaction.type === 'withdraw' || transaction.type === 'transfer') {\n    if (transaction.amount > state.balance) return { error: 'insufficient funds' };\n    return { balance: state.balance - transaction.amount, history: [...state.history, transaction] };\n  }\n  return { error: 'unknown transaction' };\n}\n",
  },
  {
    id: 'lab-web-dev-router',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_web-development-frameworks-deployment',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: مسیریاب سمت کلاینت با پارامتر',
    description:
      'تابع `matchRoute(path, routes)` را بنویسید که مسیر فعلی را با لیست `{path, title}` تطبیق دهد و `{title, params}` برگرداند، یا برای مسیر نامعتبر `null`. بخش‌های `:name` در الگو پارامتر هستند (`/users/:id` با `/users/42` می‌خواند و `{id: "42"}` می‌دهد). اسلش انتهای مسیر و بخش query نادیده گرفته شوند. مسیر با تعداد بخش متفاوت تطبیق نمی‌خورد.',
    concept:
      'در یک اپ تک‌صفحه‌ای، «صفحه» عوض نمی‌شود؛ فقط مسیر و محتوا عوض می‌شوند. مسیریاب همان تابعی است که URL را به قالب و عنوان تبدیل می‌کند. اگر مسیر نامعتبر به‌جای صفحه‌ی ۴۰۴ چیزی نشان دهد، کاربر گم می‌شود؛ پس بازگشت `null` بخشی از قرارداد است.',
    starter:
      'export function matchRoute(path: string, routes: Array<{ path: string; title: string }>) {\n  return null;\n}\n',
    tests: [
      {
        name: 'مسیر ثابت و پارامتر',
        code: "const routes = [{ path: '/', title: 'خانه' }, { path: '/users/:id', title: 'کاربر' }];\nassert.deepEqual(sol.matchRoute('/', routes), { title: 'خانه', params: {} });\nassert.deepEqual(sol.matchRoute('/users/42', routes), { title: 'کاربر', params: { id: '42' } });",
      },
      {
        name: 'مسیر نامعتبر و مسیر معتبر',
        code: "const routes = [{ path: '/', title: 'خانه' }, { path: '/users/:id', title: 'کاربر' }];\nassert.equal(sol.matchRoute('/nope', routes), null);\nassert.equal(sol.matchRoute('/users/42/extra', routes), null);\nassert.deepEqual(sol.matchRoute('/users/7', routes), { title: 'کاربر', params: { id: '7' } });",
      },
      {
        name: 'اسلش انتهایی و query',
        code: "const routes = [{ path: '/notes/:id', title: 'یادداشت' }];\nassert.deepEqual(sol.matchRoute('/notes/7/', routes), { title: 'یادداشت', params: { id: '7' } });\nassert.deepEqual(sol.matchRoute('/notes/7?tab=edit', routes), { title: 'یادداشت', params: { id: '7' } });",
      },
    ],
    hints: [
      'اول query را با `path.split("?")[0]` بردارید و اسلش‌های انتهایی را حذف کنید.',
      'هر دو مسیر را با `split("/").filter(Boolean)` به بخش‌ها بشکنید و طول‌ها را مقایسه کنید.',
    ],
    solution:
      "export function matchRoute(path: string, routes: Array<{ path: string; title: string }>) {\n  let clean = String(path).split('?')[0];\n  while (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);\n  const parts = clean.split('/').filter(Boolean);\n  for (const route of routes) {\n    const pattern = route.path.split('/').filter(Boolean);\n    if (pattern.length !== parts.length) continue;\n    const params: Record<string, string> = {};\n    let matched = true;\n    for (let i = 0; i < pattern.length; i += 1) {\n      if (pattern[i].startsWith(':')) {\n        params[pattern[i].slice(1)] = parts[i];\n      } else if (pattern[i] !== parts[i]) {\n        matched = false;\n        break;\n      }\n    }\n    if (matched) return { title: route.title, params };\n  }\n  return null;\n}\n",
  },
  {
    id: 'lab-web-dev-fetch-parser',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_web-development-async-apis',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: تجزیه‌ی پاسخ شبکه و ساخت پیام چت',
    description:
      'دو تابع export کنید. `parseResponse(response)` که یک پاسخ ساختگی (`{ok, status, json()}`) می‌گیرد و `{ok: true, data}` یا `{ok: false, error}` برمی‌گرداند: ۴۰۴ پیام `not found`، ۴۰۱ پیام `unauthorized`، بقیه‌ی خطاها `request failed: <status>` و اگر `json()` خطا داد `invalid json`. `buildChatMessages(history, text)` تاریخچه را کپی کند و اگر متن trim‌شده خالی نبود یک پیام `{role: "user", content}` به انتهای آن اضافه کند.',
    concept:
      '`fetch` همیشه resolve می‌شود، حتی برای ۵۰۰؛ پس «موفق بودن» را باید از `ok` و `status` خواند. بدنه هم همیشه JSON معتبر نیست (صفحه‌ی خطای HTML، پاسخ خالی). هر دو حالت را در یک تابع برگردانید تا کامپوننت فقط با یک شکل داده کار کند، نه با سه حالت پراکنده.',
    starter:
      'export async function parseResponse(response: any) {\n  return { ok: false, error: \'not implemented\' };\n}\n\nexport function buildChatMessages(history: any[], text: string) {\n  return history;\n}\n',
    tests: [
      {
        name: 'پاسخ موفق',
        code: "const response = { ok: true, status: 200, json: async () => ({ notes: [1, 2] }) };\nassert.deepEqual(await sol.parseResponse(response), { ok: true, data: { notes: [1, 2] } });",
      },
      {
        name: 'خطاهای وضعیت',
        code: "assert.deepEqual(await sol.parseResponse({ ok: false, status: 404, json: async () => ({}) }), { ok: false, error: 'not found' });\nassert.deepEqual(await sol.parseResponse({ ok: false, status: 401, json: async () => ({}) }), { ok: false, error: 'unauthorized' });\nassert.deepEqual(await sol.parseResponse({ ok: false, status: 500, json: async () => ({}) }), { ok: false, error: 'request failed: 500' });",
      },
      {
        name: 'بدنه‌ی نامعتبر و ساخت پیام',
        code: "const broken = { ok: true, status: 200, json: async () => { throw new Error('bad json'); } };\nassert.deepEqual(await sol.parseResponse(broken), { ok: false, error: 'invalid json' });\nconst history = [{ role: 'assistant', content: 'سلام' }];\nassert.deepEqual(sol.buildChatMessages(history, '  وقت بخیر '), [{ role: 'assistant', content: 'سلام' }, { role: 'user', content: 'وقت بخیر' }]);\nassert.equal(history.length, 1);\nassert.deepEqual(sol.buildChatMessages(history, '   '), [{ role: 'assistant', content: 'سلام' }]);",
      },
    ],
    hints: [
      'اول `ok` و `status` را بررسی کنید، بعد در try/catch سراغ `json()` بروید.',
      'در buildChatMessages با `history.slice()` شروع کنید تا آرایه‌ی ورودی تغییر نکند.',
    ],
    solution:
      "export async function parseResponse(response: any) {\n  if (!response || typeof response.status !== 'number') return { ok: false, error: 'invalid response' };\n  if (!response.ok) {\n    if (response.status === 404) return { ok: false, error: 'not found' };\n    if (response.status === 401) return { ok: false, error: 'unauthorized' };\n    return { ok: false, error: 'request failed: ' + response.status };\n  }\n  try {\n    const data = await response.json();\n    return { ok: true, data };\n  } catch (error) {\n    return { ok: false, error: 'invalid json' };\n  }\n}\n\nexport function buildChatMessages(history: any[], text: string) {\n  const messages = Array.isArray(history) ? history.slice() : [];\n  const trimmed = String(text).trim();\n  if (trimmed !== '') messages.push({ role: 'user', content: trimmed });\n  return messages;\n}\n",
  },
  // ---------------------------------------------------------------------------------------------
  // fullstack-open — the note object, React data flow, promises, an Express-style handler, the blog
  // helpers, token auth, the login state, a Zustand-like store, a Redux reducer, GraphQL resolvers,
  // TypeScript helpers and a CI plan. No servers and no packages: everything is a pure function
  // tested with fake request/response objects.
  // ---------------------------------------------------------------------------------------------
  {
    id: 'lab-fullstack-open-note-object',
    track: 'lab',
    course: 'fullstack-open',
    level: 1,
    language: 'typescript',
    skill_id: 'skl_programming-and-algorithms-variables-types',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: شیء یادداشت و تبدیل امن به JSON',
    description:
      'چهار تابع export کنید. `createNote(input)` یادداشت را بسازد: `content` trim شود، `important` به Boolean تبدیل شود و اگر `id` عددی بود همان بماند؛ محتوای خالی یا غیررشته‌ای خطا بدهد. `toggleImportant(note)` نسخه‌ی جدید با `important` برعکس بدهد. `toJson(note)` و `fromJson(text)` یادداشت را به JSON و برگردانند؛ `fromJson` اگر `content` رشته نبود خطا بدهد.',
    concept:
      'داده‌ی یادداشت همان چیزی است که به سرور می‌رود و از `localStorage` برمی‌گردد؛ پس شکلش باید ثابت و قابل اعتماد باشد. نرمال‌سازی در نقطه‌ی ورود (trim، Boolean، id اختیاری) جلوی باگ‌های پراکنده در همه‌ی کامپوننت‌ها را می‌گیرد، و خواندن JSON بدون اعتبارسنجی یعنی باور کردن چیزی که از حافظه‌ی مرورگر آمده.',
    starter:
      'export function createNote(input: any) {\n  return { content: input.content, important: input.important };\n}\n\nexport function toggleImportant(note: any) {\n  return note;\n}\n\nexport function toJson(note: any) {\n  return String(note);\n}\n\nexport function fromJson(text: string) {\n  return JSON.parse(text);\n}\n',
    tests: [
      {
        name: 'ساخت یادداشت و نرمال‌سازی',
        code: "assert.deepEqual(sol.createNote({ content: '  خرید نان ' }), { content: 'خرید نان', important: false });\nassert.deepEqual(sol.createNote({ content: 'درس', important: 1, id: 7 }), { content: 'درس', important: true, id: 7 });\nassert.throws(() => sol.createNote({ content: '   ' }), /content/);",
      },
      {
        name: 'تغییر مهم بودن بدون تغییر اصل',
        code: "const note = { id: 1, content: 'a', important: false };\nassert.deepEqual(sol.toggleImportant(note), { id: 1, content: 'a', important: true });\nassert.equal(note.important, false);",
      },
      {
        name: 'رفت و برگشت JSON',
        code: "const note = { id: 2, content: 'سلام', important: true };\nassert.deepEqual(sol.fromJson(sol.toJson(note)), note);\nassert.throws(() => sol.fromJson('{\"id\":1}'), /invalid/);",
      },
    ],
    hints: [
      'برای id اختیاری، ویژگی را فقط وقتی عدد بود اضافه کنید تا شیء تمیز بماند.',
      'در fromJson بعد از `JSON.parse` شکل داده را بررسی کنید؛ parse فقط نحو را چک می‌کند.',
    ],
    solution:
      "export function createNote(input: any) {\n  if (!input || typeof input.content !== 'string' || input.content.trim() === '') {\n    throw new Error('content is required');\n  }\n  const note: any = { content: input.content.trim(), important: Boolean(input.important) };\n  if (typeof input.id === 'number') note.id = input.id;\n  return note;\n}\n\nexport function toggleImportant(note: any) {\n  return { ...note, important: !note.important };\n}\n\nexport function toJson(note: any) {\n  return JSON.stringify(note);\n}\n\nexport function fromJson(text: string) {\n  const value = JSON.parse(text);\n  if (!value || typeof value.content !== 'string') throw new Error('invalid note');\n  return value;\n}\n",
  },
  {
    id: 'lab-fullstack-open-component-tree',
    track: 'lab',
    course: 'fullstack-open',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_frontend-components',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: رندر درخت کامپوننت به HTML',
    description:
      'تابع `renderTree(node)` را بنویسید که یک درخت کامپوننت را به رشته‌ی HTML تبدیل کند. گره یا رشته/عدد است (به‌عنوان متن رندر شود) یا شیء `{type, props, children}`. ویژگی‌ها به شکل ` key="value"` روی تگ بیایند، فرزندان به ترتیب رندر شوند و `null` یا `undefined` چیزی تولید نکند. `escapeHtml(value)` هم `&`، `<`، `>` و `"` را امن کند تا متن کاربر تگ نسازد.',
    concept:
      'هر کامپوننت در نهایت یک تابع است که داده را به درخت می‌برد؛ رندر همان پیمایش درخت است. دو نکته‌ی حرفه‌ای: متن کاربر باید escape شود (وگرنه یک یادداشت می‌تواند اسکریپت اجرا کند) و گره‌های خالی باید بی‌صدا حذف شوند، چون شرطی‌سازی در کامپوننت‌ها مدام `null` تولید می‌کند.',
    starter:
      'export function escapeHtml(value: any) {\n  return String(value);\n}\n\nexport function renderTree(node: any): string {\n  return \'\';\n}\n',
    tests: [
      {
        name: 'درخت تودرتو',
        code: "const tree = { type: 'ul', props: { class: 'notes' }, children: [{ type: 'li', children: ['اول'] }, { type: 'li', children: ['دوم'] }] };\nassert.equal(sol.renderTree(tree), '<ul class=\"notes\"><li>اول</li><li>دوم</li></ul>');",
      },
      {
        name: 'فرار دادن متن کاربر',
        code: "assert.equal(sol.escapeHtml('<b>'), '&lt;b&gt;');\nassert.equal(sol.escapeHtml('a & b'), 'a &amp; b');\nassert.equal(sol.renderTree({ type: 'p', children: ['<script>'] }), '<p>&lt;script&gt;</p>');",
      },
      {
        name: 'گره‌های خالی',
        code: "assert.equal(sol.renderTree(null), '');\nassert.equal(sol.renderTree({ type: 'div', children: [null, 'x', undefined] }), '<div>x</div>');\nassert.equal(sol.renderTree(42), '42');",
      },
    ],
    hints: [
      'اول شرط‌های پایه (null و رشته/عدد) را بنویسید، بعد سراغ شیء بروید.',
      'برای ویژگی‌ها روی `Object.keys(props)` حلقه بزنید و هر کدام را escape کنید.',
    ],
    solution:
      "export function escapeHtml(value: any) {\n  return String(value)\n    .split('&').join('&amp;')\n    .split('<').join('&lt;')\n    .split('>').join('&gt;')\n    .split('\"').join('&quot;');\n}\n\nexport function renderTree(node: any): string {\n  if (node === null || node === undefined) return '';\n  if (typeof node === 'string' || typeof node === 'number') return escapeHtml(node);\n  const props = node.props || {};\n  let attrs = '';\n  for (const key of Object.keys(props)) attrs += ' ' + key + '=\"' + escapeHtml(props[key]) + '\"';\n  let inner = '';\n  for (const child of node.children || []) inner += renderTree(child);\n  return '<' + node.type + attrs + '>' + inner + '</' + node.type + '>';\n}\n",
  },
  {
    id: 'lab-fullstack-open-promise-pipeline',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-data-fetching',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: زنجیره‌ی Promise روی پاسخ سرور',
    description:
      'دو تابع async export کنید. `getAll(api)` نتیجه‌ی `api.getNotes()` را بگیرد و هر یادداشت را به شکل نمایشی تبدیل کند: همان فیلدها به‌علاوه‌ی `preview` که ۱۰ نویسه‌ی اول `content` است. `safeGet(api)` همان درخواست را بفرستد ولی هرگز پرتاب نکند: در موفقیت `{ok: true, data}` و در خطا `{ok: false, error: <پیام خطا>}`.',
    concept:
      'درخواست شبکه همیشه می‌تواند شکست بخورد و در فرانت‌اند، یک rejection مدیریت‌نشده کل صفحه را سفید می‌کند. تبدیل پاسخ به شکل نمایشی (view model) هم بهتر است یک‌جا انجام شود تا هر کامپوننت خودش `slice` و `...` نزند. `safeGet` همان مرز است: خطا را به داده تبدیل می‌کند.',
    starter:
      'export async function getAll(api: any) {\n  return api.getNotes();\n}\n\nexport async function safeGet(api: any) {\n  return { ok: true, data: await api.getNotes() };\n}\n',
    tests: [
      {
        name: 'تبدیل به شکل نمایشی',
        code: "const api = { getNotes: async () => [{ id: 1, content: 'یادداشت بسیار طولانی' }] };\nconst notes = await sol.getAll(api);\nassert.equal(notes.length, 1);\nassert.equal(notes[0].preview, 'یادداشت بس');\nassert.equal(notes[0].content, 'یادداشت بسیار طولانی');",
      },
      {
        name: 'خطای شبکه به داده تبدیل شود',
        code: "const broken = { getNotes: async () => { throw new Error('network down'); } };\nassert.deepEqual(await sol.safeGet(broken), { ok: false, error: 'network down' });",
      },
      {
        name: 'پاسخ موفق و لیست خالی',
        code: "const api = { getNotes: async () => [{ id: 1, content: 'کوتاه' }] };\nassert.deepEqual(await sol.safeGet(api), { ok: true, data: [{ id: 1, content: 'کوتاه' }] });\nconst notes = await sol.getAll(api);\nassert.equal(notes[0].preview, 'کوتاه');\nassert.deepEqual(await sol.getAll({ getNotes: async () => [] }), []);",
      },
    ],
    hints: [
      'در getAll اول با await پاسخ را بگیرید، بعد با `map` تبدیل کنید.',
      'در safeGet کل await را داخل try بگذارید، نه فقط فراخوانی تابع.',
    ],
    solution:
      "export async function getAll(api: any) {\n  const notes = await api.getNotes();\n  return notes.map((note: any) => ({ ...note, preview: String(note.content).slice(0, 10) }));\n}\n\nexport async function safeGet(api: any) {\n  try {\n    return { ok: true, data: await api.getNotes() };\n  } catch (error) {\n    const message = error instanceof Error ? error.message : String(error);\n    return { ok: false, error: message };\n  }\n}\n",
  },
  {
    id: 'lab-fullstack-open-route-handler',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_backend-and-api-rest-design',
    domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: هندلر REST به سبک Express',
    description:
      'تابع `createHandler(store)` را بنویسید که یک هندلر `async (req, res)` برگرداند. `GET` با کد ۲۰۰ لیست `store.all()` را بدهد؛ `POST` با `body.content` رشته‌ی غیرخالی یادداشت بسازد و ۲۰۱ بدهد، وگرنه ۴۰۰ با `{error: "content is required"}`؛ `DELETE` با `req.params.id` یادداشت را حذف کند (۲۰۴ و `end()`)، اگر نبود ۴۰۴ با `{error: "not found"}`؛ هر متد دیگر ۴۰۵ با `{error: "method not allowed"}`.',
    concept:
      'یک API خوب با کدهای وضعیت حرف می‌زند: ۲۰۰ خواندن، ۲۰۱ ساختن، ۲۰۴ حذف موفق، ۴۰۰ ورودی بد، ۴۰۴ نبودن منبع، ۴۰۵ متد نادرست. هندلر را به‌صورت تابع خالص `(req, res)` بنویسید تا بتوانید بدون سرور واقعی تستش کنید؛ همان کاری که تست‌های بک‌اند انجام می‌دهند.',
    starter:
      'export function createHandler(store: any) {\n  return async function handler(req: any, res: any) {\n    res.status(500).json({ error: \'not implemented\' });\n  };\n}\n',
    tests: [
      {
        name: 'خواندن لیست',
        code: "const makeRes = () => { const res = { code: 0, body: null, ended: false }; res.status = (c) => { res.code = c; return res; }; res.json = (b) => { res.body = b; return res; }; res.end = () => { res.ended = true; return res; }; return res; };\nconst store = { notes: [{ id: 1, content: 'a' }], all() { return this.notes; }, add(c) { return { id: 2, content: c }; }, remove() { return false; } };\nconst res = makeRes();\nawait sol.createHandler(store)({ method: 'GET' }, res);\nassert.equal(res.code, 200);\nassert.deepEqual(res.body, [{ id: 1, content: 'a' }]);",
      },
      {
        name: 'ساختن با اعتبارسنجی',
        code: "const makeRes = () => { const res = { code: 0, body: null, ended: false }; res.status = (c) => { res.code = c; return res; }; res.json = (b) => { res.body = b; return res; }; res.end = () => { res.ended = true; return res; }; return res; };\nconst store = { all() { return []; }, add(c) { return { id: 9, content: c }; }, remove() { return false; } };\nconst handler = sol.createHandler(store);\nconst bad = makeRes();\nawait handler({ method: 'POST', body: { content: '   ' } }, bad);\nassert.equal(bad.code, 400);\nassert.deepEqual(bad.body, { error: 'content is required' });\nconst ok = makeRes();\nawait handler({ method: 'POST', body: { content: ' یادداشت ' } }, ok);\nassert.equal(ok.code, 201);\nassert.deepEqual(ok.body, { id: 9, content: 'یادداشت' });",
      },
      {
        name: 'حذف و متد نادرست',
        code: "const makeRes = () => { const res = { code: 0, body: null, ended: false }; res.status = (c) => { res.code = c; return res; }; res.json = (b) => { res.body = b; return res; }; res.end = () => { res.ended = true; return res; }; return res; };\nlet seen = null;\nconst store = { all() { return []; }, add() { return {}; }, remove(id) { seen = id; return id === 3; } };\nconst handler = sol.createHandler(store);\nconst gone = makeRes();\nawait handler({ method: 'DELETE', params: { id: 3 } }, gone);\nassert.equal(gone.code, 204);\nassert.equal(gone.ended, true);\nassert.equal(seen, 3);\nconst missing = makeRes();\nawait handler({ method: 'DELETE', params: { id: 4 } }, missing);\nassert.equal(missing.code, 404);\nconst other = makeRes();\nawait handler({ method: 'PUT' }, other);\nassert.equal(other.code, 405);",
      },
    ],
    hints: [
      'هر شاخه را با `return` تمام کنید تا اجرا به شاخه‌ی بعدی نریزد.',
      'برای ۲۰۴ بدنه نفرستید؛ فقط `res.status(204).end()`.',
    ],
    solution:
      "export function createHandler(store: any) {\n  return async function handler(req: any, res: any) {\n    if (req.method === 'GET') {\n      res.status(200).json(store.all());\n      return;\n    }\n    if (req.method === 'POST') {\n      const content = req.body ? req.body.content : undefined;\n      if (typeof content !== 'string' || content.trim() === '') {\n        res.status(400).json({ error: 'content is required' });\n        return;\n      }\n      res.status(201).json(store.add(content.trim()));\n      return;\n    }\n    if (req.method === 'DELETE') {\n      const removed = store.remove(Number(req.params && req.params.id));\n      if (!removed) {\n        res.status(404).json({ error: 'not found' });\n        return;\n      }\n      res.status(204).end();\n      return;\n    }\n    res.status(405).json({ error: 'method not allowed' });\n  };\n}\n",
  },
  {
    id: 'lab-fullstack-open-blog-helpers',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_backend-and-api-testing-observability',
    domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: توابع کمکی بلاگ که تست می‌شوند',
    description:
      'چهار تابع export کنید که روی لیستی از `{title, author, likes}` کار می‌کنند: `totalLikes(blogs)` جمع لایک‌ها، `favoriteBlog(blogs)` پرلایک‌ترین بلاگ، `mostBlogs(blogs)` نویسنده‌ای با بیشترین تعداد بلاگ به شکل `{author, blogs}` و `mostLikes(blogs)` نویسنده‌ای با بیشترین مجموع لایک به شکل `{author, likes}`. لیست خالی `null` بدهد (به‌جز totalLikes که صفر است) و در تساوی، اولین موردی که به آن رسیده‌اید بماند.',
    concept:
      'این توابع همان تمرین‌های کلاسیک بخش تست هستند و دلیلشان مهم است: منطق را از Express و Mongoose جدا کنید تا با `node:test` و بدون دیتابیس تست شود. هر تابع یک پیمایش ساده است با حالت اولیه‌ی درست؛ بیشتر باگ‌ها از حالت خالی و تساوی می‌آیند، نه از حالت معمولی.',
    starter:
      'export function totalLikes(blogs: any[]) {\n  return 0;\n}\n\nexport function favoriteBlog(blogs: any[]) {\n  return null;\n}\n\nexport function mostBlogs(blogs: any[]) {\n  return null;\n}\n\nexport function mostLikes(blogs: any[]) {\n  return null;\n}\n',
    tests: [
      {
        name: 'جمع لایک و محبوب‌ترین بلاگ',
        code: "const blogs = [{ title: 'a', author: 'سارا', likes: 7 }, { title: 'b', author: 'علی', likes: 5 }, { title: 'c', author: 'سارا', likes: 12 }];\nassert.equal(sol.totalLikes(blogs), 24);\nassert.deepEqual(sol.favoriteBlog(blogs), { title: 'c', author: 'سارا', likes: 12 });\nassert.equal(sol.totalLikes([]), 0);\nassert.equal(sol.favoriteBlog([]), null);",
      },
      {
        name: 'نویسنده با بیشترین بلاگ',
        code: "const blogs = [{ author: 'سارا', likes: 1 }, { author: 'علی', likes: 1 }, { author: 'سارا', likes: 1 }];\nassert.deepEqual(sol.mostBlogs(blogs), { author: 'سارا', blogs: 2 });\nassert.equal(sol.mostBlogs([]), null);",
      },
      {
        name: 'نویسنده با بیشترین لایک',
        code: "const blogs = [{ author: 'سارا', likes: 10 }, { author: 'علی', likes: 4 }, { author: 'علی', likes: 9 }];\nassert.deepEqual(sol.mostLikes(blogs), { author: 'علی', likes: 13 });\nassert.equal(sol.mostLikes([]), null);",
      },
    ],
    hints: [
      'برای شمارش، دیکشنری `counts[author]` بسازید و بعد روی کلیدها پیمایش کنید.',
      'در تساوی، شرط را با `>` بنویسید (نه `>=`) تا اولین برنده بماند.',
    ],
    solution:
      "export function totalLikes(blogs: any[]) {\n  return blogs.reduce((sum, blog) => sum + blog.likes, 0);\n}\n\nexport function favoriteBlog(blogs: any[]) {\n  if (blogs.length === 0) return null;\n  return blogs.reduce((best, blog) => (blog.likes > best.likes ? blog : best));\n}\n\nexport function mostBlogs(blogs: any[]) {\n  if (blogs.length === 0) return null;\n  const counts: any = {};\n  for (const blog of blogs) counts[blog.author] = (counts[blog.author] || 0) + 1;\n  let best: any = null;\n  for (const author of Object.keys(counts)) {\n    if (best === null || counts[author] > best.blogs) best = { author, blogs: counts[author] };\n  }\n  return best;\n}\n\nexport function mostLikes(blogs: any[]) {\n  if (blogs.length === 0) return null;\n  const totals: any = {};\n  for (const blog of blogs) totals[blog.author] = (totals[blog.author] || 0) + blog.likes;\n  let best: any = null;\n  for (const author of Object.keys(totals)) {\n    if (best === null || totals[author] > best.likes) best = { author, likes: totals[author] };\n  }\n  return best;\n}\n",
  },
  {
    id: 'lab-fullstack-open-token-check',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_backend-and-api-authentication-authorisation',
    domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: خواندن توکن Bearer و احراز هویت',
    description:
      'دو تابع export کنید. `readBearer(header)` توکن را از هدر `Authorization` بیرون بکشد: فقط قالب `Bearer <token>` معتبر است و هر چیز دیگر (هدر نامعتبر، اسکیم دیگر، توکن خالی) `null` بدهد. `authenticate(req, tokens)` با `readBearer` توکن را بخواند و کاربر را از دیکشنری توکن‌ها پیدا کند: نبود توکن `{status: 401, error: "token missing"}`، توکن ناشناخته `{status: 401, error: "token invalid"}` و موفق `{status: 200, user}`.',
    concept:
      'احراز هویت در هر درخواست تکرار می‌شود، پس باید یک تابع کوچک و قابل تست باشد. تفکیک «توکن نداریم» از «توکن غلط است» هم به دیباگ کاربر کمک می‌کند و هم به لاگ امنیتی؛ و بررسی قالب هدر جلوی حمله‌های ساده (مثلاً `Bearer` بدون توکن) را می‌گیرد.',
    starter:
      'export function readBearer(header: any) {\n  return header;\n}\n\nexport function authenticate(req: any, tokens: any) {\n  return { status: 200, user: null };\n}\n',
    tests: [
      {
        name: 'خواندن توکن از هدر',
        code: "assert.equal(sol.readBearer('Bearer abc123'), 'abc123');\nassert.equal(sol.readBearer('bearer abc123'), null);\nassert.equal(sol.readBearer('Bearer   '), null);\nassert.equal(sol.readBearer(undefined), null);\nassert.equal(sol.readBearer('Basic abc123'), null);",
      },
      {
        name: 'توکن ناموجود و ناشناخته',
        code: "assert.deepEqual(sol.authenticate({ headers: {} }, {}), { status: 401, error: 'token missing' });\nassert.deepEqual(sol.authenticate({ headers: { authorization: 'Bearer nope' } }, { good: { id: 1 } }), { status: 401, error: 'token invalid' });",
      },
      {
        name: 'کاربر معتبر',
        code: "const user = { id: 7, username: 'سارا' };\nassert.deepEqual(sol.authenticate({ headers: { authorization: 'Bearer good' } }, { good: user }), { status: 200, user });",
      },
    ],
    hints: [
      'با `header.split(" ")` کار کنید و طول آرایه را دقیقاً ۲ بخواهید.',
      'در authenticate اول null بودن توکن را بررسی کنید، بعد جست‌وجو در دیکشنری.',
    ],
    solution:
      "export function readBearer(header: any) {\n  if (typeof header !== 'string') return null;\n  const parts = header.split(' ');\n  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;\n  const token = parts[1].trim();\n  return token === '' ? null : token;\n}\n\nexport function authenticate(req: any, tokens: any) {\n  const token = readBearer(req && req.headers ? req.headers.authorization : undefined);\n  if (token === null) return { status: 401, error: 'token missing' };\n  const user = tokens[token];\n  if (user === undefined) return { status: 401, error: 'token invalid' };\n  return { status: 200, user };\n}\n",
  },
  {
    id: 'lab-fullstack-open-login-state',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-forms-validation',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: وضعیت ورود و نگه‌داشتن توکن',
    description:
      'دو بخش export کنید. `loginReducer(state, action)` وضعیت `{user, token, loading, error}` را مدیریت کند: `login/start` در حال بارگذاری، `login/success` کاربر و توکن، `login/failure` خطا، `logout` پاک کردن همه؛ اکشن ناشناخته همان وضعیت را برگرداند. `storeToken(storage, token)` توکن را در حافظه بنویسد و با `null` پاکش کند، و `loadToken(storage)` مقدار ذخیره‌شده را بدهد.',
    concept:
      'فرم ورود سه حالت دارد (در انتظار، موفق، خطا) و اگر این سه حالت در چند متغیر جدا نگه داشته شوند، دیر یا زود ترکیب ناممکنی مثل «هم خطا هم موفق» می‌سازند. ریدیوسر همه را در یک شیء جمع می‌کند. توکن هم بین رفرش‌ها در `localStorage` می‌ماند، پس نوشتن و پاک کردنش باید یک تابع مشخص باشد، نه پراکنده در کامپوننت‌ها.',
    starter:
      'export function loginReducer(state: any, action: any) {\n  return state;\n}\n\nexport function storeToken(storage: any, token: any) {\n  return token;\n}\n\nexport function loadToken(storage: any) {\n  return null;\n}\n',
    tests: [
      {
        name: 'چرخه‌ی ورود',
        code: "const start = { user: null, token: null, loading: false, error: null };\nassert.deepEqual(sol.loginReducer(start, { type: 'login/start' }), { user: null, token: null, loading: true, error: null });\nconst done = sol.loginReducer(start, { type: 'login/success', user: { id: 1 }, token: 't' });\nassert.deepEqual(done, { user: { id: 1 }, token: 't', loading: false, error: null });\nconst failed = sol.loginReducer(start, { type: 'login/failure', error: 'رمز اشتباه' });\nassert.equal(failed.error, 'رمز اشتباه');\nassert.equal(failed.loading, false);",
      },
      {
        name: 'خروج و اکشن ناشناخته',
        code: "const logged = { user: { id: 1 }, token: 't', loading: false, error: null };\nassert.deepEqual(sol.loginReducer(logged, { type: 'logout' }), { user: null, token: null, loading: false, error: null });\nassert.equal(sol.loginReducer(logged, { type: 'other' }), logged);",
      },
      {
        name: 'ذخیره و پاک کردن توکن',
        code: "const makeStorage = () => { const data = {}; return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } }; };\nconst storage = makeStorage();\nassert.equal(sol.storeToken(storage, 'abc'), 'abc');\nassert.equal(sol.loadToken(storage), 'abc');\nsol.storeToken(storage, null);\nassert.equal(sol.loadToken(storage), null);",
      },
    ],
    hints: [
      'در حالت‌های موفق، وضعیت را از صفر بسازید تا فیلدهای قدیمی (مثل خطای قبلی) باقی نمانند.',
      'برای پاک کردن توکن: `storage.removeItem("token")` و برگرداندن `null`.',
    ],
    solution:
      "export function loginReducer(state: any, action: any) {\n  if (!action || typeof action.type !== 'string') return state;\n  if (action.type === 'login/start') return { ...state, loading: true, error: null };\n  if (action.type === 'login/success') return { user: action.user, token: action.token, loading: false, error: null };\n  if (action.type === 'login/failure') return { ...state, loading: false, error: action.error };\n  if (action.type === 'logout') return { user: null, token: null, loading: false, error: null };\n  return state;\n}\n\nexport function storeToken(storage: any, token: any) {\n  if (token === null || token === undefined) {\n    storage.removeItem('token');\n    return null;\n  }\n  storage.setItem('token', String(token));\n  return String(token);\n}\n\nexport function loadToken(storage: any) {\n  return storage.getItem('token');\n}\n",
  },
  {
    id: 'lab-fullstack-open-store',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: فروشگاه کوچک به سبک Zustand',
    description:
      'تابع `createStore(initial)` را بنویسید که یک فروشگاه بسازد با سه متد: `getState()` وضعیت فعلی، `setState(update)` که یا شیء است یا تابع `(state) => partial` و وضعیت را ادغام می‌کند (اگر همان شیء برگردد بدون اطلاع‌رسانی)، و `subscribe(listener)` که شنونده را اضافه کند و تابع لغو اشتراک برگرداند. هر تغییر، شنونده‌ها را با وضعیت جدید صدا بزند.',
    concept:
      'فروشگاه، وضعیت مشترک را از کامپوننت‌ها بیرون می‌آورد: هر جا داده عوض شد، همه‌ی شنونده‌ها باخبر می‌شوند و رندر می‌شوند. ادغام سطحی (spread) کافی است چون وضعیت یک شیء تخت است، و بازگرداندن تابع لغو اشتراک جلوی نشتی حافظه را می‌گیرد — همان قراردادی که Zustand هم دارد.',
    starter:
      'export function createStore(initial: any) {\n  return {\n    getState: () => initial,\n    setState: (update: any) => initial,\n    subscribe: (listener: any) => () => {},\n  };\n}\n',
    tests: [
      {
        name: 'خواندن و نوشتن',
        code: "const store = sol.createStore({ count: 0 });\nassert.deepEqual(store.getState(), { count: 0 });\nstore.setState({ count: 5 });\nassert.deepEqual(store.getState(), { count: 5 });\nstore.setState((state) => ({ count: state.count + 1 }));\nassert.equal(store.getState().count, 6);",
      },
      {
        name: 'اطلاع‌رسانی به شنونده‌ها',
        code: "const seen = [];\nconst store = sol.createStore({ count: 0 });\nconst off = store.subscribe((state) => seen.push(state.count));\nstore.setState({ count: 1 });\nstore.setState({ count: 2 });\noff();\nstore.setState({ count: 3 });\nassert.deepEqual(seen, [1, 2]);",
      },
      {
        name: 'وضعیت یکسان و چند شنونده',
        code: "let calls = 0;\nconst store = sol.createStore({ notes: [] });\nstore.subscribe(() => { calls += 1; });\nstore.subscribe(() => { calls += 1; });\nconst current = store.getState();\nstore.setState(current);\nassert.equal(calls, 0);\nstore.setState({ notes: [1] });\nassert.equal(calls, 2);",
      },
    ],
    hints: [
      'وضعیت را در یک متغیر بیرونی نگه دارید؛ متدها باید همان را ببینند، نه پارامتر اولیه را.',
      'برای لغو اشتراک کافی است تابعی برگردانید که شنونده را از مجموعه حذف کند.',
    ],
    solution:
      "export function createStore(initial: any) {\n  let state = initial;\n  const listeners = new Set();\n  return {\n    getState() {\n      return state;\n    },\n    setState(update: any) {\n      const next = typeof update === 'function' ? update(state) : update;\n      if (next === state) return state;\n      state = { ...state, ...next };\n      for (const listener of Array.from(listeners)) listener(state);\n      return state;\n    },\n    subscribe(listener: any) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    },\n  };\n}\n",
  },
  {
    id: 'lab-fullstack-open-reducer',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: ریدیوسر Redux و ترکیب ریدیوسرها',
    description:
      'دو تابع export کنید. `notesReducer(state, action)` وضعیت لیست یادداشت‌ها را مدیریت کند: `notes/added` یادداشت را اضافه کند، `notes/removed` با `id` حذف کند، `notes/voted` رأی یادداشت را یکی زیاد کند و اکشن ناشناخته همان آرایه را برگرداند. `combineReducers(map)` یک ریدیوسر بسازد که هر کلید را به ریدیوسر خودش بدهد و اگر هیچ کلیدی عوض نشد همان شیء وضعیت قبلی را برگرداند.',
    concept:
      'ریدیوسر یک تابع خالص است: وضعیت قبلی و اکشن می‌گیرد و وضعیت بعدی می‌دهد، بدون تغییر دادن ورودی. همین خالص بودن است که تست، بازپخش (replay) و ابزار devtools را ممکن می‌کند. برگرداندن همان شیء وقتی چیزی عوض نشده، رندرهای بی‌مورد را در React حذف می‌کند.',
    starter:
      'export function notesReducer(state: any[] = [], action: any) {\n  return state;\n}\n\nexport function combineReducers(map: any) {\n  return (state: any = {}, action: any) => state;\n}\n',
    tests: [
      {
        name: 'افزودن، حذف و رأی',
        code: "let state = sol.notesReducer(undefined, { type: '@@init' });\nassert.deepEqual(state, []);\nstate = sol.notesReducer(state, { type: 'notes/added', note: { id: 1, votes: 0 } });\nstate = sol.notesReducer(state, { type: 'notes/added', note: { id: 2, votes: 3 } });\nassert.equal(state.length, 2);\nstate = sol.notesReducer(state, { type: 'notes/voted', id: 2 });\nassert.equal(state[1].votes, 4);\nassert.equal(state[0].votes, 0);\nstate = sol.notesReducer(state, { type: 'notes/removed', id: 1 });\nassert.deepEqual(state.map((n) => n.id), [2]);",
      },
      {
        name: 'اکشن ناشناخته و رأی به یادداشت ناموجود',
        code: "const state = [{ id: 1, votes: 0 }];\nconst voted = sol.notesReducer(state, { type: 'notes/voted', id: 1 });\nassert.equal(voted[0].votes, 1);\nassert.equal(state[0].votes, 0);\nassert.equal(sol.notesReducer(state, { type: 'other' }), state);\nassert.equal(sol.notesReducer(state, { type: 'notes/voted', id: 9 }), state);",
      },
      {
        name: 'ترکیب ریدیوسرها',
        code: "const root = sol.combineReducers({ notes: sol.notesReducer, filter: (state = 'all', action) => (action.type === 'filter/set' ? action.value : state) });\nconst first = root(undefined, { type: '@@init' });\nassert.deepEqual(first, { notes: [], filter: 'all' });\nconst second = root(first, { type: 'notes/added', note: { id: 1, votes: 0 } });\nassert.equal(second.notes.length, 1);\nassert.equal(second.filter, 'all');\nassert.equal(root(second, { type: 'other' }), second);",
      },
    ],
    hints: [
      'در voted از `map` استفاده کنید و فقط یادداشت هم‌id را با یک شیء جدید جایگزین کنید.',
      'در combineReducers با یک پرچم `changed` تشخیص دهید که آیا شیء تازه لازم است یا نه.',
    ],
    solution:
      "export function notesReducer(state: any[] = [], action: any) {\n  if (!action || typeof action.type !== 'string') return state;\n  if (action.type === 'notes/added') return state.concat(action.note);\n  if (action.type === 'notes/removed') return state.filter((note) => note.id !== action.id);\n  if (action.type === 'notes/voted') {\n    if (!state.some((note) => note.id === action.id)) return state;\n    return state.map((note) => (note.id === action.id ? { ...note, votes: note.votes + 1 } : note));\n  }\n  return state;\n}\n\nexport function combineReducers(map: any) {\n  return (state: any = {}, action: any) => {\n    const next: any = {};\n    let changed = false;\n    for (const key of Object.keys(map)) {\n      next[key] = map[key](state[key], action);\n      if (next[key] !== state[key]) changed = true;\n    }\n    return changed ? next : state;\n  };\n}\n",
  },
  {
    id: 'lab-fullstack-open-graphql-resolver',
    track: 'lab',
    course: 'fullstack-open',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_backend-and-api-data-layer',
    domain_slug: 'backend-and-api',
    title: 'آزمایشگاه: نقشه‌ی resolver برای GraphQL',
    description:
      'تابع `createResolvers(db)` را بنویسید که نقشه‌ی resolverها را بسازد: `Query.allNotes`، `Query.noteById` (با `args.id`، و `null` اگر نبود)، `Note.author` که نویسنده را از `db.users` پیدا کند و `Mutation.addNote` که یادداشت جدید با `db.nextId` بسازد، به `db.notes` اضافه کند و برگرداند. تابع `resolve(resolvers, parentType, field, parent, args)` هم resolver درست را صدا بزند و اگر نبود خطای `no resolver for <type>.<field>` بدهد.',
    concept:
      'GraphQL با یک نقشه‌ی resolver کار می‌کند، نه با مسیرهای ثابت: هر فیلد یک تابع است و والد به‌عنوان آرگومان اول می‌آید. همین ساختار است که اجازه می‌دهد کلاینت فقط فیلدهای لازم را بخواهد و فیلد تودرتو (`Note.author`) جدا از کوئری حل شود؛ یک بار نوشتن، همه‌ی شکل‌های درخواست.',
    starter:
      'export function createResolvers(db: any) {\n  return {};\n}\n\nexport function resolve(resolvers: any, parentType: string, field: string, parent: any, args: any) {\n  return null;\n}\n',
    tests: [
      {
        name: 'کوئری‌ها روی داده‌ی درون‌حافظه',
        code: "const db = { nextId: 2, notes: [{ id: 1, content: 'a', userId: 10, votes: 0 }], users: [{ id: 10, username: 'سارا' }] };\nconst resolvers = sol.createResolvers(db);\nassert.deepEqual(sol.resolve(resolvers, 'Query', 'allNotes', null, {}), db.notes);\nassert.deepEqual(sol.resolve(resolvers, 'Query', 'noteById', null, { id: 1 }), db.notes[0]);\nassert.equal(sol.resolve(resolvers, 'Query', 'noteById', null, { id: 99 }), null);",
      },
      {
        name: 'فیلد تودرتو با والد',
        code: "const db = { nextId: 2, notes: [{ id: 1, content: 'a', userId: 10 }], users: [{ id: 10, username: 'سارا' }] };\nconst resolvers = sol.createResolvers(db);\nassert.deepEqual(sol.resolve(resolvers, 'Note', 'author', db.notes[0], {}), { id: 10, username: 'سارا' });\nassert.equal(sol.resolve(resolvers, 'Note', 'author', { id: 2, userId: 99 }, {}), null);",
      },
      {
        name: 'جهش و resolver ناموجود',
        code: "const db = { nextId: 2, notes: [{ id: 1, content: 'a', userId: 10 }], users: [] };\nconst resolvers = sol.createResolvers(db);\nconst added = sol.resolve(resolvers, 'Mutation', 'addNote', null, { content: 'یادداشت تازه', userId: 10 });\nassert.deepEqual(added, { id: 2, content: 'یادداشت تازه', userId: 10, votes: 0 });\nassert.equal(db.notes.length, 2);\nassert.equal(db.nextId, 3);\nassert.throws(() => sol.resolve(resolvers, 'Query', 'missing', null, {}), /no resolver/);",
      },
    ],
    hints: [
      'resolver هر فیلد دو آرگومان می‌گیرد: والد و args (حتی اگر استفاده نشوند).',
      'در addNote اول id را از `db.nextId` بردارید، بعد `db.nextId` را یکی زیاد کنید.',
    ],
    solution:
      "export function createResolvers(db: any) {\n  return {\n    Query: {\n      allNotes: () => db.notes,\n      noteById: (_parent: any, args: any) => db.notes.find((note: any) => note.id === args.id) || null,\n    },\n    Note: {\n      author: (note: any) => db.users.find((user: any) => user.id === note.userId) || null,\n    },\n    Mutation: {\n      addNote: (_parent: any, args: any) => {\n        const note = { id: db.nextId, content: args.content, userId: args.userId, votes: 0 };\n        db.nextId += 1;\n        db.notes.push(note);\n        return note;\n      },\n    },\n  };\n}\n\nexport function resolve(resolvers: any, parentType: string, field: string, parent: any, args: any) {\n  const type = resolvers[parentType];\n  if (!type || typeof type[field] !== 'function') {\n    throw new Error('no resolver for ' + parentType + '.' + field);\n  }\n  return type[field](parent, args);\n}\n",
  },
  {
    id: 'lab-fullstack-open-generic-helper',
    track: 'lab',
    course: 'fullstack-open',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_programming-and-algorithms-variables-types',
    domain_slug: 'programming-and-algorithms',
    title: 'آزمایشگاه: توابع عمومی و type guard در TypeScript',
    description:
      'سه تابع export کنید. `groupBy(items, keyOf)` آیتم‌ها را با کلید برگشتی `keyOf` گروه‌بندی کند و شیء `{key: items[]}` بدهد. `isNonEmptyString(value)` یک type guard باشد که فقط برای رشته‌ی غیرخالی (پس از trim) true بدهد. `parseCount(input)` فقط عدد صحیح نامنفی را بپذیرد و `{ok: true, value}` بدهد، وگرنه `{ok: false, error: "invalid count"}`.',
    concept:
      'TypeScript با type guard می‌فهمد بعد از `if (isNonEmptyString(x))` نوع `x` رشته است، نه `unknown`؛ همین تفاوت بین «کد کار می‌کند» و «کد ثابت می‌کند کار می‌کند» است. تابع عمومی `groupBy` هم نشان می‌دهد چطور یک پیاده‌سازی برای همه‌ی نوع‌ها کار کند بدون از دست دادن تایپ.',
    starter:
      'export function groupBy(items: any[], keyOf: any) {\n  return {};\n}\n\nexport function isNonEmptyString(value: any) {\n  return true;\n}\n\nexport function parseCount(input: any) {\n  return { ok: true, value: input };\n}\n',
    tests: [
      {
        name: 'گروه‌بندی با کلید',
        code: "const items = [{ tag: 'a', n: 1 }, { tag: 'b', n: 2 }, { tag: 'a', n: 3 }];\nconst groups = sol.groupBy(items, (item) => item.tag);\nassert.deepEqual(Object.keys(groups).sort(), ['a', 'b']);\nassert.equal(groups.a.length, 2);\nassert.equal(groups.a[1].n, 3);\nassert.deepEqual(sol.groupBy([], (item) => item.tag), {});",
      },
      {
        name: 'type guard رشته',
        code: "assert.equal(sol.isNonEmptyString(' سلام '), true);\nassert.equal(sol.isNonEmptyString('   '), false);\nassert.equal(sol.isNonEmptyString(5), false);\nassert.equal(sol.isNonEmptyString(null), false);",
      },
      {
        name: 'اعتبارسنجی عدد',
        code: "assert.deepEqual(sol.parseCount(3), { ok: true, value: 3 });\nassert.deepEqual(sol.parseCount(0), { ok: true, value: 0 });\nfor (const bad of [-1, 2.5, '3', null, Number.NaN]) {\n  assert.deepEqual(sol.parseCount(bad), { ok: false, error: 'invalid count' }, String(bad));\n}",
      },
    ],
    hints: [
      'در groupBy از `groups[key] = (groups[key] || []).concat([item])` استفاده کنید.',
      'برای عدد صحیح نامنفی: `Number.isInteger(input) && input >= 0`.',
    ],
    solution:
      "export function groupBy(items: any[], keyOf: any) {\n  const groups: any = {};\n  for (const item of items) {\n    const key = String(keyOf(item));\n    groups[key] = groups[key] ? groups[key].concat([item]) : [item];\n  }\n  return groups;\n}\n\nexport function isNonEmptyString(value: any): boolean {\n  return typeof value === 'string' && value.trim() !== '';\n}\n\nexport function parseCount(input: any) {\n  if (typeof input !== 'number' || !Number.isInteger(input) || input < 0) {\n    return { ok: false, error: 'invalid count' };\n  }\n  return { ok: true, value: input };\n}\n",
  },
  {
    id: 'lab-fullstack-open-ci-plan',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_devops-ci',
    domain_slug: 'devops',
    title: 'آزمایشگاه: برنامه‌ی گام‌های CI',
    description:
      'تابع `planPipeline(changed, branch = "feature")` را بنویسید که از لیست بخش‌های تغییرکرده (`backend`، `frontend`، `docs`، ...) گام‌های خط لوله را بسازد: `install` و `lint` همیشه؛ اگر `backend` یا `frontend` تغییر کرده `test` و بعد `build`؛ و `deploy` فقط اگر همان تغییر کد روی شاخه‌ی `main` بود. هر گام `{name, needs, cache}` باشد: `needs` نام گام قبلی (یا `null` برای اولی) و `cache` فقط برای `install` true.',
    concept:
      'خط لوله‌ی خوب همان کاری را می‌کند که لازم است و نه بیشتر: تغییر مستندات نباید تست بک‌اند را اجرا کند و استقرار نباید از شاخه‌ی فیچر انجام شود. ساختن این برنامه یک تابع خالص است، پس می‌شود قبل از نوشتن YAML تستش کرد — همان چیزی که در تیم‌های بالغ اتفاق می‌افتد.',
    starter:
      'export function planPipeline(changed: string[], branch = \'feature\') {\n  return [{ name: \'install\', needs: null, cache: true }];\n}\n',
    tests: [
      {
        name: 'تغییر بک‌اند روی فیچر',
        code: "const steps = sol.planPipeline(['backend'], 'feature');\nassert.deepEqual(steps.map((s) => s.name), ['install', 'lint', 'test', 'build']);\nassert.equal(steps[0].needs, null);\nassert.equal(steps[0].cache, true);\nassert.equal(steps[1].needs, 'install');\nassert.equal(steps[3].needs, 'test');",
      },
      {
        name: 'تغییر مستندات',
        code: "const steps = sol.planPipeline(['docs'], 'main');\nassert.deepEqual(steps.map((s) => s.name), ['install', 'lint']);\nassert.equal(steps.some((s) => s.name === 'deploy'), false);",
      },
      {
        name: 'استقرار فقط روی main',
        code: "const main = sol.planPipeline(['frontend'], 'main');\nassert.equal(main[main.length - 1].name, 'deploy');\nassert.equal(main[main.length - 1].needs, 'build');\nconst feature = sol.planPipeline(['frontend', 'backend'], 'feature');\nassert.equal(feature.some((s) => s.name === 'deploy'), false);",
      },
    ],
    hints: [
      'نام گام‌ها را در یک آرایه بسازید، بعد در یک حلقه شیء `{name, needs, cache}` را تولید کنید.',
      'برای زنجیره‌ی needs، نام گام قبلی را در متغیری نگه دارید.',
    ],
    solution:
      "export function planPipeline(changed: string[], branch = 'feature') {\n  const set = new Set(changed);\n  const codeChanged = set.has('backend') || set.has('frontend');\n  const names = ['install', 'lint'];\n  if (codeChanged) names.push('test', 'build');\n  if (codeChanged && branch === 'main') names.push('deploy');\n  const steps = [];\n  let previous = null;\n  for (const name of names) {\n    steps.push({ name, needs: previous, cache: name === 'install' });\n    previous = name;\n  }\n  return steps;\n}\n",
  },
  {
    id: 'lab-web-dev-resume-grid',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 2,
    language: 'html',
    skill_id: 'skl_web-development-css',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: رزومه‌ی واکنش‌گرا با CSS Grid',
    description:
      'یک صفحه‌ی رزومه بسازید که در ویرایشگر مرورگری نوشته و منتشر می‌شود: `<!doctype html>` با `lang="fa"` و `dir="rtl"`؛ یک `<header>` با نام و یک `<main>` شامل دقیقاً یک `<h1>`، حداقل دو `<section>` که هر کدام `<h2>` دارند و یک `<ul>` با حداقل دو `<li>` برای مهارت‌ها. در `<style>` از `display: grid` با `grid-template-columns` استفاده کنید، یک `linear-gradient` برای سرصفحه بگذارید و با `@media (max-width: ...)` چیدمان را برای موبایل به یک ستون تبدیل کنید.',
    concept:
      'رزومه‌ی خوب همان چیزی است که کارفرما در ۱۰ ثانیه می‌بیند: ساختار معنایی برای خوانایی و موتور جست‌وجو، و گرید برای چیدمان دو ستونی که در موبایل یک ستون می‌شود. گرید به‌جای عرض‌های دستی، ستون‌ها را با یک خط تعریف می‌کند و مدیا کوئری همان تعریف را برای صفحه‌ی کوچک بازنویسی می‌کند — بدون تغییر HTML.',
    starter:
      '<!doctype html>\n<html>\n<head>\n  <title>رزومه</title>\n</head>\n<body>\n  <div class="name">نام من</div>\n  <div class="skills">HTML</div>\n</body>\n</html>\n',
    tests: [
      {
        name: 'گرید و گرادیان',
        code: 'assert.match(sol.html, /display:\\s*grid/i);\nassert.match(sol.html, /grid-template-columns/i);\nassert.match(sol.html, /linear-gradient\\(/i);',
      },
      {
        name: 'واکنش‌گرایی با مدیا کوئری',
        code: 'assert.match(sol.html, /@media[^{]*max-width/i);\nassert.match(sol.html, /grid-template-columns[^;]*1fr\\s*;/i);',
      },
      {
        name: 'ساختار معنایی رزومه',
        code: 'for (const tag of ["header", "main", "section", "h2", "ul", "li"]) assert.match(sol.html, new RegExp("<" + tag + "[\\\\s>]"), tag);\nassert.equal((sol.html.match(/<h1[\\s>]/gi) || []).length, 1);\nassert.ok((sol.html.match(/<li[\\s>]/gi) || []).length >= 2);\nassert.ok((sol.html.match(/<section[\\s>]/gi) || []).length >= 2);',
      },
    ],
    hints: [
      'در گرید دو ستونی: `grid-template-columns: 200px 1fr;` و در مدیا کوئری همان را `1fr` کنید.',
      'برای سرصفحه: `background: linear-gradient(120deg, #1e3a8a, #2563eb);`.',
    ],
    solution:
      '<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>رزومه</title>\n  <style>\n    body { font-family: sans-serif; margin: 0; }\n    header { background: linear-gradient(120deg, #1e3a8a, #2563eb); color: #fff; padding: 24px; }\n    main { display: grid; grid-template-columns: 200px 1fr; gap: 16px; padding: 16px; }\n    @media (max-width: 600px) {\n      main { grid-template-columns: 1fr; }\n    }\n  </style>\n</head>\n<body>\n  <header>نام و نام خانوادگی — توسعه‌دهنده‌ی وب</header>\n  <main>\n    <section>\n      <h1>رزومه</h1>\n      <h2>مهارت‌ها</h2>\n      <ul>\n        <li>HTML و CSS</li>\n        <li>JavaScript</li>\n      </ul>\n    </section>\n    <section>\n      <h2>پروژه‌ها</h2>\n      <p>یک صفحه‌ی رزومه که در GitHub Pages منتشر شده است.</p>\n    </section>\n  </main>\n</body>\n</html>\n',
  },
  // ---------------------------------------------------------------------------------------------
  // Second pass — the chapters that still had no lab, in course order: smol-course c1 (pace and
  // certificate), langgraph-langsmith c1/c3/c6 (agent state, Pregel channels, langgraph.json),
  // web-dev-for-beginners c3/c10 (DOM tree, AI messages and tool validation), fullstack-open c8/c11
  // (hooks runtime, pagination). With these every chapter of the four courses has a lab.
  // ---------------------------------------------------------------------------------------------
  {
    id: 'lab-smol-course-study-plan',
    track: 'lab',
    course: 'smol-course',
    level: 1,
    skill_id: 'skl_productivity-and-time-management-planning-scheduling',
    domain_slug: 'productivity-and-time-management',
    title: 'آزمایشگاه: برنامه‌ی زمانی دوره از ساختار خودش',
    description:
      'درس مقدمه می‌گوید هر فصل حدود یک هفته با ۳ تا ۴ ساعت کار در هفته است. تابع `study_plan(chapters, hours_per_week=3.5)` را بنویسید که برای هر فصل `{id, hours}` تعداد هفته را `ceil(hours / hours_per_week)` بگیرد و `{"plan": [{"id", "weeks"}], "total_weeks", "total_hours"}` برگرداند. `certificate_level(completed_units)` هم سطح گواهی‌نامه را بدهد: صفر `none`، از یک واحد `basics` و با چهار واحد `completion`. `hours_per_week` غیرمثبت `ValueError` بدهد.',
    concept:
      'دوره‌ای که برنامه ندارد، رها می‌شود. وقتی حجم هر فصل و ساعت هفتگی‌ات را می‌دانی، می‌توانی بگویی «سه هفته» یا «هفت هفته» — و همین عدد است که تصمیم می‌گیرد چه چیزی را قبول کنی و چه چیزی را نه. گواهی‌نامه هم مرحله‌ای است: مبانی بعد از واحد اول، تکمیل بعد از همه‌ی واحدها.',
    starter:
      "import math\n\ndef study_plan(chapters, hours_per_week=3.5):\n    return {'plan': [], 'total_weeks': 0, 'total_hours': 0}\n\ndef certificate_level(completed_units):\n    return 'none'\n",
    tests: [
      {
        name: 'هفته‌های هر فصل',
        code: "plan = study_plan([{'id': 'c1', 'hours': 3}, {'id': 'c2', 'hours': 4}, {'id': 'c3', 'hours': 7}])\nassert [row['weeks'] for row in plan['plan']] == [1, 2, 2], plan\nassert plan['total_weeks'] == 5, plan\nassert plan['total_hours'] == 14, plan",
      },
      {
        name: 'ساعت هفتگی متفاوت',
        code: "plan = study_plan([{'id': 'c1', 'hours': 6}], hours_per_week=3)\nassert plan['plan'][0]['weeks'] == 2, plan\ntry:\n    study_plan([{'id': 'c1', 'hours': 3}], hours_per_week=0)\n    raise AssertionError('باید ValueError بدهد')\nexcept ValueError:\n    pass",
      },
      {
        name: 'سطح گواهی‌نامه',
        code: "assert certificate_level(0) == 'none'\nassert certificate_level(1) == 'basics'\nassert certificate_level(3) == 'basics'\nassert certificate_level(4) == 'completion'",
      },
    ],
    hints: [
      'برای گرد کردن به بالا از `math.ceil` استفاده کنید؛ تقسیم ساده تعداد هفته را کم می‌شمارد.',
      'جمع هفته‌ها را از همان لیست `plan` حساب کنید تا با واقعیت یکی باشد.',
    ],
    solution:
      "import math\n\ndef study_plan(chapters, hours_per_week=3.5):\n    if hours_per_week <= 0:\n        raise ValueError('hours_per_week must be positive')\n    plan = []\n    total_hours = 0\n    for chapter in chapters:\n        hours = chapter['hours']\n        total_hours += hours\n        plan.append({'id': chapter['id'], 'weeks': math.ceil(hours / hours_per_week)})\n    return {'plan': plan, 'total_weeks': sum(row['weeks'] for row in plan), 'total_hours': total_hours}\n\ndef certificate_level(completed_units):\n    if completed_units >= 4:\n        return 'completion'\n    if completed_units >= 1:\n        return 'basics'\n    return 'none'\n",
  },
  {
    id: 'lab-langgraph-agent-state',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 3,
    skill_id: 'skl_ai-agents-what-is-an-agent',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: حالت عامل و مسیر بین مدل و ابزار',
    description:
      'در گراف شروع سریع، حالت `{messages, llm_calls}` دارد و لبه‌ی شرطی بر اساس `tool_calls` پیام آخر تصمیم می‌گیرد. `tool_calls_of(message)` فهرست `tool_calls` پیام را بدهد (خالی اگر نبود). `route_after_model(state)` اگر پیام آخر `tool_calls` داشت `"tools"` و وگرنه `END` بدهد (لیست خالی پیام‌ها هم `END`). `model_turn(state, reply)` پاسخ مدل را به پیام‌ها اضافه کند و `llm_calls` را یکی زیاد کند. `apply_tool_results(state, results)` برای هر نتیجه `{id, content}` یک پیام `tool` با همان `tool_call_id` اضافه کند.',
    concept:
      'عامل از دو گره ساخته می‌شود: مدل و ابزار. تصمیم «ابزار صدا زده شود یا نه» در خودِ خروجی مدل است، نه در کد؛ لبه‌ی شرطی فقط آن را می‌خواند. جدا نگه داشتن حالت (پیام‌ها و شمارنده) از منطق گره‌ها همان چیزی است که تست، بازپخش و ادامه‌ی اجرا را ممکن می‌کند.',
    starter:
      "END = '__end__'\n\ndef tool_calls_of(message):\n    return []\n\ndef route_after_model(state):\n    return END\n\ndef model_turn(state, reply):\n    return state\n\ndef apply_tool_results(state, results):\n    return state\n",
    tests: [
      {
        name: 'مسیر بر اساس tool_calls',
        code: "assert route_after_model({'messages': [{'role': 'ai', 'tool_calls': [{'name': 'search'}]}]}) == 'tools'\nassert route_after_model({'messages': [{'role': 'ai', 'content': 'پاسخ نهایی'}]}) == END\nassert route_after_model({'messages': []}) == END\nassert tool_calls_of({'role': 'ai'}) == []",
      },
      {
        name: 'گام مدل شمارنده را زیاد می‌کند',
        code: "state = {'messages': [{'role': 'human', 'content': 'سلام'}], 'llm_calls': 0}\nout = model_turn(state, {'role': 'ai', 'content': 'سلام!'})\nassert out['llm_calls'] == 1, out\nassert len(out['messages']) == 2, out\nassert len(state['messages']) == 1, state",
      },
      {
        name: 'پیام‌های ابزار به حالت اضافه شوند',
        code: "state = {'messages': [{'role': 'ai', 'tool_calls': [{'id': 'call-1', 'name': 'search'}]}], 'llm_calls': 1}\nout = apply_tool_results(state, [{'id': 'call-1', 'content': 'نتیجه'}],)\nassert out['messages'][-1] == {'role': 'tool', 'tool_call_id': 'call-1', 'content': 'نتیجه'}, out\nassert out['llm_calls'] == 1, out",
      },
    ],
    hints: [
      'پیام آخر را با `state["messages"][-1]` بگیرید و وجود `tool_calls` را با `or []` ایمن کنید.',
      'در model_turn لیست را کپی کنید (`list(...)`) تا حالت قبلی تغییر نکند.',
    ],
    solution:
      "END = '__end__'\n\ndef tool_calls_of(message):\n    return list(message.get('tool_calls') or [])\n\ndef route_after_model(state):\n    messages = state.get('messages') or []\n    if not messages:\n        return END\n    return 'tools' if tool_calls_of(messages[-1]) else END\n\ndef model_turn(state, reply):\n    messages = list(state.get('messages') or [])\n    messages.append(reply)\n    return {'messages': messages, 'llm_calls': state.get('llm_calls', 0) + 1}\n\ndef apply_tool_results(state, results):\n    messages = list(state.get('messages') or [])\n    for result in results:\n        messages.append({'role': 'tool', 'tool_call_id': result['id'], 'content': result['content']})\n    return {'messages': messages, 'llm_calls': state.get('llm_calls', 0)}\n",
  },
  {
    id: 'lab-langgraph-channels',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 4,
    skill_id: 'skl_ai-agents-agent-patterns',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: کانال‌های Pregel (آخرین مقدار و موضوع)',
    description:
      'زمان اجرای Pregel با کانال‌ها کار می‌کند. کلاس `LastValue` را بنویسید که با `update(values)` آخرین مقدار نوشته‌شده را نگه دارد و `get()` بدهد؛ اگر لیست خالی بود مقدار قبلی بماند. کلاس `Topic` هر نوشته را جمع کند و همه‌ی مقادیر را به ترتیب برگرداند. تابع `apply_updates(channels, updates)` هر نام را به کانال خودش بدهد و دیکشنری مقدارهای جدید را برگرداند؛ نام ناشناخته `KeyError` بدهد.',
    concept:
      'هر کلید حالت در گراف یک کانال است و نوع کانال تعیین می‌کند نوشتن‌های هم‌زمان چطور ترکیب شوند: `LastValue` آخرین را نگه می‌دارد (مناسب ورودی/خروجی)، `Topic` همه را جمع می‌کند (مناسب رویدادها و پیام‌ها). انتخاب اشتباه کانال، داده را بی‌صدا از دست می‌دهد — مثلاً پیام‌های یک گام هم‌زمان روی هم می‌نویسند.',
    starter:
      "class LastValue:\n    def __init__(self):\n        self.value = None\n\n    def update(self, values):\n        return self.value\n\n    def get(self):\n        return self.value\n\nclass Topic:\n    def __init__(self):\n        self.items = []\n\n    def update(self, values):\n        return list(self.items)\n\n    def get(self):\n        return list(self.items)\n\ndef apply_updates(channels, updates):\n    return {}\n",
    tests: [
      {
        name: 'آخرین مقدار',
        code: "channel = LastValue()\nassert channel.update([1, 2]) == 2\nassert channel.get() == 2\nassert channel.update([]) == 2\nassert channel.update([7]) == 7",
      },
      {
        name: 'موضوع همه را جمع می‌کند',
        code: "channel = Topic()\nassert channel.update(['a']) == ['a']\nassert channel.update(['b', 'c']) == ['a', 'b', 'c']\nassert channel.get() == ['a', 'b', 'c']",
      },
      {
        name: 'نوشتن روی چند کانال',
        code: "channels = {'answer': LastValue(), 'events': Topic()}\nout = apply_updates(channels, {'answer': ['x', 'y'], 'events': ['start']})\nassert out['answer'] == 'y', out\nassert out['events'] == ['start'], out\ntry:\n    apply_updates(channels, {'missing': [1]})\n    raise AssertionError('باید KeyError بدهد')\nexcept KeyError:\n    pass",
      },
    ],
    hints: [
      'در LastValue فقط وقتی لیست خالی نیست مقدار را عوض کنید.',
      'در Topic با `extend` اضافه کنید و در get یک کپی برگردانید تا بیرون نتواند لیست داخلی را دستکاری کند.',
    ],
    solution:
      "class LastValue:\n    def __init__(self):\n        self.value = None\n\n    def update(self, values):\n        if values:\n            self.value = values[-1]\n        return self.value\n\n    def get(self):\n        return self.value\n\nclass Topic:\n    def __init__(self):\n        self.items = []\n\n    def update(self, values):\n        self.items.extend(values)\n        return list(self.items)\n\n    def get(self):\n        return list(self.items)\n\ndef apply_updates(channels, updates):\n    result = {}\n    for name, values in updates.items():\n        channel = channels.get(name)\n        if channel is None:\n            raise KeyError('unknown channel: ' + name)\n        result[name] = channel.update(values)\n    return result\n",
  },
  {
    id: 'lab-langgraph-app-config',
    track: 'lab',
    course: 'langgraph-langsmith',
    level: 2,
    skill_id: 'skl_devops-cd-deployment',
    domain_slug: 'devops',
    title: 'آزمایشگاه: اعتبارسنجی langgraph.json برای استقرار',
    description:
      'استقرار یک عامل با فایل `langgraph.json` شروع می‌شود که سه کلید اصلی دارد: `dependencies` (لیست غیرخالی)، `graphs` (نگاشت نام به مسیر فایل `.py`/`.ts`/`.js`) و `env` (اختیاری، نام فایل). تابع `validate_config(config)` فهرست مشکلات را برگرداند و برای پیکربندی سالم لیست خالی بدهد. `graph_path(config, name)` مسیر گراف را بدهد و برای نام ناشناخته `KeyError` بدهد.',
    concept:
      'عاملی که در دفترچه‌ی خودت اجرا می‌شود با عاملی که مستقر می‌شود یکی نیست: سرور باید بداند وابستگی‌ها چیست، کدام تابع گراف است و کلیدها از کدام فایل می‌آیند. اعتبارسنجی این فایل قبل از استقرار، خطاهای مبهم «گراف پیدا نشد» را به پیام روشن تبدیل می‌کند.',
    starter:
      "def validate_config(config):\n    return []\n\ndef graph_path(config, name):\n    return None\n",
    tests: [
      {
        name: 'پیکربندی سالم',
        code: "config = {'dependencies': ['langgraph'], 'graphs': {'agent': './src/agent.py'}, 'env': '.env'}\nassert validate_config(config) == []\nassert graph_path(config, 'agent') == './src/agent.py'",
      },
      {
        name: 'کلیدهای ناقص',
        code: "problems = validate_config({'dependencies': [], 'graphs': {}})\nassert len(problems) >= 2, problems\nassert any('dependencies' in p for p in problems), problems\nassert any('graphs' in p for p in problems), problems\nassert validate_config({'dependencies': ['x'], 'graphs': {'a': './agent.js'}}) == []",
      },
      {
        name: 'مسیر نامعتبر و گراف ناشناخته',
        code: "problems = validate_config({'dependencies': ['x'], 'graphs': {'a': './agent.txt'}, 'env': 3})\nassert any('agent' in p or 'source file' in p for p in problems), problems\nassert any('env' in p for p in problems), problems\ntry:\n    graph_path({'graphs': {'a': './a.py'}}, 'missing')\n    raise AssertionError('باید KeyError بدهد')\nexcept KeyError:\n    pass",
      },
    ],
    hints: [
      'همه‌ی مشکلات را جمع کنید و در پایان برگردانید؛ توقف در اولین خطا به کاربر یک‌بار در هر اجرا یک خطا می‌دهد.',
      'برای پسوندها `path.endswith((".py", ".ts", ".js"))` کار می‌کند.',
    ],
    solution:
      "def validate_config(config):\n    if not isinstance(config, dict):\n        return ['config must be an object']\n    problems = []\n    dependencies = config.get('dependencies')\n    if not isinstance(dependencies, list) or not dependencies:\n        problems.append('dependencies must be a non-empty list')\n    graphs = config.get('graphs')\n    if not isinstance(graphs, dict) or not graphs:\n        problems.append('graphs must be a non-empty object')\n    else:\n        for name, path in graphs.items():\n            if not isinstance(path, str) or not path.endswith(('.py', '.ts', '.js')):\n                problems.append('graph ' + str(name) + ' must point to a source file')\n    env = config.get('env')\n    if env is not None and not isinstance(env, str):\n        problems.append('env must be a file name')\n    return problems\n\ndef graph_path(config, name):\n    graphs = config.get('graphs') or {}\n    if name not in graphs:\n        raise KeyError('unknown graph: ' + name)\n    return graphs[name]\n",
  },
  {
    id: 'lab-web-dev-dom-walker',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 2,
    language: 'typescript',
    skill_id: 'skl_web-development-javascript-basics',
    domain_slug: 'web-development',
    title: 'آزمایشگاه: پیمایش و ویرایش درخت DOM',
    description:
      'DOM درختی از گره‌هاست و کار روزمره‌ی جاوااسکریپت پیدا کردن یک گره و تغییر آن است. سه تابع export کنید که روی درختی از `{tag, id?, text?, children?}` کار می‌کنند: `findById(root, id)` گره را پیدا کند (یا `null`)، `textOf(root)` متن همه‌ی گره‌ها را به ترتیب به هم بچسباند، و `updateText(root, id, text)` درخت جدیدی بسازد که فقط متن همان گره عوض شده و بقیه‌ی گره‌ها دست‌نخورده‌اند.',
    concept:
      'هر عملیات DOM یک پیمایش درخت است: یا «پیدا کن» یا «تغییر بده و دوباره بساز». نسخه‌ی تغییرناپذیر (ساختن درخت جدید) همان چیزی است که کتابخانه‌های امروزی انجام می‌دهند، چون مقایسه‌ی دو درخت ارزان‌تر از حدس زدن این است که کدام گره عوض شده. بازگشت، ساده‌ترین ابزار برای این پیمایش است.',
    starter:
      'export function findById(root: any, id: string): any {\n  return null;\n}\n\nexport function textOf(root: any): string {\n  return \'\';\n}\n\nexport function updateText(root: any, id: string, text: string): any {\n  return root;\n}\n',
    tests: [
      {
        name: 'پیدا کردن گره تودرتو',
        code: "const tree = { tag: 'div', id: 'root', children: [{ tag: 'p', id: 'a', text: 'سلام ' }, { tag: 'span', id: 'b', text: 'دنیا' }] };\nassert.equal(sol.findById(tree, 'b').tag, 'span');\nassert.equal(sol.findById(tree, 'root').tag, 'div');\nassert.equal(sol.findById(tree, 'missing'), null);\nassert.equal(sol.findById(null, 'a'), null);",
      },
      {
        name: 'جمع متن گره‌ها',
        code: "const tree = { tag: 'div', children: [{ tag: 'p', text: 'سلام ' }, { tag: 'span', text: 'دنیا' }] };\nassert.equal(sol.textOf(tree), 'سلام دنیا');\nassert.equal(sol.textOf({ tag: 'p', text: 'تنها' }), 'تنها');\nassert.equal(sol.textOf(null), '');",
      },
      {
        name: 'ویرایش بدون تغییر درخت اصلی',
        code: "const tree = { tag: 'div', id: 'root', children: [{ tag: 'p', id: 'a', text: 'قدیم' }, { tag: 'p', id: 'b', text: 'دیگر' }] };\nconst next = sol.updateText(tree, 'a', 'جدید');\nassert.equal(next.children[0].text, 'جدید');\nassert.equal(next.children[1].text, 'دیگر');\nassert.equal(tree.children[0].text, 'قدیم');\nassert.notEqual(next, tree);",
      },
    ],
    hints: [
      'در findById اول گره فعلی را بررسی کنید، بعد روی فرزندان حلقه بزنید و اولین نتیجه‌ی غیرnull را برگردانید.',
      'در updateText با `{ ...root, children: (root.children || []).map(...) }` درخت جدید بسازید.',
    ],
    solution:
      "export function findById(root: any, id: string): any {\n  if (root === null || root === undefined) return null;\n  if (root.id === id) return root;\n  for (const child of root.children || []) {\n    const found = findById(child, id);\n    if (found !== null) return found;\n  }\n  return null;\n}\n\nexport function textOf(root: any): string {\n  if (root === null || root === undefined) return '';\n  const own = typeof root.text === 'string' ? root.text : '';\n  let inner = '';\n  for (const child of root.children || []) inner += textOf(child);\n  return own + inner;\n}\n\nexport function updateText(root: any, id: string, text: string): any {\n  if (root === null || root === undefined) return root;\n  if (root.id === id) return { ...root, text };\n  return { ...root, children: (root.children || []).map((child: any) => updateText(child, id, text)) };\n}\n",
  },
  {
    id: 'lab-web-dev-ai-messages',
    track: 'lab',
    course: 'web-dev-for-beginners',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_ai-agents-tools-function-calling',
    domain_slug: 'ai-agents',
    title: 'آزمایشگاه: پیام‌های چارچوب هوش مصنوعی و اعتبارسنجی ابزار',
    description:
      'دو تابع export کنید. `toFrameworkMessages(history)` تاریخچه‌ی ساده‌ی `{role, content}` را به پیام‌های چارچوب تبدیل کند: `system` به `SystemMessage`، `user` به `HumanMessage`، `assistant` به `AIMessage` و نقش ناشناخته به `HumanMessage`. `validateToolCall(tool, call)` فراخوانی ابزار را با تعریف ابزار بسنجد: `tool.required` فهرست فیلدهای اجباری و `tool.types` نگاشت فیلد به نوع است؛ فیلد گم‌شده `{ok: false, error: "missing <field>"}` و نوع نادرست `{ok: false, error: "bad type for <field>"}` و در غیر این صورت `{ok: true, args}`.',
    concept:
      'چارچوب‌ها یک شکل پیام مشترک می‌دهند تا بتوان مدل را عوض کرد بدون بازنویسی برنامه. بخش خطرناک‌تر، فراخوانی ابزار است: مدل ممکن است فیلدی را جا بیندازد یا رشته بفرستد جای عدد. اعتبارسنجی ورودی ابزار قبل از اجرا، همان مرزی است که بین «دستیار مفید» و «کدی که با داده‌ی نامعتبر اجرا می‌شود» فاصله می‌اندازد.',
    starter:
      'export function toFrameworkMessages(history: any[]) {\n  return history;\n}\n\nexport function validateToolCall(tool: any, call: any) {\n  return { ok: true, args: call.arguments };\n}\n',
    tests: [
      {
        name: 'نقش‌ها به پیام چارچوب',
        code: "const out = sol.toFrameworkMessages([{ role: 'system', content: 'دقیق باش' }, { role: 'user', content: 'سلام' }, { role: 'assistant', content: 'سلام!' }]);\nassert.deepEqual(out.map((m) => m.type), ['SystemMessage', 'HumanMessage', 'AIMessage']);\nassert.equal(out[1].content, 'سلام');\nassert.equal(sol.toFrameworkMessages([{ role: 'tool', content: 'x' }])[0].type, 'HumanMessage');",
      },
      {
        name: 'فیلد اجباری گم‌شده',
        code: "const tool = { name: 'search', required: ['query'], types: { query: 'string' } };\nassert.deepEqual(sol.validateToolCall(tool, { arguments: {} }), { ok: false, error: 'missing query' });\nassert.deepEqual(sol.validateToolCall(tool, { arguments: { query: 'هوا' } }), { ok: true, args: { query: 'هوا' } });",
      },
      {
        name: 'نوع نادرست',
        code: "const tool = { name: 'add', required: ['a', 'b'], types: { a: 'number', b: 'number' } };\nassert.deepEqual(sol.validateToolCall(tool, { arguments: { a: 1, b: '2' } }), { ok: false, error: 'bad type for b' });\nassert.deepEqual(sol.validateToolCall(tool, { arguments: { a: 1, b: 2 } }), { ok: true, args: { a: 1, b: 2 } });",
      },
    ],
    hints: [
      'اول همه‌ی فیلدهای اجباری را بررسی کنید، بعد نوع‌ها را؛ ترتیب خطاها برای کاربر مهم است.',
      'برای نقش ناشناخته از `map[role] || "HumanMessage"` استفاده کنید.',
    ],
    solution:
      "export function toFrameworkMessages(history: any[]) {\n  const map: any = { system: 'SystemMessage', user: 'HumanMessage', assistant: 'AIMessage' };\n  return history.map((message) => ({ type: map[message.role] || 'HumanMessage', content: String(message.content) }));\n}\n\nexport function validateToolCall(tool: any, call: any) {\n  const args = (call && call.arguments) || {};\n  for (const key of tool.required || []) {\n    if (args[key] === undefined) return { ok: false, error: 'missing ' + key };\n  }\n  for (const key of Object.keys(tool.types || {})) {\n    if (args[key] !== undefined && typeof args[key] !== tool.types[key]) {\n      return { ok: false, error: 'bad type for ' + key };\n    }\n  }\n  return { ok: true, args };\n}\n",
  },
  {
    id: 'lab-fullstack-open-hooks',
    track: 'lab',
    course: 'fullstack-open',
    level: 4,
    language: 'typescript',
    skill_id: 'skl_frontend-state',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: زمان اجرای هوک‌ها',
    description:
      'هوک‌ها فقط صف‌هایی هستند که در هر رندر به ترتیب خوانده می‌شوند. `createHooks()` بسازید که سه چیز بدهد: `beginRender()` شاخص را صفر کند و شمارنده‌ی رندر را زیاد کند؛ `useState(initial)` جفت `[value, setter]` بدهد که مقدار در رندرهای بعدی حفظ شود و setter هم مقدار و هم تابع `(old) => new` را بپذیرد؛ `useMemo(factory, deps)` نتیجه را تا وقتی deps عوض نشده نگه دارد. `renderCount()` تعداد رندرها را بدهد.',
    concept:
      'قاعده‌ی «هوک را شرطی صدا نزن» از همین‌جا می‌آید: حالت در آرایه و بر اساس ترتیب فراخوانی ذخیره می‌شود، پس اگر یک رندر یک هوک کمتر صدا زده شود، همه‌ی مقدارها یک خانه جابه‌جا می‌شوند. useMemo هم صرفاً مقایسه‌ی سطحی deps است؛ اگر آرایه‌ی تازه در هر رندر بسازید، حافظه بی‌فایده می‌شود.',
    starter:
      'export function createHooks() {\n  return {\n    beginRender() {},\n    renderCount() { return 0; },\n    useState(initial: any) { return [initial, () => {}]; },\n    useMemo(factory: any, deps: any[]) { return factory(); },\n  };\n}\n',
    tests: [
      {
        name: 'مقدار بین رندرها می‌ماند',
        code: "const hooks = sol.createHooks();\nhooks.beginRender();\nconst [count, setCount] = hooks.useState(0);\nassert.equal(count, 0);\nsetCount(1);\nhooks.beginRender();\nconst [again] = hooks.useState(0);\nassert.equal(again, 1);\nassert.equal(hooks.renderCount(), 2);",
      },
      {
        name: 'setter تابعی',
        code: "const hooks = sol.createHooks();\nhooks.beginRender();\nconst [, setValue] = hooks.useState(5);\nsetValue((old) => old + 2);\nhooks.beginRender();\nassert.equal(hooks.useState(0)[0], 7);\nhooks.beginRender();\nassert.equal(hooks.useState(0)[0], 7);",
      },
      {
        name: 'حافظه بر اساس deps',
        code: "let calls = 0;\nconst hooks = sol.createHooks();\nhooks.beginRender();\nconst first = hooks.useMemo(() => { calls += 1; return 10; }, [1]);\nhooks.beginRender();\nconst second = hooks.useMemo(() => { calls += 1; return 20; }, [1]);\nassert.equal(first, 10);\nassert.equal(second, 10);\nassert.equal(calls, 1);\nhooks.beginRender();\nconst third = hooks.useMemo(() => { calls += 1; return 30; }, [2]);\nassert.equal(third, 30);\nassert.equal(calls, 2);",
      },
    ],
    hints: [
      'یک شاخص مشترک برای همه‌ی هوک‌ها نگه دارید و در هر فراخوانی یکی زیاد کنید؛ beginRender آن را صفر می‌کند.',
      'در useMemo فقط وقتی deps عوض شد factory را صدا بزنید و همیشه یک کپی از deps ذخیره کنید.',
    ],
    solution:
      "export function createHooks() {\n  const states: any[] = [];\n  const memos: any[] = [];\n  let index = 0;\n  let renders = 0;\n  return {\n    beginRender() {\n      index = 0;\n      renders += 1;\n    },\n    renderCount() {\n      return renders;\n    },\n    useState(initial: any) {\n      const slot = index;\n      index += 1;\n      if (states[slot] === undefined) states[slot] = typeof initial === 'function' ? initial() : initial;\n      const set = (next: any) => {\n        const value = typeof next === 'function' ? next(states[slot]) : next;\n        if (value === states[slot]) return;\n        states[slot] = value;\n      };\n      return [states[slot], set];\n    },\n    useMemo(factory: any, deps: any[]) {\n      const slot = index;\n      index += 1;\n      const previous = memos[slot];\n      const same =\n        previous !== undefined &&\n        previous.deps.length === deps.length &&\n        deps.every((dep: any, i: number) => dep === previous.deps[i]);\n      if (!same) memos[slot] = { deps: deps.slice(), value: factory() };\n      return memos[slot].value;\n    },\n  };\n}\n",
  },
  {
    id: 'lab-fullstack-open-pagination',
    track: 'lab',
    course: 'fullstack-open',
    level: 3,
    language: 'typescript',
    skill_id: 'skl_frontend-data-fetching',
    domain_slug: 'frontend',
    title: 'آزمایشگاه: صفحه‌بندی داده‌ها و ادغام صفحه‌ها',
    description:
      'دو تابع export کنید. `paginate(items, page, size)` یک صفحه را بدهد: `{items, page, pages, hasMore}` که `pages` حداقل ۱ است و `hasMore` می‌گوید صفحه‌ی بعدی هست یا نه؛ صفحه یا اندازه‌ی نامعتبر خطا بدهد. `mergePages(pages)` چند صفحه‌ی پشت‌سرهم را با حفظ ترتیب ادغام کند و آیتم‌های تکراری (هم‌`id`) را فقط یک بار نگه دارد.',
    concept:
      'در فهرست‌های بی‌نهایت، هر اسکرول یک صفحه می‌آورد و ادغام درست، تفاوت بین فهرست سالم و فهرست پر از تکرار است. `hasMore` از یک درخواست اضافی که خالی برمی‌گردد جلوگیری می‌کند و ادغام بر اساس `id` همان کاری است که کلید پایدار در فهرست انجام می‌دهد.',
    starter:
      'export function paginate(items: any[], page: number, size: number) {\n  return { items, page, pages: 1, hasMore: false };\n}\n\nexport function mergePages(pages: any[][]) {\n  return [].concat(...pages);\n}\n',
    tests: [
      {
        name: 'برش صفحه و شمارش',
        code: "const items = [1, 2, 3, 4, 5, 6, 7];\nconst second = sol.paginate(items, 2, 3);\nassert.deepEqual(second.items, [4, 5, 6]);\nassert.equal(second.pages, 3);\nassert.equal(second.hasMore, true);\nconst last = sol.paginate(items, 3, 3);\nassert.deepEqual(last.items, [7]);\nassert.equal(last.hasMore, false);",
      },
      {
        name: 'فهرست خالی و ورودی نامعتبر',
        code: "const empty = sol.paginate([], 1, 5);\nassert.deepEqual(empty.items, []);\nassert.equal(empty.pages, 1);\nassert.equal(empty.hasMore, false);\nassert.throws(() => sol.paginate([1], 0, 5), /bad page/);\nassert.throws(() => sol.paginate([1], 1, 0), /bad size/);",
      },
      {
        name: 'ادغام بدون تکرار',
        code: "const pages = [[{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }]];\nassert.deepEqual(sol.mergePages(pages).map((item) => item.id), [1, 2, 3]);\nassert.deepEqual(sol.mergePages([]), []);",
      },
    ],
    hints: [
      'شروع برش: `(page - 1) * size` و پایان: `start + size`.',
      'در mergePages از یک `Set` از شناسه‌ها استفاده کنید تا تکراری‌ها رد شوند.',
    ],
    solution:
      "export function paginate(items: any[], page: number, size: number) {\n  if (!Number.isInteger(page) || page < 1) throw new Error('bad page');\n  if (!Number.isInteger(size) || size < 1) throw new Error('bad size');\n  const start = (page - 1) * size;\n  return {\n    items: items.slice(start, start + size),\n    page,\n    pages: Math.max(1, Math.ceil(items.length / size)),\n    hasMore: start + size < items.length,\n  };\n}\n\nexport function mergePages(pages: any[][]) {\n  const seen = new Set();\n  const merged: any[] = [];\n  for (const page of pages) {\n    for (const item of page) {\n      if (seen.has(item.id)) continue;\n      seen.add(item.id);\n      merged.push(item);\n    }\n  }\n  return merged;\n}\n",
  },
];

/** Chapters of the courses that exist (a course is written and committed). */
const chaptersByCourse = new Map(ACADEMY_COURSES.map((course) => [course.id, new Set(course.chapters.map((chapter) => chapter.id))]));

/** The chapter each lab trains, taken from its link, so both files use exactly the same predicate. */
const chapterOfLab = new Map(ALL_LAB_LINKS_A.map((link) => [link.exercise_id, link.skill_id]));

/**
 * The labs whose course **and** chapter exist; a lab for a course still being written (or for a chapter
 * the built course does not have) waits in `ALL_GAP_LABS_A`. `lab-links-a.ts` exports its links with the
 * same predicate, so `EXERCISES` and the links always agree and `skills.test.ts` stays green.
 */
export const GAP_LABS_A: readonly Exercise[] = ALL_GAP_LABS_A.filter((exercise) => {
  if (exercise.course === undefined) return false;
  const chapters = chaptersByCourse.get(exercise.course);
  if (chapters === undefined) return false;
  const chapter = chapterOfLab.get(exercise.id);
  return chapter !== undefined && chapter !== null && chapters.has(chapter);
});
