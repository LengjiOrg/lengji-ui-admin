<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1200px" class="!mt-1vh">
    <div class="h-680px overflow-y-auto overflow-x-hidden">
      <el-form
        ref="formRef"
        v-loading="formLoading || processInstanceLoading"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="form-beautify"
      >
        <el-row :gutter="24" class="form-row h-[calc(100vh-220px)] min-h-400px">
          <el-col :span="16" class="card-col h-full">
            <el-card
              class="main-card beautify-card h-full"
              :body-style="{ padding: '24px 28px', height: '100%' }"
              shadow="never"
            >
              <div class="scrollable-content">
                <section-title>订单信息</section-title>
                <TableDescriptions
                  :items="[
                    { label: '采购订单号', value: formData.purchaseOrderNo },
                    { label: '到货单号', value: formData.deliveryNo },
                    { label: '物料批次号', value: formData.batchNum, span: 2 },
                    { label: '供应商名称', value: formData.supplierName },
                    { label: '供应商编码', value: formData.supplierCode },
                    { label: '物料名称', value: formData.materialName },
                    { label: '物料编码', value: formData.materialCode },
                    { label: '鲜品/冻品', value: formData.freshTypeName },
                    { label: '类别', value: formData.originTypeName },
                    { label: '生产商名称', value: formData.manufacturerName },
                    { label: '生产商编码', value: formData.manufacturerCode },
                    { label: '品牌', value: formData.brand },
                    { label: '型号', value: formData.model },
                    { label: '规格', value: formData.spec },
                    { label: '产地', value: formData.origin }
                  ]"
                  :items-per-row="2"
                />
                <section-title>原料证件存档</section-title>
                <template v-for="(row, rowIndex) in chunkedProofAttachments" :key="rowIndex">
                  <el-row :gutter="20" class="proof-row">
                    <el-col v-for="(item, idx) in row" :key="idx" :span="12">
                      <div class="proof-block">
                        <div class="proof-title">{{ item.name }}</div>
                        <div class="proof-attachments">
                          <UploadFile
                            v-model="item.value"
                            :file-type="UploadFileTypes"
                            :limit="10"
                            :file-size="10"
                            :is-show-tip="false"
                            class="min-w-80px"
                            :disabled="!isProofEditable"
                          />
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </template>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8" class="card-col h-full">
            <el-card
              class="side-card beautify-card h-full"
              :body-style="{ padding: '24px 28px', height: '100%' }"
              shadow="never"
            >
              <section-title
                >供应商{{ isSameSupplierAndManufacturer ? '、生产商资质' : '资质' }}</section-title
              >
              <div class="scrollable-content">
                <div class="flex min-w-0 flex-1 flex-col">
                  <div class="supplier-qual-list">
                    <TableDescriptions
                      :items="[
                        { label: '供应商名称', value: formData.supplierName, span: 2 },
                        { label: '供应商编码', value: formData.supplierCode, span: 2 }
                      ]"
                      :items-per-row="2"
                    />
                    <div v-for="card in supplierQualList" :key="card.qualificationName">
                      <div
                        class="qual-block"
                        v-if="card.files && Array.isArray(card.files) && card.files.length > 0"
                      >
                        <div class="qual-title">{{ card.qualificationName || '资质' }}</div>
                        <div>
                          <div
                            v-for="file in card.files as any[]"
                            :key="file.name"
                            class="qual-file-row"
                          >
                            <span class="max-w-200px truncate">{{ file.name }}</span>
                            <el-button
                              link
                              type="primary"
                              class="ml-10px"
                              @click="handlePreviewFile(file)"
                              >预览</el-button
                            >
                            <el-link
                              :href="file.url"
                              :underline="false"
                              download
                              class="ml-10px"
                              target="_blank"
                              type="primary"
                              >下载</el-link
                            >
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-if="!isSameSupplierAndManufacturer" class="flex min-w-0 flex-1 flex-col">
                  <section-title>生产商资质</section-title>
                  <div class="supplier-qual-list">
                    <TableDescriptions
                      :items="[
                        { label: '生产商名称', value: formData.manufacturerName, span: 2 },
                        { label: '生产商编码', value: formData.manufacturerCode, span: 2 }
                      ]"
                      :items-per-row="2"
                    />
                    <div
                      v-for="card in manufacturerQualList"
                      :key="card.qualificationName"
                      class="qual-block"
                    >
                      <div class="qual-title">{{ card.qualificationName || '资质' }}</div>
                      <div v-if="card.files && Array.isArray(card.files)">
                        <div
                          v-for="file in card.files as any[]"
                          :key="file.name"
                          class="qual-file-row"
                        >
                          <span class="max-w-200px truncate">{{ file.name }}</span>
                          <el-button
                            link
                            type="primary"
                            class="ml-10px"
                            @click="handlePreviewFile(file)"
                            >预览</el-button
                          >
                          <el-link
                            :href="file.url"
                            :underline="false"
                            download
                            class="ml-10px"
                            target="_blank"
                            type="primary"
                            >下载</el-link
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24" class="card-col h-full">
            <div class="process-container mt-4">
              <section-title>审批流程</section-title>
              <template v-for="(hisroryNodes, index) in histortyActivityNodesArr" :key="index">
                <ProcessInstanceTimeline :activity-nodes="hisroryNodes" />
              </template>

              <ProcessInstanceTimeline :activity-nodes="activityNodes" />
            </div>
          </el-col>
        </el-row> </el-form
    ></div>
    <div v-if="isAuth" class="b-t-solid border-t-1px border-[var(--el-border-color)]">
      <!-- 操作栏按钮 -->
      <ProcessInstanceOperationButton
        ref="operationButtonRef"
        :process-instance="processInstance"
        :process-definition="processDefinition"
        :userOptions="userOptions"
        :normal-form-api="fApi"
        :writable-fields="writableFields"
        @success="refresh"
      />
    </div>
    <template v-if="!isAuth" #footer>
      <div class="text-center">
        <el-button v-if="!isReadonly" :disabled="formLoading" type="primary" @click="submitForm"
          >确 定</el-button
        >
        <el-button @click="handleClose">{{ isReadonly ? '关闭' : '取 消' }}</el-button>
      </div>
    </template>
  </Dialog>

  <el-dialog
    v-model="previewDialogVisible"
    width="60vw"
    top="5vh"
    :show-close="true"
    title="文件预览"
  >
    <img
      v-if="previewType === 'image'"
      :src="previewUrl"
      class="block max-w-full max-h-[70vh] m-auto"
    />
    <FilePreviewer v-else-if="previewType === 'office'" :src="previewUrl" />
  </el-dialog>
