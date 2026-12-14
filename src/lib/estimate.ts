// Free-demo estimate. Deliberately simple and fully visible: every number
// the owner sees comes from their own inputs and the assumptions below,
// which the page lists word for word. It is an estimate, not a promise.

export const PRICE_PER_MONTH = 20;

export const ASSUMPTIONS = {
  visitsPerCustomer: 2, // a typical customer comes in about twice a month
  joinRate: [0.1, 0.25] as const, // share of monthly customers who add the card within ~3 months
  extraVisits: [0.25, 0.6] as const, // extra visits a month per member
  rewardCostShare: 0.35, // what a free item costs you, as a share of its price
};

export const ASSUMPTION_TEXT = [
  `Your customers visit about ${ASSUMPTIONS.visitsPerCustomer} times a month on average.`,
  `${ASSUMPTIONS.joinRate[0] * 100}% to ${ASSUMPTIONS.joinRate[1] * 100}% of them add your card within about three months.`,
  `Each member comes in ${ASSUMPTIONS.extraVisits[0]} to ${ASSUMPTIONS.extraVisits[1]} extra times a month, roughly one extra visit every two to four months.`,
  `A free reward costs you about ${ASSUMPTIONS.rewardCostShare * 100}% of its menu price.`,
];

export interface EstimateInput {
  customersPerDay: number;
  avgTicket: number;
  openDays: number;
  stampsRequired: number;
}

export interface Estimate {
  monthlyCustomers: number;
  members: [number, number];
  extraVisits: [number, number];
  extraSales: [number, number];
  rewardCost: [number, number];
  net: [number, number];
  breakEvenVisits: number;
}

const round = (n: number, to: number) => Math.max(0, Math.round(n / to) * to);

export function estimate(i: EstimateInput): Estimate | null {
  if (!(i.customersPerDay > 0 && i.avgTicket > 0 && i.openDays > 0 && i.stampsRequired > 0)) return null;
  const transactions = i.customersPerDay * i.openDays;
  const unique = transactions / ASSUMPTIONS.visitsPerCustomer;
  const calc = (k: 0 | 1) => {
    const members = unique * ASSUMPTIONS.joinRate[k];
    const extra = members * ASSUMPTIONS.extraVisits[k];
    const sales = extra * i.avgTicket;
    const memberVisits = members * (ASSUMPTIONS.visitsPerCustomer + ASSUMPTIONS.extraVisits[k]);
    const rewards = memberVisits / i.stampsRequired;
    const cost = rewards * i.avgTicket * ASSUMPTIONS.rewardCostShare;
    return { members, extra, sales, cost, net: sales - cost - PRICE_PER_MONTH };
  };
  const lo = calc(0);
  const hi = calc(1);
  return {
    monthlyCustomers: Math.round(unique),
    members: [round(lo.members, 5), round(hi.members, 5)],
    extraVisits: [round(lo.extra, 5), round(hi.extra, 5)],
    extraSales: [round(lo.sales, 10), round(hi.sales, 10)],
    rewardCost: [round(lo.cost, 10), round(hi.cost, 10)],
    net: [round(lo.net, 10), round(hi.net, 10)],
    breakEvenVisits: Math.ceil(PRICE_PER_MONTH / i.avgTicket),
  };
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const range = (r: [number, number], fmt: (n: number) => string = (n) => n.toLocaleString("en-US")) =>
  r[0] === r[1] ? fmt(r[0]) : `${fmt(r[0])}–${fmt(r[1])}`;
