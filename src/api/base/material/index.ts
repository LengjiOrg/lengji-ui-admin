import request from '@/config/axios'

export const queryMaterial = async (params) => {
  return await request.get({ url: `/pss/material/page`, params })
}
export const queryClassification = async (params) => {
  return await request.get({ url: `/pss/material-classification/list`, params })
}
export const createMaterial = async (data) => {
  return await request.post({ url: `/pss/material/create`, data })
}
export const updateMaterial = async (data) => {
  return await request.post({ url: `/pss/material/update`, data })
}
export const classificationDetail = async (params) => {
  return await request.get({ url: `/pss/material/get`, params })
}
export const classificationDel = async (params) => {
  return await request.get({ url: `/pss/material/delete`, params })
}
export const exportMaterial = async (params) => {
  return await request.download({ url: `/pss/material/export-excel`, params })
}