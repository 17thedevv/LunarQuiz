import { describe, expect, it } from 'vitest';
import { parseRoomCode } from '@lunarquiz/contracts/room';
import { dateLabel, messages, numberLabel } from './messages';

describe('public app behavior', () => {
  it('accepts eight digits with ordinary spaces and retains leading zeroes', () => {
    expect(parseRoomCode(' 0034 5678 ')).toBe('00345678');
    for (const invalid of ['1234567', '123456789', '١٢٣٤٥٦٧٨', '1234\n5678', 12345678, ' '.repeat(100)]) {
      expect(parseRoomCode(invalid)).toBeNull();
    }
  });

  it('uses matching translations and locale-aware calendar and numeric formatting', () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.vi).sort());
    expect(numberLabel(1234567, 'vi')).toBe('1.234.567');
    expect(numberLabel(1234567, 'en')).toBe('1,234,567');
    const noon = Date.UTC(2026, 11, 18, 12);
    expect(dateLabel(noon, 'vi')).toContain('2026');
    expect(dateLabel(noon, 'en')).toMatch(/Dec .*2026/);
  });
});
