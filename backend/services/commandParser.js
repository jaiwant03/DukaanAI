const { parseQuantityToken } = require('../utils/numberParser');

const UNIT_WORDS = new Set([
  'packet',
  'packets',
  'pkt',
  'pkts',
  'pack',
  'packs',
  'litre',
  'litres',
  'liter',
  'liters',
  'l',
  'ltr',
  'ltrs',
  'kg',
  'kgs',
  'kilogram',
  'kilograms',
  'kilo',
  'kilos',
  'gram',
  'grams',
  'g',
  'gm',
  'gms',
  'bottle',
  'bottles',
  'piece',
  'pieces',
  'pcs',
  'pc',
  'bag',
  'bags',
  'box',
  'boxes',
  'tin',
  'tins',
  'unit',
  'units',
  'can',
  'cans',
  'dozen',
  'dozens',
]);

// Common Indian retail aliases (English / Hinglish / Tamil transliterated) mapped to canonical product terms
const TERM_SYNONYMS = {
  chawal: 'rice',
  arisi: 'rice',
  'अरिसी': 'rice',
  'चावल': 'rice',
  'அரிசி': 'rice',
  tel: 'oil',
  ennai: 'oil',
  'तेल': 'oil',
  'எண்ணெய்': 'oil',
  chini: 'sugar',
  shakkar: 'sugar',
  sarkarai: 'sugar',
  'चीनी': 'sugar',
  'சர்க்கரை': 'sugar',
  doodh: 'milk',
  paal: 'milk',
  'दूध': 'milk',
  'பால்': 'milk',
  atta: 'wheat flour',
  aata: 'wheat flour',
  gehu: 'wheat flour',
  maavu: 'wheat flour',
  'आटा': 'wheat flour',
  'கோதுமை': 'wheat flour',
  chai: 'tea',
  'chai patti': 'tea powder',
  theeyilai: 'tea',
  'चाय': 'tea',
  'தேயிலை': 'tea',
};

const PACKAGING_TOKENS = new Set(['packet', 'packets', 'pack', 'packs', 'bag', 'bags', 'bottle', 'bottles']);

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .replace(/[.,!?;:"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function singularizeWord(word) {
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('s') && word.length > 3 && !word.endsWith('ss')) {
    return word.slice(0, -1);
  }
  return word;
}

function applySynonyms(phrase) {
  let updated = normalizeText(phrase);
  for (const [alias, target] of Object.entries(TERM_SYNONYMS)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, 'gi');
    updated = updated.replace(regex, `$1${target}`);
  }
  return updated.replace(/\s+/g, ' ').trim();
}

function buildProductIndex(products) {
  return products.map((product) => {
    const fullName = product.productName || '';
    const withoutParen = fullName.replace(/\([^)]*\)/g, '').trim();
    const fullNorm = normalizeText(fullName);
    const baseNorm = normalizeText(withoutParen);
    const coreTokens = baseNorm
      .split(' ')
      .filter((token) => token && !PACKAGING_TOKENS.has(token));
    const coreNorm = coreTokens.join(' ');
    const fullTokens = new Set(
      fullNorm
        .split(' ')
        .filter(Boolean)
        .map(singularizeWord)
    );

    return {
      product,
      fullNorm,
      baseNorm,
      coreNorm,
      fullTokens,
    };
  });
}

