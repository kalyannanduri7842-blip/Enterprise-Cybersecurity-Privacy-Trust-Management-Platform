import { verifyClipboardClearS } from '../../modules/sprint100/clipboard-clear-s';

describe('verifyClipboardClearS', () => {
  it('passes valid clipboard_clear_s_val inside [5, 20] seconds', () => {
    const res = verifyClipboardClearS({ subjectId: 'vault-100-a', measured: 12.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 20 and invalid inputs', () => {
    expect(verifyClipboardClearS({ subjectId: 'vault-100-b', measured: 24.0 }).passed).toBe(false);
    expect(() => verifyClipboardClearS({ subjectId: '', measured: 12.5 })).toThrow('subjectId');
    expect(() => verifyClipboardClearS({ subjectId: 'vault-100-c', measured: -3 })).toThrow('clipboard_clear_s_val');
  });
});
