import { describe, it, expect } from 'vitest';
import { score } from './engine';
describe('server receipt time scoring', () => {
  it('uses exact integer boundaries', () => {
    expect(score(true,1000,1000,2000)).toBe(1000);
    expect(score(true,1500,1000,2000)).toBe(750);
    expect(score(true,1999,1000,2000)).toBe(500);
    expect(score(true,2000,1000,2000)).toBe(0);
    expect(score(false,1000,1000,2000)).toBe(0);
    expect(score(true,999,1000,2000)).toBe(0);
    expect(score(true,1000,1000,1000)).toBe(0);
  });
  it('is monotonic and never exceeds 1000', () => {
    let previous = 1001;
    for (let t=1000;t<2000;t++) {
      const value=score(true,t,1000,2000);
      expect(value).toBeLessThanOrEqual(previous);
      expect(value).toBeGreaterThanOrEqual(500);
      previous=value;
    }
  });
});
