import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import * as analyticsService from "./analytics.service.js";

export const getAnalytics = handleAsync(async (req, res) => {
  const data = await analyticsService.getDashboardAnalytics();
  res
    .status(200)
    .json(createResponse(true, 200, "Lấy báo cáo thành công", data));
});
