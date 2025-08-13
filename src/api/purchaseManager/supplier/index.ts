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
  qualificationName: string
  attachmentInfoBOList: AttachmentInfo[]
}

export interface AttachmentInfo {
  expirationDate?: string
  description: string
  attachment: string[]
}

interface SupplierBase {
  /*供应商编码 */
  code: string

  /*供应商名称 */
  name: string

  /*供应商曾用名 */
  originName: string

  /*所属分类 */
  category: string | string[]

  /*供应商类别 */
  property: string | string[]

  /*供应商类型 */
  type: string

  /*启用状态 */
  isActive: string

  /*备注 */
  memo?: string

  /*入库配置 */
  inboundConfig: string
}

export interface SupplierBO extends SupplierBase {
  /*供应商id */
  id?: string

  /*联系人列表 */
  supplierContactBOList: SupplierContact[]

  /*附件列表 */
  supplierAttachmentBOList: SupplierAttachment[]
}

export interface SupplierVO extends SupplierBase {
  /*供应商id */
  id?: string
  /*联系人列表 */
  supplierContactVOList: SupplierContact[]

  /*附件列表  */
  supplierAttachmentVOList: SupplierAttachment[]
}

export interface UpdateStatusReqVO {
  id: number
  status: number
}

// 查询供应商列表
export const getSupplierPage = async (params: PageParam) => {
  return await request.get({ url: '/pss/supplier/page', params })
}

// 查询供应商详情
export const getSupplier = async (id: number) => {
  return await request.get({ url: '/pss/supplier/getDetails?id=' + id })
}

// 新增供应商
export const createSupplier = async (data: SupplierBO) => {
  if (data.supplierAttachmentBOList) {
    data.supplierAttachmentBOList = data.supplierAttachmentBOList.map((item) => {
      if (item.attachmentInfoBOList) {
        item.attachmentInfoBOList = item.attachmentInfoBOList.map((info) => {
          return {
            ...info,
            expirationDate: info.expirationDate ? info.expirationDate : undefined
          }
        })
      }
      return item
    })
  }
  return await request.post({ url: '/pss/supplier/create', data })
}

// 删除供应商
export const deleteSupplier = async (id: number) => {
  return await request.post({ url: '/pss/supplier/delete?id=' + id })
}
// 更新供应商
export const updateSupplier = async (data: SupplierBO) => {
  if (data.supplierAttachmentBOList) {
    data.supplierAttachmentBOList = data.supplierAttachmentBOList.map((item) => {
      if (item.attachmentInfoBOList) {
        item.attachmentInfoBOList = item.attachmentInfoBOList.map((info) => {
          return {
            ...info,
            expirationDate: info.expirationDate ? info.expirationDate : undefined
          }
        })
      }
      return item
    })
  }
  return await request.post({ url: '/pss/supplier/update', data })
}

// 导出供应商
export const exportSupplier = (params) => {
  if (params.pageNo) {
    delete params.pageNo
  }
  if (params.pageSize) {
    delete params.pageSize
  }
  return request.download({
    url: '/pss/supplier/export-excel',
    params
  })
}
