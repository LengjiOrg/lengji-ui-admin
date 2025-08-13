import request from '@/config/axios'

export const queryOrder = async (data) => {
  return await request.post({ url: `/pss/order/page`, data })
}
export const getOrderDetails = async (data) => {
  return await request.get({ url: `/pss/order/getOrderDetails?id=` + data.id })
}
export const OrderDelete = async (data) => {
  return await request.get({ url: `/pss/order/delete?id=${data.id}`, data })
}
export const queryDictData = async (params) => {
  return await request.get({ url: `/system/dict-data/page`, params })
}
export const querySupplier = async (params) => {
  return await request.get({ url: `/pss/supplier/page`, params })
}
export const querySupplierNew = async (params) => {
  return await request.get({ url: `/pss/supplier/list`, params })
}
export const queryMaterial = async (params) => {
  return await request.get({ url: `/pss/material/page`, params })
}
export const queryBrand = async (params) => {
  return await request.get({ url: `/pss/material-brand/page`, params })
}
export const queryModel = async (params) => {
  return await request.get({ url: `/pss/material-model/page`, params })
}
export const querySpec = async (params) => {
  return await request.get({ url: `/pss/material-spec/page`, params })
}
export const queryOrigin = async (params) => {
  return await request.get({ url: `/pss/material-origin/page`, params })
}
export const createOrder = async (data) => {
  return await request.post({ url: `/pss/order/create`, data })
}
export const updateOrder = async (data) => {
  return await request.post({ url: `/pss/order/update`, data })
}
export const endOrder = async (data) => {
  return await request.post({ url: `/pss/order/endOrder`, data })
}
export const exportExc = async (params) => {
  return await request.download({ url: `/pss/order/export-excel`, params })
}

export const getWarehouse = async (params) => {
  return await request.get({ url: `/pss/warehouse/page`, params })
}

export const arrived = async (params) => {
  return await request.get({ url: `/pss/order/arrived`, params })
}
export const submit = async (params) => {
  return await request.post({ url: `/pss/order/submit`, params })
}

export const getReturnBatchInfo = async (params) => {
  return await request.get({ url: `/pss/purchase-return/getReturnBatchInfo`, params })
}
export const getApproveStatistics = async (params) => {
  return await request.get({ url: `/pss/order/getApproveStatistics`, params })
}
export const getRelation = async (params) => {
  return await request.get({ url: `/pss/material-relation/page`, params })
}
