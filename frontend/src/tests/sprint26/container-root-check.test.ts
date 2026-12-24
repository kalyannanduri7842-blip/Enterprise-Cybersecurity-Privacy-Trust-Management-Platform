import { checkContainerRootCheck } from '../../modules/sprint26/container-root-check';

describe('checkContainerRootCheck', () => {
  it('passes valid container_root_check_val readings within [100, 100] pct', () => {
    const res = checkContainerRootCheck({ targetId: 'vuln-26-a', reading: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkContainerRootCheck({ targetId: 'vuln-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkContainerRootCheck({ targetId: '', reading: 100.0 })).toThrow('targetId');
    expect(() => checkContainerRootCheck({ targetId: 'vuln-26-c', reading: -2 })).toThrow('container_root_check_val');
  });
});
