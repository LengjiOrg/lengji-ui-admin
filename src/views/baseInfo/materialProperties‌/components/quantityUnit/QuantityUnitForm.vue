<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="数量单位名称" prop="unitName">
        <el-input
          v-model="formData.unitName"
          placeholder="请输入数量单位名称"
          :disabled="isDetail"
        />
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
import { createUnitName, updateUnitName } from '@/api/baseInfo/materialProperties'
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

const formData = reactive({ id: undefined, unitName: '', sort: 0, description: '' })
const formRules = {
  unitName: [{ required: true, message: '请输入数量单位名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}
const formRef = ref()

const resetForm = () => {
  formData.id = undefined
  formData.unitName = ''
  formData.sort = 0
  formData.description = ''
  formRef.value?.resetFields()
}

const open = (type: 'create' | 'update' | 'detail', data?: any) => {
  dialogVisible.value = true
  isCreate.value = type === 'create'
  isDetail.value = type === 'detail'
  dialogTitle.value =
    type === 'create' ? '新建数量单位' : type === 'update' ? '编辑数量单位' : '数量单位详情'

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
          await handleCreateQuantityUnit()
          message.success(t('common.createSuccess'))
        } else {
          await handleUpdateQuantityUnit()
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

const handleCreateQuantityUnit = async () => {
  await createUnitName({
    unitName: formData.unitName,
    sort: formData.sort,
    description: formData.description
  })
}

const handleUpdateQuantityUnit = async () => {
  await updateUnitName({
    id: formData.id,
    unitName: formData.unitName,
    sort: formData.sort,
    description: formData.description
  })
}

defineExpose({
  open
})
</script>
