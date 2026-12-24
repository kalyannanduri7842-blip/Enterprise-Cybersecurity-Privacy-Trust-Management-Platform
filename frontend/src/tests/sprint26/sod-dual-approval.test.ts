import { checkSodDualApproval } from '../../modules/sprint26/sod-dual-approval';

describe('checkSodDualApproval', () => {
  it('passes valid sod_dual_approval_val readings within [2, 10] approvals', () => {
    const res = checkSodDualApproval({ targetId: 'soc2-26-a', reading: 6.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 10 and validates bounds', () => {
    expect(checkSodDualApproval({ targetId: 'soc2-26-b', reading: 14.0 }).passed).toBe(false);
    expect(() => checkSodDualApproval({ targetId: '', reading: 6.0 })).toThrow('targetId');
    expect(() => checkSodDualApproval({ targetId: 'soc2-26-c', reading: -2 })).toThrow('sod_dual_approval_val');
  });
});
