/**
 * The academy: 20 professional courses, each grounded in an official or openly licensed
 * source ("dataset"). Sources are fetched into git-ignored data/academy/<course>/ by
 * scripts/academy/fetch.mts; lessons are written from retrieved passages, never from memory.
 */
export interface CourseSource {
  readonly repo: string;
  /** Sparse-checkout paths inside the repo. */
  readonly paths: readonly string[];
  readonly license: string;
  /** Base URL for citing a file: `${web}/${path}`. */
  readonly web: string;
  /** Files whose path contains any of these strings are left out (sample data, scripts: not teaching text). */
  readonly exclude?: readonly string[];
}

export interface AcademyCourse {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly sources: readonly CourseSource[];
}

const gh = (repo: string, branch = 'main'): string => `https://github.com/${repo}/blob/${branch}`;

export const ACADEMY_CATALOG: readonly AcademyCourse[] = [
  {
    id: 'ai-agents',
    title: 'AI Agent: طراحی و ساخت عامل‌های هوشمند',
    summary: 'از الگوهای پایه تا چندعاملی، ابزار، حافظه، MCP و استقرار؛ بر پایه‌ی دوره‌های رسمی Microsoft و Hugging Face.',
    sources: [
      { repo: 'microsoft/ai-agents-for-beginners', paths: ['0*', '1*'], license: 'MIT', web: gh('microsoft/ai-agents-for-beginners') },
      { repo: 'huggingface/agents-course', paths: ['units/en'], license: 'Apache-2.0', web: gh('huggingface/agents-course') },
      { repo: 'modelcontextprotocol/modelcontextprotocol', paths: ['docs/docs'], license: 'MIT', web: gh('modelcontextprotocol/modelcontextprotocol') },
    ],
  },
  {
    id: 'llm-prompting',
    title: 'LLM و مهندسی پرامپت',
    summary: 'مدل‌های زبانی از درون، و نوشتن پرامپت‌هایی که هر بار جواب دقیق می‌دهند.',
    sources: [
      { repo: 'microsoft/generative-ai-for-beginners', paths: ['0*', '1*'], license: 'MIT', web: gh('microsoft/generative-ai-for-beginners') },
      { repo: 'dair-ai/Prompt-Engineering-Guide', paths: ['pages/introduction', 'pages/techniques', 'pages/risks'], license: 'MIT', web: gh('dair-ai/Prompt-Engineering-Guide') },
    ],
  },
  {
    id: 'rag',
    title: 'RAG و Embedding',
    summary: 'ساخت سیستم‌هایی که از روی داده‌ی خودت جواب می‌دهند: بردارسازی، جست‌وجو، ارزیابی.',
    sources: [
      { repo: 'run-llama/llama_index', paths: ['docs/src/content/docs/framework/understanding', 'docs/src/content/docs/framework/optimizing', 'docs/src/content/docs/framework/module_guides/indexing', 'docs/src/content/docs/framework/module_guides/storing', 'docs/src/content/docs/framework/module_guides/querying', 'docs/src/content/docs/framework/module_guides/evaluating'], license: 'MIT', web: gh('run-llama/llama_index') },
      { repo: 'microsoft/generative-ai-for-beginners', paths: ['15-rag-and-vector-databases', '08-building-search-applications'], license: 'MIT', web: gh('microsoft/generative-ai-for-beginners') },
    ],
  },
  {
    id: 'ml-foundations',
    title: 'مبانی هوش مصنوعی و یادگیری ماشین',
    summary: 'یادگیری ماشین عملی: داده، مدل، ارزیابی، شبکه‌ی عصبی و ترنسفورمر.',
    sources: [
      { repo: 'microsoft/ML-For-Beginners', paths: ['1-Introduction', '2-Regression', '4-Classification', '5-Clustering'], license: 'MIT', web: gh('microsoft/ML-For-Beginners') },
      { repo: 'huggingface/course', paths: ['chapters/en/chapter1', 'chapters/en/chapter2'], license: 'Apache-2.0', web: gh('huggingface/course') },
    ],
  },
  {
    id: 'python',
    title: 'پایتون از صفر تا حرفه‌ای',
    summary: 'زبان پایتون کامل و دقیق، بر پایه‌ی آموزش رسمی Python.',
    sources: [{ repo: 'python/cpython', paths: ['Doc/tutorial', 'Doc/howto/functional.rst', 'Doc/howto/logging.rst'], license: 'PSF', web: gh('python/cpython') }],
  },
  {
    id: 'programming-foundations',
    title: 'مبانی برنامه‌نویسی و تفکر الگوریتمی',
    summary: 'فکر کردن مثل یک برنامه‌نویس: حل مسئله، منطق، دیباگ و ابزارها.',
    sources: [{ repo: 'TheOdinProject/curriculum', paths: ['foundations'], license: 'CC-BY-NC-SA-4.0', web: gh('TheOdinProject/curriculum') }],
  },
  {
    id: 'dsa',
    title: 'ساختار داده و الگوریتم',
    summary: 'آرایه تا گراف، مرتب‌سازی تا برنامه‌ریزی پویا، با تحلیل پیچیدگی.',
    sources: [{ repo: 'trekhleb/javascript-algorithms', paths: ['src/data-structures', 'src/algorithms'], license: 'MIT', web: gh('trekhleb/javascript-algorithms', 'master') }],
  },
  {
    id: 'algorithmic-thinking',
    title: 'تفکر الگوریتمی پیشرفته (cp-algorithms)',
    summary: 'الگوریتم‌های سخت و راه فکر کردن به مسئله: گراف، برنامه‌ریزی پویا، رشته‌ها، ساختارهای داده‌ی پیشرفته، ترکیبیات و نظریه‌ی بازی‌ها.',
    sources: [
      {
        repo: 'cp-algorithms/cp-algorithms',
        paths: ['src'],
        license: 'CC-BY-SA-4.0',
        web: gh('cp-algorithms/cp-algorithms'),
        exclude: [
          '/src/geometry/',
          '/src/num_methods/',
          '/src/overrides/',
          '/src/javascript/',
          '/src/stylesheets/',
          '/src/index_body/',
          '/src/code_of_conduct',
          '/src/contrib.md',
          '/src/navigation.md',
          '/src/preview.md',
          '/src/tags.md',
          '/src/index.md',
        ],
      },
    ],
  },
  {
    id: 'git',
    title: 'Git و ابزار توسعه‌ی حرفه‌ای',
    summary: 'Git از درون، شاخه‌ها، کار تیمی و گردش‌کار حرفه‌ای.',
    sources: [{ repo: 'progit/progit2', paths: ['book'], license: 'CC-BY-NC-SA-3.0', web: gh('progit/progit2') }],
  },
  {
    id: 'html-css',
    title: 'HTML و CSS حرفه‌ای',
    summary: 'ساختار معنایی، چیدمان مدرن با Flexbox و Grid، طراحی واکنش‌گرا و دسترس‌پذیری.',
    sources: [{ repo: 'mdn/content', paths: ['files/en-us/learn_web_development/core/structuring_content', 'files/en-us/learn_web_development/core/styling_basics', 'files/en-us/learn_web_development/core/css_layout'], license: 'CC-BY-SA-2.5', web: gh('mdn/content') }],
  },
  {
    id: 'javascript',
    title: 'JavaScript کامل',
    summary: 'زبان وب از پایه تا async، کلوژر، پروتوتایپ و الگوهای حرفه‌ای.',
    sources: [{ repo: 'javascript-tutorial/en.javascript.info', paths: ['1-js'], license: 'CC-BY-NC-SA-4.0', web: gh('javascript-tutorial/en.javascript.info', 'master') }],
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    summary: 'نوع‌دهی حرفه‌ای برای کد بزرگ و بی‌خطا.',
    sources: [{ repo: 'microsoft/TypeScript-Website', paths: ['packages/documentation/copy/en/handbook-v2'], license: 'MIT', web: gh('microsoft/TypeScript-Website', 'v2') }],
  },
  {
    id: 'react',
    title: 'React و فرانت‌اند مدرن',
    summary: 'کامپوننت، state، افکت، الگوهای حرفه‌ای و معماری اپ React.',
    sources: [{ repo: 'reactjs/react.dev', paths: ['src/content/learn'], license: 'CC-BY-4.0', web: gh('reactjs/react.dev') }],
  },
  {
    id: 'ui-ux',
    title: 'UI/UX و طراحی رابط کاربری',
    summary: 'اصول طراحی، تجربه‌ی کاربر، سیستم طراحی و دسترس‌پذیری.',
    sources: [
      { repo: 'w3c/wai-website', paths: ['pages/fundamentals', 'pages/design-develop', 'pages/tips'], license: 'W3C', web: gh('w3c/wai-website') },
      { repo: 'material-components/material-web', paths: ['docs'], license: 'Apache-2.0', web: gh('material-components/material-web') },
    ],
  },
  {
    id: 'fastapi',
    title: 'بک‌اند با پایتون (FastAPI)',
    summary: 'ساخت API حرفه‌ای: مسیرها، اعتبارسنجی، پایگاه داده، امنیت و تست.',
    sources: [{ repo: 'fastapi/fastapi', paths: ['docs/en/docs/tutorial', 'docs/en/docs/advanced'], license: 'MIT', web: gh('fastapi/fastapi', 'master') }],
  },
  {
    id: 'nodejs',
    title: 'Node.js و بک‌اند جاوااسکریپت',
    summary: 'رویدادمحور، ماژول‌ها، فایل، شبکه، کارایی و امنیت در Node.',
    sources: [{ repo: 'nodejs/node', paths: ['doc/api/events.md', 'doc/api/stream.md', 'doc/api/fs.md', 'doc/api/http.md', 'doc/api/process.md', 'doc/api/modules.md', 'doc/api/esm.md', 'doc/api/worker_threads.md', 'doc/api/child_process.md', 'doc/api/buffer.md', 'doc/api/timers.md', 'doc/api/errors.md', 'doc/api/test.md', 'doc/api/path.md', 'doc/api/url.md', 'doc/api/crypto.md'], license: 'MIT', web: gh('nodejs/node') }],
  },
  {
    id: 'sql',
    title: 'پایگاه داده و SQL',
    summary: 'مدل‌سازی داده، کوئری حرفه‌ای، ایندکس، تراکنش و کارایی در PostgreSQL.',
    sources: [{ repo: 'postgres/postgres', paths: ['doc/src/sgml'], license: 'PostgreSQL', web: gh('postgres/postgres', 'master') }],
  },
  {
    id: 'api-security',
    title: 'طراحی API و امنیت وب',
    summary: 'طراحی API درست و امن: احراز هویت، مجوز، حملات رایج و دفاع.',
    sources: [
      { repo: 'OWASP/CheatSheetSeries', paths: ['cheatsheets'], license: 'CC-BY-SA-4.0', web: gh('OWASP/CheatSheetSeries', 'master') },
      { repo: 'OWASP/API-Security', paths: ['editions/2023/en'], license: 'CC-BY-SA-4.0', web: gh('OWASP/API-Security', 'master') },
    ],
  },
  {
    id: 'mobile',
    title: 'اپ موبایل با React Native و Expo',
    summary: 'ساخت اپ اندروید و iOS با یک کد: ناوبری، داده، ظاهر و انتشار.',
    sources: [
      { repo: 'facebook/react-native-website', paths: ['docs'], license: 'CC-BY-4.0', web: gh('facebook/react-native-website') },
      { repo: 'expo/expo', paths: ['docs/pages/tutorial', 'docs/pages/guides', 'docs/pages/router'], license: 'MIT', web: gh('expo/expo') },
    ],
  },
  {
    id: 'android-kotlin',
    title: 'اندروید با Kotlin',
    summary: 'زبان Kotlin و ساخت اپ اندروید نیتیو.',
    sources: [{ repo: 'JetBrains/kotlin-web-site', paths: ['docs/topics'], license: 'Apache-2.0', web: gh('JetBrains/kotlin-web-site', 'master') }],
  },
  {
    id: 'genai-apps',
    title: 'ساخت برنامه‌های هوش مصنوعی مولد (دوره‌ی Microsoft)',
    summary: 'دوره‌ی کامل ۲۲ درسی Microsoft: از مبانی مدل‌های زبانی و پرامپت تا ساخت برنامه‌ی متن، چت، جست‌وجو، تصویر، RAG، عامل، تنظیم دقیق و امنیت.',
    sources: [{ repo: 'microsoft/generative-ai-for-beginners', paths: ['0*', '1*', '2*'], license: 'MIT', web: gh('microsoft/generative-ai-for-beginners'), exclude: ['/data/', '/scripts/'] }],
  },
  {
    id: 'system-design',
    title: 'طراحی سیستم، Docker و استقرار',
    summary: 'مقیاس‌پذیری، کش، صف، پایگاه داده‌ی توزیع‌شده و استقرار با Docker.',
    sources: [
      { repo: 'donnemartin/system-design-primer', paths: ['README.md'], license: 'CC-BY-4.0', web: gh('donnemartin/system-design-primer', 'master') },
      { repo: 'docker/docs', paths: ['content/get-started', 'content/manuals/compose'], license: 'Apache-2.0', web: gh('docker/docs') },
    ],
  },
  {
    id: 'missing-semester',
    title: 'ابزارهای مهندس نرم‌افزار (The Missing Semester، MIT)',
    summary: 'دوره‌ی MIT: شل، ویرایشگر، کنترل نسخه، دیباگ، پروفایل و بقیه‌ی مهارت‌هایی که دوره‌های برنامه‌نویسی یاد نمی‌دهند.',
    sources: [{ repo: 'missing-semester/missing-semester', paths: ['_2026'], license: 'CC-BY-NC-SA-4.0', web: gh('missing-semester/missing-semester', 'master') }],
  },
  {
    id: 'security-101',
    title: 'مبانی امنیت سایبری (Security 101، Microsoft)',
    summary: 'دوره‌ی Microsoft: مفاهیم امنیت، مدیریت هویت، امنیت شبکه و عملیات امنیت بر پایه‌ی اعتماد صفر.',
    sources: [{ repo: 'microsoft/Security-101', paths: ['*.md'], license: 'CC0-1.0', web: gh('microsoft/Security-101'), exclude: ['README', 'AGENTS', 'CODE_OF_CONDUCT', 'SECURITY', 'SUPPORT', 'CONTRIBUTING'] }],
  },
  {
    id: 'data-science',
    title: 'علم داده برای مبتدیان (Microsoft)',
    summary: 'دوره‌ی ۲۰ درسی Microsoft: کار با داده، pandas، مصورسازی، چرخه‌ی عمر پروژه‌ی علم داده و ابر.',
    sources: [{ repo: 'microsoft/Data-Science-For-Beginners', paths: ['1-*', '2-*', '3-*', '4-*', '5-*', '6-*'], license: 'MIT', web: gh('microsoft/Data-Science-For-Beginners'), exclude: ['/translations/', '/quiz-app/', '/data/', '/R/', '/solution/', '/starter/', 'AGENTS'] }],
  },
  {
    id: 'kubernetes-hard-way',
    title: 'Kubernetes از پایه (Kubernetes the Hard Way)',
    summary: 'راه‌اندازی دستی یک کلاستر Kubernetes، قدم به قدم: گواهی‌ها، etcd، control plane و worker.',
    sources: [{ repo: 'kelseyhightower/kubernetes-the-hard-way', paths: ['docs'], license: 'Apache-2.0', web: gh('kelseyhightower/kubernetes-the-hard-way', 'master') }],
  },
  {
    id: 'ai-for-beginners',
    title: 'هوش مصنوعی برای مبتدیان (Microsoft)',
    summary: 'دوره‌ی ۲۴ درسی Microsoft: هوش مصنوعی نمادین، شبکه‌های عصبی، بینایی ماشین، پردازش زبان طبیعی و اخلاق.',
    sources: [{ repo: 'microsoft/AI-For-Beginners', paths: ['lessons'], license: 'MIT', web: gh('microsoft/AI-For-Beginners'), exclude: ['/translations/', '/sketchnotes/', '/X-Extras/', '/etc/'] }],
  },
  {
    id: 'deep-rl',
    title: 'یادگیری تقویتی عمیق (Hugging Face Deep RL)',
    summary: 'دوره‌ی Hugging Face: Q-learning، Deep Q، policy gradient، actor-critic، PPO و یادگیری چندعاملی.',
    sources: [{ repo: 'huggingface/deep-rl-class', paths: ['units/en'], license: 'Apache-2.0', web: gh('huggingface/deep-rl-class', 'main') }],
  },
  {
    id: 'rust-book',
    title: 'زبان برنامه‌نویسی Rust (کتاب رسمی)',
    summary: 'کتاب رسمی The Rust Programming Language: مالکیت، ساختارها، trait، همروندی و ساخت پروژه.',
    sources: [{ repo: 'rust-lang/book', paths: ['src'], license: 'MIT OR Apache-2.0', web: gh('rust-lang/book', 'main') }],
  },
  {
    id: 'mcp-for-beginners',
    title: 'پروتکل MCP برای مبتدیان (Microsoft)',
    summary: 'دوره‌ی Microsoft: مفاهیم MCP، امنیت، ساخت سرور و کلاینت، پیاده‌سازی عملی و بهترین روش‌ها.',
    sources: [{ repo: 'microsoft/mcp-for-beginners', paths: ['0*', '1*'], license: 'MIT', web: gh('microsoft/mcp-for-beginners', 'main'), exclude: ['/translations/', '/translated_images/'] }],
  },
  {
    id: 'deep-learning-d2l',
    title: 'یادگیری عمیق (Dive into Deep Learning)',
    summary: 'دوره‌ی D2L: از تنسور و رگرسیون تا CNN، ترنسفورمر و GAN، با کد PyTorch و ریاضیات گام‌به‌گام.',
    sources: [{ repo: 'd2l-ai/d2l-en', paths: ['chapter_*'], license: 'CC-BY-SA-4.0', web: gh('d2l-ai/d2l-en', 'master') }],
  },
  {
    id: 'project-design',
    title: 'طراحی پروژه از صفر تا صد: معماری، تصمیم‌ها و مستندسازی',
    summary: 'از نیازمندی تا معماری، ثبت تصمیم‌ها (ADR)، سند معماری (arc42)، الگوها و اصول طراحی، مستندات خوب، code review و استقرار.',
    sources: [
      {
        repo: 'arc42/arc42-template',
        paths: ['EN/adoc'],
        license: 'CC-BY-SA-4.0',
        web: gh('arc42/arc42-template'),
        exclude: ['/images/', 'about-arc42', 'config.adoc'],
      },
      {
        repo: 'arc42/docs.arc42.org-site',
        paths: ['_pages'],
        license: 'CC-BY-SA-4.0',
        web: gh('arc42/docs.arc42.org-site'),
        exclude: ['contact', 'imprint', 'examples.md', 'home.md', 'search', 'keywords'],
      },
      {
        repo: 'adr/adr.github.io',
        paths: ['_tabs', '_posts', 'index.md'],
        license: 'MIT',
        web: gh('adr/adr.github.io'),
      },
      {
        repo: 'evildmp/diataxis-documentation-framework',
        paths: ['source'],
        license: 'CC-BY-SA-4.0',
        web: gh('evildmp/diataxis-documentation-framework'),
        exclude: ['translation'],
      },
      {
        repo: 'google/eng-practices',
        paths: ['review'],
        license: 'CC-BY-3.0',
        web: gh('google/eng-practices', 'master'),
      },
      {
        repo: 'twelve-factor/twelve-factor',
        paths: ['content'],
        license: 'CC-BY-4.0',
        web: gh('twelve-factor/twelve-factor', 'next'),
      },
      {
        repo: 'MicrosoftDocs/architecture-center',
        paths: [
          'docs/guide/architecture-styles',
          'docs/guide/design-principles',
          'docs/guide/testing',
          'docs/guide/devops',
          'docs/guide/technology-choices',
          'docs/patterns',
          'docs/best-practices',
          'docs/antipatterns',
          'docs/microservices',
        ],
        license: 'CC-BY-4.0',
        web: gh('MicrosoftDocs/architecture-center'),
        exclude: ['/includes/', '/_images/', '/media/'],
      },
    ],
  },
  {
    id: "smol-course",
    title: "آموزش و تنظیم مدل‌های زبانی کوچک (Smol Course)",
    summary: "دوره‌ی Hugging Face: فاین‌تیون با دستور و ترجیح، ارزیابی، مدل‌های بینایی-زبان و بدون برچسب‌گذاری؛ با مدل‌های کوچک روی سخت‌افزار خودتان.",
    sources: [
      {
        "repo": "huggingface/smol-course",
        "paths": [
          "units/en"
        ],
        "license": "Apache-2.0",
        "web": "https://github.com/huggingface/smol-course/blob/main",
        "exclude": [
          "/images/"
        ]
      }
    ],
  },
];