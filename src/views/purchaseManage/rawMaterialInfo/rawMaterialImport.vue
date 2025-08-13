<template>
  <el-form
    ref="formRef"
    v-loading="formLoading"
    :model="formData"
    :rules="formRules"
    label-width="100px"
    class="form-beautify"
  >
    <el-row :gutter="24" class="form-row h-[calc(100vh-220px)] min-h-400px">
      <el-col :span="leftColSpan" class="card-col h-full">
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
            <section-title
              >原料证件存档
              <el-tooltip content="请上传此次需要存档的证件文件" placement="top">
                <el-icon class="ml-8px !text-[var(--el-color-danger)] cursor-pointer"
                  ><WarningFilled
                /></el-icon> </el-tooltip
            ></section-title>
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
                      />
                    </div>
                  </div>
                </el-col>
              </el-row>
            </template>
          </div>
        </el-card>
      </el-col>
      <el-col
        :span="middleColSpan"
        class="card-col"
        style="height: 100%"
        v-if="hasSupplierArchive || hasManufacturerArchive"
      >
        <el-card
          class="side-card beautify-card"
          :body-style="{ padding: '24px 28px', height: '100%' }"
          shadow="never"
          style="height: 100%"
        >
          <div style="display: flex; min-width: 0; flex: 1; flex-direction: column">
            <section-title
              >供应商{{
                isSameSupplierAndManufacturer ? '、生产商资质存档' : '资质存档'
              }}</section-title
            >
            <div class="scrollable-content" style="flex: 1; min-width: 0">
              <div class="supplier-qual-list">
                <TableDescriptions
                  :items="[
                    { label: '供应商名称', value: formData.supplierName, span: 2 },
                    { label: '供应商编码', value: formData.supplierCode, span: 2 }
                  ]"
                  :items-per-row="2"
                />
                <div
                  v-for="card in supplierQualList"
                  :key="card.qualificationName"
                  class="qual-block"
                >
                  <div class="qual-title">{{ card.qualificationName || '资质' }}：</div>
                  <div v-if="card.files && Array.isArray(card.files)">
                    <div
                      v-for="file in (card.files as any[]).filter((f) => f.checked)"
                      :key="file.name"
                      class="qual-file-row"
                    >
                      <span class="qual-file-name">{{ file.name }}</span>
                      <el-button
                        class="ml-10px"
                        link
                        type="primary"
                        @click="handlePreviewFile(file)"
                        >预览</el-button
                      >
                      <el-link
                        class="ml-10px"
                        :href="file.url"
                        :underline="false"
                        download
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
          <div
            style="display: flex; min-width: 0; flex: 1; flex-direction: column"
            v-if="!isSameSupplierAndManufacturer"
          >
            <section-title>生产商资质存档</section-title>
            <div class="scrollable-content" style="flex: 1; min-width: 0">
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
                  <div class="qual-title">{{ card.qualificationName || '资质' }}：</div>
                  <div v-if="card.files && Array.isArray(card.files)">
                    <div
                      v-for="file in (card.files as any[]).filter((f) => f.checked)"
                      :key="file.name"
                      class="qual-file-row"
                    >
                      <span class="qual-file-name">{{ file.name }}</span>
                      <el-button
                        class="ml-10px"
                        link
                        type="primary"
                        @click="handlePreviewFile(file)"
                        >预览</el-button
                      >
                      <el-link
                        class="ml-10px"
                        :href="file.url"
                        :underline="false"
                        download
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
      <el-col :span="rightColSpan" class="card-col" style="height: 100%">
        <el-card
          class="side-card beautify-card"
          :body-style="{ padding: '24px 28px', height: '100%' }"
          shadow="never"
          style="height: 100%"
        >
          <section-title class="flex items-center">
            <span
              >供应商{{ isSameSupplierAndManufacturer ? '、生产商资质档案库' : '资质档案库' }}</span
            >
            <el-tooltip content="请选择此次需要存档的资质文件" placement="top">
              <el-icon class="ml-8px !text-[var(--el-color-danger)] cursor-pointer"
                ><WarningFilled
              /></el-icon>
            </el-tooltip>
            <template #right>
              <el-button class="ml-8px" type="primary" link @click="goToSupplierDetail(supplierId)"
                >供应商{{ isSameSupplierAndManufacturer ? '/生产商' : '' }}详情&gt;&gt;</el-button
              >
            </template>
          </section-title>
          <div class="scrollable-content">
            <div class="supplier-qual-list">
              <TableDescriptions
                :items="[
                  { label: '供应商名称', value: formData.supplierName, span: 2 },
                  { label: '供应商编码', value: formData.supplierCode, span: 2 }
                ]"
                :items-per-row="2"
              />
              <div
                v-for="card in supplierQualList"
                :key="card.qualificationName"
                class="qual-card"
                :class="{ 'error-state': supplierArchiveError }"
              >
                <div class="qual-title">{{ card.qualificationName || '资质' }}：</div>
                <div v-if="card.files && Array.isArray(card.files)">
                  <div v-for="file in card.files as any[]" :key="file.name" class="qual-file-row">
                    <el-checkbox class="qual-file-name" :label="file.name" v-model="file.checked" />
                    <el-button class="ml-10px" link type="primary" @click="handlePreviewFile(file)"
                      >预览</el-button
                    >
                    <el-link
                      class="ml-10px"
                      :href="file.url"
                      :underline="false"
                      download
                      target="_blank"
                      type="primary"
                      >下载</el-link
                    >
                    <span class="qual-file-meta"> 有效期：{{ file.expirationDate || '-' }} </span>
                  </div>
                </div>
              </div>
              <div v-if="supplierArchiveError" class="error-message"
                >请至少选择一条供应商资质档案</div
              >
            </div>
            <section-title class="mt-10px" v-if="!isSameSupplierAndManufacturer"
              >生产商资质档案库
              <el-tooltip content="请选择此次需要存档的资质文件" placement="top">
                <el-icon class="ml-8px !text-[var(--el-color-danger)] cursor-pointer"
                  ><WarningFilled
                /></el-icon>
              </el-tooltip>
              <template #right>
                <el-button
                  class="ml-8px"
                  type="primary"
                  link
                  @click="goToSupplierDetail(manufacturerId)"
                  >生产商详情&gt;&gt;</el-button
                >
              </template></section-title
            >
            <div class="supplier-qual-list" v-if="!isSameSupplierAndManufacturer">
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
                class="qual-card"
                :class="{ 'error-state': manufacturerArchiveError }"
              >
                <div class="qual-title">{{ card.qualificationName || '资质' }}：</div>
                <div v-if="card.files && Array.isArray(card.files)">
                  <div v-for="file in card.files as any[]" :key="file.name" class="qual-file-row">
                    <el-checkbox class="qual-file-name" :label="file.name" v-model="file.checked" />
                    <el-button class="ml-10px" link type="primary" @click="handlePreviewFile(file)"
                      >预览</el-button
                    >
                    <el-link
                      class="ml-10px"
                      :href="file.url"
                      :underline="false"
                      download
                      target="_blank"
                      type="primary"
                      >下载</el-link
                    >
                    <span class="qual-file-meta"> 有效期：{{ file.expirationDate || '-' }} </span>
                  </div>
                </div>
              </div>
              <div v-if="manufacturerArchiveError" class="error-message"
                >请至少选择一条生产商资质档案</div
              >
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </el-form>

  <div class="text-center mt-10px">
    <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
    <el-button @click="handleClose">{{ '取 消' }}</el-button>
  </div>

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
  <SupplierForm ref="supplierformRef" />