function matchProductPhrase(rawPhrase, indexedProducts) {
  const cleanedPhrase = applySynonyms(rawPhrase);
  if (!cleanedPhrase) {
    return { status: 'EMPTY' };
  }

  // Strip stray leading "of" or trailing packaging words if needed during token matching
  const queryNorm = cleanedPhrase.replace(/^of\s+/i, '').trim();
  const queryTokensRaw = queryNorm.split(' ').filter(Boolean);
  const queryTokens = queryTokensRaw.map(singularizeWord);

  // Tier 1: Exact match against fullNorm, baseNorm, or coreNorm
  const exactMatches = indexedProducts.filter(
    (entry) =>
      entry.fullNorm === queryNorm ||
      entry.baseNorm === queryNorm ||
      entry.coreNorm === queryNorm
  );

  if (exactMatches.length === 1) {
    return { status: 'MATCHED', product: exactMatches[0].product };
  }
  if (exactMatches.length > 1) {
    return {
      status: 'AMBIGUOUS',
      query: rawPhrase.trim(),
      candidates: exactMatches.map((entry) => entry.product.productName),
    };
  }

  // Tier 2: Every meaningful token in query appears in product's normalized tokens
  const tokenMatches = indexedProducts.filter((entry) =>
    queryTokens.every((token) => entry.fullTokens.has(token))
  );

  if (tokenMatches.length === 1) {
    return { status: 'MATCHED', product: tokenMatches[0].product };
  }
  if (tokenMatches.length > 1) {
    return {
      status: 'AMBIGUOUS',
      query: rawPhrase.trim(),
      candidates: tokenMatches.map((entry) => entry.product.productName),
    };
  }

  // Tier 3: Try stripping packaging words from query (e.g., "rice bag" when DB has "Rice packet")
  const strippedTokens = queryTokens.filter((token) => !PACKAGING_TOKENS.has(token) && !UNIT_WORDS.has(token));
  if (strippedTokens.length > 0 && strippedTokens.length < queryTokens.length) {
    const strippedMatches = indexedProducts.filter((entry) =>
      strippedTokens.every((token) => entry.fullTokens.has(token))
    );
    if (strippedMatches.length === 1) {
      return { status: 'MATCHED', product: strippedMatches[0].product };
    }
    if (strippedMatches.length > 1) {
      return {
        status: 'AMBIGUOUS',
        query: rawPhrase.trim(),
        candidates: strippedMatches.map((entry) => entry.product.productName),
      };
    }
  }

  return {
    status: 'UNKNOWN',
    query: rawPhrase.trim(),
  };
}

function extractQuantityAndProductFromSegment(rawSegment) {
  let segment = String(rawSegment || '').trim();
  if (!segment) return null;

  // Remove trailing punctuation and polite suffixes
  segment = segment
    .replace(/[.!?]+$/g, '')
    .replace(/\b(please|only|thanks|thank you)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!segment) return null;

  const tokens = segment.split(' ');
  let quantity = null;
  let unit = null;
  let remainingTokens = [...tokens];

  // Check compound 2-word English number at start (e.g. "twenty five packets of rice")
  if (remainingTokens.length >= 2) {
    const compoundQty = parseQuantityToken(`${remainingTokens[0]} ${remainingTokens[1]}`);
    if (compoundQty !== null) {
      quantity = compoundQty;
      remainingTokens = remainingTokens.slice(2);
    }
  }

  // Check single leading quantity token (numeric or word)
  if (quantity === null && remainingTokens.length >= 1) {
    // Support compact formats like "5kg" or "3L"
    const compactMatch = remainingTokens[0].match(/^([+-]?\d+(?:\.\d+)?)([a-zA-Z]+)$/);
    if (compactMatch && UNIT_WORDS.has(compactMatch[2].toLowerCase())) {
      quantity = Number(compactMatch[1]);
      unit = compactMatch[2].toLowerCase();
      remainingTokens = remainingTokens.slice(1);
    } else {
      const singleQty = parseQuantityToken(remainingTokens[0]);
      if (singleQty !== null) {
        quantity = singleQty;
        remainingTokens = remainingTokens.slice(1);
      }
    }
  }

  // Handle "rice x 5" or "rice 5 packets" if no leading number was present
  if (quantity === null && remainingTokens.length >= 2) {
    const lastToken = remainingTokens[remainingTokens.length - 1].toLowerCase();
    const secondLastToken = remainingTokens[remainingTokens.length - 2].toLowerCase();

    if (UNIT_WORDS.has(lastToken)) {
      const trailingQty = parseQuantityToken(secondLastToken);
      if (trailingQty !== null && remainingTokens.length >= 3) {
        quantity = trailingQty;
        unit = lastToken;
        remainingTokens = remainingTokens.slice(0, -2);
      }
    } else {
      const trailingQty = parseQuantityToken(lastToken);
      if (trailingQty !== null) {
        quantity = trailingQty;
        remainingTokens = remainingTokens.slice(0, -1);
      }
    }
  }

  // Strip unit immediately after leading quantity (e.g., "packets of rice" -> unit "packets", product "rice")
  if (quantity !== null && remainingTokens.length > 0) {
    const firstLower = remainingTokens[0].toLowerCase();
    if (UNIT_WORDS.has(firstLower) && remainingTokens.length > 1) {
      unit = unit || firstLower;
      remainingTokens = remainingTokens.slice(1);
    }
    if (remainingTokens[0] && remainingTokens[0].toLowerCase() === 'of' && remainingTokens.length > 1) {
      remainingTokens = remainingTokens.slice(1);
    }
  }

  // Strip trailing unit word ONLY when it's not the only word (e.g., "rice packets" -> "rice")
  if (remainingTokens.length > 1) {
    const lastLower = remainingTokens[remainingTokens.length - 1].toLowerCase();
    if (UNIT_WORDS.has(lastLower)) {
      unit = unit || lastLower;
      remainingTokens = remainingTokens.slice(0, -1);
    }
  }

  // Strip trailing/leading "x" multiplier marker
  if (remainingTokens[remainingTokens.length - 1]?.toLowerCase() === 'x') {
    remainingTokens = remainingTokens.slice(0, -1);
  }

  const productPhrase = remainingTokens.join(' ').trim();

  return {
    rawSegment: segment,
    quantity,
    unit,
    productPhrase,
  };
}

