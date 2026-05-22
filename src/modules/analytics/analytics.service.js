import { Customer } from "../customer/customer.model.js";
import { Product } from "../product/product.model.js";
import { Provider } from "../Provider/provider.model.js";
import { SalesOrder } from "../SO/so.model.js";

const activeFilter = { deletedAt: null };

export const getDashboardAnalytics = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    products,
    lowStockProducts,
    salesOrders,
    providerDebtAgg,
    customerDebtAgg,
    topProductsAgg,
    monthlyRevenueAgg,
  ] = await Promise.all([
    Product.countDocuments(activeFilter),
    Product.countDocuments({
      ...activeFilter,
      $expr: { $lte: ["$stock", { $ifNull: ["$minStock", 10] }] },
    }),
    SalesOrder.countDocuments({ ...activeFilter, status: "completed" }),
    Provider.aggregate([
      { $match: activeFilter },
      { $group: { _id: null, total: { $sum: "$debt" } } },
    ]),
    Customer.aggregate([
      { $match: activeFilter },
      { $group: { _id: null, total: { $sum: "$debt" } } },
    ]),
    SalesOrder.aggregate([
      { $match: { ...activeFilter, status: "completed" } },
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
          ...activeFilter,
          status: "completed",
          createdAt: { $gte: startOfMonth },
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
  ]);

  const stockByCategory = await Product.aggregate([
    { $match: activeFilter },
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

  const monthly = monthlyRevenueAgg[0] || {
    revenue: 0,
    collected: 0,
    orders: 0,
  };

  return {
    summary: {
      totalProducts: products,
      lowStockProducts,
      completedSalesOrders: salesOrders,
      providerDebt: providerDebtAgg[0]?.total || 0,
      customerDebt: customerDebtAgg[0]?.total || 0,
      monthlyRevenue: monthly.revenue,
      monthlyCollected: monthly.collected,
      monthlyOrders: monthly.orders,
    },
    topProducts: topProductsAgg,
    stockByCategory,
    debtReport: {
      payables: providerDebtAgg[0]?.total || 0,
      receivables: customerDebtAgg[0]?.total || 0,
    },
  };
};
