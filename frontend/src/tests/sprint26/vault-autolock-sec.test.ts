import { checkVaultAutolockSec } from '../../modules/sprint26/vault-autolock-sec';

describe('checkVaultAutolockSec', () => {
  it('passes valid vault_autolock_sec_val readings within [30, 300] seconds', () => {
    const res = checkVaultAutolockSec({ targetId: 'vault-26-a', reading: 165.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 300 and validates bounds', () => {
    expect(checkVaultAutolockSec({ targetId: 'vault-26-b', reading: 367.5 }).passed).toBe(false);
    expect(() => checkVaultAutolockSec({ targetId: '', reading: 165.0 })).toThrow('targetId');
    expect(() => checkVaultAutolockSec({ targetId: 'vault-26-c', reading: -2 })).toThrow('vault_autolock_sec_val');
  });
});
