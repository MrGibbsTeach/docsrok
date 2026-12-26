const WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19]

/**
 * Checks an ABN with the published checksum. This catches typos and missing
 * digits. It does not prove the ABN is registered or belongs to this business.
 */
export function isValidAbn(input: string): boolean {
  const digits = input.replace(/\s/g, '')
  if (!/^\d{11}$/.test(digits)) return false
  const sum = [...digits].reduce((t, d, i) => t + (Number(d) - (i === 0 ? 1 : 0)) * WEIGHTS[i], 0)
  return sum % 89 === 0
}

/** "12345678901" -> "12 345 678 901" */
export function formatAbn(input: string): string {
  return input.replace(/\s/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')
}

export const ABN_ERROR = "That ABN doesn't look right. An ABN has 11 digits. Check it, or leave it blank."
