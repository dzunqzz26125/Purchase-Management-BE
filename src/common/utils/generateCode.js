export const generateBatchCode = () =>
  `PO-${Date.now().toString(36).toUpperCase()}`;

export const generateOrderCode = () =>
  `SO-${Date.now().toString(36).toUpperCase()}`;

export const generatePaymentCode = () =>
  `PAY-${Date.now().toString(36).toUpperCase()}`;
