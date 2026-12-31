export interface ContactConfig {
  /** Public Hub email address. */
  hubEmail: string | null;
  /** Public email address for /telegram-bots/ technical inquiries. */
  productEmail: string | null;
  /** Public Telegram username without leading '@' for /telegram-bots/. */
  telegramHandle: string | null;
  /** Verified public profiles */
  github: string;
  linkedin: string;
  kaggle: string;
}

export interface ProductMediaItem {
  src: `/images/${string}`;
  alt: string;
  caption: string;
  kind: 'image' | 'video';
}

export interface BotFlowScreen {
  step: string;
  src: `/images/${string}`;
  alt: string;
  title: string;
  caption: string;
  width: number;
  height: number;
  featured?: boolean;
  highlights?: string[];
}

/**
 * Single drop-in configuration for public contact handles.
 * `npm run verify:release` fails before deploy if required fields are null.
 */
export const CONTACT: ContactConfig = {
  hubEmail: 'ali.azizi.academy@gmail.com',
  productEmail: 'ali.azizi.academy@gmail.com',
  telegramHandle: 'AliAziziAssistant',
  github: 'https://github.com/AliAziziDH',
  linkedin: 'https://www.linkedin.com/in/aliazizi1/',
  kaggle: 'https://www.kaggle.com/aliazizi1',
};

export type TelegramBotsPlacement = 'hero' | 'flow' | 'panel' | 'bottom';
export type HubEmailPlacement = 'hero' | 'talk' | 'footer';

const TELEGRAM_BOTS_TAGS: Record<TelegramBotsPlacement, string> = {
  hero: '[TB-Hero]',
  flow: '[TB-Flow]',
  panel: '[TB-Panel]',
  bottom: '[TB-Bottom]',
};

const HUB_EMAIL_TEMPLATES: Record<HubEmailPlacement, { subject: string; body: string }> = {
  hero: {
    subject: '[Hub-Hero] Portfolio inquiry',
    body: 'Hi Ali,\nTopic (optimization, RL, or custom systems): ',
  },
  talk: {
    subject: '[Hub-Talk] Conversation about systems or research',
    body: 'Hi Ali,\nWhat I am working on: ',
  },
  footer: {
    subject: '[Hub-Footer] Reaching out',
    body: 'Hi Ali,\nQuick note on what I am reaching out about: ',
  },
};

const TELEGRAM_BOTS_SCOPE_PROMPTS = [
  '- Channel size: ',
  '- Gated channel count: ',
  '- Verification flow: ',
].join('\n');

/**
 * Builds a percent-encoded Telegram deep link (`https://t.me/<handle>?text=...`)
 * using `encodeURIComponent` so spaces encode as `%20` and line breaks as `%0A`.
 */
