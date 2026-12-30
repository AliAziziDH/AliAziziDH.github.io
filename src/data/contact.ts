export interface ContactConfig {
  /** Public Hub email address. Null until Ali confirms exact address. */
  hubEmail: string | null;
  /** Public email address for /telegram-bots/ technical inquiries. Null until Ali confirms. */
  productEmail: string | null;
  /** Public Telegram username without leading '@' for /telegram-bots/. Null until Ali confirms. */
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
 * Null values omit links cleanly rather than rendering placeholders.
 * `npm run verify:release` fails before deploy if required fields remain null.
 */
export const CONTACT: ContactConfig = {
  hubEmail: null,
  productEmail: null,
  telegramHandle: null,
  github: 'https://github.com/AliAziziDH',
  linkedin: 'https://www.linkedin.com/in/aliazizi1/',
  kaggle: 'https://www.kaggle.com/aliazizi1',
};

/**
 * Drop-in visual proof list for /telegram-bots/ (sanitized bot flow screenshots
 * and Stitch Persian RTL admin-panel demo screenshots/silent video with English captions).
 * `npm run verify:release` fails before deploy if this array is empty.
 */
export const TELEGRAM_BOTS_MEDIA: ProductMediaItem[] = [];
