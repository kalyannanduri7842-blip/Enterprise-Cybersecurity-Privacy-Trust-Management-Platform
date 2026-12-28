import { verifyServiceKeyAge } from '../../modules/sprint100/service-key-age';

describe('verifyServiceKeyAge', () => {
  it('passes valid service_key_age_val inside [1, 45] days', () => {
    const res = verifyServiceKeyAge({ subjectId: 'iam-100-a', measured: 23.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45 and invalid inputs', () => {
    expect(verifyServiceKeyAge({ subjectId: 'iam-100-b', measured: 56.0 }).passed).toBe(false);
    expect(() => verifyServiceKeyAge({ subjectId: '', measured: 23.0 })).toThrow('subjectId');
    expect(() => verifyServiceKeyAge({ subjectId: 'iam-100-c', measured: -3 })).toThrow('service_key_age_val');
  });
});
