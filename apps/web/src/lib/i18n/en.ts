/**
 * English message catalogue — the source of truth for which keys exist.
 *
 * `fa.ts` is typed as `Messages`, so a key that exists here and is missing there (or the
 * reverse) fails `tsc`: an untranslated string cannot reach a build. `{name}` marks a
 * placeholder filled by `t('key', { name })`, or by `rich('key', { name: <node/> })` when the
 * value is an element rather than text.
 *
 * Signed-out pages (login, sign-up) are English-only by owner decision and have no keys here.
 */
export const en = {
  'common.loading': 'Loading…',
  'common.tryAgain': 'Try again',
  'common.language': 'Language',
  'common.avatar': 'Avatar',

  'nav.primary': 'Primary',
  'nav.explore': 'Explore',
  'nav.learning': 'My Learning',
  'nav.tutor': 'AI Tutor',
  'nav.progress': 'Progress',
  'nav.community': 'Community',
  'nav.logout': 'Log out',

  'comingSoon.title': '{title} is coming soon',
  'comingSoon.description': 'This part of NovaLearn is still being built. Your progress and dashboard are live today.',

  'metric.mastery': 'Mastery',
  'metric.confidence': 'Confidence',

  'dashboard.title': 'My Learning',
  'dashboard.welcome': 'Welcome back, {name}.',
  'dashboard.loadingState': 'Loading your learner state…',
  'dashboard.empty.title': 'No domains yet',
  'dashboard.empty.description':
    'Mastery appears here once you enrol in a domain and start submitting evidence. Nothing is tracked until then.',
  'dashboard.chartHeading': 'Mastery and confidence by domain',
  'dashboard.masteryHeading': 'Mastery by domain',
  'dashboard.recent': 'Recent activity',
  'dashboard.loadingRecent': 'Loading recent activity…',

  'explore.title': 'Explore',
  'explore.subtitle': 'Pick a domain and start learning.',
  'explore.search': 'Search domains',
'explore.empty': 'No domain matches your search.',
  'explore.emptyDescription': 'No domain matches your search. Try adjusting your search or explore a domain manually.',
  'explore.enroll': 'Start learning',
  'explore.continue': 'Continue',
  'explore.enrolling': 'Starting…',
  'explore.enrolled': 'Enrolled',
  'explore.countShown': '{shown} of {total} domains',
  'explore.error': 'Could not load domains.',
  'explore.errorEnroll': 'We could not enrol you. Please try again.',

  'stats.aria': 'Learning summary',
  'stats.domains.label': 'Domains in progress',
  'stats.domains.captionOne': 'One active track',
  'stats.domains.captionMany': 'Active tracks',
  'stats.mastery.label': 'Average mastery',
  'stats.mastery.caption': 'Across every enrolled domain',
  'stats.confidence.label': 'Average confidence',
  'stats.confidence.caption': 'How much evidence stands behind it',
  'stats.evidence.label': 'Evidence submitted',
  'stats.evidence.caption': 'Records in your recent feed',

  'chart.title': 'Mastery by domain',
  'chart.subtitle': 'Latest projections, percent',
  'chart.summaryRow': '{name}: {mastery}% mastery, {confidence}% confidence',

  'masteryCard.noSkills': 'No skills tracked in this domain yet.',
  'masteryCard.observationOne': 'observation',
  'masteryCard.observationMany': 'observations',

  'next.title': "What's next",
  'next.asking': 'Asking for a recommendation…',
  'next.none': 'No recommendation yet. Ask for one and the reasoning behind it will appear here.',
  'next.target': '{action} in {domain}',
  'next.confidence': 'Confidence {value}%',
  'next.recommend': 'Recommend something',
  'next.again': 'Recommend again',

  'evidence.title': 'Recent activity',
  'evidence.empty': 'Nothing recorded yet.',
  'evidence.activity': 'Activity',
  'evidence.observations': 'Observations',
  'evidence.observed': 'Observed',

  'settings.eyebrow': 'Settings',
  'settings.title': 'Your account, your call',
  'settings.intro':
    'Appearance is the only preference you can change here, and it is remembered on this device. Everything else is shown as your account record holds it.',
  'settings.tabs.aria': 'Settings sections',
  'settings.tabs.appearance': 'Appearance',
  'settings.tabs.account': 'Account',
  'settings.tabs.data': 'Data & privacy',
  'settings.appearance.title': 'Appearance',
  'settings.appearance.description':
    'NovaLearn is dark by design — MASTER.md treats the palette as dark-inverted, so the warm greys and single gold accent are tuned for it. Light inverts the same tokens and keeps every other rule intact.',
  'settings.theme.label': 'Light theme',
  'settings.theme.on': 'Light is on. Turning this off returns the page to the dark palette.',
  'settings.theme.off': 'Off. Turning this on applies the light palette immediately.',
  'settings.theme.note':
    'The choice is written to the {key} key in this browser and read back before the first render, so it survives a reload without a dark flash. There is no system option, because the stylesheet has no {code} branch to follow.',
  'settings.account.title': 'Account',
  'settings.account.description':
    'The identity NovaLearn has on file for you. These come from the auth record and are not editable here — the API has no update route to send an edit to.',
  'settings.account.noSession': 'No session is stored in this browser, so there is no account record to show.',
  'settings.account.displayName': 'Display name',
  'settings.account.email': 'Email address',
  'settings.account.memberSince': 'Member since',
  'settings.account.status': 'Status',
  'settings.profiles.title': 'Learner profiles',
  'settings.profiles.none': 'No learner profile has been issued for this account.',
  'settings.profiles.count': '{count} on this account. Each scopes its own mastery and evidence.',
  'settings.profiles.item': 'Profile {index}',
  'settings.signOut.note':
    "Signing out clears this browser's session and sends you to the sign-in page. The theme choice is kept — it is a display preference, not part of your identity.",
  'settings.signOut.button': 'Sign out',
  'settings.data.title': 'Data & privacy',
  'settings.data.description':
    'Where your data lives at rest. This build keeps your session in the browser and reads everything else from the NovaLearn API over TLS — there is no analytics script, no third-party tracker and no advertising identifier anywhere in the app.',
  'settings.data.browser': 'Kept in this browser',
  'settings.data.session.title': 'Session and account',
  'settings.data.session.body':
    "Your bearer token, display name, email, status and learner profile ids, written by zustand's persist middleware on sign-in and removed when you sign out.",
  'settings.data.display.title': 'Display preference',
  'settings.data.display.body': 'One word, {light} or {dark}. Yours alone; nothing is sent with it.',
  'settings.data.language.title': 'Language preference',
  'settings.data.language.body': 'One word, {en} or {fa}. Yours alone; nothing is sent with it.',
  'settings.data.api.title': 'Read from the NovaLearn API',
  'settings.data.api.body':
    'Mastery state, evidence you submit and the next action NovaLearn recommends for your learner profile are all fetched from the API for display only. None of it is written back from this page.',
  'settings.data.plans': 'See what each plan includes',

  'profile.eyebrow': 'Profile',
  'profile.fallbackName': 'Your account',
  'profile.notSignedIn': 'Not signed in',
  'profile.noSession': 'No session is stored in this browser.',
  'profile.memberSinceDate': 'Member since {date}',
  'profile.account.heading': 'Account details',
  'profile.displayName': 'Display name',
  'profile.email': 'Email address',
  'profile.status': 'Account status',
  'profile.memberSince': 'Member since',
  'profile.userId': 'User ID',
  'profile.readOnlyNote':
    'These values come from your account record and are shown as stored. Editing them arrives with the account API — there is nothing to save to today.',
  'profile.learner.title': 'Learner profiles',
  'profile.learner.intro': 'Every dashboard, chart and recommendation on the site is scoped to one of these.',
  'profile.learner.emptyTitle': 'No learner profile yet',
  'profile.learner.emptyDescription':
    'Signing up provisions one automatically. If you signed in before this build, the API has not issued one for this account.',
  'profile.learner.item': 'Profile {index}',
  'profile.learner.id': 'Learner ID',
  'profile.learner.timezone': 'Timezone',
  'profile.elsewhere': 'Elsewhere in your account',
  'profile.settings': 'Settings',
  'profile.plans': 'Plans & pricing',

  'pricing.eyebrow': 'Plans',
  'pricing.title': 'What each plan is for',
  'pricing.intro':
    'NovaLearn charges for reach and history, not for the mastery model itself — what you can track, how long your evidence survives, and whether you can take it with you.',
  'pricing.notice.headline': 'No billing exists in this build, and no amount has been set for Gold or Lifetime.',
  'pricing.notice.body':
    'There is no plan or entitlement model in the contracts, no billing route in the API and no checkout here — so quoting a price would mean publishing a number this codebase has never agreed to, behind a button with nothing behind it. Every account is currently on the same footing, which is what the Free tier below describes.',
  'pricing.notice.footer': 'Nothing on this page takes a payment or collects card details.',
  'pricing.recommended': 'Recommended',
  'pricing.notAnnounced': 'Not announced',
  'pricing.includedWithEvery': 'Included with every account',
  'pricing.notOnSale': 'Not on sale yet',
  'pricing.free.name': 'Free',
  'pricing.free.cadence': 'forever, no card',
  'pricing.free.summary': 'Enough to find out whether a mastery-tracked learning loop is for you.',
  'pricing.free.f1': 'Three domains on your dashboard',
  'pricing.free.f2': 'Mastery tracked per domain',
  'pricing.free.f3': 'Ten AI tutor sessions a month',
  'pricing.free.f4': 'Ninety days of evidence history',
  'pricing.gold.name': 'Gold',
  'pricing.gold.cadence': 'monthly, cancel any time',
  'pricing.gold.summary':
    'The whole platform: every domain we ship, an unlimited tutor, and an evidence trail that never expires.',
  'pricing.gold.f1': 'Every shipped domain',
  'pricing.gold.f2': 'Unlimited AI tutor sessions',
  'pricing.gold.f3': 'Evidence kept for as long as the account lives',
  'pricing.gold.f4': 'Evidence export as CSV',
  'pricing.gold.f5': 'Priority access to new domains',
  'pricing.lifetime.name': 'Lifetime',
  'pricing.lifetime.cadence': 'one payment, no renewal',
  'pricing.lifetime.summary': 'Gold, bought once, at the founding member price — kept for the life of the account.',
  'pricing.lifetime.f1': 'Everything in Gold',
  'pricing.lifetime.f2': 'A founding member price that does not rise',
  'pricing.lifetime.f3': 'A say in what gets built next',
  'pricing.compare.heading': 'Side by side',
  'pricing.compare.caption': 'What each NovaLearn plan includes',
  'pricing.compare.included': 'Included',
  'pricing.compare.row.domains': 'Domains on your dashboard',
  'pricing.compare.row.mastery': 'Mastery tracked per domain',
  'pricing.compare.row.tutor': 'AI tutor sessions',
  'pricing.compare.row.history': 'Evidence history kept',
  'pricing.compare.row.export': 'Evidence export as CSV',
  'pricing.compare.row.priority': 'Priority access to new domains',
  'pricing.compare.row.founding': 'Founding member price',
  'pricing.compare.three': 'Three',
  'pricing.compare.allShipped': 'All shipped',
  'pricing.compare.yes': 'Included',
  'pricing.compare.tenMonth': '10 a month',
  'pricing.compare.unlimited': 'Unlimited',
  'pricing.compare.ninetyDays': '90 days',
  'pricing.compare.forLife': 'For life',
  'pricing.footer.note':
    'What you can change today lives in Settings; what the platform currently knows about you lives in your Profile.',
  'pricing.footer.settings': 'Account settings',
  'pricing.footer.profile': 'Your profile',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
