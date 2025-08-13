<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="规格名称" prop="spec">
        <el-input v-model="formData.spec" placeholder="请输入规格名称" :disabled="isDetail" />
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
import { createSpec, updateSpec } from '@/api/baseInfo/materialProperties'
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

const formRef = ref<InstanceType<typeof ElForm>>()
const formData = reactive({
  id: undefined,
  spec: '',
  sort: 0,
  description: ''
})

const formRules = reactive({
  spec: [{ required: true, message: '规格名称不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
})

const resetForm = () => {
  formData.id = undefined
  formData.spec = ''
  formData.sort = 0
  formData.description = ''
  formRef.value?.resetFields()
}

const open = (type: 'create' | 'update' | 'detail', data?: any) => {
  dialogVisible.value = true
  isCreate.value = type === 'create'
  isDetail.value = type === 'detail'
  dialogTitle.value = type === 'create' ? '新建规格' : type === 'update' ? '编辑规格' : '规格详情'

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
          await handleCreateSpec()
          message.success(t('common.createSuccess'))
        } else {
          await handleUpdateSpec()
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

const handleCreateSpec = async () => {
  await createSpec({
    spec: formData.spec,
    sort: formData.sort,
    description: formData.description
  })
}

const handleUpdateSpec = async () => {
  await updateSpec({
    id: formData.id,
    spec: formData.spec,
    sort: formData.sort,
    description: formData.description
  })
}

defineExpose({
  open
})
</script>
