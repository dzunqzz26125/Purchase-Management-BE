import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import * as paymentService from "./payment.service.js";

export const createDebtPayment = handleAsync(async (req, res) => {
  const payment = await paymentService.settlePartyDebt(req.body, req.user._id, req.agency._id);
  res
    .status(201)
    .json(createResponse(true, 201, "Thanh toán công nợ thành công", payment));
});

export const getPayments = handleAsync(async (req, res) => {
  const filters = {};
  if (req.query.partyType) filters.partyType = req.query.partyType;
  const payments = await paymentService.listPayments(req.agency._id, filters);
  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy danh sách thanh toán thành công", payments),
    );
});
