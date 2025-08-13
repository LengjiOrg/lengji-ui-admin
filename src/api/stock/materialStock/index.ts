import request from '@/config/axios'

// --- 物料库存相关的接口 ---
// 查询物料库存列表
export const getInventoryList = async (params) => {
  return await request.get({ url: `/pss/inventory/list`, params })
}

// 查询物料实时库存信息
export const queryInventoryInfo = async (data) => {
  return await request.post({ url: `/pss/inventory/material/query`, data })
}

// // 创建物料库存信息列表
// export const createClassification = async (data) => {
//   return await request.post({ url: `/pss/material-classification/create`, data })
// }

// // 删除物料库存信息
// export const deleteClassification = async (id: string) => {
//   return await request.get({ url: `/pss/material-classification/delete?id=${id}` })
// }

// 导出物料库存信息列表
export const exportInventoryList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/inventory/export-excel',
    params
  })
}

// // 查询物料库存信息详情
// export const getClassificationDetail = async (id: number) => {
//   return await request.get({ url: `/pss/material-classification/get?id=${id}` })
// }

// // 更新物料库存信息列表
// export const updateClassification = async (data) => {
//   return await request.post({ url: `/pss/material-classification/update`, data })
// }
