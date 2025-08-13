import request from '@/config/axios'

// --- 物料调拨相关的接口 ---
// 查询物料调拨列表
export const getTransferList = async (params) => {
  return await request.get({ url: `/pss/warehouse-transfer/page`, params })
}

// 查询物料调拨信息
export const getTransferInfo = async (params) => {
  return await request.get({ url: `/pss/warehouse-transfer/get`, params })
}

// 创建物料调拨单
export const createTransfer = async (data) => {
  return await request.post({ url: `/pss/warehouse-transfer/create`, data })
}

// 删除物料调拨信息
export const deleteTransfer = async (id: string) => {
  return await request.delete({ url: `/pss/warehouse-transfer/delete?id=${id}` })
}

// 导出物料调拨信息列表
export const exportTransferList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/warehouse-transfer/export-excel',
    params
  })
}
