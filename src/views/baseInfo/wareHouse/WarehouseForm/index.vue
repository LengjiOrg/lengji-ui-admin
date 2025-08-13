<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="仓库编号" prop="warehouseNo">
        <el-input :disabled="formType === 'detail'" v-model="formData.warehouseNo" placeholder="请输入仓库编号" />
      </el-form-item>
      <el-form-item label="仓库名称" prop="name">
        <el-input :disabled="formType === 'detail'" v-model="formData.name" placeholder="请输入仓库名称" />
      </el-form-item>
      <el-form-item label="备注" prop="description">
        <el-input :disabled="formType === 'detail'" v-model="formData.description" placeholder="请输入备注" type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button v-show="formType != 'detail'" @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">{{ formType === 'detail' ? '返 回' : '取 消' }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WarehouseApi, WarehouseVO } from '@/api/base/warehouse'

/** 基础仓库信息 表单 */
defineOptions({ name: 'WarehouseForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  warehouseNo: undefined,
  name: undefined,
  description: undefined,
})
const formRules = reactive({
  name: [{ required: true, message: '仓库名称不能为空', trigger: 'blur' }],
  warehouseNo: [{ required: true, message: '仓库编码不能为空', trigger: 'blur' }],
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'edit' ? '编辑仓库' : type === 'detail' ? '仓库详情' : '新建仓库'// t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const values = await WarehouseApi.getWarehouse(id)
      const items = {
        id: values.id,
        warehouseNo: values.warehouseNo,
        name: values.name,
        description: values.description,
      }
      formData.value = items;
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
    const data = formData.value as unknown as WarehouseVO
    if (formType.value === 'create') {
      await WarehouseApi.createWarehouse(data)
      message.success(t('common.createSuccess'))
    } else {
      await WarehouseApi.updateWarehouse(data)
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
    warehouseNo: undefined,
    name: undefined,
    description: undefined,
  }
  formRef.value?.resetFields()
}
</script>