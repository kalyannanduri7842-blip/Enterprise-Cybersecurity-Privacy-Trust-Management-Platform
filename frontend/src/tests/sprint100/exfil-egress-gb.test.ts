import { verifyExfilEgressGb } from '../../modules/sprint100/exfil-egress-gb';

describe('verifyExfilEgressGb', () => {
  it('passes valid exfil_egress_gb_val inside [0, 2] GB_hr', () => {
    const res = verifyExfilEgressGb({ subjectId: 'siem-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 2 and invalid inputs', () => {
    expect(verifyExfilEgressGb({ subjectId: 'siem-100-b', measured: 6.0 }).passed).toBe(false);
    expect(() => verifyExfilEgressGb({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyExfilEgressGb({ subjectId: 'siem-100-c', measured: -3 })).toThrow('exfil_egress_gb_val');
  });
});
