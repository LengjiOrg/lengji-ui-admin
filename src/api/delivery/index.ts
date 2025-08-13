import request from '@/config/axios'

// 物流车信息 VO
export interface LogisticsVehicleVO {
  id: number // id
  plateNumber: string // 车牌号
  driver: string // 驾驶员
  phone: string // 联系电话
  version: number // 版本号
}

// 物流车信息 API
export const LogisticsVehicleApi = {
  // 查询物流车信息分页
  getLogisticsVehiclePage: async (params: any) => {
    return await request.get({ url: `/pss/logistics-vehicle/page`, params })
  },

  // 查询物流车信息详情
  getLogisticsVehicle: async (id: number) => {
    return await request.get({ url: `/pss/logistics-vehicle/get?id=` + id })
  },

  // 新增物流车信息
  createLogisticsVehicle: async (data: LogisticsVehicleVO) => {
    return await request.post({ url: `/pss/logistics-vehicle/create`, data })
  },

  // 修改物流车信息
  updateLogisticsVehicle: async (data: LogisticsVehicleVO) => {
    return await request.put({ url: `/pss/logistics-vehicle/update`, data })
  },

  // 删除物流车信息
  deleteLogisticsVehicle: async (id: number) => {
    return await request.delete({ url: `/pss/logistics-vehicle/delete?id=` + id })
  },

  // 导出物流车信息 Excel
  exportLogisticsVehicle: async (params) => {
    return await request.download({ url: `/pss/logistics-vehicle/export-excel`, params })
  }
}

// 配送方案信息
export const DeliveryPlanApi = {
  // 配送方案信息分页
  getDeliveryPlanDetailPage: async (params: any) => {
    return await request.get({ url: `/pss/delivery-plan-detail/page`, params })
  },
  // 创建更新配送方案
  createOrUpdate: async (data: any) => {
    return await request.post({ url: `/pss/delivery-plan-detail/createOrUpdate`, data })
  },
  // 导出配送方案详情 Excel
  exportPlanDetailList: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/delivery-plan-detail/export-excel',
      params
    })
  },
  // 导出模板 Excel
  exportPlanDetailTemp: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/delivery-plan-detail/temp-export-excel',
      params
    })
  }
}

// 配送线路列表
export const DeliveryListApi = {
  getDeliveryListPage: async (params: any) => {
    return await request.get({ url: `/pss/delivery-plan/page`, params })
  },
  getDeliveryEffect: async (params: any) => {
    return await request.get({ url: `/pss/delivery-plan/effect-plan`, params })
  },
  deleteDelivery: async (params: any) => {
    return await request.get({ url: `/pss/delivery-plan/delete`, params })
  },
  // 导出配送方案 Excel
  exportPlanList: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/delivery-plan/export-excel',
      params
    })
  }
}

// 月台时间表
export const DeliveryDockApi = {
  updateDock: async (data: any) => {
    return await request.post({ url: `/pss/delivery-platform/update`, data })
  },
  getDeliveryDcok: async (params: any) => {
    return await request.get({ url: `/pss/delivery-platform/get`, params })
  },
  // 导出配送方案 Excel
  exportDock: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/delivery-platform/export-excel',
      params
    })
  }
}

// 配送线路
export const DeliveryLineApi = {
  createLine: async (data: any) => {
    return await request.post({ url: `/pss/distribute-line/create`, data })
  },
  updateLine: async (data: any) => {
    return await request.post({ url: `/pss/distribute-line/update`, data })
  },
  getLine: async (params: any) => {
    return await request.get({ url: `/pss/distribute-line/page`, params })
  },
  getLineDetail: async (params: any) => {
    return await request.get({ url: `/pss/distribute-line/get`, params })
  },
  deleteLine: async (params: any) => {
    return await request.get({ url: `/pss/distribute-line/delete`, params })
  },
  // 导出配送方案 Excel
  exportLine: async (params) => {
    if (params.pageNo) {
      delete params.pageNo
    }
    if (params.pageSize) {
      delete params.pageSize
    }
    return request.download({
      url: '/pss/distribute-line/export-excel',
      params
    })
  }
}
