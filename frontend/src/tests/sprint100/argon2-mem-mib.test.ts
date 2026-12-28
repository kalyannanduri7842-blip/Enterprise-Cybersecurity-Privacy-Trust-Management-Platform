import { verifyArgon2MemMib } from '../../modules/sprint100/argon2-mem-mib';

describe('verifyArgon2MemMib', () => {
  it('passes valid argon2_mem_mib_val inside [64, 512] MiB', () => {
    const res = verifyArgon2MemMib({ subjectId: 'vault-100-a', measured: 288.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 512 and invalid inputs', () => {
    expect(verifyArgon2MemMib({ subjectId: 'vault-100-b', measured: 624.0 }).passed).toBe(false);
    expect(() => verifyArgon2MemMib({ subjectId: '', measured: 288.0 })).toThrow('subjectId');
    expect(() => verifyArgon2MemMib({ subjectId: 'vault-100-c', measured: -3 })).toThrow('argon2_mem_mib_val');
  });
});
