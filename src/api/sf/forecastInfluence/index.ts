import request from '@/config/axios'

// ERP 预测模型-环境影响量 VO
export interface ForecastInfluenceVO {
  id: number // 环境影响量记录编号
  influenceDate: Date // 日期
  temp: number // 气温
  rain: number // 降雨
  influenceRate: number // 影响量
}

// ERP 预测模型-环境影响量 API
export const ForecastInfluenceApi = {
  // 查询ERP 预测模型-环境影响量分页
  getForecastInfluencePage: async (params: any) => {
    return await request.get({ url: `/erp/forecast-influence/page`, params })
  },

  // 查询ERP 预测模型-环境影响量详情
  getForecastInfluence: async (id: number) => {
    return await request.get({ url: `/erp/forecast-influence/get?id=` + id })
  },

  // 新增ERP 预测模型-环境影响量
  createForecastInfluence: async (data: ForecastInfluenceVO) => {
    return await request.post({ url: `/erp/forecast-influence/create`, data })
  },

  // 修改ERP 预测模型-环境影响量
  updateForecastInfluence: async (data: ForecastInfluenceVO) => {
    return await request.put({ url: `/erp/forecast-influence/update`, data })
  },

  // 删除ERP 预测模型-环境影响量
  deleteForecastInfluence: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-influence/delete?id=` + id })
  },
 // 导出ERP 预测模型-环境影响量 Excel
  exportForecastInfluence: async (params) => {
    return await request.download({ url: `/erp/forecast-influence/export-excel`, params })
  }
}