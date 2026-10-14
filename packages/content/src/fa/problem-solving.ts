import type { FaOverlay } from './overlay.js';

/** Machine-translated by scripts/translate-content.mts and scorer-checked. */
export const overlay: FaOverlay = {
  "domain_slug": "problem-solving",
  "units": {
    "unt_problem-solving-understand-the-problem": "ابتدا مشکل را درک کنید",
    "unt_problem-solving-strategies-heuristics": "استراتژی‌های حل مسئله",
    "unt_problem-solving-root-cause": "یافتن ریشه‌های مشکلات",
    "unt_problem-solving-creative-solutions": "ایجاد و انتخاب راه‌حل‌ها",
    "unt_problem-solving-execute-verify": "اجرای، بررسی و بازنگری"
  },
  "skills": {
    "skl_problem-solving-understand-the-problem": {
      "label": "درک مسئله",
      "explanation": "بیشتر راه‌حل‌های ناموفق، مشکل اشتباه را حل می‌کنند. قبل از اقدام، مشکل را به عبارات خودتان بیان کنید. موارد شناخته‌شده، ناشناخته‌ها و محدودیت‌ها (مانند زمان، هزینه یا قوانین) را بنویسید. از خود بپرسید راه‌حل خوب چه شکلی است و چگونه آن را تشخیص می‌دهید، زیرا بدون معیار موفقیت نمی‌توانید توقف کنید. حقایق را از فرضیات جدا کنید و مهم‌ترین فرضیات را بررسی کنید. اگر امکان‌پذیر است، نقشه یا جدولی رسم کنید. مثال ملموسی با اعداد کوچک امتحان کنید. اگر مشکل مبهم است، سؤال‌های روشن‌کننده بپرسید یا تفسیر خود را بنویسید. زمان صرف‌شده در این مرحله معمولاً ارزان‌ترین زمان در کل فرآیند است.",
      "worked_example": "وقتی از یک تیم خواسته می‌شود که سرعت وب‌سایت را افزایش دهند، با بیان مجدد مشکل، متوجه می‌شوند هدف واقعی اتمام فرآیند پرداخت در کمتر از سه ثانیه در موبایل است. این معیار به آنها می‌گوید چه چیزی را باید اندازه‌گیری کنند و زمان اتمام کار کیست.",
      "misconception_hint": "مشکل را بیان کنید، موارد شناخته‌شده و ناشناخته را فهرست کنید، موفقیت را تعریف کنید.",
      "key_points": [
        "مشکل را به عبارات خودتان بیان کنید",
        "موارد شناخته‌شده، ناشناخته و محدودیت‌ها",
        "چگونگی تشخیص موفقیت را تعریف کنید",
        "فرضیات کلیدی را بررسی کنید"
      ],
      "questions": {
        "qvr_problem-solving-understand-the-problem-1-1": {
          "prompt": "قبل از حل یک مشکل، اول باید آن را بیان کنید یا کدنویسی را شروع کنید؟ (یک کلمه)",
          "expected_answer": "بیان کنید"
        },
        "qvr_problem-solving-understand-the-problem-2-1": {
          "prompt": "به یک باور که آن را تأیید نکرده‌اید و راه‌حل شما به آن وابسته است، چگونه می‌گویید؟ (یک کلمه)",
          "expected_answer": "فرضیه"
        },
        "qvr_problem-solving-understand-the-problem-3-1": {
          "prompt": "چرا باید مشخص کنیم موفقیت چه شکلی است؟",
          "expected_answer": "بدون آن نمی‌توانید بدانید کی باید توقف کنید",
          "options": [
            "برای به تأخیر انداختن کار",
            "برای اجتناب از فکر کردن",
            "فقط برای مدیران است",
            "بدون آن نمی‌توانید بدانید کی باید توقف کنید"
          ]
        },
        "qvr_problem-solving-understand-the-problem-4-1": {
          "prompt": "کدام لیست به روشن‌سازی مشکل کمک می‌کند؟",
          "expected_answer": "موارد شناخته‌شده، ناشناخته و محدودیت‌ها",
          "options": [
            "موارد شناخته‌شده، ناشناخته و محدودیت‌ها",
            "رنگ‌های مورد علاقه",
            "عکس‌های قدیمی تعطیلات",
            "حدس‌های تصادفی"
          ]
        },
        "qvr_problem-solving-understand-the-problem-5-1": {
          "prompt": "چرا باید یک مثال ملموس کوچک را امتحان کنیم؟",
          "expected_answer": "آن نشان می‌دهد مشکل واقعاً چه چیزی را می‌خواهد",
          "options": [
            "آن جایگزین راه‌حل می‌شود",
            "آن نشان می‌دهد مشکل واقعاً چه چیزی را می‌خواهد",
            "آن ناشناخته‌ها را پنهان می‌کند",
            "آن کار را به پایان می‌رساند"
          ]
        }
      }
    },
    "skl_problem-solving-strategies-heuristics": {
      "label": "استراتژی‌ها",
      "explanation": "وقتی روشی واضح نیست، از راهنمایی‌های تجربی (heuristics) استفاده کن. مشکل را به بخش‌های کوچک‌تر تقسیم کن (decompose) تا هر کدام را جداگانه حل کنی. از هدف به عقب کار کن (working backwards) تا ببینی چه چیزی درست قبل از آن باید برقرار باشد. ابتدا نسخه ساده‌تری حل کن (solve a simpler version first)، مثلاً با موارد کمتر یا یک حالت خاص، سپس آن را تعمیم بده. به دنبال تشابه (analogy) بگرد، مشکلی مشابه که قبلاً حل کرده‌ای. نمودار بکش (diagram)، جدول بساز یا همه موارد را لیست کن. حدس بزن و بررسی کن، با نقشه‌ای برای بهبود. با امتحان چند مثال کوچک به دنبال الگو (pattern) بگرد. راهنمایی‌ها تضمین موفقیت نمی‌دهند، پس وقتی یکی متوقف می‌شود، به راه دیگری تغییر بده به جای اینکه سخت‌تر تکرارش کنی.",
      "worked_example": "برای برنامه‌ریزی یک کنفرانس، آن را به مکان، سخنرانان، بلیط‌ها و برنامه تقسیم کن (decompose). برای یافتن علت یک باگ، از خروجی نادرست به عقب کار کن (working backwards) تا به خط تولیدکننده آن برسیم.",
      "misconception_hint": "اگر گیر کردی، استراتژی را تغییر بده؛ سخت‌تر روی همان استراتژی کار نکن.",
      "key_points": [
        "تجزیه (decompose)",
        "کار کردن از عقب (working backwards)",
        "حل نسخه ساده‌تر اول، سپس تعمیم دادن (solve a simpler version, then generalise)",
        "تشابه، نمودار، الگو (analogy, diagram, patterns)"
      ],
      "questions": {
        "qvr_problem-solving-strategies-heuristics-1-1": {
          "prompt": "کدام استراتژی یک مشکل بزرگ را به بخش‌های کوچک‌تر تقسیم می‌کند؟ (یک کلمه)",
          "expected_answer": "تجزیه (decomposition)"
        },
        "qvr_problem-solving-strategies-heuristics-2-1": {
          "prompt": "کدام استراتژی از هدف شروع می‌کند و می‌پرسد چه چیزی درست قبل از آن باید برقرار باشد؟ (دو کلمه)",
          "expected_answer": "کار کردن از عقب (working backwards)"
        },
        "qvr_problem-solving-strategies-heuristics-3-1": {
          "prompt": "وقتی یک مشکل خیلی بزرگ به نظر می‌رسد، حرکت خوب چیست؟",
          "expected_answer": "ابتدا نسخه ساده‌تری حل کن (solve a simpler version first)",
          "options": [
            "ابتدا نسخه ساده‌تری حل کن (solve a simpler version first)",
            "بلافاصله تسلیم شو (give up at once)",
            "آن را نادیده بگیر (ignore it)",
            "تلاش را بلندتر تکرار کن (repeat the same attempt louder)"
          ]
        },
        "qvr_problem-solving-strategies-heuristics-4-1": {
          "prompt": "تشابه در حل مسئله چیست؟",
          "expected_answer": "مشکلی مشابه که قبلاً می‌دانید چگونه حل کنید (a similar problem you already know how to solve)",
          "options": [
            "پیام خطا (an error message)",
            "مشکلی مشابه که قبلاً می‌دانید چگونه حل کنید (a similar problem you already know how to solve)",
            "فقط نوعی نمودار (a type of diagram only)",
            "مهلت (a deadline)"
          ]
        },
        "qvr_problem-solving-strategies-heuristics-5-1": {
          "prompt": "وقتی یک استراتژی متوقف می‌شود، چه باید کرد؟",
          "expected_answer": "به استراتژی دیگری تغییر بده (try a different strategy)",
          "options": [
            "سخت‌تر تکرارش کن (repeat it harder)",
            "فکر کردن را متوقف کن (stop thinking)",
            "به استراتژی دیگری تغییر بده (try a different strategy)",
            "مشکل را سرزنش کن (blame the problem)"
          ]
        }
      }
    },
    "skl_problem-solving-root-cause": {
      "label": "تحلیل ریشه‌ای",
      "explanation": "علائم چیزی هستند که مشاهده می‌کنید؛ علت دلیل وقوع آن است. رفع علائم باعث بازگشت مشکل می‌شود. تکنیک پنج‌سوالی با پرسیدن مکرر «چرا» عمل می‌کند؛ هر پاسخ به سوال بعدی تبدیل می‌شود تا به علتی برسید که قابل اقدام باشد. هر گام را با شواهد پشتیبانی کنید، زیرا داستان‌های محتمل به راحتی قابل ساخت هستند. تفاوت بین همبستگی و علیت را تشخیص دهید: دو پدیده‌ای که با هم رخ می‌دهند ممکن است هر دو توسط عامل سومی ایجاد شوند. یک فرضیه را شکل دهید، پیش‌بینی کنید که اگر آن فرضیه درست باشد چه چیزی را مشاهده خواهید کرد و آن را آزمایش کنید، بهتر است با تغییر یک چیز در هر بار. ممکن است چند علت مشارکت‌کننده وجود داشته باشد، نه فقط یک علت. یک راه‌حل خوب علت را حذف می‌کند یا شکست را غیرممکن یا بی‌ضرر می‌سازد، سپس بررسی می‌کنید که آیا مشکل واقعاً برطرف شده است.",
      "worked_example": "یک تحویل دیر شد. چرا؟ کامیون دیر حرکت کرد. چرا؟ بارگیری دیر شروع شد. چرا؟ لیست برداشت اشتباه بود. چرا؟ یک کد محصول در سیستم منسوخ بود. اصلاح فرآیند به‌روزرسانی کد، کل زنجیره را متوقف می‌کند.",
      "misconception_hint": "تا زمانی که بتوانید اقدام کنید به پرسیدن چرا ادامه دهید و هر گام را با شواهد اثبات کنید.",
      "key_points": [
        "علائم در مقابل علت",
        "پنج‌سوالی با شواهد",
        "همبستگی علیت نیست",
        "فرضیه، آزمایش، تغییر یک چیز"
      ],
      "questions": {
        "qvr_problem-solving-root-cause-1-1": {
          "prompt": "چه تکنیکی برای رسیدن به علت، به طور مکرر سوال چرا را مطرح می‌کند؟ (دو کلمه)",
          "expected_answer": "five whys"
        },
        "qvr_problem-solving-root-cause-2-1": {
          "prompt": "آنچه را که مشاهده می‌کنید، به غیر از دلیل وقوع آن، چگونه می‌نامید؟ (یک کلمه)",
          "expected_answer": "symptom"
        },
        "qvr_problem-solving-root-cause-3-1": {
          "prompt": "چرا هر «چرا» را با شواهد پشتیبانی می‌کنیم؟",
          "expected_answer": "داستان‌های محتمل به راحتی قابل ساخت هستند",
          "options": [
            "شواهد تزئین است",
            "داستان‌های محتمل به راحتی قابل ساخت هستند",
            "این لیست را طولانی‌تر می‌کند",
            "این علل را حذف می‌کند"
          ]
        },
        "qvr_problem-solving-root-cause-4-1": {
          "prompt": "چرا هنگام آزمایش فقط یک چیز را در هر بار تغییر می‌دهیم؟",
          "expected_answer": "می‌توانید بفهمید کدام تغییر تأثیرگذار بوده است",
          "options": [
            "عمداً کندتر است",
            "نتایج را پنهان می‌کند",
            "می‌توانید بفهمید کدام تغییر تأثیرگذار بوده است",
            "از یادداشت‌ها اجتناب می‌کند"
          ]
        },
        "qvr_problem-solving-root-cause-5-1": {
          "prompt": "بهترین راه‌حل کدام است؟",
          "expected_answer": "آنکه علت را حذف می‌کند یا شکست را غیرممکن می‌سازد",
          "options": [
            "آنکه علائم را پنهان می‌کند",
            "آنکه شخصی را سرزنش می‌کند",
            "آنکه صبر می‌کند",
            "آنکه علت را حذف می‌کند یا شکست را غیرممکن می‌سازد"
          ]
        }
      }
    },
    "skl_problem-solving-creative-solutions": {
      "label": "Options and decisions",
      "explanation": "Your first idea is rarely the best. Separate generating options from judging them: first produce many ideas without criticism, then evaluate. Techniques include brainstorming, combining and changing existing ideas, asking what the opposite would look like and removing a constraint to see what changes. Aim for at least three genuinely different options. To choose, define criteria such as cost, time, risk and benefit, weigh how much each matters, and score each option. A weighted decision table makes trade-offs visible and the choice defensible. Consider risks and how to reverse a choice that goes wrong. When uncertainty is high, prefer small experiments that cost little and teach a lot over a large commitment.",
      "worked_example": "To cut support costs the team lists five options: better docs, a chatbot, a community forum, training, and a paid tier. A table scores them on cost, time and effect. Better docs win and are tried first.",
      "misconception_hint": "Diverge first, then converge using criteria.",
      "key_points": [
        "generate before judging",
        "at least three different options",
        "criteria and weights in a table",
        "prefer small experiments under uncertainty"
      ],
      "questions": {
        "qvr_problem-solving-creative-solutions-1-1": {
          "prompt": "What do you call a table that scores options against weighted criteria? (three words)",
          "expected_answer": "weighted decision table"
        },
        "qvr_problem-solving-creative-solutions-2-1": {
          "prompt": "Should you generate options before or after judging them? (one word)",
          "expected_answer": "before"
        },
        "qvr_problem-solving-creative-solutions-3-1": {
          "prompt": "How many different options should you aim for at least?",
          "expected_answer": "three",
          "options": [
            "one",
            "zero",
            "three",
            "exactly two"
          ]
        },
        "qvr_problem-solving-creative-solutions-4-1": {
          "prompt": "What is a good response to high uncertainty?",
          "expected_answer": "run a small cheap experiment",
          "options": [
            "commit fully at once",
            "wait forever",
            "copy blindly",
            "run a small cheap experiment"
          ]
        },
        "qvr_problem-solving-creative-solutions-5-1": {
          "prompt": "Why define criteria before choosing?",
          "expected_answer": "the choice becomes explicit and defensible",
          "options": [
            "the choice becomes explicit and defensible",
            "to avoid deciding",
            "to confuse others",
            "to add delay"
          ]
        }
      }
    },
    "skl_problem-solving-execute-verify": {
      "label": "اجرا و تأیید",
      "explanation": "یک راه‌حل انتخاب‌شده همچنان نیاز به اجرای دقیق دارد. آن را به گام‌های کوچک تقسیم کنید، با ریسک‌ترین یا اطلاعاتی‌ترین گام شروع کنید و پیشرفت را با تست موفقیت تعریف‌شده بررسی کنید. نتایج را با یک روش مستقل تأیید کنید، مانند برآورد تقریبی پاسخ، آزمایش یک حالت خاص یا بررسی توسط شخص دیگری، زیرا آسان است که به اشتباه خودتان اعتماد کنید. یادداشت‌هایی از آنچه امتحان کردید و دلیل آن را بنویسید تا از تکرار بن‌بست‌ها جلوگیری کنید. اگر یک گام شکست بخورد، به درک بازگردید نه اینکه برنامه را به زور اجرا کنید. پس از اتمام کار، بازنگری کنید: چه چیزی کار کرد، چه چیزی کار نکرد، چه کار متفاوتی انجام می‌دادید و چه درس کلی قابل استفاده مجدد است؟ بازنگری یک مشکل حل‌شده را به روشی قوی‌تر برای مشکل بعدی تبدیل می‌کند.",
      "worked_example": "پس از یک محاسبه، مهندس پاسخ را به طور تقریبی برآورد می‌کند و متوجه می‌شود که ده برابر بزرگ‌تر از حد انتظار است. او یک اشتباه واحد را پیدا می‌کند. سپس یک بررسی واحد به فهرست بررسی خود برای دفعات بعد اضافه می‌کند.",
      "misconception_hint": "با یک روش دوم بررسی کنید؛ درس را یادداشت کنید.",
      "questions": {
        "qvr_problem-solving-execute-verify-1-1": {
          "prompt": "چه نوع بررسی‌ای پاسخ را به طور تقریبی برآورد می‌کند تا صحت نتیجه را ارزیابی کند؟ (دو کلمه)",
          "expected_answer": "بررسی سلامت"
        },
        "qvr_problem-solving-execute-verify-2-1": {
          "prompt": "پس از حل یک مشکل برای بهبود در دفعات بعد چه کاری باید انجام دهید؟ (یک کلمه)",
          "expected_answer": "بازنگری"
        },
        "qvr_problem-solving-execute-verify-3-1": {
          "prompt": "چرا با یک روش مستقل تأیید می‌کنید؟",
          "expected_answer": "آسان است که به اشتباه خودتان اعتماد کنید",
          "options": [
            "این کار را دو برابر می‌کند تا سرگرم شوید",
            "این نتایج را پنهان می‌کند",
            "این توسط قانون الزامی است",
            "آسان است که به اشتباه خودتان اعتماد کنید"
          ]
        },
        "qvr_problem-solving-execute-verify-4-1": {
          "prompt": "کدام گام را اغلب باید اول انجام دهید؟",
          "expected_answer": "ریسک‌ترین یا اطلاعاتی‌ترین گام",
          "options": [
            "ریسک‌ترین یا اطلاعاتی‌ترین گام",
            "آسان‌ترین و کم‌فایده‌ترین",
            "آخرین",
            "هیچ‌کدام"
          ]
        },
        "qvr_problem-solving-execute-verify-5-1": {
          "prompt": "چرا یادداشت‌هایی از تلاش‌ها را نگه می‌دارید؟",
          "expected_answer": "تا از تکرار بن‌بست‌ها جلوگیری شود",
          "options": [
            "تا صفحات را پر کنید",
            "تا از تکرار بن‌بست‌ها جلوگیری شود",
            "تا دیگران را تحت تأثیر قرار دهید",
            "تا تأخیر بیندازید"
          ]
        }
      }
    }
  }
};
