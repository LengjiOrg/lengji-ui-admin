<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1200px" class="!mt-1vh">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="isReadonly ? emptyRules : formRules"
      label-width="100px"
    >
      <section-title>基础信息</section-title>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="供应商编码" prop="code">
            <el-input
              v-model="formData.code"
              placeholder="请输入供应商编码"
              :disabled="isReadonly"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="供应商名称" prop="name">
            <el-input
              v-model="formData.name"
              placeholder="请输入供应商名称"
              :disabled="isReadonly"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="曾用名" prop="originName">
            <el-input
              v-model="formData.originName"
              placeholder="请输入曾用名"
              :disabled="isReadonly"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属分类" prop="category">
            <el-select
              v-model="formData.category"
              clearable
              multiple
              placeholder="请选择所属分类"
              :disabled="isReadonly"
            >
              <el-option
                v-for="item in supplierCategoryOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="类别" prop="property">
            <el-select
              v-model="formData.property"
              clearable
              multiple
              placeholder="请选择类别"
              :disabled="isReadonly"
            >
              <el-option
                v-for="item in supplierClassOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="合作周期" prop="type">
            <el-select
              v-model="formData.type"
              clearable
              placeholder="请选择合作周期"
              :disabled="isReadonly"
            >
              <el-option
                v-for="item in supplierTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="启用状态" prop="isActive">
            <el-select
              v-model="formData.isActive"
              clearable
              placeholder="请选择启用状态"
              :disabled="isReadonly"
            >
              <el-option
                v-for="item in supplierActiveOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入库配置" prop="inboundConfig">
            <el-select
              v-model="formData.inboundConfig"
              clearable
              placeholder="请选择入库配置"
              :disabled="isReadonly"
            >
              <el-option
                v-for="item in supplierInboundConfigOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备注" prop="memo">
            <el-input v-model="formData.memo" placeholder="请输入备注" :disabled="isReadonly" />
          </el-form-item>
        </el-col>
      </el-row>
      <section-title
        >供应商联系人
        <template #right>
          <el-button plain type="primary" @click="addContact" v-if="!isReadonly">
            <Icon icon="ep:plus" />
          </el-button>
        </template>
      </section-title>
      <template v-for="(item, idx) in formData.supplierContactVOList" :key="idx">
        <el-row :gutter="10">
          <el-col :span="7">
            <el-form-item
              label="联系人"
              :prop="!isReadonly ? `supplierContactVOList.${idx}.name` : undefined"
            >
              <el-input v-model="item.name" placeholder="请输入联系人" :disabled="isReadonly" />
            </el-form-item>
          </el-col>

          <el-col :span="7">
            <el-form-item
              label="手机号码"
              :prop="!isReadonly ? `supplierContactVOList.${idx}.mobilePhone` : undefined"
            >
              <el-input
                v-model="item.mobilePhone"
                placeholder="请输入手机号码"
                :disabled="isReadonly"
              />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item
              label="座机号码"
              :prop="!isReadonly ? `supplierContactVOList.${idx}.phone` : undefined"
            >
              <el-input v-model="item.phone" placeholder="请输入座机号码" :disabled="isReadonly" />
            </el-form-item>
          </el-col>
          <el-col :span="3" class="text-right">
            <el-button
              plain
              type="danger"
              @click="removeContact(idx)"
              v-if="!isReadonly && idx !== 0"
            >
              <Icon icon="ep:minus" />
            </el-button>
          </el-col>
        </el-row>
      </template>
      <section-title
        >供应商资质
        <template #right>
          <el-button plain type="primary" @click="addSupplier" v-if="!isReadonly">
            <Icon icon="ep:plus" />添加资质
          </el-button>
        </template></section-title
      >
      <div>
        <el-card
          v-for="(card, cardIdx) in formData.supplierAttachmentVOList"
          :key="cardIdx"
          class="mb-2"
        >
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span v-if="card.qualificationName === '营业执照'">{{ card.qualificationName }}</span>
              <el-input
                v-else
                v-model="card.qualificationName"
                placeholder="请输入资质名称"
                size="small"
                style="width: 180px; height: 30px; font-size: 14px; line-height: 30px"
                :disabled="isReadonly"
              />
              <el-button
                v-if="!isReadonly && card.qualificationName !== '营业执照'"
                type="danger"
                plain
                @click.stop="removeSupplier(cardIdx)"
                style="margin-left: 8px"
              >
                <el-icon><Minus /></el-icon>
              </el-button>
            </div>
          </template>
          <el-row :gutter="20">
            <template
              v-for="(row, rowIndex) in getChunked(card.attachmentInfoBOList)"
              :key="rowIndex"
            >
              <el-col v-for="(item, idx) in row" :key="idx" :span="8" style="position: relative">
                <!-- 删除资质按钮 -->
                <el-button
                  v-if="!isReadonly && !(rowIndex === 0 && idx === 0)"
                  type="danger"
                  plain
                  size="small"
                  @click="removeDataList(cardIdx, rowIndex * 3 + idx)"
                  style="position: absolute; top: 0; right: 0; z-index: 2; height: 32px"
                >
                  <el-icon><Minus /></el-icon>
                </el-button>

                <el-form-item
                  v-if="'expirationDate' in item"
                  label="资质有效期"
                  :prop="`supplierAttachmentVOList.${cardIdx}.attachmentInfoBOList.${rowIndex * 3 + idx}.expirationDate`"
                >
                  <el-date-picker
                    v-model="item.expirationDate"
                    type="date"
                    placeholder="请输入资质有效期"
                    size="default"
                    :disabled="isReadonly"
                    :class="{ 'expired-date': isExpired(item.expirationDate) }"
                  />
                </el-form-item>
                <el-form-item
                  label="备注"
                  :prop="`supplierAttachmentVOList.${cardIdx}.attachmentInfoBOList.${rowIndex * 3 + idx}.description`"
                >
                  <el-input
                    v-model="item.description"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入备注"
                    class="max-w-220px"
                    :disabled="isReadonly"
                  />
                </el-form-item>
                <el-form-item
                  label="附件"
                  :prop="`supplierAttachmentVOList.${cardIdx}.attachmentInfoBOList.${rowIndex * 3 + idx}.attachment`"
                >
                  <UploadFile
                    v-model="item.attachment"
                    :file-type="UploadFileTypes"
                    :limit="10"
                    :file-size="10"
                    :is-show-tip="false"
                    class="min-w-80px"
                    :disabled="isReadonly"
                  />
                </el-form-item>
              </el-col>
            </template>

            <el-col :span="8">
              <el-form-item v-if="!isReadonly">
                <div
                  style="
                    display: flex;
                    width: 80%;
                    height: 150px;
                    padding: 16px;
                    color: var(--el-color-primary);
                    text-align: center;
                    cursor: pointer;
                    border: 1px dashed var(--el-color-primary);
                    border-radius: 4px;
                    justify-content: center;
                    align-items: center;
                    flex-direction: column;
                  "
                  @click="addDataList(cardIdx)"
                >
                  <el-icon style="font-size: 28px">
                    <Plus />
                  </el-icon>
                  <div style="font-size: 16px">添加</div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
      </div>
    </el-form>

    <template #footer>
      <div class="text-center">
        <el-button v-if="!isReadonly" :disabled="formLoading" type="primary" @click="submitForm"
          >确 定</el-button
        >
        <el-button @click="handleClose">{{ isReadonly ? '关闭' : '取 消' }}</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as Supplier from '@/api/purchaseManager/supplier'
