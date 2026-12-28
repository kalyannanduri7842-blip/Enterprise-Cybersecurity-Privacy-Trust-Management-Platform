import { verifySamlAssertionAge } from '../../modules/sprint100/saml-assertion-age';

describe('verifySamlAssertionAge', () => {
  it('passes valid saml_assertion_age_val inside [10, 180] seconds', () => {
    const res = verifySamlAssertionAge({ subjectId: 'auth-100-a', measured: 95.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 180 and invalid inputs', () => {
    expect(verifySamlAssertionAge({ subjectId: 'auth-100-b', measured: 222.5 }).passed).toBe(false);
    expect(() => verifySamlAssertionAge({ subjectId: '', measured: 95.0 })).toThrow('subjectId');
    expect(() => verifySamlAssertionAge({ subjectId: 'auth-100-c', measured: -3 })).toThrow('saml_assertion_age_val');
  });
});