function classifyQuestionIntent(text, products) {
  const lower = normalizeText(text);
  const indexedProducts = buildProductIndex(products);

  if (
    /\b(recent|latest|last)\s+(transactions?|sales?|orders?|bills?)\b/.test(lower) ||
    /\bshow\s+(my\s+)?(transactions?|sales?\s+history)\b/.test(lower)
  ) {
    return {
      intent: 'QUESTION',
      questionType: 'RECENT_TRANSACTIONS',
      originalText: text,
    };
  }

  if (
    /\b(restock|restocking|low\s+stock|low-stock|reorder|running\s+low|out\s+of\s+stock|shortage)\b/.test(
      lower
    )
  ) {
    return {
      intent: 'QUESTION',
      questionType: 'LOW_STOCK',
      originalText: text,
    };
  }

  if (
    /\b(sold\s+the\s+most|most\s+sold|top\s+selling|best\s+selling|highest\s+selling|most\s+popular|top\s+product)\b/.test(
      lower
    )
  ) {
    return {
      intent: 'QUESTION',
      questionType: 'TOP_PRODUCT',
      originalText: text,
    };
  }

  if (
    /\b(gross\s+profit|net\s+profit|profit|margin|earned|earning)\b/.test(lower) &&
    !/\b(stock|remaining|left)\b/.test(lower)
  ) {
    return {
      intent: 'QUESTION',
      questionType: 'TODAY_PROFIT',
      originalText: text,
    };
  }

  if (
    /\b(total\s+sales|today'?s?\s+sales|sales\s+today|revenue\s+today|how\s+much\s+did\s+i\s+sell|total\s+revenue|how\s+many\s+sales)\b/.test(
      lower
    )
  ) {
    return {
      intent: 'QUESTION',
      questionType: 'TODAY_SALES',
      originalText: text,
    };
  }

  if (
    /\b(stock|remaining|left|available|inventory|how\s+much|how\s+many)\b/.test(lower)
  ) {
    // Check if the question refers to a specific product
    const candidatePhrase = lower
      .replace(
        /\b(how|much|many|stock|is|are|remaining|left|available|in|inventory|do|i|we|have|of|for|packets|litres|kg|packs|what|the|my|tell|me|about|check)\b/g,
        ' '
      )
      .replace(/\s+/g, ' ')
      .trim();

    if (candidatePhrase) {
      const match = matchProductPhrase(candidatePhrase, indexedProducts);
      if (match.status === 'MATCHED') {
        return {
          intent: 'QUESTION',
          questionType: 'PRODUCT_STOCK',
          productId: String(match.product._id),
          productName: match.product.productName,
          originalText: text,
        };
      }
      if (match.status === 'AMBIGUOUS') {
        return {
          intent: 'QUESTION',
          questionType: 'AMBIGUOUS_PRODUCT_STOCK',
          query: candidatePhrase,
          candidates: match.candidates,
          originalText: text,
        };
      }
      if (match.status === 'UNKNOWN') {
        return {
          intent: 'QUESTION',
          questionType: 'UNKNOWN_PRODUCT_STOCK',
          query: candidatePhrase,
          originalText: text,
        };
      }
    }

    return {
      intent: 'QUESTION',
      questionType: 'INVENTORY_SUMMARY',
      originalText: text,
    };
  }

  return null;
}

