import { checkKekHsmAttestation } from '../../modules/sprint26/kek-hsm-attestation';

describe('checkKekHsmAttestation', () => {
  it('passes valid kek_hsm_attestation_val readings within [1, 365] days', () => {
    const res = checkKekHsmAttestation({ targetId: 'vault-26-a', reading: 183.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 365 and validates bounds', () => {
    expect(checkKekHsmAttestation({ targetId: 'vault-26-b', reading: 456.0 }).passed).toBe(false);
    expect(() => checkKekHsmAttestation({ targetId: '', reading: 183.0 })).toThrow('targetId');
    expect(() => checkKekHsmAttestation({ targetId: 'vault-26-c', reading: -2 })).toThrow('kek_hsm_attestation_val');
  });
});
