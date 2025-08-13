import request from '@/config/axios'

// 基础仓库信息 VO
export interface WarehouseVO {
  id: number // id
  warehouseNo: string // 仓库编号
  name: string // 仓库名称
  description: string // 描述信息
  warehouseType: string // 仓库类别
  version: number // 版本号
}

// 基础仓库信息 API
export const WarehouseApi = {
  // 查询基础仓库信息分页
  getWarehousePage: async (params: any) => {
    return await request.get({ url: `/pss/warehouse/page`, params })
  },

  // 查询基础仓库信息详情
  getWarehouse: async (id: number) => {
    return await request.get({ url: `/pss/warehouse/get?id=` + id })
  },

  // 新增基础仓库信息
  createWarehouse: async (data: WarehouseVO) => {
    return await request.post({ url: `/pss/warehouse/create`, data })
  },

  // 修改基础仓库信息
  updateWarehouse: async (data: WarehouseVO) => {
    return await request.post({ url: `/pss/warehouse/update`, data })
  },

  // 删除基础仓库信息
  deleteWarehouse: async (id: number) => {
    return await request.get({ url: `/pss/warehouse/delete?id=` + id })
  },

  // 导出基础仓库信息 Excel
  exportWarehouse: async (params) => {
    return await request.download({ url: `/pss/warehouse/export-excel`, params })
  }
}
