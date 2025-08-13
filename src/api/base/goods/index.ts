import request from '@/config/axios'

export const queryGoodsCode = async () => {
  return await request.get({ url: `/pss/product-info/list` })
}

export interface ProductInfoVO {
  productCode: string
  productName: string
}
export const queryProduct = async (params) => {
  return await request.get({ url: `/pss/product-info/page`, params })
}

export const delProduct = async (params) => {
  return await request.get({ url: `/pss/product-info/delete`, params })
}
export const materialList = async (params) => {
  return await request.get({ url: `/pss/material/list`, params })
}
export const createProduct = async (data) => {
  return await request.post({ url: `/pss/product-info/create`, data })
}
export const updateProduct = async (data) => {
  return await request.post({ url: `/pss/product-info/update`, data })
}
export const getProduct = async (params) => {
  return await request.get({ url: `/pss/product-info/get`, params })
}
export const exportProduct = async (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/product-info/export-excel',
    params
  })
}
