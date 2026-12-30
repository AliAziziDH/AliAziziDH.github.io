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
