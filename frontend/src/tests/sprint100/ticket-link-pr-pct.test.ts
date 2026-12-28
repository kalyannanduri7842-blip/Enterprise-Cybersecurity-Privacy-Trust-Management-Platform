import { verifyTicketLinkPrPct } from '../../modules/sprint100/ticket-link-pr-pct';

describe('verifyTicketLinkPrPct', () => {
  it('passes valid ticket_link_pr_pct_val inside [98, 100] pct', () => {
    const res = verifyTicketLinkPrPct({ subjectId: 'soc2-100-a', measured: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyTicketLinkPrPct({ subjectId: 'soc2-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyTicketLinkPrPct({ subjectId: '', measured: 99.0 })).toThrow('subjectId');
    expect(() => verifyTicketLinkPrPct({ subjectId: 'soc2-100-c', measured: -3 })).toThrow('ticket_link_pr_pct_val');
  });
});
