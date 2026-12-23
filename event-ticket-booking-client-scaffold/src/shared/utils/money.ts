const MAX_MINOR_AMOUNT = 2_147_483_647;

export function getCurrencyFractionDigits(currency: string): number {
  return (
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

/**
 * Converts a user-entered major-unit decimal string into the integer minor-unit
 * amount expected by the API. String arithmetic avoids floating-point rounding.
 */
export function parseMajorToMinorUnits(value: string, currency: string): number {
  const normalized = value.trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(normalized);
  if (!match) throw new RangeError('Enter a valid non-negative price.');

  const fractionDigits = getCurrencyFractionDigits(currency);
  const whole = match[1];
  const fraction = match[2] ?? '';
  if (fraction.length > fractionDigits) {
    throw new RangeError(
      fractionDigits === 0
        ? `${currency.toUpperCase()} does not support decimal places.`
        : `Use no more than ${fractionDigits} decimal places for ${currency.toUpperCase()}.`,
    );
  }

  const scale = 10 ** fractionDigits;
  const fractionalAmount = fractionDigits === 0 ? 0 : Number(fraction.padEnd(fractionDigits, '0'));
  const amount = Number(whole) * scale + fractionalAmount;
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > MAX_MINOR_AMOUNT) {
    throw new RangeError('Price is outside the supported amount range.');
  }
  return amount;
}

export function formatMinorCurrency(amount: number, currency: string, locale = 'en'): string {
  const fractionDigits = getCurrencyFractionDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount / 10 ** fractionDigits);
}

export function formatMinorAmountInput(amount: number, currency: string): string {
  const fractionDigits = getCurrencyFractionDigits(currency);
  return new Intl.NumberFormat('en', {
    style: 'decimal',
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(amount / 10 ** fractionDigits);
}