export function buildTelegramUri(handle: string, text: string): string {
  const cleanHandle = handle.trim().replace(/^@/, '');
  return `https://t.me/${cleanHandle}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds a percent-encoded `mailto:` URI (`mailto:<email>?subject=...&body=...`)
 * using `encodeURIComponent` so spaces encode as `%20` and line breaks as `%0A`.
 */
export function buildMailtoUri(email: string, subject: string, body: string): string {
  const cleanEmail = email.trim();
  return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildTelegramBotsTelegramHref(
  handle: string,
  placement: TelegramBotsPlacement,
): string {
  const tag = TELEGRAM_BOTS_TAGS[placement];
  const text = `${tag} Custom Telegram subscription bot inquiry\n${TELEGRAM_BOTS_SCOPE_PROMPTS}`;
  return buildTelegramUri(handle, text);
}

export function buildTelegramBotsEmailHref(
  email: string,
  placement: TelegramBotsPlacement,
): string {
  const tag = TELEGRAM_BOTS_TAGS[placement];
  const subject = `${tag} Custom Telegram subscription bot inquiry`;
  const body = `Hi Ali,\n\n${TELEGRAM_BOTS_SCOPE_PROMPTS}`;
  return buildMailtoUri(email, subject, body);
}

export function buildHubEmailHref(email: string, placement: HubEmailPlacement): string {
  const { subject, body } = HUB_EMAIL_TEMPLATES[placement];
  return buildMailtoUri(email, subject, body);
}

/**
 * Live subscriber-side screens from the ALPHA AI production bot
 * (shared with client permission): live scalp-alert output first (00),
 * followed by the 4-step onboarding, demo, and public plan flow (01–04).
 */
export const TELEGRAM_BOT_FLOW_MEDIA: BotFlowScreen[] = [
  {
    step: 'LIVE OUTPUT',
    src: '/images/telegram-bots/bot-flow/00-scalp-alert.webp',
    alt: 'Live ALPHA AI Telegram scalp alert for SUI-USDT showing a 15-minute candlestick chart with volume and RSI(14), structured entry zone, risk rating, score, and a direct Toobit chart button.',
    title: 'Live scalp alert with chart',
    caption:
      'What active ALPHA AI subscribers receive in Telegram: an automated SUI-USDT 15m chart with Volume and multi-timeframe RSI(14), structured entry and risk fields, and a direct Toobit chart button.',
    width: 780,
    height: 1619,
    featured: true,
    highlights: [
      'Auto-rendered candlestick, Volume, and RSI(14) chart attached inline',
      'Structured Persian signal card with entry zone, risk level, score, and EMA200 trend',
      'Direct exchange deep-link button (Toobit) paired with risk disclaimer',
    ],
  },
  {
    step: '01',
    src: '/images/telegram-bots/bot-flow/01-welcome.png',
    alt: 'ALPHA AI Telegram bot welcome screen introducing the 12-hour free trial with a bright blue phone contact button.',
    title: 'Welcome & free demo',
    caption:
      'Opening prompt introducing ALPHA AI, the 12-hour free trial, and one-tap phone-number verification.',
    width: 780,
    height: 1688,
  },
  {
    step: '02',
    src: '/images/telegram-bots/bot-flow/02-demo-active.png',
    alt: 'ALPHA AI Telegram bot confirmation message activating the 12-hour free demo with expiry timestamp and color-coded Persian reply keyboard.',
    title: 'Demo activated, full menu',
    caption:
      'Instant 12-hour demo confirmation with expiry timestamp and color-coded Persian reply-keyboard navigation.',
    width: 780,
    height: 1688,
  },
  {
    step: '03',
    src: '/images/telegram-bots/bot-flow/03-plans.png',
    alt: 'ALPHA AI Telegram bot screen comparing ALPHA Silver and ALPHA Gold subscription plans with public monthly rates and blue inline selection buttons.',
    title: 'Silver & Gold plans',
    caption:
      'Side-by-side overview of ALPHA Silver (VIP Tier 1) and ALPHA Gold (VIP Tier 2) benefits and public monthly rates.',
    width: 780,
    height: 1688,
  },
  {
    step: '04',
    src: '/images/telegram-bots/bot-flow/04-plan-duration.png',
    alt: 'ALPHA AI Telegram bot plan-duration selector showing 1, 2, 6, and 12 month USDT options plus a 15-day exchange referral button.',
    title: 'Plan duration & pricing',
    caption:
      'Multi-duration USDT plan options (1, 2, 6, and 12 months) alongside an exchange-referral trial option.',
    width: 780,
    height: 1688,
  },
];

/**
 * Verified visual proof for /telegram-bots/ rendered from the neutral-brand
 * Stitch Persian RTL admin-panel demo (synthetic demonstration data only).
 */
export const TELEGRAM_BOTS_MEDIA: ProductMediaItem[] = [
  {
    src: '/images/telegram-bots/dashboard.png',
    alt: 'Persian RTL admin dashboard showing synthetic KPI tiles, 30-day revenue trend chart, and recent payment verification statuses.',
    caption:
      'Admin Dashboard (RTL): overview of active subscriptions, expiring-member queue, 30-day trend chart, and recent payment verification feed (synthetic demo data).',
    kind: 'image',
  },
  {
    src: '/images/telegram-bots/plans.png',
    alt: 'Persian RTL subscription plans screen showing 1-month, 3-month, and 6-month plan cards with active status toggles and edit controls.',
    caption:
      'Plan Configuration: manage multi-duration subscription plans, toggle visibility, and edit plan metadata per channel (synthetic demo figures).',
    kind: 'image',
  },
  {
    src: '/images/telegram-bots/members.png',
    alt: 'Persian RTL member management table with search, status filters, Jalali start and expiry dates, manual extend/remove buttons, and bulk reminder trigger.',
    caption:
      'Member Management: search by name or handle, filter by expiry status, inspect Jalali dates, trigger bulk renewal reminders, or manually extend/revoke access.',
    kind: 'image',
  },
  {
    src: '/images/telegram-bots/settings.png',
    alt: 'Persian RTL bot settings view with forced-join channel toggles, welcome message template editor, automated expiry reminder schedule, and payment method switches.',
    caption:
      'Bot Operations & Settings: configure forced-join channels, editable /start welcome templates, automated 7-day/3-day/24-hour expiry reminders, and payment verification modes.',
    kind: 'image',
  },
];
