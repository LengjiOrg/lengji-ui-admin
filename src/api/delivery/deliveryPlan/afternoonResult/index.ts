import request from '@/config/axios'
import type { potReqVo, potSaveReqVO } from './types'

// 获得午配分页
export const getAfternoonResultList = (params: potReqVo) => {
  return request.get({ url: '/pss/distribute-afternoon-result/page', params })
}

// 获得午配
export const getAfternoonResult = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result/get?id=${id}` })
}

// 新增午配
export const createAfternoonResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-afternoon-result/create', data })
}

// 修改午配
export const updateAfternoonResult = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-afternoon-result/update', data })
}

// 删除午配
export const deleteAfternoonResult = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result/delete?id=${id}` })
}

// 撤销午配
export const recallAfternoonResult = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result/recall?id=${id}` })
}

// 提交午配
export const submitAfternoonResult = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result/submit?id=${id}` })
}

// 导出午配列表
export const exportAfternoonResult = (params: potReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-afternoon-result/export-excel',
    params
  })
}

// 获得午配结果详情分页
export const getAfternoonResultDetailList = (params: potReqVo) => {
  return request.get({ url: '/pss/distribute-afternoon-result-details/list', params })
}

// 获得午配结果详情
export const getAfternoonResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result-details/get?id=${id}` })
}

// 新增午配结果详情
export const addAfternoonResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-afternoon-result-details/create', data })
}

// 修改午配结果详情
export const updateAfternoonResultDetail = (data: potSaveReqVO) => {
  return request.post({ url: '/pss/distribute-afternoon-result-details/update', data })
}

// 删除午配结果详情
export const deleteAfternoonResultDetail = (id: string) => {
  return request.get({ url: `/pss/distribute-afternoon-result-details/delete?id=${id}` })
}

// 导出午配结果详情列表
export const exportAfternoonResultDetail = (params: potReqVo & { resultNo: string }) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/distribute-afternoon-result-details/export-excel',
    params
  })
}
