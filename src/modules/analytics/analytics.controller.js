import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import * as analyticsService from "./analytics.service.js";

export const getAnalytics = handleAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await analyticsService.getDashboardAnalytics(req.user._id, req.agency._id, { startDate, endDate });
  res
    .status(200)
    .json(createResponse(true, 200, "Lấy báo cáo thành công", data));
});

export const getActivities = handleAsync(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const { startDate, endDate } = req.query;

  const data = await analyticsService.getPaginatedActivities(req.agency._id, {
    page,
    limit,
    startDate,
    endDate,
  });

  res
    .status(200)
    .json(createResponse(true, 200, "Lấy nhật ký hoạt động thành công", data));
});
