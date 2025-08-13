import request from '@/config/axios'

// 分拣数据 API
export const sortingApi = {
  // 获得早配称重返回分页
  getMorningResult: async (params: any) => {
    return await request.get({ url: `/pss/distribute-morning-result-details/page`, params })
  },
  // 获得九点配称重返回分页
  getNineResult: async (params: any) => {
    return await request.get({ url: `/pss/distribute-nine-result-details/page`, params })
  },
  // 获得午配称重返回分页
  getNoonResult: async (params: any) => {
    return await request.get({ url: `/pss/distribute-afternoon-result-details/page`, params })
  },
  // 导出模板 Excel
  exportMorning: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/distribute-morning-result-details/export-scale-excel',
      params
    })
  },
  exportNine: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/distribute-nine-result-details/export-scale-excel',
      params
    })
  },
  exportNoon: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/distribute-afternoon-result-details/export-scale-excel',
      params
    })
  }
}