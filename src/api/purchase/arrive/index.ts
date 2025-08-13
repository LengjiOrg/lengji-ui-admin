import request from '@/config/axios'

export const queryDelivery = async (params) => {
  return await request.get({ url: `/pss/delivery/page`, params })
}
export const getDeliveryDetails = async (params) => {
  return await request.get({ url: `/pss/delivery/getDeliveryDetails`, params })
}
export const getWeightDetails = async (params) => {
  return await request.get({ url: `/pss/weight-details/page`, params })
}
export const deleteDelivery = async (params) => {
  return await request.get({ url: `/pss/delivery/delete`, params })
}
export const exportDelivery = async (params) => {
  return await request.download({ url: `/pss/delivery/export-excel`, params })
}
export const getStoreStatusStatistics = async (params) => {
  return await request.get({ url: `/pss/delivery/getStoreStatusStatistics`, params })
}
