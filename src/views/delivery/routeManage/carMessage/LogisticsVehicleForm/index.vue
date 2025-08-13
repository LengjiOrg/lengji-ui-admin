<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="车牌号" prop="plateNumber">
        <el-input v-model="formData.plateNumber" placeholder="请输入车牌号" />
      </el-form-item>
      <el-form-item label="驾驶员" prop="driver">
        <el-input v-model="formData.driver" placeholder="请输入驾驶员" />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input v-model="formData.phone" placeholder="请输入联系电话" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { LogisticsVehicleApi, LogisticsVehicleVO } from '@/api/delivery'

/** 物流车信息 表单 */
defineOptions({ name: 'LogisticsVehicleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  plateNumber: undefined,
  driver: undefined,
  phone: undefined,
})
const mobilePattern = /^1[3-9]\d{9}$/
const formRules = reactive({
  plateNumber: [{ required: true, message: '车牌号不能为空', trigger: 'blur' }],
  driver: [{ required: true, message: '驾驶员不能为空', trigger: 'blur' }],
  phone: [{
    required: true, message: '联系电话不能为空', trigger: 'blur',
  }, { pattern: mobilePattern, message: '请输入正确的手机号码', trigger: 'blur' }],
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
      const data = await LogisticsVehicleApi.getLogisticsVehicle(id)
      formData.value = {
        driver: data.driver,
        phone: data.phone,
        plateNumber: data.plateNumber,
        id,
      }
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
    const data = formData.value as unknown as LogisticsVehicleVO
    if (formType.value === 'create') {
      await LogisticsVehicleApi.createLogisticsVehicle(data)
      message.success(t('common.createSuccess'))
    } else {
      await LogisticsVehicleApi.updateLogisticsVehicle(data)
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
    plateNumber: undefined,
    driver: undefined,
    phone: undefined,
  }
  formRef.value?.resetFields()
}
</script>