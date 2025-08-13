import request from '@/config/axios'

export interface DiffComparisonVO {
  startDate: string
  endDate: string
  unitType: string
  shopCodeList?: string[]
}
export const queryDistributeAndSales = async (data: DiffComparisonVO) => {
  return await request.post({ url: `/erp/forecast/queryDistributeAndSales`, data })
}

export interface queryTimeSalesVO {
  startDate: string
  endDate: string
  percentType: string
  ignorePercentFlag: boolean
  saleTime: number
  unitType: string
  shopCodeList: string[]
}
export const queryTimeSales = async (data: queryTimeSalesVO) => {
  return await request.post({ url: `/erp/forecast/queryTimeSales`, data })
}
