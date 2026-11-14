import { describe, expect, it } from 'vitest';
import { appendKey, formatId, prettyInput } from './number.js';

describe('formatId', () => {
  it.each([
    [3375, '3.375'],
    [15.625, '15,625'],
    [1728, '1.728'],
    [93.75, '93,75'],
    [0.8, '0,8'],
    [125000, '125.000'],
    [1, '1'],
  ])('%s → %s', (x, text) => expect(formatId(x)).toBe(text));
});

describe('appendKey', () => {
  it('menolak koma ganda dan koma di awal', () => {
    expect(appendKey('', ',')).toBe('');
    expect(appendKey('1,2', ',')).toBe('1,2');
    expect(appendKey('12', ',')).toBe('12,');
  });
  it('mendukung pecahan dan hapus', () => {
    expect(appendKey('3', '/')).toBe('3/');
    expect(appendKey('3/', '/')).toBe('3/');
    expect(appendKey('3/4', 'del')).toBe('3/');
  });
});

describe('prettyInput', () => {
  it('menambah titik ribuan', () => {
    expect(prettyInput('1728')).toBe('1.728');
    expect(prettyInput('93750,5')).toBe('93.750,5');
  });
});