</template>
<script lang="ts" setup name="rawMaterialImport">
import * as RawMaterialInfoApi from '@/api/purchaseManager/rawMaterialInfo'
import * as SupplierApi from '@/api/purchaseManager/supplier'
import SectionTitle from '@/components/SectionTitle/index.vue'
import { UploadFileTypes } from '@/utils/constants'
import { TableDescriptions } from '@/components/TableDescriptions'
import FilePreviewer from '@/components/FilePreviewer.vue'
import { computed, watch } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useTagsViewStore } from '@/store/modules/tagsView'
import SupplierForm from '@/views/purchaseManage/supplier/SupplierForm.vue'

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const formLoading = ref(false) // 表单加载状态：1）修改时的数据加载；2）提交时的按钮禁用
const formType = ref('') // 表单类型：create - 新增；update - 修改

const router = useRouter()
const supplierformRef = ref()

// 计算左侧列宽度
const leftColSpan = computed(() => {
  return hasManufacturerArchive.value || hasSupplierArchive.value ? 10 : 14
})

// 计算中间列宽度
const middleColSpan = computed(() => {
  return hasManufacturerArchive.value || hasSupplierArchive.value ? 6 : 0
})

// 计算右侧列宽度
const rightColSpan = computed(() => {
  return hasManufacturerArchive.value || hasSupplierArchive.value ? 8 : 10
})

// 定义证件附件类型
interface ProofAttachment {
  name: string
  code: string
  value: string | string[]
}

// 定义资质文件类型
interface QualificationFile {
  url: string
  name: string
  checked?: boolean
  expirationDate?: string
  description?: string
}

// 定义资质列表项类型
interface QualificationItem {
  qualificationName: string
  files: QualificationFile[]
}