</template>
<script lang="ts" setup name="rawMaterialForm">
import * as RawMaterialInfoApi from '@/api/purchaseManager/rawMaterialInfo'
import type { SupplierAttachment } from '@/api/purchaseManager/supplier'
import SectionTitle from '@/components/SectionTitle/index.vue'
import { UploadFileTypes } from '@/utils/constants'
import { useProcessInstance } from '@/hooks/useProcessInstance'
import { TableDescriptions } from '@/components/TableDescriptions'
import ProcessInstanceOperationButton from '@/components/ProcessInstance/ProcessInstanceOperationButton.vue'
import FilePreviewer from '@/components/FilePreviewer.vue'
import { computed } from 'vue'

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const isAuth = computed(() => formType.value === 'auth')
const {
  processInstanceLoading,
  processInstance,
  processDefinition,
  operationButtonRef,
  activityNodes,
  userOptions,
  fApi,
  writableFields,
  getApprovalDetail,
  initUserOptions,
  histortyActivityNodesArr,
  getHistoryApprovalDetail,
  resetHistoryApprovalDetail
} = useProcessInstance()

// 定义 ProofAttachment 类型
interface ProofAttachment {
  name: string
  value: string
}

const formData = ref<{
  id?: string
  purchaseOrderNo?: string
  deliveryNo?: string
  batchNum?: string
  supplierName?: string
  supplierCode?: string
  materialName?: string
  materialCode?: string
  proofAttachment?: ProofAttachment[]
  supplierAttachmentVOList?: SupplierAttachment[]
  manufacturerAttachmentVOList?: SupplierAttachment[]
  freshTypeName?: string
  originTypeName?: string
  brand?: string
  model?: string
  spec?: string
  origin?: string
  manufacturerName?: string
  manufacturerCode?: string
  processInstanceId?: string
  originProcessInstanceId?: string
}>({
  id: '',
  purchaseOrderNo: '',
  deliveryNo: '',
  batchNum: '',
  supplierName: '',
  supplierCode: '',
  materialName: '',
  materialCode: '',
  proofAttachment: [],
  supplierAttachmentVOList: [],
  manufacturerAttachmentVOList: [],
  processInstanceId: '',
  freshTypeName: '',
  originTypeName: '',
  brand: '',
  model: '',
  spec: '',
  origin: '',
  originProcessInstanceId: ''
})
const formRules = reactive({})
const formRef = ref() // 表单 Ref

