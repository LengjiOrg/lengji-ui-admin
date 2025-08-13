import request from '@/config/axios'

export const queryBatchNum = async (params) => {
  return await request.get({ url: `/pss/material-batch-info/page`, params })
}
export const queryMaterialDay = async (params) => {
  return await request.get({ url: `/pss/material-day-end/page`, params })
}
export const queryDaySnapshot = async (params) => {
  return await request.get({ url: `/pss/inventory-day-snapshot/page`, params })
}
export const exportBatch = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-batch-info/export-excel',
    params
  })
}
export const exportMaterialDay = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-day-end/export-excel',
    params
  })
}

export const exportDaySnapshot = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/inventory-day-snapshot/export-excel',
    params
  })
}
