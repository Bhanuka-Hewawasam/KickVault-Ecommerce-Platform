// Helpers for the checkout card form. Payment is not processed yet, but the
// form should still catch obvious typos before an order is placed.

export const formatCardNumber = (value) =>
  value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

export const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

// Luhn checksum used by all major card networks.
export const passesLuhn = (number) => {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let digit = Number(number[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
};

/** Returns an error message, or an empty string when the card details look valid. */
export const validateCard = ({ cardName, cardNumber, expiry, cvv }, now = new Date()) => {
  if (!cardName || cardName.trim().length < 2) return 'Please enter the name on the card.';

  const digits = (cardNumber || '').replace(/\s/g, '');
  if (!/^\d{13,16}$/.test(digits) || !passesLuhn(digits)) return 'Card number is not valid.';

  const match = /^(\d{2})\/(\d{2})$/.exec(expiry || '');
  if (!match) return 'Expiry must be in MM/YY format.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return 'Expiry month must be between 01 and 12.';
  // A card is valid until the end of its expiry month.
  if (new Date(year, month, 1) <= now) return 'This card has expired.';

  if (!/^\d{3}$/.test(cvv || '')) return 'CVV must be 3 digits.';
  return '';
};
