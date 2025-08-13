import request from '@/config/axios'

export const queryRecord = async (params) => {
  return await request.get({ url: `/pss/inbound-outbound-record/page`, params })
}
export const exportRecord = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/inbound-outbound-record/export-excel',
    params
  })
}