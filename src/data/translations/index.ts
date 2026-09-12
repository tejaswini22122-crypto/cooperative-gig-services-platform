import { LanguageCode } from '../../types';
import { en } from './en';
import { kn } from './kn';
import { hi } from './hi';
import { te } from './te';
import { ta } from './ta';
import { ml } from './ml';
import { mr } from './mr';
import { bn } from './bn';
import { SUPPORTED_LANGUAGES, SERVICE_TRANSLATIONS, TranslationDictionary, LanguageMeta } from './types';

export * from './types';

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en,
  kn,
  hi,
  te,
  ta,
  ml,
  mr,
  bn,
};

/**
 * Universal translation function with automatic fallback to English
 * Supports parameter interpolation, e.g. t('eta_mins', { mins: 15 }) -> "ETA ~15 mins"
 */
export function getTranslation(
  lang: LanguageCode,
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let text = dict[key] || TRANSLATIONS.en[key] || key;

  if (params) {
    Object.entries(params).forEach(([k, val]) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(val));
    });
  }

  return text;
}

/**
 * Get language metadata including native name and voice synthesis code
 */
export function getLanguageMeta(code: LanguageCode): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) || {
      code: 'en',
      label: 'English',
      nativeName: 'English',
      voiceCode: 'en-IN',
    }
  );
}

/**
 * Translate service names accurately across all 8 languages
 */
export function getTranslatedServiceName(serviceName: string, lang: LanguageCode): string {
  if (!serviceName) return '';
  const match = SERVICE_TRANSLATIONS[serviceName];
  if (match && match[lang]) {
    return match[lang];
  }
  // Try partial match
  for (const [key, mapping] of Object.entries(SERVICE_TRANSLATIONS)) {
    if (serviceName.toLowerCase().includes(key.toLowerCase())) {
      if (mapping[lang]) return mapping[lang];
    }
  }
  return serviceName;
}

/**
 * Translate booking and workflow status strings
 */
export function getTranslatedStatus(status: string, lang: LanguageCode): string {
  const s = status.toLowerCase();
  if (s.includes('confirmed')) return getTranslation(lang, 'status_confirmed');
  if (s.includes('assign')) return getTranslation(lang, 'status_assigned');
  if (s.includes('way') || s.includes('enroute')) return getTranslation(lang, 'status_on_the_way');
  if (s.includes('progress') || s.includes('started')) return getTranslation(lang, 'status_service_started');
  if (s.includes('completed')) return getTranslation(lang, 'status_completed');
  if (s.includes('cancel')) return getTranslation(lang, 'status_cancelled');
  return status;
}
