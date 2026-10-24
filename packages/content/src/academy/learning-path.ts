/**
 * The recommended way through the academy: from the first program to building AI agents, in stages.
 *
 * A stage groups courses that belong together; inside a stage the courses are in the order to take them. A course is
 * `core` (the path does not make sense without it) or `optional` (a branch or a deeper look). The order respects the
 * prerequisite graph: `learning-path.test.ts` fails when a course comes before one of its hard prerequisites.
 */
export interface PathCourse {
  readonly id: string;
  readonly role: 'core' | 'optional';
  /** One line, in Persian: what this course gives you at this point of the path. */
  readonly why: string;
}

export interface PathStage {
  readonly id: string;
  readonly title: string;
  /** What you can do after this stage, in Persian. */
  readonly goal: string;
  /** When the whole stage can be skipped (Persian), if it can. */
  readonly skip_if?: string;
  readonly courses: readonly PathCourse[];
}

export const LEARNING_PATH: readonly PathStage[] = [
  {
    id: 'start',
    title: 'شروع: فکر کردن مثل برنامه‌نویس',
    goal: 'برنامه‌ی کوچک می‌نویسی، با ترمینال کار می‌کنی و کارت را با Git نگه می‌داری.',
    courses: [
      { id: 'programming-foundations', role: 'core', why: 'منطق، متغیر، شرط، حلقه و تابع؛ زبان‌به‌زبان فرق نمی‌کند.' },
      { id: 'missing-semester', role: 'core', why: 'ترمینال، ویرایشگر، اسکریپت‌نویسی و ابزارهایی که مدرسه یادت نمی‌دهد.' },
      { id: 'git', role: 'core', why: 'نسخه‌بندی و کار تیمی؛ از اینجا به بعد هر پروژه‌ات با Git است.' },
    ],
  },
  {
    id: 'python',
    title: 'پایتون: زبان اصلی مسیر',
    goal: 'پایتون را در حد نوشتن برنامه‌ی واقعی می‌دانی؛ پایه‌ی بک‌اند و هوش مصنوعی.',
    skip_if: 'اگر پایتون را خوب بلدی، فقط پرسش‌های تعیین سطح را بزن و رد شو.',
    courses: [{ id: 'python', role: 'core', why: 'زبان بک‌اند (FastAPI)، علم داده و تقریباً همه‌ی ابزارهای AI.' }],
  },
  {
    id: 'web',
    title: 'پایه‌ی وب',
    goal: 'صفحه‌ی وب می‌سازی و جاوااسکریپت را می‌فهمی.',
    courses: [
      { id: 'html-css', role: 'core', why: 'ساختار و ظاهر صفحه؛ زبان همه‌ی رابط‌های وب.' },
      { id: 'javascript', role: 'core', why: 'زبان مرورگر و پیش‌نیاز Node.js، React و ساختار داده در این پلتفرم.' },
    ],
  },
  {
    id: 'data-algorithms',
    title: 'داده و الگوریتم',
    goal: 'داده را درست ذخیره و جست‌وجو می‌کنی و پیچیدگی یک راه‌حل را می‌سنجی.',
    courses: [
      { id: 'dsa', role: 'core', why: 'آرایه تا گراف، مرتب‌سازی تا برنامه‌ریزی پویا، با تحلیل پیچیدگی.' },
      { id: 'algorithmic-thinking', role: 'optional', why: 'دوره‌ی سخت و مسئله‌محور: گراف، جریان، ساختارهای بازه‌ای، رشته‌ها، نظریه‌ی اعداد، ترکیبیات و بازی‌ها؛ همان‌جا که یاد می‌گیری به مسئله چطور فکر کنی.' },
      { id: 'sql', role: 'core', why: 'پرسش‌نویسی از پایگاه داده؛ جایی که داده‌ی واقعی زندگی می‌کند.' },
    ],
  },
  {
    id: 'backend',
    title: 'بک‌اند و API',
    goal: 'سرویسی می‌سازی که داده را از طریق API می‌دهد و امن است.',
    courses: [
      { id: 'fastapi', role: 'core', why: 'ساخت API با پایتون؛ همان چیزی که پشت یک Agent هم می‌ایستد.' },
      { id: 'api-security', role: 'core', why: 'احراز هویت، مجوز و رایج‌ترین حفره‌های API.' },
      { id: 'nodejs', role: 'optional', why: 'بک‌اند با جاوااسکریپت؛ اگر می‌خواهی یک زبان برای کل پروژه داشته باشی.' },
    ],
  },
  {
    id: 'engineering',
    title: 'مهندسی نرم‌افزار حرفه‌ای',
    goal: 'سیستم را طراحی، امن و مستقر می‌کنی.',
    courses: [
      { id: 'system-design', role: 'core', why: 'طراحی سیستم، Docker و استقرار.' },
      { id: 'project-design', role: 'core', why: 'از نیازمندی تا سند معماری: اهداف و محدودیت‌ها، ADR، سبک‌ها و اصول، الگوهای ریزسرویس و تاب‌آوری، مستندسازی و بازبینی کد — همان چیزی که یک تصمیم مهندسی را قابل دفاع می‌کند.' },
      { id: 'security-101', role: 'core', why: 'مبانی امنیت سایبری برای هر توسعه‌دهنده.' },
      { id: 'kubernetes-hard-way', role: 'optional', why: 'درون Kubernetes را از پایه می‌فهمی؛ برای کسی که استقرار جدی می‌خواهد.' },
    ],
  },
  {
    id: 'frontend',
    title: 'فرانت‌اند مدرن (شاخه‌ی اختیاری)',
    goal: 'رابط کاربری مدرن با React و TypeScript می‌سازی.',
    skip_if: 'اگر فقط بک‌اند و هوش مصنوعی می‌خواهی، می‌توانی این مرحله را بگذاری برای بعد.',
    courses: [
      { id: 'typescript', role: 'optional', why: 'جاوااسکریپت با نوع؛ ایمن‌تر و قابل نگهداری‌تر.' },
      { id: 'react', role: 'optional', why: 'کتابخانه‌ی استاندارد رابط‌های کاربری مدرن.' },
      { id: 'ui-ux', role: 'optional', why: 'رابطی که قابل استفاده و در دسترس است، نه فقط زیبا.' },
    ],
  },
  {
    id: 'ml',
    title: 'داده و یادگیری ماشین',
    goal: 'با داده کار می‌کنی و می‌فهمی مدل‌ها چطور یاد می‌گیرند.',
    courses: [
      { id: 'data-science', role: 'core', why: 'تحلیل و تصویرسازی داده با پایتون.' },
      { id: 'ml-foundations', role: 'core', why: 'مبانی یادگیری ماشین.' },
      { id: 'ai-for-beginners', role: 'optional', why: 'نگاه گسترده‌تر: شبکه‌های عصبی، بینایی ماشین و زبان.' },
      { id: 'smol-course', role: 'optional', why: "دوره‌ی آموزش و تنظیم مدل‌های زبانی کوچک (Smol Course)" },
    ],
  },
  {
    id: 'llm',
    title: 'مدل‌های زبانی',
    goal: 'با مدل‌های زبانی درست حرف می‌زنی و برنامه‌ی مبتنی بر آن‌ها می‌سازی.',
    courses: [
      { id: 'llm-prompting', role: 'core', why: 'مهندسی پرامپت و محدودیت‌های مدل.' },
      { id: 'genai-apps', role: 'core', why: 'ساخت برنامه‌های هوش مصنوعی مولد.' },
      { id: 'rag', role: 'core', why: 'دادن دانش خودت به مدل با بازیابی و embedding.' },
    ],
  },
  {
    id: 'agents',
    title: 'ساخت Agent',
    goal: 'عاملی می‌سازی که ابزار به کار می‌برد، حافظه دارد و با دنیای بیرون حرف می‌زند.',
    courses: [
      { id: 'ai-agents', role: 'core', why: 'الگوهای Agent، ابزار، حافظه و چندعاملی.' },
      { id: 'mcp-for-beginners', role: 'core', why: 'پروتکل MCP: اتصال استاندارد Agent به ابزارها و داده.' },
    ],
  },
  {
    id: 'depth',
    title: 'عمق (اختیاری)',
    goal: 'پشت صحنه‌ی یادگیری عمیق را می‌فهمی و راه‌های دیگر را می‌بینی.',
    skip_if: 'برای ساخت Agent لازم نیست؛ وقتی کنجکاو شدی یا به مدل‌سازی رسیدی بیا.',
    courses: [
      { id: 'deep-learning-d2l', role: 'optional', why: 'کتاب Dive into Deep Learning: ریاضی و کد شبکه‌های عمیق.' },
      { id: 'deep-rl', role: 'optional', why: 'یادگیری تقویتی عمیق.' },
      { id: 'rust-book', role: 'optional', why: 'زبان سیستمی ایمن؛ یک زبان دوم برای فهمیدن حافظه.' },
    ],
  },
  {
    id: 'mobile',
    title: 'شاخه‌ی موبایل (اختیاری)',
    goal: 'اپ موبایل می‌سازی.',
    skip_if: 'فقط اگر اپ موبایل هدفت است.',
    courses: [
      { id: 'mobile', role: 'optional', why: 'اپ موبایل با React Native و Expo.' },
      { id: 'android-kotlin', role: 'optional', why: 'اندروید بومی با Kotlin.' },
    ],
  },
];
