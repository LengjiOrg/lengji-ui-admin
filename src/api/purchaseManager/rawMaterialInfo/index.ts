import request from '@/config/axios'

export interface SupplierContact {
  /*联系人 */
  name: string

  /*联系方式 */
  phone: string

  /*手机号 */
  mobilePhone: string

  /*其他信息 */
  description: string
}

export interface SupplierAttachment {
  documentType: string
  licenseTerm: string
  description: string
  url: string[]
}

// interface RawMaterialBase {
//   /** 供应商编码 */
//   code: string

//   /** 供应商名称 */
//   name: string

//   /** 所属分类 */
//   category: string

//   /** 启用状态 */
//   isActive: string

//   /** 执照有效期 */
//   licenseTerm: string

//   /** 备注 */
//   memo: string
// }

export interface MaterialCertificationBO {
  /** 采购订单 */
  orderNo: string

  /** 供应商编码 */
  code: string

  /** 供应商名称 */
  name: string

  /** 物料编码 */
  materialCode: string

  /** 物料名称 */
  materialName: string

  /** 物料批次号 */
  batchNo: string

  /** 附件/文件列表 */
  files?: string[]
}

export interface UpdateStatusReqVO {
  id: string
  proofAttachment: string
}

// 查询采购入库原料证件信息的列表
export const getMaterialInfoPage = async (params: PageParam) => {
  return await request.get({ url: 'pss/delivery-proof-document/page', params })
}

// 查询购入库原料证件信息的详情
export const getMaterialInfo = async (id: number) => {
  return await request.get({ url: '/pss/delivery-proof-document/get?id=' + id })
}

// 更新购入库原料证件信息
export const updateMaterialInfo = async (data: UpdateStatusReqVO) => {
  return await request.put({ url: '/pss/delivery-proof-document/update', data })
}

// 导出购入库原料证件信息
export const exportMaterialInfo = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/delivery-proof-document/export-excel',
    params
  })
}

// 提交到货单证件信息
export const submitMaterial = async (id: string) => {
  return await request.post({ url: `/pss/delivery-proof-document/submit?id=${id}` })
}
