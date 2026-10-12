/**
 * Display names for server-side enumerations (domains, evidence types, outcomes, …).
 *
 * The server sends machine slugs such as `problem-solving` or `partially_correct`. In English
 * they are shown by capitalising the slug; Persian needs real words, kept here in one table.
 * An unknown value never breaks the page: it falls back to the capitalised slug, so a value the
 * server adds before this table does still renders (in English) rather than as `undefined`.
 *
 * `i18n.test.ts` checks that every value the contracts define has a Persian entry, so a new
 * domain or evidence type cannot ship with a hole.
 */

export type LabelGroup = 'domain' | 'evidence' | 'aspect' | 'outcome' | 'action' | 'status';

/** `problem-solving` / `partially_correct` → `Problem solving` / `Partially correct`. */
export function humanize(slug: string): string {
  const spaced = slug.replace(/[-_]/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export const FA_LABELS: Readonly<Record<string, string>> = {
  'domain.ai': 'هوش مصنوعی',
  'domain.llm': 'مدل‌های زبانی بزرگ',
  'domain.prompt-engineering': 'مهندسی پرامپت',
  'domain.ai-agents': 'عامل‌های هوشمند',
  'domain.rag-and-embedding': 'RAG و بردارسازی',
  'domain.machine-learning': 'یادگیری ماشین',
  'domain.deep-learning': 'یادگیری عمیق',
  'domain.python': 'پایتون',
  'domain.programming-and-algorithms': 'برنامه‌نویسی و الگوریتم',
  'domain.web-development': 'توسعه‌ی وب',
  'domain.backend-and-api': 'بک‌اند و API',
  'domain.frontend': 'فرانت‌اند',
  'domain.databases': 'پایگاه داده',
  'domain.linux': 'لینوکس',
  'domain.networking': 'شبکه',
  'domain.cybersecurity': 'امنیت سایبری',
  'domain.devops': 'دواپس',
  'domain.docker-and-kubernetes': 'داکر و کوبرنتیز',
  'domain.cloud-computing': 'رایانش ابری',
  'domain.git-and-github': 'گیت و گیت‌هاب',
  'domain.software-architecture': 'معماری نرم‌افزار',
  'domain.system-design': 'طراحی سیستم',
  'domain.data-science': 'علم داده',
  'domain.data-engineering': 'مهندسی داده',
  'domain.mathematics-and-statistics': 'ریاضیات و آمار',
  'domain.technical-english': 'انگلیسی فنی',
  'domain.problem-solving': 'حل مسئله',
  'domain.research-and-learning-skills': 'مهارت‌های پژوهش و یادگیری',
  'domain.productivity-and-time-management': 'بهره‌وری و مدیریت زمان',
  'domain.business-and-entrepreneurship': 'کسب‌وکار و کارآفرینی',
  'domain.financial-literacy': 'سواد مالی',
  'domain.communication-skills': 'مهارت‌های ارتباطی',
  'domain.critical-thinking': 'تفکر انتقادی',
  'domain.research-and-paper-reading': 'پژوهش و خواندن مقاله',

  'evidence.assessment_result': 'نتیجه‌ی آزمون',
  'evidence.answer_analysis': 'تحلیل پاسخ',
  'evidence.explanation': 'توضیح دادن',
  'evidence.practical_task': 'تمرین عملی',
  'evidence.teacher_interaction': 'گفتگو با معلم',
  'evidence.problem_solving': 'حل مسئله',
  'evidence.revision_performance': 'عملکرد در مرور',
  'evidence.retention_check': 'سنجش ماندگاری',
  'evidence.activity_completion': 'تکمیل فعالیت',
  'evidence.repeated_mistake': 'اشتباه تکراری',
  'evidence.diagnostic_probe': 'پرسش تشخیصی',
  'evidence.self_report': 'خودگزارشی',

  'aspect.knowledge': 'دانش',
  'aspect.conceptual_understanding': 'درک مفهومی',
  'aspect.practical_skill': 'مهارت عملی',
  'aspect.problem_solving': 'حل مسئله',
  'aspect.debugging': 'اشکال‌یابی',
  'aspect.application': 'کاربرد',
  'aspect.mastery': 'تسلط',
  'aspect.retention': 'ماندگاری',
  'aspect.transfer': 'انتقال به موقعیت جدید',

  'outcome.correct': 'درست',
  'outcome.partially_correct': 'تا حدی درست',
  'outcome.incorrect': 'نادرست',
  'outcome.not_attempted': 'امتحان نشده',
  'outcome.observed': 'مشاهده شد',

  'action.explain': 'توضیح',
  'action.worked_example': 'مثال حل‌شده',
  'action.guided_practice': 'تمرین راهنمایی‌شده',
  'action.independent_practice': 'تمرین مستقل',
  'action.problem_solving': 'حل مسئله',
  'action.debugging': 'اشکال‌یابی',
  'action.retrieval_practice': 'تمرین یادآوری',
  'action.review': 'مرور',
  'action.assessment': 'سنجش',
  'action.diagnose': 'تشخیص',
  'action.request_evidence': 'درخواست شواهد',
  'action.hold': 'صبر کردن',

  'status.active': 'فعال',
  'status.suspended': 'معلق',
  'status.deleted': 'حذف‌شده',
  'status.archived': 'بایگانی‌شده',
};

/** The display name of an enumeration value in `language`. */
export function labelFor(language: 'en' | 'fa', group: LabelGroup, value: string): string {
  if (language === 'fa') return FA_LABELS[`${group}.${value}`] ?? humanize(value);
  // English shows an observation's outcome and aspect as the raw slug, exactly as before the
  // interface was translated; every other group is capitalised.
  return group === 'outcome' || group === 'aspect' ? value : humanize(value);
}
