import request from '@/config/axios'

// 发起退货
export const createReturn = async (data) => {
  return await request.post({ url: `/pss/purchase-return/return`, data })
}

// 查询退货单列表
export const getReturnPage = async (params) => {
  return await request.get({ url: `/pss/purchase-return/page`, params })
}

// 删除退货单
export const deleteReturn = async (id: string) => {
  return await request.delete({ url: `/pss/purchase-return/delete?id=${id}` })
}

// 导出退货列表
export const exportReturn = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/purchase-return/export-excel',
    params
  })
}

// 查询退货单详情
export const getReturnDetail = async (id: number) => {
  return await request.get({ url: `/pss/purchase-return/getReturnDetails?id=${id}` })
}