// 定义临时存档类型
interface TempArchive {
  name: string
  value: string | string[]
  isSupplier?: boolean
  isManufacturer?: boolean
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
  supplierAttachmentVOList?: QualificationItem[]
  manufacturerAttachmentVOList?: QualificationItem[]
  freshTypeName?: string
  originTypeName?: string
  brand?: string
  model?: string
  spec?: string
  origin?: string
  manufacturerName?: string
  manufacturerCode?: string
  processInstanceId?: string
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
  origin: ''
})
const formRules = reactive({
  // 移除订单信息相关的校验规则
})
const supplierId = ref('')
const manufacturerId = ref('')
// 添加验证状态引用
const supplierArchiveError = ref(false)
const manufacturerArchiveError = ref(false)

const formRef = ref() // 表单引用

const isSameSupplierAndManufacturer = ref(false)

function getFileNameFromAttachment(attachment: string) {
  if (!attachment) return attachment
  // 获取最后的文件名
  const lastPart = attachment.split('/').pop() || ''
  // 使用正则替换成 3.jpg 这种格式
  return lastPart.replace(/^(.+?)_.*(\.[\w]+)$/, '$1$2')
}

function flattenAttachmentList(
  list: any[]
): { name: string; url: string; expirationDate: string; description: string }[] {
  if (!Array.isArray(list)) return []
  return list.flatMap((item) =>
    (item.attachmentInfoBOList || []).flatMap((info) =>
      (info.attachment || []).map((file: string) => ({
        name: getFileNameFromAttachment(file),
        url: file,
        expirationDate: info.expirationDate || '',
        description: info.description || ''
      }))
    )
  )
}

const supplierQualList = ref<QualificationItem[]>([])
const manufacturerQualList = ref<QualificationItem[]>([])

/** 打开弹窗 */
const init = async (id?: number) => {
  // 修改时，设置数据

  if (id) {
    formLoading.value = true
    try {
      const res = await RawMaterialInfoApi.getMaterialInfoPage({ id })
      const detail = res.list[0]
      // 解析证件附件
      let proofAttachmentArr: ProofAttachment[] = []
      let tempSupplierArchive: TempArchive[] = []
      let tempManufacturerArchive: TempArchive[] = []
      if (detail?.proofAttachment) {
        try {
          const tempArr = JSON.parse(detail.proofAttachment)
          tempArr.forEach((item: any) => {
            if (!item.isSupplier && !item.isManufacturer) {
              proofAttachmentArr.push(item)
            } else if (item.isSupplier) {
              tempSupplierArchive.push(item)
            } else if (item.isManufacturer) {
              tempManufacturerArchive.push(item)
            }
          })
        } catch (e) {
          proofAttachmentArr = []
        }
      }

      // 供应商资质处理
      let supplierAttachmentVOList: QualificationItem[] = []
      if (detail.supplierId) {
        supplierId.value = detail.supplierId
        const supplierRes = await SupplierApi.getSupplier(Number(detail.supplierId))
        supplierAttachmentVOList = (supplierRes.supplierAttachmentVOList || []).map((item) => ({
          qualificationName: item.qualificationName,
          files: flattenAttachmentList([item])
        }))
        // 如果tempSupplierArchive中存在的url,在supplierAttachmentVOList中存在，则将supplierAttachmentVOList中对应的文件设置为checked
        supplierAttachmentVOList.forEach((item) => {
          if (Array.isArray(item.files)) {
            item.files.forEach((file) => {
              if (tempSupplierArchive.some((tempItem) => tempItem.value.includes(file.url))) {
                file.checked = true
              }
            })
          }
        })
      }
      supplierQualList.value = supplierAttachmentVOList
      // 生产商资质处理
      let manufacturerAttachmentVOList: QualificationItem[] = []
      if (detail.supplierId !== detail.manufacturerId) {
        manufacturerId.value = detail.manufacturerId

        isSameSupplierAndManufacturer.value = false
        const supplierRes = await SupplierApi.getSupplier(Number(detail.manufacturerId))
        manufacturerAttachmentVOList = (supplierRes.supplierAttachmentVOList || []).map((item) => ({
          qualificationName: item.qualificationName,
          files: flattenAttachmentList([item])
        }))
        // 如果tempManufacturerArchive中存在的url,在manufacturerAttachmentVOList中存在，则将manufacturerAttachmentVOList中对应的文件设置为checked
        manufacturerAttachmentVOList.forEach((item) => {
          item.files.forEach((file) => {
            if (tempManufacturerArchive.some((tempItem) => tempItem.value.includes(file.url))) {
              file.checked = true
            }
          })
        })
      } else {
        isSameSupplierAndManufacturer.value = true
      }
      manufacturerQualList.value = manufacturerAttachmentVOList
      formData.value = {
        ...detail,
        proofAttachment: proofAttachmentArr as ProofAttachment[],
        supplierAttachmentVOList,
        manufacturerAttachmentVOList
      }
    } finally {
      formLoading.value = false
    }
  }
}

/** 重置表单 */

onMounted(() => {
  init(Number(router.currentRoute.value.query.id))
})

