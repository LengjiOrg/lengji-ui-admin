import request from '@/config/axios'

export const queryStoreCode = async (params) => {
  return await request.get({ url: `/pss/store-info/list`, params })
}
export interface storeInfoVO {
  storeCode: string
  storeName: string
}

export const queryStore = async (params) => {
  return await request.get({ url: `/pss/store-info/page`, params })
}
export const queryStoreList = async (params) => {
  return await request.get({ url: `/pss/store-info/list`, params })
}
export const delStore = async (params) => {
  return await request.get({ url: `/pss/store-info/delete`, params })
}
export const createStore = async (data) => {
  return await request.post({ url: `/pss/store-info/create`, data })
}
export const updateStore = async (data) => {
  return await request.post({ url: `/pss/store-info/update`, data })
}
export const getStore = async (params) => {
  return await request.get({ url: `/pss/store-info/get`, params })
}
export const getUser = async (params) => {
  return await request.get({ url: `/system/user/list-all-name`, params })
}
export const exportStore = async (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/store-info/export-excel',
    params
  })
}
