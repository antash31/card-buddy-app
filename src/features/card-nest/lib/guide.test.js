/* global it, expect, describe */
// #genai: The wallet guide picks one step, in order, and never guesses while data is loading.
import { stepCopy, walletGuide } from './guide';

const credit = (...statuses) => statuses.map((status) => ({ status }));
const points = (...rows) => rows.map(([status, balance]) => ({ status, balance }));

describe('walletGuide', () => {
  it('asks for the audit first once there are cards', () => {
    const guide = walletGuide({ cardCount: 2, auditDone: false, creditCards: credit('setup_needed'), pointsCards: [] });
    expect(guide.ready).toBe(true);
    expect(guide.next.id).toBe('audit');
    expect(guide.doneCount).toBe(2); // cards, and points (nothing to enter)
  });

  it('waits while an earlier step is still loading', () => {
    const guide = walletGuide({ cardCount: 2, auditDone: undefined, creditCards: credit('setup_needed'), pointsCards: [] });
    expect(guide.ready).toBe(false);
    expect(guide.next).toBeNull();
  });

  it('does not wait for a later step once an earlier one is open', () => {
    const guide = walletGuide({ cardCount: 1, auditDone: false, creditCards: undefined, pointsCards: undefined });
    expect(guide.ready).toBe(true);
    expect(guide.next.id).toBe('audit');
  });

  it('counts cards missing a limit or a statement date', () => {
    const guide = walletGuide({
      cardCount: 3,
      auditDone: true,
      creditCards: credit('setup_needed', 'limit_only', 'within'),
      pointsCards: [],
    });
    expect(guide.next).toMatchObject({ id: 'limits', count: 2 });
    expect(stepCopy(guide.next).body).toMatch(/^2 cards have/);
  });

  it('only asks for balances a route could value', () => {
    const guide = walletGuide({
      cardCount: 3,
      auditDone: true,
      creditCards: credit('within'),
      pointsCards: points(['no_routes', null], ['ok', null], ['unvalued', 1200]),
    });
    expect(guide.next).toMatchObject({ id: 'points', count: 1 });
    expect(stepCopy(guide.next).body).toMatch(/^1 card earns/);
  });

  it('moves past a skipped step, and is complete only when every step is done', () => {
    const input = { cardCount: 1, auditDone: false, creditCards: credit('within'), pointsCards: points(['ok', 0]) };
    expect(walletGuide({ ...input, skipped: ['audit'] })).toMatchObject({ next: null, complete: false });
    expect(walletGuide({ ...input, auditDone: true })).toMatchObject({ next: null, complete: true, doneCount: 4 });
  });

  it('leaves a failed query out of the suggestion without calling it done', () => {
    const guide = walletGuide({ cardCount: 1, auditDone: true, creditCards: null, pointsCards: points(['ok', null]) });
    expect(guide.next.id).toBe('points');
    expect(guide.doneCount).toBe(2);
    expect(guide.complete).toBe(false);
  });
});
