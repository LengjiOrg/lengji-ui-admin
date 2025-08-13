<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="销售占比" prop="salesPercent">
        <el-input v-model="formData.salesPercent" placeholder="请输入销售占比" />
      </el-form-item>
      <el-form-item label="早配比例" prop="morningDistributeRatio">
        <el-input v-model="formData.morningDistributeRatio" placeholder="请输入早配比例" />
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
  ForecastMorningDistributeRatioApi,
  ForecastMorningDistributeRatioVO
} from '@/api/sf/forecastMorningDistributeRatio'

/** ERP 预测模型-早配比例系数关系记录 表单 */
defineOptions({ name: 'ForecastMorningDistributeRatioForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  salesPercent: undefined,
  morningDistributeRatio: undefined
})
const formRules = reactive({
  salesPercent: [{ required: true, message: '销售占比不能为空', trigger: 'blur' }],
  morningDistributeRatio: [{ required: true, message: '早配比例不能为空', trigger: 'blur' }]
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
      formData.value = await ForecastMorningDistributeRatioApi.getForecastMorningDistributeRatio(id)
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
    const data = formData.value as unknown as ForecastMorningDistributeRatioVO
    if (formType.value === 'create') {
      await ForecastMorningDistributeRatioApi.createForecastMorningDistributeRatio(data)
      message.success(t('common.createSuccess'))
    } else {
      await ForecastMorningDistributeRatioApi.updateForecastMorningDistributeRatio(data)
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
    salesPercent: undefined,
    morningDistributeRatio: undefined
  }
  formRef.value?.resetFields()
}
</script>
