<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="日期" prop="forecastDate">
        <el-date-picker
          v-model="formData.forecastDate"
          type="date"
          value-format="x"
          placeholder="选择日期"
        />
      </el-form-item>
      <el-form-item label="商品编码" prop="itemCode">
        <el-input v-model="formData.itemCode" placeholder="请输入商品编码" />
      </el-form-item>
      <el-form-item label="商品名称" prop="itemName">
        <el-input v-model="formData.itemName" placeholder="请输入商品名称" />
      </el-form-item>
      <el-form-item label="单天商品预测量" prop="forecastDailyItemTotal">
        <el-input v-model="formData.forecastDailyItemTotal" placeholder="请输入单天商品预测量" />
      </el-form-item>
      <el-form-item label="调整系数" prop="fixRatio">
        <el-input v-model="formData.fixRatio" placeholder="请输入调整系数" />
      </el-form-item>
      <el-form-item label="调整量" prop="fixValue">
        <el-input v-model="formData.fixValue" placeholder="请输入调整量" />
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
  ForecastDailyProductTotalApi,
  ForecastDailyProductTotalVO
} from '@/api/sf/forecastDailyProductTotal'

/** ERP 预测模型-每日商品预测总量 表单 */
defineOptions({ name: 'ForecastDailyProductTotalForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  forecastDate: undefined,
  itemCode: undefined,
  itemName: undefined,
  forecastDailyItemTotal: undefined,
  fixRatio: undefined,
  fixValue: undefined
})
const formRules = reactive({
  forecastDate: [{ required: true, message: '日期不能为空', trigger: 'blur' }],
  itemCode: [{ required: true, message: '商品编码不能为空', trigger: 'blur' }],
  itemName: [{ required: true, message: '商品名称不能为空', trigger: 'blur' }],
  forecastDailyItemTotal: [{ required: true, message: '单天商品预测量不能为空', trigger: 'blur' }],
  fixRatio: [{ required: true, message: '调整系数不能为空', trigger: 'blur' }],
  fixValue: [{ required: true, message: '调整量不能为空', trigger: 'blur' }]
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
      formData.value = await ForecastDailyProductTotalApi.getForecastDailyProductTotal(id)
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
    const data = formData.value as unknown as ForecastDailyProductTotalVO
    if (formType.value === 'create') {
      await ForecastDailyProductTotalApi.createForecastDailyProductTotal(data)
      message.success(t('common.createSuccess'))
    } else {
      await ForecastDailyProductTotalApi.updateForecastDailyProductTotal(data)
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
    forecastDate: undefined,
    itemCode: undefined,
    itemName: undefined,
    forecastDailyItemTotal: undefined,
    fixRatio: undefined,
    fixValue: undefined
  }
  formRef.value?.resetFields()
}
</script>
