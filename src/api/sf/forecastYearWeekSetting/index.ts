import request from '@/config/axios'

// ERP 预测模型-年周起始日期记录 VO
export interface ForecastYearWeekSettingVO {
  id: number // 年周起始日期记录编号
  year: string // 年份
  beginDate: Date // 第一周开始日期
}

// ERP 预测模型-年周起始日期记录 API
export const ForecastYearWeekSettingApi = {
  // 查询ERP 预测模型-年周起始日期记录分页
  getForecastYearWeekSettingPage: async (params: any) => {
    return await request.get({ url: `/erp/forecast-year-week-setting/page`, params })
  },

  // 查询ERP 预测模型-年周起始日期记录详情
  getForecastYearWeekSetting: async (id: number) => {
    return await request.get({ url: `/erp/forecast-year-week-setting/get?id=` + id })
  },

  // 新增ERP 预测模型-年周起始日期记录
  createForecastYearWeekSetting: async (data: ForecastYearWeekSettingVO) => {
    return await request.post({ url: `/erp/forecast-year-week-setting/create`, data })
  },

  // 修改ERP 预测模型-年周起始日期记录
  updateForecastYearWeekSetting: async (data: ForecastYearWeekSettingVO) => {
    return await request.put({ url: `/erp/forecast-year-week-setting/update`, data })
  },

  // 删除ERP 预测模型-年周起始日期记录
  deleteForecastYearWeekSetting: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-year-week-setting/delete?id=` + id })
  },

  // 导出ERP 预测模型-年周起始日期记录 Excel
  exportForecastYearWeekSetting: async (params) => {
    return await request.download({ url: `/erp/forecast-year-week-setting/export-excel`, params })
  }
}
