import { verifyBruteforceBanM } from '../../modules/sprint100/bruteforce-ban-m';

describe('verifyBruteforceBanM', () => {
  it('passes valid bruteforce_ban_m_val inside [15, 120] minutes', () => {
    const res = verifyBruteforceBanM({ subjectId: 'siem-100-a', measured: 67.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 120 and invalid inputs', () => {
    expect(verifyBruteforceBanM({ subjectId: 'siem-100-b', measured: 146.25 }).passed).toBe(false);
    expect(() => verifyBruteforceBanM({ subjectId: '', measured: 67.5 })).toThrow('subjectId');
    expect(() => verifyBruteforceBanM({ subjectId: 'siem-100-c', measured: -3 })).toThrow('bruteforce_ban_m_val');
  });
});
