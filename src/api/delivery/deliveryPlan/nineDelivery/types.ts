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

export type productType = {
  productCode: string
  productName: string
}

export type storeType = {
  storeCode: string
  storeName: string
}

export type potSaveReqVO = {
  id?: string | number
  resultNo: string
  resultDate: string
  batchModifyRatio?: number
  morningPlanIncludeOrderTotalAmount?: number
  ninePlanTotalAmount?: number
  detailsList: detailType[]
  productList: productType[]
  storeList: storeType[]
}
