import { describe, expect, it } from 'vitest';
import { locales } from '../src/i18n/config';
import { t } from '../src/i18n';

// Achata o dicionário em pares "caminho.da.chave" -> valor, para comparar idiomas
function flatten(value: unknown, prefix = ''): Record<string, unknown> {
  if (value === null || typeof value !== 'object') return { [prefix]: value };
  return Object.entries(value as Record<string, unknown>).reduce<Record<string, unknown>>(
    (acc, [key, child]) => ({ ...acc, ...flatten(child, prefix ? `${prefix}.${key}` : key) }),
    {},
  );
}

describe('i18n dictionaries', () => {
  it('lists pt-br and en as locales', () => {
    expect([...locales].sort()).toEqual(['en', 'pt-br']);
  });

  it('has the same keys in every locale', () => {
    const [first, ...rest] = locales.map((lang) => Object.keys(flatten(t(lang))).sort());
    for (const keys of rest) expect(keys).toEqual(first);
  });

  it('has no empty values', () => {
    for (const lang of locales) {
      for (const [key, value] of Object.entries(flatten(t(lang)))) {
        expect(typeof value, `${lang}:${key}`).toBe('string');
        expect((value as string).trim(), `${lang}:${key}`).not.toBe('');
      }
    }
  });

  it('formats the period label per locale', () => {
    expect(Object.values(flatten(t('pt-br')))).toContain('MAR 1986 — DEZ 2026');
    expect(Object.values(flatten(t('en')))).toContain('MAR 1986 — DEC 2026');
  });
});