/** 提交表单 */
const emit = defineEmits(['success', 'refresh']) // 定义 success 事件，用于操作成功后的回调
const handleClose = () => {
  // 关闭当前标签页
  const route = router.currentRoute.value
  const tagsViewStore = useTagsViewStore()
  tagsViewStore.delView(route)
  router.back()
}
const submitForm = async () => {
  // 重置验证状态
  supplierArchiveError.value = false
  manufacturerArchiveError.value = false

  // 检查供应商资质档案验证
  if (!hasSupplierArchive.value) {
    supplierArchiveError.value = true
    message.error('请至少选择一条供应商资质档案')
    return
  }

  // 如果供应商和生产商不同，检查生产商资质档案验证
  if (!isSameSupplierAndManufacturer.value && !hasManufacturerArchive.value) {
    manufacturerArchiveError.value = true
    message.error('请至少选择一条生产商资质档案')
    return
  }

  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    if (!formData.value.id) return

    const newSupplierArchive = supplierArchive.value.map((item) => ({
      ...item,
      value: Array.isArray(item.value) ? item.value.join(',') : item.value
    }))
    let newManufacturerArchive: { name: string; value: string; isManufacturer?: boolean }[] = []
    if (isSameSupplierAndManufacturer.value) {
      newManufacturerArchive = newSupplierArchive.map((item) => ({
        name: item.name,
        value: item.value,
        isManufacturer: true
      }))
    } else {
      newManufacturerArchive = manufacturerArchive.value.map((item) => ({
        ...item,
        value: Array.isArray(item.value) ? item.value.join(',') : item.value
      }))
    }
    const newProofAttachment = [
      ...(Array.isArray(formData.value.proofAttachment) ? formData.value.proofAttachment : []),
      ...(Array.isArray(newSupplierArchive) ? newSupplierArchive : []),
      ...(Array.isArray(newManufacturerArchive) ? newManufacturerArchive : [])
    ]
    const params = {
      id: formData.value.id,
      proofAttachment: JSON.stringify(newProofAttachment || [])
    }
    await RawMaterialInfoApi.updateMaterialInfo(params)
    message.success('保存成功')
    handleClose()
  } catch (error: any) {
    console.error('更新物料信息时出错:', error)
    message.error(error.message)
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
  } else {
    message.warning('该格式不支持预览，请下载到本地查看')
  }
}

const hasSupplierArchive = computed(() =>
  supplierQualList.value.some(
    (card) => Array.isArray(card.files) && card.files.some((f) => f.checked)
  )
)

// 监听供应商资质档案选择状态变化
watch(hasSupplierArchive, (newVal) => {
  if (newVal) {
    supplierArchiveError.value = false
  }
})

const supplierArchive = computed(() => {
  const tempArr: TempArchive[] = []
  supplierQualList.value.forEach((item) => {
    const tempObj: TempArchive = {
      isSupplier: true,
      name: item.qualificationName,
      value: item.files.filter((f) => f.checked).map((file) => file.url)
    }
    tempArr.push(tempObj)
  })
  return tempArr
})

const hasManufacturerArchive = computed(() =>
  manufacturerQualList.value.some(
    (card) => Array.isArray(card.files) && card.files.some((f) => f.checked)
  )
)

// 监听生产商资质档案选择状态变化
watch(hasManufacturerArchive, (newVal) => {
  if (newVal) {
    manufacturerArchiveError.value = false
  }
})

const manufacturerArchive = computed(() => {
  const tempArr: TempArchive[] = []
  manufacturerQualList.value.forEach((item) => {
    const tempObj: TempArchive = {
      isManufacturer: true,
      name: item.qualificationName,
      value: item.files.filter((f) => f.checked).map((file) => file.url)
    }
    tempArr.push(tempObj)
  })
  return tempArr
})

function goToSupplierDetail(id) {
  if (formData.value.supplierCode) {
    supplierformRef.value.open('detail', id)
  } else {
    message.warning('未获取到供应商编码')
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

.qual-card {
  padding: 12px 16px;
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  transition: all 0.3s;

  &.error-state {
    border-color: var(--el-color-danger);
  }
}

.qual-title {
  margin-bottom: 8px;
  font-weight: bold;
  color: var(--el-color-primary);
}

.qual-file-row {
  display: flex;
  align-items: center;
  margin-bottom: 4px;

  .qual-file-name {
    max-width: 150px;
    overflow: hidden;
    font-size: 14px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :deep(.el-checkbox__label) {
    height: 20px;
    max-width: 150px;
    overflow: hidden;
    line-height: 20px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.qual-file-meta {
  margin-left: 16px;
  font-size: 13px;
  color: #888;
}

.error-message {
  margin-top: -12px;
  margin-bottom: 16px;
  font-size: 12px;
  color: var(--el-color-danger);
}
</style>
