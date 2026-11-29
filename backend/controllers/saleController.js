const asyncHandler = require('../utils/asyncHandler');
const saleService = require('../services/saleService');

const previewSale = asyncHandler(async (req, res) => {
  const { items, spokenCommand = '', inputSource = 'text' } = req.body;
  const preview = await saleService.createSalePreview({
    items,
    spokenCommand,
    inputSource,
    businessId: req.auth.businessId,
  });

  res.json({
    success: true,
    data: preview,
  });
});

const confirmSale = asyncHandler(async (req, res) => {
  const { items, idempotencyKey, previewToken, spokenCommand = '', inputSource = 'text' } = req.body;
  const result = await saleService.confirmSale({
    items,
    idempotencyKey: idempotencyKey || previewToken,
    spokenCommand,
    inputSource,
    businessId: req.auth.businessId,
  });

  res.status(201).json({
    success: true,
    message: 'Sale recorded successfully.',
    data: result,
  });
});

const getSales = asyncHandler(async (req, res) => {
  const { search = '', startDate = '', endDate = '', limit = 100 } = req.query;
  const sales = await saleService.listSales({
    search,
    startDate,
    endDate,
    limit,
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data: sales,
  });
});

const getSaleById = asyncHandler(async (req, res) => {
  const sale = await saleService.getSaleById(req.params.id, {
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data: sale,
  });
});

module.exports = {
  previewSale,
  confirmSale,
  getSales,
  getSaleById,
};
