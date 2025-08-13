<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="节日年份" prop="holidayYear">
        <el-input v-model="formData.holidayYear" placeholder="请输入节日年份" />
      </el-form-item>
      <el-form-item label="节日名称" prop="holidayName">
        <el-select v-model="formData.holidayId" class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_HOLIDAY_SET)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="节日开始日期" prop="holidayStartDate">
        <el-date-picker
          v-model="formData.holidayStartDate"
          type="date"
          value-format="x"
          placeholder="选择节日开始日期"
        />
      </el-form-item>
      <el-form-item label="节日结束日期" prop="holidayEndDate">
        <el-date-picker
          v-model="formData.holidayEndDate"
          type="date"
          value-format="x"
          placeholder="选择节日结束日期"
        />
      </el-form-item>
      <el-form-item label="节前影响天数" prop="holidayPreDay">
        <el-input v-model="formData.holidayPreDay" placeholder="请输入节前影响天数" />
      </el-form-item>
      <el-form-item label="节后影响天数" prop="holidayPostDay">
        <el-input v-model="formData.holidayPostDay" placeholder="请输入节后影响天数" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ForecastHolidayApi, ForecastHolidayVO } from '@/api/sf/forecastholiday'

/** ERP 预测模型-节假日维护 表单 */
defineOptions({ name: 'ForecastHolidayForm' })

import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  holidayYear: undefined,
  holidayId: undefined,
  holidayStartDate: undefined,
  holidayEndDate: undefined,
  holidayPreDay: undefined,
  holidayPostDay: undefined
})
const formRules = reactive({
  holidayYear: [{ required: true, message: '节日年份不能为空', trigger: 'blur' }],
  holidayId: [{ required: true, message: '节日名称不能为空', trigger: 'blur' }],
  holidayStartDate: [{ required: true, message: '节日开始日期不能为空', trigger: 'blur' }],
  holidayEndDate: [{ required: true, message: '节日结束日期不能为空', trigger: 'blur' }],
  holidayPreDay: [{ required: true, message: '节前影响天数不能为空', trigger: 'blur' }],
  holidayPostDay: [{ required: true, message: '节后影响天数不能为空', trigger: 'blur' }]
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
      formData.value = await ForecastHolidayApi.getForecastHoliday(id)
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
    const data = formData.value as unknown as ForecastHolidayVO
    if (formType.value === 'create') {
      await ForecastHolidayApi.createForecastHoliday(data)
      message.success(t('common.createSuccess'))
    } else {
      await ForecastHolidayApi.updateForecastHoliday(data)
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
    holidayYear: undefined,
    holidayId: undefined,
    holidayStartDate: undefined,
    holidayEndDate: undefined,
    holidayPreDay: undefined,
    holidayPostDay: undefined
  }
  formRef.value?.resetFields()
}
</script>
