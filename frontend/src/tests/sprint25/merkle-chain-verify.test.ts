import { evaluateMerkleChainVerify } from '../../modules/sprint25/merkle-chain-verify';

describe('evaluateMerkleChainVerify', () => {
  it('approves nominal merkle_chain_verify_score values inside [99, 100] pct_valid', () => {
    const ok = evaluateMerkleChainVerify({ entityKey: 'audit-101', observedMetric: 99.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateMerkleChainVerify({ entityKey: 'audit-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateMerkleChainVerify({ entityKey: '', observedMetric: 99.5 })).toThrow('entityKey');
    expect(() => evaluateMerkleChainVerify({ entityKey: 'audit-103', observedMetric: -1 })).toThrow('merkle_chain_verify_score');
  });
});