function hasSaleSignal(text, indexedProducts) {
  const lower = normalizeText(text);

  if (
    /\b(sold|sell|sale|billed|bill|billing|checkout|customer\s+bought|bought|record|becha|vithen)\b/.test(
      lower
    )
  ) {
    return true;
  }

  // Also allow direct shorthand like "5 packets of rice and 3 litres of cooking oil"
  const firstToken = lower.split(' ')[0];
  if (parseQuantityToken(firstToken) !== null) {
    return true;
  }

  // Check if text directly names a known product alongside a number
  const containsNumber = /\b\d+\b/.test(lower);
  const mentionsProduct = indexedProducts.some((entry) => lower.includes(entry.coreNorm));
  return containsNumber && mentionsProduct;
}

/**
 * Deterministic natural-language parser for DukaanAI voice & text commands.
 * Matches extracted phrases strictly against live MongoDB product records.
 */
function parseCommand(rawText, products = []) {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      status: 'INVALID_INPUT',
      intent: 'EMPTY',
      message: 'Please speak or type a sales command or business question.',
    };
  }

  const lowerNorm = normalizeText(text);

  // 1. Confirmation / cancellation intents (useful for voice confirmation)
  if (
    /^(?:(?:yes|yeah|yep|ok|okay|haan|ha|aama|please|sure)\s+)?(?:confirm(?:\s+(?:the\s+)?sale|\s+it|\s+please)?|save(?:\s+(?:the\s+)?sale|\s+it)?|record(?:\s+(?:the\s+)?sale|\s+it)?|proceed|yes|yeah|yep|ok|okay|haan|ha|aama)(?:\s+(?:please|thanks|thank you))?$/i.test(
      lowerNorm
    )
  ) {
    return {
      status: 'CONTROL',
      intent: 'CONFIRM_SALE',
      originalText: text,
    };
  }
  if (
    /^(?:(?:no|nope|nahi|vendam|please)\s+)?(?:cancel(?:\s+(?:the\s+)?sale|\s+it|\s+please)?|discard(?:\s+it)?|stop|abort|no|nope|nahi|vendam)(?:\s+(?:please|thanks|thank you))?$/i.test(
      lowerNorm
    )
  ) {
    return {
      status: 'CONTROL',
      intent: 'CANCEL_SALE',
      originalText: text,
    };
  }

  // 2. Question intent
  const isQuestionPhrasing =
    text.includes('?') ||
    /^(what|how|which|show|list|tell|do\s+i|did\s+i|are\s+there|is\s+there)\b/i.test(lowerNorm);

  if (isQuestionPhrasing) {
    const questionResult = classifyQuestionIntent(text, products);
    if (questionResult) {
      return {
        status: 'PARSED',
        ...questionResult,
      };
    }
    return {
      status: 'UNSUPPORTED',
      intent: 'UNSUPPORTED',
      originalText: text,
      message:
        'I can answer questions about today’s sales, gross profit, remaining product stock, top-selling products, recent transactions, and low-stock alerts.',
    };
  }

  const indexedProducts = buildProductIndex(products);

  // Also catch unpunctuated question queries like "recent transactions" or "low stock items"
  const implicitQuestion = classifyQuestionIntent(text, products);
  if (implicitQuestion && !/\b(sold|sell|bought|billed|record)\b/i.test(lowerNorm)) {
    return {
      status: 'PARSED',
      ...implicitQuestion,
    };
  }

  // 3. Sale command intent
  if (!hasSaleSignal(text, indexedProducts)) {
    return {
      status: 'UNSUPPORTED',
      intent: 'UNSUPPORTED',
      originalText: text,
      message:
        'Command not recognized. Try saying "I sold 5 packets of rice and 3 litres of cooking oil" or ask "What are my total sales today?".',
    };
  }

  // Strip leading sale filler phrase
  let body = text
    .replace(
      /^(?:please\s+)?(?:i\s+have\s+|i\s+just\s+|i\s+|we\s+|just\s+|today\s+)?(?:sold|sell|record\s+a\s+sale\s+(?:of|for)|record\s+sale\s+(?:of|for)|record|billed|customer\s+bought|bought|add\s+sale\s+(?:of|for)|sale\s+(?:of|for))\s*[:,]?\s*/i,
      ''
    )
    .replace(/[.!?]+$/g, '')
    .trim();

  if (!body) {
    return {
      status: 'NEEDS_CLARIFICATION',
      intent: 'RECORD_SALE',
      reason: 'NO_ITEMS',
      message: 'Please mention the products and quantities sold, for example: "I sold 5 packets of rice".',
    };
  }

  const rawSegments = body
    .split(/\s*(?:,|;|&|\band\b|\bplus\b)\s*/i)
    .map((seg) => seg.trim())
    .filter(Boolean);

  const matchedItemsMap = new Map();
  const missingQuantityItems = [];
  const invalidQuantityItems = [];
  const unknownProducts = [];
  const ambiguousProducts = [];

  for (const segment of rawSegments) {
    const parsedSegment = extractQuantityAndProductFromSegment(segment);
    if (!parsedSegment || !parsedSegment.productPhrase) {
      continue;
    }

    const match = matchProductPhrase(parsedSegment.productPhrase, indexedProducts);

    if (match.status === 'UNKNOWN') {
      unknownProducts.push(match.query);
      continue;
    }

    if (match.status === 'AMBIGUOUS') {
      ambiguousProducts.push({
        query: match.query,
        candidates: match.candidates,
      });
      continue;
    }

    if (match.status === 'MATCHED') {
      if (parsedSegment.quantity === null || parsedSegment.quantity === undefined) {
        missingQuantityItems.push(match.product.productName);
        continue;
      }

      if (!Number.isFinite(parsedSegment.quantity) || parsedSegment.quantity <= 0) {
        invalidQuantityItems.push({
          productName: match.product.productName,
          quantity: parsedSegment.quantity,
        });
        continue;
      }

      const key = String(match.product._id);
      if (matchedItemsMap.has(key)) {
        const existing = matchedItemsMap.get(key);
        existing.quantity += parsedSegment.quantity;
      } else {
        matchedItemsMap.set(key, {
          productId: key,
          productName: match.product.productName,
          quantity: parsedSegment.quantity,
          unit: match.product.unit,
        });
      }
    }
  }

  if (invalidQuantityItems.length > 0) {
    return {
      status: 'INVALID_QUANTITY',
      intent: 'RECORD_SALE',
      invalidQuantityItems,
      message: invalidQuantityItems
        .map((item) => `Quantity for ${item.productName} must be greater than zero.`)
        .join(' '),
    };
  }

  if (ambiguousProducts.length > 0) {
    return {
      status: 'AMBIGUOUS_PRODUCT',
      intent: 'RECORD_SALE',
      ambiguousProducts,
      message: ambiguousProducts
        .map(
          (entry) =>
            `"${entry.query}" matches multiple products (${entry.candidates.join(', ')}). Please specify which one.`
        )
        .join(' '),
    };
  }

  if (unknownProducts.length > 0) {
    return {
      status: 'PRODUCT_NOT_FOUND',
      intent: 'RECORD_SALE',
      unknownProducts,
      message: `Product not found in your inventory: ${unknownProducts
        .map((item) => `"${item}"`)
        .join(', ')}. Please check the product name or add it in Inventory.`,
    };
  }

  if (missingQuantityItems.length > 0) {
    return {
      status: 'MISSING_QUANTITY',
      intent: 'RECORD_SALE',
      missingQuantityItems,
      message: `Please specify the quantity sold for: ${missingQuantityItems.join(', ')}.`,
    };
  }

  const items = Array.from(matchedItemsMap.values());
  if (items.length === 0) {
    return {
      status: 'UNSUPPORTED',
      intent: 'UNSUPPORTED',
      originalText: text,
      message:
        'Could not identify products and quantities from that command. Example: "I sold 5 packets of rice and 3 litres of cooking oil".',
    };
  }

  return {
    status: 'PARSED',
    intent: 'RECORD_SALE',
    parserMode: 'deterministic',
    originalText: text,
    items,
  };
}

module.exports = {
  parseCommand,
  matchProductPhrase,
  buildProductIndex,
  normalizeText,
};
