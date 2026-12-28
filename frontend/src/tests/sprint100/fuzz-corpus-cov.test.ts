import { verifyFuzzCorpusCov } from '../../modules/sprint100/fuzz-corpus-cov';

describe('verifyFuzzCorpusCov', () => {
  it('passes valid fuzz_corpus_cov_val inside [85, 100] pct_cov', () => {
    const res = verifyFuzzCorpusCov({ subjectId: 'vuln-100-a', measured: 92.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyFuzzCorpusCov({ subjectId: 'vuln-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyFuzzCorpusCov({ subjectId: '', measured: 92.5 })).toThrow('subjectId');
    expect(() => verifyFuzzCorpusCov({ subjectId: 'vuln-100-c', measured: -3 })).toThrow('fuzz_corpus_cov_val');
  });
});
