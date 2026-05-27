export const generateBatchCode = () =>
  `PO-${Date.now().toString(36).toUpperCase()}`;

export const generateOrderCode = () =>
  `SO-${Date.now().toString(36).toUpperCase()}`;

export const generatePaymentCode = () =>
  `PAY-${Date.now().toString(36).toUpperCase()}`;

export const generateSKU = () =>
  `SKU-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

