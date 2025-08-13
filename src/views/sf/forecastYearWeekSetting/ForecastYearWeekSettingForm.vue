<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="150px"
      v-loading="formLoading"
    >
      <el-form-item label="年份" prop="year">
        <el-input v-model="formData.year" placeholder="请输入年份" />
      </el-form-item>
      <el-form-item label="第一周开始日期" prop="beginDate">
        <el-date-picker
          v-model="formData.beginDate"
          type="date"
          value-format="x"
          placeholder="选择第一周开始日期"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import {
  ForecastYearWeekSettingApi,
  ForecastYearWeekSettingVO
} from '@/api/sf/forecastYearWeekSetting'

/** ERP 预测模型-年周起始日期记录 表单 */
defineOptions({ name: 'ForecastYearWeekSettingForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  year: undefined,
  beginDate: undefined
})
const formRules = reactive({
  year: [{ required: true, message: '年份不能为空', trigger: 'blur' }],
  beginDate: [{ required: true, message: '第一周开始日期不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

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
      formData.value = await ForecastYearWeekSettingApi.getForecastYearWeekSetting(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as ForecastYearWeekSettingVO
    if (formType.value === 'create') {
      await ForecastYearWeekSettingApi.createForecastYearWeekSetting(data)
      message.success(t('common.createSuccess'))
    } else {
      await ForecastYearWeekSettingApi.updateForecastYearWeekSetting(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    year: undefined,
    beginDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
