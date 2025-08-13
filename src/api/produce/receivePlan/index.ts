import request from '@/config/axios'
import type { potReqVo, potSaveReqVO } from './types'

// 获得生产计划凑锅分页
export const getReceivePlanList = (params: potReqVo) => {
  return request.get({ url: '/pss/production-requisition-plan/page', params })
}

// 获得生产计划凑锅
export const getReceivePlan = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan/get?id=${id}` })
}

// 新增生产计划凑锅
export const createReceivePlan = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-requisition-plan/create', data })
}

// 修改生产计划凑锅
export const updateReceivePlan = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-requisition-plan/update', data })
}

// 删除生产计划凑锅
export const deleteReceivePlan = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan/delete?id=${id}` })
}

// 撤销生产计划凑锅
export const recallReceivePlan = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan/recall?id=${id}` })
}

// 提交生产计划凑锅
export const submitReceivePlan = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan/submit?id=${id}` })
}

// 导出生产计划凑锅列表
export const exportReceivePlan = (params: potReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/production-requisition-plan/export-excel',
    params
  })
}

// 获得生产计划凑锅详情分页
export const getReceivePlanDetailList = (params: potReqVo) => {
  return request.get({ url: '/pss/production-requisition-plan-details', params })
}

// 获得生产计划凑锅详情
export const getReceivePlanDetail = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan-details/get?id=${id}` })
}

// 新增生产计划凑锅详情
export const addReceivePlanDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-requisition-plan-details/create', data })
}

// 修改生产计划凑锅详情
export const updateReceivePlanDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/production-requisition-plan-details/update', data })
}

// 删除生产计划凑锅详情
export const deleteReceivePlanDetail = (id: string) => {
  return request.get({ url: `/pss/production-requisition-plan-details/delete?id=${id}` })
}

// 导出生产计划凑锅详情列表
export const exportReceivePlanDetail = (params: potReqVo & { requisitionNo: string }) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/production-requisition-plan-details/export-excel',
    params
  })
}
