import type { FaOverlay } from './overlay.js';

/** Machine-translated by scripts/translate-content.mts and scorer-checked. */
export const overlay: FaOverlay = {
  "domain_slug": "web-development",
  "units": {
    "unt_web-development-how-the-web-works": "وب چگونه کار می‌کند",
    "unt_web-development-html": "HTML: ساختار و معنا",
    "unt_web-development-css": "CSS: استایل و چیدمان (layout)",
    "unt_web-development-javascript-basics": "JavaScript: تعاملی کردن صفحات",
    "unt_web-development-async-apis": "کد ناهمگام (asynchronous code) و فراخوانی APIها",
    "unt_web-development-accessibility-performance": "دسترسی‌پذیری (accessibility) و عملکرد (performance)",
    "unt_web-development-frameworks-deployment": "فریم‌ورک‌ها (frameworks)، ابزارها و استقرار (deployment)"
  },
  "skills": {
    "skl_web-development-how-the-web-works": {
      "label": "وب چگونه کار می‌کند",
      "explanation": "وقتی شما یک آدرس وب را باز می‌کنید، مرورگر (browser) ابتدا از DNS می‌خواهد تا نام دامنه (domain name) را به یک آدرس IP تبدیل کند. سپس یک درخواست HTTP (HTTP request) به سرور (server) در آن آدرس ارسال می‌کند، برای مثال یک درخواست GET برای یک صفحه. سرور با یک کد وضعیت (status code)، هدرها (headers) و یک بدنه (body) که معمولاً HTML است، پاسخ می‌دهد. مرورگر HTML را می‌خواند، CSS، جاوااسکریپت (JavaScript) و تصاویری را که در آن ذکر شده درخواست می‌کند و صفحه را رندر (render) می‌کند. کدهای وضعیت بر اساس معنا گروه‌بندی می‌شوند: 2xx موفقیت، 3xx تغییر مسیر (redirect)، 4xx خطای کاربر (client)، و 5xx خطای سرور. پروتکل HTTPS در واقع HTTP است که در رمزنگاری (encryption) قرار گرفته تا دیگران نتوانند ترافیک را بخوانند یا تغییر دهند.",
      "worked_example": "تایپ کردن example.com باعث می‌شود مرورگر از DNS آدرس بخواهد، درخواست GET / را به آن سرور ارسال کند، پاسخ 200 را همراه با HTML دریافت کند و سپس استایل‌شیت (stylesheet) و تصاویری را که HTML به آن‌ها لینک داده است، فراخوانی کند.",
      "misconception_hint": "نام، درخواست، پاسخ، رندر.",
      "key_points": [
        "DNS نام‌ها را به آدرس‌ها تبدیل می‌کند",
        "درخواست و پاسخ HTTP",
        "کدهای وضعیت: 2xx, 3xx, 4xx, 5xx",
        "HTTPS ترافیک را رمزنگاری می‌کند"
      ],
      "questions": {
        "qvr_web-development-how-the-web-works-1-1": {
          "prompt": "کدام سیستم نام دامنه را به یک آدرس IP ترجمه می‌کند؟ (یک کلمه)",
          "expected_answer": "DNS"
        },
        "qvr_web-development-how-the-web-works-2-1": {
          "prompt": "مرورگرها برای درخواست صفحات از کدام پروتکل (protocol) استفاده می‌کنند؟ (یک کلمه)",
          "expected_answer": "HTTP"
        },
        "qvr_web-development-how-the-web-works-3-1": {
          "prompt": "کد وضعیت 404 به چه معناست؟",
          "expected_answer": "صفحه یافت نشد",
          "options": [
            "سرور کرش کرد",
            "درخواست موفق بود",
            "صفحه برای همیشه منتقل شد",
            "صفحه یافت نشد"
          ]
        },
        "qvr_web-development-how-the-web-works-4-1": {
          "prompt": "کد وضعیت 5xx نشان‌دهنده چیست؟",
          "expected_answer": "خطای سرور",
          "options": [
            "خطای سرور",
            "اشتباه کاربر",
            "تغییر مسیر",
            "موفقیت"
          ]
        },
        "qvr_web-development-how-the-web-works-5-1": {
          "prompt": "HTTPS چه چیزی به HTTP اضافه می‌کند؟",
          "expected_answer": "رمزنگاری ترافیک",
          "options": [
            "سرورهای سریع‌تر",
            "رمزنگاری ترافیک",
            "میزبانی رایگان",
            "صفحات بزرگ‌تر"
          ]
        }
      }
    },
    "skl_web-development-html": {
      "label": "HTML",
      "explanation": "HTML ساختار و معنای یک صفحه را با استفاده از المان‌هایی (elements) که به صورت تگ (tags) نوشته می‌شوند، توصیف می‌کند. عناوین h1 تا h6 چارچوب صفحه را مشخص می‌کنند، p برای پاراگراف‌هاست، a لینک‌ها را می‌سازد، img تصاویر را نمایش می‌دهد و برای افرادی که نمی‌توانند تصویر را ببینند به متن جایگزین (alt text) نیاز دارد، و ul به همراه li لیست‌ها را ایجاد می‌کنند. المان‌های معنایی (semantic elements) مانند header، nav، main، section و footer مشخص می‌کنند که هر ناحیه چیست، که این امر به موتورهای جستجو و صفحه‌خوان‌ها (screen readers) کمک می‌کند. برای عملیات‌ها از button و برای پیمایش (navigation) از لینک استفاده کنید. فرم‌ها ورودی‌ها را با المان‌های label که به فیلدهای input متصل هستند جمع‌آوری می‌کنند تا با کلیک کردن یا شنیدن برچسب، کاربر به فیلد مربوطه دسترسی پیدا کند. پیش از استفاده از divهای عمومی، از المان‌های واقعی استفاده کنید.",
      "worked_example": "یک صفحه دارای یک header با یک nav شامل لینک‌ها، یک main با یک h1 و چندین section، و یک footer است. یک فرم ثبت‌نام از label for=\"email\" به همراه یک input از نوع email استفاده می‌کند.",
      "misconception_hint": "المان‌ ای را انتخاب کنید که ماهیت محتوا را بیان می‌کند.",
      "key_points": [
        "یک h1، عناوین مرتب شده",
        "نشانه‌های معنایی: header، nav، main، footer",
        "img نیاز به alt text دارد",
        "برچسب‌گذاری (label) برای هر فیلد فرم"
      ],
      "questions": {
        "qvr_web-development-html-1-1": {
          "prompt": "کدام ویژگی (attribute) یک توصیف متنی برای تصاویر جهت استفاده در صفحه‌خوان‌ها فراهم می‌کند؟ (یک کلمه)",
          "expected_answer": "alt"
        },
        "qvr_web-development-html-2-1": {
          "prompt": "کدام المان باید لینک‌های پیمایش اصلی را در بر بگیرد؟ (یک کلمه)",
          "expected_answer": "nav"
        },
        "qvr_web-development-html-3-1": {
          "prompt": "برای یک عملیات مانند ارسال (submitting) باید از کدام المان استفاده کنید؟",
          "expected_answer": "button",
          "options": [
            "button",
            "div",
            "span",
            "img"
          ]
        },
        "qvr_web-development-html-4-1": {
          "prompt": "چرا باید یک label را به یک input متصل کرد؟",
          "expected_answer": "دسترسی‌پذیری نام فیلد",
          "options": [
            "برای رنگی کردن فیلد",
            "دسترسی‌پذیری نام فیلد",
            "برای مخفی کردن فیلد",
            "برای افزایش سرعت سرور"
          ]
        },
        "qvr_web-development-html-5-1": {
          "prompt": "چرا المان‌های معنایی (semantic elements) به divهای عمومی ترجیح داده می‌شوند؟",
          "expected_answer": "توصیف معنا برای مرورگرها و ابزارهای کمکی",
          "options": [
            "همیشه کوتاه‌تر هستند",
            "رنگ‌ها را تغییر می‌دهند",
            "توصیف معنا برای مرورگرها و ابزارهای کمکی",
            "استفاده از div مجاز نیست"
          ]
        }
      }
    },
    "skl_web-development-css": {
      "label": "CSS",
      "explanation": "CSS نحوه نمایش HTML را کنترل می‌کند. یک قانون شامل یک انتخاب‌گر (selector) است که عناصر را انتخاب می‌کند و اعلان‌هایی (declarations) که ویژگی‌ها (properties) را تعیین می‌کنند. هر عنصر یک جعبه است که از محتوا (content)، فاصله داخلی (padding)، حاشیه (border) و فاصله خارجی (margin) تشکیل شده است. Flexbox آیتم‌ها را در یک جهت قرار داده و تراز و فاصله‌گذاری را مدیریت می‌کند؛ grid ردیف‌ها و ستون‌ها را به‌طور هم‌زمان سازماندهی می‌کند. وقتی دو قانون با هم تداخل دارند، تخصصی بودن (specificity) و ترتیب آن‌ها تصمیم‌گیرنده است: یک id بر class برتری دارد و یک class بر یک عنصر (element) برتری دارد، و در صورت برابر بودن وزن، قانون بعدی پیروز می‌شود. از واحدهای نسبی (relative units) مانند rem و درصدها استفاده کنید تا متن و چیدمان سازگار شوند، و از پرس‌وجوهای رسانه‌ای (media queries) برای تغییر چیدمان در صفحات کوچک استفاده کنید. برای استایل‌دهی، استفاده از classها را به idها ترجیح دهید.",
      "worked_example": "یک لیست کارت‌ها از display grid با repeat(auto-fit, minmax(16rem, 1fr)) استفاده می‌کند تا در دسکتاپ سه ستون و در گوشی یک ستون نمایش دهد و برای فاصله‌گذاری از gap استفاده کند.",
      "misconception_hint": "به صورت جعبه‌ای فکر کنید؛ برای ردیف‌ها از flexbox و برای صفحات از grid استفاده کنید.",
      "key_points": [
        "انتخاب‌گر به علاوه اعلان‌ها",
        "مدل جعبه‌ای (box model): محتوا، padding، border، margin",
        "flexbox و grid برای چیدمان",
        "واحدهای نسبی و media queries"
      ],
      "questions": {
        "qvr_web-development-css-1-1": {
          "prompt": "کدام بخش از مدل جعبه‌ای بین محتوا و حاشیه قرار دارد؟ (یک کلمه)",
          "expected_answer": "padding"
        },
        "qvr_web-development-css-2-1": {
          "prompt": "کدام سیستم چیدمان CSS آیتم‌ها را به‌طور هم‌زمان در ردیف‌ها و ستون‌ها سازماندهی می‌کند؟ (یک کلمه)",
          "expected_answer": "grid"
        },
        "qvr_web-development-css-3-1": {
          "prompt": "کدام واحد با اندازه فونت کاربر سازگار می‌شود؟",
          "expected_answer": "rem",
          "options": [
            "تعداد پیکسل ثابت",
            "rem",
            "سانتی‌متر چاپی",
            "کد hex"
          ]
        },
        "qvr_web-development-css-4-1": {
          "prompt": "وقتی دو قانون تداخل دارند، کدام یک پیروز می‌شود؟",
          "expected_answer": "مورد تخصصی‌تر",
          "options": [
            "مورد کوتاه‌تر",
            "همیشه مورد اول",
            "مورد تخصصی‌تر",
            "یک مورد تصادفی"
          ]
        },
        "qvr_web-development-css-5-1": {
          "prompt": "media query برای چه کاری استفاده می‌شود؟",
          "expected_answer": "تغییر استایل بر اساس صفحه",
          "options": [
            "بارگذاری تصاویر",
            "دریافت داده‌ها",
            "ارسال ایمیل",
            "تغییر استایل بر اساس صفحه"
          ]
        }
      }
    },
    "skl_web-development-javascript-basics": {
      "label": "JavaScript",
      "explanation": "جاوا اسکریپت (JavaScript) زبان برنامه‌نویسی مرورگر است. این زبان صفحه را از طریق DOM، یعنی درختی از المان‌ها که مرورگر از روی HTML می‌سازد، می‌خواند و تغییر می‌دهد. شما یک المان را با document.querySelector انتخاب می‌کنید، یک شنونده رویداد (event listener) مانند click را به آن متصل می‌کنید و در تابع مدیریت‌کننده (handler)، متن، کلاس‌ها یا ویژگی‌ها (attributes) را تغییر می‌دهید. متغیرها را به‌طور پیش‌فرض با const و در صورتی که مقدار باید تغییر کند با let تعریف کنید. توابع (functions)، آرایه‌ها (arrays) و اشیاء (objects) مانند سایر زبان‌ها عمل می‌کنند. برای جلوگیری از تبدیل نوع (type conversion) غیرمنتظره، از سه علامت مساوی برای مقایسه استفاده کنید. تا حد امکان اسکریپت‌ها را خارج از HTML قرار دهید و آن‌ها را به‌گونه‌ای بارگذاری کنید که مانع از رندر شدن صفحه نشوند.",
      "worked_example": "یک دکمه با id \"save\" یک شنونده کلیک دریافت می‌کند که متن یک المان وضعیت (status) را به \"Saved\" تغییر می‌دهد. اسکریپت هر دو المان را با querySelector پیدا کرده و status.textContent را به‌روزرسانی می‌کند.",
      "misconception_hint": "انتخاب کنید، گوش دهید، به‌روزرسانی کنید.",
      "key_points": [
        "DOM همان صفحه به صورت اشیاء (objects) است",
        "استفاده از querySelector و addEventListener",
        "به‌طور پیش‌فرض const و در صورت تغییر let",
        "مقایسه با سه علامت مساوی"
      ],
      "questions": {
        "qvr_web-development-javascript-basics-1-1": {
          "prompt": "درخت المان‌های صفحه در مرورگر که اسکریپت‌ها می‌توانند آن را تغییر دهند چه نامیده می‌شود؟ (یک کلمه)",
          "expected_answer": "DOM"
        },
        "qvr_web-development-javascript-basics-2-1": {
          "prompt": "کدام متد یک مدیریت‌کننده را به یک کلیک یا رویداد دیگر متصل می‌کند؟ (یک کلمه)",
          "expected_answer": "addEventListener"
        },
        "qvr_web-development-javascript-basics-3-1": {
          "prompt": "برای متغیری که تغییر نمی‌کند، به‌طور پیش‌فرض از کدام کلمه کلیدی باید استفاده کنید؟",
          "expected_answer": "const",
          "options": [
            "var",
            "int",
            "const",
            "global"
          ]
        },
        "qvr_web-development-javascript-basics-4-1": {
          "prompt": "کدام عملگر مقدار و نوع را بدون تبدیل مقایسه می‌کند؟",
          "expected_answer": "سه علامت مساوی",
          "options": [
            "یک علامت مساوی",
            "دو فلش",
            "یک دو نقطه",
            "سه علامت مساوی"
          ]
        },
        "qvr_web-development-javascript-basics-5-1": {
          "prompt": "کدام فراخوانی یک المان را توسط یک انتخابگر CSS پیدا می‌کند؟",
          "expected_answer": "document.querySelector",
          "options": [
            "document.querySelector",
            "window.alertAll",
            "page.getRoot",
            "console.sleep"
          ]
        }
      }
    },
    "skl_web-development-async-apis": {
      "label": "Async و APIها",
      "explanation": "درخواست‌های شبکه زمان‌بر هستند، بنابراین جاوااسکریپت منتظر نمی‌ماند؛ بلکه به مسیر خود ادامه می‌دهد و نتیجه را بعداً مدیریت می‌کند. یک پرومیس (promise) نماینده مقداری است که در آینده می‌رسد. تابع (function) fetch یک پرومیس برای پاسخ (response) برمی‌گرداند. با توابع async، شما کلمه await را قبل از یک پرومیس می‌نویسید تا آن تابع متوقف شود تا زمانی که نتیجه آماده شود، که این باعث می‌شود کد مانند کدهای معمولی خوانده شود. پاسخ باید بررسی شود: fetch تنها در صورت شکست شبکه رد (reject) می‌شود، بنابراین برای وضعیت‌های 4xx و 5xx باید response.ok را تست کنید. بدنه را با response.json تبدیل کنید. فراخوانی را در بلوک‌های try و catch قرار دهید و پیامی مفید به کاربر نشان دهید. هنگام انتظار، یک وضعیت در حال بارگذاری (loading state) را نمایش دهید.",
      "worked_example": "const response = await fetch(\"/api/courses\"); if (!response.ok) throw new Error(\"failed\"); const courses = await response.json(); سپس لیست را رندر کنید و در بلوک catch پیامی برای تلاش مجدد نمایش دهید.",
      "misconception_hint": "response.ok را بررسی کنید؛ موفقیت‌آمیز بودن را فرض نکنید.",
      "key_points": [
        "یک پرومیس (promise) مقداری است که بعداً می‌رسد",
        "await اجرای کد را در یک تابع async متوقف می‌کند",
        "fetch در پاسخ‌های 404 یا 500 رد (reject) نمی‌شود",
        "وضعیت‌های بارگذاری و خطا را مدیریت کنید"
      ],
      "questions": {
        "qvr_web-development-async-apis-1-1": {
          "prompt": "به شیئی که نماینده مقداری است که بعداً می‌رسد چه می‌گویند؟ (یک کلمه)",
          "expected_answer": "promise"
        },
        "qvr_web-development-async-apis-2-1": {
          "prompt": "کدام تابع در مرورگر یک درخواست شبکه ایجاد می‌کند؟ (یک کلمه)",
          "expected_answer": "fetch"
        },
        "qvr_web-development-async-apis-3-1": {
          "prompt": "آیا fetch در پاسخ 404 پرومیس خود را رد (reject) می‌کند؟",
          "expected_answer": "no, you must check response.ok",
          "options": [
            "بله همیشه",
            "فقط در 500",
            "فقط برای تصاویر",
            "no, you must check response.ok"
          ]
        },
        "qvr_web-development-async-apis-4-1": {
          "prompt": "await چه کاری انجام می‌دهد؟",
          "expected_answer": "منتظر پرومیس در تابع async می‌ماند",
          "options": [
            "منتظر پرومیس در تابع async می‌ماند",
            "پرومیس را حذف می‌کند",
            "یک سرور جدید می‌سازد",
            "صفحه را می‌بندد"
          ]
        },
        "qvr_web-development-async-apis-5-1": {
          "prompt": "چرا باید وضعیت بارگذاری (loading state) را نمایش داد؟",
          "expected_answer": "تا کاربر بداند اتفاقی در حال رخ دادن است",
          "options": [
            "برای کند کردن درخواست",
            "تا کاربر بداند اتفاقی در حال رخ دادن است",
            "برای پنهان کردن خطاها",
            "برای اجتناب از HTML"
          ]
        }
      }
    },
    "skl_web-development-accessibility-performance": {
      "label": "دسترسی‌پذیری و عملکرد",
      "explanation": "یک صفحه دسترس‌پذیر (accessible) برای افرادی که از صفحه‌کلید، صفحه‌خوان (screen reader)، زوم یا دارای بینایی ضعیف هستند، کاربرد دارد. هر المان تعاملی باید با صفحه‌کلید قابل دسترسی و استفاده باشد و دارای یک خط دورِ تمرکز (focus outline) قابل مشاهده باشد. متن باید کنتراست (contrast) کافی نسبت به پس‌زمینه داشته باشد و اطلاعات هرگز نباید تنها به رنگ وابسته باشند. تصاویر به متن جایگزین (alt text) و فیلدهای فرم به برچسب (label) نیاز دارند. عملکرد (performance) نیز اهمیت دارد: بزرگ‌ترین هزینه‌ها مربوط به تصاویر حجیم، جاوااسکریپت (JavaScript) بیش از حد و درخواست‌های مسدودکننده (blocking requests) است. تصاویر را فشرده و سایز کنید، اسکریپت‌ها را به صورت deferred بارگذاری کنید، فایل‌ها را کش (cache) کرده و حجم ارسالی را کاهش دهید. با ابزارهای واقعی مانند بازرسی Lighthouse و صفحه‌کلید خودتان تست کنید.",
      "worked_example": "شما با دکمه Tab در یک صفحه ثبت‌نام جابه‌جا می‌شوید و متوجه می‌شوید که منو قابل دسترسی نیست و دکمه هیچ خط دورِ تمرکزی ندارد. شما ساختار (markup) را اصلاح می‌کنید، یک استایل focus اضافه می‌کنید و یک تصویر اصلی (hero image) با حجم ۳ مگابایت را به ۲۰۰ کیلوبایت فشرده می‌کنید.",
      "misconception_hint": "صفحه را فقط با صفحه‌کلید امتحان کنید.",
      "key_points": [
        "همه چیز با صفحه‌کلید کار کند",
        "کنتراست کافی، عدم اتکای صرف به رنگ",
        "متن جایگزین و برچسب‌ها",
        "بهینه‌سازی تصاویر و اسکریپت‌ها"
      ],
      "questions": {
        "qvr_web-development-accessibility-performance-1-1": {
          "prompt": "علاوه بر ماوس، هر کنترل باید با کدام روش ورودی کار کند؟ (یک کلمه)",
          "expected_answer": "keyboard"
        },
        "qvr_web-development-accessibility-performance-2-1": {
          "prompt": "کدام ویژگی (attribute) متنی را برای کاربران صفحه‌خوان در تصاویر فراهم می‌کند؟ (یک کلمه)",
          "expected_answer": "alt"
        },
        "qvr_web-development-accessibility-performance-3-1": {
          "prompt": "کدام مورد یکی از دلایل رایج کند شدن صفحات است؟",
          "expected_answer": "تصاویر حجیم",
          "options": [
            "تصاویر حجیم",
            "HTML کوتاه",
            "تگ‌های معنایی",
            "یک المان label"
          ]
        },
        "qvr_web-development-accessibility-performance-4-1": {
          "prompt": "چرا اطلاعات نباید تنها به رنگ وابسته باشند؟",
          "expected_answer": "برخی کاربران نمی‌توانند رنگ‌ها را تشخیص دهند",
          "options": [
            "رنگ مجاز نیست",
            "برخی کاربران نمی‌توانند رنگ‌ها را تشخیص دهند",
            "باعث کند شدن صفحه می‌شود",
            "مرورگرها رنگ را نادیده می‌گیرند"
          ]
        },
        "qvr_web-development-accessibility-performance-5-1": {
          "prompt": "چگونه می‌توانید دسترسی‌پذیری پایه را سریعاً خودتان تست کنید؟",
          "expected_answer": "استفاده از صفحه فقط با صفحه‌کلید",
          "options": [
            "خواندن فایل CSS",
            "زوم به عقب",
            "استفاده از صفحه فقط با صفحه‌کلید",
            "بستن تب"
          ]
        }
      }
    },
    "skl_web-development-frameworks-deployment": {
      "label": "فریم‌ورک‌ها و استقرار",
      "explanation": "با رشد صفحات، نوشتن همه چیز به صورت دستی دشوار می‌شود. یک فریم‌ورک (framework) مانند React به شما کامپوننت‌های (components) قابل استفاده مجددی می‌دهد که صفحه را برای یک وضعیت (state) خاص توصیف کرده و هنگام تغییر وضعیت، آن را به‌روزرسانی می‌کنند. ابتدا مبانی HTML، CSS و JavaScript را بیاموزید؛ فریم‌ورک‌ها بر پایه آن‌ها ساخته شده‌اند. پروژه‌های مدرن از یک مدیریت‌کننده بسته (package manager) برای نصب کتابخانه‌ها و یک ابزار ساخت (build tool) برای بسته‌بندی (bundle) و کوچک‌سازی (minify) کد برای مرورگر استفاده می‌کنند. کدها را در کنترل نسخه (version control) نگه دارید. برای فعال شدن سایت، آن را build کنید، به یک میزبان (host) آپلود نمایید، دامنه (domain) خود را به آن متصل کرده و آن را از طریق HTTPS ارائه دهید. این فرآیند را با یک خط لوله (pipeline) که پیش از هر انتشار، تست‌ها را اجرا می‌کند، خودکار کنید.",
      "worked_example": "شما کد را در شاخه (branch) اصلی push می‌کنید. یک pipeline بسته‌ها را نصب می‌کند، تست‌ها را اجرا می‌کند، سایت را build کرده و فایل‌ها را به میزبان منتقل می‌کند تا از طریق HTTPS روی دامنه شما ارائه شوند.",
      "misconception_hint": "ابتدا مبانی، سپس فریم‌ورک و در نهایت اتوماسیون.",
      "key_points": [
        "کامپوننت‌ها صفحه را برای یک وضعیت توصیف می‌کنند",
        "مدیریت‌کننده بسته و ابزار ساخت",
        "ساخت، میزبان، دامنه، HTTPS",
        "خودکارسازی تست‌ها و استقرار"
      ],
      "questions": {
        "qvr_web-development-frameworks-deployment-1-1": {
          "prompt": "فریم‌ورک‌هایی مانند React به قطعات قابل استفاده مجدد در رابط کاربری چه می‌گویند؟ (یک کلمه)",
          "expected_answer": "components"
        },
        "qvr_web-development-frameworks-deployment-2-1": {
          "prompt": "کدام ابزار کتابخانه‌های مورد نیاز پروژه شما را نصب می‌کند؟ (دو کلمه)",
          "expected_answer": "package manager"
        },
        "qvr_web-development-frameworks-deployment-3-1": {
          "prompt": "قبل از یادگیری یک فریم‌ورک، چه چیزهایی را باید بیاموزید؟",
          "expected_answer": "HTML, CSS and JavaScript",
          "options": [
            "فقط فریم‌ورک",
            "HTML, CSS and JavaScript",
            "هیچ چیز",
            "جزئیات داخلی پایگاه داده"
          ]
        },
        "qvr_web-development-frameworks-deployment-4-1": {
          "prompt": "یک مرحله ساخت (build step) معمولاً چه کاری انجام می‌دهد؟",
          "expected_answer": "bundles and minifies code for the browser",
          "options": [
            "محتوا را می‌نویسد",
            "دامنه می‌خرد",
            "bundles and minifies code for the browser",
            "تست‌ها را حذف می‌کند"
          ]
        },
        "qvr_web-development-frameworks-deployment-5-1": {
          "prompt": "چرا باید در یک خط لوله استقرار (deployment pipeline) تست‌ها را اجرا کرد؟",
          "expected_answer": "to stop broken code reaching users",
          "options": [
            "برای کند کردن انتشار",
            "برای پنهان کردن باگ‌ها",
            "برای تغییر نام فایل‌ها",
            "to stop broken code reaching users"
          ]
        }
      }
    }
  }
};