import type {
  SupplierContact,
  SupplierVO,
  SupplierAttachment
} from '@/api/purchaseManager/supplier'
import SectionTitle from '@/components/SectionTitle/index.vue'
import dayjs from 'dayjs'
import { getIntDictOptions } from '@/utils/dict'
import { DICT_TYPE } from '@/utils/dict'
import { watch } from 'vue'
import { UploadFileTypes } from '@/utils/constants'
import { Plus } from '@element-plus/icons-vue'
import { Minus } from '@element-plus/icons-vue'

defineOptions({ name: 'SystemRoleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改

// 获取供应商分类选项
const supplierCategoryOptions = getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_CATEGORY)
// 获取供应商类型选项
const supplierTypeOptions = getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_TYPE)
// 获取启用状态选项
const supplierActiveOptions = getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_ACTIVE)
// 获取供应商类别
const supplierClassOptions = getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_CLASSIFICATION)

const supplierInboundConfigOptions = [
  {
    label: '物料证件录入审核通过后才可称重入库',
    value: '1'
  },
  {
    label: '物料可先称重入库后再录入物料批次证件',
    value: '2'
  }
]

const formData = ref<SupplierVO>({
  name: '',
  code: '',
  type: '',
  category: [],
  isActive: '',
  supplierContactVOList: [],
  supplierAttachmentVOList: [] as SupplierAttachment[],
  memo: '',
  property: [],
  originName: '',
  inboundConfig: ''
})
const formRules = reactive({
  name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择合作周期', trigger: 'change' }],
  code: [
    { required: true, message: '请输入供应商编码', trigger: 'blur' },
    { pattern: /^\d{4}$/, message: '供应商编码必须为4位数字', trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择所属分类', trigger: 'change' }],
  property: [{ required: true, message: '请选择所属类别', trigger: 'change' }],
  isActive: [{ required: true, message: '请选择启用状态', trigger: 'change' }],
  inboundConfig: [{ required: true, message: '请选择入库配置', trigger: 'change' }]
})

// 校验规则增强
const phonePattern = /^(0\d{2,3}-?\d{7,8}|\d{7,8})$/
const mobilePattern = /^1[3-9]\d{9}$/
function genContactRules(list) {
  const rules = {}
  list.forEach((_, idx) => {
    rules[`supplierContactVOList.${idx}.name`] = [
      { required: true, message: '请输入联系人', trigger: 'blur' }
    ]
    rules[`supplierContactVOList.${idx}.phone`] = [
      { pattern: phonePattern, message: '请输入正确的座机号码', trigger: 'blur' }
    ]
    rules[`supplierContactVOList.${idx}.mobilePhone`] = [
      { required: true, message: '请输入手机号码', trigger: 'blur' },
      { pattern: mobilePattern, message: '请输入正确的手机号码', trigger: 'blur' }
    ]
  })
  return rules
}

watch(
  () => formData.value.supplierContactVOList,
  (list) => {
    Object.assign(formRules, genContactRules(list))
  },
  { immediate: true, deep: true }
)

const formRef = ref() // 表单 Ref

const isReadonly = computed(() => formType.value === 'detail')

const attachmentTemplate: any[] = [
  {
    qualificationName: '营业执照',
    attachmentInfoBOList: [{ expirationDate: '', description: '', attachment: [] }]
  }
]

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
      const res = await Supplier.getSupplier(id)
      // category转数组
      let category = res.category
      if (typeof category === 'string') {
        category = category.split(',').map((item) => Number(item))
      }
      // property转数组
      let property = res.property
      if (typeof property === 'string') {
        property = property.split(',').map((item) => Number(item))
      }
      // 类型转换，保证下拉回显
      if (res.type) res.type = Number(res.type)
      if (res.isActive) res.isActive = Number(res.isActive)
      let supplierAttachmentVOList
      if (type === 'readOnly') {
        supplierAttachmentVOList = res.supplierAttachmentVOList
      } else {
        // 如果返回的数据为空，使用模板
        if (!res.supplierAttachmentVOList?.length) {
          supplierAttachmentVOList = JSON.parse(JSON.stringify(attachmentTemplate))
        } else {
          // 保留所有返回的数据
          supplierAttachmentVOList = res.supplierAttachmentVOList.map((item) => {
            if (item.attachmentInfoBOList) {
              item.attachmentInfoBOList = item.attachmentInfoBOList.map((info) => {
                if (info.expirationDate === null) {
                  delete info.expirationDate
                }
                return info
              })
            }
            return item
          })
          // 对数据进行排序，确保营业执照在首位
          supplierAttachmentVOList.sort((a, b) => {
            if (a.qualificationName === '营业执照') return -1
            if (b.qualificationName === '营业执照') return 1
            return 0
          })
        }
      }
      formData.value = {
        ...res,
        category,
        property,
        supplierAttachmentVOList
      }
    } finally {
      formLoading.value = false
    }
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    name: '',
    code: '',
    type: '',
    category: [],
    isActive: '',
    supplierContactVOList: [
      {
        name: '',
        phone: '',
        mobilePhone: '',
        description: ''
      }
    ],
    supplierAttachmentVOList: JSON.parse(JSON.stringify(attachmentTemplate)),
    memo: '',
    property: [],
    originName: '',
    inboundConfig: ''
  }
  formRef.value?.resetFields()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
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
    let data = { ...formData.value } as unknown as SupplierVO
    // 格式化日期
    if (data.supplierAttachmentVOList) {
      data.supplierAttachmentVOList = data.supplierAttachmentVOList.map((item) => {
        // ...item,
        // expirationDate: item.expirationDate ? dayjs(item.expirationDate).format('YYYY-MM-DD') : ''
        if (item.attachmentInfoBOList) {
          item.attachmentInfoBOList = item.attachmentInfoBOList.map((info) => {
            return {
              ...info,
              expirationDate: info.expirationDate
                ? dayjs(info.expirationDate).format('YYYY-MM-DD')
                : ''
            }
          })
        }
        return item
      })
    }
    const { supplierContactVOList, supplierAttachmentVOList, ...restParams } = data
    const params = {
      supplierAttachmentBOList: supplierAttachmentVOList,
      supplierContactBOList: supplierContactVOList,
      ...restParams,
      category: Array.isArray(formData.value.category)
        ? formData.value.category.join(',')
        : formData.value.category,
      property: Array.isArray(formData.value.property)
        ? formData.value.property.join(',')
        : formData.value.property
    }
    if (formType.value === 'create') {
      await Supplier.createSupplier(params)
      message.success(t('common.createSuccess'))
    } else {
      await Supplier.updateSupplier(params)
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

const addContact = () => {
  const tempData: SupplierContact = {
    name: '',
    phone: '',
    mobilePhone: '',
    description: ''
  }
  formData.value.supplierContactVOList.push(tempData)
}

const removeContact = (idx: number) => {
  if (idx === 0) return // Prevent deletion of first contact
  formData.value.supplierContactVOList.splice(idx, 1)
}

const getChunked = (list: any[]) => {
  const chunkSize = 3
  const chunks: any[][] = []
  for (let i = 0; i < list.length; i += chunkSize) {
    chunks.push(list.slice(i, i + chunkSize))
  }
  return chunks
}

const addSupplier = () => {
  formData.value.supplierAttachmentVOList.push({
    qualificationName: '',
    attachmentInfoBOList: [{ expirationDate: '', description: '', attachment: [] }]
  })
}

const removeSupplier = (idx: number) => {
  formData.value.supplierAttachmentVOList.splice(idx, 1)
}

const addDataList = (cardIdx: number) => {
  formData.value.supplierAttachmentVOList[cardIdx].attachmentInfoBOList.push({
    expirationDate: '',
    description: '',
    attachment: []
  })
}

const removeDataList = (cardIdx: number, dataIdx: number) => {
  formData.value.supplierAttachmentVOList[cardIdx].attachmentInfoBOList.splice(dataIdx, 1)
}

// 关闭弹窗时重置图片缓存
watch(
  () => dialogVisible.value,
  (val) => {
    if (!val) {
      // 清空所有UploadFile绑定的图片数据
      formData.value.supplierAttachmentVOList?.forEach((item) => {
        if (item.attachmentInfoBOList) {
          item.attachmentInfoBOList.forEach((info) => {
            info.attachment = []
          })
        }
      })
    }
  }
)

const isExpired = (expirationDate: string | undefined) => {
  if (!expirationDate) return false
  const today = dayjs().startOf('day')
  const expiration = dayjs(expirationDate)
  return expiration.isBefore(today)
}

const emptyRules = {}
</script>

<style scoped>
:deep(.expired-date .el-input__inner) {
  color: var(--el-color-danger) !important;
  -webkit-text-fill-color: var(--el-color-danger) !important;
}
</style>
