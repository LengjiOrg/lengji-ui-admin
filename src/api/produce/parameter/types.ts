export type configReqVo = {
  pageNo?: number
  pageSize?: number
  id?: string
  materialCode?: string
  materialName?: string
}

export type productionSinglePotConfigSaveReqVO = {
  id?: string
  materialCode: string // 商品编码
  productionPotStandard?: string // 产锅标准
  rowMaterialPotStandard?: string // 原材料投入单锅标准
  semiProductionPotStandard?: string // 半成品投入单锅标准
  finalProductionPotStandard?: string // 成品产出单锅标准
  reservedPot?: string // 预留锅数
  magnificationRatio?: string // 放大比例
}
