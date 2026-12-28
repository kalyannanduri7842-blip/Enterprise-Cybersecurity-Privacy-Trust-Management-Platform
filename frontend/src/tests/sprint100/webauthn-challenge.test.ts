import { verifyWebauthnChallenge } from '../../modules/sprint100/webauthn-challenge';

describe('verifyWebauthnChallenge', () => {
  it('passes valid webauthn_challenge_val inside [30, 120] seconds', () => {
    const res = verifyWebauthnChallenge({ subjectId: 'auth-100-a', measured: 75.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 120 and invalid inputs', () => {
    expect(verifyWebauthnChallenge({ subjectId: 'auth-100-b', measured: 142.5 }).passed).toBe(false);
    expect(() => verifyWebauthnChallenge({ subjectId: '', measured: 75.0 })).toThrow('subjectId');
    expect(() => verifyWebauthnChallenge({ subjectId: 'auth-100-c', measured: -3 })).toThrow('webauthn_challenge_val');
  });
});
