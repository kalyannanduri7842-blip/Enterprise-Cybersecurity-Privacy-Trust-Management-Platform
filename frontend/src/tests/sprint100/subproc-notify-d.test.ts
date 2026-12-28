import { verifySubprocNotifyD } from '../../modules/sprint100/subproc-notify-d';

describe('verifySubprocNotifyD', () => {
  it('passes valid subproc_notify_d_val inside [30, 90] days', () => {
    const res = verifySubprocNotifyD({ subjectId: 'vendor-100-a', measured: 60.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifySubprocNotifyD({ subjectId: 'vendor-100-b', measured: 105.0 }).passed).toBe(false);
    expect(() => verifySubprocNotifyD({ subjectId: '', measured: 60.0 })).toThrow('subjectId');
    expect(() => verifySubprocNotifyD({ subjectId: 'vendor-100-c', measured: -3 })).toThrow('subproc_notify_d_val');
  });
});
