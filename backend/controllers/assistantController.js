const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/apiError');
const inventoryService = require('../services/inventoryService');
const saleService = require('../services/saleService');
const questionService = require('../services/questionService');
const { parseCommand } = require('../services/commandParser');
const { getAiStatus, enhanceParseWithOptionalAi } = require('../services/optionalAiService');

const processCommand = asyncHandler(async (req, res) => {
  const { command = '', inputSource = 'text', useOptionalAi = false } = req.body;
  const trimmed = String(command || '').trim();
  const businessId = req.auth.businessId;

  if (!trimmed) {
    throw new AppError(
      'Voice or text command cannot be empty. Try: "I sold 5 packets of rice and 3 litres of cooking oil."',
      400,
      'EMPTY_COMMAND'
    );
  }

  let aiNote = null;
  const products = await inventoryService.listProducts({ businessId });

  if (useOptionalAi) {
    const aiAttempt = await enhanceParseWithOptionalAi(trimmed, products);
    if (!aiAttempt.usedAi) {
      aiNote = aiAttempt.message;
    }
  }

  const parsed = parseCommand(trimmed, products);

  if (parsed.status === 'CONTROL') {
    return res.json({
      success: true,
      type: 'CONTROL',
      intent: parsed.intent,
      aiNote,
      data: parsed,
    });
  }

  if (parsed.status !== 'PARSED') {
    throw new AppError(
      parsed.message || 'Unable to process command.',
      400,
      parsed.status || 'COMMAND_NOT_UNDERSTOOD',
      { parsed, aiNote }
    );
  }

  if (parsed.intent === 'QUESTION') {
    const answerResult = await questionService.answerBusinessQuestion(parsed, { businessId });
    return res.json({
      success: true,
      type: 'QUESTION_ANSWER',
      intent: 'QUESTION',
      parserMode: 'deterministic',
      aiNote,
      data: answerResult,
    });
  }

  if (parsed.intent === 'RECORD_SALE') {
    const preview = await saleService.createSalePreview({
      items: parsed.items,
      spokenCommand: trimmed,
      inputSource,
      businessId,
    });

    return res.json({
      success: true,
      type: 'SALE_PREVIEW',
      intent: 'RECORD_SALE',
      parserMode: parsed.parserMode || 'deterministic',
      aiNote,
      data: preview,
    });
  }

  throw new AppError('Unsupported command intent.', 400, 'UNSUPPORTED_COMMAND');
});

const processQuestion = asyncHandler(async (req, res) => {
  const rawQuestion = req.body.question ?? req.body.command ?? '';
  const trimmed = String(rawQuestion || '').trim();
  const businessId = req.auth.businessId;

  if (!trimmed) {
    throw new AppError('Please enter or speak a business question.', 400, 'EMPTY_QUESTION');
  }

  const products = await inventoryService.listProducts({ businessId });
  const parsed = parseCommand(trimmed, products);

  if (parsed.status === 'PARSED' && parsed.intent === 'QUESTION') {
    const answerResult = await questionService.answerBusinessQuestion(parsed, { businessId });
    return res.json({
      success: true,
      type: 'QUESTION_ANSWER',
      data: answerResult,
    });
  }

  throw new AppError(
    'I can currently answer questions about today’s sales, gross profit, product stock levels, top-selling products, recent transactions, and low-stock restocking needs.',
    400,
    'UNSUPPORTED_QUESTION'
  );
});

const getAssistantStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: getAiStatus(),
  });
});

const testOptionalAi = asyncHandler(async (req, res) => {
  const products = await inventoryService.listProducts({ businessId: req.auth.businessId });
  const result = await enhanceParseWithOptionalAi('I sold 1 rice packet', products);
  res.json({
    success: result.available,
    data: result,
  });
});

module.exports = {
  processCommand,
  processQuestion,
  getAssistantStatus,
  testOptionalAi,
};
