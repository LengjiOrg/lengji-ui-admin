<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="formData.userId" disabled />
      </el-form-item>
      <el-form-item label="用户昵称" prop="nickname">
        <el-input v-model="formData.nickname" disabled />
      </el-form-item>
      <el-form-item label="当前余额" prop="balance">
        <el-input v-model="formData.balance" disabled />
      </el-form-item>
      <el-form-item label="调整金额" prop="adjustPrice">
        <el-input-number
          v-model="formData.adjustPrice"
          :precision="2"
          :step="0.01"
          placeholder="请输入调整金额"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="调整原因" prop="reason">
        <el-input
          v-model="formData.reason"
          type="textarea"
          placeholder="请输入调整原因"
          :rows="3"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ElMessage } from 'element-plus'

defineOptions({ name: 'UserBalanceUpdateForm' })

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref({
  userId: 0,
  nickname: '',
  balance: 0,
  adjustPrice: 0,
  reason: ''
})
const formRules = reactive({
  adjustPrice: [{ required: true, message: '调整金额不能为空', trigger: 'blur' }],
  reason: [{ required: true, message: '调整原因不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (userId: number) => {
  dialogVisible.value = true
  dialogTitle.value = '修改用户余额'
  resetForm()
  // 设置数据
  formData.value.userId = userId
  // TODO: 这里需要从用户API获取用户信息
  formData.value.nickname = '用户' + userId
  formData.value.balance = 0
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    // TODO: 这里需要调用实际的API
    ElMessage.success('修改成功')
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
    userId: 0,
    nickname: '',
    balance: 0,
    adjustPrice: 0,
    reason: ''
  }
  formRef.value?.resetFields()
}

/** 定义 success 事件，用于操作成功后的回调 */
const emit = defineEmits(['success'])

defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
