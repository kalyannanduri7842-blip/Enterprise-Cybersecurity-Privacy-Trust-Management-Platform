import { evaluateControlEvidenceTtl } from '../../modules/sprint25/control-evidence-ttl';

describe('evaluateControlEvidenceTtl', () => {
  it('approves nominal control_evidence_ttl_score values inside [1, 30] days', () => {
    const ok = evaluateControlEvidenceTtl({ entityKey: 'soc2-101', observedMetric: 15.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 30 and rejects negative inputs', () => {
    const over = evaluateControlEvidenceTtl({ entityKey: 'soc2-102', observedMetric: 37.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateControlEvidenceTtl({ entityKey: '', observedMetric: 15.5 })).toThrow('entityKey');
    expect(() => evaluateControlEvidenceTtl({ entityKey: 'soc2-103', observedMetric: -1 })).toThrow('control_evidence_ttl_score');
  });
});
