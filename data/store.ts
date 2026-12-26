export const storeContact = {
  email: "rodrigokato@gmail.com",
  whatsappNumber: "5511942935847"
} as const;

// Shipping is sent from Brazil by Correios Exporta Fácil "Econômico"
// (18-22 business days). Real quotes on 26 Dec 2026, origin CEP 05616-100:
//   up to 500 g R$220 | 1 kg R$234 | 2 kg R$287  (≈ ¥6,300 / ¥6,700 / ¥8,200
//   at R$1 = ¥28.66), plus ~8% buffer for FX/fuel, rounded to ¥100.
//   The 3 kg band is extrapolated (+~R$53 per extra kg), not quoted.
// Re-quote and update these numbers whenever the exchange rate or tariff moves.
export const shippingEstimateTiers = [
  { maxWeightGrams: 500, estimatedYen: 6800 },
  { maxWeightGrams: 1000, estimatedYen: 7200 },
  { maxWeightGrams: 2000, estimatedYen: 8900 },
  { maxWeightGrams: 3000, estimatedYen: 10500 }
] as const;

// Orders whose products total (after any kit discount) reach this amount ship
// free. Kept below ¥16,666, the personal-import limit for duty-free delivery.
export const freeShippingThresholdYen = 16000;

export function getShippingYen(totalWeightGrams: number, merchandiseYen: number): number {
  if (totalWeightGrams <= 0 || merchandiseYen >= freeShippingThresholdYen) {
    return 0;
  }

  const tier =
    shippingEstimateTiers.find((candidate) => totalWeightGrams <= candidate.maxWeightGrams) ??
    shippingEstimateTiers[shippingEstimateTiers.length - 1];

  return tier.estimatedYen;
}
