import mongoose from "mongoose";
import createError from "../../common/utils/createError.js";
import { generatePaymentCode } from "../../common/utils/generateCode.js";
import { Customer } from "../customer/customer.model.js";
import { Provider } from "../Provider/provider.model.js";
import { Payment } from "./payment.model.js";

const activeFilter = { deletedAt: null };

export const settlePartyDebt = async (body, userId, agencyId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { partyType, partyId, amount, method, note } = body;

    if (partyType === "provider") {
      const provider = await Provider.findOne({
        _id: partyId,
        agencyId,
        ...activeFilter,
      }).session(session);

      if (!provider) throw createError(404, "Provider not found");
      if (provider.debt < amount) {
        throw createError(400, "Payment exceeds provider debt");
      }

      provider.debt -= amount;
      await provider.save({ session });

      const [payment] = await Payment.create(
        [
          {
            code: generatePaymentCode(),
            direction: "out",
            partyType: "provider",
            partyId,
            referenceType: "debt_settlement",
            amount,
            method,
            note,
            createdBy: userId,
            agencyId,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      return payment;
    }

    if (partyType === "customer") {
      const customer = await Customer.findOne({
        _id: partyId,
        agencyId,
        ...activeFilter,
      }).session(session);

      if (!customer) throw createError(404, "Customer not found");
      if (customer.debt < amount) {
        throw createError(400, "Payment exceeds customer debt");
      }

      customer.debt -= amount;
      await customer.save({ session });

      const [payment] = await Payment.create(
        [
          {
            code: generatePaymentCode(),
            direction: "in",
            partyType: "customer",
            partyId,
            referenceType: "debt_settlement",
            amount,
            method,
            note,
            createdBy: userId,
            agencyId,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      return payment;
    }

    throw createError(400, "Invalid partyType");
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const listPayments = async (agencyId, filters = {}) => {
  return Payment.find({ ...activeFilter, agencyId, ...filters })
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });
};
