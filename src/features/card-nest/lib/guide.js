// #genai: The wallet set-up path: which one thing the Card Nest should ask for next.
//
// Every tool works better with one more fact from the user — spend for the audit, a limit for CIBIL
// Protector, a balance for the Points Bank. Rather than leaving the user to work out the order from
// five rows, the Card Nest asks for exactly one at a time, in the order where each answer pays off
// soonest: spend first (it drives the audit, categorisation and Card Finder), then limits, then
// balances.
//
// Pure: the screen hands in what the queries returned. A query that has not answered yet is
// `undefined` (the guide waits rather than guessing); one that failed is `null` (its step is left
// out of the suggestion but still counts as not done).

export const GUIDE_STEPS = ['cards', 'audit', 'limits', 'points'];

const NEEDS_LIMIT = new Set(['setup_needed', 'limit_only']);

function stepState(value, isDone) {
  if (value === undefined) return 'loading';
  if (value === null) return 'unavailable';
  return isDone(value) ? 'done' : 'todo';
}

/**
 * @param {object} input
 * @param {number} input.cardCount active cards in the nest
 * @param {boolean|null|undefined} input.auditDone
 * @param {Array|null|undefined} input.creditCards `GET /credit-health` cards
 * @param {Array|null|undefined} input.pointsCards `GET /points-bank` cards
 * @param {string[]} [input.skipped] step ids the user put off this session
 */
export function walletGuide({ cardCount, auditDone, creditCards, pointsCards, skipped = [] }) {
  const missingLimits = Array.isArray(creditCards)
    ? creditCards.filter((card) => NEEDS_LIMIT.has(card.status)).length
    : creditCards;
  // A card with no redemption data has nothing a balance could be valued against, so it is not asked.
  const missingBalances = Array.isArray(pointsCards)
    ? pointsCards.filter((card) => card.status !== 'no_routes' && card.balance === null).length
    : pointsCards;

  const steps = [
    { id: 'cards', state: cardCount > 0 ? 'done' : 'todo', count: cardCount },
    { id: 'audit', state: stepState(auditDone, (done) => done === true) },
    { id: 'limits', state: stepState(missingLimits, (count) => count === 0), count: missingLimits },
    { id: 'points', state: stepState(missingBalances, (count) => count === 0), count: missingBalances },
  ];

  const doneCount = steps.filter((step) => step.state === 'done').length;

  // Wait for every step before the first open one has answered, so the card never shows one step
  // and then swaps to an earlier one a moment later.
  let next = null;
  let ready = true;
  for (const step of steps) {
    if (step.state === 'loading') {
      ready = false;
      break;
    }
    if (step.state === 'todo' && !skipped.includes(step.id)) {
      next = step;
      break;
    }
  }

  return {
    ready,
    steps,
    doneCount,
    total: steps.length,
    next,
    complete: doneCount === steps.length,
  };
}

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** What the guide card says for a step. Codes in, sentences out; the API never sends prose. */
export function stepCopy(step) {
  switch (step?.id) {
    case 'cards':
      return {
        title: 'Add the cards in your wallet',
        body: 'Card Buddy only ever advises on the cards in this list.',
        action: 'Add a card',
        route: '/add-card',
      };
    case 'audit':
      return {
        title: 'Tell Card Buddy what you spend',
        body: 'A rough month of spend, set with sliders. It shows which cards earn their fee and which card to use for what.',
        action: 'Start the wallet audit',
        route: '/wallet-audit',
      };
    case 'limits':
      return {
        title: 'Add your credit limits',
        body: `${plural(step.count, 'card has', 'cards have')} no limit or statement date yet. With both, CIBIL Protector shows how much of each card is safe to use.`,
        action: 'Add limits',
        route: '/credit-health',
      };
    case 'points':
      return {
        title: 'Enter your points balances',
        body: `${plural(step.count, 'card earns', 'cards earn')} points with no balance entered. Add the balance from your bank app to see what it is worth in rupees.`,
        action: 'Enter balances',
        route: '/points-bank',
      };
    default:
      return null;
  }
}

/** The card once nothing is left to ask: the everyday answer the set-up was for. */
export const COMPLETE_COPY = {
  title: 'Your wallet is set up',
  body: 'Check which card to use for each kind of spend before you pay.',
  action: 'Which card for what',
  route: '/wallet-categories',
};
