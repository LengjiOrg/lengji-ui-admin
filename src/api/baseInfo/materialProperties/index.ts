import request from '@/config/axios'

// --- 物料分类相关的接口 ---
// 查询物料分类信息列表
export const getClassificationList = async (params) => {
  return await request.get({ url: `/pss/material-classification/list`, params })
}

// 创建物料分类信息列表
export const createClassification = async (data) => {
  return await request.post({ url: `/pss/material-classification/create`, data })
}

// 删除物料分类信息
export const deleteClassification = async (id: string) => {
  return await request.get({ url: `/pss/material-classification/delete?id=${id}` })
}

// 导出物料分类信息列表
export const exportClassificationList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-classification/export-excel',
    params
  })
}

// 查询物料分类信息详情
export const getClassificationDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-classification/get?id=${id}` })
}

// 更新物料分类信息列表
export const updateClassification = async (data) => {
  return await request.post({ url: `/pss/material-classification/update`, data })
}

// --- 品牌相关的接口 ---
// 查询品牌信息列表
export const getBrandList = async (params) => {
  return await request.get({ url: `/pss/material-brand/page`, params })
}

// 创建品牌信息列表
export const createBrand = async (data) => {
  return await request.post({ url: `/pss/material-brand/create`, data })
}

// 更新品牌信息列表
export const updateBrand = async (data) => {
  return await request.post({ url: `/pss/material-brand/update`, data })
}

// 删除品牌信息
export const deleteBrand = async (id: string) => {
  return await request.get({ url: `/pss/material-brand/delete?id=${id}` })
}

// 导出品牌信息列表
export const exportBrandList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-brand/export-excel',
    params
  })
}

// 查询品牌信息详情
export const getBrandDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-brand/get?id=${id}` })
}

// --- 型号相关的接口 ---
// 查询型号信息列表
export const getModelList = async (params) => {
  return await request.get({ url: `/pss/material-model/page`, params })
}

// 创建型号信息列表
export const createModel = async (data) => {
  return await request.post({ url: `/pss/material-model/create`, data })
}

// 更新型号信息列表
export const updateModel = async (data) => {
  return await request.post({ url: `/pss/material-model/update`, data })
}

// 删除型号信息
export const deleteModel = async (id: string) => {
  return await request.get({ url: `/pss/material-model/delete?id=${id}` })
}

// 导出型号信息列表
export const exportModelList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-model/export-excel',
    params
  })
}

// 查询型号信息详情
export const getModelDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-model/get?id=${id}` })
}

// --- 规格相关的接口 ---
// 查询规格信息列表
export const getSpecList = async (params) => {
  return await request.get({ url: `/pss/material-spec/page`, params })
}

// 创建规格信息列表
export const createSpec = async (data) => {
  return await request.post({ url: `/pss/material-spec/create`, data })
}

// 删除规格信息
export const deleteSpec = async (id: string) => {
  return await request.get({ url: `/pss/material-spec/delete?id=${id}` })
}

// 导出规格信息列表
export const exportSpecList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-spec/export-excel',
    params
  })
}

// 查询规格信息详情
export const getSpecDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-spec/get?id=${id}` })
}

// 更新规格信息列表
export const updateSpec = async (data) => {
  return await request.post({ url: `/pss/material-spec/update`, data })
}

// --- 产地相关的接口 ---
// 查询产地信息列表
export const getOriginList = async (params) => {
  return await request.get({ url: `/pss/material-origin/page`, params })
}

// 创建产地信息列表
export const createOrigin = async (data) => {
  return await request.post({ url: `/pss/material-origin/create`, data })
}

// 删除产地信息
export const deleteOrigin = async (id: string) => {
  return await request.get({ url: `/pss/material-origin/delete?id=${id}` })
}

// 导出产地信息列表
export const exportOriginList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-origin/export-excel',
    params
  })
}

// 查询产地信息详情
export const getOriginDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-origin/get?id=${id}` })
}

// 更新产地信息列表
export const updateOrigin = async (data) => {
  return await request.post({ url: `/pss/material-origin/update`, data })
}

// --- 数量单位相关的接口 ---
// 查询数量单位信息列表
export const getUnitNameList = async (params) => {
  return await request.get({ url: `/pss/material-unit-name/page`, params })
}

// 创建数量单位信息列表
export const createUnitName = async (data) => {
  return await request.post({ url: `/pss/material-unit-name/create`, data })
}

// 删除数量单位信息
export const deleteUnitName = async (id: string) => {
  return await request.get({ url: `/pss/material-unit-name/delete?id=${id}` })
}

// 导出数量单位信息列表
export const exportUnitNameList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-unit-name/export-excel',
    params
  })
}
// 查询数量单位信息详情
export const getUnitNameDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-unit-name/get?id=${id}` })
}

// 更新数量单位信息列表
export const updateUnitName = async (data) => {
  return await request.post({ url: `/pss/material-unit-name/update`, data })
}

// --- 件数单位相关的接口 ---
// 查询件数单位信息列表
export const getPieceUnitList = async (params) => {
  return await request.get({ url: `/pss/material-pieces-unit-name/page`, params })
}

// 创建件数单位信息列表
export const createPieceUnit = async (data) => {
  return await request.post({ url: `/pss/material-pieces-unit-name/create`, data })
}

// 更新件数单位信息列表
export const updatePieceUnit = async (data) => {
  return await request.post({ url: `/pss/material-pieces-unit-name/update`, data })
}

// 删除件数单位信息
export const deletePieceUnit = async (id: string) => {
  return await request.get({ url: `/pss/material-pieces-unit-name/delete?id=${id}` })
}

// 导出件数单位信息列表
export const exportPieceUnitList = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/material-pieces-unit-name/export-excel',
    params
  })
}
// 查询件数单位信息详情
export const getPieceUnitDetail = async (id: number) => {
  return await request.get({ url: `/pss/material-pieces-unit-name/get?id=${id}` })
}
