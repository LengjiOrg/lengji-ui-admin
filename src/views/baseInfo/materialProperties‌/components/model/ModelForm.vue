<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      :disabled="isDetail"
    >
      <el-form-item label="型号名称" prop="model">
        <el-input v-model="formData.model" placeholder="请输入型号名称" :disabled="isDetail" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="formData.sort"
          :min="0"
          :max="999"
          :disabled="isDetail"
          style="width: 100%"
          placeholder="请输入排序"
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
      <el-button v-if="!isDetail" type="primary" @click="submitForm">保存</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ref, reactive } from 'vue'
import { createModel, updateModel } from '@/api/baseInfo/materialProperties'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'

const message = useMessage()
const { t } = useI18n()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isDetail = ref(false)
const isCreate = ref(false)
const emit = defineEmits(['success'])

const formData = reactive({ id: undefined, model: '', sort: 0, description: '' })
const formRules = {
  model: [{ required: true, message: '请输入型号名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}
const formRef = ref()

const open = (type: 'create' | 'update' | 'detail', data?: any) => {
  dialogVisible.value = true
  isCreate.value = type === 'create'
  isDetail.value = type === 'detail'
  dialogTitle.value = type === 'create' ? '新建型号' : type === 'update' ? '编辑型号' : '型号详情'

  if (data) Object.assign(formData, data)
  else Object.assign(formData, { id: undefined, model: '', sort: 0, description: '' })
}
const submitForm = () => {
  // 校验并提交
  if (isCreate.value) {
    handleCreateModel(formData)
  } else {
    handleUpdateModel(formData)
  }
}
const handleCreateModel = async (formData) => {
  try {
    await createModel({
      model: formData.model,
      sort: formData.sort,
      description: formData.description
    })
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}
const handleUpdateModel = async (formData) => {
  try {
    await updateModel({
      id: formData.id,
      model: formData.model,
      sort: formData.sort,
      description: formData.description
    })
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}
defineExpose({ open })
</script>
