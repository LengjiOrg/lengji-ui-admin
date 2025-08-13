export type potReqVo = {
  pageNo?: number
  pageSize?: number
  id?: string
  productionDateStart?: string
  productionDateEnd?: string
  curDateStart?: string
  curDateEnd?: string
  state?: string
}

export type detailType = {
  id?: string | number
  morningResultNo?: string
  area?: string
  storeCode?: string
  productCode?: string
  price?: string
  allDayPlan?: string
  morningPlan?: string
  storeStock?: string
  afternoonStock?: string
  morningPlanExcludeStock?: string
  planModify?: string
  nextDayOrder?: string
  morningPlanIncludeOrder?: string
}

export type packagePlanType = {
  id?: string | number
  resultNo?: string
  resultDate?: string
  productCode?: string
  spec?: string
  weight?: number
  piecesQty?: number
}

export type potSaveReqVO = {
  id?: string | number
  resultNo?: string
  resultDate?: string
  allDayPlanTotalAmount?: string
  morningPlanTotalAmount?: string
  storeStockTotalAmount?: string
  morningPlanExcludeStockTotalAmount?: string
  planModifyTotalAmount?: string
  nextDayOrderTotalAmount?: string
  morningPlanIncludeOrderTotalAmount?: string
  detailsList: detailType[]
  packagePlanList: packagePlanType[]
}
