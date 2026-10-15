import type { FaOverlay } from './overlay.js';

/** Machine-translated by scripts/translate-content.mts and scorer-checked. */
export const overlay: FaOverlay = {
  "domain_slug": "mathematics-and-statistics",
  "units": {
    "unt_math-fractions": "کسرها و نسبت‌ها (Fractions and ratios)",
    "unt_math-linear-equations": "معادلات خطی (Linear equations)",
    "unt_math-systems": "دسته‌های دو معادله‌ای (Systems of two equations)",
    "unt_math-quadratics": "معادلات درجه دو و تجزیه (Quadratics and factoring)",
    "unt_math-probability": "احتمالات پایه (Basic probability)"
  },
  "skills": {
    "skl_math-fractions": {
      "label": "کسرها و نسبت‌ها",
      "explanation": "یک کسر a/b به معنای a نسخه از 1/b است. دو کسر زمانی برابر هستند که عدد یکسانی در صورت (numerator) و مخرج (denominator) ضرب شود؛ بنابراین تقسیم هر دو بر بزرگ‌ترین مقسوم‌علیه مشترک (greatest common factor)، کسر را بدون تغییر مقدار ساده می‌کند. برای مقایسه کسرها، آن‌ها را به یک مخرج مشترک (common denominator) برسانید یا هر دو را به اعداد اعشاری (decimals) تبدیل کنید.",
      "worked_example": "ساده کردن 6/8:\n  بزرگ‌ترین مقسوم‌علیه مشترک 6 و 8 عدد 2 است\n  6 / 2 بر 8 / 2  ->  3/4\n\nتبدیل 3/5 به عدد اعشاری:\n  3 تقسیم بر 5  ->  0.6",
      "misconception_hint": "برای ساده کردن، صورت و مخرج را بر یک عامل یکسان تقسیم کنید؛ تفریق از هر دو، مقدار کسر را تغییر می‌دهد.",
      "key_points": [
        "a/b به معنای a نسخه از 1/b است",
        "تقسیم صورت و مخرج بر یک عامل یکسان، مقدار را ثابت نگه می‌دارد",
        "کسرها را با مخرج مشترک مقایسه کنید"
      ],
      "questions": {
        "qvr_math-fractions-simplify-1": {
          "prompt": "کسر 6/8 را ساده کنید.",
          "expected_answer": "3/4",
          "options": [
            "3/4",
            "2/3",
            "4/6",
            "6/8"
          ]
        },
        "qvr_math-fractions-decimal-match-1": {
          "prompt": "کدام کسر مقدار 0.6 را دارد؟",
          "expected_answer": "3/5",
          "options": [
            "3/5",
            "2/3",
            "5/8",
            "7/12"
          ]
        },
        "qvr_math-fractions-compare-1": {
          "prompt": "کدام کسر بزرگ‌تر است، 3/5 یا 2/5، و چرا؟",
          "expected_answer": "3/5 بزرگ‌تر است"
        }
      }
    },
    "skl_math-linear-equations": {
      "label": "معادلات خطی (Linear equations)",
      "explanation": "حل کردن یک معادله به معنای خنثی کردن عملیات‌های اطراف مجهول (unknown) است، به گونه‌ای که همان عملیات روی هر دو طرف معادله اعمال شود. جمع را با تفریق و ضرب را با تقسیم خنثی کنید و ابتدا پرانتزها را با توزیع ضریب حذف نمایید. پاسخ زمانی درست است که با جایگذاری آن در معادله، هر دو طرف برابر شوند.",
      "worked_example": "حل 2x + 6 = 14:\n  2x = 14 - 6   ->  2x = 8\n  x = 8 / 2     ->  x = 4\n  بررسی: 2(4) + 6 = 14  (درست)\n\nحل 3(x - 2) = 9:\n  3x - 6 = 9    ->  3x = 15\n  x = 5",
      "misconception_hint": "ابتدا عملیاتی را که دورترین فاصله را از مجهول دارد خنثی کنید، سپس بر ضریب آن تقسیم نمایید؛ همیشه پاسخ را با جایگذاری بررسی کنید.",
      "key_points": [
        "اعمال عملیات یکسان روی هر دو طرف",
        "توزیع ضریب پیش از جداسازی مجهول",
        "جایگذاری مجدد برای بررسی صحت"
      ],
      "questions": {
        "qvr_math-linear-equations-two-step-1": {
          "prompt": "مقدار x را در معادله 2x + 6 = 14 بیابید.",
          "expected_answer": "4",
          "options": [
            "4",
            "6",
            "8",
            "10"
          ]
        },
        "qvr_math-linear-equations-brackets-1": {
          "prompt": "مقدار x را در معادله 3(x - 2) = 9 بیابید.",
          "expected_answer": "5",
          "options": [
            "5",
            "7",
            "3",
            "9"
          ]
        },
        "qvr_math-linear-equations-negative-1": {
          "prompt": "مقدار x را در معادله 5 - 2x = 1 بیابید.",
          "expected_answer": "2",
          "options": [
            "2",
            "3",
            "1",
            "0"
          ]
        }
      }
    },
    "skl_math-systems": {
      "label": "دستگاه‌های دو معادله‌ای",
      "explanation": "یک دستگاه (system) از دو معادله خطی، دو شرطی را توصیف می‌کند که باید به‌طور هم‌زمان برقرار باشند. جمع یا تفریق معادلات، هر مجهولی (unknown) را که ضرایب مخالف دارد حذف می‌کند و یک معادله با یک مجهول باقی می‌گذارد. جایگذاری آن مقدار در هر یک از معادلات اصلی، مجهول دیگر را به دست می‌دهد و این جفت مقدار باید در هر دو معادله صدق کند.",
      "worked_example": "x + y = 10\nx - y = 2\n\nجمع آن‌ها: 2x = 12 -> x = 6\nسپس: 6 + y = 10 -> y = 4\nبررسی هر دو: 6 + 4 = 10 و 6 - 4 = 2 (درست است)",
      "misconception_hint": "با ترکیب کل معادلات، حذف را انجام دهید: جمع کردن آن‌ها، مجهولی را که ضرایبش مخالف است حذف می‌کند.",
      "key_points": [
        "ترکیب معادلات یک مجهول را حذف می‌کند",
        "جایگذاری مجدد",
        "تأیید در هر دو معادله"
      ],
      "questions": {
        "qvr_math-systems-eliminate-1": {
          "prompt": "برای `x + y = 10` و `x - y = 2` دستگاه را حل کنید.",
          "expected_answer": "x 6 y 4",
          "options": [
            "x 6 y 4",
            "x 4 y 6",
            "x 8 y 2",
            "x 5 y 5"
          ]
        },
        "qvr_math-systems-sum-step-1": {
          "prompt": "جمع کردن `x + y = 10` و `x - y = 2` باعث حذف y می‌شود. نتیجه برای 2x چیست؟",
          "expected_answer": "12",
          "options": [
            "12",
            "8",
            "10",
            "6"
          ]
        },
        "qvr_math-systems-no-solution-1": {
          "prompt": "دو خط با شیب (slope) یکسان و عرض از مبدأ (intercept) متفاوت، چند بار با هم ملاقات می‌کنند؟",
          "expected_answer": "هرگز",
          "options": [
            "هرگز",
            "یک‌بار",
            "دوبار",
            "همیشه"
          ]
        }
      }
    },
    "skl_math-quadratics": {
      "label": "معادلات درجه دوم و تجزیه",
      "explanation": "یک عبارت درجه دوم (quadratic) به فرم ax^2 + bx + c است. در حالت تجزیه شده (factored form) یعنی (x + p)(x + q)، دو عدد باید در هم ضرب شوند و حاصل c، و با هم جمع شوند و حاصل b باشد؛ به همین دلیل تجزیه (factoring) با لیست کردن جفت‌فاکتورهای c شروع می‌شود. تعداد جواب‌های حقیقی بر اساس علامت مبین (discriminant) یعنی b^2 - 4ac تعیین می‌شود: مثبت بودن آن دو جواب، صفر بودن آن یک جواب و منفی بودن آن هیچ جوابی را نشان می‌دهد.",
      "worked_example": "تجزیه x^2 - 7x + 12:\n  جفت‌هایی که حاصل‌ضربشان 12 می‌شود: (1,12) (2,6) (3,4)\n  جفتی که حاصل‌جمعشان -7 می‌شود: -3 و -4\n  -> (x - 3)(x - 4)\n\nx^2 + 1 = 0:\n  مبین (discriminant) = 0 - 4 = -4 < 0  ->  بدون جواب حقیقی",
      "misconception_hint": "به دنبال دو عدد بگردید که حاصل‌ضربشان برابر با جمله ثابت (constant term) و حاصل‌جمعشان برابر با ضریب (coefficient) x باشد؛ علامت‌ها را با جمله وسط چک کنید.",
      "key_points": [
        "یافتن p و q با حاصل‌ضرب c و حاصل‌جمع b",
        "علامت مبین (discriminant) تعداد ریشه‌های (roots) حقیقی را مشخص می‌کند",
        "همیشه برای بررسی مجدد، عبارت را بسط (expand) دهید"
      ],
      "questions": {
        "qvr_math-quadratics-factor-1": {
          "prompt": "عبارت x^2 - 7x + 12 را تجزیه کنید.",
          "expected_answer": "(x - 3)(x - 4)",
          "options": [
            "(x - 3)(x - 4)",
            "(x - 2)(x - 6)",
            "(x - 1)(x - 12)",
            "(x - 5)(x - 2)"
          ]
        },
        "qvr_math-quadratics-real-solutions-1": {
          "prompt": "معادله x^2 + 1 = 0 چند جواب حقیقی دارد؟",
          "expected_answer": "هیچ",
          "options": [
            "هیچ",
            "یک",
            "دو",
            "بی‌شمار"
          ]
        },
        "qvr_math-quadratics-discriminant-1": {
          "prompt": "معادله x^2 - 6x + 9 = 0 چند جواب حقیقی دارد و چرا؟",
          "expected_answer": "یک ریشه تکراری"
        }
      }
    },
    "skl_math-probability": {
      "label": "احتمال پایه (Basic probability)",
      "explanation": "وقتی هر نتیجه به یک اندازه محتمل باشد، احتمال (probability) یک رویداد برابر است با تعداد نتایج مطلوب تقسیم بر تعداد کل نتایج. احتمال همیشه بین 0 و 1 قرار دارد، مجموع احتمالات تمام نتایج برابر با 1 است و کسر حاصل باید به ساده‌ترین شکل نوشته شود.",
      "worked_example": "یک تاس منصفه شش‌وجهی یک بار پرتاب می‌شود.\n  نتایج مطلوب برای عدد 4: یک مورد\n  کل نتایج: شش مورد\n  احتمال = 1/6\n\nدو سکه منصفه پرتاب می‌شوند.\n  دقیقاً یک شیر: HT و TH -> 2 مورد از 4\n  احتمال = 2/4 = 1/2",
      "misconception_hint": "نتایجی که می‌خواهید و تمام نتایجی که ممکن است رخ دهند را بشمارید، سپس کسر را ساده کنید.",
      "key_points": [
        "احتمال = مطلوب بر کل",
        "مقادیر بین 0 و 1 هستند",
        "کسر را ساده کنید"
      ],
      "questions": {
        "qvr_math-probability-single-die-1": {
          "prompt": "یک تاس منصفه شش‌وجهی یک بار پرتاب می‌شود. احتمال آوردن عدد 4 چقدر است؟",
          "expected_answer": "1/6",
          "options": [
            "1/6",
            "1/4",
            "1/3",
            "4/6"
          ]
        },
        "qvr_math-probability-two-coins-1": {
          "prompt": "دو سکه منصفه پرتاب می‌شوند. احتمال اینکه دقیقاً یک شیر بیاید چقدر است؟",
          "expected_answer": "1/2",
          "options": [
            "1/2",
            "1/4",
            "3/4",
            "2/3"
          ]
        },
        "qvr_math-probability-complement-1": {
          "prompt": "احتمال بارش باران برای فردا 0.3 است. احتمال اینکه باران نبارد چقدر است؟",
          "expected_answer": "0.7"
        }
      }
    }
  }
};
