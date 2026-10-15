import type { FaOverlay } from './overlay.js';

/** Machine-translated by scripts/translate-content.mts and scorer-checked. */
export const overlay: FaOverlay = {
  "domain_slug": "python",
  "units": {
    "unt_py-values": "مقادیر، انواع و عبارت‌ها (expressions)",
    "unt_py-variables": "متغیرها و تخصیص (assignment)",
    "unt_py-conditionals": "شرط‌ها و مقایسه",
    "unt_py-loops": "حلقه‌ها و تکرار (iteration)",
    "unt_py-functions": "توابع (functions) و پارامترها",
    "unt_py-errors": "خواندن خطاها و عیب‌یابی (debugging)",
    "unt_py-collections": "لیست‌ها، تاپل‌ها، دیکشنری‌ها و مجموعه‌ها (sets)",
    "unt_py-strings": "کار با متن",
    "unt_py-comprehensions": "درک‌کننده‌ها (comprehensions) و کمک‌کننده‌های تکرار",
    "unt_py-files-json": "فایل‌ها، مسیرها و JSON",
    "unt_py-modules-environments": "ماژول‌ها، بسته‌ها (packages) و محیط‌های مجازی",
    "unt_py-classes": "کلاس‌ها و اشیاء (objects)",
    "unt_py-exceptions-context": "استثناها (exceptions) و مدیریت‌کننده‌های زمینه (context managers)",
    "unt_py-iterators-generators": "تکرارکننده‌ها (iterators) و مولدها (generators)",
    "unt_py-decorators-closures": "بستارها (closures) و دکوراتورها (decorators)",
    "unt_py-typing": "راهنمای نوع (type hints)",
    "unt_py-testing": "تست با pytest"
  },
  "skills": {
    "skl_py-values": {
      "label": "مقادیر و انواع",
      "explanation": "هر مقدار در پایتون دارای یک نوع (type) است. اعداد صحیح int، اعداد اعشاری float، متن‌های داخل کوتیشن str و مقادیر True/False از نوع bool هستند. یک عبارت (expression) مقادیر را با عمل‌گرها (operators) ترکیب می‌کند و نوع مقادیر تعیین می‌کند که عمل‌گر چه معنایی داشته باشد: برای مثال + اعداد را جمع می‌کند اما متن‌ها را به هم می‌چسباند، و / همیشه یک float تولید می‌کند در حالی که // فقط بخش عدد صحیح را نگه می‌دارد.",
      "worked_example": "type(7)      -> <class 'int'>\ntype(7 / 2)  -> <class 'float'>    # 3.5\ntype(7 // 2) -> <class 'int'>      # 3\n3 + 4        -> 7                  # numbers add\n'3' + '4'    -> '34'               # text joins\n'3' * 3      -> '333'              # repeat",
      "misconception_hint": "پیش از عمل‌گر، نوع عملوندها (operands) را بررسی کنید: عددی که داخل کوتیشن است، متن محسوب می‌شود، بنابراین + آن را به جای جمع کردن، می‌چسباند.",
      "key_points": [
        "چهار نوعی که ابتدا با آن‌ها مواجه می‌شویم int، float، str و bool هستند",
        "قرار دادن مقدار در کوتیشن، عدد را به متن تبدیل می‌کند",
        "/ یک float برمی‌گرداند و // بخش عدد صحیح را برمی‌گرداند",
        "تابع (function) `type(value)` نوع مقدار را گزارش می‌دهد"
      ],
      "questions": {
        "qvr_py-values-type-of-division-1": {
          "prompt": "عبارت `7 / 2` چه نوعی تولید می‌کند؟",
          "expected_answer": "float"
        },
        "qvr_py-values-name-type-function-1": {
          "prompt": "نام تابع داخلی که نوع یک مقدار را گزارش می‌دهد چیست؟",
          "expected_answer": "type"
        },
        "qvr_py-values-string-plus-1": {
          "prompt": "مقدار عبارت `'3' + '4'` چیست؟",
          "expected_answer": "34"
        }
      }
    },
    "skl_py-variables": {
      "label": "متغیرها و تخصیص",
      "explanation": "یک متغیر (variable) نامی است که به یک مقدار متصل شده است. تخصیص (assignment) ابتدا سمت راست را ارزیابی کرده و سپس نتیجه را به نام موجود در سمت چپ متصل می‌کند؛ بنابراین `x = x + 1` یک تناقض نیست: این عبارت مقدار قدیمی را می‌خواند، یکی به آن اضافه می‌کند و دوباره مقدار جدید را تخصیص می‌دهد. نام‌ها به حروف کوچک و بزرگ حساس هستند (case sensitive) و باید با یک حرف یا خط تیره (underscore) شروع شوند.",
      "worked_example": "score = 10\nscore += 5      # همان score = score + 5 است\nprint(score)    # 15\n\ncount = 3\ncount = count + 1   # مقدار 3 را می‌خواند و 4 را تخصیص می‌دهد",
      "misconception_hint": "تخصیص یک عبارت برابری ریاضی نیست: ابتدا سمت راست ارزیابی می‌شود و سپس نام به آن نتیجه متصل می‌گردد.",
      "key_points": [
        "سمت راست پیش از تخصیص نام ارزیابی می‌شود",
        "عبارت x += 1 شکل کوتاه‌شده x = x + 1 است",
        "نام‌ها به حروف کوچک و بزرگ حساس هستند"
      ],
      "questions": {
        "qvr_py-variables-assign-total-1": {
          "prompt": "تخصیصی بنویسید که مقدار 5 را در متغیری به نام `total` ذخیره کند.",
          "expected_answer": "total = 5"
        },
        "qvr_py-variables-augmented-1": {
          "prompt": "بعد از اجرای `score = 10` و `score += 5` مقدار `score` چیست؟",
          "expected_answer": "15"
        },
        "qvr_py-variables-rebinding-1": {
          "prompt": "ابتدا `x = 3` و سپس `x = x + 1`. توضیح دهید چرا خط دوم خطا نیست.",
          "expected_answer": "خواندن و بازتخصیص"
        }
      }
    },
    "skl_py-conditionals": {
      "label": "شرط‌ها و مقایسه‌ها (Conditionals and comparison)",
      "explanation": "یک دستور if تنها زمانی که شرط آن درست (true) باشد، یک بلوک کد را اجرا می‌کند. شرط‌ها با استفاده از عملگرهای مقایسه (comparison operators) ساخته می‌شوند: == برای برابری، != برای تفاوت، و <، <=، >، >= برای ترتیب. عبارت elif یک شرط دیگر را بررسی می‌کند و else هر آنچه باقی مانده را پوشش می‌دهد. بدنه دستور با تو رفتگی (indentation) تعریف می‌شود و هر خط سرتیتر با یک دو نقطه (colon) به پایان می‌رسد.",
      "worked_example": "temperature = 31\nif temperature >= 30:\n    advice = 'stay hydrated'\nelif temperature >= 20:\n    advice = 'pleasant'\nelse:\n    advice = 'take a jacket'\nprint(advice)   # stay hydrated",
      "misconception_hint": "یک علامت = مقداردهی (assign) می‌کند و چیزی برنمی‌گرداند؛ اما == دو مقدار را مقایسه می‌کند. در گزارش خطا (traceback) معمولاً مستقیماً به مقداردهی اشاره می‌شود.",
      "key_points": [
        "== مقایسه می‌کند، = مقداردهی می‌کند",
        "هر خط سرتیتر با دو نقطه به پایان می‌رسد",
        "تو رفتگی (indentation) بلوک را تعریف می‌کند",
        "else زمانی اجرا می‌شود که هیچ‌کدام از موارد بالا درست نباشند"
      ],
      "questions": {
        "qvr_py-conditionals-else-keyword-1": {
          "prompt": "کدام کلمه کلیدی بلوکی را شروع می‌کند که وقتی شرط نادرست بود، اجرا می‌شود؟",
          "expected_answer": "else"
        },
        "qvr_py-conditionals-equality-vs-assignment-1": {
          "prompt": "عملگر `==` چه کاری انجام می‌دهد و چه تفاوتی با `=` دارد؟",
          "expected_answer": "مقایسه برابری"
        },
        "qvr_py-conditionals-branch-choice-1": {
          "prompt": "اگر `score = 72` باشد و شاخه‌ها `>= 90` و سپس `>= 60` را بررسی کنند، کدام بلوک اجرا می‌شود و `score` چگونه تلقی می‌شود؟",
          "expected_answer": "بلوک دوم"
        }
      }
    },
    "skl_py-loops": {
      "label": "حلقه‌ها و تکرار (Loops and iteration)",
      "explanation": "یک حلقه for یک بلوک کد را به تعداد آیتم‌های تولید شده توسط یک شیء تکرارپذیر (iterable) اجرا می‌کند. `range(3)` مقادیر 0، 1 و 2 را تولید می‌کند، بنابراین بدنه حلقه سه بار اجرا می‌شود. یک حلقه while تا زمانی که شرط آن برقرار باشد تکرار می‌شود، که باعث می‌شود تعریف شرط خروج بر عهده نویسنده کد باشد. دستور `break` بلافاصله از حلقه خارج می‌شود و `continue` تکرار فعلی را نادیده گرفته و به تکرار بعدی می‌رود.",
      "worked_example": "total = 0\nfor n in range(3):     # runs for n = 0, 1, 2\n    total += n\nprint(total)           # 3\n\nfor n in range(100):\n    if n == 3:\n        break          # leaves the loop at n = 3",
      "misconception_hint": "مقادیری که range() تولید می‌کند را بشمارید، نه عددی که به آن داده شده است: range(3) سه مقدار را از صفر شروع می‌کند.",
      "key_points": [
        "range(3) مقادیر 0، 1 و 2 را تولید می‌کند",
        "break خارج می‌شود، continue می‌پرد",
        "while به یک شرط خروج صریح نیاز دارد"
      ],
      "questions": {
        "qvr_py-loops-range-count-1": {
          "prompt": "بدنه حلقه `for i in range(3):` چند بار اجرا می‌شود؟",
          "expected_answer": "3 بار"
        },
        "qvr_py-loops-break-keyword-1": {
          "prompt": "کدام کلمه کلیدی یک حلقه را فوراً متوقف می‌کند؟",
          "expected_answer": "break"
        },
        "qvr_py-loops-accumulator-1": {
          "prompt": "عبارت `total = 0; for n in range(3): total += n` چه مقداری در `total` باقی می‌گذارد؟",
          "expected_answer": "3"
        }
      }
    },
    "skl_py-functions": {
      "label": "توابع و پارامترها",
      "explanation": "یک تابع (function) رفتار خاصی را در قالب یک نام بسته‌بندی می‌کند. کلمه کلیدی `def` تعریف تابع را آغاز می‌کند، پارامترها (parameters) ورودی‌ها را نام‌گذاری می‌کنند و `return` مقداری را به فراخوان‌کننده بازمی‌گرداند. تابعی که دستور return نداشته باشد، مقدار None را برمی‌گرداند و آرگومان‌ها (arguments) از طریق متصل شدن به نام پارامترها منتقل می‌شوند.",
      "worked_example": "def double(n):\n    return n * 2\n\nprint(double(4))    # 8\n\ndef double_broken(n):\n    n * 2            # computed, then discarded\n\nprint(double_broken(4))   # None",
      "misconception_hint": "محاسبه یک مقدار باعث بازگشت آن به فراخوان‌کننده نمی‌شود: فقط return این کار را انجام می‌دهد و نبودِ return منجر به مقدار None می‌شود.",
      "key_points": [
        "def تعریف را آغاز می‌کند",
        "return مقدار را بازمی‌گرداند",
        "نبود return یعنی None"
      ],
      "questions": {
        "qvr_py-functions-def-keyword-1": {
          "prompt": "کدام کلمه کلیدی تعریف یک تابع را آغاز می‌کند؟",
          "expected_answer": "def"
        },
        "qvr_py-functions-missing-return-1": {
          "prompt": "تابعی مقدار `n * 2` را محاسبه می‌کند اما دستور return ندارد. فراخوانی آن چه نتیجه‌ای می‌دهد؟",
          "expected_answer": "returns None"
        },
        "qvr_py-functions-parameter-binding-1": {
          "prompt": "برای `def greet(name): return name.upper()`، عبارت `greet(\"ada\")` چه خروجی‌ای تولید می‌کند؟",
          "expected_answer": "ADA"
        }
      }
    },
    "skl_py-errors": {
      "label": "خواندن خطاها و عیب‌یابی (debugging)",
      "explanation": "یک ردپای خطا (traceback) از پایین به بالا خوانده می‌شود: آخرین خط نام نوع خطا و پیام آن را ذکر می‌کند و خطوط بالاتر نشان می‌دهند که خطا کجا رخ داده است. NameError به این معناست که یک نام هرگز تعریف نشده است، SyntaxError به این معناست که کد قابل تجزیه (parse) نبوده، TypeError به این معناست که مقادیری با نوع (type) اشتباه با هم ترکیب شده‌اند و UnboundLocalError معمولاً به این معناست که یک متغیر محلی (local) پیش از مقداردهی خوانده شده است.",
      "worked_example": "NameError: name 'totle' is not defined\n    -> متغیر اشتباه تایپ شده یا هرگز مقداردهی نشده است\n\nSyntaxError: expected ':'\n    -> خط سرآیند if/for/def علامت دو نقطه (colon) ندارد\n\nTypeError: can only concatenate str (not \"int\") to str\n    -> یک عدد در حال پیوست شدن به متن است؛ ابتدا آن را تبدیل کنید",
      "misconception_hint": "ابتدا آخرین خط ردپای خطا (traceback) را بخوانید: این خط نام خطا را ذکر می‌کند و نوع خطا معمولاً راهنمای اصلاح آن است.",
      "key_points": [
        "آخرین خط traceback نام خطا را ذکر می‌کند",
        "NameError به معنای یک نام تعریف‌نشده است",
        "SyntaxError به معنای یک توکن (token) گم‌شده یا نادرست است",
        "TypeError به معنای عدم تطابق انواع (types) است"
      ],
      "questions": {
        "qvr_py-errors-name-error-1": {
          "prompt": "یک اجرا با خطای `NameError: name 'totle' is not defined` شکست می‌خورد. اشتباه چیست؟",
          "expected_answer": "غلط املایی متغیر"
        },
        "qvr_py-errors-syntax-colon-1": {
          "prompt": "عبارت `for i in range(3)` که پس از آن یک بدنه توفتگی (indented) آمده است، خطای SyntaxError می‌دهد. چه چیزی کم است؟",
          "expected_answer": "دو نقطه (colon)"
        },
        "qvr_py-errors-missing-return-debug-1": {
          "prompt": "عبارت `def double(n): n * 2` و `print(double(4))` مقدار None را چاپ می‌کند. چه چیزی کم است؟",
          "expected_answer": "بازگشت (return) گم‌شده"
        }
      }
    },
    "skl_py-collections": {
      "label": "مجموعه‌های داخلی (Built-in collections)",
      "explanation": "چهار مجموعه داخلی پایتون هر کدام نیاز متفاوتی را برطرف می‌کنند. لیست (list) یک توالی مرتب و تغییرپذیر است: items[0] اولین آیتم است و append آیتمی را به انتها اضافه می‌کند. تاپل (tuple) مرتب است اما ثابت است؛ یعنی پس از ایجاد نمی‌توان آن را تغییر داد، که این ویژگی آن را برای مقادیری که با هم مرتبط هستند (مانند مختصات) ایمن می‌کند. دیکشنری (dictionary) کلیدها را به مقادیر متصل می‌کند، بنابراین شما به جای موقعیت، چیزی را با نام جستجو می‌کنید: ages['ada']. مجموعه (set) آیتم‌های منحصر‌به‌فرد را بدون ترتیب نگه می‌دارد و به سرعت به سؤال «آیا این مورد در مجموعه هست؟» پاسخ می‌دهد. انتخاب گزینه درست، کد را کوتاه‌تر و شفاف‌تر می‌کند.",
      "worked_example": "scores = [90, 72, 85]        # list\nscores.append(60)            # [90, 72, 85, 60]\npoint = (3, 4)               # tuple: fixed\nages = {'ada': 36, 'alan': 41}\nages['grace'] = 85           # add a key\ntags = {'ai', 'ml', 'ai'}    # {'ai', 'ml'}: duplicates vanish",
      "misconception_hint": "از خود بپرسید چه نیازی دارید: ترتیب و تغییرپذیری یعنی لیست، یک گروه ثابت یعنی تاپل، جستجو با نام یعنی دیکشنری و منحصر‌به‌فرد بودن یعنی مجموعه.",
      "key_points": [
        "list: مرتب و تغییرپذیر، اندیس‌گذاری از صفر",
        "tuple: مرتب اما غیرقابل تغییر",
        "dictionary: جستجوی کلید به مقدار",
        "set: آیتم‌های منحصر‌به‌فرد، بدون ترتیب، تست عضویت سریع"
      ],
      "questions": {
        "qvr_py-collections-1-1": {
          "prompt": "کدام مجموعه داخلی پس از ایجاد قابل تغییر نیست؟",
          "expected_answer": "tuple"
        },
        "qvr_py-collections-2-1": {
          "prompt": "نام نوع مجموعه‌ای که کلیدها را به مقادیر متصل می‌کند چیست؟ (کلمه کامل را بنویسید، نه اختصاری).",
          "expected_answer": "dictionary"
        },
        "qvr_py-collections-3-1": {
          "prompt": "کدام متد لیست، یک آیتم را به انتهای لیست اضافه می‌کند؟",
          "expected_answer": "append"
        },
        "qvr_py-collections-4-1": {
          "prompt": "شما باید نمره هر دانش‌آموز را ذخیره کرده و آن را با نام دانش‌آموز جستجو کنید. کدام مجموعه مناسب‌تر است؟",
          "expected_answer": "dictionary",
          "options": [
            "tuple",
            "set",
            "list",
            "dictionary"
          ]
        },
        "qvr_py-collections-5-1": {
          "prompt": "وقتی یک مجموعه (set) از [1, 1, 2] می‌سازید، چه اتفاقی برای مقادیر تکراری می‌افتد؟",
          "expected_answer": "تکراری‌ها حذف می‌شوند",
          "options": [
            "تکراری‌ها حذف می‌شوند",
            "تکراری‌ها باقی می‌مانند",
            "خطا رخ می‌دهد",
            "تکراری‌ها شمارش می‌شوند"
          ]
        },
        "qvr_py-collections-6-1": {
          "prompt": "عبارت ['red', 'green', 'blue'][-1] چه چیزی را برمی‌گرداند؟",
          "expected_answer": "blue"
        }
      }
    },
    "skl_py-strings": {
      "label": "رشته‌ها و قالب‌بندی (Strings and formatting)",
      "explanation": "یک رشته (string) توالی تغییرناپذیری از نویسه‌ها است، بنابراین می‌توان مانند یک لیست به آن اندیس‌گذاری (indexed) کرد یا آن را برش (sliced) داد: name[0] اولین نویسه و name[1:4] نویسه‌های اول تا سوم است. رشته‌ها هرگز در جای خود تغییر نمی‌کنند؛ متدهایی مانند strip، lower، replace و split یک رشته یا لیست جدید برمی‌گردانند. برای ساخت پیام‌ها، f-string را ترجیح دهید: یک f قبل از علامت نقل‌قول قرار دهید و عبارت‌ها را داخل آکولاد بنویسید، مانند f'{name} scored {score}'. از in برای بررسی وجود یک قطعه متن در رشته و از join برای چسباندن لیستی از رشته‌ها به یکدیگر با یک جداکننده استفاده کنید.",
      "worked_example": "name = '  Ada Lovelace '\nclean = name.strip().title()      # 'Ada Lovelace'\nfirst = clean.split()[0]          # 'Ada'\nprint(f'{first} has {len(clean)} characters')\nprint(', '.join(['a', 'b', 'c']))  # a, b, c",
      "misconception_hint": "یک متد رشته هرگز اصل رشته را ویرایش نمی‌کند: نتیجه آن را به متغیری نسبت دهید، در غیر این صورت تغییرات از بین می‌روند.",
      "key_points": [
        "رشته‌ها تغییرناپذیر (immutable) هستند؛ متدها مقادیر جدید برمی‌گردانند",
        "برش (slicing) از [start:stop] استفاده می‌کند و stop شامل نمی‌شود",
        "عبارت f'{expression}' متن را از مقادیر می‌سازد",
        "متد split یک لیست می‌سازد و join یک رشته می‌سازد"
      ],
      "questions": {
        "qvr_py-strings-1-1": {
          "prompt": "کدام متد فضای خالی (whitespace) را از هر دو طرف یک رشته حذف می‌کند؟",
          "expected_answer": "strip"
        },
        "qvr_py-strings-2-1": {
          "prompt": "عبارت 'banana'[1:4] چه مقداری را برمی‌گرداند؟",
          "expected_answer": "ana"
        },
        "qvr_py-strings-3-1": {
          "prompt": "کدام پیشوند قبل از نقل‌قول آغازین، رشته را به گونه‌ای تبدیل می‌کند که بتواند {expressions} را نگه دارد؟",
          "expected_answer": "f"
        },
        "qvr_py-strings-4-1": {
          "prompt": "عبارت 'a-b-c'.split('-') چه چیزی برمی‌گرداند؟",
          "expected_answer": "لیستی از سه رشته",
          "options": [
            "یک رشته",
            "لیستی از سه رشته",
            "تاپلی از دو رشته",
            "مجموعه‌ای از حروف"
          ]
        },
        "qvr_py-strings-5-1": {
          "prompt": "بعد از اجرای name = 'ada' و سپس name.upper()، مقدار name چیست؟",
          "expected_answer": "همچنان ada کوچک",
          "options": [
            "ADA بزرگ",
            "یک خطا",
            "همچنان ada کوچک",
            "None"
          ]
        },
        "qvr_py-strings-6-1": {
          "prompt": "کدام متد رشته، لیستی از کلمات را با استفاده از یک جداکننده به یک رشته تبدیل می‌کند؟",
          "expected_answer": "join"
        }
      }
    },
    "skl_py-comprehensions": {
      "label": "درک‌ها (Comprehensions)",
      "explanation": "یک درک (comprehension) یک مجموعه جدید را از روی یک مجموعه موجود در قالب یک عبارت واحد می‌سازد: [expression for item in items if condition]. بخش شرطی اختیاری است و تنها آیتم‌هایی را نگه می‌دارد که شرط را پاس کنند. همین ساختار با استفاده از آکولاد و کلید: مقدار، دیکشنری‌ها (dictionaries) و با استفاده از آکولاد به تنهایی، مجموعه‌ها (sets) را می‌سازد. زمانی که به موقعیت (position) و مقدار نیاز دارید از enumerate و برای پیمایش همزمان دو توالی از zip استفاده کنید. درک‌ها برای یک تبدیل (transformation) واضح بهترین گزینه هستند؛ هرگاه منطق برنامه به چندین مرحله نیاز داشته باشد، یک حلقه (loop) معمولی خواناتر است.",
      "worked_example": "nums = [1, 2, 3, 4, 5, 6]\nsquares = [n * n for n in nums]               # [1, 4, 9, 16, 25, 36]\nevens = [n for n in nums if n % 2 == 0]       # [2, 4, 6]\nlookup = {name: len(name) for name in ['ada', 'alan']}\nfor i, name in enumerate(['ada', 'alan'], start=1):\n    print(i, name)",
      "misconception_hint": "یک درک (comprehension) را از چپ به راست مانند یک جمله بخوانید: «این عبارت را برای هر آیتم به من بده، اما فقط اگر شرط برقرار باشد».",
      "key_points": [
        "[expr for item in items if condition] یک لیست (list) می‌سازد",
        "آکولاد با کلید: مقدار یک دیکشنری (dictionary) می‌سازد",
        "enumerate ایندکس (index) و مقدار را با هم ارائه می‌دهد",
        "zip چندین توالی را به صورت گام‌به‌گام پیمایش می‌کند"
      ],
      "questions": {
        "qvr_py-comprehensions-1-1": {
          "prompt": "کدام تابع داخلی هنگام حلقه زدن، هم ایندکس (index) و هم مقدار را به شما می‌دهد؟",
          "expected_answer": "enumerate"
        },
        "qvr_py-comprehensions-2-1": {
          "prompt": "عبارت [n * n for n in [2, 3, 4]] چه لیستی را برمی‌گرداند؟ (اعداد را با کاما جدا کنید)",
          "expected_answer": "4, 9, 16"
        },
        "qvr_py-comprehensions-3-1": {
          "prompt": "کدام تابع داخلی دو لیست را با هم پیمایش کرده و آیتم‌ها را جفت می‌کند؟",
          "expected_answer": "zip",
          "options": [
            "map",
            "range",
            "zip",
            "sorted"
          ]
        },
        "qvr_py-comprehensions-4-1": {
          "prompt": "در عبارت [n for n in nums if n > 10]، بخش if چه کاری انجام می‌دهد؟",
          "expected_answer": "فقط آیتم‌های منطبق را نگه می‌دارد",
          "options": [
            "حلقه را زودتر متوقف می‌کند",
            "آیتم‌ها را مرتب می‌کند",
            "برای آیتم‌های کوچک خطا می‌دهد",
            "فقط آیتم‌های منطبق را نگه می‌دارد"
          ]
        },
        "qvr_py-comprehensions-5-1": {
          "prompt": "عبارت {name: len(name) for name in names} چه نوع مجموعه‌ای می‌سازد؟",
          "expected_answer": "دیکشنری (dictionary)"
        },
        "qvr_py-comprehensions-6-1": {
          "prompt": "چه زمانی یک حلقه (loop) معمولی واضح‌تر از یک درک (comprehension) است؟",
          "expected_answer": "وقتی منطق چندین مرحله دارد",
          "options": [
            "وقتی لیست کوچک است",
            "وقتی منطق چندین مرحله دارد",
            "وقتی یک لیست می‌خواهید",
            "وقتی آیتم‌ها عدد هستند"
          ]
        }
      }
    },
    "skl_py-files-json": {
      "label": "فایل‌ها و JSON",
      "explanation": "برنامه‌ها داده‌ها را در فایل‌ها (files) نگه می‌دارند. برای باز کردن یک فایل از عبارت with open(path, 'r', encoding='utf-8') as f: استفاده کنید؛ بلوک with حتی در صورت بروز خطا، فایل را برای شما می‌بندد. حالت r برای خواندن، w برای جایگزینی محتویات و a برای افزودن به انتها (append) است. برای ساخت مسیرها به جای چسباندن رشته‌ها، از pathlib.Path استفاده کنید تا در هر سیستم‌عاملی کار کنند: Path('data') / 'notes.txt'. فرمت JSON یک فرمت متنی رایج برای داده‌های ساختاریافته است: تابع json.dumps داده‌های پایتون را به رشته تبدیل می‌کند، json.loads یک رشته را دوباره به داده تبدیل می‌کند و توابع json.load و json.dump همین کار را با فایل‌ها انجام می‌دهند.",
      "worked_example": "from pathlib import Path\nimport json\n\npath = Path('data') / 'user.json'\npath.parent.mkdir(exist_ok=True)\nwith open(path, 'w', encoding='utf-8') as f:\n    json.dump({'name': 'Ada', 'langs': ['python']}, f)\nwith open(path, encoding='utf-8') as f:\n    user = json.load(f)       # {'name': 'Ada', 'langs': ['python']}",
      "misconception_hint": "حالت 'w' ابتدا فایل را پاک می‌کند. برای افزودن به انتهای فایل بدون از دست دادن محتویات قبلی، از 'a' استفاده کنید.",
      "key_points": [
        "عبارت with open(...) فایل را به‌طور خودکار می‌بندد",
        "حالت‌ها: 'r' خواندن، 'w' جایگزینی، 'a' افزودن به انتها",
        "pathlib.Path مسیرهای قابل انتقال را با / می‌سازد",
        "توابع json.dumps و json.loads بین داده و متن تبدیل می‌کنند"
      ],
      "questions": {
        "qvr_py-files-json-1-1": {
          "prompt": "کدام عبارت تضمین می‌کند که فایل حتی در صورت بروز خطا در داخل بلوک، بسته شود؟",
          "expected_answer": "with"
        },
        "qvr_py-files-json-2-1": {
          "prompt": "کدام حالت فایل (mode)، متن را به انتهای یک فایل موجود اضافه می‌کند؟",
          "expected_answer": "a"
        },
        "qvr_py-files-json-3-1": {
          "prompt": "کدام ماژول از کتابخانه استاندارد، مسیرهای فایل به سبک شیء‌گرا مانند Path(\"data\") / \"x.txt\" را فراهم می‌کند؟",
          "expected_answer": "pathlib"
        },
        "qvr_py-files-json-4-1": {
          "prompt": "باز کردن یک فایل موجود با حالت 'w' چه تأثیری بر محتویات قدیمی آن دارد؟",
          "expected_answer": "آن‌ها را پاک می‌کند",
          "options": [
            "آن‌ها را نگه می‌دارد",
            "آن‌ها را پاک می‌کند",
            "بعد از آن‌ها می‌افزاید",
            "خطا می‌دهد"
          ]
        },
        "qvr_py-files-json-5-1": {
          "prompt": "کدام تابع یک دیکشنری پایتون را به یک رشته JSON تبدیل می‌کند؟",
          "expected_answer": "json.dumps",
          "options": [
            "json.loads",
            "json.load",
            "json.dumps",
            "json.parse"
          ]
        },
        "qvr_py-files-json-6-1": {
          "prompt": "شما یک فایل را با json.load می‌خوانید و یک دیکشنری دریافت می‌کنید. این موضوع چه چیزی درباره فایل به شما می‌گوید؟",
          "expected_answer": "شامل یک شیء JSON بود",
          "options": [
            "یک تصویر باینری بود",
            "خالی بود",
            "یک اسکریپت پایتون بود",
            "شامل یک شیء JSON بود"
          ]
        }
      }
    },
    "skl_py-modules-environments": {
      "label": "ماژول‌ها و محیط‌ها",
      "explanation": "یک ماژول (module) یک فایل پایتون است که می‌توانید آن را وارد (import) کنید؛ یک بسته (package) پوشه‌ای شامل ماژول‌ها است. دستور import math دسترسی به math.sqrt را فراهم می‌کند و from math import sqrt به شما اجازه می‌دهد sqrt را مستقیماً فراخوانی کنید. کدی که باید فقط هنگام اجرای مستقیم فایل اجرا شود، باید زیر عبارت if __name__ == \"__main__\": قرار گیرد. کتابخانه‌های (libraries) شخص ثالث با pip نصب می‌شوند، اما نصب همه چیز به صورت سراسری باعث تداخل نسخه‌ها بین پروژه‌ها می‌شود. یک محیط مجازی (virtual environment) به هر پروژه مجموعه‌ای خصوصی از بسته‌ها می‌دهد: آن را با python -m venv .venv بسازید، فعال کنید و سپس داخل آن pip install را اجرا کنید. یک فایل نیازمندی‌ها (requirements file) نسخه‌ها را ثبت می‌کند.",
      "worked_example": "# shell\npython -m venv .venv\n.venv/bin/pip install requests\n.venv/bin/pip freeze > requirements.txt\n\n# in code\nimport math\nfrom pathlib import Path\nprint(math.sqrt(144))        # 12.0\n\nif __name__ == '__main__':\n    print('run directly, not imported')",
      "misconception_hint": "اگر یک import در سیستم شما کار می‌کند اما در سیستم همکارتان نه، احتمالاً آن وابستگی (dependency) در فایل requirements.txt گم شده است.",
      "key_points": [
        "یک ماژول یک فایل است و یک بسته پوشه‌ای از ماژول‌هاست",
        "تفاوت import module در مقابل from module import name",
        "یک محیط مجازی بسته‌های یک پروژه را ایزوله می‌کند",
        "فایل requirements.txt نسخه‌های وابستگی‌ها را ثبت می‌کند"
      ],
      "questions": {
        "qvr_py-modules-environments-1-1": {
          "prompt": "به یک فایل تک پایتون که کدهای دیگر می‌توانند آن را وارد کنند، چه می‌گویند؟",
          "expected_answer": "module"
        },
        "qvr_py-modules-environments-2-1": {
          "prompt": "کدام ابزار بسته‌های شخص ثالث پایتون را نصب می‌کند؟",
          "expected_answer": "pip"
        },
        "qvr_py-modules-environments-3-1": {
          "prompt": "چرا برای هر پروژه از یک محیط مجازی استفاده می‌کنیم؟",
          "expected_answer": "جدا نگه داشتن نسخه‌ها",
          "options": [
            "برای اجرای سریع‌تر کد",
            "برای مخفی کردن کد منبع",
            "جدا نگه داشتن نسخه‌ها",
            "برای اجتناب از نوشتن توابع"
          ]
        },
        "qvr_py-modules-environments-4-1": {
          "prompt": "محافظ if __name__ == '__main__': از چه چیزی محافظت می‌کند؟",
          "expected_answer": "کد اجرای مستقیم",
          "options": [
            "کدی که در هر import اجرا می‌شود",
            "کدی که هرگز اجرا نمی‌شود",
            "کدی که به شبکه نیاز دارد",
            "کد اجرای مستقیم"
          ]
        },
        "qvr_py-modules-environments-5-1": {
          "prompt": "کدام دستور یک محیط مجازی در پوشه‌ای به نام .venv ایجاد می‌کند؟ (نام ماژول را بعد از python -m تایپ کنید)",
          "expected_answer": "venv"
        },
        "qvr_py-modules-environments-6-1": {
          "prompt": "کدام فایل بسته‌های دقیق مورد نیاز یک پروژه را ثبت می‌کند تا دیگران بتوانند آن‌ها را نصب کنند؟",
          "expected_answer": "requirements.txt",
          "options": [
            "README.md",
            "requirements.txt",
            "setup.cfg backup",
            "__init__.py"
          ]
        }
      }
    },
    "skl_py-classes": {
      "label": "کلاس‌ها و اشیاء",
      "explanation": "یک کلاس (class) داده‌ها و توابعی (functions) را که روی آن داده‌ها کار می‌کنند، یک‌جا جمع می‌کند. کلاس مانند یک نقشه است و هر شیء (object) ساخته شده از آن، یک نمونه (instance) است. متد __init__ هنگام ایجاد یک نمونه اجرا شده و داده‌های اولیه را روی self (که خودِ آن نمونه است) ذخیره می‌کند؛ متدها (methods) توابعی هستند که در کلاس تعریف می‌شوند و اولین پارامتر آن‌ها self است. ویژگی‌ها (attributes) روی نمونه قرار دارند، بنابراین دو نمونه از یک کلاس یکسان، مقادیر مجزایی را نگه می‌دارند. زمانی از کلاس استفاده کنید که چندین تابع داده‌های یکسانی را به اشتراک می‌گذارند و می‌خواهید آن‌ها را یک‌جا نگه دارید؛ برای کارهای تک‌مرحله‌ای، یک تابع ساده یا دیکشنری (dictionary) بهتر است. یک dataclass بخش تکراری __init__ را برای شما می‌نویسد.",
      "worked_example": "from dataclasses import dataclass\n\nclass Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance += amount\n\na = Account('Ada')\na.deposit(50)\nprint(a.balance)   # 50\n\n@dataclass\nclass Point:\n    x: float\n    y: float",
      "misconception_hint": "self را فراموش کردید؟ متدی که self را به عنوان اولین پارامتر خود نگیرد، با خطای گیج‌کننده \"takes 0 positional arguments but 1 was given\" مواجه می‌شود.",
      "key_points": [
        "کلاس یک نقشه است و شیء یک نمونه (instance) از آن است",
        "متد __init__ یک نمونه جدید را با استفاده از self آماده می‌کند",
        "متدها self را به عنوان اولین پارامتر می‌گیرند",
        "هر نمونه ویژگی‌های (attributes) خاص خود را دارد"
      ],
      "questions": {
        "qvr_py-classes-1-1": {
          "prompt": "اولین پارامتر یک متد نمونه (instance method) طبق قرارداد چه نام دارد؟",
          "expected_answer": "self"
        },
        "qvr_py-classes-2-1": {
          "prompt": "کدام متد خاص هنگام ایجاد یک نمونه جدید به طور خودکار اجرا می‌شود؟",
          "expected_answer": "__init__"
        },
        "qvr_py-classes-3-1": {
          "prompt": "به شیئی که از یک کلاس ساخته شده است چه می‌گویند؟",
          "expected_answer": "یک نمونه",
          "options": [
            "یک نمونه",
            "یک ماژول",
            "یک تابع",
            "یک پکیج"
          ]
        },
        "qvr_py-classes-4-1": {
          "prompt": "دو شیء از Account هر کدام متد deposit را فراخوانی می‌کنند. در مورد موجودی (balance) آن‌ها چه چیزی درست است؟",
          "expected_answer": "هر کدام مقدار خود را دارند",
          "options": [
            "یک مقدار مشترک دارند",
            "هر کدام مقدار خود را دارند",
            "دومی روی اولی بازنویسی می‌شود",
            "مقادیرشان برابر می‌شود"
          ]
        },
        "qvr_py-classes-5-1": {
          "prompt": "کدام دکوراتور (decorator) از ماژول dataclasses متد __init__ را برای کلاسی با فیلدهای حاشیه‌نویسی شده می‌نویسد؟",
          "expected_answer": "dataclass"
        },
        "qvr_py-classes-6-1": {
          "prompt": "چه زمانی استفاده از کلاس مناسب‌تر از یک تابع ساده است؟",
          "expected_answer": "وقتی توابع داده‌های مشترکی دارند",
          "options": [
            "وقتی کد کوتاه است",
            "وقتی سرعت از همه چیز مهم‌تر است",
            "وقتی هیچ متغیری وجود ندارد",
            "وقتی توابع داده‌های مشترکی دارند"
          ]
        }
      }
    },
    "skl_py-exceptions-context": {
      "label": "استثناها و مدیریت‌کننده‌های بافت",
      "explanation": "یک استثنا (exception) روش پایتون برای گزارش اینکه مشکلی پیش آمده است. کدهای ریسکی را در try قرار دهید و فقط استثناهای خاصی را که می‌توانید مدیریت کنید بگیرید، مانند except FileNotFoundError؛ استفاده از except بدون نام، باگ‌های واقعی را پنهان می‌کند. بخش else زمانی اجرا می‌شود که هیچ خطایی رخ نداده باشد و finally همیشه اجرا می‌شود، که آن را به مکانی مناسب برای پاک‌سازی (cleanup) تبدیل می‌کند. برای اعلام یک مشکل توسط خودتان از raise استفاده کنید، ترجیحاً با یک پیام واضح یا زیرکلاس (subclass) خودتان از Exception. یک مدیریت‌کننده بافت (context manager) شیئی است که با with استفاده می‌شود و آماده‌سازی و پاک‌سازی را تضمین می‌کند؛ شما می‌توانید یکی از آن‌ها را با contextlib.contextmanager و یک yield واحد بنویسید.",
      "worked_example": "from contextlib import contextmanager\n\ndef read_age(text):\n    try:\n        age = int(text)\n    except ValueError:\n        raise ValueError(f'not a number: {text!r}') from None\n    if age < 0:\n        raise ValueError('age cannot be negative')\n    return age\n\n@contextmanager\ndef announced(name):\n    print('start', name)\n    try:\n        yield\n    finally:\n        print('done', name)",
      "misconception_hint": "محدودترین استثنایی را که می‌توانید نام ببرید بگیرید. عبارت except Exception: pass هر باگی را به سکوت تبدیل می‌کند.",
      "key_points": [
        "try/except استثناهای نام‌گذاری شده را مدیریت می‌کند",
        "finally همیشه اجرا می‌شود، بنابراین مکانی برای پاک‌سازی است",
        "raise یک مشکل را با پیامی واضح اعلام می‌کند",
        "ترکیب with و یک مدیریت‌کننده بافت، پاک‌سازی را تضمین می‌کند"
      ],
      "questions": {
        "qvr_py-exceptions-context-1-1": {
          "prompt": "کدام کلمه کلیدی بلوکی را شروع می‌کند که می‌خواهید استثناهای آن را بگیرید؟",
          "expected_answer": "try"
        },
        "qvr_py-exceptions-context-2-1": {
          "prompt": "کدام عبارت صرف‌نظر از رخ دادن یا ندادن استثنا اجرا می‌شود؟",
          "expected_answer": "finally"
        },
        "qvr_py-exceptions-context-3-1": {
          "prompt": "چرا استفاده از except بدون نام که همه چیز را نادیده می‌گیرد، عادت بدی است؟",
          "expected_answer": "باگ‌های واقعی را پنهان می‌کند",
          "options": [
            "کندتر اجرا می‌شود",
            "نمی‌تواند خطاها را بگیرد",
            "باگ‌های واقعی را پنهان می‌کند",
            "به یک import نیاز دارد"
          ]
        },
        "qvr_py-exceptions-context-4-1": {
          "prompt": "کدام کلمه کلیدی باعث می‌شود کد شما یک خطا را اعلام کند؟",
          "expected_answer": "raise"
        },
        "qvr_py-exceptions-context-5-1": {
          "prompt": "عبارت int('abc') با خطا مواجه می‌شود. پایتون کدام استثنا را raise می‌کند؟",
          "expected_answer": "ValueError",
          "options": [
            "ValueError",
            "KeyError",
            "IndexError",
            "ZeroDivisionError"
          ]
        },
        "qvr_py-exceptions-context-6-1": {
          "prompt": "یک مدیریت‌کننده بافت که با with استفاده می‌شود چه چیزی را تضمین می‌کند؟",
          "expected_answer": "اتفاق آماده‌سازی و پاک‌سازی",
          "options": [
            "کد سریع‌تر اجرا می‌شود",
            "اتفاق آماده‌سازی و پاک‌سازی",
            "خطاها نادیده گرفته می‌شوند",
            "کد دو بار اجرا می‌شود"
          ]
        }
      }
    },
    "skl_py-iterators-generators": {
      "label": "ژنراتورها (Generators)",
      "explanation": "یک حلقه for روی هر شیء تکرارپذیر (iterable) کار می‌کند: شیئی که می‌تواند آیتم‌های خود را یکی‌یکی ارائه دهد. یک تابع ژنراتور (generator function) شبیه به یک تابع معمولی است اما به جای return از yield استفاده می‌کند؛ هر فراخوانی از next، اجرای آن را از جایی که متوقف شده بود از سر می‌گیرد و یک مقدار تولید می‌کند. چون مقادیر بر اساس نیاز (on demand) تولید می‌شوند، یک ژنراتور می‌تواند توالی‌های بسیار بزرگ یا بی‌پایان را بدون نگه داشتن تمام آن‌ها در حافظه توصیف کند. عبارت‌های ژنراتور (generator expressions) شبیه به لیست‌های جامع (list comprehensions) هستند اما با پرانتز نوشته می‌شوند. یک ژنراتور تنها یک‌بار قابل مصرف است؛ برای تکرار مجدد، باید یک ژنراتور جدید ایجاد کنید.",
      "worked_example": "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nfor value in countdown(3):\n    print(value)            # 3, 2, 1\n\nbig = (x * x for x in range(10_000_000))   # nothing computed yet\nprint(next(big))            # 0",
      "misconception_hint": "اگر ژنراتور در بار دوم خالی به نظر می‌رسد، به این دلیل است که قبلاً مصرف شده است. برای دریافت یک ژنراتور تازه، دوباره تابع ژنراتور را فراخوانی کنید.",
      "key_points": [
        "کلمه کلیدی yield تابع را متوقف کرده و یک مقدار بازمی‌گرداند",
        "مقادیر به صورت تنبل (lazily) و بر اساس نیاز تولید می‌شوند",
        "ژنراتورها برای توالی‌های بزرگ یا بی‌پایان مناسب هستند",
        "یک ژنراتور تنها یک‌بار قابل مصرف است"
      ],
      "questions": {
        "qvr_py-iterators-generators-1-1": {
          "prompt": "کدام کلمه کلیدی یک تابع را به تابع ژنراتور تبدیل می‌کند؟",
          "expected_answer": "yield"
        },
        "qvr_py-iterators-generators-2-1": {
          "prompt": "کدام تابع داخلی (built-in) مقدار بعدی را از یک تکرارکننده (iterator) درخواست می‌کند؟",
          "expected_answer": "next"
        },
        "qvr_py-iterators-generators-3-1": {
          "prompt": "مزیت اصلی یک ژنراتور نسبت به ساخت یک لیست کامل چیست؟",
          "expected_answer": "حافظه کمتری می‌گیرد",
          "options": [
            "حافظه کمتری می‌گیرد",
            "داده‌ها را مرتب می‌کند",
            "روی چندین هسته اجرا می‌شود",
            "هرگز خطا نمی‌دهد"
          ]
        },
        "qvr_py-iterators-generators-4-1": {
          "prompt": "اگر روی یک ژنراتور یکسان دو بار حلقه بزنید، حلقه دوم چه چیزی می‌بیند؟",
          "expected_answer": "هیچ، تخلیه شده است",
          "options": [
            "دوباره همان مقادیر",
            "هیچ، تخلیه شده است",
            "بلافاصله یک خطا",
            "مقادیر به صورت معکوس"
          ]
        },
        "qvr_py-iterators-generators-5-1": {
          "prompt": "استفاده از چه نوع کروشه‌ای باعث می‌شود به جای لیست جامع، یک عبارت ژنراتور ایجاد شود؟",
          "expected_answer": "پرانتز",
          "options": [
            "کروشه",
            "آکولاد",
            "پرانتز",
            "سینی‌ها (angle brackets)"
          ]
        },
        "qvr_py-iterators-generators-6-1": {
          "prompt": "چه کلمه‌ای شیئی را توصیف می‌کند که یک حلقه for می‌تواند آیتم‌ها را از آن بگیرد؟",
          "expected_answer": "iterable"
        }
      }
    },
    "skl_py-decorators-closures": {
      "label": "بستارها و دکوراتورها",
      "explanation": "توابع (functions) مقدار هستند: شما می‌توانید آن‌ها را پاس دهید یا بازگردانید. یک بستار (closure) تابعی داخلی است که متغیرهای تابعی که آن را ایجاد کرده است را به خاطر می‌سپارد. یک دکوراتور (decorator) از این ایده برای افزودن رفتار به یک تابع بدون تغییر در کد آن استفاده می‌کند: دکوراتور یک تابع را می‌گیرد، یک پوشاننده (wrapper) تعریف می‌کند که آن تابع را فراخوانی کند و سپس پوشاننده را بازمی‌گرداند. خط @decorator بالای یک def، شکل کوتاه‌شده‌ی name = decorator(name) است. پوشاننده‌ها باید *args و **kwargs را بپذیرند تا با هر امضایی (signature) کار کنند و از functools.wraps استفاده کنند تا نام اصلی و رشته‌ی مستندات (docstring) حفظ شود.",
      "worked_example": "import functools, time\n\ndef timed(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        print(f'{func.__name__} took {time.perf_counter() - start:.3f}s')\n        return result\n    return wrapper\n\n@timed\ndef work(n):\n    return sum(range(n))",
      "misconception_hint": "دکوراتوری که فراموش کند پوشاننده (wrapper) را بازگرداند، تابع دکوره شده را به None تبدیل می‌کند.",
      "key_points": [
        "توابع مقاداری هستند که می‌توانند پاس داده شده یا بازگردانده شوند",
        "یک بستار (closure) متغیرهای سازنده‌ی خود را به خاطر می‌سپارد",
        "@decorator به معنای name = decorator(name) است",
        "functools.wraps هویت تابع پوشانده شده را حفظ می‌کند"
      ],
      "questions": {
        "qvr_py-decorators-closures-1-1": {
          "prompt": "به تابع داخلی‌ای که متغیرهای تابعی که آن را ایجاد کرده است را به خاطر می‌سپارد، چه می‌گویند؟",
          "expected_answer": "closure"
        },
        "qvr_py-decorators-closures-2-1": {
          "prompt": "کدام کمک‌کننده در کتابخانه استاندارد، نام اصلی تابع و docstring را هنگام نوشتن یک پوشاننده حفظ می‌کند؟",
          "expected_answer": "functools.wraps"
        },
        "qvr_py-decorators-closures-3-1": {
          "prompt": "خط @timed بالای def work() چه کاری انجام می‌دهد؟",
          "expected_answer": "replaces work with timed(work)",
          "options": [
            "work را فوراً اجرا می‌کند",
            "work را حذف می‌کند",
            "replaces work with timed(work)",
            "نام work را به timed تغییر می‌دهد"
          ]
        },
        "qvr_py-decorators-closures-4-1": {
          "prompt": "چرا یک پوشاننده (wrapper) باید *args و **kwargs را بپذیرد؟",
          "expected_answer": "so it works with any arguments",
          "options": [
            "تا سریع‌تر اجرا شود",
            "تا بتواند بازگشتی باشد",
            "تا خصوصی باشد",
            "so it works with any arguments"
          ]
        },
        "qvr_py-decorators-closures-5-1": {
          "prompt": "یک دکوراتور فراموش می‌کند که پوشاننده را بازگرداند. تابع دکوره شده پس از آن چه می‌شود؟",
          "expected_answer": "None",
          "options": [
            "None",
            "تابع اصلی",
            "یک پوشاننده",
            "یک لیست خالی"
          ]
        },
        "qvr_py-decorators-closures-6-1": {
          "prompt": "یک دکوراتور چه چیزی را به عنوان آرگومان دریافت می‌کند؟",
          "expected_answer": "یک تابع"
        }
      }
    },
    "skl_py-typing": {
      "label": "راهنمای نوع (Type hints)",
      "explanation": "راهنمای نوع (type hints) مشخص می‌کند که یک تابع چه ورودی‌هایی می‌گیرد و چه خروجی‌ای برمی‌گرداند: `def area(width: float, height: float) -> float`. مجموعه‌ها (collections) نیز قابل توصیف هستند، مانند `list[str]` یا `dict[str, int]` و مقداری که ممکن است وجود نداشته باشد به صورت `str | None` نوشته می‌شود. خود پایتون در هنگام اجرای برنامه، این راهنماها را اجبار نمی‌کند؛ آن‌ها در واقع مستنداتی هستند که ابزارهایی مانند mypy و ویرایشگرها برای شناسایی اشتباهات پیش از اجرای کد می‌خوانند. راهنماهای مناسب باعث می‌شوند کد خود-توضیح‌دهنده باشد و بازسازی (refactoring) کد را، به‌ویژه در مرز بین ماژول‌ها، ایمن‌تر کند.",
      "worked_example": "def average(values: list[float]) -> float:\n    return sum(values) / len(values)\n\ndef find_user(users: dict[str, int], name: str) -> int | None:\n    return users.get(name)\n\naverage(['a'])   # تا لحظه شکست اجرا می‌شود؛ mypy پیش از اجرا آن را علامت‌گذاری می‌کند",
      "misconception_hint": "راهنماها در زمان اجرا (runtime) بررسی نمی‌شوند. اگر نوع اشتباهی وارد شود، فقط یک بررسی‌کننده نوع (type checker) یا یک تست متوجه آن خواهد شد.",
      "key_points": [
        "راهنماها پارامترها و مقادیر بازگشتی را مستند می‌کنند",
        "عبارات `list[str]` و `dict[str, int]` مجموعه‌ها را توصیف می‌کنند",
        "عبارت `X | None` مقداری را که ممکن است غایب باشد مشخص می‌کند",
        "ابزارهایی مانند mypy راهنماها را بررسی می‌کنند؛ پایتون این کار را نمی‌کند"
      ],
      "questions": {
        "qvr_py-typing-1-1": {
          "prompt": "کدام ابزار معمولاً برای بررسی راهنمای نوع پیش از اجرای برنامه استفاده می‌شود؟",
          "expected_answer": "mypy"
        },
        "qvr_py-typing-2-1": {
          "prompt": "آیا خود پایتون از اجرای فراخوانی‌هایی که راهنمای نوع را نقض می‌کنند خودداری می‌کند؟",
          "expected_answer": "خیر، اجباری نیستند",
          "options": [
            "بله، همیشه",
            "فقط در حلقه‌ها",
            "فقط برای رشته‌ها",
            "خیر، اجباری نیستند"
          ]
        },
        "qvr_py-typing-3-1": {
          "prompt": "در عبارت `def f() -> int` بخش بعد از فلش چه چیزی را اعلام می‌کند؟",
          "expected_answer": "نوع بازگشتی"
        },
        "qvr_py-typing-4-1": {
          "prompt": "خط عمودی در راهنمای `str | None` به چه معناست؟",
          "expected_answer": "هر یک از نوع‌ها",
          "options": [
            "هر دو نوع همزمان",
            "هر یک از نوع‌ها",
            "یک خطای بیتی",
            "یک علامت کامنت"
          ]
        },
        "qvr_py-typing-5-1": {
          "prompt": "چرا در مرز بین ماژول‌ها راهنمای نوع اضافه می‌کنیم؟",
          "expected_answer": "مستندسازی قرارداد",
          "options": [
            "سرعت برنامه را زیاد می‌کنند",
            "کد را مخفی می‌کنند",
            "مستندسازی قرارداد",
            "جایگزین تست‌ها می‌شوند"
          ]
        },
        "qvr_py-typing-6-1": {
          "prompt": "در پایتون مدرن، راهنمای نوع برای لیستی از اعداد صحیح چگونه نوشته می‌شود؟",
          "expected_answer": "list[int]"
        }
      }
    },
    "skl_py-testing": {
      "label": "تست‌های خودکار (Automated tests)",
      "explanation": "یک تست خودکار، کدی است که کدهای دیگر را بررسی می‌کند. در pytest، یک تست تابعی (function) است که نام آن با test_ شروع می‌شود و از دستورات ساده assert استفاده می‌کند؛ وقتی یک ادعا (assertion) شکست بخورد، pytest هر دو طرف مقایسه را نمایش می‌دهد. در هر تابع تنها یک رفتار را تست کنید و نام تابع را بر اساس آن رفتار انتخاب کنید. ویژگی pytest.mark.parametrize یک تست واحد را با چندین ورودی مختلف اجرا می‌کند و یک fixture تنظیمات مشترک مانند یک فایل موقت را فراهم می‌کند. برای بررسی اینکه کد خطایی ایجاد می‌کند یا خیر، از pytest.raises استفاده کنید. همه موارد را با دستور pytest اجرا کنید و این کار را به دفعات انجام دهید: تست‌ها تنها زمانی مفید هستند که سریع و قابل اعتماد باشند.",
      "worked_example": "# test_shop.py\nimport pytest\nfrom shop import total\n\ndef test_total_adds_prices():\n    assert total([10, 20]) == 30\n\n@pytest.mark.parametrize('prices, expected', [([], 0), ([5], 5), ([1, 2, 3], 6)])\ndef test_total_examples(prices, expected):\n    assert total(prices) == expected\n\ndef test_total_rejects_negative():\n    with pytest.raises(ValueError):\n        total([-1])",
      "misconception_hint": "تستی که هرگز شکست نمی‌خورد، هیچ چیز را ثابت نمی‌کند. یک تست را یک‌بار عمداً شکست دهید تا تایید کنید که می‌تواند باگ (bug) را شناسایی کند.",
      "key_points": [
        "توابع تست با test_ شروع شده و از assert استفاده می‌کنند",
        "هر تست یک رفتار را بررسی می‌کند و نامش بر اساس آن است",
        "parametrize یک تست را با چندین ورودی تکرار می‌کند",
        "pytest.raises بررسی می‌کند که آیا خطایی ایجاد شده است یا خیر"
      ],
      "questions": {
        "qvr_py-testing-1-1": {
          "prompt": "نام تابع تست در pytest باید با چه چیزی شروع شود؟",
          "expected_answer": "test_"
        },
        "qvr_py-testing-2-1": {
          "prompt": "pytest از کدام دستور برای بررسی انتظارات استفاده می‌کند؟",
          "expected_answer": "assert"
        },
        "qvr_py-testing-3-1": {
          "prompt": "کدام ویژگی pytest یک تست را با چندین مجموعه ورودی تکرار می‌کند؟",
          "expected_answer": "parametrize",
          "options": [
            "fixture",
            "monkeypatch",
            "parametrize",
            "capsys"
          ]
        },
        "qvr_py-testing-4-1": {
          "prompt": "چگونه تست می‌کنید که یک تابع خطای ValueError ایجاد می‌کند؟",
          "expected_answer": "with pytest.raises(ValueError)",
          "options": [
            "with try and pass",
            "assert ValueError",
            "print(ValueError)",
            "with pytest.raises(ValueError)"
          ]
        },
        "qvr_py-testing-5-1": {
          "prompt": "چرا باید یک تست جدید را یک‌بار عمداً شکست دهید؟",
          "expected_answer": "برای تایید شناسایی باگ",
          "options": [
            "برای تایید شناسایی باگ",
            "برای کند کردن مجموعه",
            "برای پنهان کردن هشدار",
            "برای اندازه‌گیری پوشش"
          ]
        },
        "qvr_py-testing-6-1": {
          "prompt": "کدام ویژگی pytest تنظیمات مشترک، مانند یک فایل موقت، را برای تست‌ها فراهم می‌کند؟",
          "expected_answer": "fixture"
        }
      }
    }
  }
};
