import { describe, expect, it } from 'vitest';
import { locales } from '../src/i18n/config';
import { pillarIds, t } from '../src/i18n';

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

  it('keeps the five pillar labels and translates each sentence', () => {
    expect([...pillarIds]).toEqual(['FINANCE', 'STAFF', 'MARKET', 'LOBBY', 'ESPIONAGE']);
    for (const id of pillarIds) {
      expect(t('pt-br').pillars.items[id], id).not.toBe(t('en').pillars.items[id]);
    }
  });

  it('shows the development status in each language', () => {
    expect(t('pt-br').press.status).toBe('Em desenvolvimento');
    expect(t('en').press.status).toBe('In development');
  });

  it('never promises store, date, price or platform', () => {
    const forbidden = /wishlist|lista de desejos|steam|pre[cç]o|price|release date|data de lan[cç]amento|plataforma|platform/i;
    for (const lang of locales) {
      for (const [key, value] of Object.entries(flatten(t(lang)))) {
        expect(value as string, `${lang}:${key}`).not.toMatch(forbidden);
      }
    }
  });
});
