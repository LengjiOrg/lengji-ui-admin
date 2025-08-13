import request from '@/config/axios'

export const createInOut = async (data) => {
  return await request.post({ url: `/pss/in-out-config/create`, data })
}
export const updateInOut = async (data) => {
  return await request.post({ url: `/pss/in-out-config/update`, data })
}
export const getInOut = async (params) => {
  return await request.get({ url: `/pss/in-out-config/list`, params })
}
