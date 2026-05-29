import { Customer } from "../customer/customer.model.js";
import { Product } from "../product/product.model.js";
import { Provider } from "../Provider/provider.model.js";
import { SalesOrder } from "../SO/so.model.js";
import { PurchaseOrder } from "../PO/po.model.js";
import { StockHistory } from "../Stock history/stohis.model.js";

const activeFilter = { deletedAt: null };

export const getDashboardAnalytics = async (userId, agencyId, filterParams = {}) => {
  const { startDate, endDate } = filterParams;

  let dateQuery = {};
  if (startDate || endDate) {
    dateQuery = { createdAt: {} };
    if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateQuery.createdAt.$lte = end;
    }
  } else {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    dateQuery = { createdAt: { $gte: startOfMonth } };
  }

  const productFilter = { ...activeFilter, agencyId };
  const providerFilter = { ...activeFilter, agencyId };
  const customerFilter = { ...activeFilter, agencyId };
  const salesOrderFilter = { ...activeFilter, createdBy: userId };
  const purchaseOrderFilter = { ...activeFilter, createdBy: userId };

  const [
    products,
    lowStockProducts,
    salesOrders,
    providerDebtAgg,
    customerDebtAgg,
    topProductsAgg,
    periodRevenueAgg,
    periodImportedAgg,
  ] = await Promise.all([
    Product.countDocuments(productFilter),
    Product.countDocuments({
      ...productFilter,
      $expr: { $lte: ["$stock", { $ifNull: ["$minStock", 10] }] },
    }),
    SalesOrder.countDocuments({ ...salesOrderFilter, status: "completed", ...dateQuery }),
    Provider.aggregate([
      { $match: providerFilter },
      { $group: { _id: null, total: { $sum: "$debt" } } },
    ]),
    Customer.aggregate([
      { $match: customerFilter },
      { $group: { _id: null, total: { $sum: "$debt" } } },
    ]),
    SalesOrder.aggregate([
      { $match: { ...salesOrderFilter, status: "completed", ...dateQuery } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          totalQty: { $sum: "$items.qty" },
          revenue: { $sum: "$items.total" },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          productId: "$_id",
          name: "$product.name",
          sku: "$product.sku",
          totalQty: 1,
          revenue: 1,
        },
      },
    ]),
    SalesOrder.aggregate([
      {
        $match: {
          ...salesOrderFilter,
          status: "completed",
          ...dateQuery,
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$grandTotal" },
          collected: { $sum: "$paidAmount" },
          orders: { $sum: 1 },
        },
      },
    ]),
    PurchaseOrder.aggregate([
      {
        $match: {
          ...purchaseOrderFilter,
          status: "completed",
          ...dateQuery,
        },
      },
      {
        $group: {
          _id: null,
          imported: { $sum: "$actualTotal" },
          paid: { $sum: "$paidAmount" },
          orders: { $sum: 1 },
        },
      },
    ]),
  ]);

  const stockByCategory = await Product.aggregate([
    { $match: productFilter },
    {
      $lookup: {
        from: "categories",
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: "$categoryId",
        categoryName: { $first: "$category.name" },
        totalStock: { $sum: "$stock" },
        productCount: { $sum: 1 },
      },
    },
    { $sort: { totalStock: -1 } },
  ]);

  const periodSO = periodRevenueAgg[0] || {
    revenue: 0,
    collected: 0,
    orders: 0,
  };

  const periodPO = periodImportedAgg[0] || {
    imported: 0,
    paid: 0,
    orders: 0,
  };

  return {
    summary: {
      totalProducts: products,
      lowStockProducts,
      completedSalesOrders: salesOrders,
      providerDebt: providerDebtAgg[0]?.total || 0,
      customerDebt: customerDebtAgg[0]?.total || 0,
      
      // SO stats
      periodRevenue: periodSO.revenue,
      periodCollected: periodSO.collected,
      periodOrders: periodSO.orders,
      
      // PO stats
      periodImported: periodPO.imported,
      periodPaidToProviders: periodPO.paid,
      periodPOCount: periodPO.orders,

      // Backward compatibility for monthly legacy dashboard layout
      monthlyRevenue: periodSO.revenue,
      monthlyCollected: periodSO.collected,
      monthlyOrders: periodSO.orders,
    },
    topProducts: topProductsAgg,
    stockByCategory,
    debtReport: {
      payables: providerDebtAgg[0]?.total || 0,
      receivables: customerDebtAgg[0]?.total || 0,
    },
  };
};

export const getPaginatedActivities = async (userId, { page = 1, limit = 5, startDate, endDate }) => {
  let dateQuery = {};
  if (startDate || endDate) {
    dateQuery = { createdAt: {} };
    if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateQuery.createdAt.$lte = end;
    }
  }

  const query = { createdBy: userId, ...dateQuery };
  const skip = (page - 1) * limit;

  const [activities, total] = await Promise.all([
    StockHistory.find(query)
      .populate("productId", "name sku unit")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    StockHistory.countDocuments(query),
  ]);

  return {
    activities,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};
