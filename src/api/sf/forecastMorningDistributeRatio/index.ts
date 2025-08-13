import request from '@/config/axios'

// ERP 预测模型-早配比例系数关系记录 VO
export interface ForecastMorningDistributeRatioVO {
  id: number // 早配比例系数关系记录编号
  salesPercent: number // 销售占比
  morningDistributeRatio: number // 早配比例
}

// ERP 预测模型-早配比例系数关系记录 API
export const ForecastMorningDistributeRatioApi = {
  // 查询ERP 预测模型-早配比例系数关系记录分页
  getForecastMorningDistributeRatioPage: async (params: any) => {
    return await request.get({ url: `/erp/forecast-morning-distribute-ratio/page`, params })
  },

  // 查询ERP 预测模型-早配比例系数关系记录详情
  getForecastMorningDistributeRatio: async (id: number) => {
    return await request.get({ url: `/erp/forecast-morning-distribute-ratio/get?id=` + id })
  },

  // 新增ERP 预测模型-早配比例系数关系记录
  createForecastMorningDistributeRatio: async (data: ForecastMorningDistributeRatioVO) => {
    return await request.post({ url: `/erp/forecast-morning-distribute-ratio/create`, data })
  },

  // 修改ERP 预测模型-早配比例系数关系记录
  updateForecastMorningDistributeRatio: async (data: ForecastMorningDistributeRatioVO) => {
    return await request.put({ url: `/erp/forecast-morning-distribute-ratio/update`, data })
  },

  // 删除ERP 预测模型-早配比例系数关系记录
  deleteForecastMorningDistributeRatio: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-morning-distribute-ratio/delete?id=` + id })
  },

  // 导出ERP 预测模型-早配比例系数关系记录 Excel
  exportForecastMorningDistributeRatio: async (params) => {
    return await request.download({
      url: `/erp/forecast-morning-distribute-ratio/export-excel`,
      params
    })
  }
}
