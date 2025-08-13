import request from '@/config/axios'
import type { configReqVo, productionSinglePotConfigSaveReqVO } from './types'

// // 登录
// export const login = (data: UserLoginVO) => {
//   return request.post({ url: '/system/auth/login', data })
// }

// // 注册
// export const register = (data: RegisterVO) => {
//   return request.post({ url: '/system/auth/register', data })
// }

// 获得生产计划单锅参数分页
export const getConfigList = (params: configReqVo) => {
  return request.get({ url: '/pss/production-single-pot-config/page', params })
}

// 获得生产计划单锅参数
export const getConfig = (id: string) => {
  return request.get({ url: `/pss/production-single-pot-config/get?id=${id}` })
}

// 新增生产计划单锅参数
export const addConfig = (data: productionSinglePotConfigSaveReqVO) => {
  return request.post({ url: '/pss/production-single-pot-config/create', data })
}

// 修改生产计划单锅参数
export const updateConfig = (data: productionSinglePotConfigSaveReqVO) => {
  return request.post({ url: '/pss/production-single-pot-config/update', data })
}

// 删除生产计划单锅参数
export const deleteConfig = (id: string) => {
  return request.get({ url: `/pss/production-single-pot-config/delete?id=${id}` })
}

// 导出生产计划单锅参数列表
export const exportConfig = (params: configReqVo) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/production-single-pot-config/export-excel',
    params
  })
}
