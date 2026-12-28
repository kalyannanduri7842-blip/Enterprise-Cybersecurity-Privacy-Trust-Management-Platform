import { verifyMeanTimePatch } from '../../modules/sprint100/mean-time-patch';

describe('verifyMeanTimePatch', () => {
  it('passes valid mean_time_patch_val inside [0.5, 7] days', () => {
    const res = verifyMeanTimePatch({ subjectId: 'analytics-100-a', measured: 3.75 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 7 and invalid inputs', () => {
    expect(verifyMeanTimePatch({ subjectId: 'analytics-100-b', measured: 11.0 }).passed).toBe(false);
    expect(() => verifyMeanTimePatch({ subjectId: '', measured: 3.75 })).toThrow('subjectId');
    expect(() => verifyMeanTimePatch({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('mean_time_patch_val');
  });
});
