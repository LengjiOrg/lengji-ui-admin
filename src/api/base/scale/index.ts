import request from '@/config/axios'


export const queryScale = async (params) => {
  return await request.get({ url: `/pss/scale-information/page`, params })
}

export const delScale = async (params) => {
  return await request.get({ url: `/pss/scale-information/delete`, params })
}
export const createScale = async (data) => {
  return await request.post({ url: `/pss/scale-information/create`, data })
}
export const updateScale = async (data) => {
  return await request.post({ url: `/pss/scale-information/update`, data })
}
export const getScale = async (params) => {
  return await request.get({ url: `/pss/scale-information/get`, params })
}
export const exportScale = async (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/scale-information/export-excel',
    params
  })
}
