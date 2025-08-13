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
  productCode: string
  productName?: string
  magnificationRatio: number
  fullSinglePotStandard: number
  halfSinglePotStandard: number
  rawMaterialPotStandard: number
  demandQuantity: number
  magnificationQuantity: number
  forecastProductionQuantity: number
  potNum: number
  potNumInteger: number
  fullLeftPotRatio: number
  halfLeftPotRatio: number
  magnificationLeftRatio: number
  fullPotSituation: number
  halfPotSituation: number
  finalLeftQuantity: number
  requisitionPlanPot: number
  remainPot: number
  planQuantity: number
  planRequisitionQuantity: number
  description: string
}

export type potSaveReqVO = {
  id?: string | number
  productionDate: string
  curDate: string
  fullPotCoefficient: string
  halfPotCoefficient: string
  magnificationPotCoefficient: string
  detailsList: detailType[]
}
