import { verifyHomoglyphPunycode } from '../../modules/sprint100/homoglyph-punycode';

describe('verifyHomoglyphPunycode', () => {
  it('passes valid homoglyph_punycode_val inside [0, 80] pct_sim', () => {
    const res = verifyHomoglyphPunycode({ subjectId: 'phishing-100-a', measured: 40.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 80 and invalid inputs', () => {
    expect(verifyHomoglyphPunycode({ subjectId: 'phishing-100-b', measured: 100.0 }).passed).toBe(false);
    expect(() => verifyHomoglyphPunycode({ subjectId: '', measured: 40.0 })).toThrow('subjectId');
    expect(() => verifyHomoglyphPunycode({ subjectId: 'phishing-100-c', measured: -3 })).toThrow('homoglyph_punycode_val');
  });
});
