/**
 * Utility functions for points-to-money conversion
 */

export interface ConversionRate {
  redemption_points: number;
  redemption_value: string;
  currency: string;
}

/**
 * Convert points to monetary value based on redemption rate
 * @param points - Number of points to convert
 * @param redemptionPoints - Points needed for redemption (e.g., 100)
 * @param redemptionValue - Dollar value of redemption (e.g., "1.00")
 * @returns Formatted money string (e.g., "$48.80")
 */
export function pointsToMoney(
  points: number,
  redemptionPoints: number = 100,
  redemptionValue: string = '1.00'
): number {
  const valuePerPoint = parseFloat(redemptionValue) / redemptionPoints;
  return points * valuePerPoint;
}

/**
 * Format money value with currency symbol
 * @param amount - Dollar amount
 * @param currency - Currency code (default: USD)
 * @returns Formatted string (e.g., "$48.80")
 */
export function formatMoney(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get conversion rate description
 * @param redemptionPoints - Points needed for redemption
 * @param redemptionValue - Dollar value of redemption
 * @returns Description string (e.g., "100 points = $1.00")
 */
export function getConversionRateText(
  redemptionPoints: number = 100,
  redemptionValue: string = '1.00'
): string {
  return `${redemptionPoints} points = $${redemptionValue}`;
}
