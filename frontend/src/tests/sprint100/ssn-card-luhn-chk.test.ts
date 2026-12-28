import { verifySsnCardLuhnChk } from '../../modules/sprint100/ssn-card-luhn-chk';

describe('verifySsnCardLuhnChk', () => {
  it('passes valid ssn_card_luhn_chk_val inside [99, 100] pct', () => {
    const res = verifySsnCardLuhnChk({ subjectId: 'dlp-100-a', measured: 99.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifySsnCardLuhnChk({ subjectId: 'dlp-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifySsnCardLuhnChk({ subjectId: '', measured: 99.5 })).toThrow('subjectId');
    expect(() => verifySsnCardLuhnChk({ subjectId: 'dlp-100-c', measured: -3 })).toThrow('ssn_card_luhn_chk_val');
  });
});
