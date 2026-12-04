import { describe, expect, it } from 'vitest';
import { gallery } from '../src/data/gallery';
import { locales } from '../src/i18n/config';

describe('gallery data', () => {
  it('lists menu_bg, loading_bg and boot_splash, in order', () => {
    expect(gallery.map((item) => String(item.image.src ?? item.image))).toEqual([
      expect.stringContaining('menu_bg'),
      expect.stringContaining('loading_bg'),
      expect.stringContaining('boot_splash'),
    ]);
  });

  it('has alt text for every locale', () => {
    for (const [i, item] of gallery.entries()) {
      for (const lang of locales) {
        expect(item.alt[lang]?.trim(), `image ${i}, ${lang}`).toBeTruthy();
      }
    }
  });
});
