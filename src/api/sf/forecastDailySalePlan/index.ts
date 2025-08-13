import request from '@/config/axios'

// ERP 预测模型-每日销售计划记录 VO
export interface ForecastDailySalePlanVO {
  id?: number // 每日销售计划记录编号
  date: string // 销售计划日期
}

// ERP 预测模型-每日销售计划记录 API
export const ForecastDailySalePlanApi = {
  // 查询ERP 预测模型-每日销售计划记录分页
  getForecastDailySalePlanPage: async (params: any) => {
    return await request.get({ url: `/erp/forecast-daily-sale-plan/page`, params })
  },

  // 查询ERP 预测模型-每日销售计划记录详情
  getForecastDailySalePlan: async (params: any) => {
    return await request.get({ url: `/erp/forecast-daily-sale-plan/get`, params })
  },

  // 新增ERP 预测模型-每日销售计划记录
  createForecastDailySalePlan: async (data: ForecastDailySalePlanVO) => {
    return await request.post({ url: `/erp/forecast-daily-sale-plan/create`, data })
  },

  // 修改ERP 预测模型-每日销售计划记录
  updateForecastDailySalePlan: async (data: ForecastDailySalePlanVO) => {
    return await request.put({ url: `/erp/forecast-daily-sale-plan/update`, data })
  },

  // 删除ERP 预测模型-每日销售计划记录
  deleteForecastDailySalePlan: async (id: number) => {
    return await request.delete({ url: `/erp/forecast-daily-sale-plan/delete?id=` + id })
  },

  // 导出ERP 预测模型-每日销售计划记录 Excel
  exportForecastDailySalePlan: async (params) => {
    return await request.download({ url: `/erp/forecast-daily-sale-plan/export-excel`, params })
  }
}

export interface ForecastDailySalePlanProductDetailVO {
  id?: number // 每日各商品销售总量计划记录编号
  planId: number // 每日销售计划主表id
  productCode: string // 商品编码
  productName: string // 商品名称
  productForecastPlan: number // 单天商品原始预测计划量
  fixRatio: number // 调整系数
  fixValue: number // 调整量
  productConfirmPlan?: number // 单天商品确认计划量
}

export interface ForecastDailySalePlanProductUpdateVO {
  planId: string | number
  list: ForecastDailySalePlanProductDetailVO[]
}

// ERP 预测模型-每日各商品销售总量计划记录 API
export const ForecastDailySalePlanProductDetailApi = {
  // 查询ERP 预测模型-每日各商品销售总量计划记录分页
  getForecastDailySalePlanProductDetailPage: async (params: { planId: number }) => {
    return await request.get({ url: `/erp/forecast-daily-sale-plan-product-detail/page`, params })
  },

  // 查询ERP 预测模型-每日各商品销售总量计划记录详情
  getForecastDailySalePlanProductDetail: async (id: number) => {
    return await request.get({ url: `/erp/forecast-daily-sale-plan-product-detail/get?id=` + id })
  },

  // 新增ERP 预测模型-每日各商品销售总量计划记录
  createForecastDailySalePlanProductDetail: async (data: ForecastDailySalePlanProductDetailVO) => {
    return await request.post({ url: `/erp/forecast-daily-sale-plan-product-detail/create`, data })
  },

  // 修改ERP 预测模型-每日各商品销售总量计划记录
  updateForecastDailySalePlanProductDetail: async (data: ForecastDailySalePlanProductUpdateVO) => {
    return await request.post({
      url: `/erp/forecast-daily-sale-plan-product-detail/createOrUpdate-batch?planId=${data.planId}`,
      data: data.list,
      timeout: 1000 * 60 * 2
    })
  },

  // 删除ERP 预测模型-每日各商品销售总量计划记录
  deleteForecastDailySalePlanProductDetail: async (id: number) => {
    return await request.delete({
      url: `/erp/forecast-daily-sale-plan-product-detail/delete?id=` + id
    })
  },

  // 导出ERP 预测模型-每日各商品销售总量计划记录 Excel
  exportForecastDailySalePlanProductDetail: async (params) => {
    return await request.download({
      url: `/erp/forecast-daily-sale-plan-product-detail/export-excel`,
      params
    })
  }
}

// ERP 预测模型-每日各商品各门店销售总量计划记录 VO
export interface ForecastDailySalePlanProductShopDetailVO {
  id: number // 每日各商品各门店销售总量计划记录编号
  planId: number // 每日销售计划主表id
  productCode: string // 商品编码
  productName: string // 商品名称
  shopCode: string // 门店编码
  shopName: string // 门店名称
  productShopForecastPlan: number // 商品门店预测计划量
  fixRatio: number // 调整系数
  fixValue: number // 调整量
  productShopConfirmPlan: number // 单天商品门店确认计划量
}

export interface ForecastDailySalePlanProductShopDetailUpdateVO {
  planId: number
  hisSalesDateList: string[]
  list: ForecastDailySalePlanProductShopDetailVO[]
}

