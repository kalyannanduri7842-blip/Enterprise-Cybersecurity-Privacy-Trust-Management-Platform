import { verifyOauthAppGrant } from '../../modules/sprint100/oauth-app-grant';

describe('verifyOauthAppGrant', () => {
  it('passes valid oauth_app_grant_val inside [0, 0] unverified', () => {
    const res = verifyOauthAppGrant({ subjectId: 'siem-100-a', measured: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0 and invalid inputs', () => {
    expect(verifyOauthAppGrant({ subjectId: 'siem-100-b', measured: 4.0 }).passed).toBe(false);
    expect(() => verifyOauthAppGrant({ subjectId: '', measured: 0.0 })).toThrow('subjectId');
    expect(() => verifyOauthAppGrant({ subjectId: 'siem-100-c', measured: -3 })).toThrow('oauth_app_grant_val');
  });
});
