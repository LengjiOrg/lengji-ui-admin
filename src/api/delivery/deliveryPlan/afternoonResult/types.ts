export type potReqVo = {
  pageNo?: number
  pageSize?: number
  id?: string
  afternoonResultNo?: string
  resultDateStart?: string
  resultDateEnd?: string
}

export type detailType = {
  id?: string | number
  afternoonResultNo?: string
  area?: string
  storeCode?: string
  productCode?: string
  price?: string
  allDayPlan?: string
  morningResultAddStock?: string
  elevenSales?: string
  afternoonPlan?: string
  planModify?: string
  afternoonOrder?: string
  afternoonPlanIncludeOrder?: string
}

export type potSaveReqVO = {
  id?: string | number
  afternoonResultNo?: string
  resultDate?: string
  afternoonPlanTotalAmount?: string
  planModifyTotalAmount?: string
  afternoonOrderTotalAmount?: string
  afternoonPlanIncludeOrderTotalAmount?: string
  detailsList: detailType[]
}
