/**
 * Generic list/detail helpers for Mongoose models with soft delete.
 */
export const buildListQuery = (req, activeFilter = { deletedAt: null }) => {
  const filter =
    req.query.includeDeleted === "true" ? {} : { ...activeFilter };

  if (req.query.search && typeof req.query.search === "string") {
    filter.$or = [
      { name: { $regex: req.query.search, $options: "i" } },
      { email: { $regex: req.query.search, $options: "i" } },
    ];
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  return { filter, page, limit, skip };
};

export const paginateModel = async (Model, query, sort = { createdAt: -1 }) => {
  const { filter, page, limit, skip } = query;

  const [items, total] = await Promise.all([
    Model.find(filter).sort(sort).skip(skip).limit(limit),
    Model.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};
