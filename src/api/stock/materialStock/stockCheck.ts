import request from '@/config/axios'

// --- 库存盘点相关的接口 ---
// 查询库存盘点列表
export const getCheckList = async (params) => {
  return await request.get({ url: `/pss/count-plan/page`, params })
}

// 查询盘点任务列表
export const queryCheckList = async (warehouseNo: string) => {
  return await request.get({ url: `/pss/count-plan/queryCountingTask?warehouseNo=${warehouseNo}` })
}
// 查询盘点任务
export const queryCheckInfo = async (id: string) => {
  return await request.get({ url: `/pss/count-plan/get?id=${id}` })
}

// 创建库存盘点任务
export const createCheck = async (data) => {
  return await request.post({ url: `/pss/count-plan/create`, data })
}

// 删除库存盘点信息
export const deleteCheck = async (id: string) => {
  return await request.delete({ url: `/pss/count-plan/delete?id=${id}` })
}

// 更新库存盘点任务
export const updateCheck = async (data) => {
  return await request.put({ url: `/pss/count-plan/update`, data })
}

// 启动盘点任务
export const startCheck = async (id: string) => {
  return await request.get({ url: `/pss/count-plan/start?id=${id}` })
}
// 取消盘点任务
export const cancelCheck = async (id: string) => {
  return await request.get({ url: `/pss/count-plan/cancel?id=${id}` })
}

// 导出库存盘点信息列表
export const exportCheckList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/count-plan/export-excel',
    params
  })
}

// 流程拒绝
export const rejectStockCheckTask = async (data) => {
  return await request.post({ url: `/pss/count-plan/updateCountingTask`, data })
}

// 导出盘点任务列表
export const exportTaskList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/inventory-count-details/export-excel',
    params
  })
}

export const getCountingTaskList = async (params) => {
  return await request.get({ url: `/pss/inventory-count-details/list`, params })
}

// 更新盘点任务
export const updateCountingTask = async (data) => {
  return await request.post({ url: `/pss/inventory-count-details/update`, data })
}

// 更新盘点任务
export const queryCountingTask = async (id: string) => {
  return await request.get({ url: `/pss/inventory-count-details/get?id=${id}` })
}
