/** Money formatting for the PennyPinch page, with a switch that masks every amount.
 *
 *  While amounts are hidden, each digit of a formatted amount becomes an 8 ("£8,888.88"), so the
 *  blurred figures keep their length but show nothing. The page flips the switch before its panels
 *  render. */

let masked = false

/** Turn masking on or off for every amount formatted after this. */
export function maskAmounts(on: boolean): void {
  masked = on
}

/** An amount in the given currency, always with its pence ("£1,234.56"), or "£8,888.88" while
 *  masked. Options can override, as the chart's compact axis ticks do ("£12k"). */
export function money(value: number, currency: string, options: Intl.NumberFormatOptions = {}): string {
  const text = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }).format(value)
  return masked ? text.replace(/\d/g, '8') : text
}
