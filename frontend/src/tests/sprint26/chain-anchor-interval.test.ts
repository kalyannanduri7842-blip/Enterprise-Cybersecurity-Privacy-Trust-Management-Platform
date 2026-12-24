import { checkChainAnchorInterval } from '../../modules/sprint26/chain-anchor-interval';

describe('checkChainAnchorInterval', () => {
  it('passes valid chain_anchor_interval_val readings within [1, 6] hours', () => {
    const res = checkChainAnchorInterval({ targetId: 'audit-26-a', reading: 3.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 6 and validates bounds', () => {
    expect(checkChainAnchorInterval({ targetId: 'audit-26-b', reading: 10.0 }).passed).toBe(false);
    expect(() => checkChainAnchorInterval({ targetId: '', reading: 3.5 })).toThrow('targetId');
    expect(() => checkChainAnchorInterval({ targetId: 'audit-26-c', reading: -2 })).toThrow('chain_anchor_interval_val');
  });
});
