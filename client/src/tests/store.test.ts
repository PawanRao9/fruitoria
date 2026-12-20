import { describe, it, expect } from 'vitest';
import { TRANSLATIONS, CURRENCIES } from '../i18n/translations';

describe('FRUITORA i18n & Currency Configuration', () => {
  it('supports all 6 languages with heroTitle and tagline', () => {
    expect(Object.keys(TRANSLATIONS)).toEqual(['en', 'hi', 'or', 'es', 'fr', 'de']);
    for (const lang of Object.values(TRANSLATIONS)) {
      expect(lang.heroTitle.length).toBeGreaterThan(5);
      expect(lang.tagline.length).toBeGreaterThan(5);
    }
  });

  it('supports USD, INR, SGD, EUR, GBP currencies', () => {
    expect(Object.keys(CURRENCIES)).toEqual(['USD', 'INR', 'SGD', 'EUR', 'GBP']);
  });
});