const isReadonly = computed(() => formType.value !== 'import')
const isProofEditable = computed(() => formType.value === 'import')
const isSameSupplierAndManufacturer = ref(false)

function getFileNameFromAttachment(attachment: string) {
  if (!attachment) return attachment
  // 取最后的文件名
  const lastPart = attachment.split('/').pop() || ''
  // 用正则替换成 3.jpg 这种格式
  return lastPart.replace(/^(.+?)_.*(\.[\w]+)$/, '$1$2')
}

function flattenAttachmentList(list: any[]): { name: string; url: string }[] {
  if (!Array.isArray(list)) return []
  return list.map((item) => ({
    name: getFileNameFromAttachment(item),
    url: item
  }))
}

const supplierQualList = ref<{ qualificationName: string; files: any[] }[]>([])
const manufacturerQualList = ref<{ qualificationName: string; files: any[] }[]>([])

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type

  resetForm()
  // 修改时，设置数据

  if (id) {
    formLoading.value = true
    try {
      const res = await RawMaterialInfoApi.getMaterialInfoPage({ id })
      const detail = res.list[0]
      // 解析proofAttachment
      let proofAttachmentArr: ProofAttachment[] = []
      let supplierAttachmentVOList: {
        qualificationName: string
        files: { name: string; url: string }[]
      }[] = []
      let manufacturerAttachmentVOList: {
        qualificationName: string
        files: { name: string; url: string }[]
      }[] = []

      if (detail?.proofAttachment) {
        try {
          let tempArr = JSON.parse(detail.proofAttachment)
          tempArr.forEach(
            (item: {
              isSupplier?: boolean
              isManufacturer?: boolean
              name: string
              value: string
            }) => {
              if (item.isSupplier) {
                supplierAttachmentVOList.push({
                  qualificationName: item.name,
                  files: flattenAttachmentList(item.value?.split(',') || []).filter(
                    (file) => file.url
                  )
                })
              } else if (item.isManufacturer) {
                manufacturerAttachmentVOList.push({
                  qualificationName: item.name,
                  files: flattenAttachmentList(item.value?.split(',') || []).filter(
                    (file) => file.url
                  )
                })
              } else {
                proofAttachmentArr.push({ name: item.name, value: item.value })
              }
            }
          )
        } catch (e) {
          proofAttachmentArr = []
        }
      }
      proofAttachmentArr = proofAttachmentArr.filter((item) => item.value)

      // 判断供应商和生产商是否相同
      isSameSupplierAndManufacturer.value = detail.supplierId === detail.manufacturerId

      formData.value = {
        ...detail,
        proofAttachment: proofAttachmentArr as ProofAttachment[]
      }
      supplierQualList.value = supplierAttachmentVOList
      manufacturerQualList.value = manufacturerAttachmentVOList
    } finally {
      formLoading.value = false
    }
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: '',
    purchaseOrderNo: '',
    deliveryNo: '',
    batchNum: '',
    supplierName: '',
    supplierCode: '',
    materialName: '',
    materialCode: '',
    processInstanceId: '',
    proofAttachment: [],
    supplierAttachmentVOList: [],
    manufacturerAttachmentVOList: [],
    originProcessInstanceId: ''
  }
  formRef.value?.resetFields()
  resetHistoryApprovalDetail()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

watch(
  () => formData.value.processInstanceId,
  (newVal) => {
    if (newVal) {
      getApprovalDetail(newVal)
      initUserOptions()
    }
  }
)

