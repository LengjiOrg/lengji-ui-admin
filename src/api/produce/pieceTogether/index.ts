import request from '@/config/axios'
import type { potReqVo, potSaveReqVO } from './types'

// 获得生产计划凑锅分页
export const getPotList = (params: potReqVo) => {
  return request.get({ url: '/pss/production-pot/page', params })
}

// 获得生产计划凑锅
export const getPot = (id: string) => {
  return request.get({ url: `/pss/production-pot/get?id=${id}` })
}

// 新增生产计划凑锅
export const createPot = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-pot/create', data })
}

// 修改生产计划凑锅
export const updatePot = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-pot/update', data })
}

// 删除生产计划凑锅
export const deletePot = (id: string) => {
  return request.get({ url: `/pss/production-pot/delete?id=${id}` })
}

// 撤销生产计划凑锅
export const recallPot = (id: string) => {
  return request.get({ url: `/pss/production-pot/recall?id=${id}` })
}

// 提交生产计划凑锅
export const submitPot = (id: string) => {
  return request.get({ url: `/pss/production-pot/submit?id=${id}` })
}

// 导出生产计划凑锅列表
export const exportPot = (params: potReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/production-pot/export-excel',
    params
  })
}

// 获得生产计划凑锅详情分页
export const getPotDetailList = (params: potReqVo) => {
  return request.get({ url: '/pss/production-pot-details', params })
}

// 获得生产计划凑锅详情
export const getPotDetail = (id: string) => {
  return request.get({ url: `/pss/production-pot-details/get?id=${id}` })
}

// 新增生产计划凑锅详情
export const addPotDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-pot-details/create', data })
}

// 修改生产计划凑锅详情
export const updatePotDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-pot-details/update', data })
}

// 删除生产计划凑锅详情
export const deletePotDetail = (id: string) => {
  return request.get({ url: `/pss/production-pot-details/delete?id=${id}` })
}

// 导出生产计划凑锅详情列表
export const exportPotDetail = (params: potReqVo & { productionNo: string }) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/production-pot-details/export-excel',
    params
  })
}
