import request from '@/config/axios'

export interface PeriodComparisonVO {
  pageNo: number
  pageSize: number
  startDate: string
  endDate: string
  unitType: string
  weekday: number
  itemCodeList?: string[]
  shopCodeList?: string[]
  ignorePercentFlag?: boolean
  sauceFlag?: boolean
  distributeFlag?: boolean
  paginationDisabledFlag?: boolean
  percentType?: string
  samePeriodTypeList: string[]
  showPercentFlag: boolean
}

export const queryPeriodComparison = async (data: PeriodComparisonVO) => {
  return await request.post({ url: `/erp/forecast/queryPeriodSales`, data })
}
