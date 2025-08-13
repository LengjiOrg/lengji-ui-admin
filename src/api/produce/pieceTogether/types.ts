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
  magnificationRatio: string
  fullSinglePotStandard: string
  halfSinglePotStandard: string
  rawMaterialPotStandard: string
  demandQuantity: string
  magnificationQuantity: string
  eveningStock: string
  orderQuantity: string
  emptyDishAdjust: string
  forecastProductionQuantity: string
  potNum: string
  potNumInteger: string
  fullLeftPotRatio: string
  halfLeftPotRatio: string
  magnificationLeftRatio: string
  finalLeftQuantity: string
  finalPotNum: string
  finalProductionQuantity: string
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
