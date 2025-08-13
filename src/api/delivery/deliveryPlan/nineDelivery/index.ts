import request from '@/config/axios'
import type { potReqVo, potSaveReqVO } from './types'

// 获得九点配分页
export const getNineDeliveryResultList = (params: potReqVo) => {
  return request.get({ url: '/pss/distribute-nine-result/page', params })
}

// 获得九点配
export const getNineDeliveryResult = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result/get?id=${id}` })
}

// 新增九点配
export const createNineDeliveryResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-nine-result/create', data })
}

// 修改九点配
export const updateNineDeliveryResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-nine-result/update', data })
}

// 删除九点配
export const deleteNineDeliveryResult = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result/delete?id=${id}` })
}

// 撤销九点配
export const recallNineDeliveryResult = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result/recall?id=${id}` })
}

// 提交九点配
export const submitNineDeliveryResult = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result/submit?id=${id}` })
}

// 导出九点配列表
export const exportNineDeliveryResult = (params: potReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-nine-result/export-excel',
    params
  })
}

// 获得九点配结果详情分页
export const getNineDeliveryResultDetailList = (params: potReqVo & { morningResultNo: string }) => {
  return request.get({ url: '/pss/distribute-nine-result-details/list', params })
}

// 获得九点配结果详情
export const getNineDeliveryResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result-details/get?id=${id}` })
}

// 新增九点配结果详情
export const addNineDeliveryResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-nine-result-details/create', data })
}

// 修改九点配结果详情
export const updateNineDeliveryResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-nine-result-details/update', data })
}

// 删除九点配结果详情
export const deleteNineDeliveryResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-nine-result-details/delete?id=${id}` })
}

// 导出九点配结果详情列表
export const exportNineDeliveryResultDetail = (params: potReqVo & { resultNo: string }) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-nine-result-details/export-excel',
    params
  })
}
