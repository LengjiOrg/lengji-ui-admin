import request from '@/config/axios'

export const queryOut = async (params) => {
  return await request.get({ url: `/pss/other-requisition/page`, params })
}
export const createOut = async (data) => {
  return await request.post({ url: `/pss/other-requisition/create`, data })
}
export const getOut = async (params) => {
  return await request.get({ url: `/pss/other-requisition/get`, params })
}
export const deleteOut = async (params) => {
  return await request.get({ url: `/pss/other-requisition/delete`, params })
}
export const updateOut = async (data) => {
  return await request.post({ url: `/pss/other-requisition/update`, data })
}
export const recallOut = async (params) => {
  return await request.get({ url: `/pss/other-requisition/recall`, params })
}
export const distributeOut = async (params) => {
  return await request.get({ url: `/pss/other-requisition/distribute`, params })
}
export const exportOut = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/other-requisition/export-excel',
    params
  })
}