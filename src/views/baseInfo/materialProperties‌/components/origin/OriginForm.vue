<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="产地名称" prop="origin">
        <el-input v-model="formData.origin" placeholder="请输入产地名称" :disabled="isDetail" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="formData.sort"
          :min="0"
          :max="999"
          :disabled="isDetail"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="备注" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          placeholder="请输入备注"
          :disabled="isDetail"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button v-if="!isDetail" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">{{ isDetail ? '关 闭' : '取 消' }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElForm } from 'element-plus'
import { createOrigin, updateOrigin } from '@/api/baseInfo/materialProperties'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'

const message = useMessage()
const { t } = useI18n()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const isDetail = ref(false)
const isCreate = ref(false)
const emit = defineEmits(['success'])

const formData = reactive({ id: undefined, origin: '', sort: 0, description: '' })
const formRules = {
  origin: [{ required: true, message: '请输入产地名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}
const formRef = ref()

const resetForm = () => {
  formData.id = undefined
  formData.origin = ''
  formData.sort = 0
  formData.description = ''
  formRef.value?.resetFields()
}

const open = (type: 'create' | 'update' | 'detail', data?: any) => {
  dialogVisible.value = true
  isCreate.value = type === 'create'
  isDetail.value = type === 'detail'
  dialogTitle.value = type === 'create' ? '新建产地' : type === 'update' ? '编辑产地' : '产地详情'

  resetForm()
  if (data) {
    Object.assign(formData, data)
  }
}

watch(dialogVisible, (val) => {
  if (!val) {
    resetForm()
  }
})

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      formLoading.value = true
      try {
        if (isCreate.value) {
          await handleCreateOrigin()
          message.success(t('common.createSuccess'))
        } else {
          await handleUpdateOrigin()
          message.success(t('common.updateSuccess'))
        }
        dialogVisible.value = false
        emit('success')
      } catch (error: any) {
        message.error(error.message)
      } finally {
        formLoading.value = false
      }
    }
  })
}
const handleCreateOrigin = async () => {
  try {
    await createOrigin({
      origin: formData.origin,
      sort: formData.sort,
      description: formData.description
    })
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}
const handleUpdateOrigin = async () => {
  try {
    await updateOrigin({
      id: formData.id,
      origin: formData.origin,
      sort: formData.sort,
      description: formData.description
    })
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}
defineExpose({ open })
</script>
