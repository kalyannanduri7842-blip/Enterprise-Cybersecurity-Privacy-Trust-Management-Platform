import { checkCookieConsentTtl } from '../../modules/sprint26/cookie-consent-ttl';

describe('checkCookieConsentTtl', () => {
  it('passes valid cookie_consent_ttl_val readings within [1, 180] days', () => {
    const res = checkCookieConsentTtl({ targetId: 'privacy-26-a', reading: 90.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 180 and validates bounds', () => {
    expect(checkCookieConsentTtl({ targetId: 'privacy-26-b', reading: 224.75 }).passed).toBe(false);
    expect(() => checkCookieConsentTtl({ targetId: '', reading: 90.5 })).toThrow('targetId');
    expect(() => checkCookieConsentTtl({ targetId: 'privacy-26-c', reading: -2 })).toThrow('cookie_consent_ttl_val');
  });
});