export interface GetForecastDailySalePlanProductShopDetailPageParams {
  planId: number
  pageNo: number
  pageSize: number
}

// ERP 预测模型-每日各商品各门店销售总量计划记录 API
export const ForecastDailySalePlanProductShopDetailApi = {
  // 查询ERP 预测模型-每日各商品各门店销售总量计划记录分页
  getForecastDailySalePlanProductShopDetailPage: async (
    params: GetForecastDailySalePlanProductShopDetailPageParams
  ) => {
    return await request.get({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/page`,
      params,
      timeout: 1000 * 60
    })
  },

  // 查询ERP 预测模型-每日各商品各门店销售总量计划记录详情
  getForecastDailySalePlanProductShopDetail: async (id: number) => {
    return await request.get({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/get?id=` + id
    })
  },

  // 新增ERP 预测模型-每日各商品各门店销售总量计划记录
  createForecastDailySalePlanProductShopDetail: async (
    data: ForecastDailySalePlanProductShopDetailVO
  ) => {
    return await request.post({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/create`,
      data
    })
  },

  // 修改ERP 预测模型-每日各商品各门店销售总量计划记录
  updateForecastDailySalePlanProductShopDetail: async (
    data: ForecastDailySalePlanProductShopDetailUpdateVO
  ) => {
    const hisDates = data.hisSalesDateList
      .map((date) => `hisSalesDateList=${encodeURIComponent(date)}`)
      .join('&')

    return await request.post({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/update-batch?planId=${data.planId}&${hisDates}`,
      data: data.list,
      timeout: 1000 * 60 * 2
    })
  },

  // 删除ERP 预测模型-每日各商品各门店销售总量计划记录
  deleteForecastDailySalePlanProductShopDetail: async (id: number) => {
    return await request.delete({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/delete?id=` + id
    })
  },

  // 导出ERP 预测模型-每日各商品各门店销售总量计划记录 Excel
  exportForecastDailySalePlanProductShopDetail: async (params) => {
    return await request.download({
      url: `/erp/forecast-daily-sale-plan-product-shop-detail/export-excel`,
      params
    })
  }
}

// ERP 预测模型-每日各商品各门店早配计划记录 VO
export interface ForecastDailySalePlanProductShopMorningDetailVO {
  id: number // 每日各商品各门店早配计划记录编号
  planId: number // 每日早配计划主表id
  productCode: string // 商品编码
  productName: string // 商品名称
  shopCode: string // 门店编码
  shopName: string // 门店名称
  dailyTotalPlan: number // 全天计划量
  morningPlan: number // 早配计划量
  fixRatio: number // 调整系数
  fixValue: number // 调整量
  morningConfirmPlan: number // 早配确认计划量
}
interface ForecastDailySalePlanProductShopMorningDetailVOUpdateVO {
  planId: number
  morningDisDateList: string[]
  list: ForecastDailySalePlanProductShopMorningDetailVO[]
}

export interface GetForecastDailySalePlanProductShopMorninDetailgPageParams {
  planId: number
  pageNo: number
  pageSize: number
}

// ERP 预测模型-每日各商品各门店早配计划记录 API
export const ForecastDailySalePlanProductShopMorningDetailApi = {
  // 查询ERP 预测模型-每日各商品各门店早配计划记录分页
  getForecastDailySalePlanProductShopMorningDetailPage: async (
    params: GetForecastDailySalePlanProductShopMorninDetailgPageParams
  ) => {
    return await request.get({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/page`,
      params,
      timeout: 1000 * 60
    })
  },

  // 查询ERP 预测模型-每日各商品各门店早配计划记录详情
  getForecastDailySalePlanProductShopMorningDetail: async (id: number) => {
    return await request.get({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/get?id=` + id
    })
  },

  // 新增ERP 预测模型-每日各商品各门店早配计划记录
  createForecastDailySalePlanProductShopMorningDetail: async (
    data: ForecastDailySalePlanProductShopMorningDetailVO
  ) => {
    return await request.post({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/create`,
      data
    })
  },

  // 修改ERP 预测模型-每日各商品各门店早配计划记录
  updateForecastDailySalePlanProductShopMorningDetail: async (
    data: ForecastDailySalePlanProductShopMorningDetailVOUpdateVO
  ) => {
    const morningDisDates = data.morningDisDateList
      .map((date) => `hisSalesDateList=${encodeURIComponent(date)}`)
      .join('&')
    return await request.post({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/update-batch?planId=${data.planId}&${morningDisDates}`,
      data: data.list,
      timeout: 1000 * 60 * 2
    })
  },

  // 删除ERP 预测模型-每日各商品各门店早配计划记录
  deleteForecastDailySalePlanProductShopMorningDetail: async (id: number) => {
    return await request.delete({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/delete?id=` + id
    })
  },

  // 导出ERP 预测模型-每日各商品各门店早配计划记录 Excel
  exportForecastDailySalePlanProductShopMorningDetail: async (params) => {
    return await request.download({
      url: `/erp/forecast-daily-sale-plan-product-shop-morning-detail/export-excel`,
      params
    })
  }
}
