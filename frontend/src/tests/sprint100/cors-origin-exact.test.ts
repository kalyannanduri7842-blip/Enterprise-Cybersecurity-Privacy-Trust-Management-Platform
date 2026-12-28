import { verifyCorsOriginExact } from '../../modules/sprint100/cors-origin-exact';

describe('verifyCorsOriginExact', () => {
  it('passes valid cors_origin_exact_val inside [0, 0] wildcards', () => {
    const res = verifyCorsOriginExact({ subjectId: 'headers-100-a', measured: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0 and invalid inputs', () => {
    expect(verifyCorsOriginExact({ subjectId: 'headers-100-b', measured: 4.0 }).passed).toBe(false);
    expect(() => verifyCorsOriginExact({ subjectId: '', measured: 0.0 })).toThrow('subjectId');
    expect(() => verifyCorsOriginExact({ subjectId: 'headers-100-c', measured: -3 })).toThrow('cors_origin_exact_val');
  });
});
