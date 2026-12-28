import { verifyRefreshReuseBan } from '../../modules/sprint100/refresh-reuse-ban';

describe('verifyRefreshReuseBan', () => {
  it('passes valid refresh_reuse_ban_val inside [1, 1] cycles', () => {
    const res = verifyRefreshReuseBan({ subjectId: 'auth-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyRefreshReuseBan({ subjectId: 'auth-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyRefreshReuseBan({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyRefreshReuseBan({ subjectId: 'auth-100-c', measured: -3 })).toThrow('refresh_reuse_ban_val');
  });
});
