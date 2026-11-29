const WORD_NUMBERS = {
  zero: 0,
  one: 1,
  a: 1,
  an: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  half: 0.5,
  quarter: 0.25,
  // Common Hindi transliterated & native numerals
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  panch: 5,
  chhah: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  // Common Tamil transliterated & native numerals
  onnu: 1,
  onru: 1,
  rendu: 2,
  irandu: 2,
  moonu: 3,
  moondru: 3,
  naalu: 4,
  naanku: 4,
  anju: 5,
  aindhu: 5,
  aaru: 6,
  ezhu: 7,
  ettu: 8,
  onbadhu: 9,
  paththu: 10,
  'ஒன்று': 1,
  'இரண்டு': 2,
  'மூன்று': 3,
  'நான்கு': 4,
  'ஐந்து': 5,
};

/**
 * Parse numeric or word quantity token(s), including compound words like "twenty five".
 */
function parseQuantityToken(rawToken) {
  if (rawToken === null || rawToken === undefined) return null;
  const cleaned = String(rawToken).trim().toLowerCase();
  if (!cleaned) return null;

  if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : null;
  }

  if (Object.prototype.hasOwnProperty.call(WORD_NUMBERS, cleaned)) {
    return WORD_NUMBERS[cleaned];
  }

  // Handle hyphenated or space-separated compound English numbers like "twenty-five"
  const parts = cleaned.split(/[\s-]+/).filter(Boolean);
  if (parts.length === 2 && parts[0] in WORD_NUMBERS && parts[1] in WORD_NUMBERS) {
    const tens = WORD_NUMBERS[parts[0]];
    const ones = WORD_NUMBERS[parts[1]];
    if (tens >= 20 && tens % 10 === 0 && ones > 0 && ones < 10) {
      return tens + ones;
    }
  }

  return null;
}

module.exports = {
  WORD_NUMBERS,
  parseQuantityToken,
};
