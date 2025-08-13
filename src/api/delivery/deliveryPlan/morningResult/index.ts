import request from '@/config/axios'
import type { potReqVo, potSaveReqVO } from './types'

// 获得早配分页
export const getMorningResultList = (params: potReqVo) => {
  return request.get({ url: '/pss/distribute-morning-result/page', params })
}

// 获得早配
export const getMorningResult = (params: potReqVo & { resultDate?: string }) => {
  return request.get({ url: `/pss/distribute-morning-result/get`, params })
}

// 新增早配
export const createMorningResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-morning-result/create', data })
}

// 修改早配
export const updateMorningResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-morning-result/update', data })
}

// 删除早配
export const deleteMorningResult = (id: string) => {
  return request.get({ url: `/pss/distribute-morning-result/delete?id=${id}` })
}

// 撤销早配
export const recallMorningResult = (id: string) => {
  return request.get({ url: `/pss/distribute-morning-result/recall?id=${id}` })
}

// 提交早配
export const submitMorningResult = (id: string) => {
  return request.get({ url: `/pss/distribute-morning-result/submit?id=${id}` })
}

// 导出早配列表
export const exportMorningResult = (params: potReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-morning-result/export-excel',
    params
  })
}

// 获得早配结果详情分页
export const getMorningResultDetailList = (
  params: potReqVo & { resultNo?: string; resultDate?: string }
) => {
  return request.get({ url: '/pss/distribute-morning-result-details/list', params })
}

// 获得早配结果详情
export const getMorningResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-morning-result-details/get?id=${id}` })
}

// 新增早配结果详情
export const addMorningResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-morning-result-details/create', data })
}

// 修改早配结果详情
export const updateMorningResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-morning-result-details/update', data })
}

// 删除早配结果详情
export const deleteMorningResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-morning-result-details/delete?id=${id}` })
}

// 导出早配结果详情列表
export const exportMorningResultDetail = (params: potReqVo & { resultNo: string }) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-morning-result-details/export-excel',
    params
  })
}
