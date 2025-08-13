import request from '@/config/axios'

// ERP 预测模型-每日商品预测总量 VO
export interface ForecastDailyProductTotalVO {
  id: number // 每日商品预测量记录编号
  forecastDate: Date // 日期
  itemCode: string // 商品编码
  itemName: string // 商品名称
  forecastDailyItemTotal: number // 单天商品预测量
  fixRatio: number // 调整系数
  fixValue: number // 调整量
}

// ERP 预测模型-每日商品预测总量 API
export const ForecastDailyProductTotalApi = {
  // 查询ERP 预测模型-每日商品预测总量分页
  getForecastDailyProductTotalPage: async (params) => {
    return await request.get({ url: `/erp/forecast-daily-product-total/page`, params })
  },

  getForecastDailyProductTotalPrice: async (params) => {
    return await request.get({ url: `/erp/forecast-daily-product-total/page-amount`, params })
  },

  genForecastDailyProductTotal: async (params) => {
    return await request.get({
      url: `/erp/forecast-daily-product-total/generate`,
      params
    })
  },

  // 查询ERP 预测模型-每日商品预测总量详情
  getForecastDailyProductTotal: async (id: number) => {
    return await request.get({ url: `/erp/forecast-daily-product-total/get?id=` + id })
  },

  // 新增ERP 预测模型-每日商品预测总量
  createForecastDailyProductTotal: async (data: ForecastDailyProductTotalVO) => {
    return await request.post({ url: `/erp/forecast-daily-product-total/create`, data })
  },

  // 修改ERP 预测模型-每日商品预测总量
  updateForecastDailyProductTotal: async (data: ForecastDailyProductTotalVO) => {
    return await request.put({ url: `/erp/forecast-daily-product-total/update-batch`, data })
  },

  // 删除ERP 预测模型-每日商品预测总量
  deleteForecastDailyProductTotal: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-daily-product-total/delete?id=` + id })
  },

  // 导出ERP 预测模型-每日商品预测总量 Excel
  exportForecastDailyProductTotal: async (params) => {
    return await request.download({ url: `/erp/forecast-daily-product-total/export-excel`, params })
  }
}
