import request from '@/config/axios'

export interface TrendVO {
  pageNo: number
  pageSize: number
  paginationDisabledFlag: boolean
  startDate: string
  endDate: string
  ignorePercentFlag: boolean | undefined
  sauceFlag: boolean
  distributeFlag?: boolean
  actualSaleFlag?: boolean
  intervalType?: string
  queryByShopFlag?: boolean
  queryByItemFlag?: boolean
  unitType: string
  shopCodeList?: string[]
  itemCodeList?: string[]
}

export const queryTrend = async (data: TrendVO) => {
  return await request.post({ url: `/erp/forecast/query`, data })
}
