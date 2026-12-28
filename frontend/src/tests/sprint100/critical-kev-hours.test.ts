import { verifyCriticalKevHours } from '../../modules/sprint100/critical-kev-hours';

describe('verifyCriticalKevHours', () => {
  it('passes valid critical_kev_hours_val inside [1, 24] hours', () => {
    const res = verifyCriticalKevHours({ subjectId: 'vuln-100-a', measured: 12.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 24 and invalid inputs', () => {
    expect(verifyCriticalKevHours({ subjectId: 'vuln-100-b', measured: 29.75 }).passed).toBe(false);
    expect(() => verifyCriticalKevHours({ subjectId: '', measured: 12.5 })).toThrow('subjectId');
    expect(() => verifyCriticalKevHours({ subjectId: 'vuln-100-c', measured: -3 })).toThrow('critical_kev_hours_val');
  });
});
