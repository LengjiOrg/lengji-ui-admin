import request from '@/config/axios'

// ERP 预测模型-节假日维护 VO
export interface ForecastHolidayVO {
  id: number // 假日记录编号
  holidayYear: number // 节日年份
  holidayName: string // 节日名称
  holidayStartDate: Date // 节日开始日期
  holidayEndDate: Date // 节日结束日期
  holidayPreDay: number // 节前影响天数
  holidayPostDay: number // 节后影响天数
}

// ERP 预测模型-节假日维护 API
export const ForecastHolidayApi = {
  // 查询ERP 预测模型-节假日维护分页
  getForecastHolidayPage: async (params: any) => {
    return await request.get({ url: `/erp/forecast-holiday/page`, params })
  },

  // 查询ERP 预测模型-节假日维护详情
  getForecastHoliday: async (id: number) => {
    return await request.get({ url: `/erp/forecast-holiday/get?id=` + id })
  },

  // 新增ERP 预测模型-节假日维护
  createForecastHoliday: async (data: ForecastHolidayVO) => {
    return await request.post({ url: `/erp/forecast-holiday/create`, data })
  },

  // 修改ERP 预测模型-节假日维护
  updateForecastHoliday: async (data: ForecastHolidayVO) => {
    return await request.put({ url: `/erp/forecast-holiday/update`, data })
  },

  // 删除ERP 预测模型-节假日维护
  deleteForecastHoliday: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-holiday/delete?id=` + id })
  },

  // 导出ERP 预测模型-节假日维护 Excel
  exportForecastHoliday: async (params) => {
    return await request.download({ url: `/erp/forecast-holiday/export-excel`, params })
  }
}