watch(
  () => formData.value.originProcessInstanceId,
  (newVal) => {
    if (newVal) {
      const ids = newVal.split(',')
      for (let id of ids) {
        getHistoryApprovalDetail(id)
      }
    }
  }
)

/** 提交表单 */
const emit = defineEmits(['success', 'refresh']) // 定义 success 事件，用于操作成功后的回调
const handleClose = () => {
  resetForm()
  dialogVisible.value = false
}

const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    if (!formData.value.id) return
    const params = {
      id: formData.value.id,
      proofAttachment: JSON.stringify(formData.value.proofAttachment || [])
    }
    if (formType.value === 'import') {
      await RawMaterialInfoApi.updateMaterialInfo(params)
      message.success(t('common.updateSuccess'))
    }
    resetForm()
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

// 新增computed属性用于渲染证件信息
const parsedProofAttachments = computed<ProofAttachment[]>(() => {
  if (Array.isArray(formData.value.proofAttachment)) {
    return formData.value.proofAttachment
  }
  return []
})

// 新增分组computed属性
const chunkedProofAttachments = computed<ProofAttachment[][]>(() => {
  const arr = parsedProofAttachments.value
  const chunkSize = 2
  const result: ProofAttachment[][] = []
  for (let i = 0; i < arr.length; i += chunkSize) {
    result.push(arr.slice(i, i + chunkSize))
  }
  return result
})

const refresh = () => {
  resetForm()
  dialogVisible.value = false
  emit('refresh')
}

const previewDialogVisible = ref(false)
const previewUrl = ref('')
const previewType = ref<'image' | 'pdf' | 'office' | 'other'>('other')

const imageExts = ['jpg', 'jpeg', 'png', 'bmp', 'gif', 'webp']

const getFileExt = (name: string) => {
  return name.split('.').pop()?.toLowerCase() || ''
}

const handlePreviewFile = (file: any) => {
  const ext = getFileExt(file.name)
  previewUrl.value = file.url
  if (imageExts.includes(ext)) {
    previewType.value = 'image'
    previewDialogVisible.value = true
  } else if (['pdf', 'docx', 'xlsx', 'xls', 'pptx'].includes(ext)) {
    previewType.value = 'office'
    previewDialogVisible.value = true
  } else {
    message.warning('该格式不支持预览，请下载到本地查看')
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-card) {
  background: #fff;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 4%);
  transition: all 0.3s;
}

:deep(.el-card__body) {
  height: 100%;
}

.form-row {
  display: flex;
  margin-bottom: 0;
}

.card-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.beautify-card {
  display: flex;
  height: 100%;
  min-height: 520px;
  flex-direction: column;
  justify-content: flex-start;
  flex: 1 1 0%;
}

// 外层容器滚动条样式
.h-680px {
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--el-border-color);
    border-radius: 3px;
  }
}

.scrollable-content {
  height: calc(100vh - 300px);
  padding-right: 10px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--el-border-color);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-track {
    background-color: var(--el-border-color-light);
    border-radius: 3px;
  }
}

.proof-row {
  margin-bottom: 12px;
}

.proof-block {
  display: flex;
  min-height: 80px;
  padding: 16px 18px 12px;
  margin-bottom: 12px;
  background: #f6f8fa;
  border-radius: 8px;
  box-shadow: 0 1px 4px 0 rgb(0 0 0 / 2%);
  flex-direction: column;
  gap: 8px;
}

.proof-title {
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.proof-attachments {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.supplier-qual-list {
  margin-top: 8px;
}

.supplier-proof-block.last-supplier-proof {
  margin-bottom: 0 !important;
}

:deep(.file-list-item) {
  border: none !important;
}

.qual-block {
  display: flex;
  min-height: 80px;
  padding: 16px 18px 12px;
  margin-bottom: 12px;
  background: #f6f8fa;
  border: none;
  border-radius: 8px;
  box-shadow: 0 1px 4px 0 rgb(0 0 0 / 2%);
  flex-direction: column;
  gap: 8px;
}

.qual-title {
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.qual-file-row {
  display: flex;
  align-items: baseline;
  margin-bottom: 4px;
}

.qual-file-meta {
  margin-left: 16px;
  font-size: 13px;
  color: #888;
}
</style>
